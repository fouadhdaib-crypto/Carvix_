import { useState } from "react";
import { login } from "../../api/Auth";
import { Navigate } from "react-router-dom";
import { ArrowRight, Mail, Eye, EyeOff, Lock } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";

export default function AdminLoginPage({ user, onLogin }) {
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/admin" replace />;
  async function submit(e) {
    e.preventDefault();
    const { email, password } = e.currentTarget.elements;
    setBusy(true);
    try {
      const account = await login(email.value, password.value);
      onLogin(account);
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Admin sign in"
      description="Use your administrator account to manage CarVix."
    >
      <form onSubmit={submit} onChange={() => setNotice("")}>
        <div>
          <label htmlFor="email">Admin email</label>
          <div className="auth-input">
            <Mail />
            <input
              type="email"
              id="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </div>
        </div>

        <div>
          <div className="auth-row">
            <label htmlFor="password">Password</label>
          </div>
          <div className="auth-input">
            <Lock />
            <input
              id="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </div>

        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? "Signing in…" : "Sign in to admin"} <ArrowRight />
        </button>

        <div role="alert">{notice}</div>
      </form>
    </AuthLayout>
  );
}
