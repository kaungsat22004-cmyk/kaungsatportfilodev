export function sanitizeHref(raw: string | undefined | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "#";
  if (trimmed.startsWith("#")) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^mailto:[^\s]+$/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Fall through
  }
  return "#";
}

export function isValidUserUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("#")) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (/^mailto:[^\s]+$/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export interface GoogleDriveInfo {
  isGoogleDrive: boolean;
  embedUrl: string | null;
  kindLabel: string;
}

export function getGoogleDriveInfo(rawUrl: string): GoogleDriveInfo {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host === "drive.google.com") {
      const fileMatch = parsed.pathname.match(/\/file\/d\/([^/]+)/);
      if (fileMatch?.[1]) {
        return {
          isGoogleDrive: true,
          embedUrl: `https://drive.google.com/file/d/${fileMatch[1]}/preview`,
          kindLabel: "Google Drive File",
        };
      }
      const openId = parsed.searchParams.get("id");
      if (openId) {
        return {
          isGoogleDrive: true,
          embedUrl: `https://drive.google.com/file/d/${openId}/preview`,
          kindLabel: "Google Drive File",
        };
      }
      if (parsed.pathname.includes("/folders/")) {
        return {
          isGoogleDrive: true,
          embedUrl: null,
          kindLabel: "Google Drive Folder",
        };
      }
      return {
        isGoogleDrive: true,
        embedUrl: null,
        kindLabel: "Google Drive",
      };
    }

    if (host === "docs.google.com") {
      const docMatch = parsed.pathname.match(
        /\/(document|spreadsheets|presentation)\/d\/([^/]+)/
      );
      if (docMatch?.[1] && docMatch?.[2]) {
        const type = docMatch[1];
        const id = docMatch[2];
        const label =
          type === "document"
            ? "Google Doc"
            : type === "spreadsheets"
              ? "Google Sheet"
              : "Google Slides";
        return {
          isGoogleDrive: true,
          embedUrl: `https://docs.google.com/${type}/d/${id}/preview`,
          kindLabel: label,
        };
      }
      return {
        isGoogleDrive: true,
        embedUrl: null,
        kindLabel: "Google Docs",
      };
    }
  } catch {
    // Not a full URL
  }
  return { isGoogleDrive: false, embedUrl: null, kindLabel: "Link" };
}

export function isImageUrl(url: string): boolean {
  const clean = url.split("?")[0].toLowerCase();
  return (
    clean.endsWith(".png") ||
    clean.endsWith(".jpg") ||
    clean.endsWith(".jpeg") ||
    clean.endsWith(".webp") ||
    clean.endsWith(".gif")
  );
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
