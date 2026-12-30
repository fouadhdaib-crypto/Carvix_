import { Link, useOutletContext } from "react-router-dom";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { Picture } from "../../features/landing/Story";
import { parts } from "../../features/landing/parts";
export default function PartGrid({ ids }) {
  const { cart, setCart, wishlist, setWishlist } = useOutletContext();
  function toggle(list, set, id) {
    if (list.includes(id)) {
      set(list.filter((item) => item !== id));
    } else {
      set([...list, id]);
    }
  }
  return (
    <div className="cv-grid">
      {ids.map((id) => {
        const part = parts[id];
        if (!part) return null;
        const inCart = cart.includes(id);
        return (
          <div className="cv-card" key={id}>
            <Link to={"/shop/products/" + part.slug}>
              <span className="part-studio">
                <Picture index={id} />
              </span>
              {part.name}
            </Link>
            <button
              aria-label={"Wishlist " + part.name}
              aria-pressed={wishlist.includes(id)}
              onClick={() => toggle(wishlist, setWishlist, id)}
            >
              <Heart />
            </button>
            <button
              aria-label={
                (inCart ? "Remove from cart " : "Add to cart ") + part.name
              }
              aria-pressed={inCart}
              onClick={() => toggle(cart, setCart, id)}
            >
              {inCart ? <Check /> : <ShoppingBag />}
            </button>
          </div>
        );
      })}
    </div>
  );
}
