import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import initialPortfolioJson from "@/src/data/portfolio.json";
import { blogPosts as initialBlogPosts } from "@/src/data/blogs";
import type { BlogPost, EditTarget, PortfolioData } from "@/src/types/cms";

export interface UploadedFileResult {
  url: string;
  name: string;
  size: number;
  isImage: boolean;
}

interface CmsContextValue {
  portfolio: PortfolioData;
  blogs: BlogPost[];
  isLoadingContent: boolean;
  isSaving: boolean;
  saveError: string | null;
  lastSavedAt: number | null;
  authToken: string | null;
  isAdmin: boolean;
  adminName: string | null;
  authConfigured: boolean;
  loginModalOpen: boolean;
  activeEditTarget: EditTarget | null;
  requestEdit: (target: EditTarget) => void;
  closeEditor: () => void;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  setupAdmin: (name: string, password: string) => Promise<void>;
  loginAdmin: (name: string, password: string) => Promise<void>;
  logoutAdmin: () => void;
  saveContent: (
    nextPortfolio: PortfolioData,
    nextBlogs: BlogPost[]
  ) => Promise<boolean>;
  uploadFile: (file: File) => Promise<UploadedFileResult>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read file."));
      }
    };
    reader.onerror = () => reject(new Error("File reading failed."));
    reader.readAsDataURL(file);
  });
}

export function CmsProvider({ children }: { children: ReactNode }) {
  const [portfolio, setPortfolio] = useState<PortfolioData>(
    initialPortfolioJson as PortfolioData
  );
  const [blogs, setBlogs] = useState<BlogPost[]>(initialBlogPosts);
  const [isLoadingContent, setIsLoadingContent] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  // Token is held strictly in React memory (never persisted to localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [adminName, setAdminName] = useState<string | null>(null);
  const [authConfigured, setAuthConfigured] = useState<boolean>(false);

  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);
  const [activeEditTarget, setActiveEditTarget] = useState<EditTarget | null>(
    null
  );
  const [pendingEditTarget, setPendingEditTarget] = useState<EditTarget | null>(
    null
  );

  const isAdmin = Boolean(authToken);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const [contentRes, statusRes] = await Promise.all([
          fetch("/api/content"),
          fetch("/api/auth/status"),
        ]);
        if (contentRes.ok) {
          const data = (await contentRes.json()) as {
            portfolio?: PortfolioData;
            blogs?: BlogPost[];
          };
          if (active && data.portfolio && Array.isArray(data.blogs)) {
            setPortfolio(data.portfolio);
            setBlogs(data.blogs);
          }
        }
        if (statusRes.ok) {
          const status = (await statusRes.json()) as {
            configured?: boolean;
          };
          if (active && typeof status.configured === "boolean") {
            setAuthConfigured(status.configured);
          }
        }
      } catch {
        // Fallback to bundled initial data if API unreachable
      } finally {
        if (active) setIsLoadingContent(false);
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const requestEdit = useCallback(
    (target: EditTarget) => {
      if (!authToken) {
        setPendingEditTarget(target);
        setLoginModalOpen(true);
        return;
      }
      setActiveEditTarget(target);
    },
    [authToken]
  );

  const closeEditor = useCallback(() => {
    setActiveEditTarget(null);
    setSaveError(null);
  }, []);

  const openLoginModal = useCallback(() => {
    setLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    setPendingEditTarget(null);
  }, []);

  const completeAuthSuccess = useCallback(
    (token: string, name: string) => {
      setAuthToken(token);
      setAdminName(name);
      setAuthConfigured(true);
      setLoginModalOpen(false);
      if (pendingEditTarget) {
        setActiveEditTarget(pendingEditTarget);
        setPendingEditTarget(null);
      }
    },
    [pendingEditTarget]
  );

  const setupAdmin = useCallback(
    async (name: string, password: string) => {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        adminName?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || "Admin setup failed.");
      }
      completeAuthSuccess(data.token, data.adminName || name);
    },
    [completeAuthSuccess]
  );

  const loginAdmin = useCallback(
    async (name: string, password: string) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        adminName?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        throw new Error(data.error || "Invalid credentials.");
      }
      completeAuthSuccess(data.token, data.adminName || name);
    },
    [completeAuthSuccess]
  );

  const logoutAdmin = useCallback(() => {
    setAuthToken(null);
    setAdminName(null);
    setActiveEditTarget(null);
    setPendingEditTarget(null);
  }, []);

  const saveContent = useCallback(
    async (nextPortfolio: PortfolioData, nextBlogs: BlogPost[]) => {
      if (!authToken) {
        setSaveError("Admin sign-in required.");
        setLoginModalOpen(true);
        return false;
      }
      setIsSaving(true);
      setSaveError(null);
      try {
        const res = await fetch("/api/content", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            portfolio: nextPortfolio,
            blogs: nextBlogs,
          }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          portfolio?: PortfolioData;
          blogs?: BlogPost[];
          error?: string;
        };
        if (res.status === 401) {
          setAuthToken(null);
          setAdminName(null);
          setLoginModalOpen(true);
          throw new Error("Session expired. Please sign in again.");
        }
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Failed to save changes.");
        }
        setPortfolio(data.portfolio ?? nextPortfolio);
        setBlogs(data.blogs ?? nextBlogs);
        setLastSavedAt(Date.now());
        return true;
      } catch (err) {
        setSaveError(
          err instanceof Error ? err.message : "Failed to save changes."
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [authToken]
  );

  const uploadFile = useCallback(
    async (file: File): Promise<UploadedFileResult> => {
      if (!authToken) {
        throw new Error("Admin sign-in required to upload files.");
      }
      if (file.size > 15 * 1024 * 1024) {
        throw new Error("File must be under 15 MB.");
      }
      const base64 = await fileToBase64(file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          filename: file.name,
          dataBase64: base64,
        }),
      });
      const data = (await res.json()) as Partial<UploadedFileResult> & {
        error?: string;
      };
      if (res.status === 401) {
        setAuthToken(null);
        setAdminName(null);
        setLoginModalOpen(true);
        throw new Error("Session expired. Please sign in again.");
      }
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed.");
      }
      return {
        url: data.url,
        name: data.name || file.name,
        size: data.size || file.size,
        isImage: Boolean(data.isImage),
      };
    },
    [authToken]
  );

  return (
    <CmsContext.Provider
      value={{
        portfolio,
        blogs,
        isLoadingContent,
        isSaving,
        saveError,
        lastSavedAt,
        authToken,
        isAdmin,
        adminName,
        authConfigured,
        loginModalOpen,
        activeEditTarget,
        requestEdit,
        closeEditor,
        openLoginModal,
        closeLoginModal,
        setupAdmin,
        loginAdmin,
        logoutAdmin,
        saveContent,
        uploadFile,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used within CmsProvider");
  }
  return ctx;
}
