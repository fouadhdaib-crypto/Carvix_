import { getCurrentUser } from "../api/Auth";
import ProtectedRoute from "./ProtectedRoute";
import { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import LandingPage from "../pages/public/LandingPage";

import CustomerLayout from "../layouts/CustomerLayout";
import CustomerHome from "../pages/customer/HomePage";
import CustomerProducts from "../pages/customer/ProductsPage";
import CustomerProductDetails from "../pages/customer/ProductDetailsPage";
import CustomerGarage from "../pages/customer/GaragePage";
import CheckoutPage from "../pages/customer/CheckoutPage";
import CustomerCart from "../pages/customer/CartPage";
import CustomerWishlist from "../pages/customer/WishlistPage";
import CustomerOrders from "../pages/customer/OrdersPage";
import CustomerProfile from "../pages/customer/ProfilePage";
import CustomerSettings from "../pages/customer/SettingsPage";
import CustomerAddresses from "../pages/customer/AddressesPage";
import CustomerHelp from "../pages/customer/HelpPage";
import SellerLayout from "../layouts/SellerLayout";
import OverviewPage from "../pages/seller/OverviewPage";
import MyProductsPage from "../pages/seller/MyProductsPage";
import PendingReviewPage from "../pages/seller/PendingReviewPage";
import SellerOrdersPage, {
  SellerOrderDetails,
} from "../pages/seller/SellerOrdersPage";
import StoreSettingsPage from "../pages/seller/StoreSettingsPage";

import AdminLayout from "../layouts/AdminLayout";
import AdminLoginPage from "../pages/admin/AdminLoginPage";
import DashboardPage from "../pages/admin/DashboardPage";
import BrandsPage from "../pages/admin/BrandsPage";
import ProductsPage from "../pages/admin/ProductsPage";
import OrdersPage from "../pages/admin/OrdersPage";
import SellersPage from "../pages/admin/SellersPage";
import UsersPage from "../pages/admin/UsersPage";
import SettingsPage, { WorkspaceProfile } from "../pages/admin/SettingsPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";

export default function AppRouter() {
  const [loggedInUser, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);

  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const user = await getCurrentUser();
        if (active) setUser(user);
      } catch {
        if (active) setSessionError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, []);

  function signedIn(user) {
    setSessionError(false);
    setUser(user);
  }

  function protect(role, layout) {
    if (sessionError)
      return (
        <p role="alert">
          Could not check your session.{" "}
          <button onClick={() => window.location.reload()}>Retry</button>
        </p>
      );
    return (
      <ProtectedRoute user={loggedInUser} loading={loading} allowedRole={role}>
        {layout}
      </ProtectedRoute>
    );
  }

  // Wait for the session before choosing between the guest and account carts.
  const checkingSession = <p role="status">Checking your session…</p>;
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            loading ? (
              checkingSession
            ) : (
              <LoginPage user={loggedInUser} onLogin={signedIn} />
            )
          }
        />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route
          path="/shop"
          element={
            loading ? (
              checkingSession
            ) : (
              <CustomerLayout user={loggedInUser} setUser={setUser} />
            )
          }
        >
          <Route index element={<CustomerHome />} />
          <Route path="search" element={<CustomerProducts />} />
          <Route path="products/:id" element={<CustomerProductDetails />} />
          <Route path="garage" element={<CustomerGarage />} />
          <Route path="cart" element={<CustomerCart />} />
          <Route
            path="checkout"
            element={protect("customer", <CheckoutPage />)}
          />
          <Route path="wishlist" element={<CustomerWishlist />} />
          <Route
            path="orders"
            element={protect("customer", <CustomerOrders />)}
          />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="settings" element={<CustomerSettings />} />
          <Route path="addresses" element={<CustomerAddresses />} />
          <Route path="help" element={<CustomerHelp />} />
          <Route path="products" element={<CustomerProducts />} />
        </Route>
        <Route
          path="/admin/login"
          element={
            loading ? (
              checkingSession
            ) : (
              <AdminLoginPage user={loggedInUser} onLogin={signedIn} />
            )
          }
        />
        <Route
          path="/admin"
          element={protect(
            "admin",
            <AdminLayout onLogout={() => setUser(null)} />,
          )}
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profile" element={<WorkspaceProfile />} />
          <Route path="catalog" element={<BrandsPage />} />
          <Route path="brands" element={<BrandsPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="sellers" element={<SellersPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route
          path="/seller/login"
          element={<Navigate to="/login" replace />}
        />
        <Route
          path="/seller"
          element={protect(
            "seller",
            <SellerLayout onLogout={() => setUser(null)} />,
          )}
        >
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="dashboard" element={<OverviewPage />} />
          <Route path="profile" element={<WorkspaceProfile />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="orders/:id" element={<SellerOrderDetails />} />
          <Route path="overview" element={<OverviewPage />} />
          <Route path="products" element={<MyProductsPage />} />
          <Route path="pending-review" element={<PendingReviewPage />} />
          <Route path="orders" element={<SellerOrdersPage />} />
          <Route path="store-settings" element={<StoreSettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
