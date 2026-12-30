import { Variants } from "./BrandTools";
import { Panel, Filters } from "../../components/common/WorkspaceTools";
import useWorkspace from "../../components/common/useWorkspace";
import { Page } from "../../components/common/Workspace";
import CatalogTable from "./CatalogTable";
import { Plus } from "lucide-react";
import { useRef, useState } from "react";
export default function BrandsPage() {
  const [model, setModel] = useState(null);
  const [brand, setBrand] = useState("");
  const [tab, setTab] = useState("Brands");
  const [edit, setEdit] = useState(null);
  const brands = useWorkspace("admin/car-brands");
  const models = tab === "Models";
  const archived = tab === "Archived";
  let path = "admin/car-brands";
  if (models) path = "admin/car-models";
  if (archived) path += "/inactive";
  const state = useWorkspace(path);
  const dialog = useRef(null);
  const item = models ? "model" : "brand";
  const action = edit ? "Edit " : "Add ";
  function openEditor(row) {
    setEdit(row);
    dialog.current.showModal();
  }
  async function save(url, method, body) {
    if (await state.save(url, method, body)) {
      brands.reload();
      dialog.current?.close();
      setEdit(null);
    }
  }
  function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if (edit) save(path + "/" + edit.id, "PUT", fields);
    else save(path, "POST", fields);
  }
  return (
    <Page title="Brands & models" state={state}>
      <div className="work-row">
        {["Brands", "Models", "Archived"].map((name) => (
          <button
            key={name}
            aria-pressed={name === tab}
            disabled={name === tab}
            onClick={() => {
              setEdit(null);
              setTab(name);
            }}
          >
            {name}
          </button>
        ))}
        {!archived && (
          <button
            className="primary-action catalog-add"
            onClick={() => openEditor(null)}
          >
            <Plus size={16} /> Add {item}
          </button>
        )}
      </div>
      {!archived && (
        <dialog
          className="catalog-editor"
          ref={dialog}
          aria-labelledby="catalog-title"
          onCancel={(e) => {
            if (state.busy) e.preventDefault();
          }}
          onClose={() => {
            dialog.current.querySelector("form").reset();
            setEdit(null);
          }}
        >
          <form key={edit?.id || "new"} onSubmit={submit}>
            <h2 id="catalog-title">
              {action}
              {item}
            </h2>
            {models && (
              <label>
                Brand
                <select name="brand_id" required defaultValue={edit?.brand_id}>
                  <option value="">Select brand</option>
                  {brands.data?.map((b) => (
                    <option value={b.id} key={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              {item} name
              <input required name="name" defaultValue={edit?.name} />
            </label>
            {state.error && <span role="alert">{state.error}</span>}
            <div className="work-row">
              <button type="button" onClick={() => dialog.current.close()}>
                Cancel
              </button>
              <button type="submit">
                {edit ? "Save changes" : "Add " + item}
              </button>
            </div>
          </form>
        </dialog>
      )}
      {models && (
        <Filters>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBrand(e.currentTarget.elements.make.value);
            }}
          >
            <label>
              Filter by brand
              <select name="make" defaultValue={brand}>
                <option value="">All brands</option>
                {brands.data?.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Apply</button>
          </form>
        </Filters>
      )}
      {model && (
        <Panel
          side
          title={"Variants · " + model.name}
          close={() => setModel(null)}
        >
          <Variants model={model} reload={state.reload} />
        </Panel>
      )}
      {state.data && (
        <CatalogTable
          key={tab + brand}
          variants={setModel}
          save={state.save}
          tab={tab}
          rows={
            models && brand
              ? state.data.filter((m) => m.brand_id === Number(brand))
              : state.data
          }
          edit={openEditor}
          remove={(row) => save(path + "/" + row.id, "DELETE")}
          restore={(row) =>
            save("admin/car-brands/" + row.id + "/restore", "POST")
          }
        />
      )}
    </Page>
  );
}
