import studio from "../../design/studio.png";
import ActiveCar from "../../components/customer/ActiveCar";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CarFront,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import PartGrid from "./PartGrid";
import "./home.css";

const slides = [
  {
    image: studio,
    label: "Shop parts",
    title: "Every part.",
    accent: "Perfect fit.",
    action: "Shop parts",
    path: "/shop/search",
  },
  {
    image: "/front.png",
    label: "BMW M4 Competition",
    title: "Every part.",
    accent: "Perfect fit.",
    action: "Shop parts",
    path: "/shop/search",
  },
  {
    image: "/tour/105.webp",
    label: "Under the hood",
    title: "Engine",
    accent: "& filters.",
    action: "Shop engine parts",
    path: "/shop/search?category=Engine%20%26%20Filters",
  },
  {
    image: "/tour/276.webp",
    label: "Wheel assembly",
    title: "Wheels",
    accent: "& hubs.",
    action: "Shop wheels",
    path: "/shop/search?category=Wheels",
  },
];

const catalog = "http://localhost:8000/storage/demo-catalog/";
const categories = [
  { name: "Brakes", image: catalog + "demo-bmw-1-slotted-rotor.png" },
  { name: "Suspension", image: catalog + "demo-bmw-3-coilover.png" },
  { name: "Lighting", image: catalog + "demo-bmw-4-led-headlamp.png" },
  { name: "Wheels", image: catalog + "demo-bmw-5-hub.png" },
  { name: "Filters", image: catalog + "demo-bmw-2-carbon-filter.png" },
  { name: "Engine & Filters", image: "/tour/105.webp" },
];

function ShopHero() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  function previousSlide() {
    if (index === 0) setIndex(slides.length - 1);
    else setIndex(index - 1);
  }

  function nextSlide() {
    if (index === slides.length - 1) setIndex(0);
    else setIndex(index + 1);
  }

  return (
    <section
      className={index === 0 ? "shop-banner shop-studio" : "shop-banner"}
      aria-label="Shop highlights"
    >
      <img src={slide.image} alt="" fetchPriority="high" />
      <div className="shop-copy" aria-live="polite">
        {index > 0 && <div className="shop-kicker">{slide.label}</div>}
        <h1>
          {slide.title}
          <br />
          <span>{slide.accent}</span>
        </h1>
        <div className="shop-actions">
          <Link className="cv-cta" to={slide.path}>
            {slide.action}
            <ArrowRight size={23} />
          </Link>
          <Link to="/shop/garage">
            <CarFront size={21} />
            My garage
          </Link>
        </div>
      </div>
      <div className="shop-slide-controls">
        <button aria-label="Previous highlight" onClick={previousSlide}>
          <ChevronLeft size={18} />
        </button>
        <span>
          0{index + 1} / 0{slides.length}
        </span>
        <button aria-label="Next highlight" onClick={nextSlide}>
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="shop-home">
      <title>CarVix | Shop</title>
      <ShopHero />
      <ActiveCar home />
      <div className="cv-row">
        <h2>
          Featured parts<em>.</em>
        </h2>
        <Link to="/shop/search">
          View all <ArrowRight size={18} />
        </Link>
      </div>
      <PartGrid ids={[0, 2, 1, 4]} />
      <div className="cv-row">
        <h2>
          Shop by category<em>.</em>
        </h2>
        <Link to="/shop/search">
          All parts <ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="shop-categories">
        {categories.map((category) => (
          <Link
            key={category.name}
            to={"/shop/search?category=" + encodeURIComponent(category.name)}
          >
            <img src={category.image} alt="" />
            <span>
              {category.name}
              <ArrowUpRight size={17} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
