/* ==================================================
   FAYNEX - POINTS
   Customers collect points from their orders, and use
   them as a discount. The server has the same rules in
   server/src/points.js, and checks everything again.
================================================== */


/* ==============================
   1. SETTINGS
   Saved from the dashboard Settings page
============================== */

const DEFAULT_POINTS_SETTINGS = {
    isActive: true,
    // Points for every dinar that is paid
    pointsPerDinar: 1,
    // How many points give 1 JOD off
    pointsForDinar: 100
};

// Points are used in hundreds: 100, 200, 300, ...
const POINTS_STEP = 100;

function getPointsSettings() {

    if (SERVER_DATA) {
        return { ...DEFAULT_POINTS_SETTINGS, ...SERVER_DATA.pointsSettings };
    }

    try {
        return {
            ...DEFAULT_POINTS_SETTINGS,
            ...JSON.parse(localStorage.getItem("faynexPointsSettings") || "{}")
        };
    } catch {
        return { ...DEFAULT_POINTS_SETTINGS };
    }
}


/* ==============================
   2. RULES
============================== */

// 300 points -> 3 (JOD)
function getPointsValue(points) {
    return Math.floor(points * 100 / getPointsSettings().pointsForDinar) / 100;
}

// Points pay for half of the order at most.
// price: after the coupon
function getMostPoints(balance, price) {

    const { isActive, pointsForDinar } = getPointsSettings();

    if (!isActive) {
        return 0;
    }

    const pointsForHalf = Math.round(price * 100) * pointsForDinar / 200;

    return Math.max(0, Math.floor(Math.min(balance, pointsForHalf) / POINTS_STEP) * POINTS_STEP);
}

// Parts of a dinar are not counted
function getEarnedPoints(total) {

    const { isActive, pointsPerDinar } = getPointsSettings();

    return isActive ? Math.floor(total) * pointsPerDinar : 0;
}


/* ==============================
   3. BALANCE
   The demo saves every change in this browser
   ("faynexPoints"). The balance is their sum.
============================== */

function getDemoPoints() {
    try {
        const changes = JSON.parse(localStorage.getItem("faynexPoints") || "[]");
        return Array.isArray(changes) ? changes : [];
    } catch {
        return [];
    }
}

function getPointsBalance(userId) {
    return getDemoPoints()
        .filter(change => change.userId === userId)
        .reduce((sum, change) => sum + change.amount, 0);
}

// The points of the logged in customer: { balance, changes }, newest first
function getMyPoints() {

    const user = getCurrentUser();

    if (SERVER_DATA) {
        return SERVER_DATA.points ?? { balance: 0, changes: [] };
    }

    return {
        balance: getPointsBalance(user?.id),
        changes: getDemoPoints().filter(change => change.userId === user?.id).reverse()
    };
}

function saveDemoPoints(change) {
    localStorage.setItem("faynexPoints", JSON.stringify([
        ...getDemoPoints(),
        { ...change, date: new Date().toISOString() }
    ]));
}


/* ==============================
   4. ORDERS OF THE DEMO
   With the server, the order and its points
   are saved together in the database.
============================== */

function saveDemoOrderPoints({ userId, orderNumber }, type, amount) {

    // An order without points, or of a deleted account
    if (amount && userId) {
        saveDemoPoints({ userId, orderNumber, type, amount });
    }
}

function useDemoOrderPoints(order) {
    saveDemoOrderPoints(order, "Used", -(order.pointsUsed ?? 0));
}

// order: before the change
function changeDemoOrderPoints(order, newStatus) {

    const { status: oldStatus, pointsUsed = 0, pointsEarned = 0 } = order;

    if (oldStatus !== "Cancelled" && newStatus === "Cancelled") {
        saveDemoOrderPoints(order, "Returned", pointsUsed);
    }

    if (oldStatus === "Cancelled" && newStatus !== "Cancelled") {
        useDemoOrderPoints(order);
    }

    if (oldStatus !== "Delivered" && newStatus === "Delivered") {
        saveDemoOrderPoints(order, "Earned", pointsEarned);
    }

    if (oldStatus === "Delivered" && newStatus !== "Delivered") {
        saveDemoOrderPoints(order, "TakenBack", -pointsEarned);
    }
}


/* ==============================
   5. TEXTS
============================== */

// Under the total of the cart and checkout. Hidden without points.
function showComingPoints(element, total) {

    const points = getEarnedPoints(total);

    element.hidden = points === 0;
    element.querySelector("span").textContent = t("points.coming", { count: points });
}

// The line of an order: "Points earned", or "Points when delivered".
// Returns null when the order brings no points.
function getOrderPointsLine({ status, pointsEarned }) {

    if (!pointsEarned || status === "Cancelled") {
        return null;
    }

    return {
        name: t(status === "Delivered" ? "points.earned" : "points.whenDelivered"),
        value: t("points.count", { count: pointsEarned })
    };
}
