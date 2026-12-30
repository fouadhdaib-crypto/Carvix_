import { useSearchParams } from "react-router-dom";
import WorkspaceProducts from "../../components/common/WorkspaceProducts";
import { Panel } from "../../components/common/WorkspaceTools";
import ProductAssistant from "./ProductAssistant";
import useWorkspace from "../../components/common/useWorkspace";
import { Page } from "../../components/common/Workspace";
import { useState } from "react";

import "./sellerProducts.css";

function ProductForm({ options, product, state, close }) {
  const [makeId, setMakeId] = useState("");
  const [modelId, setModelId] = useState("");
  const [selected, setSelected] = useState(
    (product.car_variants || []).map((v) => ({
      id: v.id,
      name: [
        v.car_model?.brand?.name,
        v.car_model?.name,
        v.trim,
        v.engine_code,
        v.year_from,
        v.year_to,
      ].join(" "),
    })),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const make = options.data.find((item) => item.id === Number(makeId));
  const model = make?.models.find((item) => item.id === Number(modelId));

  function toggleVariant(variant, checked) {
    if (!checked) {
      setSelected(selected.filter((item) => item.id !== variant.id));
      return;
    }
    setSelected([
      ...selected,
      {
        id: variant.id,
        name: make.name + " " + model.name + " · " + variant.label,
      },
    ]);
  }

  const [analyzing, setAnalyzing] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (analyzing || busy) return;
    if (!selected.length) {
      setError("Select at least one compatible vehicle.");
      return;
    }
    const data = new FormData(event.currentTarget);
    for (const car of selected) data.append("variant_ids[]", car.id);
    setBusy(true);
    setError("");
    try {
      let url = "seller/products";
      if (product.id) {
        url += "/" + product.id;
        data.set("_method", "PUT");
      }
      if (!data.get("images[]").size) data.delete("images[]");
      if (await state.save(url, "POST", data)) close();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  if (!options.manufacturers.length)
    return (
      <p role="alert">
        Ask your administrator to assign a manufacturer before adding products.
      </p>
    );
  return (
    <form className="seller-product-form" onSubmit={submit}>
      <ProductAssistant
        manufacturers={options.manufacturers}
        required={!product.id}
        saving={busy}
        busy={analyzing}
        setBusy={setAnalyzing}
      />
      <label>
        Part name
        <input
          name="name"
          defaultValue={product.name}
          required
          maxLength={255}
        />
      </label>
      <label>
        SKU
        <input name="sku" defaultValue={product.sku} required maxLength={100} />
      </label>
      <label>
        Category
        <input
          name="category"
          defaultValue={product.category}
          required
          maxLength={120}
        />
      </label>
      <label>
        Manufacturer
        <select
          required
          name="manufacturer_id"
          defaultValue={product.manufacturer_id}
        >
          <option value="">Select manufacturer</option>
          {options.manufacturers.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Price (JOD)
        <input
          name="price"
          defaultValue={product.price}
          type="number"
          required
          min="0"
          step="0.001"
        />
      </label>
      <label>
        Stock quantity
        <input
          name="stock_quantity"
          defaultValue={product.stock_quantity}
          type="number"
          required
          min="0"
        />
      </label>
      <label>
        Description
        <textarea
          name="description"
          defaultValue={product.description}
          maxLength={5000}
        />
      </label>
      {product.images?.map((i) => (
        <label key={i.id}>
          <img
            src={i.url || "http://localhost:8000/storage/" + i.image_path}
            alt="Product"
          />
          Remove photo
          <input type="checkbox" name="remove_image_ids[]" value={i.id} />
        </label>
      ))}
      <fieldset>
        <legend>Compatible vehicles</legend>
        <p>
          Choose only versions supported by the part specifications. These links
          require verification before customers see a fit badge.
        </p>
        <label>
          Make
          <select
            value={makeId}
            onChange={(e) => {
              setMakeId(e.target.value);
              setModelId("");
            }}
          >
            <option value="">Select make</option>
            {options.data.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Model
          <select
            value={modelId}
            disabled={!make}
            onChange={(e) => setModelId(e.target.value)}
          >
            <option value="">Select model</option>
            {make?.models.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        {model?.variants.map((variant) => (
          <label key={variant.id} className="seller-variant">
            <input
              type="checkbox"
              checked={selected.some((item) => item.id === variant.id)}
              onChange={(e) => toggleVariant(variant, e.target.checked)}
            />
            {variant.label}
          </label>
        ))}
        <h4>Selected vehicles ({selected.length})</h4>
        {selected.map((item) => (
          <div key={item.id}>
            {item.name}{" "}
            <button type="button" onClick={() => toggleVariant(item, false)}>
              Remove
            </button>
          </div>
        ))}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <button className="cv-cta" disabled={busy || analyzing}>
        {busy ? "Saving…" : "Submit for review"}
      </button>
    </form>
  );
}

export default function MyProductsPage({ pending = false }) {
  const state = useWorkspace("seller/products");
  const options = useWorkspace("seller/vehicle-options");
  const [edit, setEdit] = useState(null);
  const [search, setSearch] = useState("");
  let items = state.data?.filter((p) =>
    [p.name, p.sku, p.category]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const [params, setParams] = useSearchParams();
  const status = params.get("status");
  if (status) items = items?.filter((p) => p.status === status);
  if (pending) items = items?.filter((p) => p.status === "pending_review");
  return (
    <Page title={pending ? "Pending review" : "My products"} state={state}>
      {options.error}
      {status && (
        <button onClick={() => setParams({})}>Clear {status} filter</button>
      )}
      <div className="work-row">
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="primary-action"
          disabled={!options.data}
          onClick={() => setEdit({})}
        >
          Add product
        </button>
      </div>
      {edit && options.data && (
        <Panel
          side
          busy={state.busy}
          error={state.error}
          title={edit.id ? "Edit product" : "Add product"}
          close={() => setEdit(null)}
        >
          <ProductForm
            key={edit.id || "new"}
            product={edit}
            options={options.result}
            state={state}
            close={() => setEdit(null)}
          />
        </Panel>
      )}
      {state.data?.length === 0 && !pending ? (
        <div className="work-card">
          <h2>Your store has no products yet</h2>
          <p>
            Choose Add product to start with a photo or enter the details
            manually. Only your store’s products appear here.
          </p>
        </div>
      ) : (
        <WorkspaceProducts
          products={items}
          edit={setEdit}
          remove={(p) => state.save("seller/products/" + p.id, "DELETE")}
        />
      )}
    </Page>
  );
}
