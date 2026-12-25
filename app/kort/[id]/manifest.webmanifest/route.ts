import { baseManifest } from "@/lib/manifest";
import { UUID } from "@/lib/shared";

// Eget manifest per kort, så ikonet på hjemskjermen åpner kundens eget kort.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return new Response("Ikke funnet", { status: 404 });
  return Response.json(baseManifest(`/kort/${id}`), {
    headers: { "Content-Type": "application/manifest+json" },
  });
}
