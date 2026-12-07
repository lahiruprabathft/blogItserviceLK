import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

const guides = [
  {
    id: "hotel-systems",
    title: "Hotel PMS & ERP",
    description:
      "Plan a hotel PMS rollout, reconcile migrated reservations and deposits, and test how front office, POS, and finance work together.",
    links: [
      { title: "Hotel PMS articles", slug: "hotelpmssystem", kind: "category" },
      { title: "Hotel ERP articles", slug: "hotel-erp", kind: "tag" },
    ],
  },
  {
    id: "web-development",
    title: "Web Development",
    description:
      "Plan a business website around search, mobile usability, accessible content, and a publishing workflow your team can maintain.",
    links: [{ title: "Web development articles", slug: "web-development", kind: "tag" }],
  },
  {
    id: "custom-software",
    title: "Custom Software",
    description:
      "Work out when a spreadsheet should become a web app, how to model approvals, and what to test before connecting business systems.",
    links: [{ title: "Business software articles", slug: "business-software", kind: "tag" }],
  },
] as const;

export function GuideDirectory({
  categories,
  tags,
}: {
  categories: { slug: string }[];
  tags: { slug: string }[];
}) {
  return (
    <div className="grid gap-y-6 md:grid-cols-3 md:gap-x-6">
      {guides.map(({ id, title, description, links }) => (
        <article key={id} id={id} className="min-w-0 border-t border-border pt-4">
          <h3 className="text-xl font-bold text-signal md:text-2xl">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
          <ul className="mt-4">
            {links.map(({ title: label, slug, kind }) => {
              const available = kind === "category" ? categories : tags;
              if (!available.some((item) => item.slug === slug)) return null;
              return (
                <li key={slug}>
                  <Link
                    to={kind === "category" ? "/category/$slug" : "/tag/$slug"}
                    params={{ slug }}
                    className="flex items-center justify-between gap-3 border-b border-border py-2.5 text-sm font-semibold hover:text-signal"
                  >
                    {label}
                    <ArrowRight className="size-4 shrink-0 text-signal" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </article>
      ))}
    </div>
  );
}
