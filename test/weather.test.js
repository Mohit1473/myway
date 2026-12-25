import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const load = (fetch) => new Function('fetch', `${readFileSync(new URL('../public/weather.js', import.meta.url), 'utf8')};return{wxUrl,wxRead,wxWord,getWeather}`)(fetch);
const places = [{ id: 'melb', la: -37.81, lo: 144.96 }, { id: 'syd', la: -33.87, lo: 151.21 }];
const reply = (code, hi, lo, wet) => ({ daily: { time: ['2027-01-02'], weather_code: [code], temperature_2m_max: [hi], temperature_2m_min: [lo], precipitation_probability_max: [wet] } });

test('forecasts are matched to the right place and date', () => {
	const w = load().wxRead(places, [reply(0, 22.0, 11.9, 0), reply(81, 25.6, 18.7, 80)]);
	assert.deepEqual(w.melb['2027-01-02'], { text: 'Sunny, 12 to 22°C, 0% chance of rain', tip: '' });
	assert.deepEqual(w.syd['2027-01-02'], { text: 'Showers, 19 to 26°C, 80% chance of rain', tip: 'Pack a raincoat.' });
});
test('hot days get a warning and missing numbers are left out', () => {
	const { wxRead } = load();
	assert.match(wxRead(places, reply(2, 38.3, 13.7, 25)).melb['2027-01-02'].tip, /Very hot/);
	assert.deepEqual(wxRead(places, reply(null, null, null, null)).melb, {});
	assert.equal(wxRead(places, reply(3, 20, 10, null)).melb['2027-01-02'].text, 'Cloudy, 10 to 20°C');
});
test('the forecast is asked for once, and again only after a failure', async () => {
	let n = 0;
	const { getWeather } = load(async () => (++n === 1 ? { ok: false, status: 500 } : { ok: true, json: async () => [reply(0, 22, 12, 0), reply(0, 22, 12, 0)] }));
	await assert.rejects(getWeather(places));
	await getWeather(places);
	await getWeather(places);
	assert.equal(n, 2);
});
