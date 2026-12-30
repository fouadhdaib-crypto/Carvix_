import ThemeToggle from "../components/ui/ThemeToggle";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Logo from "../components/common/Logo";
import "../pages/auth/auth.css";

export default function AuthLayout({
  title,
  description,
  reverse = false,
  children,
}) {
  useEffect(() => {
    const previous = document.title;
    document.title = title + " | CarVix";
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);
  return (
    <main className={"auth" + (reverse ? " auth-reverse" : "")}>
      <section className="auth-scene">
        <Link to="/">
          <ArrowLeft /> Back to home
        </Link>
        <div className="auth-slogan">
          Every part.
          <br />
          Perfect fit<em>.</em>
        </div>
        <img
          className="auth-car"
          src={reverse ? "/tour/165.webp" : "/tour/-24.webp"}
          alt="BMW M4 Competition"
        />
      </section>
      <section className="auth-panel">
        <div>
          <Logo href="/" />
          <ThemeToggle />
          <h1>
            {title}
            <em>.</em>
          </h1>
          <p>{description}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
