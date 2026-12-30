import ShopBlueprint from "../../components/customer/ShopBlueprint";
import ActiveCar from "../../components/customer/ActiveCar";
import { useEffect, useState, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import ProductCard from "../../components/customer/ProductCard";
import ProductFilters from "../../components/customer/ProductFilters";
import VehicleSelector from "../../components/customer/VehicleSelector";
import getProducts from "../../api/Products";
import "./products.css";

export default function ProductsPage() {
  const drawer = useRef(null);
  const { pathname, key: requestKey } = useLocation();
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [finishedKey, setFinishedKey] = useState(null);
  const loading = requestKey !== finishedKey;
  const [error, setError] = useState("");

  function moveBlueprint(event) {
    if (event.pointerType !== "mouse") return;
    const area = event.currentTarget;
    const box = area.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    area.style.setProperty("--dx", (x - 0.5) * 18 + "px");
    area.style.setProperty("--dy", (y - 0.5) * 6 + "px");
  }

  function update(next) {
    next.delete("page");
    setParams(next);
  }

  function changeFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);

    update(next);
  }

  function toggleFilter(key, value) {
    const next = new URLSearchParams(params);
    if (next.getAll(key).includes(value)) next.delete(key, value);
    else next.append(key, value);
    update(next);
  }

  function changePage(number) {
    const next = new URLSearchParams(params);
    next.set("page", number);
    setParams(next);
  }

  useEffect(() => {
    const controller = new AbortController();
    async function loadProducts() {
      try {
        const data = await getProducts(params, controller.signal);
        if (controller.signal.aborted) return;
        if (data.meta.current_page > data.meta.last_page) {
          const next = new URLSearchParams(params);
          next.set("page", data.meta.last_page);
          setParams(next, { replace: true });
          return;
        }
        setError("");
        setResult(data);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setFinishedKey(requestKey);
      }
    }
    // Wait briefly so typing doesn't send a request for every letter.
    const timer = setTimeout(loadProducts, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [params, setParams, requestKey]);

  const options = result?.options || {};
  const products = result?.data || [];
  const total = result?.meta.total || 0;
  const page = result?.meta.current_page || 1;
  const totalPages = result?.meta.last_page || 1;
  const start = (page - 1) * (result?.meta.per_page || 8);
  const listState = {
    ids: result?.ids,
    back: pathname + "?" + params.toString(),
  };

  function chipLabel(key, value) {
    if (key === "stock") return "In stock";
    if (key === "min_price") return "From " + value + " JOD";
    if (key === "max_price") return "Up to " + value + " JOD";
    if (key === "q") return "Search: " + value;
    if (key === "sort")
      return value === "low" ? "Lowest price" : "Highest price";
    if (!Array.isArray(options[key])) return value;
    const item = options[key].find((option) => String(option.value) === value);
    return item?.label || value;
  }

  const pages = [];
  for (let number = 1; number <= totalPages; number++) {
    pages.push(number);
  }

  const chips = [];
  for (const [key, value] of params) {
    // The vehicle selector already shows these choices.
    if (key === "page" || key.startsWith("vehicle_") || key === "variant_id")
      continue;
    chips.push({ key, value, label: chipLabel(key, value) });
  }
  let drawerLabel = "Show " + total + " products";
  if (error) drawerLabel = "Close";
  if (loading) drawerLabel = "Loading…";

  const filters = (
    <ProductFilters
      options={options}
      params={params}
      change={changeFilter}
      toggle={toggleFilter}
    />
  );

  return (
    <div className="shop-products">
      <title>
        {(loading || error ? "Shop parts" : total + " products") + " | CarVix"}
      </title>
      <div
        className="catalog-intro"
        onPointerMove={moveBlueprint}
        onPointerLeave={(event) => {
          event.currentTarget.style.removeProperty("--dx");
          event.currentTarget.style.removeProperty("--dy");
        }}
      >
        <ShopBlueprint />
        <h2>
          Shop parts<em>.</em>
        </h2>
        <ActiveCar />
        {!params.has("vehicle_id") && (
          <VehicleSelector
            counts={result?.vehicle_counts}
            params={params}
            update={update}
          />
        )}
      </div>
      <div className="shop-tools">
        <button
          className="open-filters"
          onClick={() => drawer.current.showModal()}
        >
          Filters
        </button>
        <input
          type="search"
          aria-label="Search products"
          maxLength={100}
          placeholder="Name, category, SKU or OEM number"
          value={params.get("q") || ""}
          onChange={(e) => changeFilter("q", e.target.value)}
        />
        <select
          aria-label="Sort by"
          value={params.get("sort") || "all"}
          onChange={(e) =>
            changeFilter("sort", e.target.value === "all" ? "" : e.target.value)
          }
        >
          <option value="all">Newest first</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
        <button type="button" onClick={() => setParams({})}>
          Clear all
        </button>
      </div>
      <div className="filter-chips">
        {chips.map((chip) => (
          <button
            key={chip.key + ":" + chip.value}
            onClick={() => toggleFilter(chip.key, chip.value)}
          >
            {chip.label} ×
          </button>
        ))}
      </div>
      <div className="shop-results">
        <aside className="shop-sidebar">
          <h3>Filters</h3>
          {filters}
        </aside>
        <dialog
          className="shop-sidebar filter-drawer"
          ref={drawer}
          aria-label="Filters"
        >
          <div className="drawer-title">
            <h3>Filters</h3>
            <button
              aria-label="Close filters"
              onClick={() => drawer.current.close()}
            >
              ✕
            </button>
          </div>
          {filters}
          <div className="drawer-actions">
            <button onClick={() => setParams({})}>Clear all</button>
            <button className="cv-cta" onClick={() => drawer.current.close()}>
              {drawerLabel}
            </button>
          </div>
        </dialog>
        <section aria-label="Search results">
          {loading && <p role="status">Loading products…</p>}
          {!loading && error && (
            <p role="alert">
              {error}{" "}
              <button onClick={() => setParams(new URLSearchParams(params))}>
                Retry
              </button>
            </p>
          )}
          {!loading && !error && !total && (
            <p role="status">
              {params.has("vehicle_id")
                ? "No verified matches for your car with these filters. Try clearing filters or turn off Fits my car only."
                : "No products found. Try another vehicle or clear your filters."}
            </p>
          )}
          {!loading && !error && total > 0 && (
            <>
              <p role="status">
                {start + 1}–{start + products.length} of {total} products
              </p>
              <div className="product-list">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    listState={listState}
                  />
                ))}
              </div>
              {totalPages > 1 && (
                <div
                  className="product-pagination"
                  role="navigation"
                  aria-label="Product pages"
                >
                  <button
                    aria-label="Previous page"
                    disabled={page === 1}
                    onClick={() => changePage(page - 1)}
                  >
                    ←
                  </button>
                  {pages.map((number) => (
                    <button
                      key={number}
                      aria-current={page === number ? "page" : undefined}
                      onClick={() => changePage(number)}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    aria-label="Next page"
                    disabled={page === totalPages}
                    onClick={() => changePage(page + 1)}
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
