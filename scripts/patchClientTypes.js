import { readFileSync, writeFileSync } from 'fs';

// `@indirectus/cli` is built against `@directus/sdk` 17, so the list of non-command
// SDK exports it generates lacks the ones added since. Add them back after generation.
const missingExports = ['isDirectusError'];

const excludedBlock = /(const excludedDirectusCommands\b[\s\S]*?)(\r?\n\} as const;)/;

const comment = /[ \t]*\/\*\*(?:(?!\*\/)[\s\S])*?\*\/\s*/.source;
const obsolete = [
	// The generator declares system collections without custom fields as `{}`. A string
	// is assignable to `{}`, so the SDK takes every string field for a relation and
	// types it as `null`. Without the entry, the SDK uses its built-in collection.
	new RegExp(comment + /directus_\w+: \{\}\[\];(\r?\n)*/.source, 'g'),
	// The SDK no longer has webhooks.
	new RegExp(comment + /export type DirectusWebhook\b[^;]*;(\r?\n)*/.source),
	/: T extends Directus\.DirectusWebhook<any>\s*\? Directus\.DirectusWebhook<Schema>\s*(?=:)/
];

export function patchClientTypes(file) {
	const source = readFileSync(file, 'utf8');

	if (!excludedBlock.test(source)) {
		throw new Error(`excludedDirectusCommands not found in ${file}`);
	}

	const cleaned = obsolete.reduce((text, pattern) => text.replace(pattern, ''), source);

	const patched = cleaned.replace(excludedBlock, (_, body, end) => {
		const eol = end.startsWith('\r\n') ? '\r\n' : '\n';
		const lines = missingExports
			.filter((name) => !new RegExp(`\\b${name}\\b`).test(body))
			.map((name) => `${eol}  ["${name}"]: true,`);

		return body + lines.join('') + end;
	});

	writeFileSync(file, patched);
}
