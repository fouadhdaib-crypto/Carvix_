import {
  Panel,
  Records,
  Filters,
  Photo,
} from "../../components/common/WorkspaceTools";
import { confirmAction } from "../../components/common/workspaceFeedback";
import { Badge, Amount } from "../admin/AdminCells";
import useWorkspace from "../../components/common/useWorkspace";
import {
  WorkspaceDate,
  Page,
  Stats,
  Pager,
} from "../../components/common/Workspace";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
function customerName(order) {
  if (order.customer_name) return order.customer_name;
  if (order.recipient_name) return "Recipient · " + order.recipient_name;
  return "Customer unavailable";
}

const statuses = ["pending", "preparing", "shipped", "delivered", "cancelled"];

function StatusOptions({ allowed = statuses }) {
  return statuses.map(value => (
    <option key={value} value={value} disabled={!allowed.includes(value)}>
      {value[0].toUpperCase() + value.slice(1)}
    </option>
  ));
}

const transitions = {
  pending: ["preparing", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered"],
};

function StatusForm({ order, state, close }) {
  const [status, setStatus] = useState("");
  const choices = transitions[order.fulfillment_status];
  if (!choices) return <p>This shipment is complete or cancelled.</p>;
  async function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if (
      status === "cancelled" &&
      !(await confirmAction(
        "Cancel shipment " + order.order_number + "?",
        "Cancel shipment",
      ))
    )
      return;
    const saved = await state.save(
      "seller/orders/" + order.id + "/status",
      "PATCH",
      fields,
    );
    if (saved) close();
  }
  return (
    <>
      <p>
        {customerName(order)} · Current status{" "}
        <Badge value={order.fulfillment_status} />
      </p>{" "}
      <form onSubmit={submit}>
        <label>
          Next status
          <select
            name="status"
            value={status}
            required
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Choose status</option>
            <StatusOptions allowed={choices} />
          </select>
        </label>
        {status === "shipped" && (
          <>
            <label>
              Carrier
              <input name="shipping_carrier" />
            </label>
            <label>
              Tracking number
              <input name="tracking_number" />
            </label>
          </>
        )}
        <button disabled={!status || state.busy} type="submit">
          Save status
        </button>
      </form>
    </>
  );
}
function Detail({ id }) {
  const state = useWorkspace("seller/orders/" + id);
  const order = state.data;
  const [params] = useSearchParams();
  return (
    <Page title="Order details" state={state}>
      <Link to={"/seller/orders?" + params}>All orders</Link>
      {order && (
        <>
          <h2>
            {customerName(order)} ·{" "}
            {order.order_number}
          </h2>
          <StatusForm order={order} state={state} close={() => {}} />
          <p>{Object.values(order.shipping_address || {}).join(", ")}</p>
          {order.items.map((i) => (
            <div className="work-card" key={i.id}>
              <Photo src={i.image_url} />
              <strong>
                {i.product_name}
                <small>{i.sku}</small>
              </strong>
              {i.unit_price} × {i.quantity} = {i.line_total} {order.currency}
            </div>
          ))}
          <Stats
            counts={{
              subtotal: order.subtotal,
              shipping: order.shipping_total,
              total: order.grand_total,
            }}
          />
          <p>
            {order.shipping_carrier} {order.tracking_number} {order.shipped_at}{" "}
            {order.delivered_at}
          </p>
        </>
      )}
    </Page>
  );
}
export function SellerOrderDetails() {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
}
export default function SellerOrdersPage() {
  const [params, setParams] = useSearchParams();
  const state = useWorkspace("seller/orders?" + params);
  const [editing, setEditing] = useState(null);
  let selectedStatus = params.get("fulfillment_status") || "";
  if (selectedStatus === "unfulfilled") selectedStatus = "pending";
  function filter(e) {
    e.preventDefault();
    const query = new URLSearchParams();
    for (const [key, value] of new FormData(e.currentTarget))
      if (value) query.set(key, value);
    setParams(query, { replace: e.type === "change" });
  }
  return (
    <Page title="Orders" state={state}>
      {state.result && (
        <div className="work-row">
          <strong>{state.result.store_name}</strong>
          <span>Seller · {state.result.seller_name}</span>
        </div>
      )}
      <Filters>
        <form
          key={params.toString()}
          onSubmit={filter}
          onChange={(e) => {
            if (e.target.type !== "search") filter(e);
          }}
        >
          <label>
            Search
            <input
              type="search"
              placeholder="Customer or order number"
              name="search"
              defaultValue={params.get("search") || ""}
            />
          </label>
          <label>
            Status
            <select
              name="fulfillment_status"
              defaultValue={selectedStatus}
            >
              <option value="">All</option>
              <StatusOptions />
            </select>
          </label>
          {["date_from", "date_to"].map((name) => (
            <label key={name}>
              {name.replace("_", " ")}
              <input
                type="date"
                name={name}
                defaultValue={params.get(name) || ""}
              />
            </label>
          ))}
          <label>
            Sort
            <select
              name="sort"
              defaultValue={params.get("sort") || "placed_at"}
            >
              <option value="placed_at">Order date</option>
              <option value="grand_total">Total</option>
              <option value="order_number">Order number</option>
              <option value="fulfillment_status">Status</option>
            </select>
          </label>
          <label>
            Direction
            <select
              name="direction"
              defaultValue={params.get("direction") || "desc"}
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </label>
          <button type="submit">Apply</button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.form.reset();
              setParams({});
            }}
          >
            Clear filters
          </button>
        </form>
      </Filters>
      {editing && (
        <Panel
          title="Update shipment"
          close={() => setEditing(null)}
          busy={state.busy}
          error={state.error}
        >
          <StatusForm
            order={editing}
            state={state}
            close={() => setEditing(null)}
          />
        </Panel>
      )}
      <Records
        paginate={false}
        columns={["Customer", "Status", "Total", "Actions"]}
        rows={state.data}
        render={(o) => (
          <>
            <td>
              <strong dir="auto">
                {customerName(o)}
              </strong>
              <small>
                <WorkspaceDate value={o.placed_at} />
              </small>
            </td>
            <td>
              <Badge value={o.fulfillment_status} />
            </td>
            <td>
              <Amount value={o.grand_total} currency={o.currency} />
            </td>
            <td>
              <div className="cv-actions">
                {transitions[o.fulfillment_status] && (
                  <button onClick={() => setEditing(o)}>Update status</button>
                )}
                <Link to={o.id + "?" + params}>View order</Link>
              </div>
            </td>
          </>
        )}
      />
      <Pager
        meta={state.result?.meta}
        change={(page) => {
          params.set("page", page);
          setParams(params);
        }}
      />
    </Page>
  );
}
