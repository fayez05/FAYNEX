# FAYNEX

An online electronics store with a customer website and an admin dashboard, built with HTML, CSS, and vanilla JavaScript, with a Node.js and PostgreSQL back end.

**[Visit the live store](https://faynex.onrender.com)** · **[Try the demo dashboard](https://fayez05.github.io/FAYNEX/dashboard/dashboard.html)**

The live store runs on a free plan. If nobody visited it for 15 minutes, the first page takes about a minute.

![FAYNEX home page](docs/screenshots/home.jpg)

## About

FAYNEX covers the full shopping journey: browse products, choose a color and options such as the memory and storage, add to the cart, check out, and follow the order. The dashboard shows the other side of the store, where products, orders, and customers are managed.

The store works in two ways:

- **Demo:** the [demo](https://fayez05.github.io/FAYNEX/) has no server, so all data is saved in the browser with `localStorage`. Everyone can open its dashboard.
- **With the server:** the data of the [live store](https://faynex.onrender.com) comes from a PostgreSQL database. The prices, stock, and permissions are checked on the server.

## Features

### Store

- Search in Arabic and English by name, brand, category, or usual words such as "laptop" and "سماعات"
- Sorting, pagination, and filters by category, price, options, and specifications. They stay in the address, so the Back button and a shared link keep them
- Product pages with colors and options, where every combination has its own price and stock, a table of specifications, and related products
- 54 products in six categories. The pictures of the new ones are drawings made for this project
- Models of the same product, such as iPhone 17, Pro, and Pro Max, chosen from the product page or before adding to the cart
- Stars and reviews from customers who received the product
- Every price includes the 16% tax, and the order shows how much of it is tax
- Offers with the old price, and coupons
- Points for every delivered order, to use as a discount on the next ones
- Cart that never has more than the stock, with 5 pieces of the same product at most in one order
- Register, login, and a profile page with orders, wishlist, a picture, and settings
- Changing the email or password, and deleting the account, need the current password
- A forgotten password is changed with an email link that works once, for 30 minutes
- New customers confirm their email with a link, and very common passwords are refused
- Checkout with cash on delivery, or with a card on the page of PayTabs in test mode. An unpaid order keeps its products for 30 minutes, then it is cancelled
- Order details, and cancelling an order while it is pending. A paid order gets its money back
- Emails after an order, for every new status, and when the email or password of the account changes
- An assistant that suggests products for a need and a budget, with ready questions or an AI chat (Gemini)
- Contact form, a newsletter with a link to leave it, and a privacy page
- Arabic and English on every page, with the direction of the language. A button changes the language, and every account has a main language for the store and its emails

### Dashboard

- Sales, orders, and customers at a glance
- Add, edit, and delete products, with image upload. The name, description, and features are written in Arabic and English, and the usual colors, options, and units are translated alone
- Add, edit, and delete categories, with their picture and icon
- Buttons that translate the forms and write the description of a product with Gemini, to review before saving
- Offers on chosen products, which end with one click and return the original prices, with a warning before selling for less than the cost
- Coupons with a code, a percent, and how many times each customer can use them
- Points: turn them on or off, set what they are worth, and add or remove points of a customer with a reason
- Colors with their own pictures, and options such as the memory or the size, with a price, cost, and stock for every combination
- Specifications that change with the category, such as the processor for laptops and the screen type for TVs
- Alerts when 3 or fewer pieces of a product or an option are left, and a cost price that customers never see
- Order details, payment status, and status updates. A card order can be shipped only after the payment
- An email for every new order, and an orders page that updates alone
- A log of who changed what, and when
- Customers and newsletter subscribers
- Sales and net profit for today, this month, 3 months, 6 months, or a year
- Top selling products
- Store settings
- A separate admin account that cannot shop or write reviews
- A profile page for the admin's name, picture, phone, email, and password

### Accessibility and speed

- All pages work on desktop, tablet, and mobile
- A customer can place an order with the keyboard only, and screen readers read the messages of the store
- Every field has a label, the focus is always visible, and the text colors are easy to read
- Images load when the customer reaches them, and the page does not jump while it opens
- The dashboard asks for one page of the orders at a time, so it stays fast with thousands of them

## Screenshots

| Product page | Product options |
| --- | --- |
| ![Product page](docs/screenshots/product.jpg) | ![Choosing a color and options](docs/screenshots/options-window.jpg) |

| Checkout with points | Customer orders |
| --- | --- |
| ![Checkout page with the points of the customer](docs/screenshots/checkout.jpg) | ![Orders in the profile page](docs/screenshots/orders.jpg) |

| Dashboard | Orders for the admin |
| --- | --- |
| ![Admin dashboard](docs/screenshots/dashboard.jpg) | ![Orders in the dashboard](docs/screenshots/dashboard-orders.jpg) |

| Arabic | Assistant |
| --- | --- |
| ![The shop in Arabic](docs/screenshots/arabic.jpg) | ![Suggestions of the assistant](docs/screenshots/assistant.jpg) |

**On a phone**

![The home page, the cart, and a product in Arabic on a phone](docs/screenshots/phones.jpg)

## Built with

- HTML5 and CSS3, with CSS variables for the brand colors
- Vanilla JavaScript, with no frameworks or libraries
- Custom elements for the shared navbar and footer
- scrypt to hash passwords on the server, and the Web Crypto API in the demo
- Node.js, Express, PostgreSQL, Prisma, and Zod for the back end
- Brevo to send the emails, Gemini for the assistant and the translate and description buttons, and PayTabs for the card payments
- Font Awesome for icons
- Playwright, Vitest, Supertest, and ESLint for the tests, with GitHub Actions
- GitHub Pages for the demo, and Render with Neon for the live store

## Try it

1. Open the [demo](https://fayez05.github.io/FAYNEX/) and add a product to the cart.
2. Use the coupon `FAYNEX10` for 10% off.
3. Create an account with any test email, then place an order with **Cash on Delivery**.
4. Open the [dashboard](https://fayez05.github.io/FAYNEX/dashboard/dashboard.html) and change the order status.
5. Go back to your profile to see the new status.

This is a demo: no real payments are made. Please do not use a real password or card number. The checkout page shows a test card.

## Run it locally

```bash
git clone https://github.com/fayez05/FAYNEX.git
```

### Demo, without the server

Open the folder in VS Code and start `index.html` with the Live Server extension. There is nothing to install or build.

### With the server and database

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/). Run this in the project folder, then open http://localhost:3000:

```bash
docker compose up --build
```

The first start creates the database and fills it with the products. The data stays after a restart. Press `Ctrl+C` to stop.

No emails are sent from your computer. They are written in the terminal.

To open the dashboard on your computer, log in with `admin@example.com` and the password `admin-password`. The live site refuses this password.

### API

| Route | Sends |
| --- | --- |
| `GET /api/products` | All visible products |
| `GET /api/products/:id` | One product |
| `GET /api/categories` | The categories |
| `GET /api/health` | If the server and database work |
| `POST /api/auth/register` | The new account |
| `POST /api/auth/login`, `POST /api/auth/logout` | Starts or ends the session cookie |
| `POST /api/auth/forgot-password` | Sends the email with the link. The answer is the same without an account |
| `POST /api/auth/reset-password` | Saves the new password, with the token of the link |
| `POST /api/auth/confirm-email` | Confirms the email, with the token of the link |
| `POST /api/account/confirm-email` | Sends the link to confirm the email again |
| `GET /api/account`, `PUT /api/account` | The account of the logged in customer |
| `PUT /api/account/language` | Changes the main language of the account |
| `PUT /api/account/password` | Changes the password |
| `PUT /api/account/email` | Changes the email, with the current password |
| `PUT /api/account/image`, `DELETE /api/account/image` | The picture of the account |
| `POST /api/account/delete` | Deletes the account. Its old orders stay without personal data |
| `GET /api/cart`, `PATCH /api/cart` | The cart of the logged in customer |
| `POST /api/cart/merge` | Adds the guest cart after login |
| `GET /api/wishlist`, `PATCH /api/wishlist` | The wishlist of the logged in customer |
| `POST /api/coupons/check` | The discount of a coupon code |
| `GET /api/orders`, `POST /api/orders` | The orders of the logged in customer, or a new order |
| `POST /api/orders/:number/cancel` | Cancels a pending order, and returns the money of a card |
| `POST /api/orders/:number/pay` | Opens the payment page of a card order |
| `POST /api/orders/:number/check-payment` | Asks PayTabs if the order is paid |
| `POST /api/payments/callback` | PayTabs says that a payment has news, with its signature |
| `GET /api/products/:id/reviews` | The reviews of one product |
| `PUT` or `DELETE /api/products/:id/review` | The customer's own review |
| `POST /api/assistant/confirm` | Saves that the customer is 18 or older, before the chat |
| `POST /api/assistant` | The answer of the assistant, sent while it is written |
| `POST /api/messages` | A message from the Contact page |
| `POST /api/subscribers`, `POST /api/subscribers/leave` | Joins the newsletter, or leaves it with the token of the link |

These routes are for the admin only:

| Route | What it does |
|---|---|
| `GET /api/admin/dashboard` | All products, coupons, and subscribers, and the newest messages |
| `GET /api/admin/orders` | One page of the orders, with a search and a status |
| `GET /api/admin/customers` | One page of the customers, with a search |
| `GET /api/admin/customers/:id/orders` | The orders of one customer |
| `GET /api/admin/numbers` | How many orders and customers, and the revenue |
| `GET /api/admin/sales` | The sales and profit between the given dates |
| `GET /api/admin/product-sales` | How many pieces of every product were sold |
| `POST /api/admin/products` | Adds a product |
| `PUT` or `DELETE /api/admin/products/:id` | Edits or deletes a product |
| `PUT /api/admin/offers` | Puts a discount on many products, or ends it with `0` |
| `POST /api/admin/coupons` | Adds a coupon |
| `PUT /api/admin/coupons/:code`, `DELETE /api/admin/coupons/:code` | Stops, starts, limits, or deletes a coupon |
| `POST /api/admin/categories` | Adds a category |
| `PUT /api/admin/categories/:id` | Edits a category |
| `DELETE /api/admin/categories/:id` | Deletes a category that has no products |
| `POST /api/admin/translate` | Translates the texts of a form between Arabic and English |
| `POST /api/admin/describe` | Writes the description of a product in both languages |
| `POST /api/admin/images` | Uploads an image of a product or category |
| `PUT /api/admin/orders/:number/status` | Changes the order status, with the stock and the refund |
| `POST /api/admin/messages/read` | Marks messages as read |
| `PUT /api/admin/settings` | Changes the store settings |
| `PUT /api/admin/points-settings` | Changes how customers collect points, and what they are worth |
| `POST /api/admin/customers/:id/points` | Adds or removes points of a customer |
| `GET /api/admin/my-address` | The IP address that the server sees, to check `TRUST_PROXY` |
| `GET /api/admin/audit-log` | Who changed what, and when |

Every error has the same shape: `{ "error": { "code": "NOT_FOUND", "message": "..." } }`

### Tests

- **Server:** the API with a real PostgreSQL database, such as many orders at the same moment for the last piece
- **Browser:** the pages in the demo, on desktop and mobile sizes, and again with the server
- **Code and links:** ESLint, and a check of every link and file

GitHub Actions runs all of them on every pull request, and stops it if the tests run less than 70% of the code of the pages.

```bash
npm ci
npx playwright install chromium
npm test
```

The server tests also need `npm ci` inside `server`, and a test database:

```bash
docker run --rm -d --name faynex-test-db -p 5434:5432 -e POSTGRES_USER=faynex -e POSTGRES_PASSWORD=faynex -e POSTGRES_DB=faynex_test postgres:16
npm test --prefix server
npm run test:server
```

## Deployment

GitHub Pages can only host the demo. The store with the server is ready for [Render](https://render.com) (server) and [Neon](https://neon.com) (database), and both have a free plan. The settings are in `render.yaml`.

1. Create a project in Neon, turn off **Connection pooling** in the **Connect** window, and copy the connection string.
2. In Render, choose **New > Blueprint** and connect this repository.
3. Render asks for the values that must stay secret:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | The connection string from Neon |
| `ADMIN_EMAIL` | The email of the first admin |
| `ADMIN_PASSWORD` | A strong password of 12 characters or more |
| `BREVO_API_KEY` | A key from [Brevo](https://www.brevo.com), to send the emails |
| `EMAIL_FROM` | The sender that is verified in Brevo |
| `GEMINI_API_KEY` | A free key from [Google AI Studio](https://aistudio.google.com), for the assistant, the translations, and the descriptions |
| `PAYTABS_PROFILE_ID`, `PAYTABS_SERVER_KEY` | The number and the server key of a **test** profile on [PayTabs](https://merchant.paytabs.com), for the card payments |

4. The first start creates the tables, products, and admin account. After that, delete `ADMIN_EMAIL` and `ADMIN_PASSWORD` from Render.
5. Log in as the admin and open `/api/admin/my-address`. If it is not your own IP address, change `TRUST_PROXY`.

The assistant uses the free plan of Gemini. Its terms ask for users who are 18 or older, and do not allow it for visitors from the European Economic Area, the United Kingdom, or Switzerland, so the store hides the chat for them. Google may read the messages, so the name, email, and orders of the customer are never sent. Without the key, the store works with the ready questions only, and the translate and description buttons are hidden.

The card number is written on the page of PayTabs and never reaches the store. The server asks PayTabs before an order becomes paid, and does not trust the browser. Without the PayTabs key, the checkout has only cash on delivery.

Render updates the store after every merge into `main`, when the checks pass. On the free plan, the server sleeps after 15 minutes without visitors, so the next visit takes longer. To keep this short, the start updates the tables only when a migration is missing.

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
│   ├── i18n.js        The language and direction of the page
│   ├── locales/       The texts, with one file for each language
│   ├── main.js        Cart, wishlist, accounts, and currency
│   ├── account.js     Account forms for customers and the admin
│   ├── default-products.js  The first products, in both languages
│   ├── products.js    Products, reviews, and stock
│   ├── points.js      Rules of the points
│   ├── assistant.js   Ready questions and the AI chat
│   ├── components.js  Navbar and footer
│   ├── admin.js       Shared dashboard code
│   └── admin-data.js  Orders and numbers of the dashboard
├── images/            Product and site images
├── server/            API and database
│   ├── prisma/        Tables, migrations, and default data
│   ├── src/           Express app, and locales/ with the texts of the errors and emails
│   └── tests/         API tests
├── tests/             Browser tests
└── docs/              Screenshots
```

## Author

**Fayiz Al Shawaheen** · [GitHub](https://github.com/fayez05)
