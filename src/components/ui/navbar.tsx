import { useState } from "react";
import { motion } from "motion/react";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/src/components/ui/sheet";
import { Button } from "@/src/components/ui/button";
import ThemeToggler from "./themeToggler";
import { useCms } from "@/src/context/CmsContext";

interface NavbarProps {
  currentPath: string;
  activeSection: string;
  onNavigate: (path: string) => void;
}

export default function Navbar({
  currentPath,
  activeSection,
  onNavigate,
}: NavbarProps) {
  const { portfolio } = useCms();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    target: string
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="fixed top-0 z-50 w-full bg-white/95 backdrop-blur-xs shadow-sm dark:bg-gray-950/95 dark:border-b dark:border-gray-800/60">
      <div className="container max-w-5xl mx-auto flex h-18 items-center justify-between py-2 px-4 md:px-6">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, "/")}
          className="flex items-center shrink-0"
          aria-label="Home"
        >
          <div className="relative h-10 w-[108px] sm:h-11 sm:w-[118px] overflow-hidden rounded-[9px]">
            <img
              src="/assets/aistudio/horizontals_20261128_214825_0000_bd11605d.png"
              alt="Horizontals CodingAsia logo"
              className="absolute left-1/2 top-1/2 w-[124%] max-w-none -translate-x-[51.9%] -translate-y-[53.35%]"
            />
          </div>
        </a>

        <nav className="hidden space-x-5 lg:flex items-center">
          <ThemeToggler />
          {portfolio.visual.navbar.links.map((item) => {
            const sectionId = item.path.replace(/^#/, "");
            const isActive =
              (currentPath === "/" && activeSection === sectionId) ||
              (item.path === "#about" && currentPath === "/about") ||
              (item.path === "#blogs" && currentPath.startsWith("/blogs"));
            return (
              <a
                href={item.path}
                key={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors duration-200 hover:text-primary dark:hover:text-gray-50 ${
                  isActive
                    ? "text-primary font-medium"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-primary"
                  />
                )}
              </a>
            );
          })}
        </nav>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="lg:hidden">
              <MenuIcon className="h-6 w-6" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <div className="grid gap-6 p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Theme</span>
                <ThemeToggler />
              </div>
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, "/")}
                className={`text-sm transition-colors hover:text-primary dark:hover:text-gray-50 ${
                  currentPath === "/" && activeSection === "home"
                    ? "text-primary font-medium"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                Home
              </a>
              <a
                href="/about"
                onClick={(e) => handleLinkClick(e, "/about")}
                className={`text-sm transition-colors hover:text-primary dark:hover:text-gray-50 ${
                  currentPath === "/about"
                    ? "text-primary font-medium"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                Full About Page
              </a>
              {portfolio.visual.navbar.links.map((item) => {
                const sectionId = item.path.replace(/^#/, "");
                const isActive =
                  currentPath === "/" && activeSection === sectionId;
                return (
                  <a
                    href={item.path}
                    key={item.path}
                    onClick={(e) => handleLinkClick(e, item.path)}
                    className={`text-sm transition-colors hover:text-primary dark:hover:text-gray-50 ${
                      isActive
                        ? "text-primary font-medium"
                        : "text-gray-600 dark:text-gray-300"
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function MenuIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </svg>
  );
}
