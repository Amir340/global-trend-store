# Global Trend Store

A responsive, static storefront demo for browsing a small illustrative catalog. Built with HTML, CSS and vanilla JavaScript; no build step or external runtime dependencies.

## Run locally

Open `index.html` in a browser, or serve the folder to test it over HTTP:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

To run the interaction tests, use `npm install` followed by `npm test`.

## Features

- Search, category filtering and sorting across eight sample products.
- Product details and an accessible cart drawer with quantity controls.
- Cart contents persist in browser `localStorage` when storage is available.
- Responsive layout, keyboard-accessible controls, reduced-motion support and locally hosted product imagery.

**This is a demo, not a live store.** Products, prices and availability are illustrative. There is no checkout, order processing, payment, shipping integration or inventory backend. The interface labels this clearly rather than pretending to accept orders.

Product data lives in `script.js`; presentation is in `styles.css`. Images in `assets/` are optimized WebP files.
