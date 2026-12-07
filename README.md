# Atomy Essence Nepal: website

A fast static website: plain HTML, CSS and JavaScript, with no build step, no database and no outside services.
Everything (cart, routine finder, reviews) runs in the visitor's browser; orders, reviews and offer sign-ups
arrive on your WhatsApp.
Pages: `index.html` (home), `shop.html`, `product.html?id=…`, `cart.html`, `about.html`.
Every page works in English and Nepali (the EN / ने button in the header).

## Privacy and search

- `privacy.html` explains, in English and Nepali, what the site collects (WhatsApp orders, reviews, offers list, routine finder).
  Keep it in step if you add new features.
- `sitemap.xml` lists every page and product. Add the site to Google Search Console and submit
  `https://rejinkarki77.github.io/atomy-nepal/sitemap.xml` there. Product pages also carry structured data
  (name, photo, brand, MRP in NPR, and star rating once you add reviews) for Google.
- `404.html` is the friendly "page not found" page GitHub Pages shows for wrong addresses.

## Put it online

Upload the whole folder to any static host, for example Netlify (drag and drop the folder),
Cloudflare Pages, GitHub Pages, or your own web hosting's `public_html`. Don't upload the `tools/` folder or this README.

If you move the site to a new address, the addresses in `sitemap.xml` and each page's canonical link need updating (ask Claude).

## Home intro animation (3D Aqua Cream)

On the first home page visit of a browser session, visitors see a short branded loader, then a 3D Aqua Cream jar:
the lid lifts away, a thick stream of cream fills the jar, the lid closes, the jar glides onto the stone and the box
drops in beside it while the headline types itself. It then hands over to the normal hero picture, and the water drops
on the lid carry on as before. It plays on phones, tablets and computers every time the home page is opened or
reloaded, but not when someone comes back to Home from another page of the site (or uses back/forward), so shoppers
are not slowed down while browsing. A **Skip intro** button (or the Esc key) jumps straight to the normal hero.
It is not shown when the device's "reduce motion" accessibility setting is on, or on a device too weak to animate it.

- **Replay it:** open `index.html?intro=1`. **Skip it:** `index.html?intro=0`.
- **Files:** `js/hero-intro.js` (the animation, loaded only when the intro plays), `images/intro/jar.webp` and
  `images/intro/box.webp` (labels taken from the real product photo), styles at the end of `css/style.css`.
- **Source:** `tools/hero-intro/hero-intro.src.js`. To change timings, edit the `T` table near the top, then rebuild:
  `cd tools/hero-intro && npm install && npm run build` (writes `js/hero-intro.js`).
- **Safe by design:** people who turn off motion in their device settings, browsers without WebGL, or a slow/failed load
  get the normal hero. The loader can never stay up for more than a few seconds.
- **The cream pour is rendered in Blender** (Cycles): 60 transparent frames (24 per second) in `images/intro/cream/` (half-size copies for phones in `images/intro/cream-s/`) that sit exactly on
  the 3D jar while it is filled. If they cannot load in time, a simpler real-time cream is used instead.
  To re-render (for example to change the look of the cream):
  `pip install bpy==5.2.5`, then in `tools/hero-intro/blender/` run
  `python cream_pour.py --out frames` and `python frames_to_webp.py frames ../../../images/intro`.

## Before going live: settings in `js/config.js`

Anything left empty (`""` or `[]`) is simply hidden on the website.

| Setting | What it does |
|---|---|
| `whatsapp` | Atomy Nepal WhatsApp number, country code + digits only (e.g. `9779812345678`). Every cart order goes here. |
| `phone` | Personal number for calls. Shows a Call button in the header, the phone menu, the member section and the footer. |
| `ownerWhatsapp` | Owner's WhatsApp for membership questions and free facial bookings. Empty = uses `whatsapp`. |
| `email`, `instagram`, `facebook`, `tiktokPage` | Shown in the footer. Social values are full links (`https://…`). |
| `mapEmbed` | Google Map in the footer. In Google Maps: **Share → Embed a map → Copy HTML**, then paste only the link inside `src="…"`. |
| `mapLink` | Normal Google Maps link for "Open in Google Maps". |
| `facialVideo` | Video for the Free facial section: a YouTube link, or a file in the site such as `videos/facial.mp4`. |
| `tiktokVideos` | List of TikTok videos. Each `{ url, thumb, title }`: tapping it opens that exact video on TikTok. `thumb` is optional (a picture in `images/tiktok/`). The section stays hidden until at least one is added. |
| `certificates` | Extra certificates (for example the German Dermatest certificate): `{ title, text, logo }`. They appear under "Awards and certificates" on the About page. Put logos in `images/certificates/`. |
| `reviews` | Customer reviews shown on product pages (see **Reviews** below). |

## Offers on WhatsApp (replaces the email newsletter)

The home page has a "New arrivals and offers on WhatsApp" panel. **Join on WhatsApp** opens a ready-made message
("Please add me to your WhatsApp list for new arrivals and offers") to the `whatsapp` number. Save those contacts
(for example in a WhatsApp Business label or broadcast list) and send them restocks and offers. Remove anyone who asks.

## Reviews (on WhatsApp, you choose what is shown)

- Every product page has a **Reviews** section. **Write a review** asks for stars, first name, city (optional) and a few
  words, then opens WhatsApp with the review ready to send. Customers can attach photos in WhatsApp.
- The message ends with either "You may show this review on your website" or "Please do not show this review".
- To show a review, add it to `reviews` in `js/config.js`, for example:
  `{ product: "aqua-cream", name: "Sita", city: "Lalitpur", rating: 5, date: "2026-12-07", text: "Light and fresh.", photos: [] }`
  For photos, put the files in `images/reviews/` and list them, e.g. `photos: ["images/reviews/sita-1.jpg"]` (up to 2).
- The product page then shows the stars, the average and the count, newest first, and Google gets the star rating.
  Only add real reviews from real customers.

## Routine finder (replaces the AI photo check)

- Home page section "Find your routine in 30 seconds": skin type, main concern, quick or complete routine, plus
  optional hair, make-up base or vitamins. It suggests products from the shop with a short reason for each, always
  including sun protection, with **Add all to cart** and **Ask us on WhatsApp** (sends the answers and suggestions).
- It runs entirely in the browser: no photo, no AI service, nothing is sent unless the customer taps WhatsApp.
- The rules are at the top of the "Routine finder" part of `js/app.js` (`FINDER_FULL`, `FINDER_SIMPLE`, `FINDER_EXTRAS`),
  and the reasons are the `finder.why.…` lines in `js/i18n.js` (English and Nepali).

## Prices

Prices come only from `js/products.js` (no outside price feed). To change an MRP, edit the number there and upload
the site again (or ask Claude). The old n8n workflows and data tables are no longer used by the website.

## Combo savings

For each set, the website adds up the MRP of the items inside it. When the set costs less, it shows that total crossed out with "Save NPR …" on the card, the product page and the cart. These are real savings worked out from MRP, so they update by themselves when MRP changes. A set that is not cheaper than its items (for example The Fame Set) shows no saving.

## Fonts and type sizes

- Two fonts: **Cormorant Garamond** for headings and product names, **Jost** for everything else. Nepali letters use
  **Noto Serif / Noto Sans Devanagari** automatically.
- Every size, weight, line height and letter spacing is a token at the top of `css/style.css`
  (`--fs-display`, `--fs-h1` … `--fs-2xs`, `--fw-…`, `--lh-…`). Change a token there and every matching heading or
  text on the site changes with it. Don't type new sizes into individual rules.
- Order of importance: display (home title) → h1 (page and product titles) → h2 (section titles) → h3 (panel titles)
  → h4 (product and category names) → lead → body → small text.
- Nepali gets slightly smaller headings with more line spacing (one block in the CSS); product names stay in the
  Latin sizes because they are written in English letters.

## Change words or the Nepali translation: `js/i18n.js`

The English words are in the HTML pages; the Nepali words and the Nepali product descriptions are in `js/i18n.js`. Find the sentence there and edit it. Prices show as `रु.` with Nepali digits in Nepali mode. WhatsApp orders always arrive in English so they are easy to read.

## Change products and prices: `js/products.js`

- Prices are MRP in NPR, written without commas (`5200`).
- **`price: 0` means the MRP is not known yet.** The product still shows, with "Price on request" and an
  "Ask price" button that opens WhatsApp ("What is the price of …?") instead of "Add to cart". It only appears
  under "Any price" in the shop filter. Right now this applies to Atomy Probiotics 10+, Atomy Root Vital Hair Care Set,
  Atomy Protein Intensive Hair Care Set and Atomy Homme Hair Wax: put their MRP in to sell them normally.
- Product names start with "Atomy", and the items inside a set use Atomy's official line names
  (for example "Atomy Absolute CellActive Toner"). Shades and pack sizes stay as they are.
- `bestSeller: true` puts a product in "Best sellers" on the home page (the first 4 are shown).
- To add a product (for example a shampoo), copy an existing entry, give it a new `id`,
  set `category: "hair-body"`, and add its photo (next section). Add its Nepali `line` and `about`
  to `NE_PRODUCTS` in `js/i18n.js`, and its address to `sitemap.xml`.
- The pages load `css/style.css` and the `js/` files with `?v=…` after the name. This stops browsers mixing an
  old cached file with a new one. After editing a CSS or JS file, change that number in every `.html` page to
  anything new (for example `?v=2`) so visitors get the new file straight away.

## Photos

Product photos live in `images/products/` as two small WebP files per product: `<id>.webp` (800 px) and `<id>-400.webp` (400 px).
To swap in new photos, put the big originals in a `new-photos/` folder, named after the product id
(e.g. `new-photos/absolute-set.png`, plus `hero.png` and `story.png` for the two big home page photos), then run:

```
python3 tools/make-web-photos.py
```

It crops and compresses everything to the right sizes.

## How the cart works

- Add, remove and change quantities. The cart is saved in the visitor's browser, so it stays after a refresh.
- "Order on WhatsApp" opens WhatsApp with the items, shades or sizes, product codes, quantities, total and optional delivery details already typed out.
- No accounts and no payment gateway. Confirm payment and delivery in the chat.
