import WorkspaceBar from "../components/common/WorkspaceBar";
import "../pages/admin/adminUi.css";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import {
  User,
  LayoutGrid,
  SquareKanban,
  Layers,
  ShoppingCart,
  Store,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react"; //iCONS

import Logo from "../components/common/Logo";
import LogoutButton from "../components/ui/LogoutButton";
import "../pages/admin/admin.css";

export default function AdminLayout({ onLogout }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  function closeSidebar() {
    setOpen(false);
  }
  function handleLogout() {
    onLogout();
    navigate("/admin/login", { replace: true });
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
          aria-controls="admin-sidebar"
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
      <aside id="admin-sidebar" className={open ? "expanded" : ""}>
        <div className="sidebar-head">
          <Logo href="/" />
          <button
            aria-label={collapsed ? "Open sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            aria-controls="admin-sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </button>
        </div>
        <div role="navigation" aria-label="Workspace">
          <strong>Workspace</strong>
          <NavLink to="dashboard" title="Dashboard" onClick={closeSidebar}>
            <LayoutGrid /> Dashboard
          </NavLink>
          <NavLink to="brands" title="Brands &amp; models" onClick={closeSidebar}>
            <SquareKanban /> Brands &amp; models
          </NavLink>
          <NavLink to="products" title="Manage products" onClick={closeSidebar}>
            <Layers /> Manage products
          </NavLink>
          <NavLink to="orders" title="Orders" onClick={closeSidebar}>
            <ShoppingCart /> Orders
          </NavLink>
          <NavLink to="sellers" title="Sellers &amp; stores" onClick={closeSidebar}>
            <Store /> Sellers &amp; stores
          </NavLink>
        </div>
        <div role="navigation" aria-label="Manage">
          <strong>Manage</strong>
          <NavLink to="users" title="Users" onClick={closeSidebar}>
            <Users /> Users
          </NavLink>
          <NavLink to="settings" title="Settings" onClick={closeSidebar}>
            <Settings /> Settings
          </NavLink>
          <NavLink to="profile" title="Profile" onClick={closeSidebar}>
            <User /> Profile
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
