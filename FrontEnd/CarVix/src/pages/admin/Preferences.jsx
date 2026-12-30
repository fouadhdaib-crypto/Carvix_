import { useState } from "react";
export default function Preferences({ user }) {
  const [quiet, setQuiet] = useState(
    localStorage.getItem("cv.quiet." + user.id) === "true",
  );
  const [compact, setCompact] = useState(
    localStorage.getItem("cv.compact." + user.id) === "true",
  );
  return (
    <>
      <h2>Notifications & appearance</h2>
      <div className="work-card">
        <label>
          <input
            type="checkbox"
            checked={!quiet}
            onChange={() => {
              localStorage.setItem("cv.quiet." + user.id, String(!quiet));
              setQuiet(!quiet);
            }}
          />
          Show success notifications
        </label>
        <label>
          <input
            type="checkbox"
            checked={compact}
            onChange={() => {
              localStorage.setItem("cv.compact." + user.id, String(!compact));
              setCompact(!compact);
              window.dispatchEvent(new Event("density"));
            }}
          />
          Compact tables and cards
        </label>
        <small>Saved on this browser.</small>
      </div>
    </>
  );
}
