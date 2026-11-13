import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { admin } from "@/lib/admin-api";
import { PostForm } from "@/components/admin/PostForm";

export const Route = createFileRoute("/admin/posts/$id")({ component: EditPost });

function EditPost() {
  const { id } = Route.useParams();
  const q = useQuery({ queryKey: ["admin", "post", id], queryFn: () => admin.post(Number(id)), enabled: /^\d+$/.test(id), staleTime: Infinity });
  if (q.error) return <p className="text-destructive">{q.error.message}</p>;
  if (!q.data) return <Loader2 className="size-6 animate-spin text-signal" />;
  return <PostForm key={q.data.id} post={q.data} />;
}
