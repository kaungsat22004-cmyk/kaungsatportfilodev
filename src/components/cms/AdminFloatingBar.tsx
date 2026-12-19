import { useState } from "react";
import {
  Briefcase,
  FilePlus2,
  FolderPlus,
  GraduationCap,
  LogOut,
  MessageSquarePlus,
  Plus,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useCms } from "@/src/context/CmsContext";
import type { EditTarget } from "@/src/types/cms";

export default function AdminFloatingBar() {
  const { isAdmin, adminName, logoutAdmin, requestEdit, lastSavedAt } =
    useCms();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isAdmin) return null;

  const triggerNew = (target: EditTarget) => {
    setMenuOpen(false);
    requestEdit(target);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2">
      {menuOpen && (
        <div className="w-60 rounded-lg border bg-card text-card-foreground shadow-xl p-2 space-y-1">
          <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Add New Content
          </div>
          <button
            type="button"
            onClick={() => triggerNew({ type: "project-item", id: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <FolderPlus className="h-3.5 w-3.5 text-primary" />
            New Project (Files &amp; Drive)
          </button>
          <button
            type="button"
            onClick={() => triggerNew({ type: "blog-post", slug: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5 text-primary" />
            New Blog Post
          </button>
          <button
            type="button"
            onClick={() => triggerNew({ type: "experience-item", id: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <Briefcase className="h-3.5 w-3.5 text-primary" />
            New Experience Entry
          </button>
          <button
            type="button"
            onClick={() => triggerNew({ type: "focus-item", id: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            New Focus Card
          </button>
          <button
            type="button"
            onClick={() => triggerNew({ type: "skill-group", id: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <Wrench className="h-3.5 w-3.5 text-primary" />
            New Skill Group
          </button>
          <button
            type="button"
            onClick={() => triggerNew({ type: "education-item", id: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <GraduationCap className="h-3.5 w-3.5 text-primary" />
            New Education Entry
          </button>
          <button
            type="button"
            onClick={() => triggerNew({ type: "testimonial-item", id: "new" })}
            className="w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-secondary text-left cursor-pointer"
          >
            <MessageSquarePlus className="h-3.5 w-3.5 text-primary" />
            New Testimonial
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-lg border bg-card/95 backdrop-blur-xs px-3 py-2 shadow-lg">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <img
            src="/assets/aistudio/edit-button_a2b92db4.png"
            alt=""
            aria-hidden="true"
            className="h-3.5 w-3.5 object-contain dark:invert"
          />
          {adminName || "Admin"}
        </span>
        {lastSavedAt && (
          <span className="text-[11px] text-primary font-medium hidden sm:inline">
            Saved
          </span>
        )}
        <Button
          size="sm"
          variant="default"
          className="h-7 px-2.5 text-xs"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <Plus className="h-3.5 w-3.5 mr-1" />
          Add
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-7 px-2.5 text-xs"
          onClick={logoutAdmin}
          title="Exit Admin Mode"
        >
          <LogOut className="h-3.5 w-3.5 mr-1" />
          Logout
        </Button>
      </div>
    </div>
  );
}
