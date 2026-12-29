/* ==================================================
   FAKE PAYTABS
   Takes the place of PayTabs, so the tests never send a
   real payment. Its page has a button for every answer.
================================================== */

import { createServer } from "node:http";

const URL_OF_PAYTABS = process.env.FAKE_PAYTABS_URL;

const createTransaction = ({ tran_type, cart_id, cart_currency, cart_amount }, response_status) => ({
    tran_ref: `TST-${tran_type}`, tran_type, cart_id, cart_currency, cart_amount, payment_result: { response_status }
});

async function readBody(request) {

    let body = "";

    for await (const part of request) {
        body += part;
    }

    return JSON.parse(body);
}

export async function startFakePaytabs() {

    const pages = new Map();
    const transactions = [];

    const server = createServer(async function (request, response) {

        const { pathname, searchParams } = new URL(request.url, URL_OF_PAYTABS);

        const sendJson = data => response.setHeader("Content-Type", "application/json").end(JSON.stringify(data));
        const sendPage = html => response.setHeader("Content-Type", "text/html").end(html);

        if (pathname === "/payment/query") {
            const { cart_id } = await readBody(request);
            // Nothing for a reference, so the store looks for the cart
            sendJson(transactions.filter(transaction => transaction.cart_id === cart_id));
            return;
        }

        if (pathname === "/payment/request") {
            const data = await readBody(request);

            if (data.tran_type === "refund") {
                transactions.push(createTransaction(data, "A"));
                sendJson(transactions.at(-1));
                return;
            }

            pages.set(data.cart_id, data);
            sendJson({ tran_ref: "TST-sale", redirect_url: `${URL_OF_PAYTABS}/page?id=${data.cart_id}` });
            return;
        }

        const page = pages.get(searchParams.get("id"));

        if (pathname === "/page" && page) {
            sendPage(`<h1>${page.cart_amount} ${page.cart_currency}</h1>
                <a href="/answer?id=${page.cart_id}&status=A">Pay</a>
                <a href="/answer?id=${page.cart_id}&status=D">Refuse</a>`);
            return;
        }

        // Like PayTabs, the customer comes back with a form that sends itself
        if (pathname === "/answer" && page) {
            transactions.push(createTransaction(page, searchParams.get("status")));
            sendPage(`<form method="post" action="${page.return}"><input name="respStatus" value="A"></form>
                <script>document.forms[0].submit()</script>`);
            return;
        }

        response.writeHead(204).end();
    });

    await new Promise(resolve => server.listen(new URL(URL_OF_PAYTABS).port, resolve));

    return {
        transactions,
        stop: () => new Promise(function (resolve) {
            server.close(resolve);
            server.closeAllConnections();
        })
    };
}
