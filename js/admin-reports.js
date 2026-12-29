
/* ==================================================
   FAYNEX - ADMIN REPORTS
================================================== */


/* ==============================
   1. REPORTS ELEMENTS
============================== */

const reportsSearch = document.getElementById("reports-search");
const reportTopProducts = document.getElementById("report-top-products");

const RANK_ICONS = ["🥇", "🥈", "🥉"];
const RANK_CLASSES = ["gold", "silver", "bronze"];


/* ==============================
   2. STATISTICS
============================== */

function renderReportsStats({ revenue, orders, customers }) {

    document.getElementById("report-revenue").textContent = formatAdminPrice(revenue);

    document.getElementById("report-orders").textContent =
        t("admin.ordersCount", { count: orders });

    document.getElementById("report-customers").textContent =
        t("admin.customersCount", { count: customers });
}


/* ==============================
   3. SALES AND PROFIT
============================== */

function renderSalesReport(report) {

    document.getElementById("report-period-orders").textContent = report.orders;
    document.getElementById("report-period-sales").textContent = formatAdminPrice(report.sales);
    document.getElementById("report-period-tax").textContent = formatAdminPrice(report.tax);
    document.getElementById("report-period-cost").textContent = formatAdminPrice(report.cost);
    document.getElementById("report-period-profit").textContent = formatAdminPrice(report.profit);
    document.getElementById("report-missing-cost").textContent = getMissingCostText(report);

    renderBarChart(document.getElementById("report-sales-chart"), report.parts);
}


/* ==============================
   4. TOP SELLING PRODUCTS
============================== */

// The best 10, after they arrive
let bestProducts = [];

function renderReportTopProducts() {

    // Rank is decided before searching, so it stays the same
    const products = bestProducts
        .map((product, index) => ({ ...product, rank: index }))
        .filter(product => hasNameLike(product, reportsSearch.value))
        .slice(0, 5);

    if (products.length === 0) {
        reportTopProducts.innerHTML = `<p class="empty-row">${t("adminReports.noSales")}</p>`;
        return;
    }

    reportTopProducts.innerHTML = products.map(function (product) {

        const rankIcon = RANK_ICONS[product.rank] || "#" + (product.rank + 1);
        const rankClass = RANK_CLASSES[product.rank] || "";

        return `
            <div class="report-product-card">
                <span class="rank ${rankClass}">${rankIcon}</span>
                <div>
                    <h4>${escapeAdminHTML(getItemName(product))}</h4>
                    <p>${t("adminReports.salesCount", { count: product.quantity })} · ${formatAdminPrice(product.revenue)}</p>
                </div>
            </div>
        `;

    }).join("");
}


/* ==============================
   5. INITIALIZE REPORTS PAGE
============================== */

reportsSearch.addEventListener("input", renderReportTopProducts);

initializeSalesPeriod(document.getElementById("report-period"), renderSalesReport);

runAdminTask(t("admin.notLoaded"), () => Promise.all([
    getStoreNumbers().then(renderReportsStats),
    getProductSales().then(function (products) {
        bestProducts = products.slice(0, 10);
        renderReportTopProducts();
    })
]));
