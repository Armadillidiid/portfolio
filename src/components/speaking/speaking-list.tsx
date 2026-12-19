import { ExternalLink, FileText, Link2, Presentation, Video, type LucideIcon } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { getAllSpeaking } from "@/lib/speaking";

function normalizeLabel(label: string): string {
  return label
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, " ");
}

function iconForLabel(label: string): LucideIcon {
  const normalized = normalizeLabel(label);
  const words = normalized.split(" ");
  if (words.some((w) => w === "slide" || w === "slides" || w === "deck")) {
    return Presentation;
  }
  if (words.some((w) => w === "video" || w === "recording" || w === "watch")) {
    return Video;
  }
  if (words.includes("transcript")) {
    return FileText;
  }
  return Link2;
}

export function SpeakingList() {
  const talks = getAllSpeaking();
  const today = new Date();

  return (
    <div className="space-y-12">
      <header>
        <p className="text-secondary text-xs font-bold uppercase tracking-widest mb-3">SPEAKING</p>
        <h1 className="text-3xl md:text-5xl font-bold leading-none mb-6">
          Speaking
          <span
            aria-hidden="true"
            className="cursor-blink bg-primary w-2 h-8 md:h-10 inline-block align-middle ml-2"
          />
        </h1>
      </header>

      {talks.length === 0 ? (
        <p className="text-muted-foreground text-sm">No talks published yet.</p>
      ) : (
        <ul className="space-y-6">
          {talks.map((talk) => {
            const isUpcoming = new Date(talk.date).getTime() > today.getTime();
            return (
              <li key={talk.slug}>
                <article className="border border-border bg-card p-6 md:p-8">
                  <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-[7rem_minmax(0,1fr)]">
                    <div className="flex items-center gap-2 md:flex-col md:items-start md:gap-2">
                      <time
                        dateTime={talk.date}
                        className="text-muted-foreground text-sm tabular-nums whitespace-nowrap md:pt-1"
                      >
                        {format(new Date(talk.date), "yyyy-MM-dd")}
                      </time>
                      {isUpcoming && <Badge variant="secondary">Upcoming</Badge>}
                    </div>

                    <div className="min-w-0 space-y-2">
                      <h2 className="text-xl md:text-2xl font-bold">{talk.title}</h2>

                      <p className="text-muted-foreground text-sm flex flex-wrap items-center gap-x-2 gap-y-1">
                        {talk.event &&
                          (talk.eventUrl ? (
                            <a
                              href={talk.eventUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex underline items-center gap-1 text-foreground hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-sm"
                            >
                              {talk.event}
                              <ExternalLink className="size-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-foreground">{talk.event}</span>
                          ))}
                        {talk.event && talk.location && <span aria-hidden="true">·</span>}
                        <span>{talk.location}</span>
                      </p>

                      {talk.links.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {talk.links.map((link) => {
                            const Icon = iconForLabel(link.label);
                            return (
                              <a
                                key={`${link.label}-${link.url}`}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              >
                                <Icon className="size-4" aria-hidden="true" />
                                {link.label}
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
