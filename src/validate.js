// Checks on everything visitors send. Each function returns clean data or throws Bad with a message to show them.
export class Bad extends Error {}

const PLACES = ['syd', 'blue', 'snow', 'reef', 'kaka', 'red', 'ning', 'marg', 'kang', 'road', 'melb', 'tas'];
const CITIES = ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Darwin', 'Hobart', 'Canberra'];
const LIKES = ['beach', 'wildlife', 'hike', 'food', 'culture', 'snow'];

const text = (v, label, max) => {
	const s = typeof v === 'string' ? v.trim() : '';
	if (!s) throw new Bad(`Please fill in your ${label}.`);
	if (s.length > max) throw new Bad(`Your ${label} is too long. Keep it under ${max.toLocaleString('en-AU')} characters.`);
	return s;
};
const pick = (v, list) => {
	if (!list.includes(v)) throw new Bad('That trip has a setting we do not recognise.');
	return v;
};
const whole = (v, min, max) => {
	if (!Number.isInteger(v) || v < min || v > max) throw new Bad('That trip has a number out of range.');
	return v;
};
const listOf = (v, list) => {
	if (!Array.isArray(v) || v.length > list.length || new Set(v).size !== v.length) throw new Bad('That trip has a list we cannot read.');
	return v.map((x) => pick(x, list));
};
const realDate = (v) => {
	const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T00:00:00Z`) : null;
	if (!d || Number.isNaN(+d) || d.toISOString().slice(0, 10) !== v) throw new Bad('That trip has a date we cannot read.');
	return v;
};
const object = (v) => {
	if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Bad('We could not read that request.');
	return v;
};

export function enquiry(input) {
	const d = object(input);
	const email = text(d.email, 'email', 254);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Bad('Please check your email address.');
	return {
		name: text(d.name, 'name', 100),
		email,
		country: text(d.country, 'country', 60),
		topic: text(d.topic, 'topic', 60),
		message: text(d.message, 'message', 20000),
	};
}

export function trip(input) {
	const d = object(input);
	const stops = listOf(d.stops, PLACES);
	if (!stops.length) throw new Bad('Add at least one place before saving.');
	const hotel = {};
	for (const [place, name] of Object.entries(object(d.hotel ?? {}))) {
		pick(place, PLACES);
		if (typeof name !== 'string' || !name || name.length > 80) throw new Bad('That trip has a hotel we cannot read.');
		hotel[place] = name;
	}
	return {
		who: pick(d.who, ['solo', 'couple', 'family', 'friends']),
		pace: pick(d.pace, ['easy', 'full']),
		tier: pick(d.tier, ['low', 'mid', 'top']),
		from: pick(d.from, CITIES),
		start: realDate(d.start),
		days: whole(d.days, 1, 28),
		bud: whole(d.bud, 0, 100000),
		nocar: d.nocar === true,
		like: listOf(d.like, LIKES),
		first: d.first == null ? null : pick(d.first, PLACES),
		stops,
		hotel,
	};
}
