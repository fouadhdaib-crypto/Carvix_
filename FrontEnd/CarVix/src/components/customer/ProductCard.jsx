import AddToCartButton from "./AddToCartButton";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, GitCompareArrows } from "lucide-react";
import "./ProductCard.css";

export default function ProductCard({ product, listState }) {
  const images = product.images || [];
  const photo = product.image_path
    ? "http://localhost:8000/storage/" + product.image_path
    : images[0]?.url;

  return (
    <article className="product-card">
      <div className="product-photo">
        {photo ? (
          <img src={photo} alt={product.name} loading="lazy" />
        ) : (
          <span>No image available</span>
        )}
        <Link
          to={"/shop/products/" + product.id}
          state={listState}
          aria-label={"View details for " + product.name}
        >
          View details <ArrowRight aria-hidden="true" />
        </Link>
      </div>

      {images.length > 1 && (
        <div className="product-thumbs">
          {images.slice(0, 3).map((image) => (
            <img key={image.id} src={image.url} alt={product.name} />
          ))}
        </div>
      )}

      <div className="product-info">
        <h3>{product.name}</h3>
        {product.fitment === "verified" && (
          <span className="fit-label verified">✓ Fits your car</span>
        )}
        {product.fitment === "demo" && (
          <span className="fit-label">Demo fitment · Not verified</span>
        )}
        <span className="product-category">{product.category}</span>
        <strong>
          {product.price} {product.currency}
        </strong>
        <div className="product-actions">
          <AddToCartButton product={product} photo={photo} />
          <button type="button" aria-label="Add to wishlist">
            <Heart />
          </button>
          <button type="button" aria-label="Compare products">
            <GitCompareArrows />
          </button>
        </div>
      </div>
    </article>
  );
}
