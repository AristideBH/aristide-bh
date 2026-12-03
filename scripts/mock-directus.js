// Fake Directus API for local smoke tests: no real backend or token needed.
// Usage: pnpm mock, then run the site with PUBLIC_DIRECTUS_URL=http://localhost:8055
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const port = Number(process.env.MOCK_PORT ?? 8055);
const picture = readFileSync(new URL('../static/og_thumbnail.png', import.meta.url));
const date = '2026-01-02T00:00:00Z';
const paragraph = `<p>${'Texte de test. '.repeat(80)}</p>`;

const files = {
	img1: { id: 'img1', title: 'Image', width: 1200, height: 630, type: 'image/png' },
	vid1: { id: 'vid1', title: 'Video', width: 1280, height: 720, type: 'video/mp4' }
};

const link = (id, label, url) => ({ id, label, type: 'url', url, children: [] });
const menu = {
	items: [
		link(1, 'Accueil', '/'),
		{
			id: 2,
			label: 'Plus',
			type: 'list',
			children: [
				link(3, 'Test', '/test'),
				{ id: 4, label: 'Sous-menu', type: 'list', children: [link(5, 'Projet', '/projets/demo')] }
			]
		}
	]
};

const project = {
	slug: 'demo',
	title: 'Projet de test',
	subtitle: 'Un sous-titre',
	description: paragraph,
	site_url: 'https://example.com',
	status: 'published',
	date_updated: date,
	seo: { title: 'Projet de test' },
	thumbnail: { id: 'img1' },
	tags: [{ tags_id: { title: 'Design' } }],
	gallery: [{ directus_files_id: 'img1' }, { directus_files_id: 'vid1' }]
};

const text = (value) => [{ type: 'text', text: value }];
const block = (id, collection) => ({
	type: 'relation-block',
	attrs: { id, collection, junction: 'editor_nodes' }
});
const blocks = {
	video: { type: 'video', video_link: { service: 'youtube', id: 'aqz-KE-bpKQ', autoplay: false } },
	gallery: {
		type: 'slider',
		images: [{ directus_files_id: 'img1' }, { directus_files_id: 'img1' }]
	}
};

const page = {
	permalink: 'test',
	title: 'Page de test',
	date_updated: date,
	seo: { title: 'Page de test' },
	editor: {
		content: [
			{ type: 'heading', attrs: { level: 1 }, content: text('Titre anime') },
			{ type: 'paragraph', content: text('Un paragraphe.') },
			block('video', 'video'),
			block('gallery', 'gallery')
		]
	}
};

const homepage = {
	date_updated: date,
	img: 'img1',
	presentation: paragraph.repeat(3),
	nudge_project: 'Projets',
	pinned_projects: [project],
	contact_text: paragraph,
	contact_nudge: 'Contact',
	projects_wall: [{ directus_files_id: 'img1' }, { directus_files_id: 'img1' }],
	seo: { title: 'Accueil de test', meta_description: 'Test' }
};

const user = { id: 'user-1', first_name: 'Test', last_name: 'User', email: 'test@example.com' };
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const token = () =>
	`${encode({ alg: 'none' })}.${encode({ id: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })}.mock`;

/** Returns the `data` payload for a path, or `undefined` when unknown. */
function route(path) {
	const [, root, name, id] = path.split('/');
	if (path === '/settings')
		return { maintenance_state: false, project_name: 'Site de test', project_descriptor: 'Mock' };
	if (path === '/auth/login' || path === '/auth/refresh')
		return { access_token: token(), refresh_token: 'mock-refresh', expires: 3_600_000 };
	if (path === '/auth/logout') return {};
	if (root === 'users') return user;
	if (root === 'files') return files[name];
	if (root !== 'items') return undefined;
	if (name === 'menus') return menu;
	if (name === 'homepage') return homepage;
	if (name === 'categories') return [{ tags: [{ title: 'Design' }, { title: 'Web' }], speed: 50 }];
	if (name === 'projets') return [project];
	if (name === 'pages') return [page];
	if (name === 'editor_nodes') return { item: id };
	return blocks[name];
}

createServer(async (request, response) => {
	const path = request.url.split('?')[0];
	response.setHeader('access-control-allow-origin', request.headers.origin ?? '*');
	response.setHeader('access-control-allow-credentials', 'true');
	response.setHeader('access-control-allow-headers', '*');
	if (request.method === 'OPTIONS') return response.writeHead(204).end();

	if (path.startsWith('/assets/img')) {
		return response.writeHead(200, { 'content-type': 'image/png' }).end(picture);
	}

	// like Directus, refuse a login that does not carry both credentials as strings
	if (path === '/auth/login') {
		const chunks = [];
		for await (const chunk of request) chunks.push(chunk);
		const body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
		if (typeof body.email !== 'string' || typeof body.password !== 'string') {
			console.log(request.method, path, 400);
			response.writeHead(400, { 'content-type': 'application/json' });
			return response.end(JSON.stringify({ errors: [{ message: 'Invalid payload' }] }));
		}
	}

	const data = route(path);
	console.log(request.method, path, data === undefined ? 404 : 200);
	response.writeHead(data === undefined ? 404 : 200, { 'content-type': 'application/json' });
	response.end(JSON.stringify(data === undefined ? { errors: [{ message: 'Not found' }] } : { data }));
}).listen(port, () => console.log(`Mock Directus on http://localhost:${port}`));
