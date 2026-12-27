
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
    document.getElementById("top-category").textContent = topCategory ? topCategory.name : "-";
}


/* ==============================
   4. CATEGORIES TABLE
============================== */

function renderCategoriesTable() {

    const searchValue = categoriesSearch.value.trim().toLowerCase();

    const categories = getCategoriesData().filter(function (category) {
        return category.name.toLowerCase().includes(searchValue);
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
                <td>${escapeAdminHTML(category.name)}</td>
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
                        aria-label="${escapeAdminHTML(t("adminCategories.view", { name: category.name }))}">
                        <i class="fa-solid fa-eye"></i>
                    </a>

                    <button class="delete-btn" type="button" data-id="${escapeAdminHTML(category.id)}"
                        aria-label="${escapeAdminHTML(t("admin.deleteItem", { name: category.name }))}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;

    }).join("");
}


/* ==============================
   5. ADD A CATEGORY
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

function openCategoryForm() {

    const icons = Object.entries(CATEGORY_ICONS)
        .map(([icon, name]) => `<option value="${icon}">${t(name)}</option>`)
        .join("");

    const modal = openAdminModal(t("adminCategories.addCategory"), `
        <form class="modal-form" id="category-form" novalidate>

            <div class="input-group">
                <label for="category-name">${t("admin.name")}</label>
                <input type="text" id="category-name" maxlength="50" placeholder="${t("adminCategories.nameExample")}" required>
            </div>

            <div class="input-group">
                <label for="category-description">${t("adminAddProduct.description")}</label>
                <input type="text" id="category-description" maxlength="200" placeholder="${t("adminCategories.descriptionHint")}">
            </div>

            <div class="input-group">
                <label for="category-icon">${t("adminCategories.icon")}</label>
                <select id="category-icon">${icons}</select>
            </div>

            <div class="input-group">
                <label for="category-image">${t("admin.picture")}</label>
                <div class="file-picker">
                    <input type="file" id="category-image" accept="image/*" required>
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

    modal.querySelector("form").addEventListener("submit", submitCategoryForm);
    modal.querySelector("#category-name").focus();
}

async function saveCategory({ name, description, icon, file }) {

    // The browser makes the picture smaller before it is sent
    const imageData = await resizeImage(file).catch(function () {
        throw new Error(t("account.imageNotRead"));
    });

    if (SERVER_DATA) {
        const { image } = await sendToServer("POST", "admin/images", createImageFile(imageData));
        const { category } = await sendToServer("POST", "admin/categories", { name, description, icon, image });

        saveStoreCategories([...getStoreCategories(), category]);
        return;
    }

    const categories = getStoreCategories();

    if (categories.some(category => category.name.toLowerCase() === name.toLowerCase())) {
        throw new Error(t("adminCategories.usedName"));
    }

    const id = "category-" + Date.now();

    try {
        saveStoreCategories([...categories, { id, name, description, icon, image: imageData }]);
    } catch (error) {
        throw new Error(t("account.storageFull"), { cause: error });
    }
}

function submitCategoryForm(event) {

    const form = event.target;
    const name = form.querySelector("#category-name").value.trim();

    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    if (!name) {
        showNotification(t("adminCategories.enterName"), t("contact.missing"), "error");
        return;
    }

    runFormTask(form, t("adminCategories.notAdded"), async function () {

        await saveCategory({
            name,
            description: form.querySelector("#category-description").value.trim(),
            icon: form.querySelector("#category-icon").value,
            file: form.querySelector("#category-image").files[0]
        });

        closeAdminModal();
        renderCategoriesStats();
        renderCategoriesTable();
        showNotification(t("adminCategories.added", { name }), t("adminCategories.addedTitle"));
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
    showNotification(t("admin.itemDeleted", { name: category.name }), t("adminCategories.deletedTitle"));
}

function confirmDeleteCategory(categoryId) {

    const category = getCategoriesData().find(item => item.id === categoryId);
    const name = `<strong>${escapeAdminHTML(category.name)}</strong>`;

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

document.getElementById("add-category-btn").addEventListener("click", openCategoryForm);

categoriesBody.addEventListener("click", function (event) {

    const button = event.target.closest(".delete-btn");

    if (button) {
        confirmDeleteCategory(button.dataset.id);
    }
});

categoriesSearch.addEventListener("input", renderCategoriesTable);

renderCategoriesStats();
renderCategoriesTable();
