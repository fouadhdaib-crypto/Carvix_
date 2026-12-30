import WorkspaceBar from "../components/common/WorkspaceBar";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  User,
  Settings2,
  LayoutGrid,
  Package,
  Clock,
  BriefcaseBusiness,
  Store,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

import Logo from "../components/common/Logo";
import LogoutButton from "../components/ui/LogoutButton";
import "../pages/admin/admin.css";

export default function SellerLayout({ onLogout }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  function closeSidebar() {
    setOpen(false);
  }
  function handleLogout() {
    onLogout();
    navigate("/login", { replace: true });
  }
  return (
    <div
      className={"admin-shell admin-ui" + (collapsed ? " cv-collapsed" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="admin-mobile">
        <Logo href="/" />
        <button
          aria-label="Toggle sidebar"
          aria-expanded={open}
          aria-controls="seller-sidebar"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <button
          className="admin-shade"
          aria-label="Close sidebar"
          onClick={() => setOpen(false)}
        />
      )}
      <aside id="seller-sidebar" className={open ? "expanded" : ""}>
        <div className="sidebar-head">
          <Logo href="/" />
          <button
            aria-label={collapsed ? "Open sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="seller-sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>
        <div role="navigation" aria-label="Seller workspace">
          <strong>Seller workspace</strong>
          <NavLink to="overview" title="Overview" onClick={closeSidebar}>
            <LayoutGrid /> Overview
          </NavLink>
          <NavLink to="products" title="My products" onClick={closeSidebar}>
            <Package /> My products
          </NavLink>
          <NavLink to="pending-review" title="Pending review" onClick={closeSidebar}>
            <Clock /> Pending review
          </NavLink>
          <NavLink to="orders" title="Orders" onClick={closeSidebar}>
            <BriefcaseBusiness /> Orders
          </NavLink>
          <NavLink to="store-settings" title="Store settings" onClick={closeSidebar}>
            <Store /> Store settings
          </NavLink>
          <NavLink to="profile" title="Profile" onClick={closeSidebar}>
            <User /> Profile
          </NavLink>
          <NavLink to="settings" title="Settings" onClick={closeSidebar}>
            <Settings2 /> Settings
          </NavLink>
        </div>
        <LogoutButton title="Log out" onLogout={handleLogout}>Log out</LogoutButton>
      </aside>
      <main>
        <WorkspaceBar />
        <Outlet />
      </main>
    </div>
  );
}
