import { Link, useOutletContext } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  Package,
  Truck,
  Bookmark,
} from "lucide-react";
import {
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../../api/Cart";
import PartGrid from "./PartGrid";

function Quantity({ product, quantity, disabled, update }) {
  return (
    <div className="cart-quantity">
      <button
        aria-label={"Decrease " + product.name}
        disabled={disabled || quantity <= 1}
        onClick={() => update(quantity - 1)}
      >
        <Minus />
      </button>
      <b>{quantity}</b>
      <button
        aria-label={"Increase " + product.name}
        disabled={disabled || quantity >= product.stock_quantity}
        onClick={() => update(quantity + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}

export default function CartPage() {
  const { user, cart, setCart, serverCart, cartBusy, cartLoading, changeCart } =
    useOutletContext();
  const featured = cart.filter(Number.isInteger);
  const saved = cart.filter((item) => item?.id);
  const items = serverCart?.items || [];
  const unavailable = items.some(
    (item) => !item.is_available || item.quantity > item.product.stock_quantity,
  );

  function updateSavedQuantity(id, quantity) {
    const updated = cart.map((item) => {
      if (item.id === id) return { ...item, quantity };
      return item;
    });
    setCart(updated);
  }

  function removeSaved(id) {
    setCart((current) => current.filter((item) => item.id !== id));
  }

  async function moveToCart(product) {
    const added = await changeCart(() =>
      addToCart(product.id, product.quantity || 1),
    );
    if (added) removeSaved(product.id);
  }

  function emptyCart() {
    if (window.confirm("Remove all items from your account cart?"))
      changeCart(clearCart);
  }

  return (
    <>
      <title>Cart | CarVix</title>
      <h2>
        Cart<em>.</em>
      </h2>
      {cartLoading && <p role="status">Loading cart…</p>}
      {!cart.length && !items.length && (!user || serverCart) && (
        <div className="parts-empty">
          <ShoppingBag />
          <h3>Your cart is empty</h3>
          <p>Browse the catalog to find parts for your car.</p>
        </div>
      )}
      {items.length > 0 && (
        <div className="basket-layout">
          <section className="basket-list">
            <div className="basket-head">
              <h3>
                Your parts{" "}
                <span>
                  {serverCart.item_count}{" "}
                  {serverCart.item_count === 1 ? "item" : "items"}
                </span>
              </h3>
              <button disabled={cartBusy} onClick={emptyCart}>
                <Trash2 /> Clear cart
              </button>
            </div>
            {items.map(
              ({ id, product, quantity, is_available, line_total }) => (
                <div className="cart-product" key={id}>
                  <Link to={"/shop/products/" + product.id}>
                    {product.image_url ? (
                      <img src={product.image_url} alt="" />
                    ) : (
                      <Package size={42} />
                    )}
                    <div>
                      <b>{product.name}</b>
                      <p>
                        {product.price} {product.currency} each
                      </p>
                      {!is_available && <small>Unavailable</small>}
                      {is_available && quantity > product.stock_quantity && (
                        <small>Only {product.stock_quantity} available</small>
                      )}
                    </div>
                  </Link>
                  <Quantity
                    product={product}
                    quantity={quantity}
                    disabled={cartBusy || !is_available}
                    update={(value) =>
                      changeCart(() => updateCartItem(id, value))
                    }
                  />
                  <strong>
                    {line_total} {product.currency}
                  </strong>
                  <button
                    disabled={cartBusy}
                    className="basket-remove"
                    aria-label={"Remove " + product.name}
                    title="Remove"
                    onClick={() => changeCart(() => removeCartItem(id))}
                  >
                    <Trash2 />
                  </button>
                </div>
              ),
            )}
          </section>
          <section className="basket-total" aria-live="polite">
            <h3>Order summary</h3>
            <div className="basket-delivery">
              <Truck /> Delivery calculated at checkout
            </div>
            <div>
              Subtotal{" "}
              <div>
                {serverCart.totals.map((total) => (
                  <strong key={total.currency}>
                    {total.subtotal} {total.currency}
                  </strong>
                ))}
              </div>
            </div>
            {unavailable ? (
              <p>Review unavailable items before checkout.</p>
            ) : cartBusy ? (
              <p role="status">Updating cart...</p>
            ) : (
              <Link className="cv-cta" to="/shop/checkout">
                Checkout <ArrowRight />
              </Link>
            )}
            <Link className="basket-back" to="/shop/search">
              <ArrowLeft /> Continue shopping
            </Link>
          </section>
        </div>
      )}
      {cart.length > 0 && (
        <>
          <h3 className="basket-saved">
            <Bookmark /> Saved on this device
          </h3>
          <p>These parts are saved separately and excluded from checkout.</p>
          {!user && (
            <Link className="cart-login" to="/login">
              Log in to use your account cart →
            </Link>
          )}
        </>
      )}
      {featured.length > 0 && <PartGrid ids={featured} />}
      {saved.map((product) => (
        <div className="cart-product" key={product.id}>
          <Link to={"/shop/products/" + product.id}>
            {product.photo && <img src={product.photo} alt="" />}
            <div>
              <b>{product.name}</b>
              <p>
                {product.price} {product.currency} each
              </p>
            </div>
          </Link>
          <Quantity
            product={product}
            quantity={product.quantity || 1}
            disabled={cartBusy}
            update={(quantity) => updateSavedQuantity(product.id, quantity)}
          />
          {serverCart && (
            <button
              className="cv-cta"
              disabled={cartBusy}
              onClick={() => moveToCart(product)}
            >
              Move to cart
            </button>
          )}
          <button
            className="basket-remove"
            aria-label={"Remove saved " + product.name}
            title="Remove"
            disabled={cartBusy}
            onClick={() => removeSaved(product.id)}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      {!items.length && (
        <Link className="cv-cta" to="/shop/search">
          Browse parts <ArrowRight />
        </Link>
      )}
    </>
  );
}
