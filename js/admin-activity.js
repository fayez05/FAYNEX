/* ==================================================
   FAYNEX - ADMIN ACTIVITY
   Who changed what in the dashboard, and when.
   Saved by the server (audit-log.js), so the demo has none.
================================================== */

const activityBody = document.getElementById("activity-body");
const activityPagination = document.getElementById("activity-pagination");

// Like PAGE_SIZE in server/src/audit-log.js
const ACTIVITY_PER_PAGE = 20;

const PRICE_FIELDS = ["price", "originalPrice", "cost"];


/* ==============================
   1. TEXTS
============================== */

// What was changed: the product, the order, the customer, ...
function getActivityTarget({ action, target, targetName, changes }) {

    const [group] = action.split(".");

    if (group === "product") {
        const product = getStoreProducts().find(({ id }) => id === target);

        return product ? getItemName(product) : changes.name?.from ?? changes.name?.to ?? target;
    }

    if (group === "category") {
        const category = getStoreCategories().find(({ id }) => id === target);

        return category ? getItemName(category) : changes.name?.from ?? changes.name?.to ?? target;
    }

    if (action === "points.settings" || group === "settings") {
        return "-";
    }

    return targetName ?? target;
}

function getActivityValue(field, value) {

    if (value === null || value === "") {
        return "-";
    }

    if (PRICE_FIELDS.includes(field)) {
        return formatAdminPrice(value);
    }

    if (field === "status") {
        return ORDER_STATUSES.includes(value) ? getStatusText(value) : t(`activityValue.${value}`);
    }

    if (field === "isActive") {
        return t(value ? "activityValue.on" : "activityValue.off");
    }

    return String(value);
}

// "Price: 10.00 JOD → 12.00 JOD", or only "Description" when it is long
function createChangeHTML([field, { from, to }]) {

    const name = t(`activityField.${field}`);
    const isShort = [from, to].every(value => typeof value !== "object" || value === null)
        && !["description", "image", "icon"].includes(field);

    if (!isShort) {
        return `<li>${name}</li>`;
    }

    const values = [from, to].map(value => `<bdi>${escapeAdminHTML(getActivityValue(field, value))}</bdi>`);

    // What was only added has no old value
    return `<li>${name}: ${from === null ? values[1] : values.join(` ${pageLanguage === "ar" ? "←" : "→"} `)}</li>`;
}


/* ==============================
   2. TABLE
============================== */

function createActivityRow(log) {

    // The name of the category follows its id
    const changes = Object.entries(log.changes).filter(([field]) => field !== "categoryName");

    return `
        <tr>
            <td>${formatDate(new Date(log.date), {
                day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
            })}</td>
            <td>${escapeAdminHTML(log.admin)}</td>
            <td>${t(`activity.${log.action}`)}</td>
            <td class="name-cell"><bdi>${escapeAdminHTML(getActivityTarget(log))}</bdi></td>
            <td class="name-cell"><ul class="activity-changes">${changes.map(createChangeHTML).join("")}</ul></td>
        </tr>
    `;
}

const loadActivity = createNewestLoader(async function (page) {
    return SERVER_DATA
        ? sendToServer("GET", "admin/audit-log" + getQuery({ page }))
        : { logs: [], total: 0 };
});

async function showActivity(page) {

    const result = await loadActivity(page);

    if (!result) {
        return;
    }

    if (result.total === 0) {
        renderEmptyRow(activityBody, 5, t(SERVER_DATA ? "adminActivity.none" : "adminActivity.demo"));
    } else {
        activityBody.innerHTML = result.logs.map(createActivityRow).join("");
    }

    renderAdminPagination(activityPagination, result.total, ACTIVITY_PER_PAGE, page, showActivity);
}


/* ==============================
   3. INITIALIZE ACTIVITY PAGE
============================== */

showActivity(1);
