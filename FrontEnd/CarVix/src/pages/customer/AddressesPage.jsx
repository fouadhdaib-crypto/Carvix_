import AccountLayout from "./AccountLayout";
import { Link, useOutletContext } from "react-router-dom";
export default function AddressesPage() {
  const { user } = useOutletContext();
  return (
    <AccountLayout>
      <h2>
        Addresses<em>.</em>
      </h2>
      {user ? (
        <div className="cv-box">Saved addresses are not connected yet.</div>
      ) : (
        <Link className="cv-cta" to="/login" state={{ fromShop: true }}>
          Log in to view your addresses
        </Link>
      )}
    </AccountLayout>
  );
}
