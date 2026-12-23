 "use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type Wallet = { available_paise: number; pending_paise: number };
type Tx = { id: string; amount_paise: number; status: string; created_at: string; kind: string };

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet>({ available_paise: 0, pending_paise: 0 });
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [upi, setUpi] = useState("");
  const [amount, setAmount] = useState("50");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (user) loadDashboard(); }, [user]);

  async function loadDashboard() {
    if (!supabase || !user) return;
    const { data: w, error: we } = await supabase.from("wallets")
      .select("available_paise,pending_paise").eq("user_id", user.id).maybeSingle();
    if (we) setMessage(we.message);
    if (w) setWallet(w);
    const { data: tx, error: te } = await supabase.from("transactions")
      .select("id,amount_paise,status,created_at,kind").eq("user_id", user.id)
      .order("created_at", { ascending: false }).limit(10);
    if (te) setMessage(te.message);
    setTransactions((tx ?? []) as Tx[]);
  }

  async function authSubmit(e: FormEvent) {
    e.preventDefault(); setMessage("");
    if (!supabase) { setMessage("Supabase setup missing. Follow README setup steps."); return; }
    setBusy(true);
    const result = mode === "signup"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else if (mode === "signup") setMessage("Account request submitted. Check your email if confirmation is enabled, then sign in.");
    else setMessage("Signed in successfully.");
  }

  async function requestWithdrawal(e: FormEvent) {
    e.preventDefault(); setMessage("");
    if (!supabase || !user) return;
    const rupees = Number(amount);
    if (!upi.includes("@") || !Number.isFinite(rupees) || rupees < 50) {
      setMessage("Enter a valid UPI ID and an amount of at least ₹50."); return;
    }
    setBusy(true);
    const { error } = await supabase.from("withdrawals").insert({
      user_id: user.id, amount_paise: Math.round(rupees * 100), upi_id: upi.trim()
    });
    setBusy(false);
    setMessage(error ? error.message : "Withdrawal request submitted for admin review. This demo does not send money.");
    if (!error) loadDashboard();
  }

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    setWallet({ available_paise: 0, pending_paise: 0 }); setTransactions([]);
  }

  const money = (p: number) => `₹${(p / 100).toFixed(2)}`;

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brandIcon">A</span><span>AD <b>WALLET</b><small>WATCH • EARN • REDEEM</small></span></a>
      {user ? <button className="ghost" onClick={signOut}>Sign out</button> : <span className="pill">BETA DEMO</span>}
    </header>

    <section className="hero">
      <div>
        <div className="eyebrow">YOUR REWARDS. YOUR WALLET.</div>
        <h1>Watch sponsored content.<br/><em>Earn rewards.</em></h1>
        <p>A transparent rewards platform concept. Real ad campaigns and cash rewards are disabled until an eligible advertising partner approves the model.</p>
        <div className="heroTags"><span>✓ Secure account</span><span>✓ Reward tracking</span><span>✓ UPI request demo</span></div>
      </div>
      <div className="heroArt"><div className="coin">₹</div><div className="play">▶</div><div className="orbit orbit1"/><div className="orbit orbit2"/></div>
    </section>

    {!user ? <section className="auth card">
      <div className="sectionHead"><div><div className="eyebrow">GET STARTED</div><h2>{mode === "signup" ? "Create your account" : "Welcome back"}</h2></div><span className="lock">● Secure</span></div>
      <div className="switch"><button className={mode === "signup" ? "selected" : ""} onClick={() => setMode("signup")}>Sign up</button><button className={mode === "login" ? "selected" : ""} onClick={() => setMode("login")}>Login</button></div>
      <form onSubmit={authSubmit} className="form">
        <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required /></label>
        <button className="primary" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create account →" : "Login →"}</button>
      </form>
      <p className="hint">Use a real email you can access. Never share your password or UPI PIN.</p>
    </section> : <section className="dashboard">
      <div className="welcome"><div><div className="eyebrow">YOUR DASHBOARD</div><h2>Welcome back!</h2><p>{user.email}</p></div><span className="pill">MEMBER</span></div>
      <div className="stats">
        <div className="statCard"><span>Available balance</span><strong>{money(wallet.available_paise)}</strong><small>Verified rewards only</small></div>
        <div className="statCard"><span>Pending balance</span><strong>{money(wallet.pending_paise)}</strong><small>Awaiting verification</small></div>
      </div>
      <div className="card campaign"><div><div className="eyebrow">SPONSORED CAMPAIGNS</div><h3>Campaigns coming soon</h3><p>Rewarded viewing is not enabled yet. We will activate it only after a provider confirms in writing that cash rewards and Indian traffic are permitted.</p></div><button className="disabledBtn" disabled>Watch ads · Coming soon</button></div>
      <div className="card"><div className="sectionHead"><h3>Request UPI withdrawal</h3><span className="pill">Demo only</span></div><form onSubmit={requestWithdrawal} className="form twoCol">
        <label>UPI ID<input value={upi} onChange={e => setUpi(e.target.value)} placeholder="name@bank" required /></label>
        <label>Amount (₹)<input type="number" min="50" value={amount} onChange={e => setAmount(e.target.value)} required /></label>
        <button className="primary" disabled={busy}>Submit request →</button>
      </form><p className="hint">Minimum request ₹50. This records a request only; no payment is processed.</p></div>
      <div className="card"><h3>Recent transactions</h3>{transactions.length ? <div className="transactions">{transactions.map(t => <div className="tx" key={t.id}><span>{t.kind}<small>{new Date(t.created_at).toLocaleDateString()}</small></span><b>{money(t.amount_paise)}</b><span className="status">{t.status}</span></div>)}</div> : <p className="hint">No transactions yet.</p>}</div>
    </section>}

    {message && <div className="notice" role="status">{message}</div>}
    <section className="safety"><b>Important:</b> This starter is a prototype. It does not display live ads, credit rewards, or transfer money. Do not promise earnings or collect user deposits. Activate cash rewards only after written ad-provider approval, server-side completion verification, legal review and payout-provider approval.</section>
    <footer>© {new Date().getFullYear()} AD WALLET · Built for transparent rewards</footer>
  </main>;
}
