import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useCms } from "@/src/context/CmsContext";
import AttachmentsEditor from "@/src/components/cms/AttachmentsEditor";
import ImageFieldInput from "@/src/components/cms/ImageFieldInput";
import { isValidUserUrl } from "@/src/lib/urlSafety";
import type {
  AboutFocusItem,
  AttachmentItem,
  BlogPost,
  BlogSection,
  EducationItem,
  PortfolioData,
  ProjectItem,
  SkillGroup,
  TestimonialItem,
  WorkExperienceItem,
} from "@/src/types/cms";

function splitCommaList(val: string): string[] {
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function slugifyTitle(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `post-${Date.now()}`
  );
}

export default function ContentEditorModal() {
  const {
    portfolio,
    blogs,
    activeEditTarget,
    closeEditor,
    saveContent,
    isSaving,
    saveError,
  } = useCms();

  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Hero / Profile state
  const [heroGreeting, setHeroGreeting] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [avatar, setAvatar] = useState("");
  const [bio, setBio] = useState("");

  // Social / Contact state
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [github, setGithub] = useState("");
  const [twitter, setTwitter] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [website, setWebsite] = useState("");
  const [footerTagline, setFooterTagline] = useState("");
  const [customLinks, setCustomLinks] = useState<AttachmentItem[]>([]);

  // Section heading
  const [headingText, setHeadingText] = useState("");

  // Focus item
  const [focusTitle, setFocusTitle] = useState("");
  const [focusDesc, setFocusDesc] = useState("");
  const [focusTagsText, setFocusTagsText] = useState("");

  // Skill group
  const [skillTitle, setSkillTitle] = useState("");
  const [skillItemsText, setSkillItemsText] = useState("");

  // Experience item
  const [expRole, setExpRole] = useState("");
  const [expCategory, setExpCategory] = useState("");
  const [expPeriod, setExpPeriod] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expTechText, setExpTechText] = useState("");
  const [expAttachments, setExpAttachments] = useState<AttachmentItem[]>([]);

  // Project item
  const [projTab, setProjTab] = useState<
    "general" | "media" | "links" | "code"
  >("general");
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState("Quantum/AI");
  const [projDesc, setProjDesc] = useState("");
  const [projLongDesc, setProjLongDesc] = useState("");
  const [projTechText, setProjTechText] = useState("");
  const [projCover, setProjCover] = useState("");
  const [projLiveUrl, setProjLiveUrl] = useState("");
  const [projRepoUrl, setProjRepoUrl] = useState("");
  const [projMetrics, setProjMetrics] = useState<
    Array<{ label: string; value: string }>
  >([]);
  const [projArchText, setProjArchText] = useState("");
  const [projCode, setProjCode] = useState("");
  const [projAttachments, setProjAttachments] = useState<AttachmentItem[]>([]);

  // Education item
  const [edDegree, setEdDegree] = useState("");
  const [edInstitution, setEdInstitution] = useState("");
  const [edStart, setEdStart] = useState("");
  const [edEnd, setEdEnd] = useState("");
  const [edDesc, setEdDesc] = useState("");

  // Testimonial item
  const [testName, setTestName] = useState("");
  const [testTitle, setTestTitle] = useState("");
  const [testCompany, setTestCompany] = useState("");
  const [testAvatar, setTestAvatar] = useState("");
  const [testFeedback, setTestFeedback] = useState("");

  // Blog post item
  const [blogTitle, setBlogTitle] = useState("");
  const [blogSlug, setBlogSlug] = useState("");
  const [blogDesc, setBlogDesc] = useState("");
  const [blogDate, setBlogDate] = useState("");
  const [blogReadTime, setBlogReadTime] = useState("");
  const [blogTagsText, setBlogTagsText] = useState("");
  const [blogSections, setBlogSections] = useState<BlogSection[]>([]);
  const [blogAttachments, setBlogAttachments] = useState<AttachmentItem[]>([]);

  useEffect(() => {
    setLocalError(null);
    setConfirmDelete(false);
    if (!activeEditTarget) return;

    if (
      activeEditTarget.type === "hero-profile" ||
      activeEditTarget.type === "hero-avatar"
    ) {
      setHeroGreeting(portfolio.sectionHeadings?.heroGreeting ?? "Hey 👋, I'm");
      setName(portfolio.personalInfo.name);
      setTitle(portfolio.personalInfo.title);
      setLocation(portfolio.personalInfo.location);
      setAvatar(portfolio.personalInfo.avatar);
      setBio(portfolio.personalInfo.bio);
    } else if (activeEditTarget.type === "social-contact") {
      setEmail(portfolio.contactInfo.email);
      setPhone(portfolio.contactInfo.phone);
      setGithub(portfolio.contactInfo.github);
      setTwitter(portfolio.contactInfo.twitter);
      setLinkedin(portfolio.contactInfo.linkedin);
      setWebsite(portfolio.contactInfo.website);
      setFooterTagline(
        portfolio.sectionHeadings?.footerTagline ??
          "Mechanical Engineering, AI/ML & Full-Stack Portfolio"
      );
      setCustomLinks(portfolio.personalInfo.customLinks ?? []);
    } else if (activeEditTarget.type === "section-heading") {
      setHeadingText(
        portfolio.sectionHeadings?.[activeEditTarget.key] ??
          activeEditTarget.defaultLabel
      );
    } else if (activeEditTarget.type === "focus-item") {
      const item =
        activeEditTarget.id === "new"
          ? null
          : portfolio.aboutFocus.find((f) => f.id === activeEditTarget.id);
      setFocusTitle(item?.title ?? "");
      setFocusDesc(item?.description ?? "");
      setFocusTagsText(item?.tags.join(", ") ?? "");
    } else if (activeEditTarget.type === "skill-group") {
      const group =
        activeEditTarget.id === "new"
          ? null
          : portfolio.skills.find((s) => s.id === activeEditTarget.id);
      setSkillTitle(group?.title ?? "");
      setSkillItemsText(group?.items.join(", ") ?? "");
    } else if (activeEditTarget.type === "experience-item") {
      const exp =
        activeEditTarget.id === "new"
          ? null
          : portfolio.workExperience.find((e) => e.id === activeEditTarget.id);
      setExpRole(exp?.role ?? "");
      setExpCategory(exp?.category ?? "");
      setExpPeriod(exp?.period ?? "");
      setExpDesc(exp?.description ?? "");
      setExpTechText(exp?.technologies.join(", ") ?? "");
      setExpAttachments(exp?.attachments ?? []);
    } else if (activeEditTarget.type === "project-item") {
      const proj =
        activeEditTarget.id === "new"
          ? null
          : portfolio.projects.find((p) => p.id === activeEditTarget.id);
      setProjTab(activeEditTarget.initialSection ?? "general");
      setProjTitle(proj?.title ?? "");
      setProjCategory(proj?.category ?? "Quantum/AI");
      setProjDesc(proj?.description ?? "");
      setProjLongDesc(proj?.longDescription ?? "");
      setProjTechText(proj?.technologies.join(", ") ?? "");
      setProjCover(proj?.cover ?? "/assets/aistudio/project_1_815144ac.jpeg");
      setProjLiveUrl(proj?.live_url ?? "");
      setProjRepoUrl(proj?.code_repo_url ?? "");
      setProjMetrics(proj?.metrics ?? []);
      setProjArchText(proj?.architecture.join("\n") ?? "");
      setProjCode(proj?.codeSnippet ?? "");
      setProjAttachments(proj?.attachments ?? []);
    } else if (activeEditTarget.type === "education-item") {
      const ed =
        activeEditTarget.id === "new"
          ? null
          : portfolio.education.find((e) => e.id === activeEditTarget.id);
      setEdDegree(ed?.degree ?? "");
      setEdInstitution(ed?.institution ?? "");
      setEdStart(ed?.startDate ?? "");
      setEdEnd(ed?.endDate ?? "");
      setEdDesc(ed?.description ?? "");
    } else if (activeEditTarget.type === "testimonial-item") {
      const t =
        activeEditTarget.id === "new"
          ? null
          : portfolio.testimonials.find((x) => x.id === activeEditTarget.id);
      setTestName(t?.name ?? "");
      setTestTitle(t?.title ?? "");
      setTestCompany(t?.company ?? "");
      setTestAvatar(
        t?.avatar ?? "/assets/aistudio/testimonial_1_avatar_f09841b2.jpg"
      );
      setTestFeedback(t?.feedback ?? "");
    } else if (activeEditTarget.type === "blog-post") {
      const post =
        activeEditTarget.slug === "new"
          ? null
          : blogs.find((b) => b.slug === activeEditTarget.slug);
      setBlogTitle(post?.title ?? "");
      setBlogSlug(post?.slug ?? "");
      setBlogDesc(post?.description ?? "");
      setBlogDate(
        post?.publishDate ??
          new Date().toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })
      );
      setBlogReadTime(post?.readTime ?? "4 min read");
      setBlogTagsText(post?.tags.join(", ") ?? "");
      setBlogSections(post?.sections ?? [{ type: "p", text: "" }]);
      setBlogAttachments(post?.attachments ?? []);
    }
  }, [activeEditTarget, portfolio, blogs]);

  if (!activeEditTarget) return null;

  const isNewItem =
    ("id" in activeEditTarget && activeEditTarget.id === "new") ||
    ("slug" in activeEditTarget && activeEditTarget.slug === "new");

  const getModalTitle = (): string => {
    switch (activeEditTarget.type) {
      case "hero-profile":
        return "Edit Profile & Bio";
      case "hero-avatar":
        return "Change Profile Photo";
      case "social-contact":
        return "Edit Social Links, Contact & Footer";
      case "section-heading":
        return "Edit Section Heading";
      case "focus-item":
        return isNewItem ? "Add Focus Area" : "Edit Focus Area";
      case "skill-group":
        return isNewItem ? "Add Skill Group" : "Edit Skill Group";
      case "experience-item":
        return isNewItem ? "Add Experience" : "Edit Experience";
      case "project-item":
        return isNewItem
          ? "Add Project (Text, Media, Files & Google Drive)"
          : "Edit Project";
      case "education-item":
        return isNewItem ? "Add Education" : "Edit Education";
      case "testimonial-item":
        return isNewItem ? "Add Testimonial" : "Edit Testimonial";
      case "blog-post":
        return isNewItem ? "Create Blog Post" : "Edit Blog Post";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    let nextPortfolio: PortfolioData = structuredClone(portfolio);
    let nextBlogs: BlogPost[] = structuredClone(blogs);

    if (
      activeEditTarget.type === "hero-profile" ||
      activeEditTarget.type === "hero-avatar"
    ) {
      if (!name.trim()) {
        setLocalError("Name is required.");
        return;
      }
      if (!isValidUserUrl(avatar)) {
        setLocalError("Avatar image URL is invalid.");
        return;
      }
      nextPortfolio.personalInfo = {
        ...nextPortfolio.personalInfo,
        name: name.trim(),
        title: title.trim(),
        location: location.trim(),
        avatar: avatar.trim(),
        bio: bio.trim(),
      };
      nextPortfolio.sectionHeadings = {
        ...nextPortfolio.sectionHeadings,
        heroGreeting: heroGreeting.trim() || "Hey 👋, I'm",
      };
    } else if (activeEditTarget.type === "social-contact") {
      for (const u of [github, twitter, linkedin, website]) {
        if (!isValidUserUrl(u)) {
          setLocalError("One or more social/website URLs are invalid.");
          return;
        }
      }
      nextPortfolio.contactInfo = {
        email: email.trim(),
        phone: phone.trim(),
        github: github.trim(),
        twitter: twitter.trim(),
        linkedin: linkedin.trim(),
        website: website.trim() || "/",
      };
      nextPortfolio.personalInfo = {
        ...nextPortfolio.personalInfo,
        customLinks,
      };
      nextPortfolio.sectionHeadings = {
        ...nextPortfolio.sectionHeadings,
        footerTagline: footerTagline.trim(),
      };
    } else if (activeEditTarget.type === "section-heading") {
      nextPortfolio.sectionHeadings = {
        ...nextPortfolio.sectionHeadings,
        [activeEditTarget.key]:
          headingText.trim() || activeEditTarget.defaultLabel,
      };
    } else if (activeEditTarget.type === "focus-item") {
      if (!focusTitle.trim()) {
        setLocalError("Focus card title is required.");
        return;
      }
      const nextItem: AboutFocusItem = {
        id: isNewItem ? `focus-${Date.now()}` : activeEditTarget.id,
        title: focusTitle.trim(),
        description: focusDesc.trim(),
        tags: splitCommaList(focusTagsText),
      };
      if (isNewItem) {
        nextPortfolio.aboutFocus.push(nextItem);
      } else {
        nextPortfolio.aboutFocus = nextPortfolio.aboutFocus.map((item) =>
          item.id === activeEditTarget.id ? nextItem : item
        );
      }
    } else if (activeEditTarget.type === "skill-group") {
      if (!skillTitle.trim()) {
        setLocalError("Skill group title is required.");
        return;
      }
      const nextGroup: SkillGroup = {
        id: isNewItem ? `skill-${Date.now()}` : activeEditTarget.id,
        title: skillTitle.trim(),
        items: splitCommaList(skillItemsText),
      };
      if (isNewItem) {
        nextPortfolio.skills.push(nextGroup);
      } else {
        nextPortfolio.skills = nextPortfolio.skills.map((g) =>
          g.id === activeEditTarget.id ? nextGroup : g
        );
      }
    } else if (activeEditTarget.type === "experience-item") {
      if (!expRole.trim()) {
        setLocalError("Role title is required.");
        return;
      }
      const nextExp: WorkExperienceItem = {
        id: isNewItem ? `exp-${Date.now()}` : activeEditTarget.id,
        role: expRole.trim(),
        category: expCategory.trim(),
        period: expPeriod.trim(),
        description: expDesc.trim(),
        technologies: splitCommaList(expTechText),
        attachments: expAttachments,
      };
      if (isNewItem) {
        nextPortfolio.workExperience.unshift(nextExp);
      } else {
        nextPortfolio.workExperience = nextPortfolio.workExperience.map((x) =>
          x.id === activeEditTarget.id ? nextExp : x
        );
      }
    } else if (activeEditTarget.type === "project-item") {
      if (!projTitle.trim()) {
        setLocalError("Project title is required.");
        return;
      }
      if (
        !isValidUserUrl(projCover) ||
        !isValidUserUrl(projLiveUrl) ||
        !isValidUserUrl(projRepoUrl)
      ) {
        setLocalError("One or more project URLs are invalid.");
        return;
      }
      const nextProject: ProjectItem = {
        id: isNewItem ? `${Date.now()}` : activeEditTarget.id,
        title: projTitle.trim(),
        category: projCategory.trim() || "General",
        description: projDesc.trim(),
        longDescription: projLongDesc.trim() || projDesc.trim(),
        technologies: splitCommaList(projTechText),
        metrics: projMetrics.filter((m) => m.label.trim() || m.value.trim()),
        architecture: projArchText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        codeSnippet: projCode,
        live_url: projLiveUrl.trim() || "#",
        code_repo_url: projRepoUrl.trim() || "#",
        cover: projCover.trim() || "/assets/aistudio/project_1_815144ac.jpeg",
        attachments: projAttachments,
      };
      if (isNewItem) {
        nextPortfolio.projects.unshift(nextProject);
      } else {
        nextPortfolio.projects = nextPortfolio.projects.map((p) =>
          p.id === activeEditTarget.id ? nextProject : p
        );
      }
    } else if (activeEditTarget.type === "education-item") {
      if (!edDegree.trim() || !edInstitution.trim()) {
        setLocalError("Degree and institution are required.");
        return;
      }
      const nextEd: EducationItem = {
        id: isNewItem ? `ed-${Date.now()}` : activeEditTarget.id,
        degree: edDegree.trim(),
        institution: edInstitution.trim(),
        startDate: edStart.trim(),
        endDate: edEnd.trim(),
        description: edDesc.trim(),
      };
      if (isNewItem) {
        nextPortfolio.education.unshift(nextEd);
      } else {
        nextPortfolio.education = nextPortfolio.education.map((x) =>
          x.id === activeEditTarget.id ? nextEd : x
        );
      }
    } else if (activeEditTarget.type === "testimonial-item") {
      if (!testName.trim() || !testFeedback.trim()) {
        setLocalError("Name and feedback are required.");
        return;
      }
      if (!isValidUserUrl(testAvatar)) {
        setLocalError("Avatar image URL is invalid.");
        return;
      }
      const nextTest: TestimonialItem = {
        id: isNewItem ? `test-${Date.now()}` : activeEditTarget.id,
        name: testName.trim(),
        title: testTitle.trim(),
        company: testCompany.trim(),
        avatar: testAvatar.trim(),
        feedback: testFeedback.trim(),
      };
      if (isNewItem) {
        nextPortfolio.testimonials.push(nextTest);
      } else {
        nextPortfolio.testimonials = nextPortfolio.testimonials.map((x) =>
          x.id === activeEditTarget.id ? nextTest : x
        );
      }
    } else if (activeEditTarget.type === "blog-post") {
      if (!blogTitle.trim()) {
        setLocalError("Blog post title is required.");
        return;
      }
      const resolvedSlug = (blogSlug.trim() || slugifyTitle(blogTitle)).replace(
        /[^a-zA-Z0-9-_]/g,
        "-"
      );
      const nextPost: BlogPost = {
        slug: resolvedSlug,
        title: blogTitle.trim(),
        description: blogDesc.trim(),
        publishDate: blogDate.trim(),
        readTime: blogReadTime.trim(),
        tags: splitCommaList(blogTagsText),
        sections: blogSections,
        attachments: blogAttachments,
      };
      if (isNewItem) {
        nextBlogs.unshift(nextPost);
      } else {
        nextBlogs = nextBlogs.map((b) =>
          b.slug === activeEditTarget.slug ? nextPost : b
        );
      }
    }

    const ok = await saveContent(nextPortfolio, nextBlogs);
    if (ok) {
      closeEditor();
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    let nextPortfolio: PortfolioData = structuredClone(portfolio);
    let nextBlogs: BlogPost[] = structuredClone(blogs);

    if (activeEditTarget.type === "focus-item") {
      nextPortfolio.aboutFocus = nextPortfolio.aboutFocus.filter(
        (x) => x.id !== activeEditTarget.id
      );
    } else if (activeEditTarget.type === "skill-group") {
      nextPortfolio.skills = nextPortfolio.skills.filter(
        (x) => x.id !== activeEditTarget.id
      );
    } else if (activeEditTarget.type === "experience-item") {
      nextPortfolio.workExperience = nextPortfolio.workExperience.filter(
        (x) => x.id !== activeEditTarget.id
      );
    } else if (activeEditTarget.type === "project-item") {
      nextPortfolio.projects = nextPortfolio.projects.filter(
        (x) => x.id !== activeEditTarget.id
      );
    } else if (activeEditTarget.type === "education-item") {
      nextPortfolio.education = nextPortfolio.education.filter(
        (x) => x.id !== activeEditTarget.id
      );
    } else if (activeEditTarget.type === "testimonial-item") {
      nextPortfolio.testimonials = nextPortfolio.testimonials.filter(
        (x) => x.id !== activeEditTarget.id
      );
    } else if (activeEditTarget.type === "blog-post") {
      nextBlogs = nextBlogs.filter((b) => b.slug !== activeEditTarget.slug);
    }

    const ok = await saveContent(nextPortfolio, nextBlogs);
    if (ok) {
      closeEditor();
    }
  };

  const canDelete =
    !isNewItem &&
    (activeEditTarget.type === "focus-item" ||
      activeEditTarget.type === "skill-group" ||
      activeEditTarget.type === "experience-item" ||
      activeEditTarget.type === "project-item" ||
      activeEditTarget.type === "education-item" ||
      activeEditTarget.type === "testimonial-item" ||
      activeEditTarget.type === "blog-post");

  const addBlogSection = (type: BlogSection["type"]) => {
    if (type === "ul") {
      setBlogSections((prev) => [...prev, { type: "ul", items: [""] }]);
    } else if (type === "code") {
      setBlogSections((prev) => [
        ...prev,
        { type: "code", language: "python", code: "" },
      ]);
    } else if (type === "image") {
      setBlogSections((prev) => [
        ...prev,
        { type: "image", url: "", caption: "" },
      ]);
    } else {
      setBlogSections((prev) => [...prev, { type, text: "" }]);
    }
  };

  const moveBlogSection = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= blogSections.length) return;
    const copy = [...blogSections];
    const [removed] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, removed);
    setBlogSections(copy);
  };

  return (
    <Dialog.Root
      open={Boolean(activeEditTarget)}
      onOpenChange={(open) => {
        if (!open) closeEditor();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[70] w-[95vw] max-w-3xl max-h-[90vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-card text-card-foreground p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b pb-4">
            <div>
              <Dialog.Title className="text-lg md:text-xl font-bold tracking-tight">
                {getModalTitle()}
              </Dialog.Title>
              <Dialog.Description className="text-xs text-muted-foreground mt-0.5">
                Changes save directly to your live portfolio and persist across
                reloads.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close editor"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            {(activeEditTarget.type === "hero-profile" ||
              activeEditTarget.type === "hero-avatar") && (
              <div className="space-y-4">
                <ImageFieldInput
                  label="Profile Avatar Photo"
                  value={avatar}
                  onChange={setAvatar}
                  circlePreview
                />
                {activeEditTarget.type === "hero-profile" && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">
                          Greeting Prefix
                        </label>
                        <input
                          type="text"
                          value={heroGreeting}
                          onChange={(e) => setHeroGreeting(e.target.value)}
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">Full Name</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">
                          Headline / Role Title
                        </label>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">Location</label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">
                        Biography / About Summary
                      </label>
                      <textarea
                        rows={6}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {activeEditTarget.type === "social-contact" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">GitHub URL</label>
                    <input
                      type="url"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">LinkedIn URL</label>
                    <input
                      type="url"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">
                      Twitter / X URL
                    </label>
                    <input
                      type="url"
                      value={twitter}
                      onChange={(e) => setTwitter(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Website URL</label>
                    <input
                      type="text"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Footer Tagline</label>
                  <input
                    type="text"
                    value={footerTagline}
                    onChange={(e) => setFooterTagline(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <AttachmentsEditor
                  title="Custom Profile Links / Resume / Google Drive"
                  attachments={customLinks}
                  onChange={setCustomLinks}
                />
              </div>
            )}

            {activeEditTarget.type === "section-heading" && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Section Title</label>
                <input
                  type="text"
                  value={headingText}
                  onChange={(e) => setHeadingText(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            )}

            {activeEditTarget.type === "focus-item" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Card Title</label>
                  <input
                    type="text"
                    required
                    value={focusTitle}
                    onChange={(e) => setFocusTitle(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Description</label>
                  <textarea
                    rows={4}
                    value={focusDesc}
                    onChange={(e) => setFocusDesc(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={focusTagsText}
                    onChange={(e) => setFocusTagsText(e.target.value)}
                    placeholder="PennyLane, Qiskit, PyTorch"
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {activeEditTarget.type === "skill-group" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    Skill Category Title
                  </label>
                  <input
                    type="text"
                    required
                    value={skillTitle}
                    onChange={(e) => setSkillTitle(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    Skills (comma separated)
                  </label>
                  <textarea
                    rows={4}
                    value={skillItemsText}
                    onChange={(e) => setSkillItemsText(e.target.value)}
                    placeholder="Python, PyTorch, AutoCAD, LinuxCNC"
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {activeEditTarget.type === "experience-item" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Role / Title</label>
                  <input
                    type="text"
                    required
                    value={expRole}
                    onChange={(e) => setExpRole(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Category</label>
                    <input
                      type="text"
                      value={expCategory}
                      onChange={(e) => setExpCategory(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">
                      Period / Label
                    </label>
                    <input
                      type="text"
                      value={expPeriod}
                      onChange={(e) => setExpPeriod(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Description</label>
                  <textarea
                    rows={4}
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    Technologies (comma separated)
                  </label>
                  <input
                    type="text"
                    value={expTechText}
                    onChange={(e) => setExpTechText(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <AttachmentsEditor
                  attachments={expAttachments}
                  onChange={setExpAttachments}
                />
              </div>
            )}

            {activeEditTarget.type === "project-item" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 border-b pb-3">
                  {(
                    [
                      { id: "general", label: "Details & Text" },
                      { id: "media", label: "Cover Image" },
                      { id: "links", label: "Links, Files & Google Drive" },
                      { id: "code", label: "Metrics, Architecture & Code" },
                    ] as const
                  ).map((t) => (
                    <Button
                      key={t.id}
                      type="button"
                      size="sm"
                      variant={projTab === t.id ? "default" : "outline"}
                      onClick={() => setProjTab(t.id)}
                    >
                      {t.label}
                    </Button>
                  ))}
                </div>

                {projTab === "general" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">
                          Project Title
                        </label>
                        <input
                          type="text"
                          required
                          value={projTitle}
                          onChange={(e) => setProjTitle(e.target.value)}
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">Category</label>
                        <input
                          type="text"
                          list="project-category-suggestions"
                          value={projCategory}
                          onChange={(e) => setProjCategory(e.target.value)}
                          placeholder="Quantum/AI, Mechanical/CNC, etc."
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <datalist id="project-category-suggestions">
                          <option value="Quantum/AI" />
                          <option value="Biotech/Molecular" />
                          <option value="Mechanical/CNC" />
                          <option value="Web/Mobile/Security" />
                        </datalist>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">
                        Card Summary Description
                      </label>
                      <textarea
                        rows={3}
                        value={projDesc}
                        onChange={(e) => setProjDesc(e.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">
                        Detailed Modal Description
                      </label>
                      <textarea
                        rows={4}
                        value={projLongDesc}
                        onChange={(e) => setProjLongDesc(e.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">
                        Technologies (comma separated)
                      </label>
                      <input
                        type="text"
                        value={projTechText}
                        onChange={(e) => setProjTechText(e.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}

                {projTab === "media" && (
                  <div className="space-y-4">
                    <ImageFieldInput
                      label="Project Cover Image"
                      value={projCover}
                      onChange={setProjCover}
                    />
                    {projCover && (
                      <img
                        src={projCover}
                        alt="Project cover preview"
                        className="w-full max-h-60 object-cover rounded-md border"
                      />
                    )}
                  </div>
                )}

                {projTab === "links" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">
                          Live Demo URL
                        </label>
                        <input
                          type="text"
                          value={projLiveUrl}
                          onChange={(e) => setProjLiveUrl(e.target.value)}
                          placeholder="https://... or #project-demo"
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium">
                          Repository / GitHub URL
                        </label>
                        <input
                          type="text"
                          value={projRepoUrl}
                          onChange={(e) => setProjRepoUrl(e.target.value)}
                          placeholder="https://github.com/..."
                          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                    <AttachmentsEditor
                      title="Project Files, Documents & Google Drive Links"
                      attachments={projAttachments}
                      onChange={setProjAttachments}
                    />
                  </div>
                )}

                {projTab === "code" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium">
                          Key Metrics
                        </label>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setProjMetrics((prev) => [
                              ...prev,
                              { label: "", value: "" },
                            ])
                          }
                        >
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Add Metric
                        </Button>
                      </div>
                      {projMetrics.map((m, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Label"
                            value={m.label}
                            onChange={(e) => {
                              const next = [...projMetrics];
                              next[idx] = { ...m, label: e.target.value };
                              setProjMetrics(next);
                            }}
                            className="flex-1 rounded-md border bg-background px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Value"
                            value={m.value}
                            onChange={(e) => {
                              const next = [...projMetrics];
                              next[idx] = { ...m, value: e.target.value };
                              setProjMetrics(next);
                            }}
                            className="flex-1 rounded-md border bg-background px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProjMetrics((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove metric"
                            className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">
                        Architecture Highlights (one bullet per line)
                      </label>
                      <textarea
                        rows={4}
                        value={projArchText}
                        onChange={(e) => setProjArchText(e.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium">
                        Code Snippet
                      </label>
                      <textarea
                        rows={6}
                        value={projCode}
                        onChange={(e) => setProjCode(e.target.value)}
                        className="w-full rounded-md border bg-background px-3 py-2 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeEditTarget.type === "education-item" && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">
                    Degree / Program
                  </label>
                  <input
                    type="text"
                    required
                    value={edDegree}
                    onChange={(e) => setEdDegree(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Institution</label>
                  <input
                    type="text"
                    required
                    value={edInstitution}
                    onChange={(e) => setEdInstitution(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Start Date</label>
                    <input
                      type="text"
                      value={edStart}
                      onChange={(e) => setEdStart(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">End Date</label>
                    <input
                      type="text"
                      value={edEnd}
                      onChange={(e) => setEdEnd(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Description</label>
                  <textarea
                    rows={4}
                    value={edDesc}
                    onChange={(e) => setEdDesc(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {activeEditTarget.type === "testimonial-item" && (
              <div className="space-y-3">
                <ImageFieldInput
                  label="Person Avatar"
                  value={testAvatar}
                  onChange={setTestAvatar}
                  circlePreview
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Name</label>
                    <input
                      type="text"
                      required
                      value={testName}
                      onChange={(e) => setTestName(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Role / Title</label>
                    <input
                      type="text"
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">
                      Company / Cohort
                    </label>
                    <input
                      type="text"
                      value={testCompany}
                      onChange={(e) => setTestCompany(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Quote / Feedback</label>
                  <textarea
                    rows={4}
                    required
                    value={testFeedback}
                    onChange={(e) => setTestFeedback(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {activeEditTarget.type === "blog-post" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Post Title</label>
                    <input
                      type="text"
                      required
                      value={blogTitle}
                      onChange={(e) => {
                        setBlogTitle(e.target.value);
                        if (isNewItem) {
                          setBlogSlug(slugifyTitle(e.target.value));
                        }
                      }}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">URL Slug</label>
                    <input
                      type="text"
                      value={blogSlug}
                      onChange={(e) => setBlogSlug(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Publish Date</label>
                    <input
                      type="text"
                      value={blogDate}
                      onChange={(e) => setBlogDate(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">Read Time</label>
                    <input
                      type="text"
                      value={blogReadTime}
                      onChange={(e) => setBlogReadTime(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={blogTagsText}
                      onChange={(e) => setBlogTagsText(e.target.value)}
                      className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Summary</label>
                  <textarea
                    rows={2}
                    value={blogDesc}
                    onChange={(e) => setBlogDesc(e.target.value)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div className="space-y-2 rounded-md border p-3.5 bg-secondary/20">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold">
                      Article Content Blocks
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          ["p", "+ Paragraph"],
                          ["h2", "+ Heading"],
                          ["blockquote", "+ Quote"],
                          ["ul", "+ List"],
                          ["code", "+ Code"],
                          ["image", "+ Image"],
                        ] as const
                      ).map(([t, label]) => (
                        <Button
                          key={t}
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() => addBlogSection(t)}
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-1">
                    {blogSections.map((sec, idx) => (
                      <div
                        key={idx}
                        className="rounded-md border bg-background p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                            {sec.type === "p"
                              ? "Paragraph"
                              : sec.type === "h2"
                                ? "Heading (H2)"
                                : sec.type === "h3"
                                  ? "Subheading (H3)"
                                  : sec.type === "blockquote"
                                    ? "Quote"
                                    : sec.type === "ul"
                                      ? "Bullet List"
                                      : sec.type === "code"
                                        ? "Code Block"
                                        : "Image"}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveBlogSection(idx, -1)}
                              className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                              aria-label="Move block up"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBlogSection(idx, 1)}
                              className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                              aria-label="Move block down"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setBlogSections((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                              aria-label="Remove block"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {(sec.type === "p" ||
                          sec.type === "h2" ||
                          sec.type === "h3" ||
                          sec.type === "blockquote") && (
                          <textarea
                            rows={sec.type === "p" ? 3 : 2}
                            value={sec.text}
                            onChange={(e) => {
                              const copy = [...blogSections];
                              copy[idx] = { ...sec, text: e.target.value };
                              setBlogSections(copy);
                            }}
                            className="w-full rounded-md border bg-background px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        )}

                        {sec.type === "ul" && (
                          <textarea
                            rows={3}
                            placeholder="One bullet item per line"
                            value={sec.items.join("\n")}
                            onChange={(e) => {
                              const copy = [...blogSections];
                              copy[idx] = {
                                type: "ul",
                                items: e.target.value.split("\n"),
                              };
                              setBlogSections(copy);
                            }}
                            className="w-full rounded-md border bg-background px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                        )}

                        {sec.type === "code" && (
                          <div className="space-y-2">
                            <input
                              type="text"
                              placeholder="Language (e.g. python, ts)"
                              value={sec.language}
                              onChange={(e) => {
                                const copy = [...blogSections];
                                copy[idx] = {
                                  ...sec,
                                  language: e.target.value,
                                };
                                setBlogSections(copy);
                              }}
                              className="w-40 rounded-md border bg-background px-2.5 py-1 text-xs"
                            />
                            <textarea
                              rows={4}
                              value={sec.code}
                              onChange={(e) => {
                                const copy = [...blogSections];
                                copy[idx] = { ...sec, code: e.target.value };
                                setBlogSections(copy);
                              }}
                              className="w-full rounded-md border bg-background px-2.5 py-1.5 font-mono text-xs"
                            />
                          </div>
                        )}

                        {sec.type === "image" && (
                          <div className="space-y-2">
                            <ImageFieldInput
                              label="Block Image"
                              value={sec.url}
                              onChange={(url) => {
                                const copy = [...blogSections];
                                copy[idx] = { ...sec, url };
                                setBlogSections(copy);
                              }}
                            />
                            <input
                              type="text"
                              placeholder="Caption (optional)"
                              value={sec.caption ?? ""}
                              onChange={(e) => {
                                const copy = [...blogSections];
                                copy[idx] = {
                                  ...sec,
                                  caption: e.target.value,
                                };
                                setBlogSections(copy);
                              }}
                              className="w-full rounded-md border bg-background px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <AttachmentsEditor
                  title="Blog Attachments (Files & Google Drive)"
                  attachments={blogAttachments}
                  onChange={setBlogAttachments}
                />
              </div>
            )}

            {(localError || saveError) && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {localError || saveError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <div>
                {canDelete && (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={isSaving}
                    onClick={handleDelete}
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                    {confirmDelete ? "Confirm Delete" : "Delete"}
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={closeEditor}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={isSaving}>
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
