import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Search } from "lucide-react";
import { getOrders } from "../../api/Orders";
import OrderDetails, {
  OrderImage,
} from "../../components/customer/OrderDetails";
import "./orders.css";

function OrderCard({ order }) {
  const [open, setOpen] = useState(false);
  const timestamp = order.placed_at || order.created_at;
  let date = "";
  if (timestamp)
    date = new Date(timestamp).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  return (
    <section className="order-card">
      <div className="order-row">
        <div className="order-reference">
          <OrderImage src={order.cover_url} status={order.status} />
          <div>
            <h3>{order.order_number}</h3>
            <small>
              {date && (
                <time dateTime={timestamp}>
                  {!order.placed_at && "Created "}
                  {date}
                </time>
              )}
              {order.items_count != null && (
                <span>
                  {order.items_count === 0
                    ? "No items recorded"
                    : order.items_count +
                      (order.items_count === 1 ? " item" : " items")}
                </span>
              )}
            </small>
          </div>
        </div>
        <span className={"order-status " + order.status}>{order.status}</span>
        <strong>
          {order.grand_total} {order.currency}
        </strong>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Hide details" : "View details"} <ChevronDown size={17} />
        </button>
      </div>
      {open && <OrderDetails id={order.id} />}
    </section>
  );
}

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getOrders(search, status, page, controller.signal)
      .then(setResult)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [search, status, page, retry]);

  function changePage(number) {
    setPage(number);
    setResult(null);
    setError("");
  }

  function applyFilters(event) {
    event.preventDefault();
    const form = event.currentTarget.elements;
    setSearch(form.orderNumber.value.trim());
    setStatus(form.orderStatus.value);
    changePage(1);
    setRetry(retry + 1);
  }

  function clearFilters() {
    setSearch("");
    setStatus("");
    changePage(1);
    setRetry(retry + 1);
  }

  return (
    <div className="order-history">
      <title>My orders | CarVix</title>
      <h2>
        My orders<em>.</em>
      </h2>
      <form
        className="order-tools"
        onSubmit={applyFilters}
        onReset={clearFilters}
      >
        <input
          name="orderNumber"
          type="search"
          maxLength={100}
          placeholder="Search by order number"
          aria-label="Order number"
        />
        <select name="orderStatus" aria-label="Order status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button className="cv-cta" type="submit">
          <Search size={18} />
          Search
        </button>
        <button type="reset">Clear</button>
      </form>
      {error && (
        <p role="alert">
          {error}{" "}
          <button
            onClick={() => {
              setError("");
              setRetry(retry + 1);
            }}
          >
            Retry
          </button>
        </p>
      )}
      {!result && !error && <p role="status">Loading orders…</p>}
      {result && result.data.length === 0 && (
        <div className="order-card">
          <h3>{search || status ? "No matching orders" : "No orders yet"}</h3>
          <p>
            {search || status
              ? "Try a different number or status."
              : "Your orders will appear here after checkout."}
          </p>
          <Link className="cv-cta" to="/shop/search">
            Shop parts →
          </Link>
        </div>
      )}
      {result && result.data.length > 0 && (
        <>
          <p role="status">
            {result.meta.total} {result.meta.total === 1 ? "order" : "orders"} ·
            Newest first
          </p>
          {result.data.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          {result.meta.last_page > 1 && (
            <div className="order-pages">
              <button
                disabled={page === 1}
                onClick={() => changePage(page - 1)}
              >
                Previous
              </button>
              <span>
                {page} / {result.meta.last_page}
              </span>
              <button
                disabled={page === result.meta.last_page}
                onClick={() => changePage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
