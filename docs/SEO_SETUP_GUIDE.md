# RepoMind AI — Search Console, Analytics & Technical SEO Operations Guide

## 1. Required Production Environment Variables
Set these in your production environment (AWS ECS task definition, Vercel/Docker env, or `.env`) before building/running `frontend`:

```env
NEXT_PUBLIC_SITE_URL=https://repomind.ai
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=your_google_verification_token
NEXT_PUBLIC_BING_SITE_VERIFICATION=your_bing_msvalidate_token
```

- `NEXT_PUBLIC_SITE_URL`: Must match your canonical production HTTPS origin without a trailing slash (e.g. `https://repomind.ai`). Used in `metadataBase`, canonical URLs, Open Graph URLs, JSON-LD `@id`s, `sitemap.xml`, and `robots.txt`.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`: Automatically loads Google Analytics 4 (`gtag.js`) with `strategy="afterInteractive"` and IP anonymization enabled when a valid `G-...` ID is provided.
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`: Emits `<meta name="google-site-verification" content="...">` on all pages.
- `NEXT_PUBLIC_BING_SITE_VERIFICATION`: Emits `<meta name="msvalidate.01" content="...">` on all pages.

---

## 2. Google Search Console (GSC) Setup
1. Open Google Search Console and choose **Add Property**.
2. **Domain property (recommended)**: Verify `repomind.ai` via DNS TXT record at your domain registrar/DNS provider (covers all subdomains and `http`/`https` variants).
3. **URL-prefix property (`https://repomind.ai`)**: Optionally add as well, verified via `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` meta tag or DNS.
4. **Submit Sitemap**:
   - Go to **Indexing -> Sitemaps**.
   - Submit `https://repomind.ai/sitemap.xml`.
   - Confirm status shows **Success** and matches the expected public URL count.
5. **URL Inspection & Indexing Checks**:
   - Run **URL Inspection** on key money/pillar pages:
     - `https://repomind.ai/`
     - `https://repomind.ai/github-commit-analyzer`
     - `https://repomind.ai/code-change-explainer`
     - `https://repomind.ai/developer-activity-reports`
     - `https://repomind.ai/repository-impact-analysis`
     - `https://repomind.ai/codebase-intelligence`
   - Run **Test Live URL** to verify rendered HTML, canonical tag, structured data detection, and mobile usability, then click **Request Indexing** after launch.
   - Verify private routes (`/dashboard`, `/login`, `/auth/callback`) are excluded: inspect `/login` to confirm Google sees `noindex` rather than indexing the sign-in screen.

---

## 3. Bing Webmaster Tools Setup
1. Open Bing Webmaster Tools.
2. Either import directly from your verified Google Search Console property OR add `https://repomind.ai` and verify via `NEXT_PUBLIC_BING_SITE_VERIFICATION` (`msvalidate.01`).
3. Submit `https://repomind.ai/sitemap.xml` under **Sitemaps**.
4. Optionally enable **IndexNow** in production when publishing new blog articles or documentation updates.

---

## 4. Google Analytics 4 (GA4) Setup & Search Performance Monitoring
1. Create a GA4 Property and Web Data Stream for `https://repomind.ai`.
2. Copy the Measurement ID (`G-...`) into `NEXT_PUBLIC_GA_MEASUREMENT_ID`.
3. Link **Google Search Console** inside GA4 (**Admin -> Product Links -> Search Console Links**) so organic queries, landing-page CTR, and conversion events appear together.
4. Mark key conversion events in GA4 (e.g., clicking `Get Started Free`, submitting the contact form, completing signup/workspace creation).
5. Monitor Core Web Vitals (**LCP, INP, CLS**) in GSC **Experience -> Core Web Vitals** and PageSpeed Insights on both Mobile and Desktop.
