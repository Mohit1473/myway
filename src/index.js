// MyWay server. Static files come from public/ and never reach this code; only /api/* does.
import { notify } from './email.js';
import { Bad, enquiry, trip } from './validate.js';

const LIMITS = { enquiries: 5, trips: 30 }; // per visitor per day
const MAX_BYTES = 64 * 1024;

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

async function readJson(request) {
	if (!(request.headers.get('content-type') || '').startsWith('application/json')) throw new Bad('We could not read that request.');
	const body = await request.arrayBuffer();
	if (body.byteLength > MAX_BYTES) throw new Bad('That is too long to send.');
	try {
		return JSON.parse(new TextDecoder().decode(body));
	} catch {
		throw new Bad('We could not read that request.');
	}
}

// true if this visitor is still under today's limit. The IP address itself is never stored.
async function underLimit(request, env, kind) {
	const day = new Date().toISOString().slice(0, 10);
	const raw = `${env.HASH_SALT || 'myway'}|${kind}|${day}|${request.headers.get('cf-connecting-ip') || 'local'}`;
	const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
	const key = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
	const row = await env.DB.prepare('INSERT INTO hits (key, day, n) VALUES (?, ?, 1) ON CONFLICT (key) DO UPDATE SET n = n + 1 RETURNING n').bind(key, day).first();
	return row.n <= LIMITS[kind];
}

const newId = () => {
	const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
	let id = '';
	while (id.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && id.length < 12) id += abc[b % 31];
	return id;
};

async function addEnquiry(request, env, ctx) {
	const input = await readJson(request);
	if (input?.website) return json({ ok: true }, 201); // hidden box: only bots fill it in
	const e = enquiry(input);
	if (!(await underLimit(request, env, 'enquiries'))) return json({ error: 'You have sent a few messages today. Please try again tomorrow.' }, 429);
	await env.DB.prepare('INSERT INTO enquiries (name, email, country, topic, message) VALUES (?, ?, ?, ?, ?)').bind(e.name, e.email, e.country, e.topic, e.message).run();
	ctx.waitUntil(notify(env, e)); // after the reply, so the visitor never waits for it
	return json({ ok: true }, 201);
}

async function addTrip(request, env) {
	const plan = trip(await readJson(request));
	if (!(await underLimit(request, env, 'trips'))) return json({ error: 'You have saved a lot of trips today. Please try again tomorrow.' }, 429);
	const id = newId();
	await env.DB.prepare('INSERT INTO trips (id, plan) VALUES (?, ?)').bind(id, JSON.stringify(plan)).run();
	return json({ id }, 201);
}

async function getTrip(id, env) {
	const row = await env.DB.prepare('SELECT plan FROM trips WHERE id = ?').bind(id).first();
	return row ? json({ trip: JSON.parse(row.plan) }) : json({ error: 'We could not find that trip. The link may be old or mistyped.' }, 404);
}

export default {
	async fetch(request, env, ctx) {
		const { pathname, origin } = new URL(request.url);
		const from = request.headers.get('origin');
		try {
			if (request.method === 'POST' && from && from !== origin) return json({ error: 'Not allowed.' }, 403);
			if (pathname === '/api/enquiries' && request.method === 'POST') return await addEnquiry(request, env, ctx);
			if (pathname === '/api/trips' && request.method === 'POST') return await addTrip(request, env);
			const found = pathname.match(/^\/api\/trips\/([a-z0-9]{1,40})$/);
			if (found && request.method === 'GET') return await getTrip(found[1], env);
			return json({ error: 'Not found.' }, 404);
		} catch (err) {
			if (err instanceof Bad) return json({ error: err.message }, 400);
			console.error(err);
			return json({ error: 'Something went wrong on our side. Please try again later.' }, 500);
		}
	},
	// runs once a day, see "triggers" in wrangler.jsonc
	async scheduled(event, env) {
		await env.DB.batch([
			env.DB.prepare("DELETE FROM enquiries WHERE created_at < datetime('now', '-6 months')"),
			env.DB.prepare("DELETE FROM trips WHERE created_at < datetime('now', '-1 year')"),
			env.DB.prepare("DELETE FROM hits WHERE day < date('now')"),
		]);
	},
};
