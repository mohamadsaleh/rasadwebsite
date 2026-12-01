/* ==========================================================================
   Rasad Pouyan Sharif — Site interactions
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Theme ---------- */
  const themeRoot = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const themeButtons = document.querySelectorAll(".theme-toggle");
  const isLightTheme = () => themeRoot.getAttribute("data-theme") === "light";

  const syncThemeUI = () => {
    const light = isLightTheme();
    if (themeMeta) {
      themeMeta.setAttribute("content", light ? "#f3f7fb" : "#060a12");
    }
    themeButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(light));
      button.setAttribute(
        "aria-label",
        light ? "تغییر به پوسته تاریک" : "تغییر به پوسته روشن"
      );
      button.setAttribute(
        "title",
        light ? "تغییر به پوسته تاریک" : "تغییر به پوسته روشن"
      );
    });
  };

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme = isLightTheme() ? "dark" : "light";
      themeRoot.setAttribute("data-theme", nextTheme);
      try {
        localStorage.setItem("rps-theme", nextTheme);
      } catch (error) {
        /* Storage may be unavailable in private mode. */
      }
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has("theme")) {
          url.searchParams.delete("theme");
          window.history.replaceState({}, "", url);
        }
      } catch (error) {
        /* URL API unavailable; preference still applies for this page. */
      }
      syncThemeUI();
    });
  });

  syncThemeUI();

  /* ---------- Header ---------- */
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".header-nav");

  const onScroll = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (menuToggle && nav) {
    const setMenu = (open) => {
      menuToggle.classList.toggle("is-open", open);
      nav.classList.toggle("is-open", open);
      menuToggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("menu-open", open);
    };

    menuToggle.addEventListener("click", () => {
      setMenu(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
        setMenu(false);
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ---------- Reading progress (article pages) ---------- */
  const progress = document.querySelector(".reading-progress");
  if (progress) {
    const updateProgress = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  /* ---------- Contact form ---------- */
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    // Set this to your API endpoint to receive submissions.
    // Example: "https://api.example.com/contact"
    const FORM_ENDPOINT = "";
    const successPanel = document.querySelector("[data-form-success]");
    const mailtoLink = document.querySelector("[data-mailto-link]");
    const submitBtn = form.querySelector("[type='submit']");
    const submitLabel = submitBtn ? submitBtn.innerHTML : "";
    const resetBtn = document.querySelector("[data-form-reset]");

    const digitsToEnglish = (value) =>
      String(value)
        .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));

    const setError = (field, message) => {
      if (!field) return;
      field.classList.add("has-error");
      const box = field.querySelector(".error-msg");
      if (box) box.textContent = message;
      const input = field.querySelector("input, select, textarea");
      if (input) input.setAttribute("aria-invalid", "true");
    };

    const clearError = (field) => {
      if (!field) return;
      field.classList.remove("has-error");
      const input = field.querySelector("input, select, textarea");
      if (input) input.removeAttribute("aria-invalid");
    };

    const validate = () => {
      let valid = true;
      let firstInvalid = null;

      const getField = (name) => form.querySelector(`[name="${name}"]`)?.closest(".field");

      const fullname = form.elements.fullname;
      const phone = form.elements.phone;
      const email = form.elements.email;
      const topic = form.elements.topic;
      const message = form.elements.message;

      const requiredChecks = [
        [fullname, "نام و نام خانوادگی را وارد کنید."],
        [phone, "شماره تماس را وارد کنید."],
        [topic, "حوزه مورد نظر را انتخاب کنید."],
        [message, "توضیحات پروژه یا نیاز خود را بنویسید."],
      ];

      requiredChecks.forEach(([input, msg]) => {
        const field = input ? getField(input.name) : null;
        if (!input || !String(input.value).trim()) {
          valid = false;
          setError(field, msg);
          firstInvalid = firstInvalid || input;
        } else {
          clearError(field);
        }
      });

      if (phone && phone.value.trim()) {
        const normalized = digitsToEnglish(phone.value).replace(/[\s\-()+]/g, "");
        if (!/^\d{8,15}$/.test(normalized)) {
          valid = false;
          setError(getField("phone"), "شماره تماس معتبر وارد کنید (مثال: ۰۹۱۲۱۲۳۴۵۶۷).");
          firstInvalid = firstInvalid || phone;
        }
      }

      if (email && email.value.trim()) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
          valid = false;
          setError(getField("email"), "ایمیل وارد شده معتبر نیست.");
          firstInvalid = firstInvalid || email;
        }
      }

      if (message && message.value.trim() && message.value.trim().length < 10) {
        valid = false;
        setError(getField("message"), "لطفاً حداقل ۱۰ کاراکتر توضیح بنویسید.");
        firstInvalid = firstInvalid || message;
      }

      if (!valid && firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
        firstInvalid.closest(".field")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return valid;
    };

    form.querySelectorAll("input, select, textarea").forEach((input) => {
      input.addEventListener("input", () => {
        const field = input.closest(".field");
        if (field && field.classList.contains("has-error")) clearError(field);
      });
      input.addEventListener("change", () => {
        const field = input.closest(".field");
        if (field && field.classList.contains("has-error")) clearError(field);
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!validate()) return;

      if (mailtoLink) {
        const values = Object.fromEntries(new FormData(form).entries());
        const topicLabels = {
          vision: "پردازش تصویر",
          automation: "اتوماسیون",
          control: "سیستم‌های کنترلی",
          catalog: "دریافت کاتالوگ محصولات",
          other: "سایر",
        };
        const body = [
          `نام و نام خانوادگی: ${values.fullname || "-"}`,
          `شرکت / سازمان: ${values.company || "-"}`,
          `شماره تماس: ${values.phone || "-"}`,
          `ایمیل: ${values.email || "-"}`,
          `حوزه مورد نظر: ${topicLabels[values.topic] || "-"}`,
          "",
          "توضیحات پروژه / نیاز:",
          values.message || "-",
        ].join("\n");
        mailtoLink.href =
          "mailto:info@rasadpouyan.ir?subject=" +
          encodeURIComponent(`درخواست مشاوره — ${values.fullname || "وب‌سایت"}`) +
          "&body=" +
          encodeURIComponent(body);
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = "در حال ارسال…";
      submitBtn.style.opacity = "0.75";

      try {
        if (FORM_ENDPOINT) {
          const response = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
          });
          if (!response.ok) throw new Error("Submission failed");
        } else {
          // Demo mode: no endpoint configured yet.
          await new Promise((resolve) => setTimeout(resolve, 900));
        }

        form.hidden = true;
        form.style.display = "none";
        if (successPanel) {
          successPanel.classList.add("is-visible");
          successPanel.setAttribute("tabindex", "-1");
          successPanel.focus();
          successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitLabel;
        submitBtn.style.opacity = "";
        window.alert(
          "ارسال درخواست با خطا مواجه شد. لطفاً دقایقی دیگر دوباره تلاش کنید یا از راه‌های ارتباطی دیگر با ما در تماس باشید."
        );
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        form.hidden = false;
        form.style.display = "";
        form.querySelectorAll(".has-error").forEach(clearError);
        if (successPanel) successPanel.classList.remove("is-visible");
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitLabel;
        submitBtn.style.opacity = "";
        form.querySelector("input, select, textarea")?.focus();
      });
    }

    /* Preselect a topic from ?topic= links */
    const topicSelect = form.elements.topic;
    if (topicSelect) {
      const topicMap = {
        vision: "vision",
        automation: "automation",
        control: "control",
        products: "catalog",
        catalog: "catalog",
        products_demo: "catalog",
        other: "other",
      };
      const param = new URLSearchParams(window.location.search).get("topic");
      const value = param ? topicMap[param.toLowerCase()] : null;
      if (value && [...topicSelect.options].some((opt) => opt.value === value)) {
        topicSelect.value = value;
      }
    }
  }
})();
