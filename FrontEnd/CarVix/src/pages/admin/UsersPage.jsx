import { useState } from "react";
import { Badge, Initial, Amount } from "./AdminCells";
import { Page, Stats, WorkspaceDate } from "../../components/common/Workspace";
import {
  Panel,
  Records,
  Filters,
  Photo,
  Skeleton,
} from "../../components/common/WorkspaceTools";
import { confirmAction } from "../../components/common/workspaceFeedback";
import useWorkspace from "../../components/common/useWorkspace";

function Details({ user }) {
  const state = useWorkspace("admin/users/" + user.id);
  if (state.error) return <p role="alert">{state.error}</p>;
  if (!state.data) return <Skeleton />;
  const data = state.data;
  return (
    <>
      <h2>{user.name}</h2>
      <p>
        {user.email} · {data.phone}
      </p>
      <h2>Garage</h2>
      {!data.user_cars.length && <p>No saved vehicles.</p>}
      {data.user_cars.map((car) => {
        const v = car.car_variant;
        return (
          <div key={car.id} className="cv-rank">
            {car.year} {v?.car_model?.brand?.name} {v?.car_model?.name}{" "}
            {v?.trim} {v?.engine_code}
          </div>
        );
      })}
      <h2>Recent orders</h2>
      {!data.orders.length && <p>No orders yet.</p>}
      {data.orders.map((o) => (
        <div className="cv-rank" key={o.id}>
          <WorkspaceDate value={o.created_at} />
          <Badge value={o.status} />
          <strong>
            <Amount value={o.grand_total} currency={o.currency} />
          </strong>
        </div>
      ))}
    </>
  );
}
export default function UsersPage() {
  const state = useWorkspace("admin/users/getAllUsers");
  const [selected, setSelected] = useState(null);
  const [edit, setEdit] = useState(false);
  const [filter, setFilter] = useState({});
  const counts = { total: 0, admin: 0, seller: 0, customer: 0 };
  for (const u of state.data || []) {
    counts.total++;
    counts[u.role]++;
  }
  const users = state.data?.filter((u) => {
    if (filter.role && filter.role !== u.role) return false;
    return (u.name + " " + u.email)
      .toLowerCase()
      .includes(filter.search?.toLowerCase() || "");
  });
  async function save(e) {
    e.preventDefault();
    if (
      await state.save(
        "admin/users/" + selected.id,
        "PUT",
        Object.fromEntries(new FormData(e.currentTarget)),
      )
    )
      setSelected(null);
  }
  async function toggle(user) {
    const action = user.disabled_at ? "Enable" : "Disable";
    if (await confirmAction(action + " access for " + user.name + "?", action))
      state.save("admin/users/" + user.id, "PUT", {
        disabled: !user.disabled_at,
      });
  }
  return (
    <Page title="Users" state={state}>
      <Stats counts={counts} />
      <Filters>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setFilter(Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <label>
            Search
            <input
              type="search"
              name="search"
              defaultValue={filter.search}
              placeholder="Name or email"
            />
          </label>
          <label>
            Role
            <select name="role" defaultValue={filter.role}>
              <option value="">All roles</option>
              <option>admin</option>
              <option>seller</option>
              <option>customer</option>
            </select>
          </label>
          <button type="submit">Apply</button>
        </form>
      </Filters>
      <Records
        key={JSON.stringify(filter)}
        rows={users}
        columns={["Account", "Role", "Joined", "Access", "Actions"]}
        render={(u) => (
          <>
            <td>
              <div className="cv-identity">
                {u.profile_image_path ? (
                  <Photo src={u.profile_image_path} />
                ) : (
                  <Initial name={u.name} />
                )}
                <div>
                  <strong>{u.name}</strong>
                  <small>{u.email}</small>
                </div>
              </div>
            </td>
            <td>
              <Badge value={u.role} />
            </td>
            <td>
              <WorkspaceDate value={u.created_at} />
            </td>
            <td>
              <Badge value={u.disabled_at ? "disabled" : "active"} />
            </td>
            <td>
              <div className="cv-actions">
                <button
                  onClick={() => {
                    setSelected(u);
                    setEdit(false);
                  }}
                >
                  Details
                </button>
                <button
                  onClick={() => {
                    setSelected(u);
                    setEdit(true);
                  }}
                >
                  Edit
                </button>
                <button
                  className={u.disabled_at ? "" : "danger"}
                  onClick={() => toggle(u)}
                >
                  {u.disabled_at ? "Enable" : "Disable"}
                </button>
              </div>
            </td>
          </>
        )}
      />
      {selected && (
        <Panel
          busy={state.busy}
          title={edit ? "Edit account" : "Account details"}
          close={() => setSelected(null)}
          error={state.error}
        >
          {edit ? (
            <form onSubmit={save}>
              <label>
                Name
                <input name="name" required defaultValue={selected.name} />
              </label>
              <label>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  defaultValue={selected.email}
                />
              </label>
              <label>
                Role
                <select name="role" defaultValue={selected.role}>
                  <option>admin</option>
                  <option>customer</option>
                  <option>seller</option>
                </select>
              </label>
              <button type="submit">Save changes</button>
            </form>
          ) : (
            <Details user={selected} />
          )}
        </Panel>
      )}
    </Page>
  );
}
