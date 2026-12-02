<script lang="ts">
	import { browser } from '$app/env';
	import Image from '#lib/components/image/Image.svelte';
	import ContactMarquee from '#lib/components/layout/ContactMarquee.svelte';
	import Section from '#lib/components/layout/Section.svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { formatText } from '#lib/logic/strings.ts';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import Gallery from './Gallery.svelte';
	import Marqueeck from '@arisbh/marqueeck';
	import { dirhover } from '@arisbh/dirhover-svelte';

	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the load can return undefined, which this template does not narrow
	let { data }: { data: PageData | Record<string, any> } = $props();
	let { project, gallery } = data;

	let subtitle = $state('');
	let description = $state('');
	if (browser) {
		onMount(() => {
			const rawAbout = project?.description as string;
			description = formatText(rawAbout);
			const rawSubtitle = project?.subtitle as string;
			subtitle = formatText(rawSubtitle);
		});
	}
</script>

<svelte:head>
	<title>{project?.seo?.title ? project?.seo?.title : 'Projet'} | Aristide BH</title>
	<meta
		name="description"
		content={project?.seo?.meta_description
			? project?.seo?.meta_description
			: 'Découvrir ce projet'}
	/>
</svelte:head>

<Section content={{ template: 'inherit-main' }}>
	<Image
		item={project?.thumbnail as string}
		loading="eager"
		class="max-h-[45vh] min-h-[25rem] rounded-t-none"
	/>
	<div class="block-wrapper col-span-full flex flex-col gap-8">
		<hgroup class="flex flex-col gap-4 md:flex-row">
			<span>
				<h1 style="--wght: 500;">{project?.title}</h1>
				<!-- eslint-disable-next-line svelte/no-at-html-tags -- rich text authored in our CMS -->
				<p class="text-balance font-mono italic text-primary">{@html subtitle}</p>
			</span>
			{#if project.site_url}
				<div class="block-wrapper z-40 col-start-3 h-fit w-fit md:ms-auto md:self-end">
					<Button
						href={project.site_url}
						size="lg"
						target="_blank"
						class="flex w-full"
						{@attach dirhover({
							childClass: 'flex item-center justify-center ',
							curtainClass: '!bg-primary-100',
							parentClass: 'p-3'
						})}
					>
						Voir le site
						<ExternalLink class="ml-2 size-4" />
					</Button>
				</div>
			{/if}
		</hgroup>
		{#if project.tags?.length}
			<Marqueeck
				class="rounded-full"
				extend={false}
				--marqueeck-padding-y="0px"
				--marqueeck-bg-color="transparent"
				options={{ gap: 12, direction: 'left', speed: 20, hoverSpeed: 0 }}
			>
				{#each project.tags as tag, i (i)}
					<Badge variant="secondary" class="pointer-events-none">{tag.tags_id.title}</Badge>
				{/each}
			</Marqueeck>
		{/if}
	</div>
	{#if project.description}
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- rich text authored in our CMS -->
		<div class="block-wrapper !col-auto">{@html description}</div>
	{/if}
</Section>

{#if project.gallery?.length}
	<Gallery items={gallery}></Gallery>
{/if}

<Section content={{ width: 'full-width' }} class="z-40 pb-20">
	<p class="lead pb-8">
		Ce projet vous a plu ? Vous avez un projet similaire (ou pas) en tête ?
		<br />
		N'hésitez pas à me contacter !
	</p>
	<ContactMarquee />
</Section>

<style>
	:global(p + p) {
		margin-top: 0.65em;
	}
</style>
