# Global Trend Store

A responsive, static **affiliate product discovery** site. Visitors browse here; when an approved partner listing is configured, they follow your tracking link and complete their purchase on the partner's website. This site does **not** accept orders, payments, addresses or shipping details.

> The eight built-in illustrations are clearly labelled **preview examples**. They have no purchase links. They disappear as soon as at least one valid real affiliate listing is added.

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. To run tests: `npm install` and `npm test`.

## Add approved affiliate listings

1. Apply to the **official** AliExpress or Alibaba.com affiliate program. Confirm your location and payout method are eligible under its terms before promoting anything. A normal product URL is **not** necessarily a commission-tracking URL.
2. Get the tracking URL generated in your affiliate portal for each product. Use only product data and images that the program permits you to display; don't scrape product pages or assume a price will remain current.
3. Edit `catalog.js` and replace the empty array with entries in this format:

```js
window.affiliateProducts = [
  {
    id: 'unique-item-id',
    name: 'Accurate product name',
    category: 'Home',
    summary: 'Short, accurate product description',
    description: 'Optional longer description',
    image: 'https://your-approved-product-image.example/image.jpg',
    partner: 'AliExpress',
    affiliateUrl: 'https://s.click.aliexpress.com/e/your-real-tracking-link'
  }
];
```

The sample URL and image domain above are **format examples only**; they are not live product data. Supported partners: `AliExpress`, `Alibaba.com`. Supported categories: `Electronics`, `Fashion`, `Home`, `Beauty`, `Accessories`. IDs must be unique letters/numbers/hyphens/underscores. Images may be approved `https://` URLs or a licensed local `assets/name.webp` file. Affiliate links must use `https://` on an `aliexpress.com` or `alibaba.com` subdomain matching the selected partner. If your official program issues links on a different verified tracking domain, review and extend the allowlist in `script.js` first; don't paste arbitrary redirects.

After adding a valid entry, the preview examples are replaced by your real listings. The interface intentionally sends visitors to the partner website and labels affiliate links `rel="sponsored nofollow noopener"`. Search, categories, sorting and details work without a backend. No price is displayed for real listings because current price, stock, shipping and returns must be checked on the partner site.

## Before publishing

- Verify your program approval and payout eligibility, especially for your actual residence/business location. Do not use false identity, address or borrowed payment accounts.
- Verify each product link tracks to **your** affiliate account and opens the intended listing. Confirm that imagery/copy comply with the partner's terms.
- Publish a privacy policy and any required disclosures for the countries you target. The current on-page disclosure says the site may earn a commission.
- Keep the domain, hosting and partner terms up to date. This repository alone does not provide a public deployed URL.

The generated still-life and sample product imagery in `assets/` is illustrative, not a representation of actual partner stock.
