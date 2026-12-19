import { useEffect, useState } from "react";
import { SunIcon, MoonIcon } from "@radix-ui/react-icons";

export default function ThemeToggler() {
  const [globalTheme, setGlobalTheme] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("globalTheme") || "light";
    }
    return "light";
  });

  const toggleDarkTheme = () => {
    const newTheme = globalTheme === "dark" ? "light" : "dark";
    localStorage.setItem("globalTheme", newTheme);
    setGlobalTheme(newTheme);
  };

  useEffect(() => {
    if (!globalTheme) {
      return;
    }
    if (globalTheme === "light") {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark");
    }
  }, [globalTheme]);

  return (
    <button
      type="button"
      onClick={toggleDarkTheme}
      aria-label={
        globalTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      }
      className="inline-flex items-center justify-center rounded-md p-1.5 text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-gray-50 transition-colors cursor-pointer"
    >
      {globalTheme === "dark" ? (
        <SunIcon className="h-4 w-4" />
      ) : (
        <MoonIcon className="h-4 w-4" />
      )}
    </button>
  );
}
