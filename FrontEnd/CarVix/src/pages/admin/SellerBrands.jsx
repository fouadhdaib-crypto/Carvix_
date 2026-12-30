import { useState } from "react";
import { X } from "lucide-react";
import useWorkspace from "../../components/common/useWorkspace";
import "./sellerBrands.css";

export default function SellerBrands({ seller, close, reload }) {
  const path = "admin/sellers/" + seller.id + "/manufacturers";
  const state = useWorkspace(path);
  const [search, setSearch] = useState("");
  const [changes, setChanges] = useState(null);
  const brands = state.data?.available || [];
  const selected = changes ?? state.data?.assigned.map((b) => b.id) ?? [];
  const matches = brands.filter((b) =>
    b.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  function toggle(id) {
    if (selected.includes(id))
      setChanges(selected.filter((value) => value !== id));
    else setChanges([...selected, id]);
  }
  async function submit(e) {
    e.preventDefault();
    if (await state.save(path, "PUT", { manufacturer_ids: selected })) {
      close();
      reload();
    }
  }
  return (
    <form onSubmit={submit}>
      <div className="brand-line">
        <h2 id="brands-title">Manage Brands</h2>
        <button type="button" aria-label="Close" onClick={close}>
          <X size={16} />
        </button>
      </div>
      <strong>{seller.store_name}</strong>
      <small>Choose which parts brands this store can list.</small>
      {state.error && <span role="alert">{state.error}</span>}
      {!state.data && !state.error && <span>Loading brands…</span>}
      {state.data && (
        <>
          <input
            type="search"
            aria-label="Search brands"
            placeholder="Search brands…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
          />
          <div className="brand-line">
            <b>
              {selected.length} / {brands.length} selected
            </b>
            <button
              type="button"
              onClick={() => setChanges(brands.map((b) => b.id))}
            >
              Select all
            </button>
            <button type="button" onClick={() => setChanges([])}>
              Clear all
            </button>
          </div>
          <div className="brand-options">
            {matches.map((b) => (
              <label key={b.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(b.id)}
                  onChange={() => toggle(b.id)}
                />
                {b.name}
              </label>
            ))}
            {!matches.length && <span>No matching brands</span>}
          </div>
        </>
      )}
      <div className="brand-line">
        <button type="button" onClick={close}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={!state.data || state.busy || changes === null}
        >
          {state.busy ? "Saving…" : "Save brands"}
        </button>
      </div>
    </form>
  );
}
