import { LogoButton } from "./BrandTools";
import { useState } from "react";
import {
  Search,
  Pencil,
  Trash2,
  ArrowDownAZ,
  ArrowUpAZ,
  RotateCcw,
} from "lucide-react";
import { Pager, WorkspaceDate } from "../../components/common/Workspace";
import "./catalogTable.css";

export default function CatalogTable({
  tab,
  rows,
  edit,
  remove,
  restore,
  variants,
  save,
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [ascending, setAscending] = useState(true);
  const models = tab === "Models";
  const archived = tab === "Archived";
  const name = models ? "Model" : "Brand";
  function count(row) {
    return row.car_models_count ?? row.car_variants_count ?? 0;
  }
  const maximum = Math.max(1, ...rows.map(count));
  const filtered = rows.filter((row) =>
    [row.name, row.brand?.name, row.id]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  filtered.sort((a, b) =>
    ascending ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
  );
  const visible = filtered.slice((page - 1) * 10, page * 10);
  return (
    <div className="admin-records catalog-table">
      <div className="record-tools">
        <strong>
          {tab} <span>{filtered.length}</span>
        </strong>
        <div className="catalog-search">
          <Search size={16} />
          <input
            type="search"
            aria-label={"Search " + tab}
            placeholder={"Search " + tab.toLowerCase() + "…"}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>
      <table aria-label={tab}>
        <thead>
          <tr>
            <th aria-sort={ascending ? "ascending" : "descending"}>
              <button
                onClick={() => {
                  setAscending(!ascending);
                  setPage(1);
                }}
              >
                {name}{" "}
                {ascending ? (
                  <ArrowDownAZ size={15} />
                ) : (
                  <ArrowUpAZ size={15} />
                )}
              </button>
            </th>
            <th>{archived ? "Archived on" : models ? "Variants" : "Models"}</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((row) => (
            <tr key={row.id}>
              <td>
                <div className="cv-identity">
                  {!models && !archived && (
                    <LogoButton record={row} type="brands" save={save} />
                  )}
                  <strong>{row.name}</strong>
                </div>
                {models && <small>{row.brand?.name}</small>}
              </td>
              <td>
                {archived ? (
                  <WorkspaceDate value={row.deleted_at} />
                ) : (
                  <div className="catalog-count">
                    {models ? (
                      <button
                        className="cv-variants"
                        onClick={() => variants(row)}
                      >
                        {count(row)} · Manage
                      </button>
                    ) : (
                      <>
                        {count(row)}
                        <div>
                          <i
                            style={{
                              width: (count(row) * 100) / maximum + "%",
                            }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}
              </td>
              <td>
                <div className="catalog-actions">
                  {archived ? (
                    <button
                      title="Restore"
                      aria-label={"Restore " + row.name}
                      onClick={() => restore(row)}
                    >
                      <RotateCcw size={16} />
                    </button>
                  ) : (
                    <>
                      <button
                        title="Edit"
                        aria-label={"Edit " + row.name}
                        onClick={() => edit(row)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        title="Delete"
                        aria-label={"Delete " + row.name}
                        onClick={() => remove(row)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!filtered.length && (
        <p>
          {query
            ? "No matches. Try a different name or ID."
            : "No records yet."}
        </p>
      )}
      <Pager
        meta={{
          current_page: page,
          last_page: Math.ceil(filtered.length / 10),
        }}
        change={setPage}
      />
    </div>
  );
}
