/* ==================================================
   FAYNEX - ADMIN DATA
   The orders, customers, and numbers of the dashboard.
   The server sends only the page that is shown, and the
   demo counts them from localStorage. Both give the same.
================================================== */

// Like PAGE_SIZE in server/src/dashboard.js
const ADMIN_ROWS_PER_PAGE = 8;

// { search: "sara", status: null } -> "?search=sara"
function getQuery(values) {
    const query = new URLSearchParams(Object.entries(values).filter(([, value]) => value));

    return "?" + query;
}

function getPageRows(items, page) {
    return items.slice((page - 1) * ADMIN_ROWS_PER_PAGE, page * ADMIN_ROWS_PER_PAGE);
}

function isThisMonth(date) {
    const parsedDate = new Date(date);
    const today = new Date();

    return parsedDate.getMonth() === today.getMonth()
        && parsedDate.getFullYear() === today.getFullYear();
}

// A search can finish after a newer one. Only the newest answer is
// shown, and a problem gives null after a message.
function createNewestLoader(load) {

    let newest = 0;

    return async function (...values) {

        const number = ++newest;
        let result = null;

        await runAdminTask(t("admin.notLoaded"), async function () {
            result = await load(...values);
        });

        return number === newest ? result : null;
    };
}


/* ==============================
   1. LISTS
============================== */

// { orders: [], total: 12, counts: { Pending: 3, ... } }
async function getOrdersList({ search = "", status = null, page = 1 }) {

    if (SERVER_DATA) {
        return sendToServer("GET", "admin/orders" + getQuery({ search, status, page }));
    }

    const allOrders = getAdminOrders();

    const orders = allOrders.filter(function (order) {

        const text = [order.orderNumber, getOrderCustomerName(order), order.customer?.email].join(" ").toLowerCase();

        return (!status || getOrderStatus(order) === status) && text.includes(search.toLowerCase());
    });

    const counts = Object.fromEntries(ORDER_STATUSES.map(function (name) {
        return [name, allOrders.filter(order => getOrderStatus(order) === name).length];
    }));

    return { orders: getPageRows(orders, page), total: orders.length, counts };
}

// The customers have ordersCount, and not the orders
async function getCustomersList({ search = "", page = 1 }) {

    if (SERVER_DATA) {
        const { customers, total } = await sendToServer("GET", "admin/customers" + getQuery({ search, page }));

        return {
            total,
            customers: customers.map(user => ({
                ...user, name: getFullName(user), joined: user.createdAt, type: "Registered"
            }))
        };
    }

    const customers = getAdminCustomers()
        .filter(({ name, email, phone }) => [name, email, phone].join(" ").toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => new Date(b.joined) - new Date(a.joined))
        .map(customer => ({ ...customer, ordersCount: customer.orders.length }));

    return { customers: getPageRows(customers, page), total: customers.length };
}

// Newest first
async function getCustomerOrders(customer) {

    const orders = SERVER_DATA
        ? (await sendToServer("GET", `admin/customers/${encodeURIComponent(customer.id)}/orders`)).orders
        : customer.orders.slice();

    return orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
}


/* ==============================
   2. NUMBERS
============================== */

async function getStoreNumbers() {

    if (SERVER_DATA) {
        const today = new Date();
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

        return (await sendToServer("GET", "admin/numbers" + getQuery({ monthStart }))).numbers;
    }

    const orders = getAdminOrders();
    const customers = getAdminCustomers();
    const ordersThisMonth = orders.filter(order => isThisMonth(order.orderDate));

    return {
        orders: orders.length,
        ordersThisMonth: ordersThisMonth.length,
        revenue: getOrdersRevenue(orders),
        revenueThisMonth: getOrdersRevenue(ordersThisMonth),
        customers: customers.length,
        customersThisMonth: customers.filter(customer => isThisMonth(customer.joined)).length,
        customersWithOrders: customers.filter(customer => customer.orders.length > 0).length,
        guests: customers.filter(customer => customer.type === "Guest").length
    };
}

// The best first: [{ name, translations, quantity, revenue, image }]
async function getProductSales() {

    if (!SERVER_DATA) {
        return getTopProducts(getAllOrders(), Infinity);
    }

    const { products } = await sendToServer("GET", "admin/product-sales");

    // The names of today, and the old ones for a deleted product
    return products.map(function (product) {
        const { translations } = getStoreProducts().find(({ id }) => id === product.id) ?? product;

        return { ...product, translations };
    });
}

// The same report as getSalesReport() of the demo (admin.js)
async function loadSalesReport(period) {

    if (!SERVER_DATA) {
        return getSalesReport(getAllOrders(), period);
    }

    const parts = getPeriodParts(period);
    const dates = [...parts.map(part => part.start), parts.at(-1).end].map(date => date.toISOString()).join();
    const { sales } = await sendToServer("GET", "admin/sales" + getQuery({ dates }));

    const getSum = name => sales.reduce((sum, part) => sum + part[name], 0);

    return {
        orders: getSum("orders"),
        sales: getSum("sales"),
        tax: getSum("tax"),
        cost: getSum("cost"),
        profit: getSum("profit"),
        ordersWithoutCost: getSum("ordersWithoutCost"),
        parts: parts.map((part, index) => ({ ...part, value: sales[index].sales }))
    };
}

// Fills the list of periods, and shows the report of the chosen one
function initializeSalesPeriod(select, showReport) {

    const loadNewest = createNewestLoader(loadSalesReport);

    select.append(...Object.entries(SALES_PERIODS).map(([period, name]) => new Option(t(name), period)));
    select.value = "6-months";

    async function showPeriod() {
        const report = await loadNewest(select.value);

        if (report) {
            showReport(report);
        }
    }

    select.addEventListener("change", showPeriod);
    showPeriod();
}
