# Putting MyWay online

Cloudflare's free plan runs the site, the server and the database. Do these steps once,
in a terminal in this folder:

1. Make a free account at https://dash.cloudflare.com/sign-up
2. Sign in from the terminal: `npx wrangler login`
3. Create the database: `npm run db:create`. Copy the `database_id` it prints into `wrangler.jsonc`.
4. Create the tables: `npm run db:migrate`
5. Set a private value for the spam counter: `npx wrangler secret put HASH_SALT`, then type
   any long random text. If it asks to create the Worker first, say yes.
6. Go live: `npm run deploy`. It prints the site's address.

After a change, run `npm run deploy` again. If a file was added to `migrations/`, run
`npm run db:migrate` first. Or set up automatic deploys, below, and just push.

## Get visitors' messages by email

Every message is saved in the database (`npm run enquiries`). To also get each one in your
inbox, free and without owning a domain:

1. Sign up at https://resend.com with the same address as `MAIL_TO` in `wrangler.jsonc`.
   Without a domain, Resend only delivers to the address you signed up with.
2. Create an API key there with **Sending access** only.
3. Run `npx wrangler secret put RESEND_API_KEY` and paste the key when it asks.
4. Send a test from the contact form and check your inbox and spam folder.

To test on your computer first, put `RESEND_API_KEY=your-key` in a file called `.dev.vars`.
Git ignores that file. Never put the key anywhere else.

## Automatic deploys

Once the site is live, GitHub can update it after every push to `main`. The site only
changes if the tests and the security scan pass. Set it up once:

1. Commit and push `wrangler.jsonc` with your real `database_id`. The id isn't a password.
2. In the Cloudflare dashboard, open **Account API tokens** and create a token from **Edit
   Cloudflare Workers**. Make sure it also has **D1: Edit**, and limit it to your account.
3. In the GitHub repository, open **Settings → Secrets and variables → Actions** and add
   two secrets: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. On the **Variables** tab, add `DEPLOY` with the value `true`. Until this is set, the
   deploy step is skipped.

Never put the token in a file or a chat. To pause automatic deploys, change `DEPLOY` to
`false`.

## Before you share it

- Check the contact email in `public/index.html` and `MAIL_TO` in `wrangler.jsonc`.
- Keep the photo credits: the licences require them.
