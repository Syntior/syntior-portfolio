import { CalendarDays, Hammer, MapPin, Trophy, Users, type LucideIcon } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { JoinButton } from "@/components/community/join-dialog";
import { LogoMark } from "@/components/brand/logo";

type UpcomingEvent = {
  kind: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Banner colour, from the home page's discipline palette. */
  color: string;
  /** e.g. "Online" or "Karachi". Leave out until known; the tag is hidden. */
  location?: string;
  /** e.g. "Jan 10–12". Leave out until known; the tag is hidden. */
  dates?: string;
};

/*
 * Placeholders until real events are announced. Nothing here is a promise of
 * a date, format or prize. When an event is confirmed, add its `location`
 * and `dates` (their tags only appear once set) and drop the "Coming soon"
 * badge.
 */
const events: UpcomingEvent[] = [
  {
    kind: "Hackathon",
    title: "Syntior Hackathon",
    description: "Team up, build something real against the clock, and show it off.",
    icon: Trophy,
    color: "#1d4ed8",
  },
  {
    kind: "Buildathon",
    title: "Syntior Buildathon",
    description: "A longer build sprint to take an idea all the way to a working product.",
    icon: Hammer,
    color: "#0f766e",
  },
  {
    kind: "Developer Event",
    title: "Developer Meetup",
    description: "Talks, demos and conversations with developers in the community.",
    icon: Users,
    color: "#ea580c",
  },
];

/** "Upcoming hackathons": event cards, each marked Coming soon for now. */
export function UpcomingEvents() {
  return (
    <section aria-labelledby="events-heading" className="py-12 sm:py-16 md:py-24">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="max-w-3xl">
            <h2
              id="events-heading"
              className="font-brand text-3xl leading-[1.12] font-medium tracking-tight text-balance sm:text-4xl lg:text-5xl"
            >
              Upcoming hackathons
              <span className="text-primary">.</span>
            </h2>
            <p className="mt-4 font-brand text-lg leading-relaxed text-foreground/80">
              Hackathons, buildathons and developer events are on the way. Members hear about
              them first.
            </p>
          </div>
          <JoinButton variant="outline" size="lg" className="shrink-0 self-start md:self-auto">
            Join to hear first
          </JoinButton>
        </div>

        <ul role="list" className="mt-10 grid gap-5 sm:mt-14 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event, index) => (
            <li key={event.title}>
              <Reveal delay={index * 0.08} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[0_10px_40px_-12px] shadow-foreground/15 ring-1 ring-border">
                  {/* Banner */}
                  <div
                    className="relative flex aspect-[16/9] items-center justify-center overflow-hidden"
                    style={{ backgroundColor: event.color }}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:28px_28px]"
                    />
                    <event.icon
                      aria-hidden="true"
                      className="relative size-16 text-white/90"
                      strokeWidth={1.5}
                    />
                    <span className="absolute top-4 left-4 rounded-md bg-white/15 px-2.5 py-1 font-brand text-xs font-semibold tracking-wider text-white uppercase">
                      {event.kind}
                    </span>
                    <span className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-lg bg-white">
                      <LogoMark className="size-6 sm:size-6" />
                    </span>
                    <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-md bg-white px-2.5 py-1 font-brand text-sm font-semibold text-foreground">
                      <span aria-hidden="true" className="relative flex size-2">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber-400 opacity-75 motion-reduce:animate-none" />
                        <span className="relative inline-flex size-2 rounded-full bg-amber-500" />
                      </span>
                      Coming soon
                    </span>
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col p-6">
                    {/* Only the details that are known; no row at all otherwise. */}
                    {event.location || event.dates ? (
                      <div className="mb-5 flex flex-wrap gap-2 border-b border-border pb-5">
                        {event.location ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-sm text-muted-foreground">
                            <MapPin aria-hidden="true" className="size-4" />
                            {event.location}
                          </span>
                        ) : null}
                        {event.dates ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-sm text-muted-foreground">
                            <CalendarDays aria-hidden="true" className="size-4" />
                            {event.dates}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                    <h3 className="font-brand text-2xl font-medium tracking-tight">
                      {event.title}
                    </h3>
                    <p className="mt-2 font-brand text-base leading-relaxed text-foreground/80">
                      {event.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
