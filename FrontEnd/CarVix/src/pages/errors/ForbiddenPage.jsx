import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import AuthLayout from "../../layouts/AuthLayout";

export default function ForbiddenPage({ role }) {
  let home = "/";
  let label = "Back to home";
  if (role === "customer") {
    home = "/shop";
    label = "Go to shop";
  }
  if (role === "seller") {
    home = "/seller";
    label = "Go to seller overview";
  }
  if (role === "admin") {
    home = "/admin";
    label = "Go to dashboard";
  }

  return (
    <AuthLayout
      title="403 · Access denied"
      description="You're signed in, but your account doesn't have access to this page."
    >
      <Link className="auth-submit" to={home} replace>
        {label} <ArrowRight />
      </Link>
    </AuthLayout>
  );
}
