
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
        specifications: [
            { name: "Processor", value: "Apple A19 Pro" },
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.9-inch Super Retina XDR, 120Hz" },
            { name: "Camera", value: "Triple 48MP" },
            { name: "Battery", value: "Up to 39 hours of video" }
        ],
        colors: [
            { name: "Silver", image: "iphone17proMaxSilver.jpg" },
            { name: "Black", image: "iphone17proMaxBlack.jpg" },
            { name: "Blue", image: "iphone17proMaxBlue.jpg" },
            { name: "Gold", image: "iphone17proMaxGold.jpg" }
        ],
        stock: 120,
        optionNames: ["Storage"],
        // Price for each option (JOD)
        optionPrices: { "256GB": 1099, "512GB": 1299, "1TB": 1499 },
        translations: {
            ar: {
                name: "آيفون 17 برو ماكس",
                description:
                    "استمتع بآيفون 17 برو ماكس مع شريحة A19 برو القوية، ونظام كاميرا ثلاثي متطور، " +
                    "وتصميم من التيتانيوم، وشاشة سوبر ريتنا إكس دي آر الغامرة. " +
                    "صُمم للأداء والإبداع وبطارية تدوم طوال اليوم.",
                features: [
                    "شريحة A19 برو",
                    "شاشة سوبر ريتنا إكس دي آر قياس 6.9 بوصة",
                    "نظام كاميرا ثلاثي بدقة 48 ميجابكسل",
                    "تصميم من التيتانيوم",
                    "بصمة الوجه وشبكة الجيل الخامس"
                ],
                words: {
                    "Apple A19 Pro": "أبل A19 برو",
                    "6.9-inch Super Retina XDR, 120Hz": "سوبر ريتنا إكس دي آر 6.9 بوصة، 120 هرتز",
                    "Triple 48MP": "ثلاثية بدقة 48 ميجابكسل",
                    "Up to 39 hours of video": "حتى 39 ساعة من الفيديو"
                }
            }
        }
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
        specifications: [
            { name: "Processor", value: "Octa-core" },
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.3-inch Dynamic AMOLED 2X, 120Hz" },
            { name: "Camera", value: "Triple, 50MP main" },
            { name: "Battery", value: "4300 mAh" }
        ],
        colors: [],
        stock: 40,
        optionNames: ["Storage"],
        // Price for each option (JOD)
        optionPrices: { "256GB": 699, "512GB": 789 },
        translations: {
            ar: {
                name: "سامسونج جالكسي S26",
                description:
                    "يجمع سامسونج جالكسي S26 بين شاشة أموليد ساطعة ومعالج سريع " +
                    "ونظام كاميرا متعدد الاستخدامات، في تصميم نحيف للاستخدام اليومي.",
                features: [
                    "شاشة ديناميك أموليد 2X",
                    "نظام كاميرا ثلاثي",
                    "بطارية تدوم طويلًا",
                    "شحن لاسلكي سريع",
                    "اتصال بشبكة الجيل الخامس"
                ],
                words: {
                    "Octa-core": "ثماني النواة",
                    "6.3-inch Dynamic AMOLED 2X, 120Hz": "ديناميك أموليد 2X قياس 6.3 بوصة، 120 هرتز",
                    "Triple, 50MP main": "ثلاثية، الرئيسية 50 ميجابكسل"
                }
            }
        }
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
        specifications: [
            { name: "Processor", value: "Apple M5, 10-core" },
            { name: "Graphics Card", value: "Apple M5, 10-core" },
            { name: "Screen", value: "14.2-inch Liquid Retina XDR, 120Hz" },
            { name: "Battery", value: "Up to 24 hours" },
            { name: "Weight", value: "1.55 kg" }
        ],
        colors: [],
        stock: 60,
        optionNames: ["Memory", "Storage"],
        // Price for each option (JOD)
        optionPrices: {
            "16GB / 512GB": 1399,
            "16GB / 1TB": 1599,
            "24GB / 1TB": 1749,
            "24GB / 2TB": 1899
        },
        translations: {
            ar: {
                name: "ماك بوك برو M5",
                description:
                    "يقدم ماك بوك برو مع شريحة M5 أداءً سريعًا للعمل والتصميم والبرمجة، " +
                    "مع شاشة ليكويد ريتنا إكس دي آر المذهلة وبطارية تدوم طوال اليوم.",
                features: [
                    "شريحة أبل M5",
                    "شاشة ليكويد ريتنا إكس دي آر",
                    "بطارية تدوم طوال اليوم",
                    "ميكروفونات بجودة الاستوديو",
                    "منافذ ثندربولت"
                ],
                words: {
                    "Apple M5, 10-core": "أبل M5، بعشر أنوية",
                    "14.2-inch Liquid Retina XDR, 120Hz": "ليكويد ريتنا إكس دي آر 14.2 بوصة، 120 هرتز",
                    "Up to 24 hours": "حتى 24 ساعة"
                }
            }
        }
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
        specifications: [
            { name: "Processor", value: "Intel Core Ultra 9" },
            { name: "Graphics Card", value: "NVIDIA GeForce RTX 5070 Ti" },
            { name: "Screen", value: "16-inch 2.5K, 240Hz" },
            { name: "Battery", value: "90 Wh" },
            { name: "Weight", value: "2.5 kg" }
        ],
        colors: [],
        stock: 40,
        optionNames: ["Memory", "Storage"],
        // Price for each option (JOD)
        optionPrices: {
            "16GB / 1TB": 1299,
            "32GB / 1TB": 1399,
            "32GB / 2TB": 1449
        },
        translations: {
            ar: {
                name: "أسوس روج ستريكس",
                description:
                    "صُمم لابتوب الألعاب أسوس روج ستريكس للعب سلس، مع شاشة بمعدل تحديث عالٍ " +
                    "ورسومات قوية ونظام تبريد متطور.",
                features: [
                    "شاشة بمعدل تحديث عالٍ",
                    "كرت شاشة مخصص للألعاب",
                    "لوحة مفاتيح بإضاءة ملونة",
                    "نظام تبريد متطور",
                    "واي فاي 6E"
                ],
                words: {
                    "Intel Core Ultra 9": "إنتل كور ألترا 9",
                    "NVIDIA GeForce RTX 5070 Ti": "إنفيديا جي فورس آر تي إكس 5070 تي آي",
                    "16-inch 2.5K, 240Hz": "16 بوصة بدقة 2.5K، 240 هرتز"
                }
            }
        }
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
        specifications: [
            { name: "Size", value: "49mm" },
            { name: "Battery", value: "Up to 36 hours" },
            { name: "Water Resistance", value: "100 meters" },
            { name: "Compatibility", value: "iPhone" }
        ],
        colors: [],
        translations: {
            ar: {
                name: "ساعة أبل ألترا",
                description:
                    "صُممت ساعة أبل ألترا للمغامرات، بهيكل متين من التيتانيوم وشاشة ساطعة " +
                    "وتحديد دقيق للموقع وتتبع متقدم للصحة واللياقة.",
                features: [
                    "هيكل متين من التيتانيوم",
                    "شاشة ساطعة تعمل دائمًا",
                    "تحديد موقع دقيق بترددين",
                    "تتبع الصحة واللياقة",
                    "مقاومة للماء"
                ],
                words: {
                    "Up to 36 hours": "حتى 36 ساعة",
                    "iPhone": "آيفون"
                }
            }
        }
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
        specifications: [
            { name: "Connection", value: "Bluetooth 5.3" },
            { name: "Battery", value: "Up to 30 hours" },
            { name: "Noise Cancelling", value: "Yes" },
            { name: "Weight", value: "254 g" }
        ],
        colors: [],
        translations: {
            ar: {
                name: "سوني WH-1000XM6",
                description:
                    "تقدم سماعات سوني WH-1000XM6 اللاسلكية عزلًا رائدًا للضوضاء وصوتًا غنيًا " +
                    "وتصميمًا مريحًا لجلسات الاستماع الطويلة.",
                features: [
                    "عزل رائد للضوضاء",
                    "صوت عالي الدقة",
                    "بطارية تدوم طويلًا",
                    "شحن سريع",
                    "تصميم مريح وخفيف الوزن"
                ],
                words: {
                    "Bluetooth 5.3": "بلوتوث 5.3",
                    "Up to 30 hours": "حتى 30 ساعة"
                }
            }
        }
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
        specifications: [
            { name: "Storage", value: "SSD" },
            { name: "Resolution", value: "4K" },
            { name: "In the Box", value: "Console, wireless controller, HDMI cable, power cable" }
        ],
        colors: [],
        translations: {
            ar: {
                name: "بلايستيشن 6",
                description:
                    "يقدم بلايستيشن 6 الجيل القادم من الألعاب، بتحميل سريع " +
                    "ورسومات مذهلة ويد تحكم لاسلكية غامرة.",
                features: [
                    "قرص تخزين فائق السرعة",
                    "رسومات ألعاب بدقة 4K",
                    "دعم تتبع الأشعة",
                    "يد تحكم لاسلكية",
                    "صوت ثلاثي الأبعاد"
                ],
                words: {
                    "Console, wireless controller, HDMI cable, power cable": "جهاز الألعاب، يد تحكم لاسلكية، كيبل إتش دي إم آي، كيبل الطاقة"
                }
            }
        }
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
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "Panel Type", value: "OLED" },
            { name: "Refresh Rate", value: "120Hz" },
            { name: "System", value: "Tizen" }
        ],
        colors: [],
        translations: {
            ar: {
                name: "تلفاز سامسونج أوليد",
                description:
                    "يقدم تلفاز سامسونج أوليد لونًا أسود عميقًا وألوانًا زاهية وميزات ذكية " +
                    "لتجربة ترفيه منزلية رائعة.",
                features: [
                    "شاشة أوليد بدقة 4K",
                    "دعم إتش دي آر",
                    "تطبيقات التلفاز الذكي",
                    "صوت دولبي أتموس",
                    "تصميم نحيف وعصري"
                ],
                words: {
                    "Tizen": "تايزن"
                }
            }
        }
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
        description: "Explore our latest smartphones.",
        translations: { ar: { name: "الهواتف الذكية", description: "اكتشف أحدث الهواتف الذكية لدينا." } }
    },
    {
        id: "laptops",
        name: "Laptops",
        icon: "fa-laptop",
        image: "laptops.jpg",
        description: "Powerful laptops for work and gaming.",
        translations: { ar: { name: "اللابتوبات", description: "لابتوبات قوية للعمل والألعاب." } }
    },
    {
        id: "tvs",
        name: "TVs",
        icon: "fa-tv",
        image: "tv.jpg",
        description: "Enjoy stunning picture and immersive entertainment.",
        translations: { ar: { name: "التلفازات", description: "استمتع بصورة مذهلة وترفيه غامر." } }
    },
    {
        id: "smart-watches",
        name: "Smart Watches",
        icon: "fa-clock",
        image: "smartwatch.jpg",
        description: "Stay connected wherever you go.",
        translations: { ar: { name: "الساعات الذكية", description: "ابقَ على اتصال أينما ذهبت." } }
    },
    {
        id: "accessories",
        name: "Accessories",
        icon: "fa-headphones",
        image: "accessories.jpg",
        description: "Find useful accessories for your devices.",
        translations: { ar: { name: "الإكسسوارات", description: "اعثر على إكسسوارات مفيدة لأجهزتك." } }
    },
    {
        id: "gaming",
        name: "Gaming",
        icon: "fa-gamepad",
        image: "gaming.jpg",
        description: "Discover consoles and gaming devices.",
        translations: { ar: { name: "الألعاب", description: "اكتشف أجهزة الألعاب وملحقاتها." } }
    }
];

// The categories that the demo saved before the Arabic
function addDefaultTranslation(category) {
    const { translations } = DEFAULT_CATEGORIES.find(item => item.id === category.id) ?? {};

    return { ...(translations && { translations }), ...category };
}

// The categories of the database, or the ones saved in the demo
function getStoreCategories() {

    if (SERVER_DATA) {
        return SERVER_DATA.categories;
    }

    try {
        const categories = JSON.parse(localStorage.getItem("faynexCategories"));
        return Array.isArray(categories) ? categories.map(addDefaultTranslation) : DEFAULT_CATEGORIES;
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

    return category ? getItemName(category) : categoryId;
}


/* ==============================
   3. PRODUCTS STORE
   The admin can change products, so the list is saved
   in localStorage ("faynexProducts"). The first time,
   it starts from FAYNEX_PRODUCTS above.
   With the server, the products come from the database.
============================== */

// Every color with every option, with its own price and stock.
// The stock is divided between them.
function createVariants({ colors, optionPrices, price, stock }) {

    if (colors.length === 0 && !optionPrices) {
        return [];
    }

    const colorNames = colors.length > 0 ? colors.map(color => color.name) : [""];
    const prices = Object.entries(optionPrices || { "": price });
    const count = colorNames.length * prices.length;

    return colorNames
        .flatMap(color => prices.map(([option, optionPrice]) => ({ color, option, price: optionPrice })))
        .map(function (variant, index) {
            return {
                ...variant,
                originalPrice: variant.price,
                stock: Math.floor(stock / count) + (index < stock % count ? 1 : 0)
            };
        });
}

// The Arabic of a color, option, or specification: "Black", "256GB", "4K".
// Nothing when the language file does not know it.
function getArabicWord(word) {

    // Codes have no translation: 4K, M5
    if (!/[A-Za-z]{2}/.test(word)) {
        return word;
    }

    const [, number, unit] = /^([\d.]+)[ -]?([A-Za-z]+)$/.exec(word) ?? [];

    return TEXTS_AR[`word.${word}`] ?? TEXTS_AR[`unit.${unit}`]?.replace("{{number}}", number);
}

// Every word that customers see besides the name, description, and features
function getProductWords({ colors, optionNames, variants, specifications }) {
    return [...new Set([
        ...colors.map(color => color.name),
        ...optionNames,
        ...variants.flatMap(variant => variant.option.split(OPTION_SEPARATOR)),
        ...specifications.flatMap(({ name, value }) => [name, value])
    ])].filter(Boolean);
}

// The default products write only the words that the language file does not have
function completeTranslations(product) {

    if (!product.translations) {
        return {};
    }

    const { words, ...translation } = product.translations.ar;
    const knownWords = getProductWords(product)
        .map(word => [word, getArabicWord(word)])
        .filter(([, arabicWord]) => arabicWord);

    return { ar: { ...translation, words: { ...Object.fromEntries(knownWords), ...words } } };
}

// Add the admin fields to a product
function completeProductData({ optionPrices, ...product }, index) {

    const completeProduct = {
        brand: "",
        modelGroup: "",
        modelName: "",
        sku: "SKU-" + String(1001 + index),
        stock: 20,
        status: "Active",
        createdAt: "2026-10-" + String(10 + index).padStart(2, "0"),
        colors: [],
        optionNames: [],
        features: [],
        specifications: [],
        ...product
    };

    const productWithVariants = { variants: createVariants({ ...completeProduct, optionPrices }), ...completeProduct };

    return { ...productWithVariants, translations: completeTranslations(productWithVariants) };
}

// Change this number when FAYNEX_PRODUCTS changes (e.g. new prices),
// so browsers with an old saved list get the new data.
const PRODUCTS_DATA_VERSION = "5";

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

        const updatedProducts = defaultProducts.concat(adminProducts.map(completeProductData));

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


// The other models of the same product, and the product itself:
// iPhone 17, Pro, Pro Max. Empty when it is alone.
function getProductModels(product) {

    if (!product.modelGroup) {
        return [];
    }

    const models = getVisibleProducts()
        .filter(item => item.modelGroup === product.modelGroup)
        .sort((first, second) => first.price - second.price);

    return models.length > 1 ? models : [];
}


/* ==============================
   THE LANGUAGE OF PRODUCTS AND CATEGORIES
   The first names are in English, and "translations" has the rest:
   { ar: { name, description, features: [], words: { "Black": "أسود" } } }
   Something that has no translation yet stays in English.
============================== */

// item: a product, a category, or a product of a cart or order.
// An order has its own copy, because the product can be deleted.
function getTranslation(item) {
    const { translations } = item.translations ? item : getStoreProducts().find(({ id }) => id === item.id) ?? {};

    return translations?.[pageLanguage] ?? {};
}

function getItemName(item) {
    return getTranslation(item).name || item.name || t("product.aProduct");
}

function getModelName(product) {
    return getTranslation(product).modelName || product.modelName;
}

function getItemDescription(item) {
    return getTranslation(item).description || item.description;
}

function getItemFeatures(product) {
    const { features } = getTranslation(product);

    return features?.length > 0 ? features : product.features;
}

// word: a color, an option, a specification, or their values
function translateWord(item, word) {
    return getTranslation(item).words?.[word]
        ?? (pageLanguage === "ar" ? getArabicWord(word) : undefined)
        ?? word;
}

// "أ" and "ا" are the same for a customer who searches
function simplifyText(text) {
    return text.trim().toLowerCase()
        .replace(/[\u064B-\u0652]/g, "")
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي");
}

// Finds the name in every language, on every page
function hasNameLike(item, searchText) {
    const names = [item.name, ...Object.values(item.translations ?? {}).map(translation => translation.name ?? "")];

    return names.some(name => simplifyText(name).includes(simplifyText(searchText)));
}


/* ==============================
   PRODUCT VARIANTS
   One combination of a color and options, for example
   "Black" and "16GB / 512GB", with its own price, cost,
   and stock. server/src/variants.js has the same rules.
============================== */

// Between the values of one variant
const OPTION_SEPARATOR = " / ";

// The options that a new product usually needs. The admin can change them.
const CATEGORY_OPTIONS = {
    smartphones: ["Storage"],
    laptops: ["Memory", "Storage"],
    tvs: ["Size"],
    "smart-watches": ["Size"],
    gaming: ["Storage"]
};

// The specifications that a product of the category usually has
const CATEGORY_SPECIFICATIONS = {
    smartphones: ["Processor", "Memory", "Screen", "Camera", "Battery"],
    laptops: ["Processor", "Graphics Card", "Screen", "Battery", "Weight"],
    tvs: ["Resolution", "Panel Type", "Refresh Rate", "System"],
    "smart-watches": ["Battery", "Water Resistance", "Compatibility"],
    accessories: ["Connection", "Battery", "Noise Cancelling"],
    gaming: ["Resolution", "In the Box"]
};

// What customers can buy: the variants, or the product itself when it has none
function getVariants(product) {
    return product.variants?.length > 0 ? product.variants : [product];
}

function hasVariants(product) {
    return product.variants?.length > 0;
}

function findVariant(product, { color, option }) {

    if (!hasVariants(product)) {
        return color || option ? undefined : product;
    }

    return product.variants.find(function (variant) {
        return variant.color === (color || "") && variant.option === (option || "");
    });
}

// "Black / 256GB", or "" for a product without variants.
// item: the product that has the translation of these words.
function getVariantText(variant, item = variant) {
    return getVariantValues({ color: variant.color || "", option: variant.option || "" })
        .filter(Boolean)
        .map(word => translateWord(item, word))
        .join(OPTION_SEPARATOR);
}

// ["Black", "16GB", "512GB"]: the color is always the first one
function getVariantValues(variant) {
    return [variant.color, ...variant.option.split(OPTION_SEPARATOR)];
}

// What the customer has to choose: [{ name: "Color", position: 0, values: ["Black"] }]
function getOptionGroups(product) {

    if (!hasVariants(product)) {
        return [];
    }

    const names = [product.colors.length > 0 ? "Color" : "", ...product.optionNames];

    return names
        .map(function (name, position) {
            const values = product.variants.map(variant => getVariantValues(variant)[position]);

            return { name, position, values: [...new Set(values)] };
        })
        .filter(group => group.name);
}

// The variant after the customer changes one value. The other values stay
// the same if this combination exists, or the closest one is chosen.
function changeVariant(product, variant, position, value) {

    const oldValues = getVariantValues(variant);

    function countSameValues(item) {
        return getVariantValues(item).filter((itemValue, index) => itemValue === oldValues[index]).length;
    }

    return product.variants
        .filter(item => getVariantValues(item)[position] === value)
        .sort((a, b) => countSameValues(b) - countSameValues(a) || Number(b.stock > 0) - Number(a.stock > 0))[0];
}

// Can the customer buy what this value leads to?
function isValueInStock(product, variant, position, value) {
    return Number(changeVariant(product, variant, position, value).stock) > 0;
}

// The first one that customers can buy now
function getFirstVariant(product) {
    return getVariants(product).find(variant => variant.stock > 0) || getVariants(product)[0];
}

// The options of a cart or order product: ["Color: Black", "Storage: 256GB"]
function getOptionLines(item) {

    const lines = item.color ? [`${t("product.color")}: ${translateWord(item, item.color)}`] : [];

    if (item.option) {

        const names = getStoreProducts().find(product => product.id === item.id)?.optionNames || [];
        const values = item.option.split(OPTION_SEPARATOR).map(value => translateWord(item, value));

        // The product of an old order can be deleted or changed
        lines.push(...(names.length === values.length
            ? values.map((value, index) => `${translateWord(item, names[index])}: ${value}`)
            : [`${t("product.options")}: ${values.join(OPTION_SEPARATOR)}`]));
    }

    return lines;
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
        ? ` ${summary.average} (${t("product.reviewsCount", { count: summary.count })})`
        : ` ${t("product.noReviews")}`;

    element.append(stars, count);
}


/* ==============================
   OFFERS
   A discount in percent on one product. The price is
   already after the discount.
============================== */

function getDiscountedPrice(originalPrice, percent) {
    return Math.round(Math.round(originalPrice * 100) * (100 - percent) / 100) / 100;
}

function hasOffer(product) {
    return product.discount > 0 && product.originalPrice > product.price;
}


/* ==============================
   6. PRODUCT STOCK
   Checkout takes items from the stock,
   a cancelled order gives them back.
   With the server, the database does the same.
============================== */

const LOW_STOCK_LIMIT = 3;

// For a variant, or a product
function isLowStock({ stock }) {
    return Number(stock) <= LOW_STOCK_LIMIT;
}

// Text for customers, or "" when there is enough
function getLowStockText(item) {
    return isLowStock(item) && item.stock > 0 ? t("product.itemsLeft", { count: item.stock }) : "";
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

        const variant = findVariant(product, item);
        const change = direction * (Number(item.quantity) || 1);

        // The admin deleted this combination
        if (!variant) {
            return;
        }

        variant.stock = Math.max(0, (Number(variant.stock) || 0) + change);

        // The product keeps the stock of all its variants together
        if (variant !== product) {
            product.stock = product.variants.reduce((sum, { stock }) => sum + Number(stock), 0);
        }
    });

    saveStoreProducts(products);
}

// Products in the cart that don't have enough stock
function getStockProblems(cartItems) {

    const products = getStoreProducts();
    const unavailableProducts = [];
    const stockProblems = [];

    (cartItems || []).forEach(function (item) {

        const product = products.find(p => p.id === item.id || p.name === item.name);
        const variant = product && findVariant(product, item);
        const variantText = getVariantText(item);
        const name = getItemName(item) + (variantText ? ` (${variantText})` : "");

        // Deleted or hidden by the admin: can't be bought anymore
        if (!variant || product.status === "Hidden") {
            unavailableProducts.push({ name, unavailable: true });
            return;
        }

        const needed = Number(item.quantity) || 1;
        const stock = Number(variant.stock) || 0;

        if (needed > stock) {
            stockProblems.push({ name, needed, stock });
        }
    });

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
    image.alt = getItemName(product);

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
        badge.textContent = t("product.discountBadge", { percent: product.discount });
        imageBox.appendChild(badge);
    }

    /* Information */

    const info = document.createElement("div");
    info.className = "product-info";

    const title = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.href = link;
    titleLink.textContent = getItemName(product);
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
    cartButton.textContent = t(isOutOfStock ? "product.outOfStock" : "product.addToCart");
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
    image.alt = getItemName(category);

    return image;
}

// Home page: the whole card is a link
function createSmallCategoryCard(category, shopPath, imagesPath) {

    const card = createCategoryLink(category, shopPath, "category-card");
    const name = document.createElement("h3");
    name.textContent = getItemName(category);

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
    name.textContent = getItemName(category);

    const description = document.createElement("p");
    description.textContent = getItemDescription(category);

    const link = createCategoryLink(category, shopPath, "explore-btn");
    link.innerHTML = `${t("categoriesPage.explore")} <i class="fa-solid fa-arrow-right"></i>`;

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
        select.append(...categories.map(category => new Option(getItemName(category), category.id)));
    });
}

renderStoreCategories();

// The Special Offers section of the Home page
function renderSpecialOffers() {

    const biggestOffer = Math.max(0, ...getVisibleProducts().filter(hasOffer).map(product => product.discount));

    document.querySelectorAll(".special-offers").forEach(function (section) {
        section.querySelector("#biggest-offer").textContent = t("home.biggestOffer", { percent: biggestOffer });
        section.hidden = biggestOffer === 0;
    });
}

renderSpecialOffers();
