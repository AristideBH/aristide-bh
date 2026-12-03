// Requests the main routes of a running site and fails on anything but a 200,
// then logs in and expects the session cookie.
// Usage: pnpm smoke http://localhost:3000   (backend: `pnpm mock`)
const baseUrl = process.argv[2] ?? 'http://localhost:3000';

const routes = ['/', '/projets/demo', '/test', '/login', '/signin', '/api/sitemap.xml'];

let failed = 0;
for (const route of routes) {
	let status;
	try {
		const response = await fetch(new URL(route, baseUrl), {
			redirect: 'manual',
			signal: AbortSignal.timeout(60_000)
		});
		await response.arrayBuffer();
		status = response.status;
	} catch (error) {
		status = error.cause?.code ?? error.name;
	}
	if (status !== 200) failed++;
	console.log(`${status === 200 ? 'ok  ' : 'FAIL'} ${status} ${route}`);
}

console.log(`${routes.length - failed}/${routes.length} routes ok`);

let login;
try {
	const response = await fetch(new URL('/login', baseUrl), {
		method: 'POST',
		redirect: 'manual',
		headers: { origin: new URL(baseUrl).origin, accept: 'text/html' },
		body: new URLSearchParams({ email: 'test@example.com', password: 'smoke-password' }),
		signal: AbortSignal.timeout(60_000)
	});
	await response.arrayBuffer();
	const cookie = response.headers.getSetCookie().some((value) => value.startsWith('access_token='));
	login = cookie ? 'ok' : `${response.status} without access_token cookie`;
} catch (error) {
	login = error.cause?.code ?? error.name;
}
if (login !== 'ok') failed++;
console.log(`${login === 'ok' ? 'ok  ' : 'FAIL'} login: ${login}`);
process.exitCode = failed ? 1 : 0;
