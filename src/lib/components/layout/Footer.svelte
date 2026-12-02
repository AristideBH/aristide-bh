<script lang="ts">
	import { resolve } from '$app/paths';
	import NavItemFragment from '../navigation/NavItemFragment.svelte';
	import { page } from '$app/state';

	const { footerNav: menu } = page.data;
</script>

<footer class="mt-auto bg-background pt-4">
	<div class="small flex flex-wrap items-center justify-between border-t border-foreground/10 py-4">
		<nav class="flex flex-wrap gap-2">
			{#each menu.items as item, i (i)}
				<NavItemFragment {item} class="w-fit grow-0 !text-muted-foreground" />
			{/each}
		</nav>
		<span class="flex flex-wrap gap-2"
			>{#if page.data.token}
				<a href={resolve('profile')}>Profile</a>
				<a href={resolve('logout')} data-sveltekit-preload-data="off">Logout</a>
			{:else}
				<a href={resolve('signin')}>Sign in</a>
				<a href={resolve('login')}>Log in</a>
			{/if}</span
		>
	</div>
</footer>

<style>
	@reference '../../../app.css';

	a,
	span {
		@apply text-muted-foreground;
	}
</style>
