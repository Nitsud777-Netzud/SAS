# Students Against Surveillance (S.A.S.)

The public website for Students Against Surveillance, a youth-led organization based in the Inland Empire, California.

## Stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS v4 with a small set of project-specific CSS components
- Google Sans, Oswald, Rubik Spray Paint, and Micro 5 via `next/font`

## Local development

Use a supported Node.js LTS release.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Quality checks

The repository commits `package-lock.json`; use `npm ci` for reproducible installs.

```bash
npm run typecheck
npm run lint
npm run build
```

## Project structure

- `app/page.tsx` — homepage content, marquee, and scrollbar accent behavior
- `app/components/site-header.tsx` — shared header and mobile navigation
- `app/volunteer/page.tsx` — multi-step volunteer interest form
- `app/volunteer/layout.tsx` — volunteer page metadata
- `app/api/volunteer/route.ts` — validates form posts and delivers them by email
- `app/not-found.tsx` — branded 404 page
- `app/globals.css` — design tokens, layout, responsive rules, and motion
- `app/layout.tsx` — document metadata, structured data, and font loading
- `app/opengraph-image.tsx` — generated social preview image

## Content and publishing notes

The site does not invent contact details, social profiles, research citations, or organizational announcements. Social rows stay marked "SOON" and are not links until verified profile URLs are added in `app/page.tsx`. Public updates stay empty until dated material is ready to publish.

## Volunteer form delivery

The form posts to `/api/volunteer`. That route validates the answers, applies a honeypot and a basic in-memory rate limit, and sends the entry to FormSubmit, which emails the configured inbox.

- `VOLUNTEER_INBOX` — optional destination inbox. Defaults to `studentsagainstsurveillance1@gmail.com`.
- `VOLUNTEER_FORM_ORIGIN` — optional origin sent to FormSubmit. Defaults to `https://sas-ashen.vercel.app`.
- `VOLUNTEER_FORM_ENDPOINT` — optional delivery endpoint override for local testing.
- `NEXT_PUBLIC_SITE_URL` — optional public site URL used in metadata, `robots.txt`, and the sitemap. Defaults to `https://sas-ashen.vercel.app`.

FormSubmit requires the destination inbox to confirm one activation email before it delivers submissions. If delivery fails, the form shows an error and offers a pre-filled email fallback.
