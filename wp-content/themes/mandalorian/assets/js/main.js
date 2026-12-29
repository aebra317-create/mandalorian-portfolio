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


    // Portfolio-safe commerce demo: localStorage only; no real checkout or payment.
    const demoCartKey = "mandalorian-demo-cart-v1";
    let demoCartMemory = [];

    const latinDigits = (value) => String(value || "").replace(/[۰-۹٠-٩]/g, (digit) => {
        const fa = "۰۱۲۳۴۵۶۷۸۹";
        const ar = "٠١٢٣٤٥٦٧٨٩";
        const index = fa.indexOf(digit);
        return String(index >= 0 ? index : ar.indexOf(digit));
    });

    const parseDemoPrice = (value) => {
        const digits = latinDigits(value).replace(/[^\d]/g, "");
        return digits ? Number(digits) : 0;
    };

    const escapeDemoHtml = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));

    const readDemoCart = () => {
        try {
            const saved = JSON.parse(window.localStorage.getItem(demoCartKey) || "[]");
            return Array.isArray(saved) ? saved.filter((item) =>
                item && item.id != null && item.name && Number(item.quantity) > 0
            ) : [];
        } catch (_error) {
            return demoCartMemory.slice();
        }
    };

    const writeDemoCart = (items) => {
        demoCartMemory = items;
        try {
            window.localStorage.setItem(demoCartKey, JSON.stringify(items));
            return true;
        } catch (_error) {
            return false;
        }
    };

    const formatDemoMoney = (amount) => new Intl.NumberFormat("fa-IR").format(Math.max(0, Number(amount) || 0)) + " تومان";
    const demoCartCount = (items) => items.reduce((sum, item) => sum + Math.max(0, Number(item.quantity) || 0), 0);
    const demoCartTotal = (items) => items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);

    const getDemoProduct = (trigger) => {
        const form = trigger.closest("form.cart");
        const root = trigger.closest("li.product, .wc-block-grid__product, .md-product-card") ||
            (form && form.closest(".product")) ||
            trigger.closest(".product") ||
            document.querySelector("main .product");
        if (!root) return null;

        const title = root.querySelector(".product_title, .woocommerce-loop-product__title, .wc-block-grid__product-title, .md-product-title, h2, h3");
        const price = root.querySelector(".summary .price, .price, .wc-block-grid__product-price");
        const sku = root.querySelector(".sku");
        const image = root.querySelector(".wp-post-image, .woocommerce-loop-product__link img, .wc-block-grid__product-image img, img");
        const productLink = root.querySelector("a.woocommerce-LoopProduct-link[href], a.wc-block-grid__product-link[href], a[href*='/product/']");
        const idMatch = (root.id || "").match(/product-(\d+)/);
        const id = trigger.getAttribute("value") || trigger.dataset.product_id ||
            (form && form.querySelector('[name="add-to-cart"]') && form.querySelector('[name="add-to-cart"]').value) ||
            (idMatch && idMatch[1]) ||
            ((trigger.getAttribute("href") || "").match(/[?&]add-to-cart=(\d+)/) || [])[1];
        const rawName = title ? title.textContent.trim() :
            ((trigger.getAttribute("aria-label") || "").replace(/^Add to cart:\s*/i, "").replace(/[“”"]/g, "").trim());
        const rawPrice = trigger.dataset.price || (price && price.textContent) || "";
        const rawImage = image && (image.currentSrc || image.getAttribute("src") || image.dataset.src);
        const rawUrl = productLink ? productLink.getAttribute("href") :
            (form ? form.getAttribute("action") : window.location.pathname);

        if (!id || !rawName) return null;

        let cleanUrl = rawUrl || window.location.pathname;
        try {
            cleanUrl = new URL(cleanUrl, window.location.origin).pathname;
        } catch (_error) {
            cleanUrl = window.location.pathname;
        }

        return {
            id: String(id),
            name: rawName,
            sku: trigger.dataset.product_sku || (sku && sku.textContent.trim()) || "",
            price: parseDemoPrice(rawPrice),
            image: rawImage || "",
            url: cleanUrl
        };
    };

    const showDemoToast = (message) => {
        const existing = document.querySelector(".md-demo-toast");
        if (existing) existing.remove();
        const toast = document.createElement("div");
        toast.className = "md-demo-toast";
        toast.setAttribute("role", "status");
        toast.textContent = message;
        document.body.appendChild(toast);
        window.setTimeout(() => toast.remove(), 3400);
    };

    const syncDemoCart = () => {
        const items = readDemoCart();
        const count = demoCartCount(items);
        document.querySelectorAll(".md-cart-count, .md-demo-cart-count").forEach((badge) => {
            badge.textContent = String(count);
        });
        document.querySelectorAll("a.md-cart-link").forEach((link) => {
            link.setAttribute("aria-label", "سبد خرید، " + count + " کالا");
        });
        renderDemoCart(items);
        renderDemoCheckout(items);
    };

    const addDemoProduct = (trigger, quantity) => {
        const product = getDemoProduct(trigger);
        if (!product) {
            showDemoToast("مشخصات این محصول برای سبد نمایشی پیدا نشد.");
            return;
        }

        const items = readDemoCart();
        const existing = items.find((item) => item.id === product.id);
        const amount = Math.max(1, Math.min(99, Number(quantity) || 1));
        if (existing) {
            existing.quantity = Math.min(99, Number(existing.quantity || 0) + amount);
        } else {
            items.push(Object.assign(product, { quantity: amount }));
        }
        const persisted = writeDemoCart(items);
        syncDemoCart();
        showDemoToast(persisted ? "کتاب به سبد نمایشی اضافه شد." : "کتاب اضافه شد؛ ذخیره‌سازی مرورگر در دسترس نیست.");
    };

    const renderDemoCart = (items) => {
        const root = document.getElementById("md-demo-cart-root");
        if (!root) return;

        if (!items.length) {
            root.innerHTML = [
                '<div class="md-demo-commerce__intro"><span class="md-demo-commerce__eyebrow">YOUR READING LIST</span>',
                '<h1>سبد خرید شما</h1><p>کتاب‌هایی را که دوست دارید انتخاب کنید؛ این سبد در همین مرورگر ذخیره می‌شود.</p></div>',
                '<div class="md-demo-commerce__empty"><span class="md-demo-commerce__empty-icon" aria-hidden="true">▢</span>',
                '<h2>سبد شما هنوز خالی است</h2><p>از میان کتاب‌های منتخب ماندالورین، عنوان بعدی برای مطالعه‌تان را پیدا کنید.</p>',
                '<a class="md-demo-button md-demo-button--primary" href="/shop/">مشاهده کتاب‌ها</a></div>'
            ].join("");
            return;
        }

        const rows = items.map((item) => {
            const image = item.image ? '<img src="' + escapeDemoHtml(item.image) + '" alt="' + escapeDemoHtml(item.name) + '" loading="lazy">' :
                '<span class="md-demo-cart-item__placeholder" aria-hidden="true">کتاب</span>';
            return [
                '<article class="md-demo-cart-item">',
                '<a class="md-demo-cart-item__cover" href="' + escapeDemoHtml(item.url || "/shop/") + '">' + image + '</a>',
                '<div class="md-demo-cart-item__info"><a class="md-demo-cart-item__title" href="' + escapeDemoHtml(item.url || "/shop/") + '">' + escapeDemoHtml(item.name) + '</a>',
                item.sku ? '<span class="md-demo-cart-item__sku">شناسه: ' + escapeDemoHtml(item.sku) + '</span>' : "",
                '<strong>' + formatDemoMoney(item.price) + '</strong></div>',
                '<div class="md-demo-cart-item__controls"><button type="button" data-demo-cart-action="decrease" data-demo-cart-id="' + escapeDemoHtml(item.id) + '" aria-label="کم کردن تعداد">−</button>',
                '<span aria-label="تعداد">' + new Intl.NumberFormat("fa-IR").format(item.quantity) + '</span>',
                '<button type="button" data-demo-cart-action="increase" data-demo-cart-id="' + escapeDemoHtml(item.id) + '" aria-label="زیاد کردن تعداد">+</button>',
                '<button class="md-demo-cart-item__remove" type="button" data-demo-cart-action="remove" data-demo-cart-id="' + escapeDemoHtml(item.id) + '">حذف</button></div>',
                '</article>'
            ].join("");
        }).join("");

        root.innerHTML = [
            '<div class="md-demo-commerce__intro"><span class="md-demo-commerce__eyebrow">YOUR READING LIST</span>',
            '<h1>سبد خرید شما</h1><p>تعداد و فهرست کتاب‌ها را پیش از مشاهده مرحله نمایشی بعدی بررسی کنید.</p></div>',
            '<div class="md-demo-commerce__layout"><div class="md-demo-cart-list">' + rows + '</div>',
            '<aside class="md-demo-order-card"><span>خلاصه سبد</span><div class="md-demo-order-card__line"><span>تعداد کتاب</span><strong>' + new Intl.NumberFormat("fa-IR").format(demoCartCount(items)) + '</strong></div>',
            '<div class="md-demo-order-card__total"><span>جمع نمایشی</span><strong>' + formatDemoMoney(demoCartTotal(items)) + '</strong></div>',
            '<p>قیمت‌ها صرفاً نمونه هستند و پرداخت واقعی انجام نمی‌شود.</p>',
            '<a class="md-demo-button md-demo-button--primary" href="/checkout/">مشاهده تسویه‌حساب نمایشی</a>',
            '<a class="md-demo-button md-demo-button--secondary" href="/shop/">ادامه گشت‌وگذار در فروشگاه</a></aside></div>'
        ].join("");
    };

    const renderDemoCheckout = (items) => {
        const root = document.getElementById("md-demo-checkout-root");
        if (!root) return;

        if (!items.length) {
            root.innerHTML = [
                '<div class="md-demo-commerce__intro"><span class="md-demo-commerce__eyebrow">DEMO CHECKOUT</span>',
                '<h1>تسویه‌حساب نمایشی</h1><p>این بخش برای نمایش جریان خرید در نمونه‌کار طراحی شده است.</p></div>',
                '<div class="md-demo-commerce__empty"><h2>سبد خرید خالی است</h2><p>برای مشاهده خلاصه سفارش، ابتدا کتابی به سبد اضافه کنید.</p>',
                '<a class="md-demo-button md-demo-button--primary" href="/shop/">بازگشت به فروشگاه</a></div>'
            ].join("");
            return;
        }

        const rows = items.map((item) => [
            '<div class="md-demo-checkout-row"><span>' + escapeDemoHtml(item.name) + ' <small>× ' + new Intl.NumberFormat("fa-IR").format(item.quantity) + '</small></span>',
            '<strong>' + formatDemoMoney((Number(item.price) || 0) * (Number(item.quantity) || 0)) + '</strong></div>'
        ].join("")).join("");

        root.innerHTML = [
            '<div class="md-demo-commerce__intro"><span class="md-demo-commerce__eyebrow">DEMO CHECKOUT</span>',
            '<h1>تسویه‌حساب نمایشی</h1><p>یک پیش‌نمایش شفاف از خلاصه سفارش؛ بدون دریافت اطلاعات شخصی یا بانکی.</p></div>',
            '<div class="md-demo-commerce__layout"><section class="md-demo-order-card md-demo-checkout-summary"><h2>خلاصه سفارش</h2>',
            rows, '<div class="md-demo-demo-warning"><strong>پرداخت واقعی فعال نیست</strong><span>این وب‌سایت یک نمونه‌کار نمایشی است. هیچ سفارش، اطلاعات بانکی یا پرداختی ارسال نمی‌شود.</span></div>',
            '<div class="md-demo-order-card__total"><span>جمع نمایشی</span><strong>' + formatDemoMoney(demoCartTotal(items)) + '</strong></div>',
            '<button type="button" class="md-demo-button md-demo-button--primary" data-demo-cart-action="demo-complete">پایان پیش‌نمایش سفارش</button>',
            '<a class="md-demo-button md-demo-button--secondary" href="/cart/">بازگشت به سبد خرید</a></section>',
            '<aside class="md-demo-order-card md-demo-checkout-side"><span>ماندالورین</span><h2>خریدی ساده، تجربه‌ای دلنشین</h2>',
            '<p>این مرحله صرفاً برای نمایش طراحی تجربه خرید پیاده‌سازی شده و به درگاه پرداخت یا سامانه سفارش متصل نیست.</p>',
            '<a class="md-demo-text-link" href="/shop/">بازگشت به فروشگاه</a></aside></div>'
        ].join("");
    };

    document.addEventListener("click", (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;

        const cartAction = target.closest("[data-demo-cart-action]");
        if (cartAction) {
            const action = cartAction.dataset.demoCartAction;
            if (action === "demo-complete") {
                showDemoToast("این یک پیش‌نمایش است؛ سفارشی ثبت و پرداختی انجام نشد.");
                return;
            }

            const itemId = cartAction.dataset.demoCartId;
            const items = readDemoCart();
            const item = items.find((entry) => entry.id === itemId);
            if (!item) return;
            if (action === "remove") {
                writeDemoCart(items.filter((entry) => entry.id !== itemId));
            } else if (action === "increase") {
                item.quantity = Math.min(99, Number(item.quantity || 1) + 1);
                writeDemoCart(items);
            } else if (action === "decrease") {
                item.quantity = Math.max(1, Number(item.quantity || 1) - 1);
                writeDemoCart(items);
            }
            syncDemoCart();
            return;
        }

        const addLink = target.closest("a.add_to_cart_button, a[href*='add-to-cart=']");
        if (addLink) {
            const product = getDemoProduct(addLink);
            if (!product) return;
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            addDemoProduct(addLink, addLink.dataset.quantity || 1);
        }
    }, true);

    document.addEventListener("submit", (event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement) || !form.matches("form.cart")) return;
        const button = form.querySelector('button[name="add-to-cart"]');
        if (!button) return;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        const quantity = form.querySelector('input[name="quantity"]');
        addDemoProduct(button, quantity ? quantity.value : 1);
    }, true);

    window.addEventListener("storage", (event) => {
        if (event.key === demoCartKey) syncDemoCart();
    });

    syncDemoCart();

})();