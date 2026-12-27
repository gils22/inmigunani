"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { addOrder } from "@/app/admin/actions";
import { Textarea } from "@/components/ui/textarea";
import { parseOrder, type VariantOption } from "@/lib/parse-order";
import { paymentMethods } from "@/lib/payment";
import { formatPrice } from "@/lib/products";
import { MoneyInput } from "./money-input";
import { button, card, field } from "./ui";

type Line = { variant: string; qty: number };

export function OrderForm({ variants }: { variants: VariantOption[] }) {
  const [chat, setChat] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [lines, setLines] = useState<Line[]>([{ variant: "", qty: 1 }]);
  const [shipping, setShipping] = useState("");
  const [discount, setDiscount] = useState("");
  const [paid, setPaid] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const subtotal = lines.reduce((sum, line) => sum + (variants.find((option) => option.id === line.variant)?.price ?? 0) * line.qty, 0);
  const total = subtotal + Number(shipping || 0) - Number(discount || 0);
  const change = (index: number, next: Partial<Line>) => setLines(lines.map((line, i) => (i === index ? { ...line, ...next } : line)));

  function fill() {
    const order = parseOrder(chat, variants);
    setName(order.name);
    setPhone(order.phone);
    setAddress(order.address);
    setLines(order.items.length ? order.items : [{ variant: "", qty: 1 }]);
    setNote(
      order.unknown.length
        ? `Tidak dikenali, pilih sendiri: ${order.unknown.join("; ")}`
        : order.items.length
          ? `${order.items.length} barang terbaca. Periksa sebelum disimpan.`
          : "Tidak ada barang yang terbaca. Pilih barang di bawah.",
    );
  }

  function save(event: FormEvent) {
    event.preventDefault();
    setError("");
    start(async () => {
      const result = await addOrder({ name, phone, address, items: lines, shipping: Number(shipping || 0), discount: Number(discount || 0), paid, paymentMethod });
      if (result?.error) setError(result.error);
    });
  }

  return (
    <form onSubmit={save} className="mt-4 space-y-3">
      <section className={card}>
        <label className="text-sm font-medium">
          Chat dari WhatsApp
          <Textarea value={chat} onChange={(event) => setChat(event.target.value)} placeholder="Tempel chat pesanan di sini" className={`${field} mt-1.5 h-auto min-h-32 py-2.5`} />
        </label>
        <button type="button" onClick={fill} disabled={!chat.trim()} className={`${button} mt-3 w-full sm:w-auto`}>Isi otomatis dari chat</button>
        {note && <p role="status" className="mt-2 text-sm text-neutral-600">{note}</p>}
      </section>

      <section className={`${card} space-y-3`}>
        <label className="block text-sm">
          Nama pemesan
          <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className={`${field} mt-1`} />
        </label>
        <label className="block text-sm">
          Nomor telepon
          <input type="tel" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} className={`${field} mt-1`} />
        </label>
        <label className="block text-sm">
          Alamat
          <Textarea maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} className={`${field} mt-1 h-auto min-h-20 py-2.5`} />
        </label>
      </section>

      <section className={`${card} space-y-3`}>
        <h2 className="font-semibold">Barang</h2>
        {lines.map((line, index) => (
          <div key={index} className="flex flex-wrap items-center justify-end gap-2">
            <select required value={line.variant} onChange={(event) => change(index, { variant: event.target.value })} aria-label={`Barang ${index + 1}`} className={`${field} min-w-0 sm:w-auto! sm:flex-1`}>
              <option value="">Pilih barang</option>
              {variants.map((option) => (
                <option key={option.id} value={option.id} disabled={option.stock === 0}>
                  {option.nameId}{option.size && ` (${option.size})`} · sisa {option.stock}
                </option>
              ))}
            </select>
            <input type="number" min={1} max={20} required value={line.qty || ""} onChange={(event) => change(index, { qty: Number(event.target.value) })} aria-label={`Jumlah barang ${index + 1}`} className={`${field} w-16! text-center`} />
            <button type="button" onClick={() => setLines(lines.filter((_, i) => i !== index))} disabled={lines.length === 1} aria-label={`Hapus barang ${index + 1}`} className="flex size-11 shrink-0 cursor-pointer items-center justify-center text-red-600 disabled:opacity-30">
              <Trash2 className="size-5" aria-hidden />
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setLines([...lines, { variant: "", qty: 1 }])} className="inline-flex h-11 cursor-pointer items-center gap-1.5 text-sm font-medium">
          <Plus className="size-4" aria-hidden /> Barang
        </button>
      </section>

      <section className={`${card} space-y-3`}>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">
            Ongkir
            <MoneyInput value={shipping} onValueChange={setShipping} />
          </label>
          <label className="text-sm">
            Potongan
            <MoneyInput value={discount} onValueChange={setDiscount} />
          </label>
        </div>
        <dl className="space-y-1 border-t border-neutral-100 pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal barang</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
        </dl>
        <div className="grid grid-cols-2 gap-3 border-t border-neutral-100 pt-3">
          <label className="text-sm">
            Pembayaran
            <select value={paid ? "lunas" : "belum"} onChange={(event) => setPaid(event.target.value === "lunas")} className={`${field} mt-1`}>
              <option value="belum">Belum bayar</option>
              <option value="lunas">Lunas</option>
            </select>
          </label>
          <label className="text-sm">
            Metode
            <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className={`${field} mt-1`}>
              <option value="">Belum dipilih</option>
              {Object.entries(paymentMethods).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={pending || total < 0} className={`${button} w-full`}>{pending ? "Menyimpan…" : "Simpan pesanan"}</button>
      </section>
    </form>
  );
}
