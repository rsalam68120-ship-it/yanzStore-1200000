import { NextResponse } from "next/server";
import { createAdminClient } from "../../../lib/supabase-admin";

export async function GET() {
  try {
    const db = createAdminClient();
    const { data, error } = await db.from("products").select("id,name,game,sku,price,active").eq("active", true).order("game");
    if (error) throw error;
    return NextResponse.json({ products: data });
  } catch (e) {
    return NextResponse.json({ error: "Katalog belum dikonfigurasi.", detail: e.message }, { status: 503 });
  }
}
