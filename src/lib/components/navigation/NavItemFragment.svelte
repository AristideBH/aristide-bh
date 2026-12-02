<script lang="ts">
	import type { Collections } from '#lib/types/client.ts';
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import { page } from '$app/state';

	/** Extra anchor attributes are forwarded, so the link itself can be a dropdown menu item */
	type Props = HTMLAnchorAttributes & {
		item: Collections.MenuItems;
	};

	let { item, class: className, ...rest }: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- CMS menu data: URLs may be external, and resolve() throws on a scheme or a leading // (which a permalink starting with / would produce) -->
{#if item.type === 'url'}
	<a
		{...rest}
		class="{className ?? ''} animate"
		href={item.url}
		target={item.open_in_new_tab ? '_blank' : ''}
		class:active={page.url.pathname === item.url}
	>
		{item.label}
	</a>
{:else if item.type === 'page' && typeof item.page != 'string'}
	<a
		{...rest}
		class="{className ?? ''} animate"
		href="/{item.page?.permalink}"
		class:active={page.url.pathname.replace('/', '') === item.page?.permalink}
	>
		{item.label}
	</a>
{/if}

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	@reference '../../../app.css';

	a {
		@apply z-10 flex w-fit grow font-heading text-foreground hover:no-underline;
	}
	a.active {
		@apply flex flex-nowrap items-center gap-2;
		&::before {
			content: '';
			@apply size-1.5 rounded bg-primary;
		}
	}

	a.top::before {
		content: '';
		@apply scale-0 transition-transform;
	}
	a.top.active {
		@apply relative;
		&::before {
			content: '';
			@apply absolute -bottom-1 right-1/2 mx-auto h-1 w-full max-w-[4px] origin-center translate-x-1/2 translate-y-1/2 scale-100;
		}
	}
</style>
