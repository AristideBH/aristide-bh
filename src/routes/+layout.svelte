<script lang="ts">
	import { page } from '$app/state';
	// eslint-disable-next-line @typescript-eslint/no-unused-vars -- consent banner is commented out below
	import CookieConsent from '#lib/components/layout/CookieConsent.svelte';
	import Header from '#lib/components/layout/Header.svelte';
	import Main from '#lib/components/layout/Main.svelte';
	import { Toaster } from '#lib/components/ui/sonner/index.ts';
	import { client, type DirectusClient } from '#lib/logic/directus.ts';
	import { UmamiAnalyticsEnv } from '@lukulent/svelte-umami';
	import { ModeWatcher } from 'mode-watcher';
	import { setContext } from 'svelte';
	import '../app.pcss';
	import { SvelteLenis, type Lenis, type OnSetup } from 'svelte-lenis';

	let { children, data } = $props();
	const directus = client(fetch, data.token);
	setContext<DirectusClient>('directus', directus);

	let scrollY = $state(0);
	let heightY = $state(0);
	let percent = $derived((scrollY / heightY) * 100);
	const OgImageUrl = `${data.hostname}/og_thumbnail.png`;

	let lenis = $state<Lenis>();
	let lenisOptions = {
		direction: 'vertical',
		gestureDirection: 'vertical',
		smooth: true,
		wheelMultiplier: 1.25, // distance per wheel/trackpad input
		syncTouch: true, // Lenis drives touch scroll, so its momentum can be tuned
		syncTouchLerp: 0.06, // lower = longer glide after a swipe
		touchInertiaExponent: 1.8, // higher = a fling travels further
		touchMultiplier: 1.2,
		lerp: 0.4, //0..1: higher is closer to native, lower is floatier
		infinite: false,
		autoRaf: true
	};

	// Softer glide when a wheel input would reach the start or end of the page
	const baseLerp = lenisOptions.lerp;
	const edgeLerp = 0.12; // lower = longer, softer arrival
	Object.assign(lenisOptions, {
		virtualScroll: ({ deltaY }: { deltaY: number }) => {
			if (lenis) {
				const target = lenis.targetScroll + deltaY;
				lenis.options.lerp = target <= 0 || target >= lenis.limit ? edgeLerp : baseLerp;
			}
			return true;
		}
	});

	const onSetup: OnSetup = ({ lenis: instance }) => {
		lenis = instance;
	};
</script>

<svelte:head>
	<meta property="og:image" content={OgImageUrl} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:title" content="Aristide Bruneau-Heudes | Portfolio" />
	<meta property="og:description" content="Design graphique & Développement web" />
</svelte:head>

<svelte:window bind:scrollY bind:outerHeight={heightY} />

<!-- UTILITIES -->
<ModeWatcher
	darkClassNames={['dark', 'cc--darkmode']}
	defaultMode="system"
	themeColors={{ dark: 'dark', light: 'light' }}
/>
<Toaster />
<UmamiAnalyticsEnv />

<!-- MARKUP -->
<SvelteLenis root options={lenisOptions} {onSetup}>
	<Main transitionKey={data.pathName} options={{ duration: 100, y: 20, delta: 0 }}>
		{@render children?.()}
	</Main>
</SvelteLenis>

{#if percent > 20 || (page.data.pathName !== '/' && page.data.pathName !== '/maintenance')}
	<Header {lenis} />
{/if}

<!-- {#if !data.global.maintenance_state}
	<CookieConsent />
{/if} -->
