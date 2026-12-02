// MCP server for the docs at /mcp (Streamable HTTP, stateless, JSON responses).
// Everything else is static assets: wrangler.jsonc only sends /mcp to this Worker.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

interface DocPage {
  url: string;
  title: string;
  description: string;
  product: string;
  productTitle: string;
  markdown: string;
}

interface IndexedPage extends DocPage {
  searchTitle: string;
  searchBody: string;
}

interface JsonRpcRequest {
  jsonrpc: "2.0";
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

const SITE = "https://docs.pandascript.dev";
const SUPPORTED_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
];
const MAX_RESULTS = 8;
// Caps so one public request stays cheap.
const MAX_TERMS = 20;
const MAX_MESSAGES = 10;

const INSTRUCTIONS = `Official documentation for PandaScript's Minecraft plugins, services and Pterodactyl extensions: VoiceSentinel, PandaGuard, VelocityShield, PandaDuels, RTPQueue Pro, PandaSit, Panel MCP and Panel Passkeys.
Use search_docs to find pages, then get_page to read one in full. list_docs shows every page. Answer from these pages and link the page URL you used.`;

const TOOLS = [
  {
    name: "search_docs",
    title: "Search the docs",
    description:
      "Search the PandaScript docs. Returns the best matching pages with their URL and the most relevant section. Use get_page to read a whole page.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            'Words to search for, such as "pandaguard verification" or "rtpqueue permissions".',
        },
        product: {
          type: "string",
          description:
            "Only search one product, by its URL slug: voicesentinel, pandaguard, velocityshield, pandaduels, pandacombat, pandateams, pandashop, rtpqueuepro, pandasit, panel-mcp or panel-passkeys.",
        },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_page",
    title: "Read a docs page",
    description:
      'Read one docs page in full as Markdown. Takes the page path ("/pandaguard/plugin-configuration/") or its full URL.',
    inputSchema: {
      type: "object",
      properties: {
        path: {
          type: "string",
          description: "Page path or URL from search_docs or list_docs.",
        },
      },
      required: ["path"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "list_docs",
    title: "List docs pages",
    description:
      "List every docs page with its path and a one-line description, grouped by product.",
    inputSchema: {
      type: "object",
      properties: {
        product: {
          type: "string",
          description: "Only list one product, by its URL slug.",
        },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

// Pages only change on deploy, and a deploy starts fresh isolates.
let pagesPromise: Promise<IndexedPage[]> | undefined;

function loadPages(env: Env, origin: string): Promise<IndexedPage[]> {
  pagesPromise ??= (async () => {
    const response = await env.ASSETS.fetch(
      new Request(`${origin}/mcp-pages.json`),
    );
    if (!response.ok)
      throw new Error(`mcp-pages.json returned HTTP ${response.status}`);
    const pages = (await response.json()) as DocPage[];
    return pages.map((page) => ({
      ...page,
      // The site uses folder-style URLs, so link /pandaguard/ rather than /pandaguard.
      url: page.url.endsWith("/") ? page.url : `${page.url}/`,
      searchTitle: `${page.productTitle} ${page.title}`.toLowerCase(),
      searchBody: `${page.description}\n${page.markdown}`.toLowerCase(),
    }));
  })();
  pagesPromise.catch(() => {
    pagesPromise = undefined;
  });
  return pagesPromise;
}

function countOccurrences(text: string, term: string): number {
  let count = 0;
  for (
    let at = text.indexOf(term);
    at !== -1;
    at = text.indexOf(term, at + term.length)
  )
    count++;
  return count;
}

// The "## " section of a page that mentions the query terms most, so a result shows the relevant part.
function bestSection(markdown: string, terms: string[]): string {
  const sections = markdown.split(/\n(?=## )/);
  let best = sections[0];
  let bestScore = -1;
  for (const section of sections) {
    const lower = section.toLowerCase();
    const score = terms.reduce(
      (sum, term) => sum + countOccurrences(lower, term),
      0,
    );
    if (score > bestScore) {
      best = section;
      bestScore = score;
    }
  }
  return best.length > 1200 ? `${best.slice(0, 1200)}…` : best;
}

function searchDocs(
  pages: IndexedPage[],
  query: string,
  product?: string,
): string {
  const terms = [
    ...new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9_.:/-]+/)
        .filter((term) => term.length > 1),
    ),
  ].slice(0, MAX_TERMS);
  if (terms.length === 0) return "Give at least one search word.";
  const phrase = query.toLowerCase().trim();

  const scored = pages
    .filter((page) => !product || page.product === product)
    .map((page) => {
      let matched = 0;
      let score = 0;
      for (const term of terms) {
        const inTitle = countOccurrences(page.searchTitle, term);
        const inBody = countOccurrences(page.searchBody, term);
        if (inTitle + inBody > 0) matched++;
        score += inTitle * 10 + Math.min(inBody, 20);
      }
      if (terms.length > 1 && page.searchBody.includes(phrase)) score += 15;
      // Pages that contain every word rank above pages that only repeat one of them.
      return { page, score: score * (matched / terms.length) ** 2 };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);

  if (scored.length === 0)
    return `No pages match "${query}". Try other words, or list_docs to see every page.`;
  return scored
    .map(({ page }) => {
      const heading = page.product
        ? `${page.productTitle}: ${page.title}`
        : page.title;
      return `## ${heading}\n${SITE}${page.url}\n\n${bestSection(page.markdown, terms)}`;
    })
    .join("\n\n---\n\n");
}

function getPage(pages: IndexedPage[], input: string): string | undefined {
  let path = input
    .trim()
    .replace(/^https?:\/\/[^/]+/, "")
    .replace(/[?#].*$/, "");
  path = `/${path.replace(/^\/+|\/+$/g, "")}/`.replace(/^\/\/$/, "/");
  return pages.find((page) => page.url === path)?.markdown;
}

function listDocs(pages: IndexedPage[], product?: string): string {
  const groups = new Map<string, IndexedPage[]>();
  for (const page of pages) {
    if (product && page.product !== product) continue;
    const key = page.productTitle || "PandaScript Docs";
    groups.set(key, [...(groups.get(key) ?? []), page]);
  }
  if (groups.size === 0)
    return `No product "${product}". Leave product out to list everything.`;
  const isOverview = (page: IndexedPage) => page.url === `/${page.product}/`;
  return [...groups]
    .map(([title, items]) => {
      items.sort((a, b) => Number(isOverview(b)) - Number(isOverview(a)));
      return `# ${title}\n${items.map((page) => `- ${page.title} (${page.url}): ${page.description}`).join("\n")}`;
    })
    .join("\n\n");
}

function stringArg(
  args: Record<string, unknown>,
  name: string,
): string | undefined {
  const value = args[name];
  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : undefined;
}

async function callTool(
  name: string,
  args: Record<string, unknown>,
  env: Env,
  origin: string,
) {
  const pages = await loadPages(env, origin);
  const text = (value: string, isError = false) => ({
    content: [{ type: "text", text: value }],
    isError,
  });

  switch (name) {
    case "search_docs": {
      const query = stringArg(args, "query");
      if (!query) return text("query is required.", true);
      return text(
        searchDocs(pages, query, stringArg(args, "product")?.toLowerCase()),
      );
    }
    case "get_page": {
      const path = stringArg(args, "path");
      if (!path) return text("path is required.", true);
      const markdown = getPage(pages, path);
      return markdown
        ? text(markdown)
        : text(
            `No page at "${path}". Use list_docs or search_docs to find the path.`,
            true,
          );
    }
    case "list_docs":
      return text(listDocs(pages, stringArg(args, "product")?.toLowerCase()));
    default:
      return undefined;
  }
}

async function handleMessage(
  message: JsonRpcRequest,
  env: Env,
  origin: string,
): Promise<object | undefined> {
  // Notifications (no id) get no response.
  if (message.id === undefined || message.id === null) return undefined;
  const reply = (result: object) => ({
    jsonrpc: "2.0",
    id: message.id,
    result,
  });
  const fail = (code: number, errorMessage: string) => ({
    jsonrpc: "2.0",
    id: message.id,
    error: { code, message: errorMessage },
  });

  switch (message.method) {
    case "initialize": {
      const requested = message.params?.protocolVersion;
      const protocolVersion =
        typeof requested === "string" && SUPPORTED_VERSIONS.includes(requested)
          ? requested
          : SUPPORTED_VERSIONS[0];
      return reply({
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: "pandascript-docs",
          title: "PandaScript Docs",
          version: "1.0.0",
          websiteUrl: SITE,
        },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const name = message.params?.name;
      const args = message.params?.arguments;
      if (typeof name !== "string")
        return fail(-32602, "params.name is required");
      const result = await callTool(
        name,
        args && typeof args === "object"
          ? (args as Record<string, unknown>)
          : {},
        env,
        origin,
      );
      return result ? reply(result) : fail(-32602, `Unknown tool: ${name}`);
    }
    default:
      return fail(-32601, `Method not found: ${message.method}`);
  }
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id",
};

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: CORS });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/mcp") return env.ASSETS.fetch(request);

    if (request.method === "OPTIONS")
      return new Response(null, { status: 204, headers: CORS });
    // No server-to-client stream: every answer comes back on the POST.
    if (request.method !== "POST") {
      return new Response(
        "This is an MCP server. Add https://docs.pandascript.dev/mcp to your MCP client.\n",
        {
          status: 405,
          headers: {
            ...CORS,
            Allow: "POST, OPTIONS",
            "Content-Type": "text/plain; charset=utf-8",
          },
        },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json(
        {
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Parse error" },
        },
        400,
      );
    }

    const messages = Array.isArray(body) ? body : [body];
    if (messages.length > MAX_MESSAGES) {
      return json(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: `Send at most ${MAX_MESSAGES} messages at once`,
          },
        },
        400,
      );
    }
    if (
      messages.some(
        (message) =>
          !message ||
          typeof message !== "object" ||
          typeof message.method !== "string",
      )
    ) {
      // A client POSTing a response (to a request we never send) or junk.
      if (
        messages.every(
          (message) =>
            message && typeof message === "object" && !("method" in message),
        )
      ) {
        return new Response(null, { status: 202, headers: CORS });
      }
      return json(
        {
          jsonrpc: "2.0",
          id: null,
          error: { code: -32600, message: "Invalid Request" },
        },
        400,
      );
    }

    const replies = (
      await Promise.all(
        messages.map((message) =>
          handleMessage(message as JsonRpcRequest, env, url.origin),
        ),
      )
    ).filter((reply) => reply !== undefined);
    if (replies.length === 0)
      return new Response(null, { status: 202, headers: CORS });
    return json(Array.isArray(body) ? replies : replies[0]);
  },
};
