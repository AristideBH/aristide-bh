import { defineEnvVars } from '@sveltejs/kit/env';

// Optional variables resolve to an empty string when unset
const optional = (value: string | undefined) => value ?? '';

export const variables = defineEnvVars({
	PUBLIC_SITE_URL: { public: true, static: true },
	PUBLIC_DIRECTUS_URL: { public: true, static: true },
	PUBLIC_COOKIE_DOMAIN: { public: true, static: true },
	PUBLIC_UMAMI_SRC: { public: true, static: true, schema: optional },
	// read at runtime by @lukulent/svelte-umami
	PUBLIC_UMAMI_WEBSITE_ID: { public: true, schema: optional }
});
