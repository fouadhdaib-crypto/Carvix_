import { Filters, Panel } from "../../components/common/WorkspaceTools";
import WorkspaceProducts from "../../components/common/WorkspaceProducts";
import { useSearchParams } from "react-router-dom";
import useWorkspace from "../../components/common/useWorkspace";
import { Page, Stats, Pager } from "../../components/common/Workspace";
import { useState } from "react";
export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const [reject, setReject] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [edit, setEdit] = useState(null);
  const path = "admin/products";
  const state = useWorkspace(path + "?page=" + page + "&" + query);
  const options = useWorkspace(path + "/options");
  function changePage(number) {
    setPage(number);
    setSelected([]);
    setEdit(null);
  }
  async function review(status, reason = null) {
    let ok;
    if (status === "delete")
      ok = await state.save(path + "/bulk", "DELETE", {
        product_ids: selected,
      });
    else
      ok = await state.save(path + "/bulk-status", "PATCH", {
        product_ids: selected,
        status,
        rejection_reason: reason,
      });
    if (ok) {
      setReject(false);
      changePage(1);
    }
  }
  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!data.get("images[]").size) data.delete("images[]");
    let url = path;
    if (edit.id) {
      url += "/" + edit.id;
      data.set("_method", "PUT");
    }
    if (await state.save(url, "POST", data)) changePage(1);
  }
  return (
    <Page title="Manage products" state={state}>
      <Stats counts={state.result?.counts} />
      <Filters>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setParams(
              Array.from(new FormData(e.currentTarget)).filter(
                (entry) => entry[1],
              ),
            );
            changePage(1);
          }}
        >
          <label>
            Seller
            <select
              key={options.data?.sellers.length}
              name="seller_id"
              defaultValue={params.get("seller_id") || ""}
            >
              <option value="">All stores</option>
              {options.data?.sellers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.store_name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Search
            <input
              name="search"
              defaultValue={params.get("search") || ""}
              placeholder="Name, SKU or store"
            />
          </label>
          <label>
            Category
            <select name="category" defaultValue={params.get("category") || ""}>
              <option value="">All categories</option>
              {options.data?.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select name="status" defaultValue={params.get("status") || ""}>
              <option>all</option>
              <option>pending</option>
              <option>approved</option>
              <option>rejected</option>
            </select>
          </label>
          <label>
            Sort
            <select name="sort" defaultValue={params.get("sort") || ""}>
              <option value="newest">Newest</option>
              <option value="price_asc">Lowest price</option>
              <option value="price_desc">Highest price</option>
            </select>
          </label>
          <button type="submit">Apply</button>
        </form>
      </Filters>
      {options.error}
      <div className="work-row">
        <button className="primary-action" onClick={() => setEdit({})}>
          Add product
        </button>
        {selected.length > 0 && (
          <>
            {selected.length} selected
            <button onClick={() => review("approved")}>Approve</button>
            <button onClick={() => setReject(true)}>Reject</button>
            <button className="danger" onClick={() => review("delete")}>
              Delete
            </button>
          </>
        )}
      </div>
      {reject && (
        <Panel
          title="Reject products"
          close={() => setReject(false)}
          error={state.error}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              review("rejected", e.currentTarget.elements.reason.value);
            }}
          >
            <label>
              Reason
              <textarea required name="reason" />
            </label>
            <button type="submit">Reject</button>
          </form>
        </Panel>
      )}
      {edit && (
        <Panel
          side
          title={edit.id ? "Edit product" : "Add product"}
          busy={state.busy}
          error={state.error}
          close={() => setEdit(null)}
        >
          <form key={edit.id || "new"} onSubmit={submit}>
            <label>
              Seller
              <select name="seller_id" required defaultValue={edit.seller_id}>
                <option value="">Select seller</option>
                {options.data?.sellers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.store_name}
                  </option>
                ))}
              </select>
            </label>
            {[
              "name",
              "category",
              "sku",
              "price",
              "currency",
              "stock_quantity",
            ].map((name) => (
              <label key={name}>
                {name.replaceAll("_", " ")}
                <input
                  name={name}
                  required
                  defaultValue={
                    edit[name] ?? (name === "currency" ? "JOD" : "")
                  }
                />
              </label>
            ))}
            <label>
              Description
              <textarea name="description" defaultValue={edit.description} />
            </label>
            <label>
              Photos
              <input type="file" multiple name="images[]" accept="image/*" />
            </label>
            <button type="submit">Save</button>
          </form>
        </Panel>
      )}
      <WorkspaceProducts
        products={state.data}
        edit={setEdit}
        selected={selected}
        toggle={(id) => {
          if (selected.includes(id))
            setSelected(selected.filter((value) => value !== id));
          else setSelected([...selected, id]);
        }}
      />
      <Pager meta={state.result?.meta} change={changePage} />
    </Page>
  );
}
