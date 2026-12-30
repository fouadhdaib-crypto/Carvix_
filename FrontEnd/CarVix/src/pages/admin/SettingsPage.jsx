import Preferences from "./Preferences";
import { useState, useEffect } from "react";
import useWorkspace from "../../components/common/useWorkspace";
import { Page } from "../../components/common/Workspace";
export function WorkspaceProfile() {
  const state = useWorkspace("profile");
  const user = state.data;
  const [preview, setPreview] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  async function update(...args) {
    if (await state.save(...args)) {
      setPreview("");
      window.dispatchEvent(new Event("profile-updated"));
    }
  }
  return (
    <Page title="Profile" state={state}>
      {user && (
        <>
          <div className="account-heading">
            {(preview || user.profile_image_url) && (
              <img src={preview || user.profile_image_url} alt="Profile" />
            )}
            <strong>
              {user.name}
              <small>{user.email}</small>
            </strong>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update("profile/image", "POST", new FormData(e.currentTarget));
            }}
          >
            <label>
              Profile photo
              <input
                type="file"
                name="profile_image"
                onChange={(e) => {
                  const file = e.target.files[0];
                  setPreview(file ? URL.createObjectURL(file) : "");
                }}
                accept="image/*"
                required
              />
            </label>
            <button type="submit">Upload</button>
          </form>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update(
                "profile",
                "PUT",
                Object.fromEntries(new FormData(e.currentTarget)),
              );
            }}
          >
            <h2>Personal information</h2>
            <label>
              Name
              <input name="name" required defaultValue={user.name} />
            </label>
            <label>
              Email
              <input
                type="email"
                name="email"
                required
                defaultValue={user.email}
              />
            </label>
            <label>
              Phone
              <input name="phone" defaultValue={user.phone} />
            </label>
            <button type="submit">Save profile</button>
          </form>
        </>
      )}
    </Page>
  );
}
export default function SettingsPage() {
  const state = useWorkspace("profile");
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    if (
      await state.save(
        "profile/password",
        "PUT",
        Object.fromEntries(new FormData(form)),
      )
    )
      form.reset();
  }
  return (
    <Page title="Settings" state={state}>
      <h2>Change password</h2>
      <p>Use a unique password for your CarVix account.</p>
      <form className="password-form" onSubmit={submit}>
        <label>
          Current password
          <input
            type="password"
            autoComplete="current-password"
            required
            name="current_password"
          />
        </label>
        <label>
          New password
          <input
            type="password"
            autoComplete="new-password"
            required
            name="password"
          />
        </label>
        <label>
          Confirm password
          <input
            type="password"
            autoComplete="new-password"
            required
            name="password_confirmation"
          />
        </label>
        <button type="submit">Update password</button>
      </form>
      {state.data && <Preferences user={state.data} />}
    </Page>
  );
}
