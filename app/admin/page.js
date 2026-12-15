"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase-browser";
import { LayoutDashboard, Package, ReceiptText, ImagePlus, LogOut, Plus, RefreshCw, ShieldCheck } from "lucide-react";

const money = n => "Rp" + Number(n || 0).toLocaleString("id-ID");

export default function AdminPage() {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("overview");
  const [name, setName] = useState("");
  const [game, setGame] = useState("Mobile Legends");
  const [price, setPrice] = useState("");
  const [sku, setSku] = useState("");
  const [banner, setBanner] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.replace("/login");
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (profile?.role !== "admin") { setNotice("Akun ini belum memiliki role admin. Minta pemilik database mengatur role."); setUser(user); return; }
    setUser(user);
    const [{ data: p }, { data: o }] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(30)
    ]);
    setProducts(p || []); setOrders(o || []);
  }
  useEffect(() => { load(); }, []);

  async function addProduct(e) {
    e.preventDefault(); setBusy(true); setNotice("");
    const { error } = await supabase.from("products").insert({
      name, game, sku, price: Number(price), active: true
    });
    setBusy(false);
    if (error) setNotice(error.message);
    else { setName(""); setSku(""); setPrice(""); setNotice("Produk berhasil ditambahkan."); load(); }
  }
  async function toggleProduct(p) {
    const { error } = await supabase.from("products").update({ active: !p.active }).eq("id", p.id);
    setNotice(error?.message || "Status produk diperbarui."); load();
  }
  async function editPrice(p) {
    const value = window.prompt(`Harga baru untuk ${p.name} (Rupiah):`, String(p.price));
    if (value === null) return;
    const nextPrice = Number(value);
    if (!Number.isInteger(nextPrice) || nextPrice < 1) return setNotice("Harga harus berupa angka Rupiah lebih dari 0.");
    const { error } = await supabase.from("products").update({ price: nextPrice }).eq("id", p.id);
    setNotice(error?.message || "Harga produk berhasil diperbarui."); load();
  }
  async function uploadBanner(e) {
    e.preventDefault(); if (!banner) return;
    setBusy(true); setNotice("");
    const ext = banner.name.split(".").pop().toLowerCase();
    const path = `banners/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("store-assets").upload(path, banner, { upsert: false });
    setBusy(false);
    if (error) return setNotice(error.message);
    const { data } = supabase.storage.from("store-assets").getPublicUrl(path);
    await supabase.from("banners").insert({ image_url: data.publicUrl, title: banner.name, active: true });
    setNotice("Banner berhasil diunggah. Hubungkan URL banner pada komponen hero toko.");
  }
  async function logout() { await supabase.auth.signOut(); router.push("/login"); router.refresh(); }

  if (!user) return <main className="admin-loading">Memuat dashboard Yanz Store...</main>;
  return <main className="admin-shell">
    <aside className="admin-side">
      <div className="admin-brand"><span className="brand-mark">YZ</span><b>YANZ STORE<small>ADMIN PANEL</small></b></div>
      <div className="admin-menu">
        {[["overview","Dashboard",LayoutDashboard],["products","Produk",Package],["orders","Transaksi",ReceiptText],["banners","Banner",ImagePlus]].map(([id,label,Icon])=><button className={tab===id?"selected":""} key={id} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}
      </div>
      <button className="admin-logout" onClick={logout}><LogOut size={16}/> Keluar</button>
    </aside>
    <section className="admin-main">
      <header className="admin-top"><div><span className="eyebrow blue">YANZ STORE / CONTROL CENTER</span><h1>{tab==="overview"?"Dashboard":tab==="products"?"Kelola Produk":tab==="orders"?"Riwayat Transaksi":"Kelola Banner"}</h1></div><button className="icon-btn" onClick={load}><RefreshCw size={17}/></button></header>
      {notice && <div className="admin-notice">{notice}</div>}
      {tab==="overview" && <><div className="admin-stats"><div><Package/><small>Total produk</small><b>{products.length}</b></div><div><ReceiptText/><small>Transaksi terbaru</small><b>{orders.length}</b></div><div><ShieldCheck/><small>Mode sistem</small><b>Live-ready</b></div></div><div className="admin-panel"><h2>Aktivitas transaksi terbaru</h2><OrderTable orders={orders.slice(0,6)}/></div></>}
      {tab==="products" && <><form className="admin-panel product-form" onSubmit={addProduct}><h2>Tambah produk / nominal</h2><div className="admin-form-grid"><input required placeholder="Nama produk / nominal" value={name} onChange={e=>setName(e.target.value)}/><select value={game} onChange={e=>setGame(e.target.value)}>{["Mobile Legends","Free Fire","PUBG Mobile","Genshin Impact","Valorant","Honor of Kings","Lainnya"].map(x=><option key={x}>{x}</option>)}</select><input required placeholder="SKU unik, contoh ML-86" value={sku} onChange={e=>setSku(e.target.value)}/><input required type="number" min="1" placeholder="Harga (Rupiah)" value={price} onChange={e=>setPrice(e.target.value)}/></div><button className="primary-btn" disabled={busy}><Plus size={16}/> Simpan Produk</button></form><div className="admin-panel"><h2>Daftar produk</h2><div className="admin-table-wrap"><table><thead><tr><th>Produk</th><th>Game</th><th>Harga</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{products.map(p=><tr key={p.id}><td>{p.name}<small className="table-sub">{p.sku}</small></td><td>{p.game}</td><td>{money(p.price)}</td><td>{p.active?"Aktif":"Nonaktif"}</td><td><button className="table-action" onClick={()=>editPrice(p)}>Ubah harga</button> <button className="table-action" onClick={()=>toggleProduct(p)}>{p.active?"Nonaktifkan":"Aktifkan"}</button></td></tr>)}</tbody></table></div></div></>}
      {tab==="orders" && <div className="admin-panel"><h2>Riwayat transaksi</h2><OrderTable orders={orders}/></div>}
      {tab==="banners" && <form className="admin-panel banner-upload" onSubmit={uploadBanner}><h2>Upload banner toko</h2><p>Gunakan gambar milik sendiri atau aset yang memiliki izin. Format JPG, PNG, atau WebP disarankan.</p><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setBanner(e.target.files?.[0]||null)}/><button className="primary-btn" disabled={busy || !banner}><ImagePlus size={16}/> {busy?"Mengunggah...":"Upload Banner"}</button><small>File disimpan di Supabase Storage bucket <b>store-assets</b>.</small></form>}
    </section>
  </main>;
}

function OrderTable({orders}) {
  if (!orders.length) return <p className="empty-state">Belum ada transaksi yang tersimpan.</p>;
  return <div className="admin-table-wrap"><table><thead><tr><th>Kode</th><th>Pelanggan</th><th>Total</th><th>Status</th><th>Tanggal</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{o.order_code}</td><td>{o.customer_email || "—"}</td><td>{money(o.total)}</td><td><span className="status-pill">{o.status}</span></td><td>{new Date(o.created_at).toLocaleDateString("id-ID")}</td></tr>)}</tbody></table></div>;
}
