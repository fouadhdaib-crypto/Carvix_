import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";

export default function ForgotPasswordPage() {
  const [notice, setNotice] = useState("");
  function submit(e) {
    e.preventDefault();
    setNotice("Preview only. Nothing was sent or saved.");
  }

  return (
    <AuthLayout
      title="Reset password"
      description="Enter your email to request a reset link."
    >
      <form onSubmit={submit} onChange={() => setNotice("")}>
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

        <button className="auth-submit" type="submit">
          Send reset link <ArrowRight />
        </button>
        <div className="auth-switch">
          {" "}
          <Link to="/login">Back to login</Link>
        </div>
        <div role="status">{notice}</div>
      </form>
    </AuthLayout>
  );
}
