import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Search, ChevronRight } from "lucide-react";
import { WorkspaceDate } from "../../components/common/Workspace";
import "./recentOrders.css";

export default function RecentOrders({ orders }) {
  const [search, setSearch] = useState("");
  const results = orders.filter((order) => {
    const text = [
      order.order_number,
      order.user?.name,
      order.status,
      order.currency,
      order.grand_total,
    ].join(" ");
    return text.toLowerCase().includes(search.trim().toLowerCase());
  });
  return (
    <section className="recent-orders" aria-label="Recent orders">
      <div className="recent-tools">
        <h2>Recent orders</h2>
        <label>
          <Search size={16} />
          <input
            type="search"
            aria-label="Search recent orders"
            placeholder="Search recent orders"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <Link to="/admin/orders">
          View all <ArrowUpRight size={16} />
        </Link>
      </div>
      <div className="recent-columns" aria-hidden="true">
        <span>Customer</span>
        <span>Order date</span>
        <span>Status</span>
        <span>Total</span>
      </div>
      {results.map((order) => (
        <Link
          className="recent-row"
          key={order.id}
          to={"/admin/orders?order=" + order.id}
        >
          <span className="recent-name">
            {order.user?.name || "Unknown customer"}
          </span>
          <span className="recent-date">
            <WorkspaceDate value={order.created_at} />
          </span>
          <span className="recent-status" data-status={order.status}>
            {order.status.replaceAll("_", " ")}
          </span>
          <span className="recent-price">
            {Number(order.grand_total).toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 3,
            })}{" "}
            <small>{order.currency}</small>
          </span>
          <ChevronRight size={16} />
        </Link>
      ))}
      {!results.length && (
        <div className="recent-empty">
          {orders.length ? "No matching recent orders." : "No orders yet."}
        </div>
      )}
    </section>
  );
}
