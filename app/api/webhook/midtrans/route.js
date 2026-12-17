import { NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "../../../../lib/supabase-admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const signature = crypto.createHash("sha512")
      .update(`${body.order_id}${body.status_code}${body.gross_amount}${process.env.MIDTRANS_SERVER_KEY}`)
      .digest("hex");

    if (signature !== body.signature_key) {
      return NextResponse.json({ error: "Signature tidak valid." }, { status: 401 });
    }

    const status = body.transaction_status;
    const fraud = body.fraud_status;
    let mapped = "pending";
    if (status === "capture" && fraud === "accept") mapped = "paid";
    else if (status === "settlement") mapped = "paid";
    else if (["deny", "cancel", "expire"].includes(status)) mapped = status;
    else if (status === "refund" || status === "partial_refund") mapped = "refunded";

    const db = createAdminClient();
    const { error } = await db.from("orders").update({
      status: mapped,
      payment_type: body.payment_type || null,
      transaction_id: body.transaction_id || null,
      payment_status_raw: body
    }).eq("order_code", body.order_id);
    if (error) throw error;
    return NextResponse.json({ received: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
