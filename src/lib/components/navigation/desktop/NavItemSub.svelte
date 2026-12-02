<script lang="ts">
	import type { Collections } from '#lib/types/client.ts';

	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import NavItemFragment from '../NavItemFragment.svelte';
	import NavItemSub from './NavItemSub.svelte';

	type Props = {
		item: Collections.MenuItems;
	};

	let { item }: Props = $props();
	let { label, children } = item;
</script>

<DropdownMenu.Sub>
	<DropdownMenu.SubTrigger class="gap-2">
		{label}
	</DropdownMenu.SubTrigger>
	<DropdownMenu.SubContent>
		{#each children as entry, i (i)}
			{#if entry.type === 'list'}
				<NavItemSub item={entry} />
			{:else}
				<DropdownMenu.Item class="!w-full cursor-pointer no-underline">
					{#snippet child({ props })}
						<NavItemFragment item={entry} {...props} />
					{/snippet}
				</DropdownMenu.Item>
			{/if}
		{/each}
	</DropdownMenu.SubContent>
</DropdownMenu.Sub>
