<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { dirhover } from '@arisbh/dirhover-svelte';

	const status = structuredClone(page.status);

	const errorChars = $derived(status?.toString().split('') || []);
</script>

<section class="flex flex-row gap-1">

	{#each errorChars as char, i (i)}
		<span class="fluid-size-36-72 text-9xl font-light font-heading bg-foreground text-background transition-colors duration-150 hover:text-foreground" 
	{@attach dirhover({
				childClass:
					'!fluid-size-36-72 grid place-items-center group-hover:fill-white',
				curtainClass: '!bg-primary'
			})}>
		{char}
	</span>
	{/each}
</section>

<section class="flex flex-col">
	<p class="lead text-balance">
		Cette page semble ne pas exister !<br /> Reprenez depuis la <a href={resolve('/')}> page d'accueil</a>.
	</p>

	
</section>

