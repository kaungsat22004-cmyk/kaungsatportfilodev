import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useCms } from "@/src/context/CmsContext";

interface ImageFieldInputProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  circlePreview?: boolean;
}

export default function ImageFieldInput({
  label,
  value,
  onChange,
  circlePreview = false,
}: ImageFieldInputProps) {
  const { uploadFile } = useCms();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const res = await uploadFile(file);
      if (!res.isImage) {
        throw new Error("Please select an image file (.png, .jpg, .webp, .gif).");
      }
      onChange(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-foreground">{label}</label>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={handleFilePick}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="h-3.5 w-3.5 mr-1.5" />
                Upload Image
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {value ? (
          <img
            src={value}
            alt="Preview"
            className={
              circlePreview
                ? "h-14 w-14 rounded-full object-cover border shrink-0"
                : "h-16 w-24 rounded-md object-cover border shrink-0"
            }
          />
        ) : null}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/assets/... or https://..."
          className="w-full rounded-md border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
