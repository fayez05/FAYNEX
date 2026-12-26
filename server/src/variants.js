/* ==================================================
   PRODUCT VARIANTS
   One combination of a color and options, for example
   "Black" and "16GB / 512GB", with its own price and stock.
   js/products.js has the same rules for the demo.
================================================== */

// Between the values of one variant
export const OPTION_SEPARATOR = " / ";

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

// "iPhone 17 Pro Max (Black / 256GB)"
export function getVariantName(product, { color, option }) {

    const choice = [color, option].filter(Boolean).join(OPTION_SEPARATOR);

    return choice ? `${product.name} (${choice})` : product.name;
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
