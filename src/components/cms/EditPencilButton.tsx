import { useCms } from "@/src/context/CmsContext";
import type { EditTarget } from "@/src/types/cms";
import { cn } from "@/src/lib/utils";

interface EditPencilButtonProps {
  target: EditTarget;
  label?: string;
  variant?: "inline" | "overlay";
  className?: string;
}

export default function EditPencilButton({
  target,
  label = "Edit content",
  variant = "inline",
  className,
}: EditPencilButtonProps) {
  const { isAdmin, requestEdit } = useCms();

  return (
    <button
      type="button"
      title={isAdmin ? label : `${label} (Admin login required)`}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        requestEdit(target);
      }}
      className={cn(
        "inline-flex items-center justify-center rounded-md text-xs leading-none select-none transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        variant === "overlay"
          ? "h-7 w-7 bg-background/75 backdrop-blur-xs border border-border/60 shadow-xs"
          : "h-6 w-6 align-middle hover:bg-secondary/80",
        isAdmin
          ? "opacity-65 hover:opacity-100 hover:scale-105"
          : "opacity-25 hover:opacity-90 focus-visible:opacity-95",
        className
      )}
    >
      <img
        src="/assets/aistudio/edit-button_a2b92db4.png"
        alt=""
        aria-hidden="true"
        className="h-3.5 w-3.5 object-contain dark:invert"
      />
    </button>
  );
}
