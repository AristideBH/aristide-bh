<script lang="ts">
	import type { CustomDirectusFile } from '#lib/logic/directus.ts';
	import type { Types } from '#lib/types/client.ts';
	type Props = {
		item: CustomDirectusFile | Types.Optional<string>;
		class?: string;
		style?: string;
	};

	import { onMount } from 'svelte';
	import { getVideoUrl } from '.';
	import { browser } from '$app/env';
	import '../../style/plyr.css';

	onMount(async () => {
		if (browser) {
			const module = await import('plyr');
			const Plyr = module.default;
			new Plyr('.js-player', {
				controls: ['play-large', 'fullscreen', 'progress'],
				autopause: true,
				resetOnEnd: true
			});
		}
	});

	let { item, class: className, style }: Props = $props();
	let id = typeof item === 'string' ? item : item?.id;
	let url = $derived(getVideoUrl(id!));
</script>

<div class="video rounded {className ?? ''}" {style}>
	<video playsinline controls muted class="js-player cursor-pointer object-cover">
		<source src={url} type="video/mp4" />
	</video>
</div>

<style>
	:global(:root) {
		--plyr-color-main: hsl(var(--primary));
		--plyr-control-spacing: 24px;
	}
	:global(.plyr--video .plyr__control:hover) {
		--plyr-control-spacing: 28px;
	}

	:global(.plyr) {
		border-radius: 0.25rem;
	}
</style>
