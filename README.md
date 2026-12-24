# FAYNEX

An online electronics store with a customer website and an admin dashboard, built with HTML, CSS, and vanilla JavaScript.

**[View the live demo](https://fayez05.github.io/FAYNEX/)** · **[Open the dashboard](https://fayez05.github.io/FAYNEX/dashboard/dashboard.html)**

![FAYNEX home page](docs/screenshots/home.jpg)

## About

FAYNEX covers the full shopping journey: browse products, choose a color and storage size, add to the cart, check out, and follow the order. The dashboard shows the other side of the store, where products, orders, and customers are managed.

This version is the front end only. There is no server yet, so all data is saved in the browser with `localStorage`. Changes made in the dashboard appear in the store in the same browser.

## Features

### Store

- Search, category filter, sorting, and pagination
- Product pages with colors, storage sizes that change the price, and related products
- Customer reviews with a "Verified Purchase" badge
- Cart with quantity limits based on stock, a coupon, and 16% tax
- Register, login, and a profile page with orders, wishlist, and settings
- Checkout with card validation or cash on delivery
- Order details, and cancelling an order while it is pending
- Contact form and newsletter

### Dashboard

- Sales, orders, and customers at a glance
- Add, edit, and delete products, with image upload
- Order details and status updates
- Customers and newsletter subscribers
- Reports with a sales chart and top selling products
- Store settings

All pages work on desktop, tablet, and mobile.

## Screenshots

| Product page | Product options |
| --- | --- |
| ![Product page](docs/screenshots/product.jpg) | ![Choosing a color and storage size](docs/screenshots/options-window.jpg) |

| Customer orders | Dashboard |
| --- | --- |
| ![Orders in the profile page](docs/screenshots/orders.jpg) | ![Admin dashboard](docs/screenshots/dashboard.jpg) |

## Built with

- HTML5 and CSS3, with CSS variables for the brand colors
- Vanilla JavaScript, with no frameworks or libraries
- Custom elements for the shared navbar and footer
- Web Crypto API to hash passwords before saving them
- Font Awesome for icons
- GitHub Pages for hosting

## Try it

1. Open the [live demo](https://fayez05.github.io/FAYNEX/) and add a product to the cart.
2. Use the coupon `FAYNEX10` for 10% off.
3. Create an account with any test email, then place an order with **Cash on Delivery**.
4. Open the [dashboard](https://fayez05.github.io/FAYNEX/dashboard/dashboard.html) and change the order status.
5. Go back to your profile to see the new status.

This is a demo: no real payments are made. Please do not use a real password or card number.

## Run it locally

```bash
git clone https://github.com/fayez05/FAYNEX.git
```

Open the folder in VS Code and start `index.html` with the Live Server extension. There is nothing to install or build.

## Project structure

```
FAYNEX/
├── index.html         Home page
├── 404.html           Page not found
├── pages/             Store pages
├── dashboard/         Admin pages
├── css/               One file per page, plus shared styles
│   ├── colors.css     Brand colors
│   └── base.css       Shared store styles
├── js/                One file per page, plus shared code
│   ├── main.js        Cart, wishlist, accounts, and currency
│   ├── products.js    Products, reviews, and stock
│   ├── components.js  Navbar and footer
│   └── admin.js       Shared dashboard code
├── images/            Product and site images
└── docs/              Screenshots
```

## Next steps

- Add a back end with a database
- Move accounts and login to the server
- Add an admin login to protect the dashboard

## Author

**Fayiz Al Shawaheen** · [GitHub](https://github.com/fayez05)
