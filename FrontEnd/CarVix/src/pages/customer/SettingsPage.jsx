import AccountLayout from "./AccountLayout";
import { Link } from "react-router-dom";
export default function SettingsPage() {
  return (
    <AccountLayout>
      <h2>
        Settings<em>.</em>
      </h2>
      <div className="cv-box">
        <Link to="/shop/profile">My profile →</Link>
        <Link to="/shop/addresses">Delivery addresses →</Link>
        <Link to="/shop/garage">Change vehicle →</Link>
        <Link to="/forgot-password">Reset password →</Link>
      </div>
    </AccountLayout>
  );
}
