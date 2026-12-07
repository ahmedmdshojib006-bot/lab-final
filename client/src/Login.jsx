import React, { useState } from "react";
import api from "./api";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("Admin@12345");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check backend and MongoDB.");
    } finally {
      setBusy(false);
    }
  }

  return <section>
    <h2>Admin Login</h2>
    <form className="admin-form login-form" onSubmit={submit}>
      <label>Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
    </form>
    {error && <p className="error">{error}</p>}
    <p className="hint">Seed admin: admin@gmail.com / Admin@12345</p>
  </section>;
}
