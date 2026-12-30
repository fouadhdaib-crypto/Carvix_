import { useEffect, useRef, useState } from "react";
import { X, SlidersHorizontal, ImageOff } from "lucide-react";
import { Pager } from "./Workspace";
import { confirmAction } from "./workspaceFeedback";

export function Panel({
  title,
  close,
  children,
  side = false,
  error,
  busy = false,
}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  async function dismiss() {
    if (busy) return;
    if (
      ref.current.dataset.dirty &&
      !(await confirmAction("Discard unsaved changes?", "Discard"))
    )
      return;
    close();
  }
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={side ? "cv-panel cv-drawer" : "cv-panel"}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onChange={(e) => {
        if (e.target.closest("form")) ref.current.dataset.dirty = "true";
      }}
    >
      <div className="cv-panel-title">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={dismiss} type="button">
          <X size={18} />
        </button>
      </div>
      <div className="cv-panel-content">
        {error && <p role="alert">{error}</p>}
        {children}
      </div>
    </dialog>
  );
}
export function Filters({ children }) {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(() => window.innerWidth <= 850);
  useEffect(() => {
    function resize() {
      setMobile(window.innerWidth <= 850);
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  if (!mobile) return children;
  return (
    <>
      <button className="cv-filter-button" onClick={() => setOpen(true)}>
        <SlidersHorizontal size={16} /> Filters
      </button>
      {open && (
        <Panel side title="Filters" close={() => setOpen(false)}>
          <div onSubmit={() => setOpen(false)}>{children}</div>
        </Panel>
      )}
    </>
  );
}
export function Records({
  columns,
  rows,
  render,
  empty = "No results. Try clearing your filters.",
  paginate = true,
}) {
  const [page, setPage] = useState(1);
  if (!rows) return null;
  if (!rows.length) return <div className="cv-empty">{empty}</div>;
  const last = Math.ceil(rows.length / 10);
  const current = Math.min(last, page);
  const shown = paginate ? rows.slice((current - 1) * 10, current * 10) : rows;
  return (
    <div className="cv-records">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row) => (
            <tr key={row.id}>{render(row)}</tr>
          ))}
        </tbody>
      </table>
      {paginate && (
        <Pager
          meta={{ current_page: current, last_page: last }}
          change={setPage}
        />
      )}
    </div>
  );
}
export function Photo({ src, alt = "" }) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src)
    return (
      <span className="cv-photo">
        <ImageOff size={18} />
      </span>
    );
  let url = src;
  if (!src.startsWith("http") && !src.startsWith("blob:"))
    url = "http://localhost:8000/storage/" + src;
  return (
    <img
      className="cv-photo"
      src={url}
      alt={alt}
      onError={() => setFailed(src)}
    />
  );
}
export function Skeleton() {
  return (
    <div className="cv-skeleton" role="status" aria-label="Loading">
      <div />
      <div />
      <div />
    </div>
  );
}
export function Period({ value, change }) {
  return (
    <div className="work-row cv-period">
      {["today", "week", "month", "year"].map((period) => (
        <button
          key={period}
          aria-pressed={period === value}
          onClick={() => change(period)}
        >
          {period}
        </button>
      ))}
    </div>
  );
}
