# Nexumtronics frontend

A static HTML, CSS, and JavaScript storefront with 27 products and local images.

## Deploy from GitHub to Vercel

1. Extract this ZIP.
2. Create a GitHub repository and upload the extracted files and folders.
3. Import that repository at https://vercel.com/new.
4. Select Other as the framework. Leave the build command empty and use the project root (.) as the output directory.
5. Deploy.

The project is ready as static files. No database, environment variables, package installation, or backend service is required.

## Files

- index.html and the other HTML files are the website pages.
- product/ contains the 27 product pages.
- images/ contains local product images.
- catalog.js contains the 27 products and exact euro price options.
- app.js contains browsing, search, filters, cart, and checkout preview.
- styles.css contains responsive styling.
- vercel.json enables clean URLs and existing product redirects.

## Local preview

Serve this folder using a static web server with clean URL support. Vercel uses the included clean URL configuration.

## Frontend behavior

The cart is stored in the browser. Checkout creates a clearly labeled demo confirmation in the current browser session. Contact form entries are validated locally.

Real order delivery to a seller, email, or WhatsApp can be connected later if needed. This ZIP contains only the frontend.
