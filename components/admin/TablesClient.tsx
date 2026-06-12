"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Plus, Download, QrCode } from "lucide-react";
import toast from "react-hot-toast";

type Table = { id: string; number: number };

function QRCard({ table }: { table: Table }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [origin, setOrigin] = useState("");
  const url = origin ? `${origin.replace(/\/$/, "")}/menu/${table.id}` : "";

  useEffect(() => {
    setOrigin(process.env.NEXT_PUBLIC_URL || window.location.origin);
  }, []);

  useEffect(() => {
    if (canvasRef.current && url) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 160,
        margin: 2,
        color: { dark: "#000000", light: "#FFFFFF" },
      });
    }
  }, [url]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `table-${table.number}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="glass rounded-3xl p-6 text-center space-y-4 border border-white/5 hover:border-white/10 transition-all group">
      <div className="w-10 h-10 gold-gradient rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-gold-500/20">
        <span className="font-bold text-black">{table.number}</span>
      </div>
      <p className="text-white font-semibold">میز {table.number}</p>

      <div className="bg-white rounded-2xl p-3 inline-block shadow-xl">
        <canvas ref={canvasRef} className="block" />
      </div>

      <button
        onClick={download}
        className="flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-white/50 hover:text-white border border-white/5 hover:border-white/15 transition-all text-sm mx-auto"
      >
        <Download className="w-4 h-4" />
        دانلود
      </button>
    </div>
  );
}

export default function TablesClient({ tables: init }: { tables: Table[] }) {
  const [tables, setTables] = useState(init);
  const [adding, setAdding] = useState(false);

  const addTable = async () => {
    setAdding(true);
    const nextNumber = (tables[tables.length - 1]?.number ?? 0) + 1;
    const res = await fetch("/api/tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number: nextNumber }),
    });
    if (res.ok) {
      const t = await res.json();
      setTables((prev) => [...prev, t]);
      toast.success(`میز ${nextNumber} اضافه شد`);
    }
    setAdding(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">QR Code میزها</h1>
          <p className="text-white/30 text-sm mt-1">{tables.length} میز فعال</p>
        </div>
        <button
          onClick={addTable}
          disabled={adding}
          className="flex items-center gap-2 px-5 py-2.5 gold-gradient text-black font-bold rounded-xl hover:opacity-90 transition-all text-sm shadow-lg shadow-gold-500/20 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          افزودن میز
        </button>
      </div>

      {tables.length === 0 && (
        <div className="glass rounded-3xl p-16 text-center">
          <QrCode className="w-16 h-16 text-white/10 mx-auto mb-4" />
          <p className="text-white/40">هنوز میزی اضافه نشده</p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {tables.map((t) => <QRCard key={t.id} table={t} />)}
      </div>
    </div>
  );
}
