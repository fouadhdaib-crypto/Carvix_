import { useState } from "react";
import { Link } from "react-router-dom";
import useWorkspace from "../../components/common/useWorkspace";
import { Page, Stats } from "../../components/common/Workspace";
import { Period, Skeleton } from "../../components/common/WorkspaceTools";
import DashboardCharts from "./DashboardCharts";
import RecentOrders from "./RecentOrders";
export default function DashboardPage() {
  const state = useWorkspace("admin/dashboard");
  const [period, setPeriod] = useState("month");
  const summary = useWorkspace("admin/orders/summary?period=" + period);
  const report = summary.data;
  return (
    <Page title="Dashboard" state={state}>
      <small>All-time totals</small>
      <Stats
        counts={state.data?.counts}
        links={{
          users: "/admin/users",
          products: "/admin/products",
          orders: "/admin/orders",
          sellers: "/admin/sellers",
          pending_sellers: "/admin/sellers?status=pending",
        }}
      />
      <div className="cv-section">
        <h2>Sales overview</h2>
        <Period value={period} change={setPeriod} />
      </div>
      {summary.error && <p role="alert">{summary.error}</p>}
      {!report && !summary.error && <Skeleton />}
      {report && (
        <>
          <div className="cv-comparison">
            {report.total_orders} orders · {report.previous_orders} in the
            previous period
          </div>
          <DashboardCharts report={report} />
          <div className="cv-pair">
            <section>
              <h2>Top products</h2>
              <small>Units sold</small>
              {report.products.map((p, i) => (
                <div className="cv-rank" key={p.name}>
                  <b>{i + 1}</b>
                  {p.name}
                  <strong>{p.units}</strong>
                </div>
              ))}
              {!report.products.length && <p>No sales in this period.</p>}
            </section>
            <section>
              <h2>Top sellers</h2>
              <small>Orders by store</small>
              {report.sellers.map((s, i) => (
                <Link
                  className="cv-rank"
                  key={s.seller_id}
                  to={"/admin/products?seller_id=" + s.seller_id}
                >
                  <b>{i + 1}</b>
                  {s.seller?.store_name || "Former store"}
                  <strong>{s.orders}</strong>
                </Link>
              ))}
              {!report.sellers.length && <p>No store sales in this period.</p>}
            </section>
          </div>
        </>
      )}
      {state.data && <RecentOrders orders={state.data.recent_orders} />}
    </Page>
  );
}
