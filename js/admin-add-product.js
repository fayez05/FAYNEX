
/* ==================================================
   FAYNEX - ADMIN ADD / EDIT PRODUCT
================================================== */


/* ==============================
   1. FORM ELEMENTS
============================== */

const productForm = document.getElementById("product-form");

const productNameInput = document.getElementById("product-name");
const productNameArabicInput = document.getElementById("product-name-ar");
const productCategoryInput = document.getElementById("product-category");
const productBrandInput = document.getElementById("product-brand");
const productModelGroupInput = document.getElementById("product-model-group");
const productModelInput = document.getElementById("product-model");
const productModelArabicInput = document.getElementById("product-model-ar");
const productPriceInput = document.getElementById("product-price");
const productDiscountInput = document.getElementById("product-discount");
const productCostInput = document.getElementById("product-cost");
const productStockInput = document.getElementById("product-stock");
const productSkuInput = document.getElementById("product-sku");
const productStatusInput = document.getElementById("product-status");
const productDescriptionInput = document.getElementById("product-description");
const productDescriptionArabicInput = document.getElementById("product-description-ar");
const productFeaturesInput = document.getElementById("product-features");
const productFeaturesArabicInput = document.getElementById("product-features-ar");
const productImageInput = document.getElementById("product-image");
const productImagePreview = document.getElementById("product-image-preview");
const productCancelButton = document.getElementById("product-cancel-btn");

const PRODUCT_IMAGES_PATH = "../images/";


/* ==============================
   2. EDIT MODE
   add-product.html?id=... edits a product
============================== */

const editProductId = new URLSearchParams(window.location.search).get("id");

const editingProduct = editProductId
    ? getStoreProducts().find(product => product.id === editProductId)
    : null;

// New image chosen by the admin (saved as data)
let selectedImageData = null;


function fillProductForm(product) {

    const arabic = product.translations?.ar ?? {};

    document.getElementById("product-form-title").textContent = t("adminAddProduct.edit");
    document.getElementById("product-form-subtitle").textContent =
        t("adminAddProduct.update", { name: getItemName(product) });
    document.title = t("adminAddProduct.editPageTitle");

    productNameInput.value = product.name;
    productNameArabicInput.value = arabic.name || "";
    productCategoryInput.value = product.category;
    productBrandInput.value = product.brand || "";
    productModelGroupInput.value = product.modelGroup || "";
    productModelInput.value = product.modelName || "";
    productModelArabicInput.value = arabic.modelName || "";
    productPriceInput.value = product.originalPrice || product.price;
    productDiscountInput.value = product.discount || "";
    productCostInput.value = product.cost ?? "";
    productStockInput.value = product.stock ?? 0;
    productSkuInput.value = product.sku || "";
    productStatusInput.value = product.status === "Hidden" ? "Hidden" : "Active";
    productDescriptionInput.value = product.description || "";
    productDescriptionArabicInput.value = arabic.description || "";
    productFeaturesInput.value = product.features.join("\n");
    productFeaturesArabicInput.value = (arabic.features || []).join("\n");

    fillProductOptions(product);

    // Show the current image
    productImagePreview.src = getProductImageSrc(product, PRODUCT_IMAGES_PATH);
    productImagePreview.hidden = false;

    // Editing does not require a new image
    productImageInput.required = false;
}


/* ==============================
   3. IMAGE UPLOAD
============================== */

// The chosen image as data, or null after showing what is wrong
async function readImageInput(input) {

    const file = input.files[0];

    if (!file) {
        return null;
    }

    if (!file.type.startsWith("image/")) {

        showNotification(t("adminAddProduct.chooseImage"), t("adminAddProduct.invalidImage"), "error");
        input.value = "";
        return null;
    }

    try {
        return await resizeImage(file);
    } catch (error) {

        showNotification(t("account.imageNotRead"), t("adminAddProduct.invalidImage"), "error");
        input.value = "";
        return null;
    }
}

productImageInput.addEventListener("change", async function () {

    const imageData = await readImageInput(productImageInput);

    if (imageData) {
        selectedImageData = imageData;
        productImagePreview.src = imageData;
        productImagePreview.hidden = false;
    }
});


/* ==============================
   4. SAVE PRODUCT
============================== */

// "Galaxy S26 Ultra" -> "galaxy-s26-ultra"
function createProductId(name, products) {

    const baseId = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "product";

    let productId = baseId;
    let number = 2;

    while (products.some(product => product.id === productId)) {
        productId = baseId + "-" + number;
        number++;
    }

    return productId;
}


/* Prices */

function roundMoney(value) {
    return Math.round(Number(value) * 100) / 100;
}

function getFormDiscount() {
    return Math.min(90, Math.max(0, Math.round(Number(productDiscountInput.value) || 0)));
}

// The numbers of a product without options
function getMainNumbers() {
    return {
        originalPrice: productPriceInput.value,
        cost: productCostInput.value,
        stock: productStockInput.value
    };
}

function getCustomerPriceText(originalPrice) {
    return formatCurrency(addTax(getDiscountedPrice(roundMoney(originalPrice), getFormDiscount())));
}

// For one piece, after the discount. The tax is not a profit.
function getProfitText({ originalPrice, cost }) {
    return originalPrice === "" || cost === ""
        ? ""
        : formatCurrency(getDiscountedPrice(roundMoney(originalPrice), getFormDiscount()) - roundMoney(cost));
}

function updatePriceNotes() {

    const numbers = getMainNumbers();
    const profit = getProfitText(numbers);

    document.getElementById("product-price-note").textContent =
        t("adminAddProduct.customersSee", { price: getCustomerPriceText(numbers.originalPrice) });
    document.getElementById("product-profit-note").textContent =
        profit ? t("adminAddProduct.profitForEach", { profit }) : "";
}

productPriceInput.addEventListener("input", updatePriceNotes);
productCostInput.addEventListener("input", updatePriceNotes);

productDiscountInput.addEventListener("input", function () {
    updatePriceNotes();
    renderVariants();
});


/* Images */

// The demo keeps the image as data, the server saves it and sends its path
async function uploadImage(imageData) {

    if (!SERVER_DATA) {
        return imageData;
    }

    return (await sendToServer("POST", "admin/images", createImageFile(imageData))).image;
}


/* Product */

// With variants, the shop shows the lowest price and all the stock
function getProductNumbers(variants) {

    if (variants.length === 0) {
        const { originalPrice, cost, stock } = getMainNumbers();

        return {
            originalPrice: roundMoney(originalPrice),
            price: getDiscountedPrice(roundMoney(originalPrice), getFormDiscount()),
            // Empty: the reports do not know the profit of this product
            cost: cost === "" ? null : roundMoney(cost),
            stock: Math.max(0, Math.floor(Number(stock) || 0))
        };
    }

    const { originalPrice, price, cost } = variants
        .reduce((lowest, variant) => variant.price < lowest.price ? variant : lowest);

    return {
        originalPrice, price, cost,
        stock: variants.reduce((sum, variant) => sum + variant.stock, 0)
    };
}

// One feature in each line
function getLines(input) {
    return input.value.split("\n").map(line => line.trim()).filter(Boolean);
}

// The Arabic name, description, features, and words
function getFormTranslations() {
    return {
        ar: {
            name: productNameArabicInput.value.trim(),
            description: productDescriptionArabicInput.value.trim(),
            features: getLines(productFeaturesArabicInput),
            modelName: productModelArabicInput.value.trim() || undefined,
            words: getFormWords()
        }
    };
}

async function saveProductForm({ name, description, translations }) {

    // New image, or keep the old one
    const image = selectedImageData ? await uploadImage(selectedImageData) : editingProduct?.image;
    const colors = await getSavedColors(image, uploadImage);
    const variants = getFormVariants();


    /* Build Product */

    const products = getStoreProducts();

    const productData = {
        ...(editingProduct || {}),
        id: editingProduct ? editingProduct.id : createProductId(name, products),
        name,
        category: productCategoryInput.value,
        categoryName: getCategoryName(productCategoryInput.value),
        brand: productBrandInput.value.trim(),
        modelGroup: productModelGroupInput.value.trim(),
        modelName: productModelInput.value.trim(),
        discount: getFormDiscount(),
        ...getProductNumbers(variants),
        sku: productSkuInput.value.trim() || "SKU-" + Date.now().toString().slice(-6),
        status: productStatusInput.value,
        description,
        image,
        colors,
        optionNames: getFormOptions().map(option => option.name),
        variants,
        features: getLines(productFeaturesInput),
        specifications: getFormSpecifications().map(({ name, value }) => ({ name, value })),
        translations,
        rating: editingProduct?.rating || 0,
        reviews: editingProduct?.reviews || 0,
        createdAt: editingProduct?.createdAt || new Date().toISOString().slice(0, 10)
    };


    /* Save on the Server */

    // It calculates the final price and the id itself
    if (SERVER_DATA) {
        return sendProduct({ ...productData, previousStock: editingProduct?.stock });
    }


    /* Save in the Demo */

    if (editingProduct) {
        const index = products.findIndex(product => product.id === editingProduct.id);
        products[index] = productData;
    } else {
        products.push(productData);
    }

    try {
        saveStoreProducts(products);
    } catch (error) {
        // Browser storage is full (usually because of large images)
        throw new Error(t("account.storageFull"), { cause: error });
    }

    return true;
}

// Returns false if the admin changed their mind
async function sendProduct(productData) {

    const send = data => sendToServer(
        editingProduct ? "PUT" : "POST",
        editingProduct ? "admin/products/" + editingProduct.id : "admin/products",
        data
    );

    try {
        await send(productData);
    } catch (error) {

        // A customer is waiting for an option that is not in the form anymore
        if (error.code !== "OPTION_ORDERED") {
            throw error;
        }

        if (!await askToConfirm(t("adminAddProduct.optionOrdered"), error.message, t("adminAddProduct.removeAnyway"))) {
            return false;
        }

        await send({ ...productData, canRemoveOrdered: true });
    }

    return true;
}

productForm.addEventListener("submit", function (event) {

    event.preventDefault();


    /* Validate Form */

    if (!editingProduct && !selectedImageData) {
        productImageInput.required = true;
    }

    // Something can still be open in a field of the options
    renderVariants();

    const optionsError = getOptionsError();

    if (optionsError) {
        showNotification(optionsError, t("adminAddProduct.checkOptions"), "error");
        return;
    }

    if (!productForm.checkValidity()) {
        productForm.reportValidity();
        return;
    }

    const name = productNameInput.value.trim();
    const description = productDescriptionInput.value.trim();

    const translations = getFormTranslations();

    if (!name || !description || !translations.ar.name || !translations.ar.description) {
        showNotification(t("adminAddProduct.enterNameAndDescription"), t("contact.missing"), "error");
        return;
    }

    if (getLines(productFeaturesInput).length !== translations.ar.features.length) {
        showNotification(t("adminAddProduct.sameFeatures"), t("contact.missing"), "error");
        return;
    }


    // The group, and its name in both languages: all of them or nothing
    const modelFields = [productModelGroupInput, productModelInput, productModelArabicInput];
    const filledFields = modelFields.filter(input => input.value.trim());

    if (filledFields.length > 0 && filledFields.length < modelFields.length) {
        showNotification(t("adminAddProduct.fillModel"), t("contact.missing"), "error");
        return;
    }


    runFormTask(productForm, t("adminAddProduct.notSaved"), async function () {

        if (!await saveProductForm({ name, description, translations })) {
            return;
        }

        hasUnsavedChanges = false;
        sessionStorage.setItem("faynexSavedProduct", pageLanguage === "ar" ? translations.ar.name : name);

        window.location.href = "products.html";
    });
});


/* ==============================
   5. CANCEL
   The browser asks before it leaves a form that was changed
============================== */

productCancelButton.addEventListener("click", function () {
    window.location.href = "products.html";
});

let hasUnsavedChanges = false;

["input", "change"].forEach(function (name) {
    productForm.addEventListener(name, function () {
        hasUnsavedChanges = true;
    });
});

// The buttons that remove an option or a color
productForm.addEventListener("click", function ({ target }) {
    if (target.closest('button[type="button"]:not(#product-cancel-btn)')) {
        hasUnsavedChanges = true;
    }
});

window.addEventListener("beforeunload", function (event) {
    if (hasUnsavedChanges) {
        event.preventDefault();
    }
});


/* ==============================
   6. TRANSLATE
============================== */

initializeTranslateButtons(document.getElementById("translate-buttons"), function (from) {
    return [
        getTranslateField({ en: productNameInput, ar: productNameArabicInput }, from),
        getTranslateField({ en: productModelInput, ar: productModelArabicInput }, from),
        getTranslateField({ en: productDescriptionInput, ar: productDescriptionArabicInput }, from),
        getTranslateField({ en: productFeaturesInput, ar: productFeaturesArabicInput }, from),
        ...getNewWordFields(from)
    ];
});

initializeDescribeButton(
    document.getElementById("translate-buttons"),
    { en: productDescriptionInput, ar: productDescriptionArabicInput },
    function () {
        return {
            name: productNameInput.value.trim() || productNameArabicInput.value.trim(),
            category: productCategoryInput.selectedOptions[0]?.textContent ?? "",
            brand: productBrandInput.value.trim(),
            specifications: getFormSpecifications()
                .filter(({ name, value }) => name && value)
                .map(({ name, value }) => ({ name, value }))
        };
    }
);


/* ==============================
   7. INITIALIZE FORM
============================== */

// The groups that the store already has
document.getElementById("model-groups").replaceChildren(
    ...[...new Set(getStoreProducts().map(product => product.modelGroup).filter(Boolean))].map(group => new Option("", group))
);

if (editProductId && !editingProduct) {

    showNotification(t("adminAddProduct.notFound"), t("product.notFound"), "error");

} else if (editingProduct) {

    fillProductForm(editingProduct);

} else {

    showCategoryOptions(productCategoryInput.value);
    showCategorySpecifications(productCategoryInput.value);
    productCategoryInput.addEventListener("change", () => showCategoryOptions(productCategoryInput.value));

}

productCategoryInput.addEventListener("change", () => showCategorySpecifications(productCategoryInput.value));

updatePriceNotes();
