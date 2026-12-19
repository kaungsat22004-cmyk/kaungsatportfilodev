import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  HardDrive,
  Link2,
  X,
} from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import EditPencilButton from "@/src/components/cms/EditPencilButton";
import {
  formatFileSize,
  getGoogleDriveInfo,
  sanitizeHref,
} from "@/src/lib/urlSafety";
import type { ProjectItem } from "@/src/types/cms";

export type { ProjectItem };

interface ProjectModalProps {
  project: ProjectItem | null;
  initialTab: "demo" | "code";
  onClose: () => void;
}

export default function ProjectModal({
  project,
  initialTab,
  onClose,
}: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<"demo" | "code">(initialTab);
  const [copied, setCopied] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Interactive domain sandboxes tailored to each project
  const [qubits, setQubits] = useState<number>(6);
  const [viralTarget, setViralTarget] = useState<"hantavirus" | "h5n1">(
    "hantavirus"
  );
  const [feedRateMmMin, setFeedRateMmMin] = useState<number>(1200);
  const [stackDomain, setStackDomain] = useState<
    "web-mobile" | "databases" | "security"
  >("web-mobile");

  if (!project) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(project.codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  // Quantum circuit state-space & trainable parameter count (3 entangling layers)
  const hilbertStates = Math.pow(2, qubits);
  const circuitParams = qubits * 3 * 3;

  // LinuxCNC stepgen estimator (200 steps/rev, 8x microstepping, 5 mm leadscrew pitch => 320 steps/mm)
  const stepsPerMm = 320;
  const stepPulseKhz = (((feedRateMmMin / 60) * stepsPerMm) / 1000).toFixed(2);

  const hasExternalLiveUrl =
    Boolean(project.live_url) &&
    !project.live_url.startsWith("#") &&
    sanitizeHref(project.live_url) !== "#";
  const hasExternalRepoUrl =
    Boolean(project.code_repo_url) &&
    !project.code_repo_url.startsWith("#") &&
    sanitizeHref(project.code_repo_url) !== "#";

  const attachments = project.attachments ?? [];

  return (
    <Dialog.Root
      open={Boolean(project)}
      onOpenChange={(open) => !open && onClose()}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[94vw] max-w-2xl max-h-[88vh] overflow-y-auto -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-card text-card-foreground p-6 shadow-lg focus:outline-none">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-primary mb-1">
                {project.category}
              </p>
              <Dialog.Title className="text-xl md:text-2xl font-bold tracking-tight inline-flex items-center gap-2 flex-wrap">
                <span>{project.title}</span>
                <EditPencilButton
                  target={{ type: "project-item", id: project.id }}
                  label="Edit project"
                />
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close modal"
                className="rounded-md p-1.5 text-gray-500 hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>

          <Dialog.Description className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {project.longDescription}
          </Dialog.Description>

          <div className="flex flex-wrap gap-2 mt-4">
            {project.technologies.map((tech) => (
              <Badge key={tech} variant="secondary">
                {tech}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b mt-5 pb-3">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={activeTab === "demo" ? "default" : "outline"}
                onClick={() => setActiveTab("demo")}
              >
                Interactive Preview
              </Button>
              <Button
                size="sm"
                variant={activeTab === "code" ? "default" : "outline"}
                onClick={() => setActiveTab("code")}
              >
                Architecture &amp; Code
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {hasExternalLiveUrl && (
                <a
                  href={sanitizeHref(project.live_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" variant="ghost">
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    Open Live URL
                  </Button>
                </a>
              )}
              {hasExternalRepoUrl && (
                <a
                  href={sanitizeHref(project.code_repo_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" variant="ghost">
                    <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                    Open Repo
                  </Button>
                </a>
              )}
            </div>
          </div>

          {activeTab === "demo" ? (
            <div className="mt-5 space-y-5">
              <div className="relative">
                <img
                  src={project.cover}
                  alt={project.title}
                  className="w-full h-48 object-cover rounded-md border"
                />
                <EditPencilButton
                  variant="overlay"
                  target={{
                    type: "project-item",
                    id: project.id,
                    initialSection: "media",
                  }}
                  label="Change project cover image"
                  className="absolute top-2 right-2"
                />
              </div>

              {project.metrics.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {project.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-md border p-3 bg-secondary/40"
                    >
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {m.label}
                      </div>
                      <div className="text-sm md:text-base font-semibold mt-0.5 tabular-nums">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Attached Files, Google Drive & Links */}
              <div className="rounded-md border p-4 space-y-3 bg-secondary/20">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">
                    Project Files, Links &amp; Google Drive
                  </span>
                  <EditPencilButton
                    target={{
                      type: "project-item",
                      id: project.id,
                      initialSection: "links",
                    }}
                    label="Manage files & Google Drive links"
                  />
                </div>
                {attachments.length > 0 ? (
                  <div className="space-y-2">
                    {attachments.map((att) => {
                      const driveInfo = getGoogleDriveInfo(att.url);
                      const safeUrl = sanitizeHref(att.url);
                      const isPreviewOpen = previewUrl === att.id;
                      return (
                        <div
                          key={att.id}
                          className="rounded-md border bg-background p-2.5 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {att.kind === "drive" || driveInfo.isGoogleDrive ? (
                                <HardDrive className="h-4 w-4 text-primary shrink-0" />
                              ) : att.kind === "file" ? (
                                <FileText className="h-4 w-4 text-primary shrink-0" />
                              ) : (
                                <Link2 className="h-4 w-4 text-primary shrink-0" />
                              )}
                              <span className="text-sm font-medium truncate">
                                {att.label}
                              </span>
                              {att.fileSize ? (
                                <span className="text-xs text-muted-foreground">
                                  ({formatFileSize(att.fileSize)})
                                </span>
                              ) : null}
                            </div>

                            <div className="flex items-center gap-2">
                              {driveInfo.embedUrl && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-2.5 text-xs"
                                  onClick={() =>
                                    setPreviewUrl(isPreviewOpen ? null : att.id)
                                  }
                                >
                                  {isPreviewOpen ? "Hide Preview" : "Preview"}
                                </Button>
                              )}
                              <a
                                href={safeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  className="h-7 px-2.5 text-xs"
                                >
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  Open
                                </Button>
                              </a>
                            </div>
                          </div>

                          {isPreviewOpen && driveInfo.embedUrl && (
                            <iframe
                              src={driveInfo.embedUrl}
                              title={att.label}
                              className="w-full h-72 rounded border bg-white"
                              sandbox="allow-scripts allow-same-origin allow-popups"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground flex items-center gap-1 flex-wrap">
                    <span>No attached files or Google Drive links yet. Click</span>
                    <img
                      src="/assets/aistudio/edit-button_a2b92db4.png"
                      alt="edit"
                      className="inline h-3.5 w-3.5 object-contain dark:invert"
                    />
                    <span>to upload files or connect Google Drive.</span>
                  </p>
                )}
              </div>

              {project.id === "1" && (
                <div className="rounded-md border p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      Variational Quantum Circuit Parameter Estimator
                    </span>
                    <span className="font-mono text-primary tabular-nums">
                      {qubits} Qubits
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={12}
                    step={2}
                    value={qubits}
                    onChange={(e) => setQubits(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                  />
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                    <span>
                      Hilbert State Dimension: {hilbertStates.toLocaleString()}
                    </span>
                    <span>3-Layer Ansatz Weights: {circuitParams} params</span>
                  </div>
                </div>
              )}

              {project.id === "2" && (
                <div className="rounded-md border p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      Molecular Workflow Target Explorer
                    </span>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant={
                          viralTarget === "hantavirus" ? "default" : "outline"
                        }
                        onClick={() => setViralTarget("hantavirus")}
                      >
                        Hantavirus
                      </Button>
                      <Button
                        size="sm"
                        variant={viralTarget === "h5n1" ? "default" : "outline"}
                        onClick={() => setViralTarget("h5n1")}
                      >
                        H5N1
                      </Button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    {viralTarget === "hantavirus"
                      ? "Pipeline: Viral mutation sequence inspection → AlphaFold glycoprotein prediction → PubChem candidate SMILES → DiffDock pose ranking."
                      : "Pipeline: H5N1 mutation variant mapping → AlphaFold hemagglutinin folding → PubChem inhibitor screening → DiffDock & quantum energy evaluation."}
                  </div>
                </div>
              )}

              {project.id === "3" && (
                <div className="rounded-md border p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      LinuxCNC Stepgen Feedrate Estimator (320 steps/mm)
                    </span>
                    <span className="font-mono text-primary tabular-nums">
                      {feedRateMmMin} mm/min
                    </span>
                  </div>
                  <input
                    type="range"
                    min={300}
                    max={3000}
                    step={100}
                    value={feedRateMmMin}
                    onChange={(e) => setFeedRateMmMin(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer"
                  />
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                    <span>
                      Linear Velocity: {(feedRateMmMin / 60).toFixed(1)} mm/s
                    </span>
                    <span>Required Step Pulse Rate: {stepPulseKhz} kHz</span>
                  </div>
                </div>
              )}

              {project.id === "4" && (
                <div className="rounded-md border p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      Stack &amp; Lab Breakdown
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant={
                          stackDomain === "web-mobile" ? "default" : "outline"
                        }
                        onClick={() => setStackDomain("web-mobile")}
                      >
                        Web &amp; Mobile
                      </Button>
                      <Button
                        size="sm"
                        variant={
                          stackDomain === "databases" ? "default" : "outline"
                        }
                        onClick={() => setStackDomain("databases")}
                      >
                        Databases
                      </Button>
                      <Button
                        size="sm"
                        variant={
                          stackDomain === "security" ? "default" : "outline"
                        }
                        onClick={() => setStackDomain("security")}
                      >
                        Security
                      </Button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    {stackDomain === "web-mobile" &&
                      "Web & Mobile: Python, HTML, CSS, JavaScript, TypeScript, Next.js, Tailwind CSS, PHP, and native Kotlin Android prototypes."}
                    {stackDomain === "databases" &&
                      "Databases: Relational modeling with SQL and MySQL, document stores in MongoDB, local OLAP queries with DuckDB, and vector retrieval in PineconeDB."}
                    {stackDomain === "security" &&
                      "Security Basics: Network discovery, packet capture analysis, and hands-on lab rooms using Kali Linux, Nmap, Wireshark, and TryHackMe."}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div>
                <h4 className="text-sm font-semibold mb-2">
                  Implementation Highlights
                </h4>
                <ul className="text-sm text-gray-500 dark:text-gray-400 list-disc pl-5 space-y-1.5">
                  {project.architecture.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-semibold">Core Module Snippet</h4>
                  <Button size="sm" variant="ghost" onClick={handleCopy}>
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
                <pre className="rounded-md bg-secondary/70 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                  <code>{project.codeSnippet}</code>
                </pre>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
