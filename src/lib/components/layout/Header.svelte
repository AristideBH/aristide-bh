<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { Button } from '#lib/components/ui/button/index.ts';
	import Logo from '#lib/components/layout/Logo.svelte';
	import Navigation from '#lib/components/navigation/Navigation.svelte';
	import { loading } from '#lib/logic/pageLoading.svelte.ts';
	import { clipPath } from '#lib/logic/transition.ts';
	import { quartOut } from 'svelte/easing';
	import LoadingBar from './LoadingBar.svelte';
	import { dirhover } from '@arisbh/dirhover-svelte';
	import GradientBlur from '#lib/components/layout/GradientBlur.svelte';

	import type { Lenis } from 'svelte-lenis';

	let { project_name, project_descriptor } = page.data.global;
	let { lenis }: { lenis?: Lenis } = $props();

	const handleClick = (e: MouseEvent) => {
		e.preventDefault();
		if (page.data.pathName === '/' && lenis) {
			lenis.scrollTo(0, { duration: 0.5, lerp: 0.5 });
		} else {
			// navigate to the page set via the href on the the anchor tag
			const target = e.target as HTMLElement;
			// target is an absolute anchor URL, which resolve() rejects
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			goto((target.parentElement as HTMLAnchorElement)?.href || '/');
		}
	};
</script>

<header
	class="sticky bottom-0 z-50 mt-auto py-6"
	transition:clipPath={{ direction: 'DOWN', duration: 400, easing: quartOut }}
>
	<GradientBlur />
	<div class="z-50 flex items-center justify-between">
		<div class="flex items-center gap-4">
			<Button href="/" title="Page d'accueil" class="p-0" onclick={handleClick}>
				<Logo
					class="group select-none bg-white transition-colors"
					padding={true}
					{@attach dirhover({
						childClass: '!size-10 flex item-center justify-center group-hover:fill-white',
						curtainClass: '!bg-primary'
					})}
				/>
			</Button>
			<p class="leading-4">
				<span class="hidden font-heading text-2xl font-extrabold sm:flex">{project_name}</span>
				<span class="small hidden font-mono italic text-primary sm:block">{project_descriptor}</span
				>
			</p>
		</div>
		<Navigation />
	</div>
	{#if $loading}
		<LoadingBar />
	{/if}
</header>
