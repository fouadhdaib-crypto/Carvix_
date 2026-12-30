import { useState } from "react";

import "./dashboardCharts.css";

function RevenueChart({ report }) {
  const [selected, setSelected] = useState("");
  const [hover, setHover] = useState(null);
  const currencies = Array.from(
    new Set([...Object.keys(report.revenue), ...Object.keys(report.previous)]),
  );
  const currency = currencies.includes(selected) ? selected : currencies[0];
  const rows = report.series;
  const values = rows.map((row) => {
    if (currency) return Number(row.by_currency[currency] || 0);
    return 0;
  });
  const total = Number(report.revenue[currency] || 0);
  // Round the scale up so each grid line is easy to read.
  const interval = Math.max(1, Math.max(...values) / 4);
  const unit = 10 ** Math.floor(Math.log10(interval));
  const step = Math.ceil(interval / unit) * unit;
  const width = 100 / Math.max(rows.length, 1);
  const points = values.map((value, i) => [
    width * (i + 0.5),
    100 - (value * 25) / step,
  ]);
  const line = points.join(" ");
  const format = (value) =>
    value.toLocaleString("en-US", { maximumFractionDigits: 3 });
  const title = "Revenue";
  return (
    <section className="dash-panel">
      <div className="dash-head">
        <h2>{title}</h2>
        {currencies.length > 1 && (
          <select
            aria-label="Revenue currency"
            value={currency}
            onChange={(e) => setSelected(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        )}
      </div>
      {!rows.length ? (
        <p>{"No revenue yet"}</p>
      ) : (
        <>
          <div className="dash-total">
            {format(total)} {currency}
          </div>
          <div className="dash-period">
            {report.from} – {report.to} · Previous:{" "}
            {format(Number(report.previous[currency] || 0))} {currency}
          </div>
          <div
            className="dash-plot"
            role="group"
            aria-label={title + " by day"}
          >
            {[0, 1, 2, 3, 4].map((n) => (
              <div
                className="dash-gridline"
                key={n}
                style={{ bottom: n * 25 + "%" }}
              >
                <span>{format(n * step)}</span>
              </div>
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <>
                <defs>
                  <linearGradient id="revenue-fill" x2="0" y2="1">
                    <stop stopColor="#ff7600" stopOpacity=".45" />
                    <stop offset="1" stopColor="#ff7600" stopOpacity=".02" />
                  </linearGradient>
                </defs>
                <polygon
                  points={
                    points[0][0] +
                    ",100 " +
                    line +
                    " " +
                    points[points.length - 1][0] +
                    ",100"
                  }
                  fill="url(#revenue-fill)"
                />
                <polyline
                  points={line}
                  fill="none"
                  stroke="#ff7900"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </>
            </svg>
            {rows.map((row, i) => (
              <button
                key={row.label}
                type="button"
                className="dash-hit"
                style={{ left: i * width + "%", width: width + "%" }}
                aria-label={
                  row.label +
                  " " +
                  format(values[i]) +
                  " " +
                  (currency || title)
                }
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setHover(i)}
              >
                <i style={{ top: points[i][1] + "%" }} />
                {i % Math.ceil(rows.length / 6) === 0 && (
                  <span>{row.label.split(" ")[0]}</span>
                )}
              </button>
            ))}
            {hover !== null && rows[hover] && (
              <div className="dash-tip">
                {rows[hover].label} · {format(values[hover])}{" "}
                {currency || title}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
const colors = [
  "#ff7615",
  "#49d6a4",
  "#759dff",
  "#b38afa",
  "#ff637b",
  "#ffcd58",
];
function StatusChart({ report }) {
  const rows = report.orders;
  let total = 0;
  for (const row of rows) total += Number(row.total);
  let angle = 0;
  const slices = [];
  for (const [i, row] of rows.entries()) {
    const start = angle;
    angle += (Number(row.total) * 360) / total;
    slices.push(
      colors[i % colors.length] + " " + start + "deg " + angle + "deg",
    );
  }
  return (
    <section className="dash-panel">
      <h2>Order status</h2>
      <div className="dash-period">
        {report.from} – {report.to}
      </div>
      {!total ? (
        <p>{"No orders yet"}</p>
      ) : (
        <>
          <div
            className="dash-ring"
            style={{ background: "conic-gradient(" + slices.join(",") + ")" }}
          >
            <div>
              <b>{total}</b>Orders
            </div>
          </div>
          {rows.map((row, i) => (
            <div key={row.status} className="dash-key">
              <i style={{ background: colors[i % colors.length] }} />
              {row.status}
              <b>{row.total}</b>
              <span>{Math.round((row.total * 100) / total)}%</span>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
export default function DashboardCharts({ report }) {
  return (
    <div className="dash-charts">
      <RevenueChart report={report} />
      <StatusChart report={report} />
    </div>
  );
}
