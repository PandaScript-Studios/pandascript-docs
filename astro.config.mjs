// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightSidebarTopics from 'starlight-sidebar-topics';

export default defineConfig({
	site: 'https://docs.pandascript.dev',
	integrations: [
		starlight({
			title: 'PandaScript Docs',
			description: 'Setup guides and reference for PandaScript plugins and services.',
			logo: { src: './src/assets/pandascript-logo.png', alt: 'PandaScript' },
			favicon: '/favicon-32x32.png',
			head: [{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } }],
			customCss: ['./src/styles/fonts.css', './src/styles/theme.css'],
			social: [
				{ icon: 'discord', label: 'Discord', href: 'https://discord.gg/CzJvE4G5cU' },
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/PandaScript-Studios' },
			],
			lastUpdated: true,
			plugins: [
				starlightSidebarTopics(
					[
						{
							label: 'VoiceSentinel',
							link: '/voicesentinel/',
							icon: 'comment-alt',
							items: [
								{ label: 'Overview', link: '/voicesentinel/' },
								{ label: 'Plugin', items: [{ autogenerate: { directory: 'voicesentinel/plugin' } }] },
								{ label: 'Processor', items: [{ autogenerate: { directory: 'voicesentinel/processor' } }] },
							],
						},
						{
							label: 'PandaDuels',
							link: '/pandaduels/',
							icon: 'star',
							badge: { text: 'Free', variant: 'success' },
							items: [{ autogenerate: { directory: 'pandaduels' } }],
						},
					],
					{ exclude: ['/'] },
				),
			],
		}),
	],
});
