import { Link } from "react-router-dom";
import { Badge } from "../admin/AdminCells";
import { Records } from "../../components/common/WorkspaceTools";
import { useState } from "react";
import useWorkspace from "../../components/common/useWorkspace";
import { WorkspaceDate, Page, Stats } from "../../components/common/Workspace";
export default function OverviewPage() {
  const [search, setSearch] = useState("");
  const state = useWorkspace("seller/dashboard");
  return (
    <Page title="Overview" state={state}>
      {state.data && (
        <div className="cv-section">
          <h2>{state.data.store_name}</h2>
          <Link to="/seller/orders">{state.data.orders} orders →</Link>
        </div>
      )}
      <Stats
        counts={state.data?.counts}
        links={{
          total: "/seller/products",
          pending: "/seller/pending-review",
          approved: "/seller/products?status=active",
          rejected: "/seller/products?status=rejected",
        }}
      />
      {state.data?.counts.total === 0 ? (
        <div className="work-card">
          <h2>Start your catalog</h2>
          <p>
            {state.data.manufacturers} assigned manufacturers · No products
            submitted yet.
          </p>
          <Link to="/seller/products">My products →</Link>
        </div>
      ) : (
        <>
          <h2>Recent submissions</h2>
          <input
            type="search"
            aria-label="Search submissions"
            placeholder="Search submissions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Records
            columns={["Product", "Vehicle fitment", "Status"]}
            rows={state.data?.recent_submissions.filter((p) =>
              (p.name + " " + p.sku)
                .toLowerCase()
                .includes(search.toLowerCase()),
            )}
            render={(p) => (
              <>
                <td>
                  <strong>
                    {p.name}
                    <small>
                      {p.sku} · <WorkspaceDate value={p.submitted_at} />
                    </small>
                  </strong>
                </td>
                <td>{p.vehicle_fitment?.join(", ") || "No links"}</td>
                <td>
                  <Badge value={p.status} />
                </td>
              </>
            )}
          />
        </>
      )}
    </Page>
  );
}
