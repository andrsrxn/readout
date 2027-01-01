# READOUT - Full Website Analyzer

Get a detailed report of any website to improve SEO, performance, security, accessibility, and more.

![Banner](./assets/banner.webp)

# Overview

A full-stack TypeScript website analyzer tool that audits public web pages in a headless browser, streams progress over Server-Sent Events, deduplicates scans in Redis, and enforces layered SSRF and transfer budget guardrails.

## Tech Stack

- **TypeScript 7**
- **Hono and Hono RPC**
- **Bun**
- **React 19**
- **Next.js 16**
- **Playwright and Chromium**
- **axe-core**
- **Redis with @upstash/redis**
- **Vercel Object Storage**
- **Render**: API Host
- **Vercel**: Web Host

## Features

- **Robots.txt Compliance**: Respect `robots.txt` directives and won't continue the scan if the target path is disallowed or is unreachable.
- **Worker Queue**: Routes scans through an internal worker queue with concurrency limits.
- **Automatic Dequeueing**: Automatically starts queued scans as soon as a worker slot opens.
- **Queue Recovery**: Restores and resumes pending scan queue state after a server restart.
- **Canceling**: Users can cancel a scan when it is in the queue or in progress.
- **Failure Retry Window**: Allows retrying a failed scan after a 2-hour cooldown.
- **Rate Limiters**: Max of 2 scan requests from the same IP address per day.
- **Live SSE Progress**: Streams real-time scan status updates to the UI via Server-Sent Events.
- **Shareable Links**: Generates unique URLs so scan results can be shared directly.
- **Actionable Guidance**: Surfaces checks, remediation advice, and reference links for web best practices.
- **Rich Link Previews**: Renders live Open Graph metadata and favicon previews for most website cards.
- **Animated Backgrounds**: ASCII patterns in the background according to the Website Branding.
- **TOC**: Table of contents with instant scroll to the selected section.
- **Error Handling**: Clear, descriptive, and specific error messages when a scan fails or encounters issues, throughout the whole app (texts, toasts, and cards).
- **Themes**: Light and dark mode available.
- **Result Retention**: Keeps completed scan reports accessible for 24 hours.
- **Neutral Diagnostics**: Reports raw findings without scores or rankings, leaving final judgment to the user.
- **Security**: Enforces layered safeguards, including SSRF protection, transfer budgets, redirect tracking, and additional runtime limits.

## Known Limitations

- The worker runs in memory and only two scans at a time. To scale, it should run in a separate service with a job queue (e.g. BullMQ with Redis).
- For demo purposes, the API is hosted in a free Render web service, it could take more time to start the first time, also, the idle timeout is 15 minutes.

## Monorepo

### Apps

- **Api** - Hono and Bun service handling scan creation, `robots.txt` checks, queue orchestration, report retrieval, and SSE streams.
- **Web** - Next.js and React client rendering live scan progress, redirect-aware reports, and normalized error states.

### Packages

- **@readout/constants** - Shared scan events, error catalogs, byte budgets, regexes, limits, TTL definitions, and more.
- **@readout/utils** - URL sanitization, network guard helpers, masking utilities, and immutable object helpers.
- **@readout/schemas** - Request, inputs and scan validations.
- **@readout/ts-config** - Shared strict TypeScript configurations.
- **@readout/vitest-config** - Shared unit test configurations.
