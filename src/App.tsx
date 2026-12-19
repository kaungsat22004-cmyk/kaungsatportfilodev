/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  EnvelopeClosedIcon,
  GitHubLogoIcon,
  LinkedInLogoIcon,
  TwitterLogoIcon,
  GlobeIcon,
} from "@radix-ui/react-icons";
import {
  ArrowRight,
  ExternalLink,
  FileText,
  HardDrive,
  Link2,
  Plus,
} from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/src/components/ui/avatar";
import Navbar from "@/src/components/ui/navbar";
import Footer from "@/src/components/ui/footer";
import ProjectModal, { type ProjectItem } from "@/src/components/ProjectModal";
import ContactModal from "@/src/components/ContactModal";
import AboutPage from "@/src/pages/AboutPage";
import BlogPostPage from "@/src/pages/BlogPostPage";
import EditPencilButton from "@/src/components/cms/EditPencilButton";
import AdminLoginModal from "@/src/components/cms/AdminLoginModal";
import ContentEditorModal from "@/src/components/cms/ContentEditorModal";
import AdminFloatingBar from "@/src/components/cms/AdminFloatingBar";
import { useCms } from "@/src/context/CmsContext";
import { getGoogleDriveInfo, sanitizeHref } from "@/src/lib/urlSafety";
import { smoothScrollToId, smoothScrollToY } from "@/src/lib/smoothScroll";

const DEFAULT_CATEGORIES = [
  "Quantum/AI",
  "Biotech/Molecular",
  "Mechanical/CNC",
  "Web/Mobile/Security",
];

const HOME_SECTION_IDS = [
  "home",
  "about",
  "experience",
  "projects",
  "education",
  "testimonials",
  "blogs",
];

export default function App() {
  const { portfolio, blogs, isAdmin, requestEdit } = useCms();

  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return window.location.pathname || "/";
    }
    return "/";
  });
  const [activeSection, setActiveSection] = useState<string>("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [modalState, setModalState] = useState<{
    projectId: string | null;
    tab: "demo" | "code";
  }>({ projectId: null, tab: "demo" });
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  const projectCategories = useMemo(() => {
    const merged = new Set<string>(DEFAULT_CATEGORIES);
    for (const p of portfolio.projects) {
      if (p.category?.trim()) merged.add(p.category.trim());
    }
    return ["All", ...Array.from(merged)];
  }, [portfolio.projects]);

  useEffect(() => {
    if (!projectCategories.includes(selectedCategory)) {
      setSelectedCategory("All");
    }
  }, [projectCategories, selectedCategory]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || "/");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (currentPath !== "/") return;

    const handleScrollSpy = () => {
      const scrollPos = window.scrollY + 140;
      let matched = "home";
      for (const id of HOME_SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          matched = id;
        }
      }
      setActiveSection(matched);
    };

    handleScrollSpy();
    window.addEventListener("scroll", handleScrollSpy, { passive: true });
    return () => window.removeEventListener("scroll", handleScrollSpy);
  }, [currentPath]);

  const navigate = (target: string) => {
    if (target.startsWith("#") || target.startsWith("/#")) {
      const hashId = target.replace(/^\/?#/, "");
      if (currentPath !== "/") {
        window.history.pushState({}, "", "/");
        setCurrentPath("/");
        setActiveSection(hashId);
        setTimeout(() => {
          smoothScrollToId(hashId, { offset: 84, duration: 780 });
        }, 120);
      } else {
        setActiveSection(hashId);
        smoothScrollToId(hashId, { offset: 84, duration: 760 });
      }
      return;
    }

    if (target !== currentPath) {
      window.history.pushState({}, "", target);
      setCurrentPath(target);
      smoothScrollToY(0, { duration: 640 });
    } else {
      smoothScrollToY(0, { duration: 680 });
    }
  };

  const filteredProjects =
    selectedCategory === "All"
      ? portfolio.projects
      : portfolio.projects.filter((p) => p.category === selectedCategory);

  const activeModalProject: ProjectItem | null = modalState.projectId
    ? portfolio.projects.find((p) => p.id === modalState.projectId) ?? null
    : null;

  const activeBlogSlug = currentPath.startsWith("/blogs/")
    ? currentPath.replace("/blogs/", "")
    : null;
  const activeBlogPost = activeBlogSlug
    ? blogs.find((p) => p.slug === activeBlogSlug)
    : undefined;

  const pageKey =
    currentPath === "/about"
      ? "about"
      : activeBlogPost
        ? `blog-${activeBlogPost.slug}`
        : "home";

  const headings = portfolio.sectionHeadings ?? {};
  const customLinks = portfolio.personalInfo.customLinks ?? [];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        currentPath={currentPath}
        activeSection={activeSection}
        onNavigate={navigate}
      />
      <div className="h-20" />

      <div className="flex-1">
        <AnimatePresence mode="wait">
          {currentPath === "/about" ? (
            <motion.div
              key={pageKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <AboutPage onNavigate={navigate} />
            </motion.div>
          ) : activeBlogPost ? (
            <motion.div
              key={pageKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <BlogPostPage post={activeBlogPost} onNavigate={navigate} />
            </motion.div>
          ) : (
            <motion.main
              key={pageKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Banner Section */}
              <section
                id="home"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-col lg:flex-row items-center justify-center gap-12">
                  <div className="w-1/2 mx-auto lg:w-1/3">
                    <div className="relative mx-auto w-full max-w-[280px] aspect-square">
                      <div className="h-full w-full overflow-hidden rounded-full shadow-sm">
                        <img
                          src={portfolio.personalInfo.avatar}
                          width={280}
                          height={280}
                          alt={portfolio.personalInfo.name}
                          className="h-full w-full object-cover object-center scale-[1.03]"
                        />
                      </div>
                      <EditPencilButton
                        variant="overlay"
                        target={{ type: "hero-avatar" }}
                        label="Change profile photo"
                        className="absolute bottom-2 right-2"
                      />
                    </div>
                  </div>
                  <div className="w-full lg:w-2/3 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter">
                          {headings.heroGreeting ?? "Hey 👋, I'm"}{" "}
                          {portfolio.personalInfo.name}
                        </h1>
                        <EditPencilButton
                          target={{ type: "hero-profile" }}
                          label="Edit name, title & bio"
                          className="mt-1 shrink-0"
                        />
                      </div>
                      <p className="text-base md:text-lg font-medium text-primary">
                        {portfolio.personalInfo.title}
                      </p>
                    </div>
                    <div className="flex items-start gap-2">
                      <p className="max-w-2xl text-base lg:text-[17px] leading-relaxed text-gray-500 dark:text-gray-400">
                        {portfolio.personalInfo.bio}
                      </p>
                      <EditPencilButton
                        target={{ type: "hero-profile" }}
                        label="Edit bio text"
                        className="mt-1 shrink-0"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={sanitizeHref(portfolio.contactInfo.github)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="GitHub"
                      >
                        <Button variant="secondary" size="icon">
                          <GitHubLogoIcon className="h-4 w-4" />
                        </Button>
                      </a>
                      <a
                        href={sanitizeHref(portfolio.contactInfo.twitter)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Twitter"
                      >
                        <Button variant="secondary" size="icon">
                          <TwitterLogoIcon className="h-4 w-4" />
                        </Button>
                      </a>
                      <a
                        href={sanitizeHref(portfolio.contactInfo.linkedin)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="LinkedIn"
                      >
                        <Button variant="secondary" size="icon">
                          <LinkedInLogoIcon className="h-4 w-4" />
                        </Button>
                      </a>
                      <Button
                        variant="secondary"
                        size="icon"
                        aria-label="Contact via Email"
                        onClick={() => setContactOpen(true)}
                      >
                        <EnvelopeClosedIcon className="h-4 w-4" />
                      </Button>

                      {customLinks.map((lnk) => {
                        const drive = getGoogleDriveInfo(lnk.url);
                        return (
                          <a
                            key={lnk.id}
                            href={sanitizeHref(lnk.url)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 px-3 text-xs"
                            >
                              {lnk.kind === "drive" || drive.isGoogleDrive ? (
                                <HardDrive className="h-3.5 w-3.5 mr-1.5 text-primary" />
                              ) : lnk.kind === "file" ? (
                                <FileText className="h-3.5 w-3.5 mr-1.5 text-primary" />
                              ) : (
                                <Link2 className="h-3.5 w-3.5 mr-1.5 text-primary" />
                              )}
                              {lnk.label}
                            </Button>
                          </a>
                        );
                      })}

                      <EditPencilButton
                        target={{ type: "social-contact" }}
                        label="Edit social links, email, files & custom links"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* About & Core Focus Section */}
              <section
                id="about"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-3xl md:text-5xl">
                      {headings.about ?? "About & Core Focus"}
                    </h2>
                    <EditPencilButton
                      target={{
                        type: "section-heading",
                        key: "about",
                        defaultLabel: "About & Core Focus",
                      }}
                      label="Edit section title"
                    />
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {isAdmin && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          requestEdit({ type: "focus-item", id: "new" })
                        }
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Card
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate("/about")}
                      className="group text-primary"
                    >
                      Full About Page
                      <ArrowRight className="h-4 w-4 ml-1.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                  {portfolio.aboutFocus.map((item) => (
                    <Card
                      key={item.id}
                      className="flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <CardHeader className="flex-row items-start justify-between space-y-0 gap-2">
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <EditPencilButton
                          target={{ type: "focus-item", id: item.id }}
                          label={`Edit ${item.title}`}
                        />
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <CardDescription className="text-sm leading-relaxed">
                          {item.description}
                        </CardDescription>
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <Badge key={tag} variant="secondary">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="mt-12 space-y-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-2xl md:text-3xl tracking-tight">
                        {headings.skills ?? "Technical Skills"}
                      </h3>
                      <EditPencilButton
                        target={{
                          type: "section-heading",
                          key: "skills",
                          defaultLabel: "Technical Skills",
                        }}
                        label="Edit skills heading"
                      />
                    </div>
                    {isAdmin && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          requestEdit({ type: "skill-group", id: "new" })
                        }
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Skill Group
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                    {portfolio.skills.map((group) => (
                      <Card key={group.id}>
                        <CardHeader className="pb-3 flex-row items-start justify-between space-y-0 gap-2">
                          <CardTitle className="text-base">
                            {group.title}
                          </CardTitle>
                          <EditPencilButton
                            target={{ type: "skill-group", id: group.id }}
                            label={`Edit ${group.title}`}
                          />
                        </CardHeader>
                        <CardContent className="flex flex-wrap gap-1.5">
                          {group.items.map((skill) => (
                            <Badge key={skill} variant="secondary">
                              {skill}
                            </Badge>
                          ))}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </section>

              {/* Experience Section */}
              <section
                id="experience"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-3xl md:text-5xl">
                      {headings.experience ?? "Experience & Applied Work"}
                    </h2>
                    <EditPencilButton
                      target={{
                        type: "section-heading",
                        key: "experience",
                        defaultLabel: "Experience & Applied Work",
                      }}
                      label="Edit section title"
                    />
                  </div>
                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        requestEdit({ type: "experience-item", id: "new" })
                      }
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Experience
                    </Button>
                  )}
                </div>

                <div className="relative pl-6 after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-gray-500/20 dark:after:bg-gray-400/20 grid gap-10">
                  {portfolio.workExperience.map((exp) => (
                    <div key={exp.id} className="grid gap-1.5 relative">
                      <div className="aspect-square w-3 bg-gray-900 rounded-full absolute left-0 translate-x-[-29.5px] z-10 top-2 dark:bg-gray-50" />

                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xl font-medium">{exp.role}</h4>
                        <EditPencilButton
                          target={{ type: "experience-item", id: exp.id }}
                          label={`Edit ${exp.role}`}
                        />
                      </div>
                      <div className="text-sm font-medium text-primary">
                        {exp.category}
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base leading-relaxed mt-1">
                        {exp.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {exp.technologies.map((tech) => (
                          <Badge key={tech} variant="secondary">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                      {exp.attachments && exp.attachments.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {exp.attachments.map((att) => {
                            const drive = getGoogleDriveInfo(att.url);
                            return (
                              <a
                                key={att.id}
                                href={sanitizeHref(att.url)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs hover:bg-secondary transition-colors"
                              >
                                {att.kind === "drive" || drive.isGoogleDrive ? (
                                  <HardDrive className="h-3 w-3 text-primary" />
                                ) : att.kind === "file" ? (
                                  <FileText className="h-3 w-3 text-primary" />
                                ) : (
                                  <Link2 className="h-3 w-3 text-primary" />
                                )}
                                <span>{att.label}</span>
                                <ExternalLink className="h-2.5 w-2.5 text-muted-foreground" />
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Projects Section */}
              <section
                id="projects"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-3xl md:text-5xl">
                      {headings.projects ?? "My Projects"}
                    </h2>
                    <EditPencilButton
                      target={{
                        type: "section-heading",
                        key: "projects",
                        defaultLabel: "My Projects",
                      }}
                      label="Edit projects heading"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {projectCategories.map((category) => (
                      <Button
                        key={category}
                        size="sm"
                        variant={
                          selectedCategory === category ? "default" : "outline"
                        }
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </Button>
                    ))}
                    {isAdmin && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          requestEdit({ type: "project-item", id: "new" })
                        }
                      >
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Project
                      </Button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:gap-6">
                  {filteredProjects.map((project) => {
                    const attachments = project.attachments ?? [];
                    return (
                      <Card
                        key={project.id}
                        className="flex flex-col lg:flex-row transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <div className="relative w-full lg:w-1/3 p-2 flex items-center">
                          <img
                            src={project.cover}
                            alt={project.title}
                            height={200}
                            width={300}
                            className="w-full h-48 lg:h-full rounded-md object-cover"
                          />
                          <EditPencilButton
                            variant="overlay"
                            target={{
                              type: "project-item",
                              id: project.id,
                              initialSection: "media",
                            }}
                            label="Edit project cover image"
                            className="absolute top-4 right-4"
                          />
                        </div>

                        <div className="w-full lg:w-2/3">
                          <CardHeader>
                            <div className="flex items-start justify-between gap-2">
                              <CardTitle>{project.title}</CardTitle>
                              <EditPencilButton
                                target={{
                                  type: "project-item",
                                  id: project.id,
                                  initialSection: "general",
                                }}
                                label={`Edit ${project.title}`}
                              />
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {project.technologies.map((tech) => (
                                <Badge key={tech} variant="secondary">
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <CardDescription>
                              {project.description}
                            </CardDescription>

                            {attachments.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {attachments.map((att) => {
                                  const drive = getGoogleDriveInfo(att.url);
                                  return (
                                    <a
                                      key={att.id}
                                      href={sanitizeHref(att.url)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 rounded-md border bg-secondary/40 px-2.5 py-1 text-xs hover:bg-secondary transition-colors"
                                    >
                                      {att.kind === "drive" ||
                                      drive.isGoogleDrive ? (
                                        <HardDrive className="h-3 w-3 text-primary" />
                                      ) : att.kind === "file" ? (
                                        <FileText className="h-3 w-3 text-primary" />
                                      ) : (
                                        <Link2 className="h-3 w-3 text-primary" />
                                      )}
                                      <span>{att.label}</span>
                                      <ExternalLink className="h-2.5 w-2.5 text-muted-foreground" />
                                    </a>
                                  );
                                })}
                              </div>
                            )}
                          </CardContent>
                          <CardFooter>
                            <div className="flex flex-wrap items-center gap-3">
                              <Button
                                size="sm"
                                onClick={() =>
                                  setModalState({
                                    projectId: project.id,
                                    tab: "demo",
                                  })
                                }
                              >
                                <GlobeIcon className="h-3 w-3 mr-2" />
                                Live Demo
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setModalState({
                                    projectId: project.id,
                                    tab: "code",
                                  })
                                }
                              >
                                <GitHubLogoIcon className="h-3 w-3 mr-2" />
                                Open Repository
                              </Button>
                              <EditPencilButton
                                target={{
                                  type: "project-item",
                                  id: project.id,
                                  initialSection: "links",
                                }}
                                label="Edit links, files & Google Drive"
                              />
                            </div>
                          </CardFooter>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </section>

              {/* Education Section */}
              <section
                id="education"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-3xl md:text-5xl">
                      {headings.education ?? "Education"}
                    </h2>
                    <EditPencilButton
                      target={{
                        type: "section-heading",
                        key: "education",
                        defaultLabel: "Education",
                      }}
                      label="Edit education heading"
                    />
                  </div>
                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        requestEdit({ type: "education-item", id: "new" })
                      }
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Education
                    </Button>
                  )}
                </div>
                <div className="relative pl-6 after:absolute after:inset-y-0 after:left-0 after:w-px after:bg-gray-500/20 dark:after:bg-gray-400/20 grid gap-10">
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
                      <h5 className="font-medium text-primary">
                        {ed.institution}
                      </h5>
                      <div className="text-gray-500 dark:text-gray-400">
                        {ed.startDate} - {ed.endDate}
                      </div>
                      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {ed.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Testimonials Section */}
              <section
                id="testimonials"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-3xl md:text-5xl">
                      {headings.testimonials ?? "Testimonials"}
                    </h2>
                    <EditPencilButton
                      target={{
                        type: "section-heading",
                        key: "testimonials",
                        defaultLabel: "Testimonials",
                      }}
                      label="Edit testimonials heading"
                    />
                  </div>
                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        requestEdit({ type: "testimonial-item", id: "new" })
                      }
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      Add Testimonial
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {portfolio.testimonials.map((t) => (
                    <Card className="p-6 text-left relative" key={t.id}>
                      <div className="flex items-start justify-between gap-2">
                        <blockquote className="font-medium leading-relaxed">
                          &ldquo;{t.feedback}&rdquo;
                        </blockquote>
                        <EditPencilButton
                          target={{ type: "testimonial-item", id: t.id }}
                          label={`Edit testimonial from ${t.name}`}
                          className="shrink-0"
                        />
                      </div>
                      <div className="mt-4 flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={t.avatar} alt={t.name} />
                          <AvatarFallback>
                            {t.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">{t.name}</div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {t.title} @ {t.company}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>

              {/* Blogs Section */}
              <section
                id="blogs"
                className="container max-w-5xl mx-auto py-12 md:py-16 lg:py-20 px-4 md:px-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-3xl md:text-5xl">
                      {headings.blogs ?? "Blogs"}
                    </h2>
                    <EditPencilButton
                      target={{
                        type: "section-heading",
                        key: "blogs",
                        defaultLabel: "Blogs",
                      }}
                      label="Edit blogs heading"
                    />
                  </div>
                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        requestEdit({ type: "blog-post", slug: "new" })
                      }
                    >
                      <Plus className="h-3.5 w-3.5 mr-1" />
                      New Blog Post
                    </Button>
                  )}
                </div>

                <div className="flex flex-col space-y-8">
                  {blogs.map((post) => (
                    <div
                      key={post.slug}
                      className="group relative rounded-lg p-4 -mx-4 transition-colors hover:bg-secondary/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <a
                          href={`/blogs/${post.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/blogs/${post.slug}`);
                          }}
                          className="block flex-1"
                        >
                          <h3 className="text-xl md:text-3xl font-semibold group-hover:text-primary transition-colors">
                            {post.title}
                          </h3>
                          <p className="md:text-lg font-light text-gray-600 dark:text-gray-400 mt-1">
                            {post.description}
                          </p>
                          <p className="text-sm font-medium text-gray-500 mt-2">
                            Published at: {post.publishDate} &bull;{" "}
                            {post.readTime}
                          </p>
                        </a>
                        <EditPencilButton
                          target={{ type: "blog-post", slug: post.slug }}
                          label={`Edit ${post.title}`}
                          className="mt-1 shrink-0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </motion.main>
          )}
        </AnimatePresence>
      </div>

      <Footer onNavigate={navigate} />

      <ProjectModal
        key={`${activeModalProject?.id ?? "none"}-${modalState.tab}`}
        project={activeModalProject}
        initialTab={modalState.tab}
        onClose={() => setModalState({ projectId: null, tab: "demo" })}
      />

      <ContactModal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
      />

      <AdminLoginModal />
      <ContentEditorModal />
      <AdminFloatingBar />
    </div>
  );
}
