import ThemeToggle from "../ui/ThemeToggle";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useWorkspace from "./useWorkspace";
import "./workspaceUpgrade.css";

export default function WorkspaceBar() {
  const { data, reload } = useWorkspace("profile");
  const [message, setMessage] = useState("");
  useEffect(() => {
    let timer;
    function show(e) {
      if (localStorage.getItem("cv.quiet." + data?.id) === "true") return;
      setMessage(e.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(""), 3200);
    }
    function refresh() {
      reload();
    }
    function appearance() {
      document.body.classList.toggle(
        "cv-compact",
        localStorage.getItem("cv.compact." + data?.id) === "true",
      );
    }
    appearance();
    window.addEventListener("workspace-notice", show);
    window.addEventListener("profile-updated", refresh);
    window.addEventListener("density", appearance);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("workspace-notice", show);
      window.removeEventListener("profile-updated", refresh);
      window.removeEventListener("density", appearance);
      document.body.classList.remove("cv-compact");
    };
  }, [data?.id, reload]);
  return (
    <div className="admin-bar cv-bar">
          <ThemeToggle />
      <Link className="bar-store" to="/shop">
        View store <ArrowUpRight size={15} />
      </Link>
      <Link to="profile" className="bar-user">
        {data?.profile_image_url ? (
          <img src={data.profile_image_url} alt="" />
        ) : (
          <b>{data?.name?.[0]}</b>
        )}
        <div>
          {data?.name}
          <small>{data?.role}</small>
        </div>
      </Link>
      {message && (
        <div role="status" className="cv-toast">
          {message}
        </div>
      )}
    </div>
  );
}
