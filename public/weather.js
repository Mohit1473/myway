// Daily forecast from Open-Meteo (free, no key, CC BY 4.0). It reaches 16 days ahead, today included.
const WX_DAYS = 16;

const wxWord = (c) =>
	c === 0 ? 'Sunny' : c <= 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain'
	: c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : c <= 86 ? 'Snow showers' : 'Storms';

const wxUrl = (places) =>
	`https://api.open-meteo.com/v1/forecast?latitude=${places.map((p) => p.la)}&longitude=${places.map((p) => p.lo)}` +
	`&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=${WX_DAYS}`;

// { melb: { '2027-01-02': { text, tip } } }. Days with missing numbers are left out.
const wxRead = (places, data) => {
	const out = {};
	[].concat(data).forEach((r, i) => {
		const days = (out[places[i].id] = {});
		const { time, weather_code: code, temperature_2m_max: hi, temperature_2m_min: lo, precipitation_probability_max: wet } = r.daily;
		time.forEach((date, k) => {
			if (code[k] == null || hi[k] == null || lo[k] == null) return;
			const rain = wet[k] == null ? '' : `, ${wet[k]}% chance of rain`;
			const tip = hi[k] >= 35 ? 'Very hot: go early and carry water.' : code[k] >= 95 ? 'Storms possible: check warnings first.' : wet[k] >= 70 ? 'Pack a raincoat.' : '';
			days[date] = { text: `${wxWord(code[k])}, ${Math.round(lo[k])} to ${Math.round(hi[k])}°C${rain}`, tip };
		});
	});
	return out;
};

// Asked for once a visit. After a failure the next redraw may try again.
let wxAsked;
const getWeather = (places) =>
	(wxAsked ??= fetch(wxUrl(places), { signal: AbortSignal.timeout(8000) })
		.then((r) => (r.ok ? r.json() : Promise.reject(new Error(`weather ${r.status}`))))
		.then((d) => wxRead(places, d))
		.catch((e) => {
			wxAsked = undefined;
			throw e;
		}));
