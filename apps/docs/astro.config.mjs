// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	integrations: [
		starlight({
			title: 'FSM Engine',
			description: 'Documentation for FSM Engine — a headless TypeScript finite state machine library and visual Svelte 5 editor.',
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/karthik-saiharsh/fsm-engine',
				},
			],
			sidebar: [
				{
					label: 'Getting Started',
					items: [
						{ label: 'Overview', slug: 'getting-started/overview' },
						{ label: 'Installation & Setup', slug: 'getting-started/installation' },
					],
				},
				{
					label: 'Guides',
					items: [
						{ label: 'Visual Web Editor', slug: 'guides/web-editor' },
						{ label: 'Working with DFAs', slug: 'guides/dfa-mode' },
						{ label: 'Working with NFAs', slug: 'guides/nfa-mode' },
						{ label: 'Using @fsm/engine', slug: 'guides/using-the-engine' },
					],
				},
				{
					label: 'Reference',
					autogenerate: { directory: 'reference' },
				},
				{
					label: 'Contributing',
					slug: 'contributing',
				},
			],
		}),
	],
});
