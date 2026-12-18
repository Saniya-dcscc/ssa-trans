# SSA Trans Logistic

Static website (plain HTML / CSS / JS — no build step). Bulk item transport from Hyderabad.

## Structure

```
ssa-trans-logistic/
├── index.html            Home page (hero animation, services, fleet, process, pricing)
├── contact.html          Contact page (info card + query form)
├── assets/
│   ├── favicon.svg       Browser tab icon
│   └── vehicles/         Your truck photos: truck-1.jpg … truck-5.jpg
├── css/
│   ├── base.css          Shared: theme colours, reset, buttons, header, footer, reveal
│   ├── hero.css          Home: crane + truck animation and sliding info panel
│   ├── sections.css      Home: services, fleet, process, pricing, final CTA
│   └── contact.css       Contact: intro, info card, form
└── js/
    ├── config.js         Settings you edit (form URL, fallback email)
    └── main.js           Behaviour: header, scroll reveal, hero animation, contact form
```

## What to edit

| What | Where |
|------|-------|
| Vehicle number | `index.html` — search `TS 00 XX 0000` |
| Vehicle photos | Drop `truck-1.jpg … truck-5.jpg` into `assets/vehicles/` (shown automatically) |
| Phone & email shown on site | `contact.html` — search `EDIT` |
| Form delivery | `js/config.js` — paste a [Formspree](https://formspree.io) URL into `formEndpoint`. Left empty, the form opens the visitor's email app. |
| Colours & fonts | `:root` at the top of `css/base.css` |

## Run & deploy

- Preview: open `index.html` in a browser.
- Deploy: upload the whole folder to Vercel or Netlify.
