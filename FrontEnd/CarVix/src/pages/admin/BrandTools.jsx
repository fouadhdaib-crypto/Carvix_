import { useState } from "react";
import { Panel, Photo } from "../../components/common/WorkspaceTools";
import useWorkspace from "../../components/common/useWorkspace";

const brandImages = {
  BMW: "bmw.jpg",
  BYD: "byd.png",
  Changan: "changan.png",
  Honda: "honda.png",
  Hyundai: "hyundai.svg",
  "Mercedes-Benz": "mercedes.jpg",
  Toyota: "toyota.png",
};
export function LogoButton({ record, type, save }) {
  const [open, setOpen] = useState(false);
  const name = record.name || record.store_name;
  let logo = record.workspace_logo;
  if (!logo && type === "brands" && brandImages[name])
    logo = "http://localhost:8000/images/car-brands/" + brandImages[name];
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (
      await save(
        "admin/logos/" + type + "/" + record.id,
        "POST",
        new FormData(e.currentTarget),
      )
    )
      setOpen(false);
    else setError("Could not save the logo. Check the image format and size.");
  }
  return (
    <>
      <button
        className="cv-logo"
        title="Change logo"
        aria-label={"Change logo for " + name}
        onClick={() => setOpen(true)}
      >
        {logo ? <Photo src={logo} /> : name?.slice(0, 2).toUpperCase()}
      </button>
      {open && (
        <Panel
          error={error}
          title={"Logo · " + name}
          close={() => setOpen(false)}
        >
          <form onSubmit={submit}>
            <label>
              Logo · JPG, PNG or WebP up to 2 MB
              <input
                name="logo"
                required
                type="file"
                accept="image/png,image/jpeg,image/webp"
              />
            </label>
            <button type="submit">Save logo</button>
          </form>
        </Panel>
      )}
    </>
  );
}
export function Variants({ model, reload }) {
  const path = "admin/models/" + model.id + "/variants";
  const state = useWorkspace(path);
  const [edit, setEdit] = useState(null);
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    let url = path;
    if (edit) url += "/" + edit.id;
    if (await state.save(url, "POST", Object.fromEntries(new FormData(form)))) {
      setEdit(null);
      form.reset();
      reload();
    }
  }
  return (
    <>
      <p>
        Only add specifications you have verified. Linked variants are
        protected.
      </p>
      <form key={edit?.id || "new"} onSubmit={submit}>
        <label>
          Engine code
          <input required name="engine_code" defaultValue={edit?.engine_code} />
        </label>
        <label>
          Trim
          <input required name="trim" defaultValue={edit?.trim} />
        </label>
        <label>
          First year
          <input
            required
            type="number"
            min="1886"
            max="2100"
            name="year_from"
            defaultValue={edit?.year_from}
          />
        </label>
        <label>
          Last year (optional)
          <input
            type="number"
            min="1886"
            max="2100"
            name="year_to"
            defaultValue={edit?.year_to}
          />
        </label>
        <button disabled={state.busy} type="submit">
          {edit ? "Save variant" : "Add variant"}
        </button>
        {edit && (
          <button type="button" onClick={() => setEdit(null)}>
            Cancel
          </button>
        )}
      </form>
      {state.error && <p role="alert">{state.error}</p>}
      {state.data?.map((v) => (
        <div className="cv-rank" key={v.id}>
          {[v.trim, v.body_type, v.transmission, v.drivetrain]
            .filter(Boolean)
            .join(" · ")}{" "}
          · {v.engine_code} · {v.year_from} – {v.year_to || "present"}
          <strong>
            <button onClick={() => setEdit(v)}>Edit</button>
          </strong>
        </div>
      ))}
    </>
  );
}
