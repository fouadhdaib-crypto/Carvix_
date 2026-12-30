export default function ProductFilters({ options, params, change, toggle }) {
  function group(key, title) {
    const items = options[key] || [];
    return (
      <details open>
        <summary>{title}</summary>
        {!items.length && <small>No values available</small>}
        {items.map((item) => {
          const selected = params.getAll(key).includes(String(item.value));
          return (
            <label key={item.value}>
              <input
                type="checkbox"
                disabled={!selected && item.count === 0}
                checked={selected}
                onChange={() => toggle(key, String(item.value))}
              />
              {item.label}
              <span>{item.count}</span>
            </label>
          );
        })}
      </details>
    );
  }

  return (
    <>
      {group("category", "Category")}
      {group("subcategory", "Subcategory")}
      {group("position_axle", "Position")}
      {group("position_side", "Side")}
      {group("part_type", "Part type")}
      {group("condition", "Condition")}
      <details open>
        <summary>Price range (JOD)</summary>
        <div className="price-range">
          <input
            type="number"
            min="0"
            step="0.001"
            aria-label="Minimum price"
            placeholder="Min"
            value={params.get("min_price") || ""}
            onChange={(e) => change("min_price", e.target.value)}
          />
          <input
            type="number"
            min="0"
            step="0.001"
            aria-label="Maximum price"
            placeholder="Max"
            value={params.get("max_price") || ""}
            onChange={(e) => change("max_price", e.target.value)}
          />
        </div>
      </details>
      <label>
        <input
          type="checkbox"
          disabled={options.stock_count === 0 && params.get("stock") !== "1"}
          checked={params.get("stock") === "1"}
          onChange={(e) => change("stock", e.target.checked ? "1" : "")}
        />
        In stock only <span>{options.stock_count}</span>
      </label>
      {group("manufacturer_id", "Part brand")}
    </>
  );
}
