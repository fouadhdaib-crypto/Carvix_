import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";
import { CarFront, Car, ChevronRight } from "lucide-react";
import { getGarageCars } from "../../api/Profile";
import "./activeCar.css";

export default function ActiveCar({ home = false }) {
  const { user } = useOutletContext();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [error, setError] = useState("");
  const enabled = params.has("vehicle_id");

  useEffect(() => {
    if (user?.role !== "customer") return;
    const controller = new AbortController();
    getGarageCars(controller.signal)
      .then((cars) => {
        setCar(cars.find((item) => item.is_active));
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load your garage.");
      });
    return () => controller.abort();
  }, [user]);

  function toggle() {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (enabled) next.delete("vehicle_id");
    else {
      // Replace any manual vehicle selection, keeping search and price filters.
      next.delete("vehicle_brand_id");
      next.delete("vehicle_model_id");
      next.delete("vehicle_year");
      next.delete("variant_id");
      next.set("vehicle_id", car.id);
    }
    navigate("/shop/search?" + next);
  }

  if (user?.role !== "customer" && !enabled) {
    if (!home) return null;
    return (
      <div className="active-vehicle">
        <Car aria-hidden="true" />
        <strong>Your garage</strong>
        <Link to="/shop/garage">
          Open garage <ChevronRight size={18} />
        </Link>
      </div>
    );
  }
  const ready = car?.variant_id && car.year;
  return (
    <div className="active-vehicle">
      {home ? <Car aria-hidden="true" /> : <CarFront aria-hidden="true" />}
      {home && <strong>Your garage</strong>}
      <div>
        {car && (
          <>
            {!home && "Your active car · "}
            <strong>
              {car.brand?.name} {car.model?.name} {home && "· "}
              {car.year}
            </strong>{" "}
            <span>
              {car.engine_code} {car.trim}
            </span>
          </>
        )}
        {!car &&
          (error || (car === null ? "Loading garage…" : "No active car"))}
      </div>
      <Link to="/shop/garage">
        {car ? "Change car" : "Open garage"}
        {home && <ChevronRight size={18} />}
      </Link>
      <label>
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          disabled={!enabled && !ready}
          onChange={toggle}
        />
        Fits my car only
      </label>
    </div>
  );
}
