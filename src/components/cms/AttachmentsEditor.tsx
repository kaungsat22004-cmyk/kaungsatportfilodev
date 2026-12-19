import { useRef, useState } from "react";
import {
  FileText,
  HardDrive,
  Link2,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useCms } from "@/src/context/CmsContext";
import {
  formatFileSize,
  getGoogleDriveInfo,
  isValidUserUrl,
} from "@/src/lib/urlSafety";
import type { AttachmentItem } from "@/src/types/cms";

interface AttachmentsEditorProps {
  attachments: AttachmentItem[];
  onChange: (next: AttachmentItem[]) => void;
  title?: string;
}

export default function AttachmentsEditor({
  attachments,
  onChange,
  title = "Links, Files & Google Drive",
}: AttachmentsEditorProps) {
  const { uploadFile } = useCms();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newKind, setNewKind] = useState<"drive" | "link">("drive");
  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddLink = () => {
    setError(null);
    const trimmedUrl = newUrl.trim();
    if (!trimmedUrl) {
      setError("Please enter a URL.");
      return;
    }
    if (!isValidUserUrl(trimmedUrl)) {
      setError("Please enter a valid http://, https://, or relative / URL.");
      return;
    }

    const driveInfo = getGoogleDriveInfo(trimmedUrl);
    const computedKind: AttachmentItem["kind"] =
      driveInfo.isGoogleDrive || newKind === "drive" ? "drive" : "link";
    const fallbackLabel =
      computedKind === "drive" ? driveInfo.kindLabel : "External Link";

    const nextItem: AttachmentItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: newLabel.trim() || fallbackLabel,
      url: trimmedUrl,
      kind: computedKind,
    };

    onChange([...attachments, nextItem]);
    setNewLabel("");
    setNewUrl("");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const uploadedItems: AttachmentItem[] = [];
      for (const file of Array.from(files)) {
        const result = await uploadFile(file);
        uploadedItems.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: result.name,
          url: result.url,
          kind: "file",
          fileSize: result.size,
        });
      }
      onChange([...attachments, ...uploadedItems]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "File upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemove = (id: string) => {
    onChange(attachments.filter((item) => item.id !== id));
  };

  const handleUpdateLabel = (id: string, label: string) => {
    onChange(
      attachments.map((item) => (item.id === id ? { ...item, label } : item))
    );
  };

  return (
    <div className="rounded-md border p-3.5 space-y-3 bg-secondary/20">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">{title}</span>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5 mr-1.5" />
                Upload File
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
        <select
          value={newKind}
          onChange={(e) => setNewKind(e.target.value as "drive" | "link")}
          aria-label="Link type"
          className="sm:col-span-3 rounded-md border bg-background px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="drive">Google Drive</option>
          <option value="link">Web / Repo Link</option>
        </select>
        <input
          type="text"
          placeholder="Label (e.g. CAD Schematics, Paper PDF)"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          className="sm:col-span-4 rounded-md border bg-background px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <input
          type="url"
          placeholder={
            newKind === "drive"
              ? "https://drive.google.com/..."
              : "https://..."
          }
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          className="sm:col-span-4 rounded-md border bg-background px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <Button
          type="button"
          size="sm"
          onClick={handleAddLink}
          className="sm:col-span-1 px-2"
          title="Add link"
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {attachments.length > 0 ? (
        <div className="space-y-2 pt-1">
          {attachments.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-md border bg-background px-2.5 py-1.5"
            >
              {item.kind === "drive" ? (
                <HardDrive className="h-3.5 w-3.5 text-primary shrink-0" />
              ) : item.kind === "file" ? (
                <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
              ) : (
                <Link2 className="h-3.5 w-3.5 text-primary shrink-0" />
              )}
              <input
                type="text"
                value={item.label}
                onChange={(e) => handleUpdateLabel(item.id, e.target.value)}
                aria-label="Attachment label"
                className="min-w-0 flex-1 bg-transparent text-xs font-medium focus:outline-none"
              />
              {item.fileSize ? (
                <span className="text-[11px] text-muted-foreground shrink-0">
                  {formatFileSize(item.fileSize)}
                </span>
              ) : null}
              <span className="hidden md:inline max-w-[160px] truncate text-[11px] text-muted-foreground">
                {item.url}
              </span>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                aria-label="Remove attachment"
                className="p-1 text-muted-foreground hover:text-destructive cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          No files or Google Drive links attached yet.
        </p>
      )}
    </div>
  );
}
