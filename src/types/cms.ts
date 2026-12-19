export interface AttachmentItem {
  id: string;
  label: string;
  url: string;
  kind: "drive" | "file" | "link";
  fileSize?: number;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  description: string;
  longDescription: string;
  technologies: string[];
  metrics: Array<{ label: string; value: string }>;
  architecture: string[];
  codeSnippet: string;
  live_url: string;
  code_repo_url: string;
  cover: string;
  attachments?: AttachmentItem[];
}

export interface AboutFocusItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface WorkExperienceItem {
  id: string;
  role: string;
  category: string;
  period: string;
  technologies: string[];
  description: string;
  attachments?: AttachmentItem[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  description: string;
  startDate: string;
  endDate: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  avatar: string;
  title: string;
  company: string;
  feedback: string;
}

export interface SectionHeadings {
  heroGreeting?: string;
  about?: string;
  skills?: string;
  experience?: string;
  projects?: string;
  education?: string;
  testimonials?: string;
  blogs?: string;
  footerTagline?: string;
}

export interface PortfolioData {
  visual: {
    navbar: {
      links: Array<{ label: string; path: string }>;
    };
    home: {
      sections: {
        banner: boolean;
        about: boolean;
        experience: boolean;
        project: boolean;
        education: boolean;
        testimonial: boolean;
        blogs: boolean;
      };
    };
  };
  sectionHeadings?: SectionHeadings;
  personalInfo: {
    name: string;
    title: string;
    location: string;
    avatar: string;
    bio: string;
    customLinks?: AttachmentItem[];
  };
  aboutFocus: AboutFocusItem[];
  contactInfo: {
    email: string;
    phone: string;
    linkedin: string;
    github: string;
    twitter: string;
    website: string;
  };
  skills: SkillGroup[];
  projects: ProjectItem[];
  workExperience: WorkExperienceItem[];
  education: EducationItem[];
  testimonials: TestimonialItem[];
}

export type BlogSection =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "blockquote"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "code"; language: string; code: string }
  | { type: "image"; url: string; caption?: string };

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  publishDate: string;
  readTime: string;
  tags: string[];
  sections: BlogSection[];
  attachments?: AttachmentItem[];
}

export type EditTarget =
  | { type: "hero-profile" }
  | { type: "hero-avatar" }
  | { type: "social-contact" }
  | { type: "section-heading"; key: keyof SectionHeadings; defaultLabel: string }
  | { type: "focus-item"; id: string | "new" }
  | { type: "skill-group"; id: string | "new" }
  | { type: "experience-item"; id: string | "new" }
  | { type: "project-item"; id: string | "new"; initialSection?: "general" | "media" | "links" | "code" }
  | { type: "education-item"; id: string | "new" }
  | { type: "testimonial-item"; id: string | "new" }
  | { type: "blog-post"; slug: string | "new" };
