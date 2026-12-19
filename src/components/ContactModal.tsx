import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X, Check, Copy, Mail } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { useCms } from "@/src/context/CmsContext";

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ContactModal({ open, onClose }: ContactModalProps) {
  const { portfolio } = useCms();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolio.contactInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-card text-card-foreground p-6 shadow-lg focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-bold tracking-tight">
                Get in Touch
              </Dialog.Title>
              <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Open to AI/ML engineering collaborations, software projects, and
                mechanical data analysis work.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close contact dialog"
                className="rounded-md p-1.5 text-gray-500 hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-5 space-y-4">
            <div className="rounded-md border p-3.5 flex items-center justify-between gap-3 bg-secondary/40">
              <div className="min-w-0">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Direct Email
                </div>
                <div className="text-sm font-medium truncate">
                  {portfolio.contactInfo.email}
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={handleCopyEmail}>
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 mr-1.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 mr-1.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-400">
              Based in {portfolio.personalInfo.location} &bull;{" "}
              {portfolio.personalInfo.title}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <a href={`mailto:${portfolio.contactInfo.email}`}>
                <Button size="sm">
                  <Mail className="h-3.5 w-3.5 mr-1.5" />
                  Send Email
                </Button>
              </a>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
