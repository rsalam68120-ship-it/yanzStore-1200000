import { createClient } from "./supabase-server";

export async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Belum login.", status: 401 };

  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();

  if (profile?.role !== "admin") return { error: "Akses admin ditolak.", status: 403 };
  return { user, profile };
}
