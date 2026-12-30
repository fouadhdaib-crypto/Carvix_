import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const root = document.documentElement;
  const [light, setLight] = useState(root.dataset.theme === "light");
  const label = light ? "Switch to dark mode" : "Switch to light mode";

  function toggle() {
    const theme = light ? "dark" : "light";
    root.dataset.theme = theme;
    setLight(!light);
    localStorage.setItem("carvix.theme", theme);
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      title={label}
      aria-label={label}
    >
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
