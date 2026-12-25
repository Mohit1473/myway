"""Emails the owner a copy of each contact message through Resend's free plan. The message is already
saved in the database by then, so if this fails nothing is lost. Off until RESEND_API_KEY is set."""
import logging
import os

import httpx

log = logging.getLogger("uvicorn.error")


def send_copy(e, env=os.environ, post=httpx.post):
    key, to = env.get("RESEND_API_KEY"), env.get("MAIL_TO")
    if not key or not to:
        return False

    def one_line(s):
        return " ".join(s.split())[:80]

    # plain text only, so nothing a visitor types can run or load in the inbox
    text = (f"Name: {e['name']}\nEmail: {e['email']}\nTravelling from: {e['country']}\nTopic: {e['topic']}\n\n"
            f"{e['message']}\n\n--\nSent from the MyWay contact form. Reply to answer them directly.")
    try:
        reply = post("https://api.resend.com/emails", timeout=10,
                     headers={"Authorization": f"Bearer {key.strip()}"},
                     json={"from": "MyWay <onboarding@resend.dev>", "to": [to.strip()], "reply_to": e["email"],
                           "subject": f"MyWay: {one_line(e['topic'])} from {one_line(e['name'])}", "text": text})
    except httpx.HTTPError as err:
        log.error("Email copy not sent: %s", type(err).__name__)
        return False
    if reply.status_code >= 400:
        log.error("Email copy not sent: Resend answered %s", reply.status_code)
        return False
    return True
