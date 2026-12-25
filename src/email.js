// Emails the owner a copy of each contact message through Resend's free plan. The message is
// already saved in the database by then, so if this fails nothing is lost.
// Off until the secret RESEND_API_KEY is set (see docs/deploy.md).
export async function notify(env, e, send = fetch) {
	if (!env.RESEND_API_KEY || !env.MAIL_TO) return false;
	const oneLine = (s) => s.replace(/\s+/g, ' ').slice(0, 80);
	try {
		const res = await send('https://api.resend.com/emails', {
			method: 'POST',
			headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
			body: JSON.stringify({
				from: 'MyWay <onboarding@resend.dev>',
				to: [env.MAIL_TO],
				reply_to: e.email,
				subject: `MyWay: ${oneLine(e.topic)} from ${oneLine(e.name)}`,
				// plain text only, so nothing a visitor types can run or load in the inbox
				text: `Name: ${e.name}\nEmail: ${e.email}\nTravelling from: ${e.country}\nTopic: ${e.topic}\n\n${e.message}\n\n--\nSent from the MyWay contact form. Reply to answer them directly.`,
			}),
			signal: AbortSignal.timeout(10000),
		});
		if (!res.ok) console.error(`Email copy not sent: Resend answered ${res.status}`);
		return res.ok;
	} catch (err) {
		console.error(`Email copy not sent: ${err.name}`);
		return false;
	}
}
