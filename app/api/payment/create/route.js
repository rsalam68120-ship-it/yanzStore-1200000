import { NextResponse } from "next/server";
import { createClient } from "../../../../lib/supabase-server";
import { createAdminClient } from "../../../../lib/supabase-admin";

export async function POST(request) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Login diperlukan untuk membuat pesanan." }, { status: 401 });

    const { items, player_id, zone_id } = await request.json();
    if (!Array.isArray(items) || items.length < 1 || items.length > 10) {
      return NextResponse.json({ error: "Item pesanan tidak valid." }, { status: 400 });
    }
    if (!player_id || String(player_id).length > 80) {
      return NextResponse.json({ error: "Player ID wajib diisi." }, { status: 400 });
    }

    // Harga wajib diambil ulang dari database, bukan dipercaya dari browser.
    const db = createAdminClient();
    const ids = items.map(x => x.product_id);
    if (ids.some(x => !x)) return NextResponse.json({ error: "Setiap item harus memiliki product_id database." }, { status: 400 });
    const { data: products, error: productError } = await db.from("products")
      .select("id,name,game,sku,price,active").in("id", ids).eq("active", true);
    if (productError) throw productError;
    if (!products || products.length !== items.length) return NextResponse.json({ error: "Produk tidak ditemukan atau tidak aktif." }, { status: 400 });

    const normalized = items.map(item => {
      const p = products.find(x => x.id === item.product_id);
      const qty = Math.max(1, Math.min(5, Number(item.quantity || 1)));
      return { product_id: p.id, name: p.name, game: p.game, sku: p.sku, price: Number(p.price), quantity: qty };
    });
    const total = normalized.reduce((sum, x) => sum + x.price * x.quantity, 0);
    const orderCode = "YZ" + Date.now().toString().slice(-9);

    const { data: order, error: orderError } = await db.from("orders").insert({
      order_code: orderCode, user_id: user.id, customer_email: user.email,
      player_id: String(player_id), zone_id: zone_id ? String(zone_id) : null,
      items: normalized, total, status: "pending"
    }).select().single();
    if (orderError) throw orderError;

    const production = process.env.MIDTRANS_IS_PRODUCTION === "true";
    const base = production ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com";
    const auth = Buffer.from(process.env.MIDTRANS_SERVER_KEY + ":").toString("base64");
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    const response = await fetch(`${base}/snap/v1/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json", "Authorization": `Basic ${auth}` },
      body: JSON.stringify({
        transaction_details: { order_id: orderCode, gross_amount: total },
        customer_details: { email: user.email },
        item_details: normalized.map(x => ({ id: x.sku, price: x.price, quantity: x.quantity, name: `${x.game} - ${x.name}`.slice(0, 50) })),
        callbacks: { finish: `${site}/orders/${orderCode}` }
      })
    });
    const payment = await response.json();
    if (!response.ok) {
      await db.from("orders").update({ status: "payment_error" }).eq("id", order.id);
      return NextResponse.json({ error: payment.error_messages?.join(", ") || "Gagal membuat transaksi pembayaran." }, { status: 502 });
    }
    await db.from("orders").update({ midtrans_token: payment.token, payment_url: payment.redirect_url }).eq("id", order.id);
    return NextResponse.json({ order_code: orderCode, token: payment.token, redirect_url: payment.redirect_url });
  } catch (e) {
    return NextResponse.json({ error: e.message || "Terjadi kesalahan server." }, { status: 500 });
  }
}
