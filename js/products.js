
/* ==================================================
   FAYNEX - PRODUCTS CATALOG
   One place for all product information.
   Images are file names inside the images folder.
================================================== */


/* ==============================
   1. PRODUCTS LIST
============================== */

const FAYNEX_PRODUCTS = [

    {
        id: "iphone-17-pro-max",
        name: "iPhone 17 Pro Max",
        category: "smartphones",
        categoryName: "Smartphones",
        price: 1099,
        image: "iphone17proMax.jpg",
        description:
            "Experience the iPhone 17 Pro Max with the powerful A19 Pro chip, " +
            "advanced triple-camera system, titanium design, and an immersive " +
            "Super Retina XDR display. Built for performance, creativity, and all-day battery life.",
        features: [
            "A19 Pro Chip",
            "6.9-inch Super Retina XDR Display",
            "Triple 48MP Camera System",
            "Titanium Design",
            "Face ID & 5G"
        ],
        colors: [
            { name: "Silver", image: "iphone17proMaxSilver.jpg" },
            { name: "Black", image: "iphone17proMaxBlack.jpg" },
            { name: "Blue", image: "iphone17proMaxBlue.jpg" },
            { name: "Gold", image: "iphone17proMaxGold.jpg" }
        ],
        storage: ["256GB", "512GB", "1TB"],
        // Price for each storage size (JOD)
        storagePrices: { "256GB": 1099, "512GB": 1299, "1TB": 1499 }
    },

    {
        id: "samsung-galaxy-s26",
        name: "Samsung Galaxy S26",
        category: "smartphones",
        categoryName: "Smartphones",
        price: 699,
        image: "SamsungGalaxyS26.jpg",
        description:
            "The Samsung Galaxy S26 combines a bright AMOLED display, a fast processor, " +
            "and a versatile camera system in a slim design made for everyday use.",
        features: [
            "Dynamic AMOLED 2X Display",
            "Triple Camera System",
            "Long-lasting Battery",
            "Fast Wireless Charging",
            "5G Connectivity"
        ],
        colors: [],
        storage: ["256GB", "512GB"],
        // Price for each storage size (JOD)
        storagePrices: { "256GB": 699, "512GB": 789 }
    },

    {
        id: "macbook-pro-m5",
        name: "MacBook Pro M5",
        category: "laptops",
        categoryName: "Laptops",
        price: 1399,
        image: "MacBookProM5.jpg",
        description:
            "MacBook Pro with the M5 chip delivers fast performance for work, design, " +
            "and development, with a stunning Liquid Retina XDR display and all-day battery life.",
        features: [
            "Apple M5 Chip",
            "Liquid Retina XDR Display",
            "All-day Battery Life",
            "Studio-quality Microphones",
            "Thunderbolt Ports"
        ],
        colors: [],
        storage: ["512GB", "1TB", "2TB"],
        // Price for each storage size (JOD)
        storagePrices: { "512GB": 1399, "1TB": 1599, "2TB": 1899 }
    },

    {
        id: "asus-rog-strix",
        name: "ASUS ROG Strix",
        category: "gaming",
        categoryName: "Gaming",
        price: 1299,
        image: "ASUS-ROG-Strix.jpg",
        description:
            "The ASUS ROG Strix gaming laptop is built for smooth gameplay, with a " +
            "high refresh rate display, powerful graphics, and an advanced cooling system.",
        features: [
            "High Refresh Rate Display",
            "Dedicated Gaming Graphics",
            "RGB Backlit Keyboard",
            "Advanced Cooling System",
            "Wi-Fi 6E"
        ],
        colors: [],
        storage: ["1TB", "2TB"],
        // Price for each storage size (JOD)
        storagePrices: { "1TB": 1299, "2TB": 1449 }
    },

    {
        id: "apple-watch-ultra",
        name: "Apple Watch Ultra",
        category: "smart-watches",
        categoryName: "Smart Watches",
        price: 649,
        image: "Apple-Watch-Ultra.jpg",
        description:
            "Apple Watch Ultra is made for adventure, with a rugged titanium case, " +
            "a bright display, precise GPS, and advanced health and fitness tracking.",
        features: [
            "Rugged Titanium Case",
            "Always-On Bright Display",
            "Precision Dual-frequency GPS",
            "Health & Fitness Tracking",
            "Water Resistant"
        ],
        colors: [],
        storage: []
    },

    {
        id: "sony-wh-1000xm6",
        name: "Sony WH-1000XM6",
        category: "accessories",
        categoryName: "Accessories",
        price: 299,
        image: "Sony-WH-1000XM6.jpg",
        description:
            "Sony WH-1000XM6 wireless headphones offer industry-leading noise cancellation, " +
            "rich sound, and a comfortable design for long listening sessions.",
        features: [
            "Industry-leading Noise Cancellation",
            "High-Resolution Audio",
            "Long Battery Life",
            "Quick Charging",
            "Comfortable Lightweight Design"
        ],
        colors: [],
        storage: []
    },

    {
        id: "playstation-6",
        name: "PlayStation 6",
        category: "gaming",
        categoryName: "Gaming",
        price: 549,
        image: "PlayStation6.jpg",
        description:
            "PlayStation 6 brings next-generation gaming with fast loading, " +
            "stunning graphics, and an immersive wireless controller.",
        features: [
            "Ultra-fast SSD",
            "4K Gaming Graphics",
            "Ray Tracing Support",
            "Wireless Controller",
            "3D Audio"
        ],
        colors: [],
        storage: []
    },

    {
        id: "samsung-oled-tv",
        name: "Samsung OLED TV",
        category: "tvs",
        categoryName: "TVs",
        price: 1199,
        image: "Samsung-OLED-TV.jpg",
        description:
            "Samsung OLED TV delivers deep blacks, vivid colors, and smart features " +
            "for an amazing home entertainment experience.",
        features: [
            "4K OLED Display",
            "HDR Support",
            "Smart TV Apps",
            "Dolby Atmos Sound",
            "Slim Modern Design"
        ],
        colors: [],
        storage: []
    }

];


/* ==============================
   2. CATEGORIES LIST
============================== */

const DEFAULT_CATEGORIES = [
    {
        id: "smartphones",
        name: "Smartphones",
        icon: "fa-mobile-screen",
        image: "phones.jpg",
        description: "Explore our latest smartphones."
    },
    {
        id: "laptops",
        name: "Laptops",
        icon: "fa-laptop",
        image: "laptops.jpg",
        description: "Powerful laptops for work and gaming."
    },
    {
        id: "tvs",
        name: "TVs",
        icon: "fa-tv",
        image: "tv.jpg",
        description: "Enjoy stunning picture and immersive entertainment."
    },
    {
        id: "smart-watches",
        name: "Smart Watches",
        icon: "fa-clock",
        image: "smartwatch.jpg",
        description: "Stay connected wherever you go."
    },
    {
        id: "accessories",
        name: "Accessories",
        icon: "fa-headphones",
        image: "accessories.jpg",
        description: "Find useful accessories for your devices."
    },
    {
        id: "gaming",
        name: "Gaming",
        icon: "fa-gamepad",
        image: "gaming.jpg",
        description: "Discover consoles and gaming devices."
    }
];

// The categories of the database, or the ones saved in the demo
function getStoreCategories() {

    if (SERVER_DATA) {
        return SERVER_DATA.categories;
    }

    try {
        const categories = JSON.parse(localStorage.getItem("faynexCategories"));
        return Array.isArray(categories) ? categories : DEFAULT_CATEGORIES;
    } catch {
        return DEFAULT_CATEGORIES;
    }
}

function saveStoreCategories(categories) {

    if (SERVER_DATA) {
        SERVER_DATA.categories = categories;
        return;
    }

    localStorage.setItem("faynexCategories", JSON.stringify(categories));
}

// Get a category name from its id
function getCategoryName(categoryId) {
    const category = getStoreCategories().find(function (item) {
        return item.id === categoryId;
    });

    return category ? category.name : categoryId;
}


/* ==============================
   3. PRODUCTS STORE
   The admin can change products, so the list is saved
   in localStorage ("faynexProducts"). The first time,
   it starts from FAYNEX_PRODUCTS above.
   With the server, the products come from the database.
============================== */

// Add the admin fields to a product
function completeProductData(product, index) {
    return {
        brand: "",
        sku: "SKU-" + String(1001 + index),
        stock: 20,
        status: "Active",
        createdAt: "2026-10-" + String(10 + index).padStart(2, "0"),
        colors: [],
        storage: [],
        features: [],
        ...product
    };
}

// Change this number when FAYNEX_PRODUCTS changes (e.g. new prices),
// so browsers with an old saved list get the new data.
const PRODUCTS_DATA_VERSION = "2";

// Get all products (saved list or the default list)
function getStoreProducts() {

    if (SERVER_DATA) {
        return SERVER_DATA.products;
    }

    const defaultProducts = FAYNEX_PRODUCTS.map(completeProductData);

    let savedProducts = null;

    try {
        savedProducts = JSON.parse(localStorage.getItem("faynexProducts") || "null");
    } catch (error) {
        savedProducts = null;
    }

    if (!Array.isArray(savedProducts)) {
        return defaultProducts;
    }

    // Old saved data: use the new default products,
    // but keep the products the admin added
    if (localStorage.getItem("faynexProductsVersion") !== PRODUCTS_DATA_VERSION) {

        const defaultIds = defaultProducts.map(product => product.id);

        const adminProducts = savedProducts.filter(function (product) {
            return !defaultIds.includes(product.id);
        });

        const updatedProducts = defaultProducts.concat(adminProducts);

        saveStoreProducts(updatedProducts);

        return updatedProducts;
    }

    return savedProducts;
}

// Save all products
function saveStoreProducts(products) {

    // The database is changed by the API, this updates the open page
    if (SERVER_DATA) {
        SERVER_DATA.products = products;
        return;
    }
    localStorage.setItem("faynexProducts", JSON.stringify(products));
    localStorage.setItem("faynexProductsVersion", PRODUCTS_DATA_VERSION);
}

// Products customers can see (Active only)
function getVisibleProducts() {
    return getStoreProducts().filter(function (product) {
        return product.status !== "Hidden";
    });
}

// Image path: uploaded images are saved as data in the demo, or as
// "/uploads/..." with the server. Others are files of the images folder.
function getProductImageSrc(product, imagesPath) {
    return /^(data:|\/uploads\/)/.test(product.image || "")
        ? product.image
        : imagesPath + product.image;
}


/* ==============================
   4. PRODUCT HELPERS
============================== */

// Find a product by its id
function getProductById(productId) {
    return getVisibleProducts().find(function (product) {
        return product.id === productId;
    });
}

// Get products from the same category (without the current product)
function getRelatedProducts(product, limit = 4) {

    const products = getVisibleProducts();

    const sameCategory = products.filter(function (item) {
        return item.category === product.category && item.id !== product.id;
    });

    const otherProducts = products.filter(function (item) {
        return item.category !== product.category;
    });

    return sameCategory.concat(otherProducts).slice(0, limit);
}

// Price of a storage size (or the normal price)
function getStoragePrice(product, storageSize) {
    const storagePrice = product.storagePrices?.[storageSize];

    return Number.isFinite(Number(storagePrice)) && storagePrice !== undefined
        ? Number(storagePrice)
        : Number(product.price);
}


/* ==============================
   5. PRODUCT REVIEWS
   Saved in the database, or in localStorage
   ("faynexReviews") in the demo.
   Ratings are calculated from real reviews only.
============================== */

function getAllReviews() {

    if (SERVER_DATA) {
        return SERVER_DATA.reviews;
    }
    try {
        const reviews = JSON.parse(localStorage.getItem("faynexReviews") || "[]");
        return Array.isArray(reviews) ? reviews : [];
    } catch (error) {
        return [];
    }
}

function saveAllReviews(reviews) {

    if (SERVER_DATA) {
        SERVER_DATA.reviews = reviews;
        return;
    }
    localStorage.setItem("faynexReviews", JSON.stringify(reviews));
}

// Reviews of one product, newest first
function getProductReviews(productId) {
    return getAllReviews()
        .filter(review => review.productId === productId)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
}

// { average: 4.5, count: 2 }
function getProductRatingSummary(productId) {

    const reviews = getProductReviews(productId);

    if (reviews.length === 0) {
        return { average: 0, count: 0 };
    }

    const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0);

    return {
        average: Math.round((total / reviews.length) * 10) / 10,
        count: reviews.length
    };
}

// 4 -> "★★★★☆"
function getStarsText(rating) {
    const fullStars = Math.round(Number(rating) || 0);

    return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
}

// Fill a .product-rating element with stars and the reviews count
function renderRatingSummary(element, productId) {

    const summary = getProductRatingSummary(productId);

    element.innerHTML = "";

    const stars = document.createElement("span");
    stars.className = "stars";
    stars.textContent = getStarsText(summary.average);

    const count = document.createElement("span");
    count.textContent = summary.count
        ? ` ${summary.average} (${summary.count} ${summary.count === 1 ? "Review" : "Reviews"})`
        : " No reviews yet";

    element.append(stars, count);
}


/* ==============================
   OFFERS
   A discount in percent on one product. The price is
   already after the discount.
============================== */

function hasOffer(product) {
    return product.discount > 0 && product.originalPrice > product.price;
}


/* ==============================
   COST PRICE
   What the store pays for a product. With the server,
   only the dashboard gets it, and orders save it there.
============================== */

// A bigger storage size costs more, in the same ratio as its price
function getItemCost(product, storageSize) {

    if (!product || (product.cost ?? null) === null) {
        return null;
    }

    const originalPrice = product.originalPrice || product.price;
    const discount = originalPrice - product.price;
    const ratio = (getStoragePrice(product, storageSize) + discount) / originalPrice;

    return Math.round(Math.round(product.cost * 100) * ratio) / 100;
}


/* ==============================
   6. PRODUCT STOCK
   Checkout takes items from the stock,
   a cancelled order gives them back.
   With the server, the database does the same.
============================== */

const LOW_STOCK_LIMIT = 3;

function isLowStock(product) {
    return Number(product.stock) <= LOW_STOCK_LIMIT;
}

// Text for customers, or "" when there is enough
function getLowStockText(product) {
    return isLowStock(product) && product.stock > 0 ? `Only ${product.stock} left` : "";
}

// direction: -1 = take from stock, +1 = give back
function changeProductsStock(orderProducts, direction) {

    const products = getStoreProducts();

    (orderProducts || []).forEach(function (item) {

        const product = products.find(function (storeProduct) {
            return storeProduct.id === item.id || storeProduct.name === item.name;
        });

        if (!product) {
            return;
        }

        const quantity = Number(item.quantity) || 1;

        product.stock = Math.max(0, (Number(product.stock) || 0) + direction * quantity);
    });

    saveStoreProducts(products);
}

// Products in the cart that don't have enough stock
function getStockProblems(cartItems) {

    const products = getStoreProducts();
    const neededByProduct = {};
    const unavailableProducts = [];

    // The same product can be in the cart more than once (different colors)
    (cartItems || []).forEach(function (item) {

        const product = products.find(p => p.id === item.id || p.name === item.name);

        // Deleted or hidden by the admin: can't be bought anymore
        if (!product || product.status === "Hidden") {

            if (!unavailableProducts.some(problem => problem.name === item.name)) {
                unavailableProducts.push({ name: item.name || "A product", unavailable: true });
            }

            return;
        }

        neededByProduct[product.id] = (neededByProduct[product.id] || 0) + (Number(item.quantity) || 1);
    });

    const stockProblems = Object.entries(neededByProduct)
        .map(function ([productId, needed]) {
            const product = products.find(p => p.id === productId);
            return { name: product.name, needed, stock: Number(product.stock) || 0 };
        })
        .filter(problem => problem.needed > problem.stock);

    return unavailableProducts.concat(stockProblems);
}


/* ==============================
   7. PRODUCT CARDS (Home & Shop)
   Containers with data-store-products are filled
   from the products store, so admin changes appear.
============================== */

function createProductCard(product, detailsPath, imagesPath) {

    const link = detailsPath + "?id=" + encodeURIComponent(product.id);
    const isOutOfStock = Number(product.stock) <= 0;

    const card = document.createElement("div");
    card.className = "product-card";
    card.dataset.productId = product.id;
    card.dataset.imagesPath = imagesPath;
    card.dataset.category = product.category;
    card.dataset.date = product.createdAt || "";
    card.dataset.rating = getProductRatingSummary(product.id).average;


    /* Image */

    const imageBox = document.createElement("div");
    imageBox.className = "product-image";

    const imageLink = document.createElement("a");
    imageLink.href = link;

    const image = document.createElement("img");
    image.src = getProductImageSrc(product, imagesPath);
    image.alt = product.name;

    imageLink.appendChild(image);
    imageBox.appendChild(imageLink);

    const lowStockText = getLowStockText(product);

    if (lowStockText) {
        const badge = document.createElement("span");
        badge.className = "low-stock-badge";
        badge.textContent = lowStockText;
        imageBox.appendChild(badge);
    }


    if (hasOffer(product)) {
        const badge = document.createElement("span");
        badge.className = "offer-badge";
        badge.textContent = `-${product.discount}%`;
        imageBox.appendChild(badge);
    }

    /* Information */

    const info = document.createElement("div");
    info.className = "product-info";

    const title = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.href = link;
    titleLink.textContent = product.name;
    title.appendChild(titleLink);

    const rating = document.createElement("div");
    rating.className = "product-rating";
    renderRatingSummary(rating, product.id);

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatCurrency(addTax(product.price));

    const oldPrice = document.createElement("del");
    oldPrice.className = "old-price";
    oldPrice.textContent = hasOffer(product) ? formatCurrency(addTax(product.originalPrice)) : "";


    /* Buttons */

    const buttons = document.createElement("div");
    buttons.className = "product-buttons";

    const cartButton = document.createElement("button");
    cartButton.className = "cart-btn";
    cartButton.textContent = isOutOfStock ? "Out of Stock" : "Add to Cart";
    cartButton.disabled = isOutOfStock;

    const favoriteButton = document.createElement("button");
    favoriteButton.className = "favorite-btn";
    favoriteButton.textContent = "❤️";

    buttons.append(cartButton, favoriteButton);
    info.append(title, rating, price, oldPrice, buttons);
    card.append(imageBox, info);

    return card;
}


function renderStoreProductCards() {

    document.querySelectorAll("[data-store-products]").forEach(function (container) {

        const limit = Number(container.dataset.limit) || Infinity;
        const detailsPath = container.dataset.detailsPath || "product-details.html";
        const imagesPath = container.dataset.imagesPath || "../images/";

        const products = getVisibleProducts().slice(0, limit);

        container.innerHTML = "";

        products.forEach(function (product) {
            container.appendChild(createProductCard(product, detailsPath, imagesPath));
        });

    });
}

// Run now, before main.js connects the cart and favorite buttons
renderStoreProductCards();


/* ==============================
   8. CATEGORY CARDS AND LISTS
   Filled from the categories store, like the products
============================== */

function createCategoryLink(category, shopPath, className) {

    const link = document.createElement("a");
    link.className = className;
    link.href = shopPath + "?category=" + encodeURIComponent(category.id);

    return link;
}

function createCategoryImage(category, imagesPath) {

    const image = document.createElement("img");
    image.src = getProductImageSrc(category, imagesPath);
    image.alt = category.name;

    return image;
}

// Home page: the whole card is a link
function createSmallCategoryCard(category, shopPath, imagesPath) {

    const card = createCategoryLink(category, shopPath, "category-card");
    const name = document.createElement("h3");
    name.textContent = category.name;

    card.append(createCategoryImage(category, imagesPath), name);

    return card;
}

// Categories page: with the description and a button
function createBigCategoryCard(category, shopPath, imagesPath) {

    const card = document.createElement("article");
    card.className = "customer-category-card";

    const imageBox = document.createElement("div");
    imageBox.className = "customer-category-image";
    imageBox.appendChild(createCategoryImage(category, imagesPath));

    const info = document.createElement("div");
    info.className = "customer-category-info";

    const name = document.createElement("h2");
    name.textContent = category.name;

    const description = document.createElement("p");
    description.textContent = category.description;

    const link = createCategoryLink(category, shopPath, "explore-btn");
    link.innerHTML = 'Explore Category <i class="fa-solid fa-arrow-right"></i>';

    info.append(name, description, link);
    card.append(imageBox, info);

    return card;
}

function renderStoreCategories() {

    const categories = getStoreCategories();

    document.querySelectorAll("[data-store-categories]").forEach(function (container) {

        const { storeCategories: size, shopPath, imagesPath } = container.dataset;
        const createCard = size === "small" ? createSmallCategoryCard : createBigCategoryCard;

        container.replaceChildren(...categories.map(category => createCard(category, shopPath, imagesPath)));
    });

    // Lists in the forms (Shop filter and Add Product)
    document.querySelectorAll("[data-category-options]").forEach(function (select) {
        select.append(...categories.map(category => new Option(category.name, category.id)));
    });
}

renderStoreCategories();

// The Special Offers section of the Home page
function renderSpecialOffers() {

    const biggestOffer = Math.max(0, ...getVisibleProducts().filter(hasOffer).map(product => product.discount));

    document.querySelectorAll(".special-offers").forEach(function (section) {
        section.querySelector("#biggest-offer").textContent = biggestOffer;
        section.hidden = biggestOffer === 0;
    });
}

renderSpecialOffers();
