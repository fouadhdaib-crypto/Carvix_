import useWorkspace from "../../components/common/useWorkspace";
import { Page } from "../../components/common/Workspace";
export default function StoreSettingsPage() {
  const state = useWorkspace("seller/store");
  const store = state.data;
  return (
    <Page title="Store settings" state={state}>
      {store && (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              state.save(
                "seller/store",
                "PUT",
                Object.fromEntries(new FormData(e.currentTarget)),
              );
            }}
          >
            {["store_name", "contact_email", "phone"].map((name) => (
              <label key={name}>
                {name.replace("_", " ")}
                <input
                  name={name}
                  required={name === "store_name"}
                  defaultValue={store[name]}
                />
              </label>
            ))}
            <label>
              Address
              <textarea name="address" defaultValue={store.address} />
            </label>
            <label>
              Return policy
              <textarea
                name="return_policy"
                defaultValue={store.return_policy}
              />
            </label>
            <button type="submit">Save changes</button>
          </form>
          <h2>Assigned manufacturers</h2>
          <div className="cv-tags">
            {store.manufacturers?.map((m) => (
              <div key={m.id}>{m.name}</div>
            ))}
          </div>
        </>
      )}
    </Page>
  );
}
