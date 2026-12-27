/* ==================================================
   FAYNEX - TRANSLATE BUTTONS
   Fills the other language of a form with Gemini. The
   admin reads the result, and it is not saved alone.
   Used by the product and category forms.
================================================== */

// getFields: returns the fields for one direction: [{ text, target }]
function initializeTranslateButtons(container, getFields) {

    // The demo, or a server without the key: writing by hand still works
    if (!SERVER_DATA?.canTranslate) {
        return;
    }

    container.hidden = false;
    container.innerHTML = `
        <button type="button" class="translate-btn" data-from="en">
            <i class="fa-solid fa-language"></i> ${t("adminTranslate.toArabic")}
        </button>
        <button type="button" class="translate-btn" data-from="ar">
            <i class="fa-solid fa-language"></i> ${t("adminTranslate.toEnglish")}
        </button>
        <small>${t("adminTranslate.hint")}</small>
    `;

    const buttons = container.querySelectorAll("button");

    async function translateFields(from) {

        const fields = getFields(from).filter(field => field.text.trim());

        if (fields.length === 0) {
            showNotification(t("adminTranslate.empty"), t("contact.missing"), "error");
            return;
        }

        const hasOldText = fields.some(field => field.target.value.trim());

        if (hasOldText && !await askToConfirm(
            t("adminTranslate.replaceTitle"), t("adminTranslate.replace"), t("adminTranslate.replaceButton")
        )) {
            return;
        }

        const { texts } = await sendToServer("POST", "admin/translate", { from, texts: fields.map(field => field.text) });

        fields.forEach(function ({ target }, index) {
            // A new line is only possible in a big field
            target.value = target.matches("textarea") ? texts[index] : texts[index].replace(/\s+/g, " ");
            target.dispatchEvent(new Event("change", { bubbles: true }));
        });

        showNotification(t("adminTranslate.done"), t("adminTranslate.doneTitle"));
    }

    buttons.forEach(function (button) {
        button.addEventListener("click", async function () {

            buttons.forEach(item => item.disabled = true);

            try {
                await translateFields(button.dataset.from);
            } catch (error) {
                showNotification(error.message, t("adminTranslate.notDone"), "error");
            } finally {
                buttons.forEach(item => item.disabled = false);
            }
        });
    });
}

// inputs: { en, ar }, the same field in both languages
function getTranslateField(inputs, from) {
    return { text: inputs[from].value, target: inputs[from === "en" ? "ar" : "en"] };
}
