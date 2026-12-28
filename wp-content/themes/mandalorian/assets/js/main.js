(() => {
    "use strict";

    const toggle = document.querySelector("[data-md-menu-toggle]");
    const panel = document.querySelector("[data-md-menu-panel]");

    if (toggle && panel) {
        toggle.addEventListener("click", () => {
            const isOpen = toggle.getAttribute("aria-expanded") === "true";

            toggle.setAttribute("aria-expanded", String(!isOpen));
            toggle.setAttribute("aria-label", isOpen ? "باز کردن منو" : "بستن منو");
            toggle.textContent = isOpen ? "☰" : "×";
            panel.classList.toggle("is-open", !isOpen);
        });

        panel.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                toggle.setAttribute("aria-expanded", "false");
                toggle.setAttribute("aria-label", "باز کردن منو");
                toggle.textContent = "☰";
                panel.classList.remove("is-open");
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                toggle.setAttribute("aria-expanded", "false");
                toggle.textContent = "☰";
                panel.classList.remove("is-open");
                toggle.focus();
            }
        });
    }

    const newsletter = document.querySelector("[data-md-demo-newsletter]");

    if (newsletter) {
        newsletter.addEventListener("submit", (event) => {
            event.preventDefault();

            const input = newsletter.querySelector('input[type="email"]');

            if (!input || !input.checkValidity()) {
                if (input) input.reportValidity();
                return;
            }

            const toast = document.createElement("div");
            toast.className = "md-toast";
            toast.setAttribute("role", "status");
            toast.textContent = "این فرم در نسخه نمایشی است و هنوز به خبرنامه متصل نشده.";

            document.body.appendChild(toast);
            input.value = "";

            window.setTimeout(() => {
                toast.remove();
            }, 4200);
        });
    }
})();