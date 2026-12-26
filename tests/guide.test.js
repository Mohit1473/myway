import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const { GUIDE, HOTELS, MORE, DAY } = new Function(`${readFileSync(new URL('../public/guide.js', import.meta.url), 'utf8')};return{GUIDE,HOTELS,MORE,DAY}`)();
const acts = Object.values(GUIDE).flatMap((g) => [...g.acts, ...(g.later?.acts ?? [])]);

test('every place has stays, hotels, extra places and a photo', () => {
	for (const [id, g] of Object.entries(GUIDE)) {
		assert.equal(g.stay.length, 3, id);
		assert.ok(HOTELS[id].length && MORE[id].length, id);
		assert.ok(existsSync(new URL(`../public/img/${id}.jpg`, import.meta.url)), id);
	}
});
test('every stop lists at most three popular restaurants', () => {
	for (const [id, g] of Object.entries(GUIDE)) assert.ok(g.eat.length <= 3, id);
});
test('hotels have a rating from 3 to 5 stars and a price', () => {
	for (const h of Object.values(HOTELS).flat()) assert.ok([3, 4, 5].includes(h[0]) && h[3] > 0, h[1]);
});
test('activities have a sensible time, length and price', () => {
	for (const a of acts) assert.ok(a[1] >= 4 && a[2] > 0 && a[1] + a[2] <= 24 && a[3] >= 0 && 'maqfe'.includes(a[4]), a[0]);
});
test('every full-day or weekend trip is broken into stops, in time order', () => {
	const full = acts.filter((a) => a[4] === 'f' || a[6]?.max);
	assert.deepEqual(full.map((a) => a[0]).sort(), Object.keys(DAY).sort());
	for (const a of full)
		for (let month = 1; month <= 12; month++) {
			const d = DAY[a[0]];
			const plan = typeof d === 'function' ? d(month) : { start: a[1], stops: d };
			let t = plan.start;
			for (const [at, name] of plan.stops) {
				assert.ok(at > t, `${a[0]}: ${name}`);
				t = at;
			}
			assert.ok(t < plan.start + a[2], a[0]);
		}
});
test('date rules on activities are well formed', () => {
	const iso = /^\d{4}-\d{2}-\d{2}$/;
	for (const a of acts) {
		if (a[6]?.fee) assert.ok(iso.test(a[6].fee[0]) && a[6].fee[1] > 0, a[0]);
		for (const [from, to] of a[6]?.shut ?? []) assert.ok(iso.test(from) && iso.test(to) && from <= to, a[0]);
	}
});
