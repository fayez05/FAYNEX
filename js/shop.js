/* ==============================
   1. PRICE AND SPECIFICATION FILTERS
============================== */

// Everything that customers can filter by, for each thing they can buy:
// [{ price: 1274.84, oldPrice: 1274.84, values: { Color: "Black", Storage: "256GB", Screen: "6.9-inch" } }]
function getFilterItems(product) {

    const specifications = Object.fromEntries(product.specifications.map(({ name, value }) => [name, value]));
    const groups = getOptionGroups(product);

    return getVariants(product).map(function (variant) {

        const options = Object.fromEntries(
            groups.map(({ name, position }) => [name, getVariantValues(variant)[position]])
        );

        return {
            price: addTax(variant.price),
            oldPrice: addTax(variant.originalPrice || variant.price),
            // The options come first, and are used when a specification has the same name
            values: { ...options, ...specifications, ...options }
        };
    });
}

// "1TB" comes after "512GB"
function compareFilterValues(a, b) {

    const toGigabytes = value => value.replace(/^([\d.]+) ?TB$/i, (text, number) => number * 1024 + "GB");

    return toGigabytes(a).localeCompare(toGigabytes(b), "en", { numeric: true });
}

// The values that the products really have: [{ name: "Memory", values: ["16GB", "24GB"] }].
// A value that all of them have does not help, so it is left out.
function getFilterGroups(productsItems) {

    const groups = new Map();

    productsItems.flat().forEach(function ({ values }) {
        Object.entries(values).forEach(function ([name, value]) {
            groups.set(name, (groups.get(name) || new Set()).add(value));
        });
    });

    return Array.from(groups, ([name, values]) => ({ name, values: [...values].sort(compareFilterValues) }))
        .filter(function ({ name, values }) {
            return values.length > 1 || productsItems.some(items => items.every(item => !(name in item.values)));
        });
}



/* ==============================
   2. SHOP PRODUCT FILTERING
============================== */

// Before the name of a specification in the address: "with-Color=Black"
const FILTER_PREFIX = "with-";

function initializeProductFilters() {
    const searchInput = document.getElementById("product-search");
    const categoryFilter = document.getElementById("category-filter");
    const sortSelect = document.getElementById("sort-products");

    const productsContainer = document.querySelector(
        ".shop-products .products-container"
    );

    // Pagination elements
    const productsPerPageSelect = document.getElementById("products-per-page");
    const pageNumbersContainer = document.querySelector(".page-numbers");
    const prevButton = document.getElementById("prev-page");
    const nextButton = document.getElementById("next-page");
    const productsCount = document.getElementById("products-count");

    // No products message elements
    const noProductsMessage = document.getElementById("no-products");
    const clearFiltersButton = document.getElementById("clear-filters");

    // Price and specification filters
    const moreFilters = document.getElementById("more-filters");
    const categoryFilters = document.getElementById("category-filters");
    const filtersCount = document.getElementById("filters-count");
    const priceMin = document.getElementById("price-min");
    const priceMax = document.getElementById("price-max");

    if (!searchInput || !categoryFilter || !sortSelect || !productsContainer) {
        return;
    }

    const filterItems = new Map(
        getVisibleProducts().map(product => [product.id, getFilterItems(product)])
    );

    const productCards = Array.from(
        productsContainer.querySelectorAll(".product-card")
    );

    let currentPage = 1;

    let productsPerPage = productsPerPageSelect
        ? Number(productsPerPageSelect.value)
        : 8;

    const defaultProductsPerPage = productsPerPage;

    // Keep the original product order
    productCards.forEach(function (card, index) {
        card.dataset.originalIndex = index;
    });

    // Read filters from URL
    const urlParams = new URLSearchParams(window.location.search);
    const selectedCategory = urlParams.get("category");
    const searchTerm = urlParams.get("search");

    // Select category from URL
    if (selectedCategory) {
        const categoryOption = Array.from(categoryFilter.options).find(
            option => option.value === selectedCategory
        );

        if (categoryOption) {
            categoryFilter.value = selectedCategory;
        }
    }

    // Fill search input from URL
    if (searchTerm) {
        searchInput.value = searchTerm;
    }

    // The rest of what saveFilters() wrote in the address
    [[sortSelect, "sort"], [productsPerPageSelect, "show"]].forEach(function ([select, name]) {
        if (Array.from(select?.options ?? []).some(option => option.value === urlParams.get(name))) {
            select.value = urlParams.get(name);
        }
    });

    productsPerPage = Number(productsPerPageSelect?.value ?? productsPerPage);
    priceMin.value = urlParams.get("min") ?? "";
    priceMax.value = urlParams.get("max") ?? "";
    currentPage = Math.max(1, Math.floor(Number(urlParams.get("page"))) || 1);

    // The address has all the choices, so they are still there after the
    // Back button, a refresh, or when the customer sends the link
    function saveFilters() {

        const params = new URLSearchParams();

        const choices = {
            search: [searchInput.value.trim(), ""],
            category: [categoryFilter.value, "all"],
            sort: [sortSelect.value, "default"],
            min: [priceMin.value, ""],
            max: [priceMax.value, ""],
            show: [String(productsPerPage), String(defaultProductsPerPage)],
            page: [String(currentPage), "1"]
        };

        Object.entries(choices).forEach(function ([name, [value, defaultValue]]) {
            if (value !== defaultValue) {
                params.set(name, value);
            }
        });

        // with-Color=Black
        getChosenValues().forEach(function ([name, values]) {
            values.forEach(value => params.append(FILTER_PREFIX + name, value));
        });

        const query = params.toString();

        history.replaceState(null, "", query ? "?" + query : window.location.pathname);
    }

    // Scroll to the products count box
    function scrollToProductsCount() {
        if (productsCount) {
            productsCount.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }


    /* ---------- Price and Specification Filters ---------- */

    // The options and specifications of the chosen category
    function renderCategoryFilters() {

        const category = categoryFilter.value;
        const categoryProducts = getVisibleProducts()
            .filter(product => category === "all" || product.category === category);
        const categoryItems = categoryProducts.map(product => filterItems.get(product.id));

        const groups = category === "all" ? [] : getFilterGroups(categoryItems);

        // Any product that has the word can translate it
        const translate = word => translateWord(
            categoryProducts.find(product => getTranslation(product).words?.[word]) ?? categoryProducts[0], word
        );

        categoryFilters.replaceChildren(...groups.map(function ({ name, values }) {

            const group = document.createElement("fieldset");
            const legend = document.createElement("legend");
            const list = document.createElement("div");

            group.className = "filter-group";
            legend.textContent = translate(name);
            list.className = "filter-values";

            values.forEach(function (value) {
                const label = document.createElement("label");
                const checkbox = document.createElement("input");

                checkbox.type = "checkbox";
                checkbox.name = name;
                checkbox.value = value;
                label.append(checkbox, translate(value));
                list.appendChild(label);
            });

            group.append(legend, list);

            return group;
        }));

        document.getElementById("filters-note").hidden = category !== "all";

        // The real prices of these products
        const prices = categoryItems.flat().map(item => item.price);

        priceMin.placeholder = prices.length > 0 ? Math.floor(Math.min(...prices)) : "0";
        priceMax.placeholder = prices.length > 0 ? Math.ceil(Math.max(...prices)) : "0";
    }

    // Chosen values of the same filter: any of them. Different filters: all of them.
    function getChosenValues() {

        const chosenValues = Object.create(null);

        categoryFilters.querySelectorAll("input:checked").forEach(function ({ name, value }) {
            (chosenValues[name] ||= []).push(value);
        });

        return Object.entries(chosenValues);
    }

    // An empty field has no limit
    function getPriceRange() {

        const min = priceMin.value === "" ? 0 : Number(priceMin.value);
        const max = priceMax.value === "" ? Infinity : Number(priceMax.value);

        return [Math.min(min, max), Math.max(min, max)];
    }

    // The cheapest thing in the product that matches all the filters together
    function findMatchingItem(productId) {

        const chosenValues = getChosenValues();
        const [min, max] = getPriceRange();

        return filterItems.get(productId)
            .filter(function ({ price, values }) {
                return price >= min && price <= max
                    && chosenValues.every(([name, chosen]) => chosen.includes(values[name]));
            })
            .sort((a, b) => a.price - b.price)[0];
    }

    // The card shows the price of what the customer looks for
    function showCardPrice(card, { price, oldPrice }) {

        card.querySelector(".price").textContent = formatCurrency(price);
        card.dataset.price = price;

        const oldPriceElement = card.querySelector(".old-price");

        // Empty when the product has no offer
        if (oldPriceElement?.textContent) {
            oldPriceElement.textContent = formatCurrency(oldPrice);
        }
    }

    function showFiltersCount() {

        const count = getChosenValues().length + (priceMin.value !== "" || priceMax.value !== "" ? 1 : 0);

        filtersCount.hidden = count === 0;
        filtersCount.textContent = count;
    }

    // Every matching card got its price from showCardPrice()
    function getCardPrice(card) {
        return Number(card.dataset.price);
    }

    // Get matching and sorted products
    function getFilteredProducts() {
        const searchValue = searchInput.value;
        const categoryValue = categoryFilter.value;
        const sortValue = sortSelect.value;

        const foundProducts = new Set(searchProducts(getVisibleProducts(), searchValue).map(product => product.id));

        const filteredCards = productCards.filter(function (card) {
            const matchesSearch = foundProducts.has(card.dataset.productId);

            const matchesCategory =
                categoryValue === "all" ||
                card.dataset.category === categoryValue;

            if (!matchesSearch || !matchesCategory) {
                return false;
            }

            const matchingItem = findMatchingItem(card.dataset.productId);

            if (matchingItem) {
                showCardPrice(card, matchingItem);
            }

            return Boolean(matchingItem);
        });

        return filteredCards.sort(function (a, b) {
            const priceA = getCardPrice(a);

            const priceB = getCardPrice(b);

            if (sortValue === "price-low") {
                return priceA - priceB;
            }

            if (sortValue === "price-high") {
                return priceB - priceA;
            }

            if (sortValue === "newest") {
                return new Date(b.dataset.date) - new Date(a.dataset.date);
            }

            if (sortValue === "rating") {
                return Number(b.dataset.rating) - Number(a.dataset.rating);
            }

            return (
                Number(a.dataset.originalIndex) -
                Number(b.dataset.originalIndex)
            );
        });
    }

    // Create pagination buttons
    function renderPagination(totalPages) {
        if (!pageNumbersContainer) {
            return;
        }

        pageNumbersContainer.innerHTML = "";

        for (let page = 1; page <= totalPages; page++) {
            const pageButton = document.createElement("a");

            pageButton.href = "#";
            pageButton.className = "page-number";
            pageButton.textContent = page;

            if (page === currentPage) {
                pageButton.classList.add("active");
                pageButton.setAttribute("aria-current", "page");
            }

            pageButton.addEventListener("click", function (event) {
                event.preventDefault();

                if (currentPage !== page) {
                    currentPage = page;
                    updateShop();
                    scrollToProductsCount();
                }
            });

            pageNumbersContainer.appendChild(pageButton);
        }

        // Previous button state
        if (prevButton) {
            prevButton.classList.toggle("disabled", currentPage === 1);

            prevButton.setAttribute(
                "aria-disabled",
                String(currentPage === 1)
            );
        }

        // Next button state
        if (nextButton) {
            nextButton.classList.toggle(
                "disabled",
                currentPage === totalPages
            );

            nextButton.setAttribute(
                "aria-disabled",
                String(currentPage === totalPages)
            );
        }
    }

    // Display products for the current page
    function updateShop() {
        const filteredProducts = getFilteredProducts();

        // Show or hide the no-products message
        if (noProductsMessage) {
            noProductsMessage.style.display =
                filteredProducts.length === 0 ? "block" : "none";
        }

        // Calculate pagination
        const totalPages = Math.max(
            1,
            Math.ceil(filteredProducts.length / productsPerPage)
        );

        // Keep current page within the valid range
        currentPage = Math.min(currentPage, totalPages);

        const startIndex = (currentPage - 1) * productsPerPage;
        const endIndex = startIndex + productsPerPage;

        // Update products count
        if (productsCount) {
            if (filteredProducts.length === 0) {
                productsCount.textContent = t("shop.noProducts");
            } else if (filteredProducts.length <= productsPerPage) {
                productsCount.innerHTML = t("shop.showingAll", { count: filteredProducts.length });
            } else {
                const firstProduct = startIndex + 1;

                const lastProduct = Math.min(
                    endIndex,
                    filteredProducts.length
                );

                productsCount.innerHTML = t("shop.showingSome", {
                    first: firstProduct, last: lastProduct, count: filteredProducts.length
                });
            }
        }

        // Hide all products first
        productCards.forEach(function (card) {
            card.style.display = "none";
        });

        // Display only products belonging to the current page
        filteredProducts.forEach(function (card, index) {
            productsContainer.appendChild(card);

            if (index >= startIndex && index < endIndex) {
                card.style.display = "";
            }
        });

        // Hide pagination when there are no matching products
        const paginationDisplay =
            filteredProducts.length === 0 ? "none" : "";

        if (pageNumbersContainer) {
            pageNumbersContainer.style.display = paginationDisplay;
        }

        if (prevButton) {
            prevButton.style.display = paginationDisplay;
        }

        if (nextButton) {
            nextButton.style.display = paginationDisplay;
        }

        // Update pagination buttons
        renderPagination(totalPages);

        saveFilters();
    }

    // Search products
    searchInput.addEventListener("input", function () {
        currentPage = 1;
        updateShop();
    });

    // Filter by category
    categoryFilter.addEventListener("change", function () {
        renderCategoryFilters();
        showFiltersCount();
        currentPage = 1;
        updateShop();
    });

    // Sort products
    sortSelect.addEventListener("change", function () {
        currentPage = 1;
        updateShop();
    });

    // Change products per page
    if (productsPerPageSelect) {
        productsPerPageSelect.addEventListener("change", function () {
            productsPerPage = Number(productsPerPageSelect.value);
            currentPage = 1;

            updateShop();
            scrollToProductsCount();
        });
    }

    // Previous page
    if (prevButton) {
        prevButton.addEventListener("click", function (event) {
            event.preventDefault();

            if (currentPage > 1) {
                currentPage--;
                updateShop();
                scrollToProductsCount();
            }
        });
    }

    // Next page
    if (nextButton) {
        nextButton.addEventListener("click", function (event) {
            event.preventDefault();

            const totalPages = Math.max(
                1,
                Math.ceil(getFilteredProducts().length / productsPerPage)
            );

            if (currentPage < totalPages) {
                currentPage++;
                updateShop();
                scrollToProductsCount();
            }
        });
    }

    // Price, options, and specifications
    moreFilters.addEventListener("input", function () {
        currentPage = 1;
        showFiltersCount();
        updateShop();
    });

    // Clear search, filters, and sorting
    [clearFiltersButton, document.getElementById("clear-all-filters")].forEach(function (button) {

        button?.addEventListener("click", function () {

            searchInput.value = "";
            categoryFilter.value = "all";
            sortSelect.value = "default";
            priceMin.value = "";
            priceMax.value = "";
            currentPage = 1;

            renderCategoryFilters();
            showFiltersCount();
            updateShop();

        });

    });


    // Initial display
    renderCategoryFilters();

    categoryFilters.querySelectorAll("input").forEach(function (checkbox) {
        checkbox.checked = urlParams.getAll(FILTER_PREFIX + checkbox.name).includes(checkbox.value);
    });

    showFiltersCount();
    moreFilters.open = !filtersCount.hidden;
    updateShop();
}

/* ==============================
   3. INITIALIZE SHOP
============================== */

document.addEventListener("DOMContentLoaded", function () {
    initializeProductFilters();
});
