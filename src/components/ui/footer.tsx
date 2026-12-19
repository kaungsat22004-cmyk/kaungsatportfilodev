import { useCms } from "@/src/context/CmsContext";
import EditPencilButton from "@/src/components/cms/EditPencilButton";

interface FooterProps {
  onNavigate?: (path: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const { portfolio } = useCms();
  const tagline =
    portfolio.sectionHeadings?.footerTagline ||
    "Mechanical Engineering, AI/ML & Full-Stack Portfolio";

  return (
    <footer className="py-6 container max-w-5xl mx-auto border-t mt-20 px-4 md:px-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-400">
        <p className="text-center sm:text-left flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
          <span>
            &copy; {new Date().getFullYear()}{" "}
            <span className="text-foreground font-medium">
              {portfolio.personalInfo.name}
            </span>{" "}
            &bull; {tagline}
          </span>
          <EditPencilButton
            target={{ type: "social-contact" }}
            label="Edit contact & footer"
          />
        </p>
        <div className="flex items-center gap-4">
          <a
            href="/about"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate("/about");
              }
            }}
            className="hover:text-primary transition-colors"
          >
            About
          </a>
          <a
            href="#projects"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate("#projects");
              }
            }}
            className="hover:text-primary transition-colors"
          >
            Projects
          </a>
          <a
            href={`mailto:${portfolio.contactInfo.email}`}
            className="text-primary hover:underline"
          >
            {portfolio.contactInfo.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
