# Atomy Essence Nepal: website

A fast static website: plain HTML, CSS and JavaScript, with no build step and no database.
Pages: `index.html` (home), `shop.html`, `product.html?id=…`, `cart.html`, `about.html`.
Every page works in English and Nepali (the EN / ने button in the header).

## Privacy and search

- `privacy.html` explains, in English and Nepali, what the site collects (orders, reviews, newsletter, AI photo check).
  Keep it in step if you add new features.
- `sitemap.xml` lists every page and product. Add the site to Google Search Console and submit
  `https://rejinkarki77.github.io/atomy-nepal/sitemap.xml` there. Product pages also carry structured data
  (name, photo, brand, MRP in NPR) for Google.
- `404.html` is the friendly "page not found" page GitHub Pages shows for wrong addresses.

## Put it online

Upload the whole folder to any static host, for example Netlify (drag and drop the folder),
Cloudflare Pages, GitHub Pages, or your own web hosting's `public_html`. Don't upload the `tools/` folder or this README.

If you change the website's address, nothing else needs changing: the n8n automations accept requests from any address.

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
- The intro does not wait for the n8n price feed; prices load in the background as usual.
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
| `newsletterSubmit` | n8n address that saves newsletter sign-ups in the data table **Atomy Newsletter** (already set up). |
| `newsletter` | Optional Google Form instead of n8n (used only if `newsletterSubmit` is empty). |
| `mrpFeed`, `reviewsFeed`, `reviewSubmit`, `skinAi` | n8n automations (below). Empty = that feature is switched off. |

## Newsletter

Sign-ups are saved by the n8n workflow **Atomy Essence · Newsletter sign-ups** in the data table **Atomy Newsletter**
(email, language, page). Repeat sign-ups and bots are filtered out. Export the table from n8n to send emails.

### Optional: Google Sheet instead (5 minutes)

1. Go to forms.google.com and create a blank form with one **Short answer** question called `Email`.
2. In the **Responses** tab, click **Link to Sheets**. Sign-ups will land in that sheet.
3. Click **⋮ → Get pre-filled link**, type `test@test.com` in the Email box, click **Get link** and copy it.
   It looks like `https://docs.google.com/forms/d/e/1FAIpQL.../viewform?usp=pp_url&entry.123456789=test@test.com`.
4. In `js/config.js` set:
   - `formAction`: the link up to `/viewform`, with `viewform` replaced by `formResponse`
     (e.g. `https://docs.google.com/forms/d/e/1FAIpQL.../formResponse`)
   - `emailField`: the `entry.123456789` part.

Or send Claude the pre-filled link and it can fill these in.

## Change MRP with n8n (no code)

Prices on the website come live from your n8n account:

- **Update MRP form**: https://nexaflownp.app.n8n.cloud/form/atomy-essence-update-mrp
  Log in to n8n, pick the item, type the new MRP, and press **Save MRP**. Only people logged in to your n8n can use it.
- Pages show straight away with the last known MRP; each visitor's browser re-checks n8n at most once an hour and
  updates the prices on the page if they changed. New visitors always get the latest MRP.
- Every change is recorded in the n8n data table **Atomy Price Changes**: old MRP, new MRP, who changed it and when.
- All MRPs live in the n8n data table **Atomy Price List**. You can also edit a price there directly.
- n8n workflows: **Atomy Essence · Update MRP form** and **Atomy Essence · Website MRP feed**. Both must stay active (published).
- If n8n is ever unreachable, the website shows the prices written in `js/products.js`, so the shop keeps working.
  After a big price change, ask Claude to copy the new MRPs into `js/products.js` too.

## Reviews with photos (n8n + Gmail approval)

- Every product page has a **Reviews** section. Customers give 1 to 5 stars, a short review, up to 2 photos, and tick a consent box.
- Photos are shrunk in the customer's browser before sending.
- Each new review is emailed to **atomyessencenepal@gmail.com** with **Approve review** and **Decline** buttons. Nothing appears on the website until you approve it.
- Approved reviews show on that product with the photos; tapping a photo opens it large.
- n8n workflows: **Atomy Essence · Reviews: submit and approve** and **Atomy Essence · Reviews: feed and photos**. Reviews are stored in the n8n data table **Atomy Reviews**; change a review's `status` from `approved` to anything else (for example `hidden`) to take it off the website.

## AI skin suggestions (n8n + Google Gemini)

- Home page section "Find your routine with AI": the customer takes or uploads a selfie, ticks the consent box, and gets 2 to 4 product suggestions from your shop with a short reason, in about 15 seconds.
- The photo is used once and not saved (n8n execution saving is switched off for this workflow).
- It never diagnoses; it only describes what it sees and always includes sun protection. Limits: 6 tries per hour per visitor and 300 per day overall, to protect your Gemini quota.
- n8n workflow: **Atomy Essence · AI skin suggestions**.

## Combo savings

For each set, the website adds up the MRP of the items inside it. When the set costs less, it shows that total crossed out with "Save NPR …" on the card, the product page and the cart. These are real savings worked out from MRP, so they update by themselves when MRP changes. A set that is not cheaper than its items (for example The Fame Set) shows no saving.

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
