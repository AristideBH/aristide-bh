<script lang="ts">
	import type { Collections } from '#lib/types/client.ts';
	import { YouTube, Vimeo } from 'sveltekit-embed';

	type Props = { content: Collections.Video };
	type VideoLink = {
		service: 'youtube' | 'vimeo';
		id: string;
		autoplay: boolean;
	};

	let { content }: Props = $props();

	const { service, id, autoplay } = content.video_link as VideoLink;
</script>

{#if service === 'youtube'}
	<YouTube youtube_id={id} {autoplay} />
{:else if service === 'vimeo'}
	<Vimeo vimeo_id={id} {autoplay} />
{/if}
