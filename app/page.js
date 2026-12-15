"use client";

import { useMemo, useState } from "react";
import {
  Search, ShoppingCart, Menu, X, ChevronRight, Zap, ShieldCheck,
  Headphones, Wallet, Gamepad2, Gift, Clock3, LayoutDashboard,
  Package, TicketPercent, CircleHelp, Bell, UserRound, Plus, Minus,
  ArrowUpRight, Sparkles, CheckCircle2, Flame, Star, BookOpen
} from "lucide-react";

const products = [
  { id: 1, game: "Mobile Legends", short: "MLBB", category: "MOBA", icon: "⚔️", color: "violet", items: [
    ["86 Diamonds", "Rp20.000"], ["172 Diamonds", "Rp39.000"], ["257 Diamonds", "Rp58.000"], ["344 Diamonds", "Rp77.000"], ["706 Diamonds", "Rp155.000"], ["1.416 Diamonds", "Rp305.000"]
  ]},
  { id: 2, game: "Free Fire", short: "FF", category: "Battle Royale", icon: "🔥", color: "orange", items: [
    ["70 Diamonds", "Rp10.000"], ["140 Diamonds", "Rp19.000"], ["355 Diamonds", "Rp47.000"], ["720 Diamonds", "Rp93.000"], ["1.450 Diamonds", "Rp185.000"], ["Membership Mingguan", "Rp30.000"]
  ]},
  { id: 3, game: "PUBG Mobile", short: "PUBG", category: "Battle Royale", icon: "🎯", color: "gold", items: [
    ["60 UC", "Rp16.000"], ["325 UC", "Rp79.000"], ["660 UC", "Rp159.000"], ["1.800 UC", "Rp399.000"], ["3.850 UC", "Rp799.000"]
  ]},
  { id: 4, game: "Genshin Impact", short: "GI", category: "RPG", icon: "✨", color: "blue", items: [
    ["60 Genesis Crystal", "Rp16.000"], ["Blessing of the Welkin Moon", "Rp79.000"], ["300 + 30 Crystal", "Rp79.000"], ["980 + 110 Crystal", "Rp249.000"]
  ]},
  { id: 5, game: "Valorant", short: "VAL", category: "FPS", icon: "💥", color: "red", items: [
    ["125 Points", "Rp15.000"], ["420 Points", "Rp49.000"], ["700 Points", "Rp79.000"], ["1.375 Points", "Rp149.000"], ["2.400 Points", "Rp249.000"]
  ]},
  { id: 6, game: "Honor of Kings", short: "HOK", category: "MOBA", icon: "🛡️", color: "cyan", items: [
    ["80 Tokens", "Rp15.000"], ["400 Tokens", "Rp69.000"], ["800 Tokens", "Rp139.000"], ["1.600 Tokens", "Rp269.000"]
  ]}
];

const navItems = [
  ["Beranda", "home"], ["Semua Game", "games"], ["Promo & Event", "promo"],
  ["Cek Pesanan", "orders"], ["Dashboard", "dashboard"], ["Bantuan", "help"]
];

export default function Home() {
  const [active, setActive] = useState("home");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const [playerId, setPlayerId] = useState("");
  const [zone, setZone] = useState("");
  const [payment, setPayment] = useState("QRIS");
  const [showCart, setShowCart] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [orderCode, setOrderCode] = useState("");
  const [orderLookup, setOrderLookup] = useState("");

  const filtered = useMemo(() => products.filter(p =>
    (p.game + " " + p.category).toLowerCase().includes(query.toLowerCase())
  ), [query]);
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const money = n => "Rp" + n.toLocaleString("id-ID");
  const priceNumber = s => Number(s.replace(/[^\d]/g, ""));
  function notify(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  }
  function addToCart(game, item, price) {
    if (!playerId.trim()) return notify("Isi User ID terlebih dahulu.");
    const entry = { key: Date.now() + Math.random(), game, item, price, playerId, zone };
    setCart(old => [...old, entry]);
    setSelected(null);
    notify("Produk berhasil ditambahkan ke keranjang.");
  }
  function checkout() {
    if (!cart.length) return notify("Keranjang masih kosong.");
    const code = "YZ" + Math.floor(100000 + Math.random() * 900000);
    setOrderCode(code);
    setCart([]);
    setShowCart(false);
    setActive("orders");
    notify("Pesanan demo dibuat: " + code);
  }

  return (
    <main className="site-shell">
      <div className="topline"><span><Zap size={13}/> Top up cepat, harga bersahabat, main makin hebat!</span><span className="top-right">Bantuan 08.00–22.00 WIB <i/> Transaksi aman</span></div>
      <header className="header">
        <button className="mobile-menu icon-btn" onClick={() => setMobileNav(!mobileNav)} aria-label="Menu">{mobileNav ? <X/> : <Menu/>}</button>
        <button className="brand" onClick={() => setActive("home")}><span className="brand-mark">YZ</span><span><b>YANZ<span>STORE</span></b><small>GAME TOP UP CENTER</small></span></button>
        <nav className={mobileNav ? "nav open" : "nav"}>
          {navItems.map(([label, id]) => <button key={id} className={active === id ? "nav-link active" : "nav-link"} onClick={() => {setActive(id);setMobileNav(false);}}>{label}</button>)}
        </nav>
        <div className="header-actions">
          <button className="icon-btn notification" onClick={() => notify("Belum ada notifikasi baru.")}><Bell size={19}/></button>
          <button className="cart-btn" onClick={() => setShowCart(true)}><ShoppingCart size={17}/> <span>Keranjang</span><b>{cart.length}</b></button>
        </div>
      </header>

      <section className="book-wrap">
        <div className="book-spine"></div>
        <div className="book-page page-left">
          <div className="left-brand"><span className="brand-mark small">YZ</span><span>YANZ STORE</span></div>
          <div className="left-copy">
            <span className="eyebrow"><Sparkles size={13}/> YOUR GAME, YOUR VICTORY</span>
            <h1>Level Up<br/><em>Tanpa Batas.</em></h1>
            <p>Top up game favoritmu dengan proses mudah, harga bersahabat, dan layanan yang siap menemani setiap kemenangan.</p>
            <button className="primary-btn" onClick={() => {setActive("games");document.getElementById("catalog")?.scrollIntoView({behavior:"smooth"});}}>Mulai Top Up <ArrowUpRight size={17}/></button>
          </div>
          <div className="left-stats"><div><b>24/7</b><small>Order online</small></div><div><b>Fast</b><small>Proses praktis</small></div><div><b>Safe</b><small>Privasi terjaga</small></div></div>
          <div className="page-number">01 <span>/ 04</span></div>
        </div>
        <div className="book-page page-right">
          <div className="hero-art">
            <div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div>
            <div className="hero-glow"></div>
            <div className="hero-character"><div className="character-helm">✦</div><div className="character-body"></div><div className="character-sword">╱</div></div>
            <div className="hero-tag"><span className="live-dot"></span> TOP UP CENTER</div>
            <div className="hero-caption"><small>EPIC BATTLE STARTS HERE</small><b>CLAIM YOUR<br/><span>VICTORY.</span></b></div>
            <div className="hero-sticker"><Flame size={16}/><span>HOT<br/>DEALS</span></div>
          </div>
          <div className="hero-bottom"><div><span className="mini-label">PILIH GAME FAVORITMU</span><b>One Store. All Games.</b></div><div className="hero-arrows"><span>←</span><span>→</span></div></div>
          <div className="page-number right-num">02 <span>/ 04</span></div>
        </div>
      </section>

      <section className="trust-row">
        <div><ShieldCheck/><span><b>Transaksi Aman</b><small>Data dijaga dengan baik</small></span></div>
        <div><Zap/><span><b>Proses Praktis</b><small>Order tanpa ribet</small></span></div>
        <div><Wallet/><span><b>Harga Bersahabat</b><small>Pilihan sesuai budget</small></span></div>
        <div><Headphones/><span><b>Customer Support</b><small>Siap bantu kamu</small></span></div>
      </section>

      <section className="content-section" id="catalog">
        <div className="section-heading"><div><span className="eyebrow blue">GAME STORE</span><h2>{active === "promo" ? "Promo & Event" : active === "dashboard" ? "Dashboard Yanz Store" : active === "orders" ? "Cek Pesanan" : "Pilih Game Favorit"}</h2><p>Temukan game favorit dan pilih nominal top up yang kamu butuhkan.</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari game favorit..."/></div></div>

        {active === "dashboard" ? <div className="dashboard-grid">
          <div className="dash-card blue-card"><LayoutDashboard/><small>OVERVIEW</small><b>Dashboard Toko</b><p>Panel ringkasan tampilan demo Yanz Store.</p></div>
          <div className="dash-card"><Package/><small>PRODUK</small><b>6 Game</b><p>Katalog game yang tersedia saat ini.</p></div>
          <div className="dash-card"><ShoppingCart/><small>KERANJANG</small><b>{cart.length} Item</b><p>Produk yang siap diproses.</p></div>
          <div className="dash-card"><TicketPercent/><small>PROMO</small><b>Deal spesial</b><p>Pantau penawaran terbaru di halaman promo.</p></div>
          <div className="dash-wide"><h3>Aktivitas terbaru</h3><p className="empty-state">Belum ada aktivitas. Pesanan demo akan tampil setelah checkout.</p></div>
        </div> : active === "orders" ? <div className="order-check"><div className="order-icon"><Package/></div><h3>Lacak pesanan kamu</h3><p>Masukkan kode pesanan untuk melihat status transaksi.</p><div className="track-form"><input value={orderLookup} onChange={e => setOrderLookup(e.target.value)} placeholder="Contoh: YZ123456"/><button className="primary-btn" onClick={() => notify(orderLookup === orderCode && orderCode ? "Pesanan demo tercatat. Status: menunggu pembayaran." : "Kode tidak ditemukan. Periksa kembali kode pesanan.")}>Cek Pesanan</button></div>{orderCode && <small className="order-hint">Kode demo terakhir: <b>{orderCode}</b></small>}</div> : active === "help" ? <div className="order-check"><div className="order-icon"><CircleHelp/></div><h3>Butuh bantuan?</h3><p>Hubungi tim Yanz Store melalui kanal bantuan resmi toko. Pastikan User ID dan detail pesanan sudah benar.</p><button className="primary-btn" onClick={() => notify("Tambahkan tautan WhatsApp toko di konfigurasi sebelum digunakan.")}>Hubungi Support</button></div> : active === "promo" ? <div className="promo-banner"><Gift size={36}/><div><span>YANZ STORE SPECIAL</span><h3>Waktunya push rank!</h3><p>Pantau promo top up dan event spesial. Penawaran dapat berubah sewaktu-waktu.</p></div><span className="promo-spark">✦</span></div> : <div className="game-grid">
          {filtered.map(game => <article className="game-card" key={game.id}>
            <div className={"game-cover " + game.color}><span className="game-icon">{game.icon}</span><span className="cover-code">{game.short}</span><span className="cover-shine"></span></div>
            <div className="game-info"><span className="game-category">{game.category}</span><h3>{game.game}</h3><p>Top up instan dan praktis</p><button className="choose-btn" onClick={() => setSelected(game)}>Pilih Nominal <ChevronRight size={16}/></button></div>
          </article>)}
        </div>}
      </section>

      <section className="bottom-promo"><div className="promo-icon"><Star/></div><div><span className="eyebrow">WHY YANZ STORE?</span><h2>Waktunya fokus ke kemenangan.</h2><p>Kami buat pengalaman top up jadi lebih simpel, jelas, dan nyaman.</p></div><button className="outline-btn" onClick={() => setActive("help")}>Pelajari layanan <ChevronRight size={16}/></button></section>

      <footer><div className="footer-brand"><span className="brand-mark small">YZ</span><b>YANZ STORE</b><small>TOP UP GAME CENTER</small></div><p>Tempat top up game favoritmu. Cepat, praktis, dan bersahabat.</p><div className="footer-links"><button onClick={() => setActive("games")}>Katalog</button><button onClick={() => setActive("promo")}>Promo</button><button onClick={() => setActive("help")}>Bantuan</button></div><small className="copyright">© 2026 Yanz Store. Fan-made storefront concept. Semua merek game milik pemilik masing-masing.</small></footer>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="product-modal" onClick={e => e.stopPropagation()}><button className="close-btn" onClick={() => setSelected(null)}><X/></button><span className="eyebrow blue">PILIH PRODUK</span><h2>{selected.game}</h2><p className="modal-sub">Masukkan data akun, lalu pilih nominal top up.</p><label className="field-label">User ID / Player ID</label><input className="field" value={playerId} onChange={e => setPlayerId(e.target.value)} placeholder="Masukkan User ID"/>{selected.short === "MLBB" && <><label className="field-label">Zone ID / Server ID</label><input className="field" value={zone} onChange={e => setZone(e.target.value)} placeholder="Contoh: 1234"/></>}<div className="nominal-list">{selected.items.map(([item, price]) => <button className="nominal" key={item} onClick={() => addToCart(selected.game, item, priceNumber(price))}><span><b>{item}</b><small>Produk digital</small></span><strong>{price}</strong><Plus size={17}/></button>)}</div><small className="demo-note">Harga contoh untuk demo. Perbarui sesuai harga supplier sebelum toko dipublikasikan.</small></div></div>}

      {showCart && <div className="modal-backdrop" onClick={() => setShowCart(false)}><div className="cart-drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><h2>Keranjang</h2><button className="close-btn" onClick={() => setShowCart(false)}><X/></button></div>{cart.length ? <><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.key}><div><b>{item.game}</b><span>{item.item} · ID {item.playerId}</span></div><strong>{money(item.price)}</strong><button onClick={() => setCart(old => old.filter(x => x.key !== item.key))}><X size={15}/></button></div>)}</div><div className="payment-select"><label>Metode pembayaran (demo)</label><select value={payment} onChange={e => setPayment(e.target.value)}><option>QRIS</option><option>Transfer Bank</option><option>E-Wallet</option><option>Virtual Account</option></select></div><div className="cart-total"><span>Total</span><b>{money(total)}</b></div><button className="primary-btn checkout-btn" onClick={checkout}>Buat Pesanan Demo <ArrowUpRight size={17}/></button><small className="demo-note">Checkout ini simulasi dan belum memproses pembayaran sungguhan.</small></> : <div className="empty-cart"><ShoppingCart size={38}/><h3>Keranjang masih kosong</h3><p>Pilih game dan nominal untuk mulai top up.</p><button className="primary-btn" onClick={() => setShowCart(false)}>Jelajahi Game</button></div>}</div></div>}
      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
      <div className="floating-help" onClick={() => setActive("help")}><Headphones size={19}/><span>Bantuan</span></div>
    </main>
  );
}
