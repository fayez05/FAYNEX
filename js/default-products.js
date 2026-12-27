/* ==================================================
   FAYNEX - DEFAULT PRODUCTS
   The first products of the demo and of an empty database.
   products.js completes and reads them.
   Images are file names inside the images folder.
   Prices are in JOD, without tax.
================================================== */

const FAYNEX_PRODUCTS = [

    {
        id: "iphone-17-pro-max",
        name: "iPhone 17 Pro Max",
        category: "smartphones",
        categoryName: "Smartphones",
        modelGroup: "iPhone 17",
        modelName: "Pro Max",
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
                modelName: "برو ماكس",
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
        modelGroup: "Galaxy S26",
        modelName: "S26",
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
                modelName: "S26",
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
        modelGroup: "Apple Watch",
        modelName: "Ultra",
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
                modelName: "ألترا",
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
    },

    {
        id: "iphone-17e",
        name: "iPhone 17e",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Apple",
        modelGroup: "iPhone 17",
        modelName: "iPhone 17e",
        price: 549,
        image: "iphone-17e-black.svg",
        description:
            "The most affordable iPhone of the family, with the fast A19 chip, a 48MP camera, and " +
            "MagSafe charging.",
        features: [
            "A19 Chip",
            "48MP Camera",
            "MagSafe Charging",
            "Face ID & 5G"
        ],
        specifications: [
            { name: "Processor", value: "Apple A19" },
            { name: "Memory", value: "8GB" },
            { name: "Screen", value: "6.1-inch Super Retina XDR, 60Hz" },
            { name: "Camera", value: "Single 48MP" },
            { name: "Battery", value: "Up to 26 hours of video" }
        ],
        colors: [
            { name: "Black", image: "iphone-17e-black.svg" },
            { name: "White", image: "iphone-17e-white.svg" },
            { name: "Pink", image: "iphone-17e-pink.svg" }
        ],
        stock: 48,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 549, "512GB": 729 },
        createdAt: "2026-11-02",
        translations: {
            ar: {
                name: "آيفون 17 إي",
                modelName: "آيفون 17 إي",
                description:
                    "الآيفون الأوفر في العائلة، مع شريحة A19 السريعة وكاميرا 48 ميجابكسل وشحن ماج سيف.",
                features: [
                    "شريحة A19",
                    "كاميرا 48 ميجابكسل",
                    "شحن ماج سيف",
                    "بصمة الوجه وشبكة الجيل الخامس"
                ],
                words: {
                    "Apple A19": "أبل A19",
                    "6.1-inch Super Retina XDR, 60Hz": "سوبر ريتنا إكس دي آر 6.1 بوصة، 60 هرتز",
                    "Single 48MP": "كاميرا واحدة بدقة 48 ميجابكسل",
                    "Up to 26 hours of video": "حتى 26 ساعة من الفيديو"
                }
            }
        }
    },

    {
        id: "iphone-17",
        name: "iPhone 17",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Apple",
        modelGroup: "iPhone 17",
        modelName: "iPhone 17",
        price: 729,
        image: "iphone-17-blue.svg",
        description:
            "iPhone 17 brings a bigger and smoother 120Hz display, the A19 chip, and two 48MP " +
            "cameras for sharp photos every day.",
        features: [
            "A19 Chip",
            "120Hz Display",
            "Two 48MP Cameras",
            "18MP Front Camera"
        ],
        specifications: [
            { name: "Processor", value: "Apple A19" },
            { name: "Memory", value: "8GB" },
            { name: "Screen", value: "6.3-inch Super Retina XDR, 120Hz" },
            { name: "Camera", value: "Dual 48MP" },
            { name: "Battery", value: "Up to 30 hours of video" }
        ],
        colors: [
            { name: "Blue", image: "iphone-17-blue.svg" },
            { name: "Black", image: "iphone-17-black.svg" },
            { name: "White", image: "iphone-17-white.svg" },
            { name: "Green", image: "iphone-17-green.svg" },
            { name: "Purple", image: "iphone-17-purple.svg" }
        ],
        stock: 80,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 729, "512GB": 899 },
        createdAt: "2026-11-03",
        translations: {
            ar: {
                name: "آيفون 17",
                modelName: "آيفون 17",
                description:
                    "يقدم آيفون 17 شاشة أكبر وأكثر سلاسة بمعدل 120 هرتز، وشريحة A19، وكاميرتين بدقة 48 " +
                    "ميجابكسل لصور واضحة كل يوم.",
                features: [
                    "شريحة A19",
                    "شاشة 120 هرتز",
                    "كاميرتان بدقة 48 ميجابكسل",
                    "كاميرا أمامية 18 ميجابكسل"
                ],
                words: {
                    "Apple A19": "أبل A19",
                    "6.3-inch Super Retina XDR, 120Hz": "سوبر ريتنا إكس دي آر 6.3 بوصة، 120 هرتز",
                    "Dual 48MP": "مزدوجة بدقة 48 ميجابكسل",
                    "Up to 30 hours of video": "حتى 30 ساعة من الفيديو"
                }
            }
        }
    },

    {
        id: "iphone-air",
        name: "iPhone Air",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Apple",
        modelGroup: "iPhone 17",
        modelName: "Air",
        price: 909,
        image: "iphone-air-blue.svg",
        description:
            "The thinnest iPhone ever, only 5.6mm, with a strong titanium frame and the " +
            "performance of the A19 Pro chip.",
        features: [
            "Only 5.6mm Thin",
            "A19 Pro Chip",
            "Titanium Frame",
            "6.5-inch 120Hz Display"
        ],
        specifications: [
            { name: "Processor", value: "Apple A19 Pro" },
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.5-inch Super Retina XDR, 120Hz" },
            { name: "Camera", value: "Single 48MP" },
            { name: "Battery", value: "Up to 27 hours of video" }
        ],
        colors: [
            { name: "Blue", image: "iphone-air-blue.svg" },
            { name: "Gold", image: "iphone-air-gold.svg" },
            { name: "White", image: "iphone-air-white.svg" },
            { name: "Black", image: "iphone-air-black.svg" }
        ],
        stock: 96,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 909, "512GB": 1099, "1TB": 1279 },
        createdAt: "2026-11-04",
        translations: {
            ar: {
                name: "آيفون إير",
                modelName: "إير",
                description:
                    "أنحف آيفون على الإطلاق بسماكة 5.6 ملم فقط، مع إطار متين من التيتانيوم وأداء شريحة " +
                    "A19 برو.",
                features: [
                    "سماكة 5.6 ملم فقط",
                    "شريحة A19 برو",
                    "إطار من التيتانيوم",
                    "شاشة 6.5 بوصة 120 هرتز"
                ],
                words: {
                    "Apple A19 Pro": "أبل A19 برو",
                    "6.5-inch Super Retina XDR, 120Hz": "سوبر ريتنا إكس دي آر 6.5 بوصة، 120 هرتز",
                    "Single 48MP": "كاميرا واحدة بدقة 48 ميجابكسل",
                    "Up to 27 hours of video": "حتى 27 ساعة من الفيديو"
                }
            }
        }
    },

    {
        id: "iphone-17-pro",
        name: "iPhone 17 Pro",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Apple",
        modelGroup: "iPhone 17",
        modelName: "Pro",
        price: 999,
        image: "iphone-17-pro-orange.svg",
        description:
            "All the power of the Pro family in a smaller size, with the A19 Pro chip, three 48MP " +
            "cameras, and a cooler aluminum body.",
        features: [
            "A19 Pro Chip",
            "Three 48MP Cameras",
            "Up to 8x Zoom",
            "Aluminum Body"
        ],
        specifications: [
            { name: "Processor", value: "Apple A19 Pro" },
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.3-inch Super Retina XDR, 120Hz" },
            { name: "Camera", value: "Triple 48MP" },
            { name: "Battery", value: "Up to 33 hours of video" }
        ],
        colors: [
            { name: "Orange", image: "iphone-17-pro-orange.svg" },
            { name: "Blue", image: "iphone-17-pro-blue.svg" },
            { name: "Silver", image: "iphone-17-pro-silver.svg" }
        ],
        stock: 72,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 999, "512GB": 1199, "1TB": 1399 },
        createdAt: "2026-11-05",
        translations: {
            ar: {
                name: "آيفون 17 برو",
                modelName: "برو",
                description:
                    "كل قوة عائلة برو بحجم أصغر، مع شريحة A19 برو وثلاث كاميرات بدقة 48 ميجابكسل وهيكل " +
                    "ألمنيوم أبرد.",
                features: [
                    "شريحة A19 برو",
                    "ثلاث كاميرات بدقة 48 ميجابكسل",
                    "تقريب حتى 8 مرات",
                    "هيكل من الألمنيوم"
                ],
                words: {
                    "Apple A19 Pro": "أبل A19 برو",
                    "6.3-inch Super Retina XDR, 120Hz": "سوبر ريتنا إكس دي آر 6.3 بوصة، 120 هرتز",
                    "Triple 48MP": "ثلاثية بدقة 48 ميجابكسل",
                    "Up to 33 hours of video": "حتى 33 ساعة من الفيديو"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-s26-plus",
        name: "Samsung Galaxy S26+",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Samsung",
        modelGroup: "Galaxy S26",
        modelName: "S26+",
        price: 859,
        image: "samsung-galaxy-s26-plus-blue.svg",
        description:
            "The bigger Galaxy S26, with a 6.7-inch display, fast charging, and a battery made " +
            "for long days.",
        features: [
            "6.7-inch AMOLED Display",
            "Triple Camera",
            "45W Fast Charging",
            "Galaxy AI"
        ],
        specifications: [
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.7-inch AMOLED, 120Hz" },
            { name: "Camera", value: "Triple 50MP" },
            { name: "Battery", value: "4900mAh" }
        ],
        colors: [
            { name: "Blue", image: "samsung-galaxy-s26-plus-blue.svg" },
            { name: "Black", image: "samsung-galaxy-s26-plus-black.svg" },
            { name: "White", image: "samsung-galaxy-s26-plus-white.svg" },
            { name: "Purple", image: "samsung-galaxy-s26-plus-purple.svg" }
        ],
        stock: 64,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 859, "512GB": 999 },
        createdAt: "2026-11-06",
        translations: {
            ar: {
                name: "سامسونج جالكسي S26 بلس",
                modelName: "S26 بلس",
                description: "جالكسي S26 بحجم أكبر، مع شاشة 6.7 بوصة وشحن سريع وبطارية ليوم طويل.",
                features: [
                    "شاشة أموليد 6.7 بوصة",
                    "كاميرا ثلاثية",
                    "شحن سريع 45 واط",
                    "ذكاء جالكسي الاصطناعي"
                ],
                words: {
                    "6.7-inch AMOLED, 120Hz": "أموليد 6.7 بوصة، 120 هرتز",
                    "Triple 50MP": "ثلاثية بدقة 50 ميجابكسل"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-s26-ultra",
        name: "Samsung Galaxy S26 Ultra",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Samsung",
        modelGroup: "Galaxy S26",
        modelName: "S26 Ultra",
        price: 1019,
        image: "samsung-galaxy-s26-ultra-purple.svg",
        description:
            "The strongest Galaxy, with a 200MP camera, the S Pen inside, and a privacy display " +
            "that hides your screen from others.",
        features: [
            "200MP Main Camera",
            "S Pen Included",
            "Privacy Display",
            "60W Fast Charging"
        ],
        specifications: [
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.9-inch AMOLED, 120Hz" },
            { name: "Camera", value: "Quad 200MP" },
            { name: "Battery", value: "5000mAh" }
        ],
        colors: [
            { name: "Purple", image: "samsung-galaxy-s26-ultra-purple.svg" },
            { name: "Black", image: "samsung-galaxy-s26-ultra-black.svg" },
            { name: "White", image: "samsung-galaxy-s26-ultra-white.svg" },
            { name: "Blue", image: "samsung-galaxy-s26-ultra-blue.svg" }
        ],
        stock: 96,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 1019, "512GB": 1179, "1TB": 1399 },
        createdAt: "2026-11-07",
        translations: {
            ar: {
                name: "سامسونج جالكسي S26 ألترا",
                modelName: "S26 ألترا",
                description:
                    "أقوى جالكسي، مع كاميرا 200 ميجابكسل وقلم إس بن داخل الهاتف وشاشة خصوصية تخفي محتواها " +
                    "عن الآخرين.",
                features: [
                    "كاميرا رئيسية 200 ميجابكسل",
                    "قلم إس بن مرفق",
                    "شاشة الخصوصية",
                    "شحن سريع 60 واط"
                ],
                words: {
                    "6.9-inch AMOLED, 120Hz": "أموليد 6.9 بوصة، 120 هرتز",
                    "Quad 200MP": "رباعية بدقة 200 ميجابكسل"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-a56",
        name: "Samsung Galaxy A56",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Samsung",
        price: 369,
        image: "samsung-galaxy-a56-gray.svg",
        description:
            "A smart choice for the price, with a bright 6.7-inch display, a metal frame, and six " +
            "years of updates.",
        features: [
            "6.7-inch 120Hz Display",
            "50MP Camera",
            "45W Fast Charging",
            "Six Years of Updates"
        ],
        specifications: [
            { name: "Processor", value: "Exynos 1580" },
            { name: "Memory", value: "8GB" },
            { name: "Screen", value: "6.7-inch AMOLED, 120Hz" },
            { name: "Camera", value: "Triple 50MP" },
            { name: "Battery", value: "5000mAh" }
        ],
        colors: [
            { name: "Gray", image: "samsung-galaxy-a56-gray.svg" },
            { name: "Pink", image: "samsung-galaxy-a56-pink.svg" },
            { name: "Green", image: "samsung-galaxy-a56-green.svg" }
        ],
        stock: 70,
        optionNames: ["Storage"],
        optionPrices: { "128GB": 369, "256GB": 409 },
        createdAt: "2026-11-08",
        translations: {
            ar: {
                name: "سامسونج جالكسي A56",
                description: "خيار ذكي مقابل سعره، مع شاشة ساطعة 6.7 بوصة وإطار معدني وست سنوات من التحديثات.",
                features: [
                    "شاشة 6.7 بوصة 120 هرتز",
                    "كاميرا 50 ميجابكسل",
                    "شحن سريع 45 واط",
                    "ست سنوات من التحديثات"
                ],
                words: {
                    "Exynos 1580": "إكسينوس 1580",
                    "6.7-inch AMOLED, 120Hz": "أموليد 6.7 بوصة، 120 هرتز",
                    "Triple 50MP": "ثلاثية بدقة 50 ميجابكسل"
                }
            }
        }
    },

    {
        id: "google-pixel-10",
        name: "Google Pixel 10",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Google",
        modelGroup: "Pixel 10",
        modelName: "Pixel 10",
        price: 629,
        image: "google-pixel-10-blue.svg",
        description:
            "Clean Android, the helpful tools of Google, and for the first time a telephoto " +
            "camera in the regular Pixel.",
        features: [
            "Tensor G5 Chip",
            "5x Telephoto Camera",
            "Magnetic Charging",
            "Seven Years of Updates"
        ],
        specifications: [
            { name: "Processor", value: "Google Tensor G5" },
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.3-inch OLED, 120Hz" },
            { name: "Camera", value: "Triple 48MP" },
            { name: "Battery", value: "4970mAh" }
        ],
        colors: [
            { name: "Blue", image: "google-pixel-10-blue.svg" },
            { name: "Black", image: "google-pixel-10-black.svg" },
            { name: "Gray", image: "google-pixel-10-gray.svg" }
        ],
        stock: 48,
        optionNames: ["Storage"],
        optionPrices: { "128GB": 629, "256GB": 709 },
        createdAt: "2026-11-09",
        translations: {
            ar: {
                name: "جوجل بكسل 10",
                modelName: "بكسل 10",
                description: "أندرويد نظيف وأدوات جوجل المفيدة، ولأول مرة كاميرا تقريب في بكسل العادي.",
                features: [
                    "شريحة تنسور G5",
                    "كاميرا تقريب 5 مرات",
                    "شحن مغناطيسي",
                    "سبع سنوات من التحديثات"
                ],
                words: {
                    "Google Tensor G5": "جوجل تنسور G5",
                    "6.3-inch OLED, 120Hz": "أوليد 6.3 بوصة، 120 هرتز",
                    "Triple 48MP": "ثلاثية بدقة 48 ميجابكسل"
                }
            }
        }
    },

    {
        id: "google-pixel-10-pro",
        name: "Google Pixel 10 Pro",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Google",
        modelGroup: "Pixel 10",
        modelName: "Pro",
        price: 789,
        image: "google-pixel-10-pro-green.svg",
        description:
            "The camera phone of Google, with three pro cameras, up to 100x zoom, and photos that " +
            "look natural.",
        features: [
            "Tensor G5 Chip",
            "Three Pro Cameras",
            "Up to 100x Zoom",
            "16GB of Memory"
        ],
        specifications: [
            { name: "Processor", value: "Google Tensor G5" },
            { name: "Memory", value: "16GB" },
            { name: "Screen", value: "6.3-inch OLED, 120Hz" },
            { name: "Camera", value: "Triple 50MP" },
            { name: "Battery", value: "4870mAh" }
        ],
        colors: [
            { name: "Green", image: "google-pixel-10-pro-green.svg" },
            { name: "Gray", image: "google-pixel-10-pro-gray.svg" },
            { name: "Black", image: "google-pixel-10-pro-black.svg" },
            { name: "White", image: "google-pixel-10-pro-white.svg" }
        ],
        stock: 96,
        optionNames: ["Storage"],
        optionPrices: { "128GB": 789, "256GB": 869, "512GB": 959 },
        createdAt: "2026-11-10",
        translations: {
            ar: {
                name: "جوجل بكسل 10 برو",
                modelName: "برو",
                description:
                    "هاتف التصوير من جوجل، مع ثلاث كاميرات احترافية وتقريب حتى 100 مرة وصور تبدو طبيعية.",
                features: [
                    "شريحة تنسور G5",
                    "ثلاث كاميرات احترافية",
                    "تقريب حتى 100 مرة",
                    "ذاكرة 16 جيجابايت"
                ],
                words: {
                    "Google Tensor G5": "جوجل تنسور G5",
                    "6.3-inch OLED, 120Hz": "أوليد 6.3 بوصة، 120 هرتز",
                    "Triple 50MP": "ثلاثية بدقة 50 ميجابكسل"
                }
            }
        }
    },

    {
        id: "xiaomi-15t-pro",
        name: "Xiaomi 15T Pro",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Xiaomi",
        price: 549,
        image: "xiaomi-15t-pro-black.svg",
        description:
            "A big and very smooth 144Hz display, cameras made with Leica, and charging that " +
            "fills the battery in minutes.",
        features: [
            "144Hz Display",
            "Leica Cameras",
            "90W Fast Charging",
            "Wireless Charging"
        ],
        specifications: [
            { name: "Processor", value: "Dimensity 9400+" },
            { name: "Memory", value: "12GB" },
            { name: "Screen", value: "6.83-inch AMOLED, 144Hz" },
            { name: "Camera", value: "Triple 50MP" },
            { name: "Battery", value: "5500mAh" }
        ],
        colors: [
            { name: "Black", image: "xiaomi-15t-pro-black.svg" },
            { name: "Gray", image: "xiaomi-15t-pro-gray.svg" },
            { name: "Gold", image: "xiaomi-15t-pro-gold.svg" }
        ],
        stock: 48,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 549, "512GB": 599 },
        createdAt: "2026-11-11",
        translations: {
            ar: {
                name: "شاومي 15T برو",
                description:
                    "شاشة كبيرة وسلسة جدًا بمعدل 144 هرتز، وكاميرات بالتعاون مع لايكا، وشحن يملأ البطارية " +
                    "خلال دقائق.",
                features: [
                    "شاشة 144 هرتز",
                    "كاميرات لايكا",
                    "شحن سريع 90 واط",
                    "شحن لاسلكي"
                ],
                words: {
                    "Dimensity 9400+": "دايمنستي +9400",
                    "6.83-inch AMOLED, 144Hz": "أموليد 6.83 بوصة، 144 هرتز",
                    "Triple 50MP": "ثلاثية بدقة 50 ميجابكسل"
                }
            }
        }
    },

    {
        id: "redmi-note-14-pro",
        name: "Redmi Note 14 Pro 5G",
        category: "smartphones",
        categoryName: "Smartphones",
        brand: "Xiaomi",
        price: 219,
        image: "redmi-note-14-pro-black.svg",
        description:
            "A 200MP camera, a curved AMOLED display, and a strong body, for a price that fits " +
            "every budget.",
        features: [
            "200MP Camera",
            "120Hz AMOLED Display",
            "Water & Dust Resistant",
            "45W Fast Charging"
        ],
        specifications: [
            { name: "Processor", value: "Dimensity 7300" },
            { name: "Memory", value: "8GB" },
            { name: "Screen", value: "6.67-inch AMOLED, 120Hz" },
            { name: "Camera", value: "Triple 200MP" },
            { name: "Battery", value: "5110mAh" }
        ],
        colors: [
            { name: "Black", image: "redmi-note-14-pro-black.svg" },
            { name: "Green", image: "redmi-note-14-pro-green.svg" },
            { name: "Purple", image: "redmi-note-14-pro-purple.svg" }
        ],
        stock: 80,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 219, "512GB": 259 },
        createdAt: "2026-11-12",
        translations: {
            ar: {
                name: "ريدمي نوت 14 برو الجيل الخامس",
                description: "كاميرا 200 ميجابكسل وشاشة أموليد منحنية وهيكل متين، بسعر يناسب كل ميزانية.",
                features: [
                    "كاميرا 200 ميجابكسل",
                    "شاشة أموليد 120 هرتز",
                    "مقاوم للماء والغبار",
                    "شحن سريع 45 واط"
                ],
                words: {
                    "Dimensity 7300": "دايمنستي 7300",
                    "6.67-inch AMOLED, 120Hz": "أموليد 6.67 بوصة، 120 هرتز",
                    "Triple 200MP": "ثلاثية بدقة 200 ميجابكسل"
                }
            }
        }
    },

    {
        id: "macbook-neo",
        name: "MacBook Neo",
        category: "laptops",
        categoryName: "Laptops",
        brand: "Apple",
        price: 519,
        image: "macbook-neo-silver.svg",
        description:
            "The most affordable MacBook, light and silent, for study, browsing, and everyday " +
            "work.",
        features: [
            "A18 Pro Chip",
            "Silent, Without a Fan",
            "Aluminum Body",
            "All-Day Battery"
        ],
        specifications: [
            { name: "Processor", value: "Apple A18 Pro" },
            { name: "Memory", value: "8GB" },
            { name: "Screen", value: "13-inch Liquid Retina" },
            { name: "Battery", value: "Up to 16 hours" },
            { name: "Weight", value: "1.23kg" }
        ],
        colors: [
            { name: "Silver", image: "macbook-neo-silver.svg" },
            { name: "Pink", image: "macbook-neo-pink.svg" },
            { name: "Yellow", image: "macbook-neo-yellow.svg" },
            { name: "Blue", image: "macbook-neo-blue.svg" }
        ],
        stock: 64,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 519, "512GB": 609 },
        createdAt: "2026-11-13",
        translations: {
            ar: {
                name: "ماك بوك نيو",
                description: "ماك بوك الأوفر سعرًا، خفيف وصامت، للدراسة والتصفح والعمل اليومي.",
                features: [
                    "شريحة A18 برو",
                    "صامت بدون مروحة",
                    "هيكل من الألمنيوم",
                    "بطارية تدوم طوال اليوم"
                ],
                words: {
                    "Apple A18 Pro": "أبل A18 برو",
                    "13-inch Liquid Retina": "ليكويد ريتنا 13 بوصة",
                    "Up to 16 hours": "حتى 16 ساعة"
                }
            }
        }
    },

    {
        id: "macbook-air-13-m5",
        name: "MacBook Air 13 M5",
        category: "laptops",
        categoryName: "Laptops",
        brand: "Apple",
        modelGroup: "MacBook Air",
        modelName: "13-inch",
        price: 949,
        image: "macbook-air-13-m5-blue.svg",
        description:
            "Thin, silent, and fast with the M5 chip. The laptop that is easy to carry and lasts " +
            "the whole day.",
        features: [
            "Apple M5 Chip",
            "Silent, Without a Fan",
            "16GB of Memory",
            "Up to 18 Hours of Battery"
        ],
        specifications: [
            { name: "Processor", value: "Apple M5" },
            { name: "Memory", value: "16GB" },
            { name: "Screen", value: "13.6-inch Liquid Retina" },
            { name: "Battery", value: "Up to 18 hours" },
            { name: "Weight", value: "1.24kg" }
        ],
        colors: [
            { name: "Blue", image: "macbook-air-13-m5-blue.svg" },
            { name: "Black", image: "macbook-air-13-m5-black.svg" },
            { name: "Gold", image: "macbook-air-13-m5-gold.svg" },
            { name: "Silver", image: "macbook-air-13-m5-silver.svg" }
        ],
        stock: 64,
        optionNames: ["Storage"],
        optionPrices: { "512GB": 949, "1TB": 1119 },
        createdAt: "2026-11-14",
        translations: {
            ar: {
                name: "ماك بوك إير 13 M5",
                modelName: "13 بوصة",
                description: "نحيف وصامت وسريع مع شريحة M5. لابتوب سهل الحمل وبطاريته تدوم طوال اليوم.",
                features: [
                    "شريحة أبل M5",
                    "صامت بدون مروحة",
                    "ذاكرة 16 جيجابايت",
                    "بطارية حتى 18 ساعة"
                ],
                words: {
                    "Apple M5": "أبل M5",
                    "13.6-inch Liquid Retina": "ليكويد ريتنا 13.6 بوصة",
                    "Up to 18 hours": "حتى 18 ساعة"
                }
            }
        }
    },

    {
        id: "macbook-air-15-m5",
        name: "MacBook Air 15 M5",
        category: "laptops",
        categoryName: "Laptops",
        brand: "Apple",
        modelGroup: "MacBook Air",
        modelName: "15-inch",
        price: 1129,
        image: "macbook-air-15-m5-black.svg",
        description:
            "More space for your work with a 15-inch display, and still thin and light like every " +
            "MacBook Air.",
        features: [
            "Apple M5 Chip",
            "Large 15.3-inch Display",
            "Six Speakers",
            "Up to 18 Hours of Battery"
        ],
        specifications: [
            { name: "Processor", value: "Apple M5" },
            { name: "Memory", value: "16GB" },
            { name: "Screen", value: "15.3-inch Liquid Retina" },
            { name: "Battery", value: "Up to 18 hours" },
            { name: "Weight", value: "1.51kg" }
        ],
        colors: [
            { name: "Black", image: "macbook-air-15-m5-black.svg" },
            { name: "Blue", image: "macbook-air-15-m5-blue.svg" },
            { name: "Gold", image: "macbook-air-15-m5-gold.svg" },
            { name: "Silver", image: "macbook-air-15-m5-silver.svg" }
        ],
        stock: 64,
        optionNames: ["Storage"],
        optionPrices: { "512GB": 1129, "1TB": 1299 },
        createdAt: "2026-11-15",
        translations: {
            ar: {
                name: "ماك بوك إير 15 M5",
                modelName: "15 بوصة",
                description: "مساحة أكبر لعملك مع شاشة 15 بوصة، وما زال نحيفًا وخفيفًا مثل كل ماك بوك إير.",
                features: [
                    "شريحة أبل M5",
                    "شاشة كبيرة 15.3 بوصة",
                    "ستة مكبرات صوت",
                    "بطارية حتى 18 ساعة"
                ],
                words: {
                    "Apple M5": "أبل M5",
                    "15.3-inch Liquid Retina": "ليكويد ريتنا 15.3 بوصة",
                    "Up to 18 hours": "حتى 18 ساعة"
                }
            }
        }
    },

    {
        id: "dell-xps-14",
        name: "Dell XPS 14",
        category: "laptops",
        categoryName: "Laptops",
        brand: "Dell",
        price: 1399,
        image: "dell-xps-14-black.svg",
        description:
            "A premium Windows laptop with a very thin design, a sharp display, and strong " +
            "performance for work.",
        features: [
            "Intel Core Ultra 7",
            "Thin Aluminum Design",
            "Fast USB-C Charging",
            "Windows 11"
        ],
        specifications: [
            { name: "Processor", value: "Intel Core Ultra 7 355" },
            { name: "Graphics Card", value: "Intel Graphics" },
            { name: "Memory", value: "16GB" },
            { name: "Screen", value: "14-inch 2K" },
            { name: "Battery", value: "70Wh" },
            { name: "Weight", value: "1.38kg" }
        ],
        colors: [],
        stock: 18,
        optionNames: ["Storage"],
        optionPrices: { "512GB": 1399, "1TB": 1529 },
        createdAt: "2026-11-16",
        translations: {
            ar: {
                name: "ديل إكس بي إس 14",
                description: "لابتوب ويندوز فاخر بتصميم نحيف جدًا وشاشة حادة وأداء قوي للعمل.",
                features: [
                    "إنتل كور ألترا 7",
                    "تصميم ألمنيوم نحيف",
                    "شحن سريع يو إس بي سي",
                    "ويندوز 11"
                ],
                words: {
                    "Intel Core Ultra 7 355": "إنتل كور ألترا 7 355",
                    "Intel Graphics": "رسومات إنتل",
                    "14-inch 2K": "2K بقياس 14 بوصة"
                }
            }
        }
    },

    {
        id: "lenovo-thinkpad-x1-carbon",
        name: "Lenovo ThinkPad X1 Carbon",
        category: "laptops",
        categoryName: "Laptops",
        brand: "Lenovo",
        price: 1599,
        image: "lenovo-thinkpad-x1-carbon-black.svg",
        description:
            "The classic business laptop: less than one kilogram, very strong, and with the " +
            "keyboard that everyone loves.",
        features: [
            "Less Than 1kg",
            "Strong Carbon Fiber Body",
            "32GB of Memory",
            "Fingerprint Reader"
        ],
        specifications: [
            { name: "Processor", value: "Intel Core Ultra 7 258V" },
            { name: "Graphics Card", value: "Intel Arc 140V" },
            { name: "Memory", value: "32GB" },
            { name: "Screen", value: "14-inch Full HD" },
            { name: "Battery", value: "57Wh" },
            { name: "Weight", value: "0.99kg" }
        ],
        colors: [],
        stock: 16,
        optionNames: ["Storage"],
        optionPrices: { "512GB": 1599, "1TB": 1729 },
        createdAt: "2026-11-17",
        translations: {
            ar: {
                name: "لينوفو ثينك باد X1 كاربون",
                description:
                    "لابتوب الأعمال الكلاسيكي: أقل من كيلوغرام، ومتين جدًا، وبلوحة مفاتيح يحبها الجميع.",
                features: [
                    "أقل من 1 كغم",
                    "هيكل متين من ألياف الكربون",
                    "ذاكرة 32 جيجابايت",
                    "قارئ بصمة"
                ],
                words: {
                    "Intel Core Ultra 7 258V": "إنتل كور ألترا 7 258V",
                    "Intel Arc 140V": "إنتل آرك 140V",
                    "14-inch Full HD": "فل إتش دي 14 بوصة"
                }
            }
        }
    },

    {
        id: "lenovo-ideapad-slim-3",
        name: "Lenovo IdeaPad Slim 3",
        category: "laptops",
        categoryName: "Laptops",
        brand: "Lenovo",
        price: 389,
        image: "lenovo-ideapad-slim-3-gray.svg",
        description:
            "A simple and reliable laptop for students, with a big display and a price that is " +
            "easy to like.",
        features: [
            "AMD Ryzen 5 Processor",
            "15.6-inch Full HD Display",
            "Fast Charging",
            "Camera Privacy Cover"
        ],
        specifications: [
            { name: "Processor", value: "AMD Ryzen 5 7530U" },
            { name: "Graphics Card", value: "AMD Radeon" },
            { name: "Memory", value: "8GB" },
            { name: "Screen", value: "15.6-inch Full HD" },
            { name: "Battery", value: "47Wh" },
            { name: "Weight", value: "1.62kg" }
        ],
        colors: [
            { name: "Gray", image: "lenovo-ideapad-slim-3-gray.svg" },
            { name: "Blue", image: "lenovo-ideapad-slim-3-blue.svg" }
        ],
        stock: 55,
        optionNames: ["Storage"],
        optionPrices: { "256GB": 389, "512GB": 429 },
        createdAt: "2026-11-18",
        translations: {
            ar: {
                name: "لينوفو آيديا باد سليم 3",
                description: "لابتوب بسيط وموثوق للطلاب، مع شاشة كبيرة وسعر مناسب.",
                features: [
                    "معالج إيه إم دي رايزن 5",
                    "شاشة فل إتش دي 15.6 بوصة",
                    "شحن سريع",
                    "غطاء خصوصية للكاميرا"
                ],
                words: {
                    "AMD Ryzen 5 7530U": "إيه إم دي رايزن 5 7530U",
                    "AMD Radeon": "إيه إم دي راديون",
                    "15.6-inch Full HD": "فل إتش دي 15.6 بوصة"
                }
            }
        }
    },

    {
        id: "asus-vivobook-15",
        name: "ASUS Vivobook 15",
        category: "laptops",
        categoryName: "Laptops",
        brand: "ASUS",
        price: 469,
        image: "asus-vivobook-15-blue.svg",
        description:
            "A light laptop for study and office work, with a wide view display and a comfortable " +
            "keyboard with numbers.",
        features: [
            "Intel Core i5 Processor",
            "512GB SSD",
            "Number Keys",
            "180° Hinge"
        ],
        specifications: [
            { name: "Processor", value: "Intel Core i5-1235U" },
            { name: "Graphics Card", value: "Intel Iris Xe" },
            { name: "Memory", value: "16GB" },
            { name: "Screen", value: "15.6-inch Full HD" },
            { name: "Battery", value: "42Wh" },
            { name: "Weight", value: "1.7kg" }
        ],
        colors: [
            { name: "Blue", image: "asus-vivobook-15-blue.svg" },
            { name: "Silver", image: "asus-vivobook-15-silver.svg" }
        ],
        stock: 35,
        createdAt: "2026-11-19",
        translations: {
            ar: {
                name: "أسوس فيفوبوك 15",
                description:
                    "لابتوب خفيف للدراسة والعمل المكتبي، مع شاشة بزاوية رؤية واسعة ولوحة مفاتيح مريحة مع " +
                    "أرقام.",
                features: [
                    "معالج إنتل كور i5",
                    "تخزين إس إس دي 512 جيجابايت",
                    "مفاتيح أرقام",
                    "مفصل بزاوية 180 درجة"
                ],
                words: {
                    "Intel Core i5-1235U": "إنتل كور i5-1235U",
                    "Intel Iris Xe": "إنتل آيريس",
                    "15.6-inch Full HD": "فل إتش دي 15.6 بوصة"
                }
            }
        }
    },

    {
        id: "hp-victus-15",
        name: "HP Victus 15",
        category: "laptops",
        categoryName: "Laptops",
        brand: "HP",
        price: 699,
        image: "hp-victus-15-black.svg",
        description:
            "Gaming for a good price: a real graphics card, a 144Hz display, and strong cooling " +
            "for long matches.",
        features: [
            "RTX 4050 Graphics",
            "144Hz Display",
            "Strong Cooling",
            "Backlit Keyboard"
        ],
        specifications: [
            { name: "Processor", value: "Intel Core i5-13420H" },
            { name: "Graphics Card", value: "NVIDIA RTX 4050" },
            { name: "Memory", value: "16GB" },
            { name: "Screen", value: "15.6-inch Full HD, 144Hz" },
            { name: "Battery", value: "70Wh" },
            { name: "Weight", value: "2.29kg" }
        ],
        colors: [
            { name: "Black", image: "hp-victus-15-black.svg" },
            { name: "White", image: "hp-victus-15-white.svg" }
        ],
        stock: 32,
        optionNames: ["Storage"],
        optionPrices: { "512GB": 699, "1TB": 769 },
        createdAt: "2026-11-20",
        translations: {
            ar: {
                name: "إتش بي فيكتوس 15",
                description: "ألعاب بسعر مناسب: كرت شاشة حقيقي وشاشة 144 هرتز وتبريد قوي للمباريات الطويلة.",
                features: [
                    "كرت شاشة آر تي إكس 4050",
                    "شاشة 144 هرتز",
                    "تبريد قوي",
                    "لوحة مفاتيح مضيئة"
                ],
                words: {
                    "Intel Core i5-13420H": "إنتل كور i5-13420H",
                    "NVIDIA RTX 4050": "إنفيديا آر تي إكس 4050",
                    "15.6-inch Full HD, 144Hz": "فل إتش دي 15.6 بوصة، 144 هرتز"
                }
            }
        }
    },

    {
        id: "lg-c5-oled",
        name: "LG C5 OLED TV",
        category: "tvs",
        categoryName: "TVs",
        brand: "LG",
        price: 1299,
        image: "lg-c5-oled.svg",
        description:
            "Perfect black, rich colors, and four fast inputs for games. One of the most loved " +
            "televisions for films and gaming.",
        features: [
            "Perfect Black",
            "Four HDMI 2.1 Inputs",
            "Dolby Vision & Atmos",
            "Gaming up to 144Hz"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "Panel Type", value: "OLED" },
            { name: "Refresh Rate", value: "120Hz" },
            { name: "System", value: "webOS" }
        ],
        colors: [],
        stock: 24,
        optionNames: ["Size"],
        optionPrices: { "55 inch": 1299, "65 inch": 1749, "77 inch": 2399 },
        createdAt: "2026-11-21",
        translations: {
            ar: {
                name: "تلفاز إل جي C5 أوليد",
                description:
                    "أسود مثالي وألوان غنية وأربعة منافذ سريعة للألعاب. من أكثر التلفازات المحبوبة " +
                    "للأفلام والألعاب.",
                features: [
                    "أسود مثالي",
                    "أربعة منافذ إتش دي إم آي 2.1",
                    "دولبي فيجن وأتموس",
                    "ألعاب حتى 144 هرتز"
                ],
                words: {
                    "webOS": "ويب أو إس"
                }
            }
        }
    },

    {
        id: "sony-bravia-8",
        name: "Sony BRAVIA 8",
        category: "tvs",
        categoryName: "TVs",
        brand: "Sony",
        price: 1399,
        image: "sony-bravia-8.svg",
        description:
            "Natural colors and sound that comes from the screen itself, from a company that " +
            "knows cinema.",
        features: [
            "Natural Colors",
            "Sound From the Screen",
            "Perfect for PlayStation",
            "Google TV"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "Panel Type", value: "OLED" },
            { name: "Refresh Rate", value: "120Hz" },
            { name: "System", value: "Google TV" }
        ],
        colors: [],
        stock: 16,
        optionNames: ["Size"],
        optionPrices: { "55 inch": 1399, "65 inch": 1899 },
        createdAt: "2026-11-22",
        translations: {
            ar: {
                name: "سوني برافيا 8",
                description: "ألوان طبيعية وصوت يخرج من الشاشة نفسها، من شركة تعرف السينما.",
                features: [
                    "ألوان طبيعية",
                    "صوت من الشاشة",
                    "مثالي لبلايستيشن",
                    "جوجل تي في"
                ],
                words: {
                    "Google TV": "جوجل تي في"
                }
            }
        }
    },

    {
        id: "tcl-qm7k",
        name: "TCL QM7K QLED TV",
        category: "tvs",
        categoryName: "TVs",
        brand: "TCL",
        price: 649,
        image: "tcl-qm7k.svg",
        description:
            "Very bright pictures with Mini LED light and a smooth 144Hz panel, for half the " +
            "price of an OLED.",
        features: [
            "Mini LED Light",
            "Bright in Daylight",
            "Smooth 144Hz Panel",
            "Google TV"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "Panel Type", value: "QLED Mini LED" },
            { name: "Refresh Rate", value: "144Hz" },
            { name: "System", value: "Google TV" }
        ],
        colors: [],
        stock: 24,
        optionNames: ["Size"],
        optionPrices: { "55 inch": 649, "65 inch": 849, "75 inch": 1149 },
        createdAt: "2026-11-23",
        translations: {
            ar: {
                name: "تلفاز تي سي إل QM7K كيو ليد",
                description: "صورة ساطعة جدًا بإضاءة ميني ليد وشاشة سلسة بمعدل 144 هرتز، بنصف سعر الأوليد.",
                features: [
                    "إضاءة ميني ليد",
                    "ساطع في ضوء النهار",
                    "شاشة سلسة 144 هرتز",
                    "جوجل تي في"
                ],
                words: {
                    "QLED Mini LED": "كيو ليد ميني ليد",
                    "Google TV": "جوجل تي في"
                }
            }
        }
    },

    {
        id: "hisense-u7",
        name: "Hisense U7 TV",
        category: "tvs",
        categoryName: "TVs",
        brand: "Hisense",
        price: 599,
        image: "hisense-u7.svg",
        description:
            "A fast television for sports and games, with a bright Mini LED panel and good sound.",
        features: [
            "Mini LED Light",
            "Fast for Sports",
            "Game Mode",
            "Dolby Vision & Atmos"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "Panel Type", value: "QLED Mini LED" },
            { name: "Refresh Rate", value: "165Hz" },
            { name: "System", value: "Google TV" }
        ],
        colors: [],
        stock: 18,
        optionNames: ["Size"],
        optionPrices: { "55 inch": 599, "65 inch": 799 },
        createdAt: "2026-11-24",
        translations: {
            ar: {
                name: "تلفاز هايسنس U7",
                description: "تلفاز سريع للرياضة والألعاب، مع شاشة ميني ليد ساطعة وصوت جيد.",
                features: [
                    "إضاءة ميني ليد",
                    "سريع للرياضة",
                    "وضع الألعاب",
                    "دولبي فيجن وأتموس"
                ],
                words: {
                    "QLED Mini LED": "كيو ليد ميني ليد",
                    "Google TV": "جوجل تي في"
                }
            }
        }
    },

    {
        id: "samsung-crystal-uhd",
        name: "Samsung Crystal UHD TV",
        category: "tvs",
        categoryName: "TVs",
        brand: "Samsung",
        price: 259,
        image: "samsung-crystal-uhd.svg",
        description:
            "A simple 4K television for the family, with every streaming app and a slim design.",
        features: [
            "Clear 4K Picture",
            "Slim Design",
            "All Streaming Apps",
            "Voice Control"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "Panel Type", value: "LED" },
            { name: "Refresh Rate", value: "60Hz" },
            { name: "System", value: "Tizen" }
        ],
        colors: [],
        stock: 40,
        optionNames: ["Size"],
        optionPrices: { "43 inch": 259, "50 inch": 319, "55 inch": 379 },
        createdAt: "2026-11-25",
        translations: {
            ar: {
                name: "تلفاز سامسونج كريستال",
                description: "تلفاز 4K بسيط للعائلة، مع كل تطبيقات المشاهدة وتصميم نحيف.",
                features: [
                    "صورة 4K واضحة",
                    "تصميم نحيف",
                    "كل تطبيقات المشاهدة",
                    "تحكم صوتي"
                ],
                words: {
                    "Tizen": "تايزن"
                }
            }
        }
    },

    {
        id: "apple-watch-se-3",
        name: "Apple Watch SE 3",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Apple",
        modelGroup: "Apple Watch",
        modelName: "SE 3",
        price: 205,
        image: "apple-watch-se-3-black.svg",
        description:
            "The easy start with Apple Watch: health, sport, and messages on your wrist, now with " +
            "an always-on display.",
        features: [
            "Always-On Display",
            "Heart & Sleep Tracking",
            "Fall Detection",
            "Water Resistant"
        ],
        specifications: [
            { name: "Battery", value: "Up to 18 hours" },
            { name: "Water Resistance", value: "50 meters" },
            { name: "Compatibility", value: "iPhone" }
        ],
        colors: [
            { name: "Black", image: "apple-watch-se-3-black.svg" },
            { name: "Beige", image: "apple-watch-se-3-beige.svg" }
        ],
        stock: 50,
        optionNames: ["Size"],
        optionPrices: { "40mm": 205, "44mm": 229 },
        createdAt: "2026-11-26",
        translations: {
            ar: {
                name: "ساعة أبل إس إي 3",
                modelName: "إس إي 3",
                description:
                    "البداية السهلة مع ساعة أبل: الصحة والرياضة والرسائل على معصمك، والآن بشاشة تعمل " +
                    "دائمًا.",
                features: [
                    "شاشة تعمل دائمًا",
                    "تتبع القلب والنوم",
                    "كشف السقوط",
                    "مقاومة للماء"
                ],
                words: {
                    "Up to 18 hours": "حتى 18 ساعة",
                    "iPhone": "آيفون"
                }
            }
        }
    },

    {
        id: "apple-watch-series-11",
        name: "Apple Watch Series 11",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Apple",
        modelGroup: "Apple Watch",
        modelName: "Series 11",
        price: 329,
        image: "apple-watch-series-11-black.svg",
        description:
            "A thin watch with a strong glass, a full day of battery, and alerts that help you " +
            "follow your health.",
        features: [
            "Up to 24 Hours of Battery",
            "Heart Health Alerts",
            "Sleep Score",
            "Fast Charging"
        ],
        specifications: [
            { name: "Battery", value: "Up to 24 hours" },
            { name: "Water Resistance", value: "50 meters" },
            { name: "Compatibility", value: "iPhone" }
        ],
        colors: [
            { name: "Black", image: "apple-watch-series-11-black.svg" },
            { name: "Silver", image: "apple-watch-series-11-silver.svg" },
            { name: "Pink", image: "apple-watch-series-11-pink.svg" }
        ],
        stock: 48,
        optionNames: ["Size"],
        optionPrices: { "42mm": 329, "46mm": 359 },
        createdAt: "2026-11-27",
        translations: {
            ar: {
                name: "ساعة أبل الإصدار 11",
                modelName: "الإصدار 11",
                description: "ساعة نحيفة بزجاج متين وبطارية ليوم كامل وتنبيهات تساعدك على متابعة صحتك.",
                features: [
                    "بطارية حتى 24 ساعة",
                    "تنبيهات صحة القلب",
                    "تقييم النوم",
                    "شحن سريع"
                ],
                words: {
                    "Up to 24 hours": "حتى 24 ساعة",
                    "iPhone": "آيفون"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-watch8",
        name: "Samsung Galaxy Watch8",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Samsung",
        modelGroup: "Galaxy Watch",
        modelName: "Watch8",
        price: 279,
        image: "samsung-galaxy-watch8-gray.svg",
        description:
            "A thin and comfortable watch for Android phones, with sleep advice and a running " +
            "coach.",
        features: [
            "Thin and Comfortable",
            "Sleep Advice",
            "Running Coach",
            "Bright Display"
        ],
        specifications: [
            { name: "Battery", value: "Up to 40 hours" },
            { name: "Water Resistance", value: "50 meters" },
            { name: "Compatibility", value: "Android" }
        ],
        colors: [
            { name: "Gray", image: "samsung-galaxy-watch8-gray.svg" },
            { name: "Silver", image: "samsung-galaxy-watch8-silver.svg" }
        ],
        stock: 35,
        optionNames: ["Size"],
        optionPrices: { "40mm": 279, "44mm": 309 },
        createdAt: "2026-11-28",
        translations: {
            ar: {
                name: "سامسونج جالكسي ووتش 8",
                modelName: "ووتش 8",
                description: "ساعة نحيفة ومريحة لهواتف أندرويد، مع نصائح للنوم ومدرب للجري.",
                features: [
                    "نحيفة ومريحة",
                    "نصائح للنوم",
                    "مدرب للجري",
                    "شاشة ساطعة"
                ],
                words: {
                    "Up to 40 hours": "حتى 40 ساعة",
                    "Android": "أندرويد"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-watch8-classic",
        name: "Samsung Galaxy Watch8 Classic",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Samsung",
        modelGroup: "Galaxy Watch",
        modelName: "Watch8 Classic",
        price: 399,
        image: "samsung-galaxy-watch8-classic-black.svg",
        description: "The rotating ring is back, with a steel case and the look of a classic watch.",
        features: [
            "Rotating Ring",
            "Steel Case",
            "Sleep Advice",
            "64GB of Storage"
        ],
        specifications: [
            { name: "Size", value: "46mm" },
            { name: "Battery", value: "Up to 40 hours" },
            { name: "Water Resistance", value: "50 meters" },
            { name: "Compatibility", value: "Android" }
        ],
        colors: [
            { name: "Black", image: "samsung-galaxy-watch8-classic-black.svg" },
            { name: "White", image: "samsung-galaxy-watch8-classic-white.svg" }
        ],
        stock: 20,
        createdAt: "2026-11-29",
        translations: {
            ar: {
                name: "سامسونج جالكسي ووتش 8 كلاسيك",
                modelName: "ووتش 8 كلاسيك",
                description: "الإطار الدوار يعود، مع هيكل من الفولاذ وشكل ساعة كلاسيكية.",
                features: [
                    "إطار دوار",
                    "هيكل من الفولاذ",
                    "نصائح للنوم",
                    "تخزين 64 جيجابايت"
                ],
                words: {
                    "Up to 40 hours": "حتى 40 ساعة",
                    "Android": "أندرويد"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-watch-ultra",
        name: "Samsung Galaxy Watch Ultra",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Samsung",
        modelGroup: "Galaxy Watch",
        modelName: "Ultra",
        price: 519,
        image: "samsung-galaxy-watch-ultra-orange.svg",
        description:
            "Made for mountains and long races, with a titanium case and a battery for several " +
            "days.",
        features: [
            "Titanium Case",
            "Precise GPS",
            "Emergency Siren",
            "Very Bright Display"
        ],
        specifications: [
            { name: "Size", value: "47mm" },
            { name: "Battery", value: "Up to 60 hours" },
            { name: "Water Resistance", value: "100 meters" },
            { name: "Compatibility", value: "Android" }
        ],
        colors: [
            { name: "Orange", image: "samsung-galaxy-watch-ultra-orange.svg" },
            { name: "Blue", image: "samsung-galaxy-watch-ultra-blue.svg" },
            { name: "Gray", image: "samsung-galaxy-watch-ultra-gray.svg" }
        ],
        stock: 24,
        createdAt: "2026-11-30",
        translations: {
            ar: {
                name: "سامسونج جالكسي ووتش ألترا",
                modelName: "ألترا",
                description: "صُنعت للجبال والسباقات الطويلة، مع هيكل من التيتانيوم وبطارية لعدة أيام.",
                features: [
                    "هيكل من التيتانيوم",
                    "تحديد موقع دقيق",
                    "صفارة طوارئ",
                    "شاشة ساطعة جدًا"
                ],
                words: {
                    "Up to 60 hours": "حتى 60 ساعة",
                    "Android": "أندرويد"
                }
            }
        }
    },

    {
        id: "garmin-forerunner-570",
        name: "Garmin Forerunner 570",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Garmin",
        price: 449,
        image: "garmin-forerunner-570-black.svg",
        description:
            "A watch for runners, with training plans, precise routes, and a battery that lasts " +
            "more than a week.",
        features: [
            "Training Plans",
            "Precise Routes",
            "Music Without a Phone",
            "Bright AMOLED Display"
        ],
        specifications: [
            { name: "Battery", value: "Up to 11 days" },
            { name: "Water Resistance", value: "50 meters" },
            { name: "Compatibility", value: "iPhone & Android" }
        ],
        colors: [
            { name: "Black", image: "garmin-forerunner-570-black.svg" },
            { name: "White", image: "garmin-forerunner-570-white.svg" }
        ],
        stock: 32,
        optionNames: ["Size"],
        optionPrices: { "42mm": 449, "47mm": 459 },
        createdAt: "2026-12-01",
        translations: {
            ar: {
                name: "جارمن فوررنر 570",
                description: "ساعة للعدائين، مع خطط تدريب ومسارات دقيقة وبطارية تدوم أكثر من أسبوع.",
                features: [
                    "خطط تدريب",
                    "مسارات دقيقة",
                    "موسيقى بدون هاتف",
                    "شاشة أموليد ساطعة"
                ],
                words: {
                    "Up to 11 days": "حتى 11 يومًا",
                    "iPhone & Android": "آيفون وأندرويد"
                }
            }
        }
    },

    {
        id: "huawei-watch-gt-6",
        name: "Huawei Watch GT 6",
        category: "smart-watches",
        categoryName: "Smart Watches",
        brand: "Huawei",
        price: 189,
        image: "huawei-watch-gt-6-black.svg",
        description:
            "An elegant watch that you charge every two or three weeks, and that works with every " +
            "phone.",
        features: [
            "Very Long Battery Life",
            "Elegant Design",
            "More Than 100 Sports",
            "Works With Every Phone"
        ],
        specifications: [
            { name: "Battery", value: "Up to 21 days" },
            { name: "Water Resistance", value: "50 meters" },
            { name: "Compatibility", value: "iPhone & Android" }
        ],
        colors: [
            { name: "Black", image: "huawei-watch-gt-6-black.svg" },
            { name: "Brown", image: "huawei-watch-gt-6-brown.svg" }
        ],
        stock: 32,
        optionNames: ["Size"],
        optionPrices: { "41mm": 189, "46mm": 199 },
        createdAt: "2026-12-02",
        translations: {
            ar: {
                name: "هواوي ووتش جي تي 6",
                description: "ساعة أنيقة تشحنها كل أسبوعين أو ثلاثة، وتعمل مع كل الهواتف.",
                features: [
                    "بطارية طويلة جدًا",
                    "تصميم أنيق",
                    "أكثر من 100 رياضة",
                    "تعمل مع كل الهواتف"
                ],
                words: {
                    "Up to 21 days": "حتى 21 يومًا",
                    "iPhone & Android": "آيفون وأندرويد"
                }
            }
        }
    },

    {
        id: "airpods-4",
        name: "AirPods 4",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Apple",
        modelGroup: "AirPods",
        modelName: "4",
        price: 95,
        image: "airpods-4-white.svg",
        description:
            "Light and comfortable earbuds with clear sound and easy pairing with your iPhone.",
        features: [
            "Comfortable Open Design",
            "Clear Calls",
            "Up to 30 Hours With the Case",
            "USB-C Charging"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth 5.3" },
            { name: "Battery", value: "Up to 5 hours" },
            { name: "Noise Cancelling", value: "No" }
        ],
        colors: [],
        stock: 80,
        createdAt: "2026-12-03",
        translations: {
            ar: {
                name: "إيربودز 4",
                modelName: "4",
                description: "سماعات خفيفة ومريحة بصوت واضح واقتران سهل مع الآيفون.",
                features: [
                    "تصميم مفتوح مريح",
                    "مكالمات واضحة",
                    "حتى 30 ساعة مع العلبة",
                    "شحن يو إس بي سي"
                ],
                words: {
                    "Bluetooth 5.3": "بلوتوث 5.3",
                    "Up to 5 hours": "حتى 5 ساعة"
                }
            }
        }
    },

    {
        id: "airpods-pro-3",
        name: "AirPods Pro 3",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Apple",
        modelGroup: "AirPods",
        modelName: "Pro 3",
        price: 189,
        image: "airpods-pro-3-white.svg",
        description:
            "The strongest noise cancelling in earbuds from Apple, with heart rate tracking and " +
            "live translation.",
        features: [
            "Strong Noise Cancelling",
            "Heart Rate Tracking",
            "Live Translation",
            "Water & Sweat Resistant"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth 5.3" },
            { name: "Battery", value: "Up to 8 hours" },
            { name: "Noise Cancelling", value: "Yes" }
        ],
        colors: [],
        stock: 60,
        createdAt: "2026-12-04",
        translations: {
            ar: {
                name: "إيربودز برو 3",
                modelName: "برو 3",
                description: "أقوى عزل للضوضاء في سماعات أبل الصغيرة، مع قياس نبض القلب وترجمة فورية.",
                features: [
                    "عزل قوي للضوضاء",
                    "قياس نبض القلب",
                    "ترجمة فورية",
                    "مقاومة للماء والعرق"
                ],
                words: {
                    "Bluetooth 5.3": "بلوتوث 5.3",
                    "Up to 8 hours": "حتى 8 ساعة"
                }
            }
        }
    },

    {
        id: "airpods-max",
        name: "AirPods Max",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Apple",
        modelGroup: "AirPods",
        modelName: "Max",
        price: 419,
        image: "airpods-max-black.svg",
        description:
            "Over-ear headphones with rich sound, a metal body, and soft cushions for long " +
            "listening.",
        features: [
            "Rich, Detailed Sound",
            "Strong Noise Cancelling",
            "Metal Body",
            "Spatial Audio"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth 5.0" },
            { name: "Battery", value: "Up to 20 hours" },
            { name: "Noise Cancelling", value: "Yes" }
        ],
        colors: [
            { name: "Black", image: "airpods-max-black.svg" },
            { name: "Blue", image: "airpods-max-blue.svg" },
            { name: "Purple", image: "airpods-max-purple.svg" },
            { name: "Orange", image: "airpods-max-orange.svg" }
        ],
        stock: 32,
        createdAt: "2026-12-05",
        translations: {
            ar: {
                name: "إيربودز ماكس",
                modelName: "ماكس",
                description: "سماعات رأس بصوت غني وهيكل معدني ووسائد ناعمة للاستماع الطويل.",
                features: [
                    "صوت غني بالتفاصيل",
                    "عزل قوي للضوضاء",
                    "هيكل معدني",
                    "صوت مكاني"
                ],
                words: {
                    "Bluetooth 5.0": "بلوتوث 5.0",
                    "Up to 20 hours": "حتى 20 ساعة"
                }
            }
        }
    },

    {
        id: "samsung-galaxy-buds3-pro",
        name: "Samsung Galaxy Buds3 Pro",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Samsung",
        price: 179,
        image: "samsung-galaxy-buds3-pro-silver.svg",
        description:
            "Clear sound for Galaxy phones, with smart noise cancelling that changes with the " +
            "place.",
        features: [
            "Smart Noise Cancelling",
            "High Quality Sound",
            "Up to 30 Hours With the Case",
            "Water Resistant"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth 5.4" },
            { name: "Battery", value: "Up to 7 hours" },
            { name: "Noise Cancelling", value: "Yes" }
        ],
        colors: [
            { name: "Silver", image: "samsung-galaxy-buds3-pro-silver.svg" },
            { name: "White", image: "samsung-galaxy-buds3-pro-white.svg" }
        ],
        stock: 45,
        createdAt: "2026-12-06",
        translations: {
            ar: {
                name: "سامسونج جالكسي بدز 3 برو",
                description: "صوت واضح لهواتف جالكسي، مع عزل ذكي للضوضاء يتغير حسب المكان.",
                features: [
                    "عزل ذكي للضوضاء",
                    "صوت عالي الجودة",
                    "حتى 30 ساعة مع العلبة",
                    "مقاومة للماء"
                ],
                words: {
                    "Bluetooth 5.4": "بلوتوث 5.4",
                    "Up to 7 hours": "حتى 7 ساعة"
                }
            }
        }
    },

    {
        id: "jbl-flip-7",
        name: "JBL Flip 7",
        category: "accessories",
        categoryName: "Accessories",
        brand: "JBL",
        price: 109,
        image: "jbl-flip-7-red.svg",
        description: "A small speaker with a big sound, that does not fear water, dust, or falling.",
        features: [
            "Strong Bass",
            "Water & Dust Proof",
            "Easy to Carry",
            "Connects to More Speakers"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth 5.4" },
            { name: "Battery", value: "Up to 14 hours" }
        ],
        colors: [
            { name: "Red", image: "jbl-flip-7-red.svg" },
            { name: "Black", image: "jbl-flip-7-black.svg" },
            { name: "Blue", image: "jbl-flip-7-blue.svg" },
            { name: "Pink", image: "jbl-flip-7-pink.svg" }
        ],
        stock: 60,
        createdAt: "2026-12-07",
        translations: {
            ar: {
                name: "جي بي إل فليب 7",
                description: "مكبر صوت صغير بصوت كبير، لا يخاف من الماء أو الغبار أو السقوط.",
                features: [
                    "جهير قوي",
                    "مضاد للماء والغبار",
                    "سهل الحمل",
                    "يتصل بمكبرات أخرى"
                ],
                words: {
                    "Bluetooth 5.4": "بلوتوث 5.4",
                    "Up to 14 hours": "حتى 14 ساعة"
                }
            }
        }
    },

    {
        id: "logitech-mx-master-4",
        name: "Logitech MX Master 4",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Logitech",
        price: 95,
        image: "logitech-mx-master-4-black.svg",
        description:
            "The comfortable mouse for work, with a very fast wheel and buttons that you program " +
            "yourself.",
        features: [
            "Comfortable Shape",
            "Very Fast Wheel",
            "Quiet Clicks",
            "Works With Three Devices"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth & USB" },
            { name: "Battery", value: "Up to 70 days" }
        ],
        colors: [
            { name: "Black", image: "logitech-mx-master-4-black.svg" },
            { name: "Gray", image: "logitech-mx-master-4-gray.svg" }
        ],
        stock: 40,
        createdAt: "2026-12-08",
        translations: {
            ar: {
                name: "لوجيتك إم إكس ماستر 4",
                description: "الفأرة المريحة للعمل، مع عجلة سريعة جدًا وأزرار تبرمجها بنفسك.",
                features: [
                    "شكل مريح",
                    "عجلة سريعة جدًا",
                    "نقرات هادئة",
                    "تعمل مع ثلاثة أجهزة"
                ],
                words: {
                    "Bluetooth & USB": "بلوتوث ويو إس بي",
                    "Up to 70 days": "حتى 70 يومًا"
                }
            }
        }
    },

    {
        id: "keychron-k2",
        name: "Keychron K2 Keyboard",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Keychron",
        price: 69,
        image: "keychron-k2-gray.svg",
        description: "A small mechanical keyboard for writing and coding, for Windows and Mac.",
        features: [
            "Mechanical Keys",
            "Backlight",
            "Windows and Mac",
            "Wireless or Cable"
        ],
        specifications: [
            { name: "Connection", value: "Bluetooth & USB-C" },
            { name: "Battery", value: "4000mAh" }
        ],
        colors: [],
        stock: 30,
        createdAt: "2026-12-09",
        translations: {
            ar: {
                name: "لوحة مفاتيح كيكرون K2",
                description: "لوحة مفاتيح ميكانيكية صغيرة للكتابة والبرمجة، لويندوز وماك.",
                features: [
                    "مفاتيح ميكانيكية",
                    "إضاءة خلفية",
                    "ويندوز وماك",
                    "لاسلكية أو بسلك"
                ],
                words: {
                    "Bluetooth & USB-C": "بلوتوث ويو إس بي سي"
                }
            }
        }
    },

    {
        id: "anker-power-bank-20000",
        name: "Anker Power Bank 20,000",
        category: "accessories",
        categoryName: "Accessories",
        brand: "Anker",
        price: 39,
        image: "anker-power-bank-20000-black.svg",
        description:
            "Charges your phone four times, and can charge a laptop too, with a screen that shows " +
            "what is left.",
        features: [
            "Charges a Phone Four Times",
            "Fast USB-C Charging",
            "Battery Screen",
            "Charges Three Devices"
        ],
        specifications: [
            { name: "Connection", value: "USB-C & USB" },
            { name: "Battery", value: "20000mAh" }
        ],
        colors: [
            { name: "Black", image: "anker-power-bank-20000-black.svg" },
            { name: "White", image: "anker-power-bank-20000-white.svg" },
            { name: "Blue", image: "anker-power-bank-20000-blue.svg" }
        ],
        stock: 100,
        createdAt: "2026-12-10",
        translations: {
            ar: {
                name: "باور بانك أنكر 20,000",
                description: "يشحن هاتفك أربع مرات، ويشحن اللابتوب أيضًا، مع شاشة تعرض ما تبقى.",
                features: [
                    "يشحن الهاتف أربع مرات",
                    "شحن سريع يو إس بي سي",
                    "شاشة للبطارية",
                    "يشحن ثلاثة أجهزة"
                ],
                words: {
                    "USB-C & USB": "يو إس بي سي ويو إس بي"
                }
            }
        }
    },

    {
        id: "playstation-5",
        name: "PlayStation 5",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Sony",
        modelGroup: "PlayStation 5",
        modelName: "PS5",
        price: 469,
        image: "playstation-5-white.svg",
        description:
            "Fast loading, a controller that you feel, and a big library of games to choose from.",
        features: [
            "1TB SSD",
            "Disc Drive",
            "Plays PS4 Games",
            "DualSense Controller"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "In the Box", value: "Console, controller, cables" }
        ],
        colors: [],
        stock: 40,
        createdAt: "2026-12-11",
        translations: {
            ar: {
                name: "بلايستيشن 5",
                modelName: "بلايستيشن 5",
                description: "تحميل سريع ويد تحكم تشعر بها ومكتبة كبيرة من الألعاب للاختيار.",
                features: [
                    "تخزين إس إس دي 1 تيرابايت",
                    "مشغل أقراص",
                    "يشغل ألعاب بلايستيشن 4",
                    "يد تحكم دوال سينس"
                ],
                words: {
                    "Console, controller, cables": "الجهاز ويد تحكم وأسلاك"
                }
            }
        }
    },

    {
        id: "playstation-5-pro",
        name: "PlayStation 5 Pro",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Sony",
        modelGroup: "PlayStation 5",
        modelName: "PS5 Pro",
        price: 649,
        image: "playstation-5-pro-white.svg",
        description:
            "The strongest PlayStation 5, for sharper pictures and smoother games on a 4K " +
            "television.",
        features: [
            "Stronger Graphics",
            "2TB SSD",
            "Sharper Picture With AI",
            "DualSense Controller"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "In the Box", value: "Console, controller, cables" }
        ],
        colors: [],
        stock: 15,
        createdAt: "2026-12-12",
        translations: {
            ar: {
                name: "بلايستيشن 5 برو",
                modelName: "بلايستيشن 5 برو",
                description: "أقوى بلايستيشن 5، لصورة أوضح وألعاب أكثر سلاسة على تلفاز 4K.",
                features: [
                    "رسومات أقوى",
                    "تخزين إس إس دي 2 تيرابايت",
                    "صورة أوضح بالذكاء الاصطناعي",
                    "يد تحكم دوال سينس"
                ],
                words: {
                    "Console, controller, cables": "الجهاز ويد تحكم وأسلاك"
                }
            }
        }
    },

    {
        id: "xbox-series-x",
        name: "Xbox Series X",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Microsoft",
        price: 579,
        image: "xbox-series-x-black.svg",
        description: "The strongest Xbox, quiet and fast, and it plays games from four generations.",
        features: [
            "1TB SSD",
            "4K Games up to 120Hz",
            "Four Generations of Games",
            "Quiet Cooling"
        ],
        specifications: [
            { name: "Resolution", value: "4K" },
            { name: "In the Box", value: "Console, controller, cables" }
        ],
        colors: [],
        stock: 20,
        createdAt: "2026-12-13",
        translations: {
            ar: {
                name: "إكس بوكس سيريس إكس",
                description: "أقوى إكس بوكس، هادئ وسريع، ويشغل ألعابًا من أربعة أجيال.",
                features: [
                    "تخزين إس إس دي 1 تيرابايت",
                    "ألعاب 4K حتى 120 هرتز",
                    "ألعاب من أربعة أجيال",
                    "تبريد هادئ"
                ],
                words: {
                    "Console, controller, cables": "الجهاز ويد تحكم وأسلاك"
                }
            }
        }
    },

    {
        id: "nintendo-switch-2",
        name: "Nintendo Switch 2",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Nintendo",
        price: 379,
        image: "nintendo-switch-2-black.svg",
        description:
            "Play on the television or in your hands, with a bigger display and magnetic " +
            "controllers.",
        features: [
            "7.9-inch 120Hz Display",
            "256GB of Storage",
            "Magnetic Controllers",
            "Television and Handheld"
        ],
        specifications: [
            { name: "Resolution", value: "4K on the television" },
            { name: "In the Box", value: "Console, dock, two controllers" }
        ],
        colors: [],
        stock: 35,
        createdAt: "2026-12-14",
        translations: {
            ar: {
                name: "نينتندو سويتش 2",
                description: "العب على التلفاز أو بين يديك، مع شاشة أكبر ويدي تحكم مغناطيسيتين.",
                features: [
                    "شاشة 7.9 بوصة 120 هرتز",
                    "تخزين 256 جيجابايت",
                    "يدا تحكم مغناطيسيتان",
                    "على التلفاز وفي اليد"
                ],
                words: {
                    "4K on the television": "4K على التلفاز",
                    "Console, dock, two controllers": "الجهاز وقاعدة ويدا تحكم"
                }
            }
        }
    },

    {
        id: "steam-deck-oled",
        name: "Steam Deck OLED",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Valve",
        price: 589,
        image: "steam-deck-oled-black.svg",
        description:
            "Your computer games everywhere, on a handheld console with a beautiful OLED display.",
        features: [
            "7.4-inch OLED Display",
            "Plays Computer Games",
            "Up to 12 Hours of Battery",
            "Carrying Case"
        ],
        specifications: [
            { name: "Resolution", value: "1280 × 800" },
            { name: "In the Box", value: "Console, charger, case" }
        ],
        colors: [],
        stock: 16,
        optionNames: ["Storage"],
        optionPrices: { "512GB": 589, "1TB": 709 },
        createdAt: "2026-12-15",
        translations: {
            ar: {
                name: "ستيم ديك أوليد",
                description: "ألعاب الكمبيوتر معك في كل مكان، على جهاز محمول بشاشة أوليد جميلة.",
                features: [
                    "شاشة أوليد 7.4 بوصة",
                    "يشغل ألعاب الكمبيوتر",
                    "بطارية حتى 12 ساعة",
                    "حقيبة حمل"
                ],
                words: {
                    "Console, charger, case": "الجهاز وشاحن وحقيبة"
                }
            }
        }
    },

    {
        id: "dualsense-controller",
        name: "DualSense Controller",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Sony",
        price: 59,
        image: "dualsense-controller-white.svg",
        description:
            "The controller of PlayStation 5, with triggers that push back and vibration that you " +
            "feel in every step.",
        features: [
            "Adaptive Triggers",
            "Real Vibration",
            "Built-in Microphone",
            "Works With Computers"
        ],
        specifications: [
            { name: "In the Box", value: "Controller" }
        ],
        colors: [
            { name: "White", image: "dualsense-controller-white.svg" },
            { name: "Black", image: "dualsense-controller-black.svg" },
            { name: "Red", image: "dualsense-controller-red.svg" },
            { name: "Purple", image: "dualsense-controller-purple.svg" }
        ],
        stock: 70,
        createdAt: "2026-12-16",
        translations: {
            ar: {
                name: "يد تحكم دوال سينس",
                description: "يد تحكم بلايستيشن 5، مع أزرار تقاوم إصبعك واهتزاز تشعر به في كل خطوة.",
                features: [
                    "أزرار متكيفة",
                    "اهتزاز واقعي",
                    "ميكروفون مدمج",
                    "تعمل مع الكمبيوتر"
                ],
                words: {
                    "Controller": "يد تحكم"
                }
            }
        }
    },

    {
        id: "meta-quest-3",
        name: "Meta Quest 3",
        category: "gaming",
        categoryName: "Gaming",
        brand: "Meta",
        price: 399,
        image: "meta-quest-3-white.svg",
        description:
            "Virtual and mixed reality without a computer or cables, for games, sport, and films.",
        features: [
            "No Computer Needed",
            "Mixed Reality in Color",
            "512GB of Storage",
            "Two Controllers"
        ],
        specifications: [
            { name: "Resolution", value: "2064 × 2208 for each eye" },
            { name: "In the Box", value: "Headset, two controllers, charger" }
        ],
        colors: [],
        stock: 16,
        createdAt: "2026-12-17",
        translations: {
            ar: {
                name: "ميتا كويست 3",
                description: "واقع افتراضي ومختلط بدون كمبيوتر أو أسلاك، للألعاب والرياضة والأفلام.",
                features: [
                    "لا يحتاج إلى كمبيوتر",
                    "واقع مختلط بالألوان",
                    "تخزين 512 جيجابايت",
                    "يدا تحكم"
                ],
                words: {
                    "2064 × 2208 for each eye": "2064 × 2208 لكل عين",
                    "Headset, two controllers, charger": "النظارة ويدا تحكم وشاحن"
                }
            }
        }
    }

];
