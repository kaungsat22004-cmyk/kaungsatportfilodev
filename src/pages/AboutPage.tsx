import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowUp, ArrowRight, Plus } from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { useCms } from "@/src/context/CmsContext";
import EditPencilButton from "@/src/components/cms/EditPencilButton";
import { smoothScrollToId, smoothScrollToY } from "@/src/lib/smoothScroll";

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

const ABOUT_SECTIONS = [
  { id: "about-overview", label: "Overview" },
  { id: "about-focus", label: "Core Focus" },
  { id: "about-journey", label: "Education & Journey" },
  { id: "about-toolkit", label: "Technical Toolkit" },
];

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const { portfolio, isAdmin, requestEdit } = useCms();
  const [activeSubSection, setActiveSubSection] =
    useState<string>("about-overview");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = ABOUT_SECTIONS[0].id;
      for (const sec of ABOUT_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPos) {
          current = sec.id;
        }
      }
      setActiveSubSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSubNav = (id: string) => {
    setActiveSubSection(id);
    smoothScrollToId(id, { offset: 96, duration: 760 });
  };

  return (
    <main className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6 space-y-14">
      <motion.div
        id="about-overview"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("/")}
            className="-ml-2 text-gray-500 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          <nav
            aria-label="About page sections"
            className="flex flex-wrap items-center gap-4 text-sm"
          >
            {ABOUT_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSubNav(sec.id);
                }}
                className={`transition-colors whitespace-nowrap hover:text-primary ${
                  activeSubSection === sec.id
                    ? "text-primary font-medium"
                    : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {sec.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center gap-8 pt-2">
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden shrink-0 border shadow-sm">
            <img
              src={portfolio.personalInfo.avatar}
              width={160}
              height={160}
              alt={portfolio.personalInfo.name}
              className="h-full w-full object-cover object-center scale-[1.03]"
            />
            <EditPencilButton
              variant="overlay"
              target={{ type: "hero-avatar" }}
              label="Change profile photo"
              className="absolute bottom-2 right-2"
            />
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <h1 className="text-3xl md:text-5xl font-bold tracking-tighter">
                About {portfolio.personalInfo.name}
              </h1>
              <EditPencilButton
                target={{ type: "hero-profile" }}
                label="Edit profile & bio"
                className="mt-1"
              />
            </div>
            <p className="text-base md:text-lg font-medium text-primary">
              {portfolio.personalInfo.title}
            </p>
            <p className="text-gray-500 dark:text-gray-400 max-w-2xl leading-relaxed">
              {portfolio.personalInfo.bio}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button size="sm" onClick={() => handleSubNav("about-focus")}>
                Core Focus
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onNavigate("/#projects")}
              >
                View Projects
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.section
        id="about-focus"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6 scroll-mt-24"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-bold text-2xl md:text-3xl">
            What I Do &amp; Core Focus
          </h2>
          {isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => requestEdit({ type: "focus-item", id: "new" })}
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Focus Card
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
          {portfolio.aboutFocus.map((area) => (
            <Card
              key={area.id}
              className="flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <CardHeader className="flex-row items-start justify-between space-y-0 gap-2">
                <CardTitle className="text-lg">{area.title}</CardTitle>
                <EditPencilButton
                  target={{ type: "focus-item", id: area.id }}
                  label={`Edit ${area.title}`}
                />
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  {area.description}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {area.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </motion.section>

      <motion.section
        id="about-journey"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6 scroll-mt-24"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-bold text-2xl md:text-3xl">
            Education &amp; Journey
          </h2>
          {isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => requestEdit({ type: "education-item", id: "new" })}
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Education
            </Button>
          )}
        </div>
        <div className="relative pl-6 after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-gray-500/20 dark:after:bg-gray-400/20 grid gap-8">
          {portfolio.education.map((ed) => (
            <div key={ed.id} className="grid gap-1 relative">
              <div className="aspect-square w-3 bg-gray-900 rounded-full absolute left-0 translate-x-[-29.5px] z-10 top-2 dark:bg-gray-50" />
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xl font-medium">{ed.degree}</h4>
                <EditPencilButton
                  target={{ type: "education-item", id: ed.id }}
                  label={`Edit ${ed.institution}`}
                />
              </div>
              <h5 className="font-medium text-primary">{ed.institution}</h5>
              <div className="text-gray-500 dark:text-gray-400 text-sm">
                {ed.startDate} - {ed.endDate}
              </div>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                {ed.description}
              </p>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section
        id="about-toolkit"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6 scroll-mt-24"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-bold text-2xl md:text-3xl">Technical Toolkit</h2>
          {isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => requestEdit({ type: "skill-group", id: "new" })}
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Skill Group
            </Button>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
          {portfolio.skills.map((group) => (
            <Card key={group.id}>
              <CardHeader className="flex-row items-start justify-between space-y-0 gap-2">
                <CardTitle className="text-base">{group.title}</CardTitle>
                <EditPencilButton
                  target={{ type: "skill-group", id: group.id }}
                  label={`Edit ${group.title}`}
                />
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("/")}
            className="text-gray-500 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Return to Portfolio
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => smoothScrollToY(0, { duration: 720 })}
          >
            <ArrowUp className="h-3.5 w-3.5 mr-1.5" />
            Back to Top
          </Button>
        </div>
      </motion.section>
    </main>
  );
}
