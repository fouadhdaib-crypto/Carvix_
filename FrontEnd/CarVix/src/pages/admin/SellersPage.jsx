import { Link, useSearchParams } from "react-router-dom";
import { LogoButton } from "./BrandTools";
import { Panel, Filters } from "../../components/common/WorkspaceTools";
import { Eye, X } from "lucide-react";
import "./sellerTable.css";
import { Badge, Initial } from "./AdminCells";
import useWorkspace from "../../components/common/useWorkspace";
import {
  Page,
  Pager,
  Stats,
  WorkspaceDate,
} from "../../components/common/Workspace";
import { useState, useRef } from "react";
import SellerBrands from "./SellerBrands";
export default function SellersPage() {
  const state = useWorkspace("admin/sellers/getAllSellers");
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const stores = state.data || [];
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [managerStore, setManagerStore] = useState(null);
  const managerDialog = useRef(null);
  const [params] = useSearchParams();
  const [status, setStatus] = useState(params.get("status") || "");
  const [target, setTarget] = useState(null);
  async function confirmStore(e) {
    e.preventDefault();
    const path = "admin/sellers/" + target.id;
    const saved = await state.save(path + "/deactivate", "PATCH", {
      reason: e.currentTarget.elements.reason.value,
    });
    if (saved) setTarget(null);
  }
  const results = stores
    .filter((s) => !status || s.store_status === status)
    .filter((s) =>
      [s.store_name, s.user?.name, s.user?.email, s.store_status]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
    );
  const last = Math.ceil(results.length / 10);
  const current = Math.min(page, last) || 1;
  return (
    <Page title="Sellers & stores" state={state}>
      <Stats
        counts={{
          stores: stores.length,
          pending: stores.filter((s) => s.store_status === "pending").length,
          active: stores.filter((s) => s.store_status === "active").length,
          inactive: stores.filter((s) => s.store_status === "inactive").length,
        }}
      />
      {target && (
        <Panel
          title="Deactivate store"
          close={() => setTarget(null)}
          error={state.error}
          busy={state.busy}
        >
          <h3>{target.store_name}</h3>
          <p>
            {target.products_count} products · {target.seller_orders_count}{" "}
            orders
          </p>
          <p>
            Products will be hidden and new purchases blocked. Listings and
            order history will be kept. You can activate the store again at any
            time.
          </p>
          {target.unfinished_count > 0 ? (
            <p role="alert">
              Resolve {target.unfinished_count} open orders before deactivating.
            </p>
          ) : (
            <form onSubmit={confirmStore}>
              <label>
                Reason for deactivation
                <textarea name="reason" required maxLength={500} />
              </label>
              <button disabled={state.busy} type="submit">
                Deactivate store
              </button>
            </form>
          )}
        </Panel>
      )}
      <Filters>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setStatus(e.currentTarget.elements.status.value);
            setPage(1);
          }}
        >
          <label>
            Store status
            <select name="status" defaultValue={status}>
              <option value="">All stores</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
          <button type="submit">Apply</button>
        </form>
      </Filters>
      <div className="admin-records seller-table">
        <div className="record-tools">
          <strong>
            Sellers <span>{results.length}</span>
          </strong>
          <input
            type="search"
            aria-label="Search sellers"
            placeholder="Search store or manager…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <table aria-label="Sellers and stores">
          <thead>
            <tr>
              <th>Store</th>
              <th>Status</th>
              <th>Access</th>
              <th>Brands</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {results.slice((current - 1) * 10, current * 10).map((s) => {
              const path = "admin/sellers/" + s.id;
              return (
                <tr key={s.id}>
                  <td>
                    <strong>
                      <LogoButton record={s} type="stores" save={state.save} />
                      {s.store_name}
                    </strong>
                    <Link
                      className="cv-store-link"
                      to={"/admin/products?seller_id=" + s.id}
                    >
                      {s.products_count} products ↗
                    </Link>
                    {Object.entries(s.sales || {}).map(([currency, value]) => (
                      <small key={currency}>
                        Sales ·{" "}
                        {Number(value).toLocaleString("en-US", {
                          maximumFractionDigits: 3,
                        })}{" "}
                        {currency}
                      </small>
                    ))}
                  </td>
                  <td>
                    <Badge value={s.store_status} />
                  </td>
                  <td>
                    {s.store_status === "pending" && (
                      <button
                        onClick={() => state.save(path + "/approve", "PATCH")}
                      >
                        Approve
                      </button>
                    )}
                    {s.store_status === "active" && (
                      <button onClick={() => setTarget(s)}>Deactivate</button>
                    )}
                    {s.store_status === "inactive" && (
                      <button
                        onClick={() => state.save(path + "/activate", "PATCH")}
                      >
                        Activate
                      </button>
                    )}
                  </td>
                  <td>
                    <button
                      className="manage-brands"
                      onClick={() => {
                        setSelected(s);
                        dialog.current.showModal();
                      }}
                    >
                      Manage Brands <span>{s.manufacturers_count}</span>
                    </button>
                  </td>
                  <td>
                    <div className="seller-actions">
                      <button
                        title="Manager details"
                        aria-label={"Manager details for " + s.store_name}
                        onClick={() => {
                          setManagerStore(s);
                          managerDialog.current.showModal();
                        }}
                      >
                        <Eye size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {state.data && !results.length && <p>No stores found.</p>}
        <Pager
          meta={{ current_page: current, last_page: last }}
          change={setPage}
        />
      </div>
      <dialog
        className="manager-dialog"
        aria-labelledby="manager-title"
        ref={managerDialog}
        onClose={() => setManagerStore(null)}
      >
        <div>
          <h2 id="manager-title">Manager details</h2>
          <button
            aria-label="Close manager details"
            onClick={() => managerDialog.current.close()}
          >
            <X size={17} />
          </button>
        </div>
        {managerStore && (
          <>
            <strong>
              <Initial name={managerStore.store_name} />
              {managerStore.store_name}
            </strong>
            {managerStore.user ? (
              <dl>
                <dt>Manager</dt>
                <dd>{managerStore.user.name || "Not provided"}</dd>
                <dt>Email</dt>
                <dd>{managerStore.user.email || "Not provided"}</dd>
              </dl>
            ) : (
              <p>Manager details unavailable.</p>
            )}
            {managerStore.deactivation_reason && (
              <div>
                <strong>
                  Last deactivation ·{" "}
                  <WorkspaceDate value={managerStore.deactivated_at} />
                </strong>
                <p>{managerStore.deactivation_reason}</p>
              </div>
            )}
            {managerStore.created_at && (
              <small>
                Store created ·{" "}
                <WorkspaceDate value={managerStore.created_at} />
              </small>
            )}
          </>
        )}
      </dialog>
      <dialog
        className="seller-brands"
        aria-labelledby="brands-title"
        ref={dialog}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <SellerBrands
            seller={selected}
            close={() => dialog.current.close()}
            reload={state.reload}
          />
        )}
      </dialog>
    </Page>
  );
}
