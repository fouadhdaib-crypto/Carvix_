import ThemeToggle from "../ui/ThemeToggle";
import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useSearchParams,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  ChevronDown,
  Settings,
  MapPin,
  Package,
  LogIn,
  UserPlus,
} from "lucide-react";
import Logo from "./Logo";
import LogoutButton from "../ui/LogoutButton";
export default function Navbar({ user, logout, count }) {
  const [open, setOpen] = useState(false);
  const account = useRef(null);
  const button = useRef(null);
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleSearch(e) {
    e.preventDefault();
    const onList = pathname === "/shop/search" || pathname === "/shop/products";
    const next = new URLSearchParams(onList ? params : "");
    next.delete("page");
    if (search.trim()) next.set("q", search.trim());
    else next.delete("q");
    navigate("/shop/search?" + next);
  }

  useEffect(() => {
    if (!open) return;
    function closeOutside(e) {
      if (!account.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      setOpen(false);
      button.current.focus();
    }
  }
  return (
    <header className="cv-bar">
      <Logo href="/" />
      <nav aria-label="Shop">
        <NavLink to="/shop" end>
          Home
        </NavLink>
        <NavLink to="/shop/search">Shop parts</NavLink>
        <NavLink to="/shop/garage">Garage</NavLink>
        <NavLink to="/shop/orders">Orders</NavLink>
        <NavLink to="/shop/help">Help</NavLink>
      </nav>
      <form role="search" onSubmit={handleSearch}>
        <input
          aria-label="Search parts"
          name="q"
          maxLength={100}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search parts…"
        />
        <button aria-label="Search">
          <Search />
        </button>
      </form>
          <ThemeToggle />
      <Link aria-label="Wishlist" to="/shop/wishlist">
        <Heart />
      </Link>
      <Link
        className="cv-bag"
        aria-label={"Cart, " + count + " items"}
        to="/shop/cart"
      >
        <ShoppingBag />
        {count > 0 && <b>{count}</b>}
      </Link>
      <div
        ref={account}
        className="cv-account"
        onKeyDown={handleKeyDown}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <button
          ref={button}
          aria-expanded={open}
          aria-label="Account"
          onClick={() => setOpen(!open)}
        >
          <UserRound />
          <ChevronDown size={14} />
        </button>
        {open && (
          <div className="cv-menu">
            <strong>{user?.name || "My account"}</strong>

            {!user && (
              <>
                <Link to="/login" state={{ fromShop: true }}>
                  <LogIn />
                  Log in
                </Link>
                <Link to="/register">
                  <UserPlus />
                  Create account
                </Link>
              </>
            )}

            {user && <LogoutButton onLogout={logout} />}

            <Link to="/shop/profile">
              <UserRound />
              Profile
            </Link>
            <Link to="/shop/orders">
              <Package />
              My orders
            </Link>
            <Link to="/shop/addresses">
              <MapPin />
              Addresses
            </Link>
            <Link to="/shop/settings">
              <Settings />
              Settings
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
