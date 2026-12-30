import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  getCheckout,
  advanceCheckout,
  saveAddress,
  simulatePayment,
} from "../../api/Cart";
import "./checkout.css";

const steps = ["address", "delivery", "review", "payment"];

function OrderSummary({ quote }) {
  return (
    <aside className="co-card">
      <h3>Order summary</h3>
      {quote.items.map((item) => (
        <div className="co-line" key={item.id}>
          {item.image_url && <img src={item.image_url} alt="" />}
          <div>
            {item.name}
            <small>Qty {item.quantity}</small>
          </div>
          <strong>
            {quote.currency} {item.line_total}
          </strong>
        </div>
      ))}
      <div className="co-line">
        Subtotal
        <strong>
          {quote.currency} {quote.subtotal}
        </strong>
      </div>
      <div className="co-line">
        Delivery
        <strong>
          {quote.currency} {quote.delivery}
        </strong>
      </div>
      <div className="co-line co-total">
        Total
        <strong>
          {quote.currency} {quote.total}
        </strong>
      </div>
    </aside>
  );
}

export default function CheckoutPage() {
  const { reloadCart } = useOutletContext();
  const [checkout, setCheckout] = useState(null);
  const [addressId, setAddressId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState(null);
  // Keep the same key if the payment response gets interrupted.
  const [paymentKey] = useState(() => crypto.randomUUID());

  function showStep(data) {
    setCheckout(data);
    const preferred = data.addresses.find((a) => a.is_default);
    let selectedId = data.address_id;
    if (!selectedId && preferred) selectedId = preferred.id;
    if (!selectedId && data.addresses.length > 0)
      selectedId = data.addresses[0].id;
    setAddressId(selectedId);
    setAdding(!data.addresses.length);
  }

  useEffect(() => {
    const controller = new AbortController();
    getCheckout(undefined, controller.signal)
      .then(showStep)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, []);

  async function back() {
    setBusy(true);
    setError("");
    try {
      showStep(await getCheckout(steps[index - 1]));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addAddress(form) {
    const fields = new FormData(form);
    const details = {
      name: fields.get("name"),
      phone: fields.get("phone"),
      city: fields.get("city"),
      address: fields.get("address"),
    };
    const label = fields.get("label").trim();
    if (label) details.label = label;
    const address = await saveAddress(details);
    setCheckout({ ...checkout, addresses: [...checkout.addresses, address] });
    setAddressId(address.id);
    setAdding(false);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (newAddress) {
        await addAddress(event.currentTarget);
        return;
      }
      if (step === "payment") {
        const result = await simulatePayment(addressId, paymentKey);
        setPayment(result);
        reloadCart();
        return;
      }
      const body = { step };
      if (step === "address") body.address_id = addressId;
      if (step === "delivery") body.delivery = "standard";
      const nextStep = await advanceCheckout(body);
      showStep(nextStep);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (payment)
    return (
      <div className="co-card" role="status">
        <h3>Order {payment.order_number} confirmed</h3>
        <p>Demo payment completed. No money was charged.</p>
        <Link className="cv-cta" to="/shop/orders">
          View my orders
        </Link>{" "}
        <Link to="/shop/search">Continue shopping</Link>
      </div>
    );
  if (!checkout)
    return (
      <div role="status">
        {error || "Loading checkout…"} <Link to="/shop/cart">Back to cart</Link>
      </div>
    );
  const { step, addresses, quote } = checkout;
  const index = steps.indexOf(step);
  const selected = addresses.find((a) => a.id === addressId);
  const newAddress = step === "address" && adding;
  let buttonText = "Continue to " + steps[index + 1] + " →";
  if (step === "payment") buttonText = "Place demo order";
  if (newAddress) buttonText = "Save address";
  if (busy) buttonText = "Please wait…";

  return (
    <div className="checkout">
      <title>Checkout | CarVix</title>
      <div className="co-crumb">
        <Link to="/shop">Home</Link> / <Link to="/shop/cart">Cart</Link> /
        Checkout
      </div>
      <h2>
        Checkout<em>.</em>
      </h2>
      <p>Choose your delivery details and review your order before paying.</p>
      <ol className="co-steps">
        {steps.map((name, i) => (
          <li
            key={name}
            aria-current={i === index ? "step" : undefined}
            className={i <= index ? "reached" : ""}
          >
            <b>{i + 1}</b>
            {name}
          </li>
        ))}
      </ol>
      <div className="co-grid">
        <form className="co-card" onSubmit={submit}>
          {step === "address" && (
            <>
              <h3>Delivery address</h3>
              <p>
                {addresses.length
                  ? "Select where your order should be delivered."
                  : "No saved addresses yet. Add your first delivery address."}
              </p>
              {!adding &&
                addresses.map((a) => (
                  <label className="co-choice" key={a.id}>
                    <input
                      type="radio"
                      checked={addressId === a.id}
                      onChange={() => setAddressId(a.id)}
                      name="address_id"
                      disabled={busy}
                    />
                    <span>
                      {a.label || a.name}
                      {a.is_default ? " · Default" : ""}
                      <small>
                        {a.name} · {a.phone}
                      </small>
                      <small>
                        {a.city}, {a.address}
                      </small>
                    </span>
                  </label>
                ))}
              {adding && (
                <div className="co-fields">
                  <label>
                    Full name
                    <input
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={150}
                    />
                  </label>
                  <label>
                    Phone
                    <input
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      required
                      maxLength={30}
                    />
                  </label>
                  <label>
                    City
                    <input
                      name="city"
                      autoComplete="address-level2"
                      required
                      maxLength={120}
                    />
                  </label>
                  <label>
                    Label (optional)
                    <input
                      name="label"
                      placeholder="Home or work"
                      maxLength={50}
                    />
                  </label>
                  <label>
                    Street, building and apartment
                    <textarea
                      name="address"
                      autoComplete="street-address"
                      required
                      maxLength={10000}
                    />
                  </label>
                </div>
              )}
              {addresses.length > 0 && (
                <button
                  className="co-toggle"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setAdding(!adding);
                    setError("");
                  }}
                >
                  {adding ? "Cancel" : "+ Add new address"}
                </button>
              )}
            </>
          )}
          {step === "delivery" && (
            <>
              <h3>Delivery method</h3>
              <label className="co-choice">
                <input type="radio" checked readOnly />
                Standard delivery · {quote.currency} {quote.delivery}
              </label>
            </>
          )}
          {step === "review" && (
            <>
              <h3>Review your order</h3>
              <p>Standard delivery to</p>
              <strong>
                {selected?.name} · {selected?.phone}
              </strong>
              <p>
                {selected?.city}, {selected?.address}
              </p>
            </>
          )}
          {step === "payment" && (
            <>
              <h3>Demo payment</h3>
              <p>
                Placing this order creates an order and reduces stock. No money
                will be charged.
              </p>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          <div className="co-actions">
            {index === 0 ? (
              <Link to="/shop/cart">Back to cart</Link>
            ) : (
              <button disabled={busy} type="button" onClick={back}>
                ← Back
              </button>
            )}
            <button type="submit" disabled={busy} className="cv-cta">
              {buttonText}
            </button>
          </div>
        </form>
        <OrderSummary quote={quote} />
      </div>
    </div>
  );
}
