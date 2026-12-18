"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "../../../lib/supabase-browser";
import { CheckCircle2, Clock3, PackageSearch } from "lucide-react";

export default function OrderStatus() {
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("Memuat status pesanan...");
  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setMessage("Silakan login untuk melihat pesanan."); return; }
      const { data, error } = await supabase.from("orders").select("order_code,status,total,created_at").eq("order_code", code).eq("user_id", user.id).single();
      if (error) setMessage("Pesanan tidak ditemukan atau tidak dapat diakses.");
      else { setOrder(data); setMessage(""); }
    };
    load();
  }, [code]);
  return <main className="auth-page"><section className="auth-card order-status"><div className="auth-logo"><PackageSearch/></div><span className="eyebrow blue">YANZ STORE ORDER TRACKER</span><h1>Status Pesanan</h1>{order ? <><p>Kode: <b>{order.order_code}</b></p><div className="order-state"><CheckCircle2/><b>{order.status}</b></div><p>Total: Rp{Number(order.total).toLocaleString("id-ID")}</p><small>Status akan diperbarui otomatis setelah notifikasi pembayaran diterima.</small></> : <p>{message}</p>}</section></main>;
}
