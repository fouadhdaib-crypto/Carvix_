import { confirmAction, notify } from "./workspaceFeedback";
import { useEffect, useState, useCallback } from "react";
import { request } from "../../api/Workspace";

export default function useWorkspace(path) {
  const [response, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const [notice, setNotice] = useState("");
  const current = response?.path === path && response.version === version;
  const result = current ? response.result : null;
  useEffect(() => {
    const controller = new AbortController();

    request(path, "GET", undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setResult({ path, version, result: data });
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          setResult({ path, version, error: err.message });
      });
    return () => controller.abort();
  }, [path, version]);
  async function save(url, method, body) {
    if (busy) return false;
    if (
      method === "DELETE" &&
      !(await confirmAction("Delete this selection?", "Delete"))
    )
      return false;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await request(url, method, body);
      notify("Changes saved.");
      setVersion((v) => v + 1);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  const reload = useCallback(() => {
    setError("");
    setVersion((v) => v + 1);
  }, []);
  return {
    result,
    data: result?.data,
    error: error || (current && response.error),
    busy,
    save,
    notice,
    reload,
  };
}
