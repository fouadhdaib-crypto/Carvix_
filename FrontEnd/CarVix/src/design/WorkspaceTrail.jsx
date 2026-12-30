import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function WorkspaceTrail({ title }) {
  const { pathname } = useLocation();
  const admin = pathname.startsWith("/admin/");
  return (
    <nav className="workspace-trail" aria-label="Breadcrumb">
      <Link to={admin ? "/admin/dashboard" : "/seller/overview"}>
        {admin ? "Admin" : "Seller"}
      </Link>
      <ChevronRight size={14} />
      {pathname.startsWith("/seller/orders/") && (
        <>
          <Link to="/seller/orders">Orders</Link>
          <ChevronRight size={14} />
        </>
      )}
      <span aria-current="page">{title}</span>
    </nav>
  );
}
