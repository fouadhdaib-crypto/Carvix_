import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mail, Eye, EyeOff, Lock, User } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";

export default function RegisterPage() {
  const [visible, setVisible] = useState(false);
  const [notice, setNotice] = useState("");
  function submit(e) {
    e.preventDefault();
    setNotice("Preview only. Nothing was sent or saved.");
  }

  return (
    <AuthLayout
      reverse
      title="Create account"
      description="Join CarVix and build your garage."
    >
      <form onSubmit={submit} onChange={() => setNotice("")}>
        <div>
          <label htmlFor="full-name">Full name</label>
          <div className="auth-input">
            <User />
            <input
              id="full-name"
              autoComplete="name"
              placeholder="Your full name"
              required
              pattern=".*\S.*"
            />
          </div>
        </div>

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
              autoComplete="new-password"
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

        <button className="auth-submit" type="submit">
          Create account <ArrowRight />
        </button>
        <div className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
        <div role="status">{notice}</div>
      </form>
    </AuthLayout>
  );
}
