import { ArrowLeft, ExternalLink, FileText, HardDrive, Link2 } from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import EditPencilButton from "@/src/components/cms/EditPencilButton";
import { formatFileSize, getGoogleDriveInfo, sanitizeHref } from "@/src/lib/urlSafety";
import type { BlogPost } from "@/src/types/cms";

interface BlogPostPageProps {
  post: BlogPost;
  onNavigate: (path: string) => void;
}

export default function BlogPostPage({ post, onNavigate }: BlogPostPageProps) {
  const attachments = post.attachments ?? [];

  return (
    <main className="container max-w-5xl mx-auto py-12 md:py-16 px-4 md:px-6 blog-post">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onNavigate("/#blogs")}
          className="-ml-2 text-gray-500 hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Blogs
        </Button>

        <EditPencilButton
          target={{ type: "blog-post", slug: post.slug }}
          label="Edit this blog post"
        />
      </div>

      <article className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>

        <h1 className="flex items-start gap-2">
          <span>{post.title}</span>
          <EditPencilButton
            target={{ type: "blog-post", slug: post.slug }}
            label="Edit blog post"
            className="mt-2 shrink-0"
          />
        </h1>

        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Published at: {post.publishDate} &bull; {post.readTime}
        </p>

        <hr />

        {post.sections.map((section, idx) => {
          if (section.type === "h2") {
            return <h2 key={idx}>{section.text}</h2>;
          }
          if (section.type === "h3") {
            return <h3 key={idx}>{section.text}</h3>;
          }
          if (section.type === "p") {
            return <p key={idx}>{section.text}</p>;
          }
          if (section.type === "blockquote") {
            return <blockquote key={idx}>{section.text}</blockquote>;
          }
          if (section.type === "ul") {
            return (
              <ul key={idx}>
                {section.items.map((item, itemIdx) => (
                  <li key={`${idx}-${itemIdx}`}>{item}</li>
                ))}
              </ul>
            );
          }
          if (section.type === "code") {
            return (
              <pre key={idx}>
                <code>{section.code}</code>
              </pre>
            );
          }
          if (section.type === "image" && section.url) {
            return (
              <figure key={idx} className="my-6">
                <img
                  src={sanitizeHref(section.url)}
                  alt={section.caption || post.title}
                  className="w-full rounded-md border object-cover"
                />
                {section.caption && (
                  <figcaption className="mt-2 text-xs text-muted-foreground">
                    {section.caption}
                  </figcaption>
                )}
              </figure>
            );
          }
          return null;
        })}

        {attachments.length > 0 && (
          <div className="mt-10 rounded-md border p-4 space-y-2 bg-secondary/20">
            <div className="text-sm font-semibold">
              Attached Files &amp; Links
            </div>
            <div className="space-y-2">
              {attachments.map((att) => {
                const driveInfo = getGoogleDriveInfo(att.url);
                return (
                  <a
                    key={att.id}
                    href={sanitizeHref(att.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-sm hover:bg-secondary/40 transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {att.kind === "drive" || driveInfo.isGoogleDrive ? (
                        <HardDrive className="h-4 w-4 text-primary shrink-0" />
                      ) : att.kind === "file" ? (
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <Link2 className="h-4 w-4 text-primary shrink-0" />
                      )}
                      <span className="truncate font-medium">{att.label}</span>
                      {att.fileSize ? (
                        <span className="text-xs text-muted-foreground">
                          ({formatFileSize(att.fileSize)})
                        </span>
                      ) : null}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </article>
    </main>
  );
}
