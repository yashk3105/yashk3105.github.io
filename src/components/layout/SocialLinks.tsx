import { FileText, Mail } from "lucide-react";
import { Github, Linkedin } from "@/components/ui/BrandIcons";
import { getLink } from "@/data/site";
import { asset, cn } from "@/lib/utils";

const icons = { github: Github, linkedin: Linkedin, email: Mail, resume: FileText } as const;

/** Renders only links that have a confirmed URL. */
export function SocialLinks({
  ids = ["github", "linkedin", "email", "resume"],
  className,
  size = "md",
}: {
  ids?: Array<keyof typeof icons>;
  className?: string;
  size?: "sm" | "md";
}) {
  const items = ids.map((id) => getLink(id)).filter(Boolean);
  if (!items.length) return null;
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {items.map((l) => {
        const Icon = icons[l!.id];
        const external = l!.id === "github" || l!.id === "linkedin" || l!.id === "resume";
        return (
          <li key={l!.id}>
            <a
              href={l!.id === "resume" ? asset(l!.href!) : l!.href!}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              aria-label={external ? `${l!.label} (opens in a new tab)` : l!.label}
              title={l!.label}
              className={cn(
                "grid place-items-center rounded-full border border-line bg-surface text-muted transition-all hover:-translate-y-0.5 hover:border-line-strong hover:text-fg",
                size === "sm" ? "h-8 w-8" : "h-10 w-10",
              )}
            >
              <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} aria-hidden />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
