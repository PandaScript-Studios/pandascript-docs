import { docsLlms, source } from "@/lib/source";

export const revalidate = false;

// Every page as Markdown, read by the MCP server in worker/index.ts.
export async function GET() {
  const pages = await Promise.all(
    source.getPages().map(async (page) => {
      const product = page.slugs[0] ?? "";
      return {
        url: page.url,
        title: page.data.title,
        description: page.data.description ?? "",
        product,
        productTitle: product
          ? (source.getPage([product])?.data.title ?? product)
          : "",
        markdown: await docsLlms.page(page),
      };
    }),
  );
  return Response.json(pages);
}
