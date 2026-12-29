/* ==================================================
   FAYNEX - SHOPPING ASSISTANT
   A button on the store pages, with a chat that helps the
   customer choose. The ready questions always work, even
   without the server or when the free limit has ended.
================================================== */

const ASSISTANT_STORAGE = "faynexAssistantChat";

// Null in the demo, without the key of Gemini, and in the countries where
// the free plan is not allowed
const assistantChat = SERVER_DATA?.assistant ?? null;

const assistantImages = window.location.pathname.includes("/pages/") ? "../images/" : "images/";
const assistantPages = assistantImages === "images/" ? "pages/" : "";


/* ==============================
   1. WINDOW
============================== */

const assistantButton = document.createElement("button");

assistantButton.type = "button";
assistantButton.className = "assistant-button";
assistantButton.setAttribute("aria-expanded", "false");
assistantButton.innerHTML = `<i class="fa-solid fa-comments" aria-hidden="true"></i>
    <span class="assistant-long-text">${t("assistant.button")}</span>
    <span class="assistant-short-text">${t("assistant.shortButton")}</span>`;

const assistantWindow = document.createElement("section");

assistantWindow.className = "assistant-window";
assistantWindow.hidden = true;
assistantWindow.setAttribute("aria-label", t("assistant.title"));
assistantWindow.innerHTML = `
    <header class="assistant-header">
        <h2>${t("assistant.title")}</h2>
        <button type="button" class="assistant-close" aria-label="${t("common.close")}">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
    </header>
    <div class="assistant-messages" aria-live="polite">
        <p class="assistant-message">${t(assistantChat ? "assistant.hello" : "assistant.helloQuestions")}</p>
    </div>
    <div class="assistant-bottom"></div>
`;

document.body.append(assistantButton, assistantWindow);

const assistantMessages = assistantWindow.querySelector(".assistant-messages");
const assistantBottom = assistantWindow.querySelector(".assistant-bottom");

function setAssistantOpen(isOpen) {

    assistantWindow.hidden = !isOpen;
    assistantButton.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
        assistantWindow.querySelector("textarea, select, input, .assistant-close").focus();
        assistantMessages.scrollTop = assistantMessages.scrollHeight;
    } else {
        assistantButton.focus();
    }
}

assistantButton.addEventListener("click", () => setAssistantOpen(assistantWindow.hidden));
assistantWindow.querySelector(".assistant-close").addEventListener("click", () => setAssistantOpen(false));

assistantWindow.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        setAssistantOpen(false);
    }
});


/* ---------- Room for the Other Buttons ---------- */

const BUTTONS_TO_BUY = ".cart-btn, .add-cart-btn, .buy-btn, .checkout-btn, .place-order";

// The button goes up when it is over a button that the customer needs
function moveAssistantButton() {

    const { left, right, height } = assistantButton.getBoundingClientRect();

    // Its place without moving
    const firstTop = assistantButton.offsetTop;
    let top = firstTop;

    // From the bottom to the top, because the next button can be above it
    Array.from(document.querySelectorAll(BUTTONS_TO_BUY), button => button.getBoundingClientRect())
        .filter(button => button.width > 0 && button.right > left && button.left < right)
        .sort((a, b) => b.top - a.top)
        .forEach(function (button) {
            if (button.bottom > top && button.top < top + height) {
                top = button.top - height - 10;
            }
        });

    // No room: a small screen full of buttons
    assistantButton.style.translate = top === firstTop || top < 100 ? "" : `0 ${top - firstTop}px`;
}

let isMoveWaiting = false;

// Once for every picture on the screen, and not for every scroll event
function planMoveAssistantButton() {

    if (isMoveWaiting) {
        return;
    }

    isMoveWaiting = true;

    requestAnimationFrame(function () {
        isMoveWaiting = false;
        moveAssistantButton();
    });
}

window.addEventListener("scroll", planMoveAssistantButton, { passive: true });
window.addEventListener("resize", planMoveAssistantButton);
new ResizeObserver(planMoveAssistantButton).observe(document.body);


/* ==============================
   2. MESSAGES
============================== */

// The text can come from the customer or the AI, so it never becomes HTML
function addAssistantMessage(text, isCustomer = false) {

    const message = document.createElement("p");

    message.className = "assistant-message";
    message.classList.toggle("from-customer", isCustomer);
    message.dir = "auto";
    message.textContent = text;
    assistantMessages.appendChild(message);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;

    return message;
}

// The name, price, and stock come from the store, not from the answer
function addAssistantProducts(ids) {

    const products = ids.map(getProductById).filter(product => product && product.stock > 0);
    const list = document.createElement("div");

    list.className = "assistant-products";

    products.forEach(function (product) {

        const card = document.createElement("a");
        const image = document.createElement("img");
        const name = document.createElement("strong");
        const price = document.createElement("span");
        const stock = document.createElement("small");

        card.href = assistantPages + "product-details.html?id=" + encodeURIComponent(product.id);
        image.src = getProductImageSrc(product, assistantImages);
        image.alt = "";
        name.textContent = getItemName(product);
        price.textContent = formatCurrency(addTax(product.price));
        stock.textContent = t("assistant.inStock");
        card.append(image, name, price, stock);
        list.appendChild(card);
    });

    if (products.length > 0) {
        assistantMessages.appendChild(list);
        assistantMessages.scrollTop = assistantMessages.scrollHeight;
    }
}


/* ==============================
   3. READY QUESTIONS
============================== */

const ASSISTANT_BUDGETS = [100, 250, 500, 1000, 1500, 2000];

function answerReadyQuestion(categoryId, budget) {

    const products = getVisibleProducts()
        .filter(product => product.stock > 0 && product.category === categoryId)
        .sort((a, b) => b.price - a.price);

    // The best of what the budget can buy
    const suggested = products.filter(product => !budget || addTax(product.price) <= budget).slice(0, 3);
    // Or the cheapest one, when nothing fits
    const [closest] = products.slice(-1);

    addAssistantMessage(budget
        ? t("assistant.question", { category: getCategoryName(categoryId), budget: formatCurrency(budget, 0) })
        : getCategoryName(categoryId), true);

    if (suggested.length > 0) {
        addAssistantMessage(t("assistant.suggestions"));
        addAssistantProducts(suggested.map(product => product.id));
    } else if (closest) {
        addAssistantMessage(t("assistant.closest"));
        addAssistantProducts([closest.id]);
    } else {
        addAssistantMessage(t("assistant.nothing"));
    }
}

// canChat: a link under the questions goes back to the chat
function showReadyQuestions(canChat = false) {

    const form = document.createElement("form");

    form.className = "assistant-questions";
    form.innerHTML = `
        <label>${t("assistant.need")}<select name="category"></select></label>
        <label>${t("assistant.budget")}<select name="budget"></select></label>
        <button type="submit">${t("assistant.show")}</button>
    `;

    const categoriesWithProducts = getStoreCategories()
        .filter(category => getVisibleProducts().some(product => product.category === category.id));

    form.elements.category.append(...categoriesWithProducts
        .map(category => new Option(getItemName(category), category.id)));
    form.elements.budget.append(new Option(t("assistant.anyBudget"), ""), ...ASSISTANT_BUDGETS
        .map(budget => new Option(t("assistant.upTo", { price: formatCurrency(budget, 0) }), budget)));

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        answerReadyQuestion(form.elements.category.value, Number(form.elements.budget.value));
    });

    assistantBottom.replaceChildren(form);

    if (canChat) {
        addOtherChoice(t("assistant.useChat"), showChat);
    }

    // The demo has no server, so nobody can keep the key of Gemini there
    if (!SERVER_DATA) {
        addOtherChoice(t("assistant.liveStore"), "https://faynex.onrender.com");
    }
}


/* ==============================
   4. CHAT
============================== */

// [{ role: "user" | "model", text, products }], until the browser tab closes
let chatMessages = [];

function saveChat() {
    sessionStorage.setItem(ASSISTANT_STORAGE, JSON.stringify({
        userId: getCurrentUser().id, messages: chatMessages
    }));
}

function showSavedChat() {

    const saved = JSON.parse(sessionStorage.getItem(ASSISTANT_STORAGE) || "null");

    // Another customer can use the same tab after logging out
    if (!saved || saved.userId !== getCurrentUser()?.id) {
        sessionStorage.removeItem(ASSISTANT_STORAGE);
        return;
    }

    chatMessages = saved.messages;

    chatMessages.forEach(function ({ role, text, products = [] }) {
        addAssistantMessage(text, role === "user");
        addAssistantProducts(products);
    });
}

// Calls onPart with every { text } or { products }, while the answer is written
async function askAssistant(messages, onPart) {

    let response;

    try {
        response = await fetch("/api/assistant", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept-Language": pageLanguage },
            body: JSON.stringify({ messages })
        });
    } catch {
        throw new Error(t("notice.noConnection"));
    }

    if (!response.ok) {
        const { error } = await response.json();
        throw Object.assign(new Error(error.message), { code: error.code });
    }

    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let waiting = "";

    for (;;) {
        const { done, value } = await reader.read().catch(function () {
            throw new Error(t("notice.noConnection"));
        });

        if (done) {
            return;
        }

        // Every part ends with an empty line
        const parts = (waiting + value).split("\n\n");
        waiting = parts.pop();

        for (const part of parts) {
            const data = JSON.parse(part.slice("data: ".length));

            if (data.error) {
                throw Object.assign(new Error(data.error.message), { code: data.error.code });
            }

            onPart(data);
        }
    }
}

async function sendChatMessage(form) {

    const input = form.elements.message;
    const text = input.value.trim();
    const button = form.querySelector('[type="submit"]');

    if (!text || button.disabled) {
        return;
    }

    button.disabled = true;
    input.value = "";
    addAssistantMessage(text, true);
    chatMessages.push({ role: "user", text });

    const answer = { role: "model", text: "", products: [] };
    const message = addAssistantMessage(t("assistant.writing"));

    try {
        // The last messages are enough, and the first one must be from the customer
        const lastMessages = chatMessages.slice(-9).map(({ role, text }) => ({ role, text: text.slice(0, 3000) }));

        await askAssistant(lastMessages, function (part) {
            answer.text += part.text ?? "";
            answer.products.push(...part.products ?? []);
            message.textContent = answer.text.trim() || t("assistant.writing");
            assistantMessages.scrollTop = assistantMessages.scrollHeight;
        });

        answer.text = answer.text.trim() || t("assistant.suggestions");
        message.textContent = answer.text;
        addAssistantProducts(answer.products);
        chatMessages.push(answer);
        saveChat();
    } catch (error) {
        // This question has no full answer, so it is not a part of the chat
        chatMessages.pop();
        message.textContent = error.message;

        if (["ASSISTANT_LIMIT", "ASSISTANT_BUSY", "ASSISTANT_UNAVAILABLE"].includes(error.code)) {
            // Gemini can answer again in a minute
            showReadyQuestions(error.code !== "ASSISTANT_LIMIT");
            return;
        }

        input.value = text;
    } finally {
        button.disabled = false;
    }

    input.focus();
}

function showChatForm() {

    const form = document.createElement("form");

    form.className = "assistant-chat";
    form.innerHTML = `
        <textarea name="message" rows="2" maxlength="500" placeholder="${t("assistant.example")}"
            aria-label="${t("assistant.message")}"></textarea>
        <button type="submit" aria-label="${t("assistant.send")}">
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
        </button>
        <small>${t("assistant.note")}</small>
    `;

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        sendChatMessage(form);
    });

    // Enter sends, and Shift + Enter starts a new line
    form.elements.message.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            sendChatMessage(form);
        }
    });

    assistantBottom.replaceChildren(form);
    addOtherChoice(t("assistant.useQuestions"), () => showReadyQuestions(true));
}


/* ==============================
   5. BEFORE THE CHAT
   The terms of the free plan: a logged in customer who is
   18 or older, and knows how the messages are used
============================== */

function showConfirmForm() {

    const form = document.createElement("form");

    form.className = "assistant-confirm";
    form.innerHTML = `
        <p>${t("assistant.privacy")}</p>
        <label><input type="checkbox" name="adult" required> <span>${t("assistant.adult")}</span></label>
        <button type="submit">${t("assistant.start")}</button>
    `;

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        runFormTask(form, t("notice.notSaved"), async function () {
            await sendToServer("POST", "assistant/confirm", {
                isAdult: form.elements.adult.checked,
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? ""
            });
            assistantChat.isConfirmed = true;
            showChatForm();
            assistantBottom.querySelector("textarea").focus();
        });
    });

    assistantBottom.replaceChildren(form);
    addOtherChoice(t("assistant.useQuestions"), () => showReadyQuestions(true));
}

function showLoginLink() {

    const link = document.createElement("a");

    link.className = "assistant-login";
    link.href = assistantPages + "login.html";
    link.textContent = t("assistant.login");

    assistantBottom.replaceChildren(link);
    addOtherChoice(t("assistant.useQuestions"), () => showReadyQuestions(true));
}

// The chat is the main part, and this is what the customer still needs for it
function showChat() {
    if (!getCurrentUser()) {
        showLoginLink();
    } else if (!assistantChat.isConfirmed) {
        showConfirmForm();
    } else {
        showChatForm();
    }
}

// A link under the form: the chat or the ready questions
function addOtherChoice(text, onClick) {

    const choice = document.createElement(typeof onClick === "string" ? "a" : "button");

    choice.className = "assistant-choice";
    choice.textContent = text;

    if (typeof onClick === "string") {
        choice.href = onClick;
    } else {
        choice.type = "button";
        choice.addEventListener("click", onClick);
    }

    assistantBottom.appendChild(choice);
}


/* ==============================
   6. START
============================== */

if (assistantChat && getCurrentUser()) {
    showSavedChat();
}

// Without the chat, or when the limit of the day has ended
if (!assistantChat || (getCurrentUser() && assistantChat.messagesLeft === 0)) {
    showReadyQuestions();
} else {
    showChat();
}
