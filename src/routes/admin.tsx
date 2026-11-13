import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminGate } from "@/components/admin/AdminAuth";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "CMS | ITServiceLK Blog" },
      { name: "description", content: "Private writing dashboard for the ITServiceLK Blog." },
      { property: "og:title", content: "CMS | ITServiceLK Blog" },
      { property: "og:description", content: "Private writing dashboard for the ITServiceLK Blog." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => <AdminGate><Outlet /></AdminGate>,
});
