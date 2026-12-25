# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems. Report them privately through
[GitHub's private vulnerability reporting](https://github.com/Mohit1473/myway/security/advisories/new).

Include what you found, how to reproduce it, and the possible impact.

## How MyWay handles data

- Everything a visitor sends is checked against a fixed list of allowed fields, and
  database queries never contain visitor text directly.
- Contact messages are saved in the database and a plain-text copy is emailed to the owner
  through Resend. The key is kept in Render's settings, not in this repository.
- Saved messages are deleted from the database after 6 months and saved trips after a year.
- IP addresses are never stored. Daily limits use a one-way hash with a private value kept
  in Render's settings, not in this repository.
- Anyone with a saved trip's link can open it. It holds plan settings only.

## Scope

In scope: this repository's code, the website and its API. Out of scope: Render, Turso,
Google Fonts, jsDelivr, Open-Meteo and Resend.
