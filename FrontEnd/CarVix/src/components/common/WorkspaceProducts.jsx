import { useState } from "react";
import { Badge, Amount } from "../../pages/admin/AdminCells";
import { Records, Photo, Panel } from "./WorkspaceTools";

function ProductName({ product }) {
  const demo = product.name.endsWith(" (Demo)");
  let name = product.name;
  if (demo) name = name.slice(0, -7);

  return (
    <div className="cv-product-name">
      <strong dir="auto">{name}</strong>
      <div>
        {demo && <span>Demo</span>}
        {product.category}
      </div>
    </div>
  );
}

export default function WorkspaceProducts({
  products,
  edit,
  remove,
  selected,
  toggle,
}) {
  const [preview, setPreview] = useState(null);
  return (
    <>
      <Records
        columns={["Product", "Stock", "Price", "Status", "Actions"]}
        rows={products}
        paginate={!toggle}
        render={(p) => (
          <>
            <td>
              <div className="cv-identity">
                {toggle && (
                  <input
                    aria-label={"Select " + p.name}
                    type="checkbox"
                    checked={selected.includes(p.id)}
                    onChange={() => toggle(p.id)}
                  />
                )}
                <Photo
                  src={p.image_url || p.images?.[0]?.url || p.image_path}
                />
                <ProductName product={p} />
              </div>
            </td>
            <td>
              <span
                className="cv-stock"
                data-low={p.stock_quantity < 6}
                data-empty={!Number(p.stock_quantity)}
              >
                {p.stock_quantity} in stock
              </span>
            </td>
            <td>
              <Amount value={p.price} currency={p.currency} />
            </td>
            <td>
              <Badge value={p.status} />
            </td>
            <td>
              <div className="cv-actions">
                <button onClick={() => setPreview(p)}>Preview</button>
                <button onClick={() => edit(p)}>Edit</button>
                {remove && (
                  <button className="danger" onClick={() => remove(p)}>
                    Delete
                  </button>
                )}
              </div>
            </td>
          </>
        )}
      />
      {preview && (
        <Panel title="Product preview" close={() => setPreview(null)}>
          <div className="cv-gallery">
            <Photo
              src={
                preview.image_url ||
                preview.images?.[0]?.url ||
                preview.image_path
              }
            />
            {preview.images?.slice(1).map((i) => (
              <Photo key={i.id} src={i.url} />
            ))}
          </div>
          <h2>{preview.name}</h2>
          <Badge value={preview.status} />{" "}
          <Amount value={preview.price} currency={preview.currency} />
          {preview.seller?.store_name && <p>Store · {preview.seller.store_name}</p>}
          <p>SKU · {preview.sku}</p>
          <p>{preview.category} {preview.manufacturer?.name}</p>
          <p>{preview.description}</p>
          {preview.rejection_reason && (
            <p role="alert">{preview.rejection_reason}</p>
          )}
          {preview.car_variants?.map((v) => (
            <p key={v.id}>
              {v.car_model?.brand?.name} {v.car_model?.name} {v.trim}{" "}
              {v.engine_code} {v.year_from} – {v.year_to}
            </p>
          ))}
        </Panel>
      )}
    </>
  );
}
