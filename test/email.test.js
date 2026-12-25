import assert from 'node:assert/strict';
import { test } from 'node:test';
import server from '../src/index.js';
import { notify } from '../src/email.js';

const env = { RESEND_API_KEY: 'test', MAIL_TO: 'owner@example.com' };
const e = { name: 'Asha\nBcc: x@example.com', email: 'asha@example.com', country: 'India', topic: 'Itinerary', message: '<b>Hello</b>\nTwo lines' };

test('the owner gets a plain text copy they can reply to', async () => {
	let sent;
	assert.equal(await notify(env, e, async (url, o) => ((sent = { url, ...JSON.parse(o.body) }), new Response('{}'))), true);
	assert.equal(sent.url, 'https://api.resend.com/emails');
	assert.deepEqual(sent.to, ['owner@example.com']);
	assert.equal(sent.reply_to, 'asha@example.com');
	assert.equal(sent.subject, 'MyWay: Itinerary from Asha Bcc: x@example.com');
	assert.ok(sent.text.includes(e.message) && !('html' in sent));
});
test('no key means no email, and a failed email never throws', async (t) => {
	t.mock.method(console, 'error', () => {});
	assert.equal(await notify({}, e, () => assert.fail('should not send')), false);
	assert.equal(await notify(env, e, async () => new Response('', { status: 403 })), false);
	assert.equal(await notify(env, e, async () => { throw new Error('offline'); }), false);
});
test('a message is saved before it is emailed, and still accepted if the email fails', async (t) => {
	t.mock.method(console, 'error', () => {});
	const log = [];
	t.mock.method(globalThis, 'fetch', async () => (log.push('email'), new Response('', { status: 500 })));
	const DB = { prepare: (sql) => ({ bind: () => ({ first: async () => ({ n: 1 }), run: async () => log.push(sql.startsWith('INSERT INTO enquiries') ? 'saved' : '?') }) }) };
	const later = [];
	const req = new Request('https://myway.example/api/enquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...e, name: 'Asha' }) });
	const res = await server.fetch(req, { ...env, DB }, { waitUntil: (p) => later.push(p) });
	await Promise.all(later);
	assert.equal(res.status, 201);
	assert.deepEqual(log, ['saved', 'email']);
});
