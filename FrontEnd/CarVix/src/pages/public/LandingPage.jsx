import ThemeToggle from "../../components/ui/ThemeToggle";
import getProducts, { searchProducts } from "../../api/Products";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLayoutEffect } from "react";
import { useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowUp,
  ShoppingBag,
  UserRound,
  X,
  Menu,
  Search,
  Trash2,
} from "lucide-react";
import { getVehicleOptions } from "../../api/Vehicles";
import { parts } from "../../features/landing/parts";
import Story, { Picture } from "../../features/landing/Story";
import "@fontsource/anton/latin-400.css";
import "./marketplace.css";
import Logo from "../../components/common/Logo";

import useSaved from "../../hooks/useSaved";

function SearchResults({ term }) {
  const [results, setResults] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    searchProducts(term, controller.signal)
      .then(setResults)
      .catch(() => {
        if (!controller.signal.aborted) setResults(false);
      });
    return () => controller.abort();
  }, [term]);
  if (results === null) return <p>Searching…</p>;
  if (!results)
    return (
      <p>
        Store unavailable. You can still explore and save the featured parts.
      </p>
    );
  if (results.length === 0)
    return <p>No products found. Try another part name or SKU.</p>;
  return results.map((p) => (
    <details key={p.id}>
      <summary>
        {p.name} · {p.price} {p.currency}
      </summary>
      <p>{p.description}</p>
      {p.sku}
    </details>
  ));
}
export default function LandingPage() {
  const { state } = useLocation();
  useLayoutEffect(() => {
    if (state?.fromLogo) window.scrollTo(0, 0);
  }, [state]);
  const [panel, setPanel] = useState(null);
  const [saved, save] = useSaved("carvix.parts", []);

  const [term, setTerm] = useState("");
  const dialog = useRef(null);
  function open(value) {
    setPanel(value);
    dialog.current.showModal();
  }
  const close = () => dialog.current.close();
  const find = (q) => {
    setTerm(q);
    open("Search");
  };
  const item = typeof panel === "number" ? parts[panel] : null;
  const remove = (i) => save(saved.filter((id) => id !== i));
  const links = (
    <>
      <Link to="/shop">Shop parts</Link>
      <button onClick={() => open("Brands")}>Brands</button>
      <Link to="/shop/garage">Garage</Link>
    </>
  );
  return (
    <div id="top">
      <header>
        <Logo />
        <nav>{links}</nav>
        <div className="tools">
          <ThemeToggle />
          <button aria-label="Parts bag" onClick={() => open("Parts bag")}>
            <ShoppingBag />
            {saved.length || ""}
          </button>
          <Link aria-label="Log in" to="/login">
            <UserRound />
          </Link>
          <button
            className="menu"
            aria-label="Menu"
            onClick={() => open("Menu")}
          >
            <Menu />
          </button>
        </div>
      </header>
      <main>
        <Story open={open} />
        <Marketplace />
      </main>
      <footer>
        <Logo />
        <a
          href="/tour/credits.txt"
          className="credits"
          target="_blank"
          rel="noreferrer"
        >
          3D model credits
        </a>
        <a href="#top">
          Back to top <ArrowUp />
        </a>
      </footer>
      <dialog
        data-lenis-prevent
        ref={dialog}
        aria-labelledby="panel-title"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
        onClose={() => setPanel(null)}
      >
        <article key={panel}>
          <div className="row">
            <h3 id="panel-title">{item?.name ?? panel}</h3>
            <button aria-label="Close" onClick={close}>
              <X />
            </button>
          </div>
          {item && (
            <>
              <Picture index={panel} />
              <p>{item.description}</p>
              <button
                className="cta"
                onClick={() => {
                  if (!saved.includes(panel)) save([...saved, panel]);
                  open("Parts bag");
                }}
              >
                {saved.includes(panel) ? "View bag" : "Save to bag"}{" "}
                <ShoppingBag />
              </button>
              <button className="line" onClick={() => find(item.term)}>
                Search store <Search />
              </button>
            </>
          )}
          {panel === "Menu" && links}
          {panel === "Search" && (
            <>
              <p>{term || "All parts"}</p>
              <SearchResults term={term} />
            </>
          )}
          {panel === "Brands" && <VehicleBrands />}
          {panel === "Parts bag" && (
            <>
              <p>
                {saved.length ? "Saved on this device" : "Your bag is empty."}
              </p>
              {saved.map((i) =>
                typeof i === "object" ? (
                  <div className="line" key={"product-" + i.id}>
                    <Link to={"/shop/products/" + i.id}>{i.name}</Link>
                    <button
                      aria-label={"Remove " + i.name}
                      onClick={() => remove(i)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ) : (
                  <div className="line" key={i}>
                    <button onClick={() => open(i)}>{parts[i].name}</button>
                    <button
                      aria-label={"Remove " + parts[i].name}
                      onClick={() => remove(i)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ),
              )}
              <a href="#parts" className="cta" onClick={close}>
                Shop parts <ArrowUpRight />
              </a>
            </>
          )}
        </article>
      </dialog>
    </div>
  );
}

const guide = [
  {
    title: "Add your car",
    copy: "Choose the make, model, year and engine. Save multiple cars in your garage and switch between them whenever you shop.",
    link: "Open my garage",
    path: "/shop/garage",
    image: "/side.png",
    alt: "Side profile of the BMW M4 Competition",
  },
  {
    title: "Check the fit",
    copy: "Select your car in Shop parts. Look for the “Fits your car” badge on verified matches, then compare the part number, seller and price.",
    link: "Find compatible parts",
    path: "/shop/search",
    image: "/tour/105.webp",
    alt: "BMW S58 engine bay",
  },
  {
    title: "Follow your order",
    copy: "Open an order to see what you bought, where it’s going and the status of each shipment. Tracking numbers appear when the seller adds them.",
    link: "View my orders",
    path: "/shop/orders",
    image: "/tour/276.webp",
    alt: "Wheel and brake components arranged in assembly order",
  },
];

function VehicleBrands() {
  const [makes, setMakes] = useState([]);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getVehicleOptions(controller.signal)
      .then((result) => setMakes(result.data))
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, []);
  if (error) return <Link to="/shop/search">Browse the catalog →</Link>;
  return (
    <div className="market-brands">
      {makes.map((make) => (
        <Link key={make.id} to={"/shop/search?vehicle_brand_id=" + make.id}>
          {make.name}
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}

function CatalogPreview() {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getProducts({}, controller.signal)
      .then(setCatalog)
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, []);
  if (error) return <Link to="/shop/search">Browse the catalog →</Link>;
  if (!catalog) return <p>Loading catalog…</p>;
  return (
    <>
      <div className="market-categories">
        {catalog.options.category.map((category) => (
          <Link
            key={category.value}
            to={"/shop/search?category=" + encodeURIComponent(category.value)}
          >
            {category.label}
          </Link>
        ))}
      </div>
      <div className="market-products">
        {catalog.data.slice(0, 4).map((product) => {
          const image = product.image_path
            ? "http://localhost:8000/storage/" + product.image_path
            : product.images?.[0]?.url;
          return (
            <Link key={product.id} to={"/shop/products/" + product.id}>
              {image && <img loading="lazy" src={image} alt="" />}
              <div>
                <small>{product.category}</small>
                <h3>{product.name}</h3>
                <strong>
                  {product.price} {product.currency}
                  <ArrowUpRight />
                </strong>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}

function Marketplace() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const current = guide[step];

  function searchCatalog(event) {
    event.preventDefault();
    const query = event.currentTarget.query.value.trim();
    navigate(
      query ? "/shop/search?q=" + encodeURIComponent(query) : "/shop/search",
    );
  }

  return (
    <section id="parts" className="marketplace" aria-label="About CarVix">
      <div className="market-intro">
        <div>
          <small>04 / THE CARVIX MARKETPLACE</small>
          <h2>
            Auto parts
            <br />
            <em>for your car.</em>
          </h2>
        </div>
        <div>
          <p>
            CarVix is a marketplace for car parts across makes and models.
            Browse parts from different sellers, compare prices and check what
            fits your vehicle.
          </p>
          <form
            role="search"
            className="market-search"
            onSubmit={searchCatalog}
          >
            <Search aria-hidden="true" />
            <input
              name="query"
              aria-label="Search products"
              placeholder="Part name, SKU or OEM number"
              maxLength={100}
            />
            <button aria-label="Search catalog">
              <ArrowUpRight />
            </button>
          </form>
        </div>
      </div>

      <div className="market-makes">
        <small>BROWSE BY MAKE</small>
        <VehicleBrands />
      </div>
      <div className="market-guide">
        <div className="market-scene">
          <img src={current.image} alt={current.alt} loading="lazy" />
          <span>
            0{step + 1} <i /> 03
          </span>
        </div>
        <div className="market-steps">
          <small>HOW IT WORKS</small>
          {guide.map((item, index) => (
            <div key={item.path} className="market-step">
              <button
                aria-expanded={step === index}
                onClick={() => setStep(index)}
              >
                <span>0{index + 1}</span>
                {item.title}
                <b aria-hidden="true">{step === index ? "−" : "+"}</b>
              </button>
              {step === index && (
                <div>
                  <p>{item.copy}</p>
                  <Link to={item.path}>
                    {item.link}
                    <ArrowUpRight />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="market-parts">
        <small>EXPLORE THE CATALOG</small>
        <div className="market-heading">
          <h2>
            Latest arrivals<em>.</em>
          </h2>
          <Link to="/shop/search">
            View all parts <ArrowUpRight />
          </Link>
        </div>
        <CatalogPreview />
      </div>
      <div className="market-end">
        <h2>
          Shop all parts<em>.</em>
        </h2>
        <Link to="/shop" className="cta">
          Explore the store <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}
