import ProductNavigation from "../../components/customer/ProductNavigation";
import AddToCartButton from "../../components/customer/AddToCartButton";
import {
  Link,
  useLocation,
  useParams,
  useOutletContext,
} from "react-router-dom";
import { parts } from "../../features/landing/parts";
import { Picture } from "../../features/landing/Story";

import { useEffect, useState } from "react";
import getProducts, { getProduct } from "../../api/Products";
import "./productDetails.css";
import PartGallery from "./PartGallery";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const [product, setProduct] = useState(null);
  const [ids, setIds] = useState([]);
  const [error, setError] = useState(null);

  // Featured parts have names in the URL, like "forged-rim".
  const partIndex = parts.findIndex((part) => part.slug === id);
  const productId = Number(id);
  const isProduct = Number.isInteger(productId) && productId > 0;

  useEffect(() => {
    if (!isProduct) {
      return;
    }

    // Ignore late responses if the user moves to another product.
    let cancelled = false;

    getProduct(productId)
      .then((data) => {
        if (cancelled) return;
        if (!data) {
          setError({ id: productId, message: "Product not found." });
          return;
        }
        setError(null);
        setProduct(data);
      })
      .catch(() => {
        if (!cancelled)
          setError({
            id: productId,
            message: "Could not load product details.",
          });
      });

    // Keep the same order as the filtered search results.
    if (!state?.ids) {
      getProducts()
        .then((data) => {
          if (!cancelled) setIds(data.ids);
        })
        .catch(() => {
          if (!cancelled) setIds([]);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [productId, isProduct, state]);

  if (partIndex !== -1) {
    return <FeaturedPart index={partIndex} />;
  }

  const back = (
    <Link to={state?.back || "/shop/products"}>← Back to products</Link>
  );

  if (!isProduct || error?.id === productId) {
    return (
      <>
        {back}
        <p role="alert">{isProduct ? error.message : "Product not found."}</p>
      </>
    );
  }

  if (!product || product.id !== productId) {
    return <p role="status">Loading product…</p>;
  }

  const productIds = state?.ids || ids;
  const index = productIds.indexOf(productId);
  const {
    name,
    price,
    currency,
    description,
    sku,
    category,
    stock_quantity,
    manufacturer,
    seller,
    image_path,
    images,
    car_variants,
  } = product;
  const photo = image_path
    ? "http://localhost:8000/storage/" + image_path
    : images?.[0]?.url;

  return (
    <section className="part-details">
      <title>{name + " | CarVix"}</title>
      {back}
      <div className="part-overview">
        <PartGallery key={productId} name={name} photo={photo} images={images} />
        <div>
          <small>{category}</small>
          <h1>{name}</h1>
          <strong>
            {price} {currency}
          </strong>
          <p>{description}</p>
          <AddToCartButton product={product} photo={photo} />
          <dl>
            <dt>SKU</dt>
            <dd>{sku}</dd>
            <dt>Manufacturer</dt>
            <dd>{manufacturer?.name || "—"}</dd>
            <dt>Seller</dt>
            <dd>{seller?.store_name || "—"}</dd>
            <dt>Availability</dt>
            <dd>
              {stock_quantity > 0
                ? stock_quantity + " in stock"
                : "Out of stock"}
            </dd>
          </dl>
          {car_variants?.length > 0 && (
            <details>
              <summary>
                {sku?.startsWith("DEMO-")
                  ? "Demo vehicle links"
                  : "Vehicle links"}{" "}
                ({car_variants.length})
              </summary>
              {car_variants.map((car) => (
                <p key={car.id}>
                  {car.car_model?.brand?.name} {car.car_model?.name} {car.trim}{" "}
                  · {car.year_from}–{car.year_to || "present"}{" "}
                  {Number(car.pivot?.is_verified) !== 1 && " · Unverified"}
                </p>
              ))}
            </details>
          )}
        </div>
      </div>
      {index >= 0 && <ProductNavigation ids={productIds} index={index} back={state?.back} />}
    </section>
  );
}

function FeaturedPart({ index }) {
  const { cart, setCart } = useOutletContext();

  const part = parts[index];
  if (!part)
    return <Link to="/shop/search">Part unavailable. Browse parts</Link>;
  return (
    <section className="cv-detail">
      <Picture index={index} />
      <div>
        <Link to="/shop/search">← Shop parts</Link>
        <h2>{part.name}</h2>
        <p>{part.description}</p>
        {cart.includes(index) ? (
          <Link className="cv-cta" to="/shop/cart">
            View cart
          </Link>
        ) : (
          <button className="cv-cta" onClick={() => setCart([...cart, index])}>
            Add to cart
          </button>
        )}
      </div>
    </section>
  );
}
