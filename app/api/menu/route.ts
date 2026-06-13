import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function guard() {
  const session = await getServerSession(authOptions);
  if (!session) return jsonError("Unauthorized", 401);
  return null;
}

function normalizeCategoryIds(categoryIds: unknown, categoryId: unknown) {
  const ids = Array.isArray(categoryIds) && categoryIds.length ? categoryIds : categoryId ? [categoryId] : [];
  return [...new Set(ids.filter((id): id is string => typeof id === "string" && id.trim().length > 0))];
}

function parsePrice(value: unknown) {
  const price = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(price)) return null;
  return Math.round(price);
}

function parseIngredients(value: unknown) {
  if (value === undefined || value === null || value === "") return [];
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) {
    return value.map((item) => item.trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return null;
}

async function ensureCategoriesExist(ids: string[]) {
  const categories = await prisma.category.findMany({ where: { id: { in: ids } }, select: { id: true } });
  const existingIds = new Set(categories.map((category) => category.id));
  return ids.every((id) => existingIds.has(id));
}

export async function POST(req: Request) {
  const err = await guard();
  if (err) return err;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { categoryIds, categoryId, name, price, description, ingredients, imageUrl, available } = body as Record<string, unknown>;
    const ids = normalizeCategoryIds(categoryIds, categoryId);

    if (!ids.length) return jsonError("دسته‌بندی الزامی است");
    if (!(await ensureCategoriesExist(ids))) return jsonError("یک یا چند دسته‌بندی معتبر نیست");

    if (!name || typeof name !== "string" || !name.trim()) return jsonError("نام آیتم معتبر نیست");

    const priceInt = parsePrice(price);
    if (priceInt === null || priceInt < 0) return jsonError("قیمت آیتم معتبر نیست");

    const normalizedIngredients = parseIngredients(ingredients);
    if (!normalizedIngredients) return jsonError("فرمت مواد اولیه نادرست است");

    const baseData = {
      name: name.trim(),
      price: priceInt,
      description: typeof description === "string" && description.trim() ? description.trim() : undefined,
      ingredients: normalizedIngredients,
      imageUrl: typeof imageUrl === "string" && imageUrl.trim() ? imageUrl.trim() : undefined,
      available: available !== undefined ? Boolean(available) : true,
    };

    if (ids.length === 1) {
      const item = await prisma.menuItem.create({ data: { ...baseData, categoryId: ids[0] } });
      return NextResponse.json(item, { status: 201 });
    }

    const items = await prisma.$transaction(
      ids.map((id) => prisma.menuItem.create({ data: { ...baseData, categoryId: id } }))
    );
    return NextResponse.json({ items, count: items.length }, { status: 201 });
  } catch (error) {
    console.error("CREATE MENU ITEM ERROR:", error);
    return jsonError("خطا در ایجاد آیتم", 500);
  }
}

export async function PUT(req: Request) {
  const err = await guard();
  if (err) return err;

  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return jsonError("بدنه درخواست معتبر نیست");

    const { id, categoryIds, categoryId, ...data } = body as Record<string, unknown>;
    if (!id || typeof id !== "string") return jsonError("شناسه آیتم نامعتبر است");

    const existing = await prisma.menuItem.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return jsonError("آیتم پیدا نشد", 404);

    const updateData: any = {};

    if (data.name !== undefined) {
      if (!data.name || typeof data.name !== "string" || !data.name.trim()) return jsonError("نام آیتم معتبر نیست");
      updateData.name = data.name.trim();
    }

    if (data.price !== undefined) {
      const priceInt = parsePrice(data.price);
      if (priceInt === null || priceInt < 0) return jsonError("قیمت آیتم معتبر نیست");
      updateData.price = priceInt;
    }

    if (data.description !== undefined) {
      updateData.description = typeof data.description === "string" && data.description.trim() ? data.description.trim() : null;
    }

    if (data.ingredients !== undefined) {
      const normalizedIngredients = parseIngredients(data.ingredients);
      if (!normalizedIngredients) return jsonError("فرمت مواد اولیه نادرست است");
      updateData.ingredients = normalizedIngredients;
    }

    if (data.imageUrl !== undefined) {
      updateData.imageUrl = typeof data.imageUrl === "string" && data.imageUrl.trim() ? data.imageUrl.trim() : null;
    }

    if (data.available !== undefined) {
      updateData.available = Boolean(data.available);
    }

    const ids = normalizeCategoryIds(categoryIds, categoryId);
    if (ids.length) {
      if (!(await ensureCategoriesExist([ids[0]]))) return jsonError("دسته‌بندی معتبر نیست");
      updateData.categoryId = ids[0];
    }

    if (Object.keys(updateData).length === 0) return jsonError("هیچ فیلدی برای بروزرسانی ارسال نشده است");

    const item = await prisma.menuItem.update({ where: { id }, data: updateData });
    return NextResponse.json(item);
  } catch (error) {
    console.error("UPDATE MENU ITEM ERROR:", error);
    return jsonError("خطا در بروزرسانی آیتم", 500);
  }
}
