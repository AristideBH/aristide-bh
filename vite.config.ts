import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter({ out: 'build' }),
			// `alias` is deprecated in SvelteKit 3, in favour of package.json subpath imports
			alias: {
				$lib: './src/lib',
				$components: './src/lib/components',
				$types: './src/lib/types',
				$logic: './src/lib/logic'
			},
			inspector: true
		})
	]
});
