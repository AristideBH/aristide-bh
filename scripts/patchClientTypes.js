import { readFileSync, writeFileSync } from 'fs';

// `@indirectus/cli` is built against `@directus/sdk` 17, so the list of non-command
// SDK exports it generates lacks the ones added since. Add them back after generation.
const missingExports = ['isDirectusError'];

const excludedBlock = /(const excludedDirectusCommands\b[\s\S]*?)(\r?\n\} as const;)/;

export function patchClientTypes(file) {
	const source = readFileSync(file, 'utf8');

	if (!excludedBlock.test(source)) {
		throw new Error(`excludedDirectusCommands not found in ${file}`);
	}

	const patched = source.replace(excludedBlock, (_, body, end) => {
		const eol = end.startsWith('\r\n') ? '\r\n' : '\n';
		const lines = missingExports
			.filter((name) => !new RegExp(`\\b${name}\\b`).test(body))
			.map((name) => `${eol}  ["${name}"]: true,`);

		return body + lines.join('') + end;
	});

	writeFileSync(file, patched);
}
