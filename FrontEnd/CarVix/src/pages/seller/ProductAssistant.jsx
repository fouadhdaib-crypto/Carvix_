import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { request } from "../../api/Workspace";

export default function ProductAssistant({
  manufacturers,
  saving,
  required,
  busy,
  setBusy,
}) {
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);

  const [message, setMessage] = useState("");

  useEffect(() => {
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  function choose(event) {
    const file = event.target.files[0];
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : "");
    setResult(null);
    setMessage("");
  }

  async function analyze(event) {
    const form = event.currentTarget.form;
    const body = new FormData();
    body.append("image", photo);
    body.append("sku", form.elements.sku.value);
    setBusy(true);
    setResult(null);
    setMessage("");
    try {
      const response = await request(
        "seller/products/analyze-image",
        "POST",
        body,
      );
      setResult(response.data);
    } catch (error) {
      setMessage(error.message + " You can still enter the details manually.");
    } finally {
      setBusy(false);
    }
  }

  const draft = result?.suggestion;
  const price = result?.price_suggestion;
  function apply(event) {
    const fields = event.currentTarget.form.elements;
    const brand = manufacturers.find(
      (item) => item.name.toLowerCase() === draft.brand?.trim().toLowerCase(),
    );
    const suggestions = {
      name: draft.product_name,
      category: draft.category,
      sku: draft.part_number,
      description: draft.description,
      manufacturer_id: brand?.id,
    };
    let filled = 0;
    // Keep existing values and leave price and fitment to the seller.
    for (const key of Object.keys(suggestions)) {
      const input = fields[key];
      if (input.value || !suggestions[key]) continue;
      if (input.maxLength > 0 && suggestions[key].length > input.maxLength)
        continue;
      input.value = suggestions[key];
      filled++;
    }
    if (!filled)
      setMessage("No matching empty fields. Review the suggestions below.");
    else
      setMessage(
        "Filled " + filled + " fields. Verify the details before submitting.",
      );
  }

  return (
    <fieldset className="part-assistant">
      <legend>
        <Sparkles size={17} /> AI listing assistant
      </legend>
      <label>
        Product photos
        <input
          type="file"
          multiple
          required={required}
          disabled={busy}
          name="images[]"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={choose}
        />
      </label>
      <small>
        Optional analysis uses the first photo. Use a clear JPG, PNG or WebP up
        to 4 MB with the part label visible.
      </small>
      {photo && <img src={preview} alt="First product photo" />}
      <button
        type="button"
        className="primary-action"
        disabled={!photo || busy || saving}
        onClick={analyze}
      >
        {busy ? "Analyzing photo…" : "Analyze with AI"}
      </button>
      {busy && (
        <p role="status">
          Reading the part and label locally. You can keep typing.
        </p>
      )}
      {message && <p role="status">{message}</p>}
      {draft && (
        <div className="part-draft">
          <strong>{draft.product_name || "Part name unclear"}</strong>
          <span>
            {draft.category || "Category unknown"} · {draft.confidence}{" "}
            confidence
          </span>
          {draft.brand && <span>Brand · {draft.brand}</span>}
          {draft.part_number && <span>Part number · {draft.part_number}</span>}
          {draft.description && <p>{draft.description}</p>}
          {price && (
            <span>
              Suggested price · {price.price} {price.currency}
              <small>{price.basis}</small>
            </span>
          )}
          <small>
            Check the part number against your SKU. Verify specifications and
            vehicle fitment separately.
          </small>
          <button type="button" disabled={saving} onClick={apply}>
            Fill empty fields
          </button>
        </div>
      )}
    </fieldset>
  );
}
