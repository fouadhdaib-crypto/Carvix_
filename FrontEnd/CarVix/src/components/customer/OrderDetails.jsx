import { useEffect, useState } from "react";
import { MapPin, Truck } from "lucide-react";
import { getOrder } from "../../api/Orders";

export function OrderImage({ src, status }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    // Studio photos are illustrations for orders without a linked product.
    let cover = "/tour/-24.webp";
    if (status === "delivered") cover = "/tour/165.webp";
    if (status === "pending") cover = "/tour/105.webp";
    return (
      <div
        className="order-placeholder"
        title="CarVix illustration · Product photo unavailable"
      >
        <img src={cover} alt="CarVix illustration" loading="lazy" />
        <span>CarVix</span>
      </div>
    );
  }
  return (
    <img
      className="order-photo"
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export default function OrderDetails({ id }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getOrder(id, controller.signal)
      .then(setOrder)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [id]);

  if (error) return <p role="alert">{error}</p>;
  if (!order) return <p role="status">Loading details…</p>;
  const address = order.shipping_address;

  return (
    <div className="order-details">
      <div className="order-lines">
        <h4>Items ordered</h4>
        {order.items.length === 0 && (
          <p>No items were recorded for this order.</p>
        )}
        {order.items.map((item) => (
          <div className="order-item" key={item.id}>
            <OrderImage src={item.image_url} status={order.status} />
            <div>
              <strong>{item.product_name}</strong>
              {item.sku && <small>SKU · {item.sku}</small>}
              <small>
                Qty {item.quantity} × {item.unit_price} {order.currency}
              </small>
            </div>
            <b>
              {item.line_total} {order.currency}
            </b>
          </div>
        ))}
        <div className="order-total">
          Order total{" "}
          <strong>
            {order.grand_total} {order.currency}
          </strong>
        </div>
      </div>
      <div className="order-delivery">
        {address && (
          <div>
            <h4>
              <MapPin size={18} /> Delivery address
            </h4>
            <p>{address.name}</p>
            <p>{address.phone}</p>
            <p>
              {address.city} {address.district}{" "}
              {address.address || address.street}
            </p>
          </div>
        )}
        {order.seller_orders.map((shipment, index) => (
          <div key={shipment.id}>
            <h4>
              <Truck size={18} /> Shipment {index + 1}
            </h4>
            <p className="shipment-status">
              {shipment.fulfillment_status?.replaceAll("_", " ")}
            </p>
            {[
              "unfulfilled",
              "pending",
              "preparing",
              "shipped",
              "delivered",
            ].includes(shipment.fulfillment_status) && (
              <ol className="delivery-progress" aria-label="Shipment stages">
                {["preparing", "shipped", "delivered"].map((stage) => (
                  <li
                    key={stage}
                    aria-current={
                      shipment.fulfillment_status === stage ? "step" : undefined
                    }
                  >
                    {stage}
                  </li>
                ))}
              </ol>
            )}
            {shipment.shipping_carrier && <p>{shipment.shipping_carrier}</p>}
            {shipment.tracking_number && (
              <p>Tracking number · {shipment.tracking_number}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
