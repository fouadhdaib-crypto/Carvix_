import { useState } from "react";
import UserCarsCard from "../../components/customer/UserCarsCard";
import { useSearchParams, Link, useOutletContext } from "react-router-dom";
import VehicleSelector from "../../components/customer/VehicleSelector";
import "./products.css";

export default function GaragePage() {
  const { user, setVehicle } = useOutletContext();
  const [revision, setRevision] = useState(0);
  const [params, setParams] = useSearchParams();
  return (
    <>
      <h2>
        My garage<em>.</em>
      </h2>
      <VehicleSelector
        onSaved={() => setRevision(revision + 1)}
        garage
        params={params}
        update={setParams}
      />
      {user?.role === "customer" && (
        <UserCarsCard key={revision} onChange={setVehicle} showAdd={false} />
      )}
      <Link to="/shop/search">Shop parts →</Link>
    </>
  );
}
