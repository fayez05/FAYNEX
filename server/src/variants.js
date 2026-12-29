/* ==================================================
   PRODUCT VARIANTS
   One combination of a color and options, for example
   "Black" and "16GB / 512GB", with its own price and stock.
   js/products.js has the same rules for the demo.
================================================== */

// Between the values of one variant
export const OPTION_SEPARATOR = " / ";

// Of one product in one order, all its colors and options together.
// js/main.js has the same number.
export const MAX_PIECES = 5;

// Use it to read the variants with a product, in their order
export const withVariants = { variants: { orderBy: { id: "asc" } } };

// What the customer really buys: a variant, or the product itself when
// it has none. Nothing when the choice does not exist.
export function findVariant(product, { color, option }) {

    if (product.variants.length === 0) {
        return color === "" && option === "" ? product : undefined;
    }

    return product.variants.find(variant => variant.color === color && variant.option === option);
}

// The same rules as in js/products.js: what has no translation stays in English

export function getItemName({ name, translations }, language) {
    return translations[language]?.name || name;
}

// ["Black", "16GB", "512GB"]
const getChoiceWords = ({ color, option }) => [color, ...option.split(OPTION_SEPARATOR)].filter(Boolean);

// "Black / 256GB", or "" for a product without variants
export function getChoiceText({ translations }, choice, language) {
    return getChoiceWords(choice)
        .map(word => translations[language]?.words?.[word] ?? word)
        .join(OPTION_SEPARATOR);
}

// "iPhone 17 Pro Max (Black / 256GB)"
export function getVariantName(product, choice, language) {
    const name = getItemName(product, language);
    const text = getChoiceText(product, choice, language);

    return text ? `${name} (${text})` : name;
}

// For the copy in the order: the name, and only the words of what the customer chose
export function getChoiceTranslations({ translations }, choice) {
    return Object.fromEntries(Object.entries(translations).map(function ([language, { name, words = {} }]) {
        const chosenWords = getChoiceWords(choice)
            .filter(word => Object.hasOwn(words, word))
            .map(word => [word, words[word]]);

        return [language, { name, words: Object.fromEntries(chosenWords) }];
    }));
}

export function getItemImage(product, color) {
    return product.colors.find(item => item.name === color)?.image ?? product.image;
}

// The product shows the lowest price and the stock of all its variants
export function getProductSummary(variants) {

    const cheapest = variants.reduce((lowest, variant) => variant.price < lowest.price ? variant : lowest);

    return {
        price: cheapest.price,
        originalPrice: cheapest.originalPrice,
        cost: cheapest.cost,
        stock: variants.reduce((sum, variant) => sum + variant.stock, 0)
    };
}
