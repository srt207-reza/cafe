"use client";

import { useEffect } from "react";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: { name: string };
}

interface Order {
  id: string;
  table: { number: number } | null;
  items: OrderItem[];
  total: number;
  tax: number | null;
  // Discount may be percentage‑based or amount‑based. Percentage and amount are mutually exclusive.
  discount?: { name: string; percentage: number | null; amount: number | null } | null;
  createdAt: string;
}

/**
 * InvoiceClient renders an invoice for printing. It uses inline styles to
 * constrain the width to 58mm (suitable for thermal printers) and applies
 * right‑to‑left layout for Persian text. When mounted it automatically
 * triggers window.print() to open the print dialog.
 */
export default function InvoiceClient({
  order,
  includeDiscount = true,
}: {
  order: Order;
  includeDiscount?: boolean;
}) {
  useEffect(() => {
    // Automatically open the print dialog when the invoice page is loaded
    if (typeof window !== "undefined") {
      setTimeout(() => {
        window.print();
      }, 50);
    }
  }, []);

  const discountPct = includeDiscount ? order.discount?.percentage ?? null : null;
  const discountAmt = includeDiscount ? order.discount?.amount ?? null : null;
  const taxPct = order.tax ?? 0;
  // Determine discount amount and label. If percentage exists, calculate percentage discount.
  let discountAmount = 0;
  let discountLabel: string | null = null;
  if (discountPct !== null && discountPct !== undefined && discountPct > 0) {
    discountAmount = Math.round((order.total * discountPct) / 100);
    discountLabel = `${discountPct}%`;
  } else if (discountAmt !== null && discountAmt !== undefined && discountAmt > 0) {
    discountAmount = Math.round(discountAmt);
    discountLabel = `${discountAmount.toLocaleString()} ت`;
  }
  const taxableBase = order.total - discountAmount;
  const taxAmount = Math.round((taxableBase * taxPct) / 100);
  const finalTotal = taxableBase + taxAmount;

  return (
    <div
      style={{
        width: "58mm",
        margin: "0 auto",
        fontSize: "12px",
        fontFamily: "inherit",
        direction: "rtl",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "8px", fontWeight: 700 }}>
        فاکتور سفارش
      </h2>
      <p style={{ marginBottom: "4px" }}>میز: {order.table?.number ?? "-"}</p>
      <p style={{ marginBottom: "4px" }}>
        تاریخ: {new Date(order.createdAt).toLocaleDateString("fa-IR")} – ساعت:
        {" "}
        {new Date(order.createdAt).toLocaleTimeString("fa-IR")}
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "8px" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "right", borderBottom: "1px dashed #ccc", paddingBottom: "4px" }}>اقلام</th>
            <th style={{ textAlign: "center", borderBottom: "1px dashed #ccc", paddingBottom: "4px" }}>
              تعداد
            </th>
            <th style={{ textAlign: "left", borderBottom: "1px dashed #ccc", paddingBottom: "4px" }}>
              قیمت
            </th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id}>
              <td style={{ padding: "2px 0", whiteSpace: "nowrap" }}>{item.menuItem.name}</td>
              <td style={{ padding: "2px 0", textAlign: "center" }}>{item.quantity}</td>
              <td style={{ padding: "2px 0", textAlign: "left" }}>
                {(item.price * item.quantity).toLocaleString()} ت
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <hr style={{ margin: "8px 0", borderStyle: "dashed" }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
        <span>مبلغ کل:</span>
        <span>{order.total.toLocaleString()} ت</span>
      </div>
      {discountLabel && discountAmount > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <span>
            تخفیف ({discountLabel}):
          </span>
          <span>-{discountAmount.toLocaleString()} ت</span>
        </div>
      )}
      {taxPct && taxPct > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
          <span>
            مالیات ({taxPct}%):
          </span>
          <span>{taxAmount.toLocaleString()} ت</span>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginTop: "8px" }}>
        <span>قابل پرداخت:</span>
        <span>{finalTotal.toLocaleString()} ت</span>
      </div>
      {includeDiscount && order.discount?.name && (
        <p style={{ marginTop: "4px", fontSize: "11px", textAlign: "right" }}>
          تخفیف استفاده شده: {order.discount.name}
        </p>
      )}
      <p style={{ marginTop: "8px", textAlign: "center", fontSize: "11px" }}>سپاس از خرید شما</p>
    </div>
  );
}