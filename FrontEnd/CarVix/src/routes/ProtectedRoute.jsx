import ForbiddenPage from "../pages/errors/ForbiddenPage";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({
  user,
  loading,
  allowedRole,
  children,
}) {
  if (loading) {
    return <p role="status">Checking your session...</p>;
  }

  if (!user) {
    const login = allowedRole === "admin" ? "/admin/login" : "/login";
    return <Navigate to={login} replace />;
  }

  if (
    !["admin", "seller", "customer"].includes(user.role) ||
    user.role !== allowedRole
  ) {
    return <ForbiddenPage role={user.role} />;
  }

  return children;
}
