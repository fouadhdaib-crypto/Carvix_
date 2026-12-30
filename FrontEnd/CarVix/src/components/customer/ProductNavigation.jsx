import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getProduct } from "../../api/Products";

export default function ProductNavigation({ ids, index, back }) {
  const navigate = useNavigate();
  const [previewId, setPreviewId] = useState(null);
  const [preview, setPreview] = useState(null);
  const previous = ids[index - 1];
  const next = ids[index + 1];

  useEffect(() => {
    function move(event) {
      if (event.key === "Escape") setPreviewId(null);
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Leave arrow keys available to forms and dialogs.
      if (event.target.closest("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]")) return;
      const id = event.key === "ArrowLeft" ? previous : next;
      if (!id) return;
      event.preventDefault();
      navigate("/shop/products/" + id, { state: { ids, back } });
    }
    window.addEventListener("keydown", move);
    return () => window.removeEventListener("keydown", move);
  }, [previous, next, ids, back, navigate]);

  useEffect(() => {
    if (!previewId) return;
    const controller = new AbortController();
    getProduct(previewId, controller.signal)
      .then(product => {
        if (!controller.signal.aborted) setPreview(product);
      })
      .catch(() => {
        // The link still works if the preview is unavailable.
      });
    return () => controller.abort();
  }, [previewId]);

  function arrow(id, label, icon) {
    if (!id) return <button disabled aria-label={label}>{icon}</button>;
    return (
      <Link to={"/shop/products/" + id} state={{ ids, back }} aria-label={label}
        onMouseEnter={() => setPreviewId(id)}
        onMouseLeave={() => setPreviewId(null)}
        onFocus={() => setPreviewId(id)}
        onBlur={() => setPreviewId(null)}>
        {icon}
      </Link>
    );
  }

  let photo = preview?.images?.[0]?.url;
  if (preview?.image_path) photo = "http://localhost:8000/storage/" + preview.image_path;

  return (
    <div className="part-navigation" role="navigation" aria-label="Browse products">
      {arrow(previous, "Previous product", <ChevronLeft />)}
      <span><b>{String(index + 1).padStart(2, "0")}</b> / {ids.length}</span>
      {arrow(next, "Next product", <ChevronRight />)}
      {preview && preview.id === previewId && (
        <div className="part-hover" role="tooltip">
          {photo && <img src={photo} alt="" />}
          <div>{preview.name}<strong>{preview.price} {preview.currency}</strong></div>
        </div>
      )}
    </div>
  );
}
