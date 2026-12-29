import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const { upcoming } = new Function(`${readFileSync(new URL('../public/dates.js', import.meta.url), 'utf8')};return{upcoming}`)();
const now = new Date(2026, 11, 29); // 29 December 2026

test('a trip that starts today or later keeps its date', () => {
	for (const start of ['2026-12-29', '2027-03-10']) assert.deepEqual(upcoming(start, now), { start, note: '' });
});
test('a trip whose start date has passed moves to the same month and says so', () => {
	assert.deepEqual(upcoming('2026-10-14', now), {
		start: '2027-10-02',
		note: 'The start date, Wed 14 Oct 2026, has passed. We moved it to Sat 2 Oct 2027.',
	});
});
