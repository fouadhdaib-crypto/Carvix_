import { getGarageCars } from "../../api/Profile";
import { useState, useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { getVehicleOptions, saveGarageCar } from "../../api/Vehicles";

const vehicleKeys = [
  "vehicle_brand_id",
  "vehicle_model_id",
  "vehicle_year",
  "variant_id",
];

async function getActiveVehicle(user, signal) {
  if (!user) {
    return JSON.parse(localStorage.getItem("carvix.garage"));
  }

  const cars = await getGarageCars(signal);
  const car = cars.find((item) => item.is_active);
  if (!car) return null;
  return [car.brand?.id, car.model?.id, car.year, car.variant_id];
}

export default function VehicleSelector({
  params,
  update,
  garage = false,
  onSaved,
  counts,
}) {
  const { user, setVehicle } = useOutletContext();
  const [catalog, setCatalog] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [activeCar, setActiveCar] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getVehicleOptions(controller.signal)
      .then(setCatalog)
      .catch(() => {
        if (!controller.signal.aborted)
          setMessage("Vehicle options unavailable.");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (garage || user) return;
    const controller = new AbortController();
    getActiveVehicle(user, controller.signal)
      .then((car) => {
        if (!controller.signal.aborted) setActiveCar(car);
      })
      .catch(() => {
        if (!controller.signal.aborted) setActiveCar(null);
      });
    return () => controller.abort();
  }, [user, garage]);

  if (!catalog) return <p role="status">{message || "Loading vehicles…"}</p>;
  const makes = catalog.data;
  const make = makes.find(
    (item) => item.id === Number(params.get("vehicle_brand_id")),
  );
  const models = make?.car_models || [];
  const model = models.find(
    (item) => item.id === Number(params.get("vehicle_model_id")),
  );
  const years = [];
  const availableVariants = model?.car_variants || [];
  for (const car of availableVariants) {
    const lastYear = Math.min(
      car.year_to || catalog.max_year,
      catalog.max_year,
    );
    for (let year = car.year_from; year <= lastYear; year++) {
      if (!years.includes(year)) years.push(year);
    }
  }
  years.sort((a, b) => b - a);
  const year = Number(params.get("vehicle_year"));
  const variants = availableVariants.filter(
    (item) => item.year_from <= year && (!item.year_to || year <= item.year_to),
  );
  const variant = variants.find(
    (item) => item.id === Number(params.get("variant_id")),
  );
  const label =
    variant &&
    [make.name, model.name, year, variant.engine_code, variant.trim].join(" ");

  let title = "Select your vehicle";
  if (label) title = garage ? label : "Parts for " + label;

  const activeMake = makes.find((item) => item.id === Number(activeCar?.[0]));
  const activeModel = activeMake?.car_models.find(
    (item) => item.id === Number(activeCar?.[1]),
  );
  const activeLabel = activeModel
    ? [activeMake.name, activeModel.name, activeCar[2]].join(" ")
    : "";
  const fitsMyCar =
    Boolean(activeLabel) &&
    vehicleKeys.every(
      (key, index) => Number(params.get(key)) === Number(activeCar[index]),
    );
  function option(group, value, label) {
    if (garage || !counts)
      return (
        <option key={value} value={value}>
          {label}
        </option>
      );
    const count = counts[group][value] || 0;
    return (
      <option key={value} value={value} disabled={count === 0}>
        {label} ({count})
      </option>
    );
  }

  function select(field, value) {
    const next = new URLSearchParams(params);
    // Reset only the choices that depend on this field.
    if (field === "vehicle_brand_id") next.delete("vehicle_model_id");
    if (field === "vehicle_brand_id" || field === "vehicle_model_id")
      next.delete("vehicle_year");
    if (field !== "variant_id") next.delete("variant_id");
    if (value) next.set(field, value);
    else next.delete(field);
    setMessage("");
    update(next);
  }

  async function useMyCar() {
    setMessage("");
    if (!garage && fitsMyCar) {
      const next = new URLSearchParams(params);
      for (const key of vehicleKeys) next.delete(key);
      update(next);
      return;
    }

    setBusy(true);
    try {
      const values = await getActiveVehicle(user);
      setActiveCar(values);
      if (!values) {
        setMessage("No active car. Save a vehicle in your garage first.");
        return;
      }
      const [brandId, modelId, savedYear, variantId] = values.map(Number);
      const brand = makes.find((item) => item.id === brandId);
      const savedModel = brand?.car_models.find((item) => item.id === modelId);
      const match = savedModel?.car_variants.find(
        (item) => item.id === variantId,
      );
      if (
        !match ||
        !savedYear ||
        savedYear < match.year_from ||
        savedYear > (match.year_to ?? catalog.max_year)
      ) {
        setMessage("Check your vehicle and year in Garage.");
        return;
      }
      const next = new URLSearchParams(params);
      next.set("vehicle_brand_id", brandId);
      next.set("vehicle_model_id", modelId);
      next.set("vehicle_year", savedYear);
      next.set("variant_id", variantId);
      update(next);
    } catch {
      setMessage("Could not load your garage. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function saveCar() {
    setBusy(true);
    try {
      if (user) {
        await saveGarageCar(variant.id, year);
        onSaved?.();
      } else {
        localStorage.setItem(
          "carvix.garage",
          JSON.stringify([make.id, model.id, year, variant.id]),
        );
      }
      setVehicle(label);
      setMessage(user ? "Saved to your garage." : "Saved on this device.");
    } catch {
      setMessage("Could not save this car. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="vehicle-picker">
      <div className="vehicle-title">
        <div>
          <strong>{title}</strong>
          {!user && !garage && activeLabel && (
            <p className="active-car-label">Active car: {activeLabel}</p>
          )}
        </div>
        {(garage || !user) && (
          <button
            type="button"
            className={!garage ? "my-car-filter" : undefined}
            disabled={busy}
            aria-pressed={garage ? undefined : fitsMyCar}
            onClick={useMyCar}
          >
            {garage
              ? "Use my car"
              : fitsMyCar
                ? "Show parts for all cars"
                : "Use my car"}
          </button>
        )}
      </div>
      <div className="vehicle-fields">
        <label>
          Make
          <select
            value={make?.id || ""}
            onChange={(e) => select("vehicle_brand_id", e.target.value)}
          >
            <option value="">Select make</option>
            {makes.map((item) => option("makes", item.id, item.name))}
          </select>
        </label>
        <label>
          Model
          <select
            disabled={!make}
            value={model?.id || ""}
            onChange={(e) => select("vehicle_model_id", e.target.value)}
          >
            <option value="">Select model</option>
            {models.map((item) => option("models", item.id, item.name))}
          </select>
        </label>
        <label>
          Year
          <select
            disabled={!model}
            value={year || ""}
            onChange={(e) => select("vehicle_year", e.target.value)}
          >
            <option value="">Select year</option>
            {years.map((item) => option("years", item, item))}
          </select>
        </label>
        <label>
          Engine / Trim
          <select
            disabled={!years.includes(year)}
            value={variant?.id || ""}
            onChange={(e) => select("variant_id", e.target.value)}
          >
            <option value="">Select engine / trim</option>
            {variants.map((item) =>
              option("variants", item.id, item.engine_code + " · " + item.trim),
            )}
          </select>
        </label>
      </div>
      {!garage && make && (
        <div className="filter-chips">
          <button onClick={() => select("vehicle_brand_id", "")}>
            {make.name} ×
          </button>
          {model && (
            <button onClick={() => select("vehicle_model_id", "")}>
              {model.name} ×
            </button>
          )}
          {years.includes(year) && (
            <button onClick={() => select("vehicle_year", "")}>{year} ×</button>
          )}
          {variant && (
            <button onClick={() => select("variant_id", "")}>
              {variant.engine_code} · {variant.trim} ×
            </button>
          )}
        </div>
      )}
      {garage && (
        <button
          className="cv-cta"
          disabled={!variant || busy}
          onClick={saveCar}
        >
          Save vehicle
        </button>
      )}
      {message && (
        <p role="status">
          {message} {!garage && <Link to="/shop/garage">Garage →</Link>}
        </p>
      )}
    </section>
  );
}
