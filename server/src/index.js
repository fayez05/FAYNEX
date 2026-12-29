import { app } from "./app.js";
import { config } from "./config.js";
import { db } from "./db.js";
import { watchPayments } from "./payments.js";

const server = app.listen(config.PORT, function (error) {

    if (error) {
        throw error;
    }

    console.log(`FAYNEX is running on http://localhost:${config.PORT}`);

    // Orders that were not paid while the server was sleeping
    watchPayments();
});


/* ==================== Stop Cleanly ==================== */

// Finish the open requests before closing
["SIGINT", "SIGTERM"].forEach(function (signal) {
    process.on(signal, function () {
        server.close(async function () {
            await db.$disconnect();
            process.exit(0);
        });
    });
});
