import { Link } from "react-router-dom";
import Logo from "./Logo";
export default function Footer() {
  return (
    <footer>
      <Logo href="/" />
      <Link to="/">BMW tour</Link>
      <Link to="/shop/search">Shop parts</Link>
      <Link to="/shop/garage">Garage</Link>
      <Link to="/shop/wishlist">Wishlist</Link>
      <Link to="/shop/orders">Orders</Link>
      <Link to="/shop/profile">Profile</Link>
      <Link to="/shop/addresses">Addresses</Link>
      <Link to="/shop/help">Help</Link>
    </footer>
  );
}
