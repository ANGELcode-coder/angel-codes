# Angel Codes

Portfolio site for Angel Zee Ngoh, a software engineer focused on full-stack development, fintech, APIs, and open-source tools.

The live site is [https://angel-codes-portfolio.vercel.app](https://angel-codes-portfolio.vercel.app).

## Tech stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Framer Motion, GSAP, and Three.js for motion
- Nodemailer for the contact form

## Local setup

1. Clone the repository and install dependencies:

```bash
npm ci
```

2. Copy the example environment file and fill in the values you need:

```bash
cp .env.example .env.local
```

3. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

See [`.env.example`](.env.example) for the full list.

- `GMAIL_USER`, `GMAIL_APP_PASSWORD`, and `CONTACT_EMAIL` are required to send contact-form mail.
- Rate limiting uses either `UPSTASH_REDIS_REST_URL` plus `UPSTASH_REDIS_REST_TOKEN`, or `KV_REST_API_URL` plus `KV_REST_API_TOKEN`.
- If neither Redis pair is set, contact rate limits are stored on disk. `CONTACT_RATE_LIMIT_STORE_PATH` can override the default temp-file path.

## Scripts

- `npm run dev`: start the Next.js development server
- `npm run build`: create a production build
- `npm run start`: serve the production build
- `npm run lint`: run ESLint
- `npm test`: run the Node test suite

## Branch workflow

- `dev` is the integration branch. Feature work lands here through pull requests.
- `main` is the production branch.

Do not commit secrets. Keep local credentials in `.env.local`.
