import { ShoppingBasket } from "lucide-react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { addToCart } from "../../api/Cart";

export default function AddToCartButton({ product, photo }) {
  const { user, cart, setCart, serverCart, cartBusy, changeCart } =
    useOutletContext();
  const navigate = useNavigate();
  const { id, name, price, currency, stock_quantity } = product;
  const customer = user?.role === "customer";
  let inCart;
  if (customer) {
    inCart = serverCart?.items.some((item) => item.product.id === id);
  } else {
    inCart = cart.some((item) => item.id === id);
  }
  const soldOut = stock_quantity <= 0;
  const waitingForCart = customer && (!serverCart || cartBusy);
  let buttonText = "Add to cart";
  if (soldOut) buttonText = "Out of stock";
  if (inCart) buttonText = "View cart";
  function handleClick() {
    if (inCart) {
      navigate("/shop/cart");
      return;
    }
    if (customer) {
      changeCart(() => addToCart(id));
      return;
    }
    setCart([
      ...cart,
      { id, name, price, currency, photo, stock_quantity, quantity: 1 },
    ]);
  }

  return (
    <button
      type="button"
      className="cv-cta"
      disabled={(soldOut && !inCart) || waitingForCart}
      onClick={handleClick}
    >
      <ShoppingBasket />
      {buttonText}
    </button>
  );
}
