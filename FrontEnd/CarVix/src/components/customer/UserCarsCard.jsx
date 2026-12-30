import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, Trash2, Check, ArrowUpRight } from "lucide-react";
import {
  getGarageCars,
  removeGarageCar,
  setActiveCar,
  uploadCarImage,
} from "../../api/Profile";
import "./profileCards.css";

function carName(car) {
  return [car.year, car.brand?.name, car.model?.name].filter(Boolean).join(" ");
}

function shopLink(car) {
  const params = new URLSearchParams({
    vehicle_brand_id: car.brand.id,
    vehicle_model_id: car.model.id,
    vehicle_year: car.year,
    variant_id: car.variant_id,
  });
  return "/shop/search?" + params;
}

export default function UserCarsCard({ onChange, showAdd = true }) {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [uploading, setUploading] = useState(null);
  const [error, setError] = useState("");

  const [removing, setRemoving] = useState(null);
  const busy = saving !== null || uploading !== null || removing !== null;

  useEffect(() => {
    const controller = new AbortController();
    getGarageCars(controller.signal)
      .then(setCars)
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Could not load your cars. Please refresh.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function changePhoto(event, id) {
    const file = event.target.files[0];
    if (!file) return;
    // Allow choosing the same file again after a failed upload.
    event.target.value = "";
    if (
      file.size > 5 * 1024 * 1024 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      setError("Choose a JPG, PNG or WebP photo up to 5 MB.");
      return;
    }
    setUploading(id);
    setError("");
    try {
      const updated = await uploadCarImage(id, file);
      setCars(cars.map((car) => (car.id === id ? updated : car)));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(null);
    }
  }

  async function changeCar(id) {
    setSaving(id);
    setError("");
    try {
      const active = await setActiveCar(id);
      // Only switch the selection after Laravel confirms the change.
      setCars(cars.map((car) => ({ ...car, is_active: car.id === active.id })));
      updateVehicle(active);
    } catch {
      setError("Could not switch cars. Please try again.");
    } finally {
      setSaving(null);
    }
  }

  function updateVehicle(car) {
    if (!onChange) return;
    if (!car) {
      onChange("");
      return;
    }
    let label = carName(car);
    if (car.engine_code) label += " " + car.engine_code;
    if (car.trim) label += " " + car.trim;
    onChange(label.trim());
  }

  async function removeCar(car) {
    const name = carName(car) || "this car";
    if (
      !window.confirm(
        "Remove " +
          name +
          " from your garage? Its saved photo will also be deleted.",
      )
    )
      return;
    setRemoving(car.id);
    setError("");
    try {
      await removeGarageCar(car.id);
      const remaining = cars.filter((item) => item.id !== car.id);
      setCars(remaining);
      if (car.is_active) {
        updateVehicle(null);
        // Laravel selects the next active car after deletion.
        if (remaining.length) {
          const updated = await getGarageCars();
          setCars(updated);
          updateVehicle(updated.find((item) => item.is_active));
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setRemoving(null);
    }
  }

  function photoLabel(car) {
    if (uploading === car.id) return "Uploading…";
    if (car.image_url) return "Change photo";
    return "Upload photo";
  }
  return (
    <section className="garage-card" aria-label="My cars">
      <div className="garage-title">
        <h3>My cars</h3>
        {showAdd && <Link to="/shop/garage">+ Add a car</Link>}
      </div>
      {loading && <p role="status">Loading cars…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && !cars.length && (
        <p>No saved cars yet. Add a car to shop by vehicle.</p>
      )}
      {cars.length > 0 && !cars.some((car) => car.is_active) && (
        <p>Choose a car to make it active.</p>
      )}
      {cars.map((car) => (
        <div
          key={car.id}
          className={car.is_active ? "garage-row selected" : "garage-row"}
        >
          <div className="garage-photo">
            <img
              src={car.image_url || "/tour/165.webp"}
              crossOrigin={car.image_url ? "use-credentials" : undefined}
              alt={car.image_url ? carName(car) : "Default car photo"}
              onError={(event) => {
                const image = event.currentTarget;
                if (image.getAttribute("src") !== "/tour/165.webp") {
                  image.src = "/tour/165.webp";
                  image.alt = "Default car photo";
                }
              }}
            />
            <label>
              <Camera aria-hidden="true" />
              {photoLabel(car)}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label={"Upload photo for " + carName(car)}
                disabled={busy}
                onChange={(event) => changePhoto(event, car.id)}
              />
            </label>
          </div>
          <div>
            <h4>{carName(car) || "Saved vehicle"}</h4>
            {(!car.brand || !car.model) && (
              <p>
                Vehicle details incomplete. Add a car from the catalog to filter
                parts.
              </p>
            )}
            <p>{[car.engine_code, car.trim].filter(Boolean).join(" · ")}</p>
            {car.mileage != null && (
              <p>{Number(car.mileage).toLocaleString("en-US")} km</p>
            )}
            {car.is_active &&
              car.brand &&
              car.model &&
              car.variant_id &&
              car.year && (
                <Link to={shopLink(car)}>
                  Shop parts <ArrowUpRight />
                </Link>
              )}
          </div>
          <div className="garage-actions">
            {car.is_active ? (
              <span role="status">
                <Check /> Active car
              </span>
            ) : (
              <button
                type="button"
                onClick={() => changeCar(car.id)}
                disabled={busy}
              >
                {saving === car.id ? "Switching…" : "Use this car"}
              </button>
            )}
            <button
              className="garage-remove"
              type="button"
              disabled={busy}
              onClick={() => removeCar(car)}
              aria-label={"Remove car " + carName(car)}
            >
              <Trash2 aria-hidden="true" />{" "}
              {removing === car.id ? "Removing…" : "Remove car"}
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
