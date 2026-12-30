export function Initial({ name }) {
  return (
    <span className="admin-initial" aria-hidden="true">
      {name?.trim().charAt(0).toUpperCase()}
    </span>
  );
}
export function Badge({ value }) {
  return (
    <span className="admin-badge" data-value={value}>
      {value?.replaceAll("_", " ")}
    </span>
  );
}
export function Amount({ value, currency }) {
  return (
    <span className="admin-amount">
      {Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 3,
      })}{" "}
      <span>{currency}</span>
    </span>
  );
}
