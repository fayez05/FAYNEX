/* ==================================================
   SHARED COMPONENTS (Navbar & Footer)
   Edit them here once, and every page is updated.

   Usage in HTML:
   <site-navbar></site-navbar>
   <site-footer></site-footer>

   This file is loaded inside <head>, so the navbar
   appears immediately with the page.
================================================== */


/* ==============================
   1. PATH TO THE PROJECT ROOT
============================== */

// "" for index.html and "../" for the files inside pages/
const COMPONENTS_ROOT = document.currentScript
    .getAttribute("src")
    .split("js/components.js")[0];


/* ==============================
   2. MENU LINKS
   Used by the navbar and the footer.
   Add a new link here only.
============================== */

const SITE_LINKS = [
    { text: "Home", href: "index.html" },
    { text: "Shop", href: "pages/shop.html" },
    { text: "Categories", href: "pages/categories-customers.html" },
    { text: "About", href: "pages/about.html" },
    { text: "Contact", href: "pages/contact.html" }
];

// Is this link the open page? The address of Home can end without index.html
function isOpenPage(link) {
    const getPath = path => path.replace(/index\.html$/, "");
    const linkPath = new URL(COMPONENTS_ROOT + link.href, window.location.href).pathname;

    return getPath(linkPath) === getPath(window.location.pathname);
}

function createSiteLinks() {
    return SITE_LINKS.map(function (link) {
        const current = isOpenPage(link) ? ' aria-current="page"' : "";

        return `<li><a href="${COMPONENTS_ROOT}${link.href}"${current}>${link.text}</a></li>`;
    }).join("");
}


/* ==============================
   3. NAVBAR
============================== */

class SiteNavbar extends HTMLElement {

    connectedCallback() {

        this.innerHTML = `
            <nav class="navbar">

                <!-- Logo -->
                <div class="logo">
                    <a href="${COMPONENTS_ROOT}index.html">
                        <img src="${COMPONENTS_ROOT}images/FAYNEX-logo.png" alt="FAYNEX Logo">
                    </a>
                </div>


                <!-- Menu Links -->
                <ul class="nav-links">
                    ${createSiteLinks()}
                </ul>


                <!-- Icons -->
                <div class="nav-icons">

                    <!-- Search -->
                    <div class="search-container">

                        <button class="search-toggle" type="button"
                            aria-label="Open search" aria-expanded="false">
                            <i class="fa-solid fa-magnifying-glass"></i>
                        </button>

                        <form class="search-form"
                            action="${COMPONENTS_ROOT}pages/shop.html" method="GET" hidden>

                            <input
                                type="search"
                                name="search"
                                placeholder="Search products..."
                                aria-label="Search products"
                                autocomplete="off"
                            >

                            <button type="submit" aria-label="Submit search">
                                <i class="fa-solid fa-arrow-right"></i>
                            </button>

                        </form>

                    </div>


                    <!-- Cart -->
                    <a href="${COMPONENTS_ROOT}pages/cart.html" class="cart-icon" aria-label="Shopping Cart">

                        <i class="fa-solid fa-cart-shopping"></i>

                        <span class="cart-count">0</span>

                    </a>


                    <!-- Profile (main.js opens Profile when logged in) -->
                    <a href="${COMPONENTS_ROOT}pages/login.html" aria-label="My Account">
                        <i class="fa-solid fa-user"></i>
                    </a>

                </div>


                <!-- Mobile Menu Button -->
                <button class="menu-toggle" type="button"
                    aria-label="Toggle navigation" aria-expanded="false">

                    <i class="fa-solid fa-bars"></i>

                </button>

            </nav>
        `;

    }

}

customElements.define("site-navbar", SiteNavbar);


/* ==============================
   4. FOOTER
   main.js fills the contact details
   from the dashboard Settings.
============================== */

class SiteFooter extends HTMLElement {

    connectedCallback() {

        this.innerHTML = `
            <footer class="footer">

                <div class="footer-container">

                    <!-- Logo & About -->
                    <div class="footer-box">

                        <h2>FAYNEX</h2>

                        <p>
                            Your trusted store for the latest
                            electronics and smart devices.
                        </p>

                    </div>


                    <!-- Quick Links -->
                    <div class="footer-box">

                        <h3>Quick Links</h3>

                        <ul>
                            ${createSiteLinks()}
                        </ul>

                    </div>


                    <!-- Contact -->
                    <div class="footer-box">

                        <h3>Contact Us</h3>

                        <p>Email: info@faynex.com</p>

                        <p>Phone: +962 7XX XXX XXX</p>

                        <p>Amman, Jordan</p>

                    </div>

                </div>


                <div class="footer-bottom">

                    <p>© 2026 FAYNEX. All Rights Reserved.</p>

                </div>

            </footer>
        `;

    }

}

customElements.define("site-footer", SiteFooter);
