import { notFound } from "next/navigation";
import { docsLlms } from "@/lib/source";

export const revalidate = false;

// The Markdown files linked from /llms.txt: one per page, plus each product's llms-full.txt.
export async function GET(
  _req: Request,
  { params }: RouteContext<"/llms.mdx/[...slug]">,
) {
  const { slug } = await params;
  const response = await docsLlms.serve(`/${slug.join("/")}`);
  if (!response) notFound();
  return response;
}

export async function generateStaticParams() {
  const files = await docsLlms.files();
  return files
    .filter((path) => path !== "/llms.txt")
    .map((path) => ({ slug: path.slice(1).split("/") }));
}
