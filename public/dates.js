// Dates are kept as text (2027-01-02) and read in the visitor's own time zone.
const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ymd = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const day = (s) => {
	const [y, m, d] = s.split('-');
	return new Date(+y, m - 1, +d);
};
const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const today = plus(new Date(), 0);
const nice = (d) => `${DW[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()].slice(0, 3)}`;

// The next time a month comes around: its first Saturday, or the day given.
const startIn = (m, on = 0, now = today) => {
	for (let y = now.getFullYear(); ; y++) {
		let d = new Date(y, m - 1, on || 1);
		if (!on) while (d.getDay() !== 6) d = plus(d, 1);
		if (d > now) return d;
	}
};

// A trip whose start date has passed moves to the same month, next time around. The note says so.
const upcoming = (start, now = today) => {
	const was = day(start);
	if (was >= now) return { start, note: '' };
	const d = startIn(was.getMonth() + 1, 0, now);
	return { start: ymd(d), note: `The start date, ${nice(was)} ${was.getFullYear()}, has passed. We moved it to ${nice(d)} ${d.getFullYear()}.` };
};
