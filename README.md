# VANTORA

Independent crypto news website. Public newsroom site plus a private admin backend.

- **Stack:** Next.js 15 (App Router), React 19, TypeScript, Supabase (database, login, image storage), CoinGecko (market data).
- **Public pages:** homepage, articles, sections (News, Markets, Prices, Regulation, DeFi, Learn), Videos, Prices + coin pages, author pages, search, About, Contact, Privacy, Terms, Disclaimer.
- **Admin (`/admin`):** approved-user login only, dashboard, post editor with image upload, rich text, coin tags, video embeds, draft/preview/publish/schedule, homepage slider toggle, sponsored label, categories, authors, videos, subscribers, roles (Admin and Writer).
- **SEO:** titles, descriptions, Open Graph and Twitter images, canonical URLs, JSON-LD, `sitemap.xml`, `robots.txt`, RSS at `/feed.xml`.

---

## 1. Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000.

`npm run dev` compiles pages as you open them, so the first click on each page can take several seconds. For the fast site, use the production server:

```bash
npm run build
npm run start
```

`.env.local` in this folder sets `VANTORA_LOCAL_MODE=1`, which lets the production server use the same local file store. When Supabase keys are present, Supabase is used first.

With no Supabase keys, development uses a local file store in `.data/vantora-dev.json` with sample content and two local accounts (shown on the login screen):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@vantora.local` | `VantoraAdmin!2026` |
| Writer | `jonah@vantora.local` | `VantoraWriter!2026` |

These accounts exist only in local development. Production always uses Supabase.

---

## 2. Set up Supabase (database, login, images)

1. Create a project at https://supabase.com (free tier is enough to start).
2. Open **SQL Editor**, paste the whole file `supabase/migrations/20261224000001_init.sql`, and run it. This creates:
   - tables: `profiles`, `categories`, `authors`, `videos`, `posts`, `subscribers`
   - Row Level Security with no public write policies
   - a trigger that creates an unapproved `writer` profile for each new sign-up
   - the public `media` storage bucket for cover images
3. Optional sample content: run `npm run seed:sql`, then paste `supabase/seed.sql` into the SQL Editor and run it. Skip this if you want to start empty.
4. Create your admin login: **Authentication → Users → Add user → Create new user**. Enter your email and a password and tick **Auto Confirm User**.
5. Approve that user as an admin. In **SQL Editor** run (with your email):

   ```sql
   update public.profiles
   set role = 'admin', approved = true
   where email = 'you@example.com';
   ```

6. Copy the project keys from **Project Settings → API**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only, keep private)
7. Under **Authentication → URL Configuration**, set **Site URL** to your live address (for example `https://vantora.news`) and add `https://vantora.news/**` to **Redirect URLs**.
8. Create an author row and link it to your login so posts can have a byline: in `/admin → Authors`, add an author and choose your login in **Linked login**.

---

## 3. Environment variables

Copy `.env.example` to `.env.local` and fill it in (never commit `.env.local`):

| Variable | Public? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Full site URL, no trailing slash. Used in canonical links, sitemap, RSS and social previews. |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon key (safe in the browser). |
| `SUPABASE_SERVICE_ROLE_KEY` | **private** | Server-only database and storage key. Never expose it. |
| `SUPABASE_STORAGE_BUCKET` | no | Image bucket name. Defaults to `media`. |
| `COINGECKO_API_KEY` | **private** | Optional CoinGecko Demo key. Sent only from the server. The public CoinGecko endpoint works without a key but has stricter rate limits. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | yes | Address shown on the Contact page. |

**CoinGecko key (optional):** create a free Demo key at https://www.coingecko.com/en/developers/dashboard, then set `COINGECKO_API_KEY` in your hosting environment. Do **not** prefix it with `NEXT_PUBLIC_`.

Prices are fetched on the server and cached for about 60 seconds. If CoinGecko fails, the site keeps showing the last saved prices with the time they were updated. It never shows invented prices.

---

## 4. Deploy (Vercel)

1. Push this project to a GitHub repository (do not commit `.env.local`).
2. Go to https://vercel.com → **Add New → Project** → import the repository.
3. Framework preset: **Next.js**. Build command `npm run build`. No changes needed.
4. In **Settings → Environment Variables**, add every variable from the table above for **Production** (and Preview if you want). Use your real domain for `NEXT_PUBLIC_SITE_URL`.
5. Click **Deploy**. The first build takes a few minutes.
6. Open your `*.vercel.app` URL and check the homepage, `/prices` and `/admin`.

Every push to the main branch deploys again automatically.

---

## 5. Connect your custom domain

1. Buy a domain from any registrar (for example Namecheap, Cloudflare, GoDaddy).
2. In Vercel, open your project → **Settings → Domains** → **Add**. Enter `yourdomain.com` and add it. Add `www.yourdomain.com` too if you want both.
3. Vercel shows the DNS records to create at your registrar:
   - `A` record: host `@` → `76.76.21.21` (use the value Vercel shows)
   - `CNAME` record: host `www` → `cname.vercel-dns.com` (use the value Vercel shows)
4. Wait for DNS to update (often minutes, up to 48 hours). Vercel shows **Valid Configuration** and issues an HTTPS certificate for you.
5. Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` in Vercel → Environment Variables, then **Redeploy** so canonical links, sitemap and RSS use the new domain.
6. In Supabase → **Authentication → URL Configuration**, update **Site URL** and **Redirect URLs** to the custom domain.

---

## 6. Publish your first post

1. Open `https://yourdomain.com/admin` and sign in with your approved admin account.
2. Go to **Posts → New post** (or **Write a post** on the overview).
3. Fill in the **headline**. The URL slug fills in by itself; edit it if you want.
4. Write a **summary** (1–2 sentences, 120–180 characters is a good target).
5. Write the **story body**. Use headings, lists, bold, links and quotes from the toolbar.
6. Upload a **cover image** (JPG, PNG, WebP, AVIF or GIF, up to 6 MB) and add a short **image description** (alt text). Alt text is required before publishing.
7. Choose a **category**, **author** and any **coin tags** (BTC, ETH, SOL, …).
8. Optional: paste a **YouTube link** to add a video player, tick **Feature in homepage slider**, or tick **Sponsored post** and add the sponsor name.
9. Click **Preview** to open a private preview tab, or **Save draft** to keep working.
10. Click **Publish now**. The story appears on the homepage, its section page, the sitemap and the RSS feed immediately.
11. To schedule: pick a future date and time (UTC) and click **Schedule post**. The post publishes by itself when the time arrives (it goes live on the next visit or refresh).

Other admin tasks:

- **Posts:** filter by published, scheduled or drafts. Publish, feature/unfeature, edit, preview or delete from the list.
- **Categories, Authors, Videos, Subscribers:** manage them from the sidebar.
- **Team & access:** new sign-ups start unapproved. Approve them and choose **Writer** or **Admin**. Writers can create, edit and preview only their own drafts; admins publish, schedule, feature and delete.

---

## 7. Checks

```bash
npm run typecheck   # TypeScript
npm run build       # production build
npm run lint        # ESLint
```

## URLs

| Path | Page |
| --- | --- |
| `/` | Homepage (Latest News, featured slider, Top Stories, Videos, sections, Learn, newsletter) |
| `/article/[slug]` | Article |
| `/news`, `/markets`, `/prices`, `/regulation`, `/defi`, `/learn` | Sections and prices |
| `/prices/[coin]` | Coin detail with chart |
| `/videos` | Video desk |
| `/author/[slug]` | Author page |
| `/search?q=` | Search results |
| `/about`, `/contact`, `/privacy`, `/terms`, `/disclaimer` | Information pages |
| `/sitemap.xml`, `/robots.txt`, `/feed.xml` | SEO |
| `/admin` | Private newsroom backend |
