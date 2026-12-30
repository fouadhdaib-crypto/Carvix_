import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowRight, Mail, Lock, Eye, EyeOff } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";
import { login } from "../../api/Auth";

export default function LoginPage({ user, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Invalid email or password");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const account = await login(email, password);
      onLogin(account);
      const savedUser = {
        id: account.id,
        name: account.name,
        role: account.role,
        Imagepath: account.profile_image_path,
      };
      localStorage.setItem("UserData", JSON.stringify(savedUser));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }
  if (user?.role === "customer") return <Navigate to="/shop" replace />;
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  if (user?.role === "seller") return <Navigate to="/seller" replace />;
  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your CarVix account."
    >
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <div className="auth-input">
            <Mail />
            <input
              type="email"
              id="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </div>

        <div>
          <div className="auth-row">
            <label htmlFor="password">Password</label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          <div className="auth-input">
            <Lock />
            <input
              id="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              required
              onChange={(event) => setPassword(event.target.value)}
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

        <button className="auth-submit" type="submit" disabled={loading}>
          Log in <ArrowRight />
        </button>
        <div className="auth-switch">
          Don’t have an account? <Link to="/register">Create account</Link>
        </div>

        {error && <p className="LoginErorr">{error}</p>}
      </form>
    </AuthLayout>
  );
}
