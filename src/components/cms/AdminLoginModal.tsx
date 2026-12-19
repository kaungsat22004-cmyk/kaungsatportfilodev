import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Eye, EyeOff, Lock, X } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useCms } from "@/src/context/CmsContext";

export default function AdminLoginModal() {
  const {
    loginModalOpen,
    closeLoginModal,
    authConfigured,
    setupAdmin,
    loginAdmin,
  } = useCms();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (!authConfigured) {
        await setupAdmin(name.trim(), password);
      } else {
        await loginAdmin(name.trim(), password);
      }
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog.Root
      open={loginModalOpen}
      onOpenChange={(open) => {
        if (!open) {
          setError(null);
          closeLoginModal();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[70] w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-card text-card-foreground p-6 shadow-xl focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <Dialog.Title className="text-lg font-bold tracking-tight">
                  {authConfigured ? "Admin Login" : "Admin Login & Setup"}
                </Dialog.Title>
                <Dialog.Description className="text-xs text-muted-foreground mt-0.5">
                  Sign in to edit portfolio text, images, links, and files.
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close login box"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          {!authConfigured && (
            <div className="mt-4 rounded-md border border-primary/25 bg-primary/5 px-3 py-2.5 text-xs text-foreground/85 leading-relaxed">
              First-time admin setup: enter your admin name and password below.
              Your credentials will be securely hashed on the server for future
              sign-ins.
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-name"
                className="block text-xs font-medium text-foreground"
              >
                Admin Name
              </label>
              <input
                id="admin-login-name"
                type="text"
                required
                autoComplete="username"
                placeholder="Kaung Sat Han"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeLoginModal}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting
                  ? "Verifying..."
                  : authConfigured
                    ? "Sign In"
                    : "Sign In & Activate"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
