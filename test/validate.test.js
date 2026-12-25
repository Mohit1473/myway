import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { enquiry, trip } from '../src/validate.js';

const E = { name: ' Asha ', email: 'asha@example.com', country: 'India', topic: 'A place', message: 'Hello' };
const T = { who: 'couple', pace: 'full', tier: 'mid', from: 'Melbourne', start: '2027-01-02', days: 6, bud: 3000, nocar: false, like: ['food'], first: null, stops: ['melb'], hotel: { melb: 'Grand Hyatt Melbourne' } };

test('a good enquiry is trimmed and kept', () => assert.equal(enquiry(E).name, 'Asha'));
test('bad enquiries are refused', () => {
	for (const x of [{ name: '' }, { email: 'nope' }, { message: '   ' }, { message: 'x'.repeat(20001) }, { name: 5 }]) assert.throws(() => enquiry({ ...E, ...x }));
	for (const x of [null, [], 'hi']) assert.throws(() => enquiry(x));
});
test('a good trip comes back the same', () => assert.deepEqual(trip(T), T));
test('unknown extras in a trip are dropped', () => assert.equal('email' in trip({ ...T, email: 'a@b.co' }), false));
test('bad trips are refused', () => {
	for (const x of [{ stops: [] }, { stops: ['mars'] }, { stops: ['melb', 'melb'] }, { days: 99 }, { days: 2.5 }, { start: '2027-02-30' }, { from: 'Paris' }, { like: 'food' }, { hotel: { mars: 'x' } }, { who: '<b>' }]) assert.throws(() => trip({ ...T, ...x }), JSON.stringify(x));
});
test('every place in the guide can be saved', () => {
	const { GUIDE, HOTELS } = new Function(`${readFileSync(new URL('../public/guide.js', import.meta.url), 'utf8')};return{GUIDE,HOTELS}`)();
	for (const id of Object.keys(GUIDE)) for (const h of HOTELS[id]) trip({ ...T, stops: [id], hotel: { [id]: h[1] } });
});
