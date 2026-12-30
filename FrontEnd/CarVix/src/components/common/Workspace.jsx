import {
  Users,
  Store,
  Clock,
  Package,
  ShoppingBag,
  ShieldCheck,
  UserRound,
  Wallet,
  Truck,
  CircleCheck,
  CircleX,
  ChartColumn,
  Receipt,
} from "lucide-react";
import { useState } from "react";
import WorkspaceTrail from "../../design/WorkspaceTrail";
import "./workspace.css";
import { Link } from "react-router-dom";

export function Page({ title, state, children }) {
  return (
    <div className="work">
      <title>{title} | CarVix</title>
      <WorkspaceTrail title={title} />
      <h1>{title}</h1>
      {state.error && (
        <p role="alert">
          {state.error} <button onClick={state.reload}>Reload</button>
        </p>
      )}
      {state.notice && <p role="status">{state.notice}</p>}
      {!state.result && !state.error && (
        <div className="cv-skeleton" role="status" aria-label="Loading">
          <div />
          <div />
          <div />
        </div>
      )}
      <fieldset disabled={state.busy}>{children}</fieldset>
    </div>
  );
}
const icons = {
  users: Users,
  sellers: Store,
  pending_sellers: Clock,
  products: Package,
  orders: ShoppingBag,
  total_orders: ShoppingBag,
  pending_orders: Clock,
  cancelled_orders: CircleX,
  revenue: Wallet,
  admin: ShieldCheck,
  seller: Store,
  customer: UserRound,
  stores: Store,
  inactive: CircleX,
  pending: Clock,
  approved: CircleCheck,
  rejected: CircleX,
  all: Package,
  shipping: Truck,
  subtotal: Receipt,
  total: ChartColumn,
};
export function Stats({ counts, links = {} }) {
  if (!counts) return null;
  return (
    <div className="work-stats">
      {Object.entries(counts).map(([name, value]) => {
        const Icon = icons[name] || ChartColumn;
        return (
          <div key={name}>
            {links[name] && (
              <Link
                className="stat-target"
                to={links[name]}
                aria-label={"Open " + name}
              />
            )}
            <span>
              <Icon aria-hidden="true" />
              {name.replaceAll("_", " ")}
            </span>
            <b>{value}</b>
          </div>
        );
      })}
    </div>
  );
}
export function Pager({ meta, change }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="work-row cv-pager">
      <button
        disabled={meta.current_page === 1}
        onClick={() => change(meta.current_page - 1)}
      >
        Previous
      </button>
      {meta.current_page} / {meta.last_page}
      <button
        disabled={meta.current_page >= meta.last_page}
        onClick={() => change(meta.current_page + 1)}
      >
        Next
      </button>
    </div>
  );
}
export function List({ items, render, label }) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  if (!items) return null;
  const rows = items.filter((item) =>
    Object.values(item).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const last = Math.ceil(rows.length / 10);
  const current = Math.min(page, last) || 1;
  return (
    <div className={label ? "admin-records" : undefined}>
      <div className="record-tools">
        {label && (
          <strong>
            {label} <span>{rows.length}</span>
          </strong>
        )}
        <input
          type="search"
          aria-label={"Search " + (label || "records")}
          placeholder={"Search " + (label || "records").toLowerCase() + "…"}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>
      {!rows.length && <p>No records found.</p>}
      {rows.slice((current - 1) * 10, current * 10).map((item) => (
        <div className="work-card" key={item.id}>
          {render(item)}
        </div>
      ))}
      <Pager
        meta={{ current_page: current, last_page: last }}
        change={setPage}
      />
    </div>
  );
}

export function WorkspaceDate({ value }) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
