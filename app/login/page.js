"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase-browser";
import { ShieldCheck, Store } from "lucide-react";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function login(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMessage(error.message);
    router.push("/admin"); router.refresh();
  }

  return <main className="auth-page">
    <form className="auth-card" onSubmit={login}>
      <div className="auth-logo"><Store size={25}/></div>
      <span className="eyebrow blue">YANZ STORE CONTROL CENTER</span>
      <h1>Masuk ke akun</h1>
      <p>Login pelanggan/admin melalui akun Supabase yang sudah terdaftar.</p>
      <label>Email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="email@contoh.com"/>
      <label>Password</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password akun"/>
      {message && <div className="auth-error">{message}</div>}
      <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Memproses..." : "Masuk"} <ShieldCheck size={17}/></button>
      <small>Akun dibuat melalui Supabase Authentication. Jangan bagikan password admin.</small>
    </form>
  </main>;
}
