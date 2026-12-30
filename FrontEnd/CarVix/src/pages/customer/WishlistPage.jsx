import { Heart, ArrowRight } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import PartGrid from "./PartGrid";
export default function WishlistPage() {
  const { wishlist } = useOutletContext();
  return (
    <>
      <h2>
        Wishlist<em>.</em>
      </h2>
      {wishlist.length ? (
        <PartGrid ids={wishlist} />
      ) : (
        <div className="parts-empty">
          <Heart />
          <h3>Your wishlist is empty</h3>
          <p>Tap the heart on a part to save it here.</p>
        </div>
      )}
      <Link className="cv-cta" to="/shop/search">
        Browse parts <ArrowRight />
      </Link>
    </>
  );
}
