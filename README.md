# MANDALORIAN — Persian Digital Bookstore

**Source code:** https://github.com/aebra317-create/mandalorian-portfolio  
**GitHub Pages URL:** https://aebra317-create.github.io/mandalorian-portfolio/

A responsive, right-to-left Persian digital bookstore portfolio built from a WordPress/WooCommerce static export and refined for static hosting.

## Showcase

- 12 Persian-language book listings across fiction, history, psychology and science.
- Product-specific Persian book-cover artwork with consistent 2:3 portrait presentation.
- Responsive product cards, product detail pages, category browsing and search-friendly static URLs.
- Browser-persisted demo cart with add, quantity update and remove actions.
- A safe checkout preview that never collects personal or payment details.
- RTL-first layout, mobile-friendly navigation, accessible image descriptions and reduced-motion support.
- Product structured data, canonical metadata, Open Graph metadata and XML sitemaps.

## Demo and privacy notice

This is a portfolio demonstration. Product details and prices are sample data. The cart is stored only in the visitor's browser. The checkout and account areas are previews: no real order, payment, account registration or personal information is processed.

## Book-cover provenance

The catalog records the source page and cover-source URL for each book in `book-catalog-sources.json`. Cover artwork belongs to its respective rights holders and is shown alongside the corresponding book listing for identification and portfolio demonstration.

## Deployment

The repository includes a GitHub Actions workflow that prepares the static export for GitHub Pages, rewrites project-subpath asset links, validates the output, and deploys it automatically on pushes to `main`.

**One-time activation required:** open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Then run the **Deploy portfolio to GitHub Pages** workflow from the Actions tab. Subsequent pushes to `main` deploy automatically.

