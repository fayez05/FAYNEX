
/* ==================================================
   FAYNEX - ADMIN CATEGORIES
   Shows the categories with their numbers,
   and adds or deletes them.
================================================== */


/* ==============================
   1. CATEGORIES ELEMENTS
============================== */

const categoriesSearch = document.getElementById("categories-search");
const categoriesBody = document.getElementById("categories-body");


/* ==============================
   2. CATEGORY DATA
============================== */

function getCategoriesData() {

    const products = getStoreProducts();
    const orders = getAllOrders();

    return getStoreCategories().map(function (category) {

        const categoryProducts = products.filter(product => product.category === category.id);

        const inStock = categoryProducts.filter(product => Number(product.stock) > 0).length;

        // Units sold, to find the top category
        const productNames = categoryProducts.map(product => product.name);

        const sold = orders.reduce(function (sum, order) {
            if (getOrderStatus(order) === "Cancelled") {
                return sum;
            }

            return sum + (order.products || []).reduce(function (orderSum, item) {
                return productNames.includes(item.name)
                    ? orderSum + (Number(item.quantity) || 1)
                    : orderSum;
            }, 0);
        }, 0);

        return {
            ...category,
            productsCount: categoryProducts.length,
            inStock,
            sold
        };
    });
}


/* ==============================
   3. STATISTICS
============================== */

function renderCategoriesStats() {

    const categories = getCategoriesData();

    const totalProducts = categories.reduce((sum, category) => sum + category.productsCount, 0);

    // Top category = most units sold (or most products if nothing is sold yet)
    const topCategory = categories.slice().sort(function (a, b) {
        return (b.sold - a.sold) || (b.productsCount - a.productsCount);
    })[0];

    document.getElementById("total-categories").textContent = t("adminCategories.count", { number: categories.length });
    document.getElementById("total-category-products").textContent = t("admin.productsCount", { count: totalProducts });
    document.getElementById("top-category").textContent = topCategory ? getItemName(topCategory) : "-";
}


/* ==============================
   4. CATEGORIES TABLE
============================== */

function renderCategoriesTable() {

    

    const categories = getCategoriesData().filter(function (category) {
        return hasNameLike(category, categoriesSearch.value);
    });

    if (categories.length === 0) {
        renderEmptyRow(categoriesBody, 6, t("adminCategories.noneFound"));
        return;
    }

    categoriesBody.innerHTML = categories.map(function (category) {

        const hasProducts = category.productsCount > 0;

        return `
            <tr>
                <td>
                    <div class="category-icon">
                        <i class="fa-solid ${escapeAdminHTML(category.icon)}"></i>
                    </div>
                </td>
                <td>${escapeAdminHTML(getItemName(category))}</td>
                <td>
                    <span class="products-badge">
                        ${t("admin.productsCount", { count: category.productsCount })}
                    </span>
                </td>
                <td>
                    <span class="${hasProducts ? "active-status" : "out-stock"}">
                        ${t(hasProducts ? "admin.active" : "adminCategories.empty")}
                    </span>
                </td>
                <td>${category.inStock}</td>
                <td class="actions">
                    <a class="view-btn" href="products.html?category=${encodeURIComponent(category.id)}"
                        aria-label="${escapeAdminHTML(t("adminCategories.view", { name: getItemName(category) }))}">
                        <i class="fa-solid fa-eye"></i>
                    </a>

                    <button class="edit-btn" type="button" data-id="${escapeAdminHTML(category.id)}"
                        aria-label="${escapeAdminHTML(t("admin.editItem", { name: getItemName(category) }))}">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="delete-btn" type="button" data-id="${escapeAdminHTML(category.id)}"
                        aria-label="${escapeAdminHTML(t("admin.deleteItem", { name: getItemName(category) }))}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;

    }).join("");
}


/* ==============================
   5. ADD OR EDIT A CATEGORY
============================== */

const CATEGORY_ICONS = {
    "fa-mobile-screen": "categoryIcon.phone",
    "fa-tablet-screen-button": "categoryIcon.tablet",
    "fa-laptop": "categoryIcon.laptop",
    "fa-desktop": "categoryIcon.computer",
    "fa-tv": "categoryIcon.tv",
    "fa-clock": "categoryIcon.watch",
    "fa-headphones": "categoryIcon.headphones",
    "fa-volume-high": "categoryIcon.speaker",
    "fa-camera": "categoryIcon.camera",
    "fa-gamepad": "categoryIcon.gaming",
    "fa-keyboard": "categoryIcon.keyboard",
    "fa-print": "categoryIcon.printer",
    "fa-plug": "categoryIcon.charger",
    "fa-house-signal": "categoryIcon.smartHome",
    "fa-box": "categoryIcon.other"
};

// The same field in both languages, next to each other
function createCategoryField(id, labels, placeholder, maxLength, required = "") {
    return Object.entries({ en: "ltr", ar: "rtl" }).map(([language, direction]) => `
        <div class="input-group">
            <label for="${id}-${language}">${t(labels[language])}</label>
            <input type="text" id="${id}-${language}" lang="${language}" dir="${direction}" maxlength="${maxLength}"
                placeholder="${language === pageLanguage ? t(placeholder) : ""}" ${required}>
        </div>
    `).join("");
}

// category: the one to edit, or nothing for a new one
function openCategoryForm(category) {

    const icons = Object.entries(CATEGORY_ICONS)
        .map(([icon, name]) => `<option value="${icon}">${t(name)}</option>`)
        .join("");

    const modal = openAdminModal(t(category ? "adminCategories.edit" : "adminCategories.addCategory"), `
        <form class="modal-form" id="category-form" novalidate>
            <div class="translate-buttons" hidden></div>

            ${createCategoryField("category-name",
                { en: "adminCategories.nameEnglish", ar: "adminCategories.nameArabic" },
                "adminCategories.nameExample", 50, "required")}
            ${createCategoryField("category-description",
                { en: "adminAddProduct.descriptionEnglish", ar: "adminAddProduct.descriptionArabic" },
                "adminCategories.descriptionHint", 200)}

            <div class="input-group">
                <label for="category-icon">${t("adminCategories.icon")}</label>
                <select id="category-icon">${icons}</select>
            </div>

            <div class="input-group">
                <label for="category-image">${t("admin.picture")}</label>
                <div class="file-picker">
                    <input type="file" id="category-image" accept="image/*" ${category ? "" : "required"}>
                    <span class="file-picker-button">${t("admin.chooseFile")}</span>
                    <span class="file-picker-name">${t("admin.noFile")}</span>
                </div>
            </div>

            <button type="submit" class="save-btn">
                <i class="fa-solid fa-floppy-disk"></i>
                ${t("adminCategories.save")}
            </button>

        </form>
    `, [{ text: t("common.cancel"), onClick: closeAdminModal }]);

    if (category) {
        const arabic = category.translations?.ar ?? {};

        modal.querySelector("#category-name-en").value = category.name;
        modal.querySelector("#category-name-ar").value = arabic.name || "";
        modal.querySelector("#category-description-en").value = category.description || "";
        modal.querySelector("#category-description-ar").value = arabic.description || "";
        modal.querySelector("#category-icon").value = category.icon;
    }

    initializeTranslateButtons(modal.querySelector(".translate-buttons"), function (from) {
        return ["category-name", "category-description"].map(id => getTranslateField({
            en: modal.querySelector(`#${id}-en`), ar: modal.querySelector(`#${id}-ar`)
        }, from));
    });

    modal.querySelector("form").addEventListener("submit", event => submitCategoryForm(event, category));
    modal.querySelector("#category-name-en").focus();
}

// The browser makes the picture smaller before it is sent
async function readCategoryImage(file) {

    const imageData = await resizeImage(file).catch(function () {
        throw new Error(t("account.imageNotRead"));
    });

    if (!SERVER_DATA) {
        return imageData;
    }

    return (await sendToServer("POST", "admin/images", createImageFile(imageData))).image;
}

// The same rule as the server: a different name in every language
function isCategoryNameUsed({ name, translations }, oldCategory) {
    return getStoreCategories().some(category => category.id !== oldCategory?.id && (
        category.name.toLowerCase() === name.toLowerCase()
        || category.translations?.ar?.name === translations.ar.name
    ));
}

async function saveCategory({ file, ...form }, oldCategory) {

    if (!SERVER_DATA && isCategoryNameUsed(form, oldCategory)) {
        throw new Error(t("adminCategories.usedName"));
    }

    const data = { ...form, image: file ? await readCategoryImage(file) : oldCategory.image };
    let category = { id: oldCategory?.id ?? "category-" + Date.now(), ...data };

    if (SERVER_DATA) {
        const path = "admin/categories" + (oldCategory ? "/" + encodeURIComponent(oldCategory.id) : "");

        ({ category } = await sendToServer(oldCategory ? "PUT" : "POST", path, data));
    }

    const categories = getStoreCategories();

    try {
        saveStoreCategories(oldCategory
            ? categories.map(item => item.id === category.id ? category : item)
            : [...categories, category]);
    } catch (error) {
        throw new Error(t("account.storageFull"), { cause: error });
    }

    return category;
}


function submitCategoryForm(event, oldCategory) {

    const form = event.target;
    const getValue = id => form.querySelector("#" + id).value.trim();
    const name = getValue("category-name-en");
    const description = getValue("category-description-en");
    const arabic = { name: getValue("category-name-ar"), description: getValue("category-description-ar") };

    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    if (!name || !arabic.name) {
        showNotification(t("adminCategories.enterName"), t("contact.missing"), "error");
        return;
    }

    if (!description !== !arabic.description) {
        showNotification(t("adminCategories.bothDescriptions"), t("contact.missing"), "error");
        return;
    }

    runFormTask(form, t(oldCategory ? "notice.notSaved" : "adminCategories.notAdded"), async function () {

        const category = await saveCategory({
            name,
            description,
            translations: { ar: arabic },
            icon: form.querySelector("#category-icon").value,
            file: form.querySelector("#category-image").files[0]
        }, oldCategory);

        closeAdminModal();
        renderCategoriesStats();
        renderCategoriesTable();
        const values = { name: getItemName(category) };

        if (oldCategory) {
            showNotification(t("adminCategories.edited", values), t("adminCategories.editedTitle"));
        } else {
            showNotification(t("adminCategories.added", values), t("adminCategories.addedTitle"));
        }
    });
}


/* ==============================
   6. DELETE A CATEGORY
============================== */

async function deleteCategory(category) {

    closeAdminModal();

    if (SERVER_DATA && !await runAdminTask(t("admin.notDeleted"), function () {
        return sendToServer("DELETE", "admin/categories/" + encodeURIComponent(category.id));
    })) {
        return;
    }

    saveStoreCategories(getStoreCategories().filter(item => item.id !== category.id));
    renderCategoriesStats();
    renderCategoriesTable();
    showNotification(t("admin.itemDeleted", { name: getItemName(category) }), t("adminCategories.deletedTitle"));
}

function confirmDeleteCategory(categoryId) {

    const category = getCategoriesData().find(item => item.id === categoryId);
    const name = `<strong>${escapeAdminHTML(getItemName(category))}</strong>`;

    // The products would have no category
    if (category.productsCount > 0) {
        openAdminModal(t("adminCategories.hasProducts"), `
            <p>${t("adminCategories.hasProductsHint", { name, count: category.productsCount })}</p>
        `);
        return;
    }

    openAdminModal(t("adminCategories.delete"), `<p>${t("admin.deleteQuestion", { name })}</p>`, [
        { text: t("common.cancel"), onClick: closeAdminModal },
        { text: t("admin.delete"), className: "modal-delete-btn", onClick: () => deleteCategory(category) }
    ]);
}


/* ==============================
   7. INITIALIZE CATEGORIES PAGE
============================== */

document.getElementById("add-category-btn").addEventListener("click", () => openCategoryForm());

categoriesBody.addEventListener("click", function (event) {

    const button = event.target.closest("button[data-id]");

    if (button?.matches(".delete-btn")) {
        confirmDeleteCategory(button.dataset.id);
    } else if (button) {
        openCategoryForm(getStoreCategories().find(category => category.id === button.dataset.id));
    }
});

categoriesSearch.addEventListener("input", renderCategoriesTable);

renderCategoriesStats();
renderCategoriesTable();
