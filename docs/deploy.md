# Putting MyWay online

Free, with three accounts: Turso (database), Resend (emails, optional) and Render (the site).

**Keep the keys private.** Type them only into `.env` on your PC or Render's dashboard. Never
put them in another file, a commit or a chat.

## 1. Database: Turso

1. Sign up at https://turso.tech and create a database called `myway`. If you can choose a
   location, pick one near Singapore, where the site will run.
2. Copy the database URL. It starts with `libsql://`.
3. Create a token for the database that can read and write, with no expiry date.

The tables are created automatically the first time the site runs.

To try it from your PC first, copy `.env.example` to `.env`, fill in the two `TURSO_` lines
and run `python -m server`. Remove them again to go back to the test database.

## 2. Emails: Resend (optional)

1. Sign up at https://resend.com with the same address as `MAIL_TO` in `render.yaml`. Without
   your own domain, Resend only delivers to the address you signed up with.
2. Create an API key with **Sending access** only.

## 3. The site: Render

1. Push this repository to GitHub and wait for the checks to go green.
2. In Render, choose **New → Blueprint** and connect the `myway` repository. Render reads
   [`render.yaml`](../render.yaml).
3. Paste the values it asks for: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` and
   `RESEND_API_KEY` (leave this one empty to skip emails).
4. **Apply**. Render shows the site's address when it's ready.

Then save a trip, open its link in another browser, and send yourself a message from the
contact page.

## After that

- Every push to `main` goes live by itself once the GitHub checks pass.
- `python -m server.messages` shows your live messages if `.env` has the two `TURSO_` lines.
- On the free plan the site sleeps after 15 quiet minutes, and the next visit takes about a
  minute.
- Keep the photo credits: the licences require them.
