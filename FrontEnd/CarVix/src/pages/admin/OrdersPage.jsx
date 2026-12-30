import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Badge, Amount } from "./AdminCells";
import { Page, Stats, WorkspaceDate } from "../../components/common/Workspace";
import {
  Records,
  Panel,
  Filters,
  Photo,
  Period,
  Skeleton,
} from "../../components/common/WorkspaceTools";
import { confirmAction } from "../../components/common/workspaceFeedback";
import useWorkspace from "../../components/common/useWorkspace";

const statuses = ["pending", "paid", "processing", "shipped", "delivered"];
function OrderPanel({ id, close, refresh }) {
  const path = "admin/orders/" + id;
  const state = useWorkspace(path);
  const order = state.data;
  const [edit, setEdit] = useState(false);
  async function save(body) {
    if (await state.save(path, "PUT", body)) {
      refresh();
      close();
    }
  }
  async function cancel() {
    if (
      await confirmAction(
        "Cancel this unpaid order and its shipments?",
        "Cancel order",
      )
    )
      save({ status: "cancelled" });
  }
  return (
    <Panel
      side
      title={edit ? "Edit order" : "Order details"}
      close={close}
      busy={state.busy}
      error={state.error}
    >
      {!order && !state.error && <Skeleton />}
      {order && !edit && (
        <>
          <div className="cv-section">
            <h2>{order.order_number}</h2>
            <Badge value={order.status} />
          </div>
          <strong>
            {order.user?.name} · {order.user?.email}
          </strong>
          <p>
            {Object.values(order.shipping_address || {})
              .filter(Boolean)
              .join(", ")}
          </p>
          <h2>Order timeline</h2>
          <ol className="cv-timeline">
            <li>
              Order placed ·{" "}
              <WorkspaceDate value={order.placed_at || order.created_at} />
            </li>
            {order.seller_orders.map((shipment, index) => (
              <li key={shipment.id}>
                Shipment {index + 1} · {shipment.fulfillment_status}
                {shipment.shipped_at && (
                  <small>
                    Shipped <WorkspaceDate value={shipment.shipped_at} />
                  </small>
                )}
                {shipment.delivered_at && (
                  <small>
                    Delivered <WorkspaceDate value={shipment.delivered_at} />
                  </small>
                )}
              </li>
            ))}
            <li>Current status · {order.status}</li>
          </ol>
          <h2>Items</h2>
          {!order.seller_orders.length && <p>No shipments recorded.</p>}
          {order.seller_orders.map((s) => (
            <div key={s.id}>
              {s.order_items.map((i) => (
                <div className="cv-rank" key={i.id}>
                  <Photo
                    src={i.product?.images?.[0]?.url || i.product?.image_path}
                  />
                  <div>
                    {i.product_name}
                    <small>
                      {i.sku} · Qty {i.quantity}
                    </small>
                  </div>
                  <strong>
                    <Amount value={i.line_total} currency={s.currency} />
                  </strong>
                </div>
              ))}
            </div>
          ))}
          <div className="cv-rank">
            Shipping
            <strong>
              {order.shipping_total} {order.currency}
            </strong>
          </div>
          <div className="cv-rank">
            Total
            <strong>
              <Amount value={order.grand_total} currency={order.currency} />
            </strong>
          </div>
          <div className="work-row">
            {order.status !== "cancelled" && (
              <button className="primary-action" onClick={() => setEdit(true)}>
                Edit order
              </button>
            )}
            {order.status === "pending" && (
              <button className="danger" onClick={cancel}>
                Cancel order
              </button>
            )}
          </div>
        </>
      )}
      {edit && order && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          {[
            "order_number",
            "currency",
            "subtotal",
            "shipping_total",
            "grand_total",
          ].map((key) => (
            <label key={key}>
              {key.replaceAll("_", " ")}
              <input name={key} required defaultValue={order[key]} />
            </label>
          ))}
          <label>
            Status
            <select name="status" defaultValue={order.status}>
              {statuses.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button type="submit">Save changes</button>
        </form>
      )}
    </Panel>
  );
}
export default function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const state = useWorkspace("admin/orders/getAllOrders");
  const [period, setPeriod] = useState("month");
  const summary = useWorkspace("admin/orders/summary?period=" + period);
  const report = summary.data;
  const [filter, setFilter] = useState({});
  const id = Number(params.get("order"));
  function show(order) {
    setParams(order ? { order } : {});
  }
  const rows = state.data?.filter((o) => {
    if (filter.status && o.status !== filter.status) return false;
    const day = o.created_at?.slice(0, 10);
    if (filter.from && day < filter.from) return false;
    if (filter.to && day > filter.to) return false;
    return [o.order_number, o.user?.name]
      .join(" ")
      .toLowerCase()
      .includes(filter.search?.toLowerCase() || "");
  });
  const counts = {};
  if (report) {
    counts.orders = report.total_orders;
    counts.pending = report.pending_orders;
    counts.cancelled = report.cancelled_orders;
    for (const [currency, value] of Object.entries(report.revenue))
      counts["Revenue " + currency] = Number(value).toLocaleString("en-US", {
        maximumFractionDigits: 3,
      });
    if (!Object.keys(report.revenue).length) counts.revenue = 0;
  }
  return (
    <Page title="Orders" state={state}>
      <div className="cv-section">
        <h2>Sales summary</h2>
        <Period value={period} change={setPeriod} />
      </div>
      {summary.error && <p role="alert">{summary.error}</p>}
      {report && <Stats counts={counts} />}
      <h2>All orders</h2>
      <Filters>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilter(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <label>
            Search
            <input
              type="search"
              placeholder="Customer or order"
              name="search"
              defaultValue={filter.search}
            />
          </label>
          <label>
            Status
            <select name="status" defaultValue={filter.status}>
              <option value="">All statuses</option>
              {[...statuses, "cancelled"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            From
            <input type="date" name="from" defaultValue={filter.from} />
          </label>
          <label>
            To
            <input type="date" name="to" defaultValue={filter.to} />
          </label>
          <button type="submit">Apply</button>
        </form>
      </Filters>
      <Records
        key={JSON.stringify(filter)}
        rows={rows}
        columns={["Customer", "Date", "Status", "Total", "Actions"]}
        render={(o) => (
          <>
            <td>
              <strong>{o.user?.name || "Unknown customer"}</strong>
            </td>
            <td>
              <WorkspaceDate value={o.created_at} />
            </td>
            <td>
              <Badge value={o.status} />
            </td>
            <td>
              <Amount value={o.grand_total} currency={o.currency} />
            </td>
            <td>
              <button onClick={() => show(o.id)}>Details</button>
            </td>
          </>
        )}
      />
      {id > 0 && (
        <OrderPanel
          id={id}
          close={() => show(null)}
          refresh={() => {
            state.reload();
            summary.reload();
          }}
        />
      )}
    </Page>
  );
}
