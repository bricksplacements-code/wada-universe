# WADA UNIVERSE — website

Luxury storefront for **Wada Universe**, an Ethiopian beaded-fashion brand.
"Where tradition meets creativity."

The site has two pages:

| File | What it is |
| --- | --- |
| `index.html` | **Welcome page** — pure black screen with one large white serif word, "Welcome". Click anywhere or press Enter to enter the store. |
| `store.html` | **The storefront** — home, shop with filters, looks, product pages (with video), bag, checkout, order request, concept, client care. |

Both are plain HTML/CSS/JS. There is no build step and no framework.

---

## 1. Look at it locally

From this folder:

```bash
python3 -m http.server 8765
```

Then open **http://localhost:8765/** in a browser.
(`index.html` is the welcome page; `store.html` is the shop. Opening `store.html` directly works too.)

---

## 2. Make it yours (the two files to edit)

### Contact details & currency — `js/config.js`

```js
brand: {
  instagram: "wada_universe",      // main handle
  instagramSecond: "wada_gaddisa", // second handle in the footer; "" hides it
  email: "",                       // e.g. "hello@wadauniverse.com" — turns on email enquiry/order buttons
  whatsapp: "",                    // digits only, e.g. "251912345678" — turns on WhatsApp buttons
},
shop: {
  currency: "USD",                 // "USD", "ETB", "EUR", "GBP"…
  priceOnRequest: "Price on request",
  sizes: ["XS", "S", "M", "L", "XL"], // shown on every piece; edit to your real sizing
  checkoutNote: "",                // optional note shown above the checkout button
},
```

**Right now `email` and `whatsapp` are empty**, because they were not supplied.
As soon as you fill them in, Email and WhatsApp buttons appear automatically on
product pages, the client-care page, and the order-confirmation page.
Instagram DM (`@wada_universe`) always works.

Optional `care.shipping`, `care.returns`, `care.sizing` add paragraphs to the
Client care page. `newsletter.endpoint` (a Formspree-style URL) would add a
footer sign-up box — not used at the moment.

### Prices — `js/catalog.js`

Every product has `price: null`. `null` shows **"Price on request"** everywhere
(cards, product page, bag, order).

To show a real price, replace `null` with a number in the shop's currency:

```js
price: 450,   // shows "$450" when currency is "USD"
```

The bag shows a subtotal only when **every** item in it has a price. Mixed carts
(some priced, some "on request") are handled gracefully and still go through
the order-request flow.

Product names, descriptions, bullet details, photos, categories
(`women` / `men` / `accessories`), look number (1–4 or `null`), and `featured`
(shown on the home page) are all in the same file.

---

## 3. How selling works today

There is **no payment processor connected**. Checkout is an **order request**:

1. Customer picks size + quantity → **Add to bag**.
2. Bag drawer → **Request these pieces** (or **Checkout** if all prices are set).
3. Checkout form: name, email, optional phone, country, city, postal code, address, notes. Required fields are validated.
4. On submit, the order is saved in the customer's browser (`localStorage`) and they land on a confirmation page with a reference like `WU-XWAMFY`, the full order text, and the best available send options:
   - **Send on WhatsApp** (opens WhatsApp with the order pre-filled — needs `brand.whatsapp`),
   - **Send by Email** (opens email app with order — needs `brand.email`),
   - **Send by Instagram message** (copies the order, then opens `@wada_universe` DM),
   - **Copy order details** (clipboard + toast).
5. You reply personally to confirm availability, price and delivery, then arrange payment however you like.

Orders live only in the customer's browser, so **always ask them to send it**
via one of the buttons. There is no server or database.

To plug in real payments later (Stripe, Paystack, Flutterwave…), the natural
place is `submitCheckout()` in `js/store.js`; nothing else needs to change.

---

## 4. Photos, videos and adding new pieces

```
assets/
  img/       web-ready photos (name.jpg at 1600w + name-800.jpg at 800w)
  video/     hero-craft.mp4 (temporary hero example), hero-reel.mp4, gown.mp4
  fonts/     Cormorant Garamond + Jost (self-hosted, no Google request at runtime)
  favicon.svg
_source/
  instagram/ source photos downloaded from @wada_universe & @wada_gaddisa + posts.json metadata
  phone/     drop photos copied from your phone here
  build_assets.py
css/          base.css (tokens, fonts), intro.css (welcome), store.css (storefront)
js/           config.js, catalog.js, intro.js, store.js
```

### Add a photo from your phone

1. Copy the photo into `_source/phone/` (e.g. `_source/phone/IMG_1234.JPG`).
2. In `_source/build_assets.py` add one line to `MAPPING`:
   ```python
   "phone-01": ("phone", "IMG_1234.JPG"),
   ```
3. Run `python3 _source/build_assets.py` (needs `ffmpeg` installed).
   It writes `assets/img/phone-01.jpg` and `assets/img/phone-01-800.jpg`.
4. Use `"phone-01"` in a product's `images: [...]` in `js/catalog.js`, or as a
   look's `image`, or in the home page.

### Add a video

Videos are muted, looping, and stripped of audio. To make a web-friendly loop
from a phone clip or reel:

```bash
ffmpeg -i input.mp4 -an -vf "scale=-2:1280" -c:v libx264 -preset slow -crf 23 \
  -pix_fmt yuv420p -movflags +faststart assets/video/my-clip.mp4
ffmpeg -y -i assets/video/my-clip.mp4 -frames:v 1 -q:v 3 assets/img/my-clip-poster.jpg
```

- For a **product video**: add `video: "my-clip"` to that product in
  `js/catalog.js` (the poster must be `assets/img/my-clip-poster.jpg`; it
  becomes a thumbnail in the product gallery).
- For the **home hero video**: replace the `<source>` and `poster` in the
  `.hero--film` video in `store.html` (around line 92). The current
  `hero-craft.mp4` is a temporary landscape example.
- For the **welcome page**: see §5.

### How the photos are organised

Source photos were pulled from the two Instagram accounts (metadata in
`_source/instagram/posts.json`) and mapped to named web assets in
`_source/build_assets.py`: looks `look1-xx`…`look4-xx`, `men-xx`, `gown-xx`,
`runway-xx`. Duplicate source files are skipped by checksum. The home pages
reuse these assets via `js/catalog.js` and `js/store.js` (`INSTA_IMAGES`, hero
markup in `store.html`).

**Current videos**

- `hero-reel.mp4` — from `@wada_universe` reel `Da2slqvNpRY`, trimmed to 7.6 s
  (white flash transition removed), audio stripped, re-encoded. Starts on the
  same frame as `hero-reel-poster.jpg`.
- `gown.mp4` — from `@wada_gaddisa` (`DeZDc6YDZZa`), audio stripped and
  re-encoded for the web; used as the film in the `Ivory Chain Gown` gallery.
- `hero-craft.mp4` — an approximately 11-second silent loop assembled from
  handloom footage in *Farm to Fashion: Cotton in Ethiopia*, credited to One
  Ethiopia / Industree Foundation. This is an **unlicensed preview placeholder
  only**. Replace it with Wada Universe footage or obtain written permission
  before publishing or using it commercially.

Music from the reels was removed on purpose (licensing); all videos are silent.

---

## 5. The welcome page

`index.html` + `css/intro.css` + `js/intro.js`.

The welcome page is deliberately minimal: a pure black screen with one large
white serif word — **Welcome** — set in Cormorant Garamond, a small letterspaced
`WADA UNIVERSE` wordmark at the top, a thin hairline that opens on hover, the
tagline "Where tradition meets creativity", and a quiet "Click to enter" cue at
the bottom.

Details that keep it upscale rather than plain:

- a barely-there pool of light behind the word and a fine monochrome film grain
  over the black, so the background reads as deep black rather than flat `#000`;
- the word arrives from a soft blur into sharp focus; the rule, tagline and cue
  fade in one after another;
- the rule widens and the word's glow lifts on hover;
- clicking **Welcome**, **"Click to enter"**, anywhere on the screen, or pressing
  Enter/Space dissolves the word into black and takes you to `store.html`;
- `prefers-reduced-motion` shows the final frame instantly.

To change the word or add a short line, edit `.intro__center` in `index.html`.
Colours and type sizes live at the top of each rule in `css/intro.css`.

## 6. Deploying

It is a static folder, so anything works:

- **Vercel** (CLI already available on this machine):
  ```bash
  cd ~/wada-universe
  vercel --prod
  ```
  Vercel serves `index.html` at `/` and `store.html` at `/store`.

- **Netlify / Cloudflare Pages / GitHub Pages**: drag-and-drop the folder or
  point it at the repo. No build command, publish directory `/`.

- **Any web host**: upload `index.html`, `store.html`, `css/`, `js/`, `assets/`.

Do not upload `_source/` (large originals) or `_shots/` (review screenshots) if
you want a lean deploy. They are not referenced by the site.

**Note:** this project is completely separate from `~/bricksdamane` (the beats
marketplace) and does not touch it.

---

## 7. Credits and content notes

- Copy and story are quoted/adapted from Wada Universe's own Instagram captions:
  "Welcome to the WADA Universe. A universe of creativity. A foundation of faith.
  A journey led by God." · "Beads are more than decoration — they represent
  identity, social status, and personal expression through colour and pattern."
  · "Where tradition meets creativity."
- Photography: `@bkretouch`.
- Models: Mesay Zekariyas, `@sifen__tesfaye`, `@nancyakalewoled`, `@vero_velvet`,
  `@beredu._.roba`.
- Styling: `@fen_waqa`. Hero-reel garment worn by `@adonay_hailemichael`.
- Runway show by `@habeshabeeret` and `@mfalacademy`.
- Brand Instagram: `@wada_universe` (primary), `@wada_gaddisa` (second).
- Hero preview source: One Ethiopia, *Farm to Fashion: Cotton in Ethiopia*;
  Industree Foundation is credited in the source film. The preview clip is not
  cleared for deployment.
- Transactional email/SMS is not included. Orders rely on the customer pressing
  one of the send buttons; the confirmation page makes this the obvious next step.

## 8. Handy checks

- `node --check js/store.js js/catalog.js js/config.js js/intro.js` — syntax.
- Search for "Price on request" in the UI to confirm `price: null` products.
- After editing `js/config.js` or `js/catalog.js`, hard-refresh the browser
  (Cmd/Ctrl+Shift+R) if a normal refresh shows the old version.
