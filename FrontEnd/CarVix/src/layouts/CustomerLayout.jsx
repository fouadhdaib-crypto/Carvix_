import { getCart } from "../api/Cart";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import "../pages/customer/customer.css";

import useSaved from "../hooks/useSaved";

export default function CustomerLayout({ user, setUser }) {
  const [cart, setCart] = useSaved("carvix.parts", []);
  const [wishlist, setWishlist] = useSaved("carvix.wishlist", []);
  const [vehicle, setVehicle] = useSaved("carvix.vehicle", "");
  const customerId = user?.role === "customer" ? user.id : null;
  const [accountCart, setAccountCart] = useState(null);
  const [cartError, setCartError] = useState("");
  const [cartBusy, setCartBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const serverCart =
    customerId && accountCart?.owner === customerId ? accountCart.data : null;
  const cartLoading = Boolean(customerId && !serverCart && !cartError);

  useEffect(() => {
    if (!customerId) return;
    const controller = new AbortController();
    getCart(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setAccountCart({ owner: customerId, data });
      })
      .catch((err) => {
        if (!controller.signal.aborted) setCartError(err.message);
      });
    return () => controller.abort();
  }, [customerId, retry]);

  function reloadCart() {
    setCartError("");
    setRetry(retry + 1);
  }

  async function changeCart(action) {
    if (cartBusy || !serverCart) return false;
    setCartBusy(true);
    setCartError("");
    try {
      const data = await action();
      setAccountCart({ owner: customerId, data });
      return true;
    } catch (err) {
      setCartError(err.message);
      return false;
    } finally {
      setCartBusy(false);
    }
  }

  let localCount = 0;
  for (const item of cart) {
    localCount += item.quantity || 1;
  }
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.key]);
  function logout() {
    setUser(null);
    navigate("/login", { replace: true });
  }
  return (
    <div className="cv">
      <Navbar
        key={location.key}
        user={user}
        logout={logout}
        count={customerId ? (serverCart?.item_count || 0) : localCount}
      />
      <main>
        {customerId && cartError && (
          <p role="alert">
            {cartError} <button onClick={reloadCart}>Reload cart</button>
          </p>
        )}
        <Outlet
          context={{
            user,
            cart,
            setCart,
            serverCart,
            cartLoading,
            cartBusy,
            changeCart,
            reloadCart,
            wishlist,
            setWishlist,
            vehicle,
            setVehicle,
          }}
        />
      </main>
      <Footer />
    </div>
  );
}
