import { llms, loader, type LoaderPlugin } from 'fumadocs-core/source';
import { createElement } from 'react';
import { docsRoute } from './shared';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

// meta.json "icon" names a product icon in public/icons, shown in the product switcher.
function productIcon<T extends { icon?: unknown }>(node: T): T {
  if (typeof node.icon === 'string') {
    // Fixed size: the sidebar only sizes <svg> icons, so a percentage-sized <img> grows to its natural width there.
    node.icon = createElement('img', {
      src: `/icons/${node.icon}.svg`,
      alt: '',
      width: 16,
      height: 16,
      style: { imageRendering: 'pixelated', width: '1rem', height: '1rem', objectFit: 'contain', flexShrink: 0 },
    });
  }
  return node;
}

const productIcons: LoaderPlugin = {
  name: 'pandascript:product-icons',
  transformPageTree: { file: productIcon, folder: productIcon, separator: productIcon },
};

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [productIcons],
});

const calloutLabels: Record<string, string> = { warn: 'Warning', error: 'Danger', idea: 'Tip', success: 'Tip' };

// The processed MDX still has heading anchors ("## Setup [#setup]") and component tags. Agents read plain
// Markdown better, so turn those into Markdown. Code blocks are left exactly as written.
function toPlainMarkdown(markdown: string): string {
  return markdown
    .split(/(^[ \t]*```[\s\S]*?^[ \t]*```)/m)
    .map((part, index) => {
      // split() puts the captured code blocks at the odd indexes.
      if (index % 2 === 1) return part;
      return part
        .replace(/^(#{1,6} .+?) \[#[^\]\s]+\]$/gm, '$1')
        .replace(/<Card\b([^>]*)>\s*([\s\S]*?)\s*<\/Card>/g, (_match, attributes: string, body: string) => {
          const title = /title="([^"]*)"/.exec(attributes)?.[1] ?? '';
          const href = /href="([^"]*)"/.exec(attributes)?.[1];
          const link = href ? `[${title}](${href})` : title;
          return body ? `- ${link}: ${body.replace(/\s*\n\s*/g, ' ')}` : `- ${link}`;
        })
        .replace(/<Callout\b([^>]*)>/g, (_match, attributes: string) => {
          const type = /type="([^"]*)"/.exec(attributes)?.[1] ?? '';
          const title = /title="([^"]*)"/.exec(attributes)?.[1];
          return `**${title ?? calloutLabels[type] ?? 'Note'}:**`;
        })
        .replace(/<Tab value="([^"]*)">/g, '**$1**')
        .replace(/^[ \t]*<\/?(Cards|Steps|Step|Tabs|Tab|Callout|ConfigBuilder|ProcessorBuilder)\b[^>]*>[ \t]*$/gm, '')
        // A label joins the callout's first line only when that line is plain text, not a list, table or code.
        .replace(/^(\*\*[^*\n]+:\*\*)\n+(?=[^\s\-*+|>`#\d])/gm, '$1 ')
        .replace(/\n{3,}/g, '\n\n');
    })
    .join('');
}

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${toPlainMarkdown(await page.data.getText('processed'))}`,
  // link to the files under `/llms.mdx`
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url),
});
