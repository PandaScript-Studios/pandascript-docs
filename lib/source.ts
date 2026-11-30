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

export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
  // link to the files under `/llms.mdx`
  renderUrl: (item) => (/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url),
});
