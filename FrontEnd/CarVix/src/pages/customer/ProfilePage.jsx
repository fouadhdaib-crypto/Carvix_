import AccountLayout from "./AccountLayout";
import { useState, useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Settings } from "lucide-react";
import { getProfile } from "../../api/Profile";
import UserCard from "../../components/customer/UserCard";
import UserCarsCard from "../../components/customer/UserCarsCard";

export default function ProfilePage() {
  const { user, setVehicle } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    getProfile(controller.signal)
      .then(setProfile)
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Could not load your profile. Please refresh.");
      });
    return () => controller.abort();
  }, [user]);

  return (
    <AccountLayout>
      <title>My profile | CarVix</title>
      <h2>
        My profile<em>.</em>
      </h2>
      {!user && (
        <Link className="cv-cta" to="/login" state={{ fromShop: true }}>
          Log in to view your profile
        </Link>
      )}
      {user && (
        <div className="profile-grid">
          {error && <p role="alert">{error}</p>}
          {!error && profile && (
            <UserCard user={profile}>
              <Link to="/shop/settings">
                <Settings /> Account settings
              </Link>
            </UserCard>
          )}
          {!error && !profile && <p role="status">Loading profile…</p>}
          {user.role === "customer" && (
            <UserCarsCard key={user.id} onChange={setVehicle} />
          )}
        </div>
      )}
    </AccountLayout>
  );
}
