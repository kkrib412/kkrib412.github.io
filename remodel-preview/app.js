/* ==========================================================================
   General Remodeling Contractor Showcase — Interactive Logic
   Features:
   1. URL query-param auto-rebranding (?name=&city=&phone=&rating=&clean=1)
   2. Collapsible Prospect Personalizer bar (hidden in clean=1 mode)
   3. 60-Second Instant Ballpark Quote Calculator + Pre-Qualified Lead Summary
   4. Portfolio Lightbox & One-Click Calculator Presets
   ========================================================================== */

(function () {
  "use strict";

  const DEFAULTS = {
    name: "Alder & Stone Remodeling",
    city: "Portland, OR",
    phone: "(503) 555-0194",
    rating: "4.9",
  };

  const PORTFOLIO_ITEMS = [
    {
      project: "kitchen",
      tier: "luxury",
      size: 210,
      meta: "Kitchen Remodel · 210 sq ft · 6 Weeks",
      title: "Rift-Cut White Oak Chef’s Kitchen",
      desc: "Full structural gut renovation featuring custom inset white oak cabinetry, honed Calacatta waterfall island, plaster range hood, zellige tile backsplash, and wide-plank white oak floors.",
      img: "./images/kitchen-remodel.jpg",
      alt: "Luxury white oak kitchen remodel with Calacatta waterfall island and sunlit black-framed windows",
    },
    {
      project: "bathroom",
      tier: "signature",
      size: 115,
      meta: "Primary Bath · 115 sq ft · 4.5 Weeks",
      title: "Limestone & Walnut Spa Suite",
      desc: "Curbless frameless glass walk-in shower with linear drain, large-format honed limestone slabs, radiant heated stone floor, sculptural soaking tub, and floating walnut double vanity.",
      img: "./images/primary-bath.jpg",
      alt: "Spa primary bathroom remodel with curbless limestone shower, soaking tub, and floating walnut vanity",
    },
    {
      project: "deck",
      tier: "signature",
      size: 420,
      meta: "Custom Deck & Pergola · 420 sq ft · 3 Weeks",
      title: "Multi-Level Composite Deck & Cedar Pergola",
      desc: "Two-tier warm-teak composite decking with dark walnut mitered picture-frame borders, matte-black steel posts with cable railing, recessed low-voltage step lights, and custom Western red cedar pergola.",
      img: "./images/custom-deck.jpg",
      alt: "Custom multi-level composite deck with picture-frame inlays, cable railings, and cedar pergola at golden hour",
    },
  ];

  const TIERS = {
    essential: { label: "Essential", mult: 1.0 },
    signature: { label: "Signature", mult: 1.38 },
    luxury: { label: "Bespoke", mult: 1.85 },
  };

  const PROJECTS = {
    kitchen: {
      label: "Kitchen Remodel",
      min: 80,
      max: 420,
      step: 10,
      defaultSize: 180,
      baseCost: 14500,
      perSqFt: 112,
      spreadLow: 0.9,
      spreadHigh: 1.12,
      sizeHint: "Measured kitchen floor area",
      scaleLabels: [
        { max: 130, label: "Compact Galley Kitchen" },
        { max: 240, label: "Mid-Size Family Kitchen" },
        { max: 420, label: "Expansive Chef’s Kitchen" },
      ],
      tierDescriptions: {
        essential: "Durable shaker cabinetry, quartz counters, ceramic backsplash & reliable stainless fixtures.",
        signature: "Semi-custom wood cabinetry, veined quartz or quartzite, zellige tile & brushed brass fixtures.",
        luxury: "Custom rift-cut inset cabinetry, natural stone waterfall slabs, plaster hood & pro appliances.",
      },
      duration: function (size, tierKey, addonCount) {
        let low = 4;
        let high = 6;
        if (size > 220) { low += 1; high += 1; }
        if (tierKey === "luxury") { low += 1; high += 2; }
        if (addonCount >= 2) { high += 1; }
        return low + "–" + high + " weeks";
      },
      addons: [
        { id: "k_wall", label: "Load-bearing wall removal / open concept", low: 6500, high: 11500 },
        { id: "k_island", label: "Custom island with waterfall stone edge", low: 4800, high: 7800 },
        { id: "k_elec", label: "Electrical panel & recessed lighting plan", low: 3200, high: 5400 },
        { id: "k_floor", label: "Wide-plank white oak hardwood flooring", low: 4200, high: 6900 },
      ],
    },
    bathroom: {
      label: "Bathroom Remodel",
      min: 35,
      max: 220,
      step: 5,
      defaultSize: 90,
      baseCost: 9200,
      perSqFt: 148,
      spreadLow: 0.9,
      spreadHigh: 1.13,
      sizeHint: "Measured bathroom footprint",
      scaleLabels: [
        { max: 60, label: "Guest / Hall Bath" },
        { max: 120, label: "Standard Primary Bath" },
        { max: 220, label: "Spa Primary Suite" },
      ],
      tierDescriptions: {
        essential: "Porcelain tile tub/shower surround, stock vanity with quartz top & chrome plumbing trim.",
        signature: "Large-format stone tile, frameless glass shower, custom walnut vanity & brass fixtures.",
        luxury: "Slab limestone walls, wet-room waterproofing, bespoke millwork & thermostatic rain system.",
      },
      duration: function (size, tierKey, addonCount) {
        let low = 3;
        let high = 4;
        if (size > 110) { low += 1; high += 1; }
        if (tierKey === "luxury" || addonCount >= 2) { high += 1; }
        return low + "–" + high + " weeks";
      },
      addons: [
        { id: "b_curbless", label: "Curbless walk-in shower & frameless glass", low: 4600, high: 7400 },
        { id: "b_tub", label: "Freestanding soaking tub & floor filler", low: 3400, high: 5600 },
        { id: "b_heat", label: "Radiant heated stone flooring", low: 2200, high: 3800 },
        { id: "b_plumb", label: "Plumbing layout relocation", low: 3800, high: 6200 },
      ],
    },
    deck: {
      label: "Custom Deck",
      min: 150,
      max: 900,
      step: 10,
      defaultSize: 340,
      baseCost: 5800,
      perSqFt: 48,
      spreadLow: 0.9,
      spreadHigh: 1.14,
      sizeHint: "Total deck surface area",
      scaleLabels: [
        { max: 260, label: "Intimate Patio Deck" },
        { max: 520, label: "Entertaining Lounge Deck" },
        { max: 900, label: "Multi-Zone Outdoor Living" },
      ],
      tierDescriptions: {
        essential: "Pressure-treated framing, standard composite boards & clean aluminum picket railing.",
        signature: "Capped composite with picture-frame borders, hidden fasteners & matte-black cable rail.",
        luxury: "Multi-level structural framing, exotic hardwood or top-tier composite & custom fascia.",
      },
      duration: function (size, tierKey, addonCount) {
        let low = 2;
        let high = 3;
        if (size > 480) { low += 1; high += 1; }
        if (addonCount >= 2 || tierKey === "luxury") { high += 1; }
        return low + "–" + high + " weeks";
      },
      addons: [
        { id: "d_pergola", label: "Western red cedar pergola structure", low: 8500, high: 14000 },
        { id: "d_lights", label: "Low-voltage riser, rail & pergola lighting", low: 2400, high: 4200 },
        { id: "d_cable", label: "Steel posts, cable railing & border inlay", low: 3600, high: 5800 },
        { id: "d_fire", label: "Built-in outdoor grill station or fire feature", low: 7500, high: 13200 },
      ],
    },
    interior: {
      label: "Interior Refresh",
      min: 300,
      max: 2400,
      step: 50,
      defaultSize: 950,
      baseCost: 6400,
      perSqFt: 19,
      spreadLow: 0.88,
      spreadHigh: 1.14,
      sizeHint: "Total living area being refreshed",
      scaleLabels: [
        { max: 700, label: "Single Zone / Living & Dining" },
        { max: 1450, label: "Main Floor Transformation" },
        { max: 2400, label: "Whole-Home Interior Refresh" },
      ],
      tierDescriptions: {
        essential: "Premium two-coat interior paint, LVP flooring, refreshed baseboards & updated hardware.",
        signature: "Engineered oak floors, architectural trim & solid-core doors, designer lighting package.",
        luxury: "Site-finished white oak, custom built-in millwork, skim-coat plaster walls & smart lighting.",
      },
      duration: function (size, tierKey, addonCount) {
        let low = 2;
        let high = 4;
        if (size > 1200) { low += 1; high += 2; }
        if (tierKey === "luxury" || addonCount >= 2) { high += 1; }
        return low + "–" + high + " weeks";
      },
      addons: [
        { id: "i_floor", label: "Wide-plank hardwood / luxury vinyl flooring", low: 4800, high: 8600 },
        { id: "i_trim", label: "Custom casing, crown & solid-core doors", low: 3400, high: 6100 },
        { id: "i_lights", label: "Recessed LED lighting & smart dimmers", low: 2400, high: 4400 },
        { id: "i_builtin", label: "Custom mudroom or living room built-ins", low: 5200, high: 9200 },
      ],
    },
  };

  // Application State
  const state = {
    brand: { ...DEFAULTS },
    cleanMode: false,
    project: "kitchen",
    size: PROJECTS.kitchen.defaultSize,
    tier: "signature",
    selectedAddons: {
      kitchen: new Set(),
      bathroom: new Set(),
      deck: new Set(),
      interior: new Set(),
    },
    timeline: "Next 1–3 Months",
    intent: "High-Intent Active",
    lastEstimate: { low: 0, high: 0, duration: "5–7 weeks" },
    lastLead: null,
    activeLightboxIndex: 0,
  };

  // DOM References
  const dom = {
    personalizerShell: document.getElementById("personalizer-shell"),
    personalizerToggle: document.getElementById("personalizer-toggle"),
    personalizerDrawer: document.getElementById("personalizer-drawer"),
    pzName: document.getElementById("pz-name"),
    pzCity: document.getElementById("pz-city"),
    pzPhone: document.getElementById("pz-phone"),
    pzRating: document.getElementById("pz-rating"),
    pzUrlPreview: document.getElementById("pz-url-preview"),
    quickCopyCleanBtn: document.getElementById("quick-copy-clean-btn"),
    previewCleanBtn: document.getElementById("preview-clean-btn"),
    pzCopyCleanBtn: document.getElementById("pz-copy-clean-btn"),
    pzResetBtn: document.getElementById("pz-reset-btn"),

    mobileMenuBtn: document.getElementById("mobile-menu-btn"),
    mobileDrawer: document.getElementById("mobile-drawer"),

    typeButtons: document.querySelectorAll("[data-project-type]"),
    tierButtons: document.querySelectorAll("[data-tier]"),
    timelineButtons: document.querySelectorAll("[data-timeline]"),

    sizeSlider: document.getElementById("size-slider"),
    sizeValueDisplay: document.getElementById("size-value-display"),
    sizeScaleLabel: document.getElementById("size-scale-label"),
    sizeStepHint: document.getElementById("size-step-hint"),
    sizeMinLabel: document.getElementById("size-min-label"),
    sizeMidLabel: document.getElementById("size-mid-label"),
    sizeMaxLabel: document.getElementById("size-max-label"),

    addonsContainer: document.getElementById("addons-container"),

    estimateRangeDisplay: document.getElementById("estimate-range-display"),
    summaryProject: document.getElementById("summary-project"),
    summarySizeTier: document.getElementById("summary-size-tier"),
    summaryDuration: document.getElementById("summary-duration"),
    summaryTimeline: document.getElementById("summary-timeline"),
    summaryAddonsWrap: document.getElementById("summary-addons-wrap"),
    summaryAddonsCount: document.getElementById("summary-addons-count"),
    summaryAddonsChips: document.getElementById("summary-addons-chips"),

    leadCaptureCard: document.getElementById("lead-capture-card"),
    leadSummaryCard: document.getElementById("lead-summary-card"),
    leadForm: document.getElementById("lead-form"),
    leadFormError: document.getElementById("lead-form-error"),
    leadName: document.getElementById("lead-name"),
    leadPhone: document.getElementById("lead-phone"),
    leadEmail: document.getElementById("lead-email"),
    leadZip: document.getElementById("lead-zip"),
    leadNotes: document.getElementById("lead-notes"),

    dossierIntentBadge: document.getElementById("dossier-intent-badge"),
    dossierHomeowner: document.getElementById("dossier-homeowner"),
    dossierContact: document.getElementById("dossier-contact"),
    dossierLocation: document.getElementById("dossier-location"),
    dossierScope: document.getElementById("dossier-scope"),
    dossierUpgrades: document.getElementById("dossier-upgrades"),
    dossierTimeline: document.getElementById("dossier-timeline"),
    dossierBudget: document.getElementById("dossier-budget"),
    dossierNotesRow: document.getElementById("dossier-notes-row"),
    dossierNotes: document.getElementById("dossier-notes"),
    copyDossierBtn: document.getElementById("copy-dossier-btn"),
    editEstimateBtn: document.getElementById("edit-estimate-btn"),
    sendToContractorOsBtn: document.getElementById("send-to-contractoros-btn"),

    lightbox: document.getElementById("portfolio-lightbox"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxMeta: document.getElementById("lightbox-meta"),
    lightboxTitle: document.getElementById("lightbox-title"),
    lightboxDesc: document.getElementById("lightbox-desc"),
    lightboxEstimateBtn: document.getElementById("lightbox-estimate-btn"),

    toast: document.getElementById("toast"),
  };

  /* --------------------------------------------------------------------------
     Utility Helpers
     -------------------------------------------------------------------------- */

  let toastTimer = null;
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      dom.toast.classList.remove("is-visible");
    }, 2600);
  }

  function formatCurrency(amount) {
    const rounded = Math.round(amount / 100) * 100;
    return "$" + rounded.toLocaleString("en-US");
  }

  function computeInitials(businessName) {
    const stopWords = new Set(["and", "of", "the", "llc", "inc", "co", "company", "remodeling", "construction", "contracting", "builders", "design", "build", "home", "homes"]);
    const cleaned = (businessName || "").replace(/[^a-zA-Z0-9\s]/g, " ").trim();
    if (!cleaned) return "AS";
    const words = cleaned.split(/\s+/).filter(Boolean);
    const meaningful = words.filter(function (w) { return !stopWords.has(w.toLowerCase()); });
    const pick = meaningful.length >= 2 ? meaningful : words;
    if (pick.length >= 2) {
      return (pick[0][0] + pick[1][0]).toUpperCase();
    }
    return pick[0].slice(0, 2).toUpperCase();
  }

  function getCityShort(city) {
    const trimmed = (city || "").trim();
    if (!trimmed) return "Your Area";
    return trimmed.split(",")[0].trim();
  }

  function sanitizeTel(phone) {
    const cleaned = (phone || "").replace(/[^\d+]/g, "");
    return cleaned || "5035550194";
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(successMsg); },
        function () { fallbackCopy(text, successMsg); }
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch (err) {
      showToast("Copy unavailable — select URL manually");
    }
    document.body.removeChild(area);
  }

  /* --------------------------------------------------------------------------
     1. Auto-Rebranding & Prospect Personalizer
     -------------------------------------------------------------------------- */

  function readBrandFromURL() {
    const params = new URLSearchParams(window.location.search);
    const cleanParam = params.get("clean");
    state.cleanMode = cleanParam === "1" || cleanParam === "true";

    const name = (params.get("name") || "").trim();
    const city = (params.get("city") || "").trim();
    const phone = (params.get("phone") || "").trim();
    const rating = (params.get("rating") || "").trim();

    state.brand.name = name || DEFAULTS.name;
    state.brand.city = city || DEFAULTS.city;
    state.brand.phone = phone || DEFAULTS.phone;
    state.brand.rating = rating || DEFAULTS.rating;

    if (state.cleanMode) {
      document.documentElement.classList.add("is-clean-mode");
      document.body.classList.add("is-clean-mode");
    }
  }

  function buildShareURL(includeClean) {
    const base = window.location.origin + window.location.pathname;
    const params = new URLSearchParams();
    params.set("name", state.brand.name);
    params.set("city", state.brand.city);
    params.set("phone", state.brand.phone);
    params.set("rating", state.brand.rating);
    if (includeClean) {
      params.set("clean", "1");
    }
    return base + "?" + params.toString();
  }

  function applyBrandToDOM(syncHistory) {
    const { name, city, phone, rating } = state.brand;
    const cityShort = getCityShort(city);
    const initials = computeInitials(name);
    const telHref = "tel:" + sanitizeTel(phone);

    document.title = name + " | Custom Home Remodeling in " + city;

    document.querySelectorAll('[data-brand="name"]').forEach(function (el) {
      el.textContent = name;
    });
    document.querySelectorAll('[data-brand="city"]').forEach(function (el) {
      el.textContent = city;
    });
    document.querySelectorAll('[data-brand="city-short"]').forEach(function (el) {
      el.textContent = cityShort;
    });
    document.querySelectorAll('[data-brand="phone"]').forEach(function (el) {
      el.textContent = phone;
    });
    document.querySelectorAll('[data-brand="rating"]').forEach(function (el) {
      el.textContent = rating;
    });
    document.querySelectorAll('[data-brand="initials"]').forEach(function (el) {
      el.textContent = initials;
    });
    document.querySelectorAll('[data-brand-tel="phone"]').forEach(function (el) {
      el.setAttribute("href", telHref);
    });

    if (dom.pzUrlPreview) {
      dom.pzUrlPreview.textContent = buildShareURL(true);
    }

    if (syncHistory && !state.cleanMode && window.history && window.history.replaceState) {
      const editUrl = buildShareURL(false);
      window.history.replaceState(null, "", editUrl);
    }
  }

  function initPersonalizer() {
    if (state.cleanMode) return;

    dom.pzName.value = state.brand.name;
    dom.pzCity.value = state.brand.city;
    dom.pzPhone.value = state.brand.phone;
    dom.pzRating.value = state.brand.rating;

    dom.personalizerToggle.addEventListener("click", function () {
      const expanded = dom.personalizerToggle.getAttribute("aria-expanded") === "true";
      dom.personalizerToggle.setAttribute("aria-expanded", String(!expanded));
      dom.personalizerDrawer.hidden = expanded;
    });

    function onInputUpdate() {
      state.brand.name = dom.pzName.value.trim() || DEFAULTS.name;
      state.brand.city = dom.pzCity.value.trim() || DEFAULTS.city;
      state.brand.phone = dom.pzPhone.value.trim() || DEFAULTS.phone;
      state.brand.rating = dom.pzRating.value.trim() || DEFAULTS.rating;
      applyBrandToDOM(true);
    }

    [dom.pzName, dom.pzCity, dom.pzPhone, dom.pzRating].forEach(function (input) {
      input.addEventListener("input", onInputUpdate);
    });

    function handleCopyClean() {
      const cleanUrl = buildShareURL(true);
      copyToClipboard(cleanUrl, "Clean prospect link copied!");
    }

    dom.quickCopyCleanBtn.addEventListener("click", handleCopyClean);
    dom.pzCopyCleanBtn.addEventListener("click", handleCopyClean);

    dom.previewCleanBtn.addEventListener("click", function () {
      window.open(buildShareURL(true), "_blank", "noopener");
    });

    dom.pzResetBtn.addEventListener("click", function () {
      state.brand = { ...DEFAULTS };
      dom.pzName.value = DEFAULTS.name;
      dom.pzCity.value = DEFAULTS.city;
      dom.pzPhone.value = DEFAULTS.phone;
      dom.pzRating.value = DEFAULTS.rating;
      applyBrandToDOM(false);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname);
      }
      showToast("Reset to default contractor brand");
    });
  }

  /* --------------------------------------------------------------------------
     2. 60-Second Instant Ballpark Quote Calculator
     -------------------------------------------------------------------------- */

  function updateSliderVisual() {
    const min = Number(dom.sizeSlider.min);
    const max = Number(dom.sizeSlider.max);
    const val = Number(dom.sizeSlider.value);
    const pct = ((val - min) / (max - min)) * 100;
    dom.sizeSlider.style.background =
      "linear-gradient(to right, var(--accent-primary) 0%, var(--accent-primary) " +
      pct +
      "%, var(--bg-stone) " +
      pct +
      "%, var(--bg-stone) 100%)";
  }

  function getScaleLabel(projectCfg, size) {
    for (let i = 0; i < projectCfg.scaleLabels.length; i++) {
      if (size <= projectCfg.scaleLabels[i].max) {
        return projectCfg.scaleLabels[i].label;
      }
    }
    return projectCfg.scaleLabels[projectCfg.scaleLabels.length - 1].label;
  }

  function renderAddons() {
    const cfg = PROJECTS[state.project];
    const selectedSet = state.selectedAddons[state.project];
    dom.addonsContainer.innerHTML = "";

    cfg.addons.forEach(function (addon) {
      const checked = selectedSet.has(addon.id);
      const labelEl = document.createElement("label");
      labelEl.className = "addon-item" + (checked ? " is-checked" : "");
      labelEl.setAttribute("for", "addon-" + addon.id);

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "addon-" + addon.id;
      checkbox.checked = checked;

      const textWrap = document.createElement("span");
      const titleSpan = document.createElement("span");
      titleSpan.className = "addon-item__label";
      titleSpan.textContent = addon.label;

      const priceSpan = document.createElement("span");
      priceSpan.className = "addon-item__price";
      priceSpan.textContent = "+" + formatCurrency(addon.low) + " – " + formatCurrency(addon.high);

      textWrap.appendChild(titleSpan);
      textWrap.appendChild(document.createElement("br"));
      textWrap.appendChild(priceSpan);

      labelEl.appendChild(checkbox);
      labelEl.appendChild(textWrap);

      checkbox.addEventListener("change", function () {
        if (checkbox.checked) {
          selectedSet.add(addon.id);
          labelEl.classList.add("is-checked");
        } else {
          selectedSet.delete(addon.id);
          labelEl.classList.remove("is-checked");
        }
        recalculateEstimate();
      });

      dom.addonsContainer.appendChild(labelEl);
    });
  }

  function configureProjectControls(preserveSize) {
    const cfg = PROJECTS[state.project];
    if (!preserveSize) {
      state.size = cfg.defaultSize;
    } else {
      state.size = Math.min(cfg.max, Math.max(cfg.min, state.size));
    }

    dom.sizeSlider.min = String(cfg.min);
    dom.sizeSlider.max = String(cfg.max);
    dom.sizeSlider.step = String(cfg.step);
    dom.sizeSlider.value = String(state.size);

    const mid = Math.round((cfg.min + cfg.max) / 2 / cfg.step) * cfg.step;
    dom.sizeMinLabel.textContent = cfg.min.toLocaleString("en-US") + " sq ft";
    dom.sizeMidLabel.textContent = mid.toLocaleString("en-US") + " sq ft";
    dom.sizeMaxLabel.textContent = cfg.max.toLocaleString("en-US") + " sq ft";
    dom.sizeStepHint.textContent = cfg.sizeHint;

    Object.keys(cfg.tierDescriptions).forEach(function (tierKey) {
      const el = document.querySelector('[data-tier-desc="' + tierKey + '"]');
      if (el) el.textContent = cfg.tierDescriptions[tierKey];
    });

    dom.typeButtons.forEach(function (btn) {
      const isActive = btn.dataset.projectType === state.project;
      btn.classList.toggle("is-selected", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    });

    dom.tierButtons.forEach(function (btn) {
      const isActive = btn.dataset.tier === state.tier;
      btn.classList.toggle("is-selected", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    });

    renderAddons();
    recalculateEstimate();
  }

  function getSelectedAddonObjects() {
    const cfg = PROJECTS[state.project];
    const selectedSet = state.selectedAddons[state.project];
    return cfg.addons.filter(function (a) { return selectedSet.has(a.id); });
  }

  function recalculateEstimate() {
    const cfg = PROJECTS[state.project];
    const tierCfg = TIERS[state.tier];
    const chosenAddons = getSelectedAddonObjects();

    const coreEstimate = (cfg.baseCost + state.size * cfg.perSqFt) * tierCfg.mult;
    let low = coreEstimate * cfg.spreadLow;
    let high = coreEstimate * cfg.spreadHigh;

    chosenAddons.forEach(function (addon) {
      low += addon.low;
      high += addon.high;
    });

    const duration = cfg.duration(state.size, state.tier, chosenAddons.length);
    state.lastEstimate = { low: low, high: high, duration: duration };

    dom.sizeValueDisplay.textContent = state.size.toLocaleString("en-US");
    dom.sizeScaleLabel.textContent = getScaleLabel(cfg, state.size);
    updateSliderVisual();

    dom.estimateRangeDisplay.textContent = formatCurrency(low) + " – " + formatCurrency(high);
    dom.summaryProject.textContent = cfg.label;
    dom.summarySizeTier.textContent = state.size.toLocaleString("en-US") + " sq ft · " + tierCfg.label;
    dom.summaryDuration.textContent = duration;
    dom.summaryTimeline.textContent = state.timeline;

    if (chosenAddons.length > 0) {
      dom.summaryAddonsWrap.hidden = false;
      dom.summaryAddonsCount.textContent = chosenAddons.length + " selected";
      dom.summaryAddonsChips.innerHTML = "";
      chosenAddons.forEach(function (addon) {
        const chip = document.createElement("span");
        chip.className = "scope-chip";
        chip.textContent = addon.label;
        dom.summaryAddonsChips.appendChild(chip);
      });
    } else {
      dom.summaryAddonsWrap.hidden = true;
      dom.summaryAddonsChips.innerHTML = "";
    }

    if (state.lastLead && !dom.leadSummaryCard.hidden) {
      renderLeadDossier();
    }
  }

  function initCalculator() {
    dom.typeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextType = btn.dataset.projectType;
        if (nextType && PROJECTS[nextType]) {
          state.project = nextType;
          configureProjectControls(false);
        }
      });
    });

    dom.sizeSlider.addEventListener("input", function () {
      state.size = Number(dom.sizeSlider.value);
      recalculateEstimate();
    });

    dom.tierButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const nextTier = btn.dataset.tier;
        if (nextTier && TIERS[nextTier]) {
          state.tier = nextTier;
          dom.tierButtons.forEach(function (b) {
            const active = b.dataset.tier === state.tier;
            b.classList.toggle("is-selected", active);
            b.setAttribute("aria-checked", String(active));
          });
          recalculateEstimate();
        }
      });
    });

    dom.timelineButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.timeline = btn.dataset.timeline;
        state.intent = btn.dataset.intent;
        dom.timelineButtons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle("is-selected", active);
          b.setAttribute("aria-checked", String(active));
        });
        recalculateEstimate();
      });
    });

    configureProjectControls(false);
  }

  /* --------------------------------------------------------------------------
     3. Pre-Qualified Lead Submission & Summary Dossier
     -------------------------------------------------------------------------- */

  function renderLeadDossier() {
    if (!state.lastLead) return;
    const cfg = PROJECTS[state.project];
    const tierCfg = TIERS[state.tier];
    const chosenAddons = getSelectedAddonObjects();
    const rangeText = formatCurrency(state.lastEstimate.low) + " – " + formatCurrency(state.lastEstimate.high);

    dom.dossierIntentBadge.textContent = "Pre-Qualified · " + state.intent;
    dom.dossierHomeowner.textContent = state.lastLead.name;
    dom.dossierContact.textContent = state.lastLead.email
      ? state.lastLead.phone + " · " + state.lastLead.email
      : state.lastLead.phone;
    dom.dossierLocation.textContent = state.lastLead.zip + " (" + getCityShort(state.brand.city) + ")";
    dom.dossierScope.textContent =
      cfg.label + " · " + state.size.toLocaleString("en-US") + " sq ft · " + tierCfg.label;
    dom.dossierUpgrades.textContent =
      chosenAddons.length > 0
        ? chosenAddons.map(function (a) { return a.label; }).join(", ")
        : "Standard finish scope";
    dom.dossierTimeline.textContent = state.timeline + " (" + state.lastEstimate.duration + " build)";
    dom.dossierBudget.textContent = rangeText;

    if (state.lastLead.notes) {
      dom.dossierNotesRow.hidden = false;
      dom.dossierNotes.textContent = state.lastLead.notes;
    } else {
      dom.dossierNotesRow.hidden = true;
    }
  }

  function buildPlainTextDossier() {
    const cfg = PROJECTS[state.project];
    const tierCfg = TIERS[state.tier];
    const chosenAddons = getSelectedAddonObjects();
    const rangeText = formatCurrency(state.lastEstimate.low) + " – " + formatCurrency(state.lastEstimate.high);
    const lines = [
      "PRE-QUALIFIED REMODELING LEAD — " + state.brand.name,
      "Qualification: " + state.intent,
      "Homeowner: " + state.lastLead.name,
      "Phone: " + state.lastLead.phone + (state.lastLead.email ? " | Email: " + state.lastLead.email : ""),
      "Location: " + state.lastLead.zip + " (" + state.brand.city + ")",
      "Scope: " + cfg.label + " (" + state.size.toLocaleString("en-US") + " sq ft, " + tierCfg.label + " Tier)",
      "Upgrades: " + (chosenAddons.length ? chosenAddons.map(function (a) { return a.label; }).join("; ") : "None selected"),
      "Target Start: " + state.timeline + " | Est. Build: " + state.lastEstimate.duration,
      "Ballpark Estimate: " + rangeText,
    ];
    if (state.lastLead.notes) {
      lines.push("Notes: " + state.lastLead.notes);
    }
    return lines.join("\n");
  }

  function initLeadForm() {
    dom.leadForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const name = dom.leadName.value.trim();
      const phone = dom.leadPhone.value.trim();
      const email = dom.leadEmail.value.trim();
      const zip = dom.leadZip.value.trim();
      const notes = dom.leadNotes.value.trim();

      if (!name || !phone || !zip) {
        dom.leadFormError.textContent = "Please enter your name, phone number, and neighborhood or ZIP code.";
        dom.leadFormError.hidden = false;
        return;
      }

      dom.leadFormError.hidden = true;
      state.lastLead = { name: name, phone: phone, email: email, zip: zip, notes: notes };

      renderLeadDossier();
      dom.leadCaptureCard.hidden = true;
      dom.leadSummaryCard.hidden = false;
      showToast("Pre-qualified quote summary generated!");
    });

    dom.editEstimateBtn.addEventListener("click", function () {
      dom.leadSummaryCard.hidden = true;
      dom.leadCaptureCard.hidden = false;
    });

    dom.copyDossierBtn.addEventListener("click", function () {
      if (!state.lastLead) return;
      copyToClipboard(buildPlainTextDossier(), "Lead summary copied to clipboard!");
    });

    if (dom.sendToContractorOsBtn) {
      dom.sendToContractorOsBtn.addEventListener("click", function () {
        if (!state.lastLead) return;
        const cfg = PROJECTS[state.project];
        const tierCfg = TIERS[state.tier];
        const chosenAddons = getSelectedAddonObjects();
        const params = new URLSearchParams();
        params.set("source", "remodel-preview");
        params.set("company", state.brand.name);
        params.set("city", state.brand.city);
        params.set("cphone", state.brand.phone);
        params.set("name", state.lastLead.name);
        params.set("phone", state.lastLead.phone);
        if (state.lastLead.email) params.set("email", state.lastLead.email);
        params.set("address", state.lastLead.zip + ", " + state.brand.city);
        params.set("project", cfg.label);
        params.set("size", String(state.size));
        params.set("tier", tierCfg.label);
        params.set("timeline", state.timeline);
        params.set("intent", state.intent);
        params.set("duration", state.lastEstimate.duration);
        params.set("low", String(Math.round(state.lastEstimate.low / 100) * 100));
        params.set("high", String(Math.round(state.lastEstimate.high / 100) * 100));
        if (chosenAddons.length > 0) {
          params.set(
            "addons",
            JSON.stringify(
              chosenAddons.map(function (a) {
                return { label: a.label, price: Math.round(((a.low + a.high) / 2) / 100) * 100 };
              })
            )
          );
        }
        if (state.lastLead.notes) {
          params.set("notes", state.lastLead.notes);
        }
        window.location.href = "../demo/index.html?" + params.toString();
      });
    }
  }

  /* --------------------------------------------------------------------------
     4. Portfolio Lightbox, Calculator Presets & Mobile Navigation
     -------------------------------------------------------------------------- */

  function applyCalculatorPreset(projectKey, tierKey, sizeVal) {
    if (projectKey && PROJECTS[projectKey]) {
      state.project = projectKey;
    }
    if (tierKey && TIERS[tierKey]) {
      state.tier = tierKey;
    }
    const parsedSize = Number(sizeVal);
    if (!Number.isNaN(parsedSize) && parsedSize > 0) {
      state.size = parsedSize;
      configureProjectControls(true);
    } else {
      configureProjectControls(false);
    }

    const calcEl = document.getElementById("quote-calculator");
    if (calcEl) {
      calcEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    showToast("Loaded " + PROJECTS[state.project].label + " preset in calculator");
  }

  function openLightbox(index) {
    const item = PORTFOLIO_ITEMS[index];
    if (!item) return;
    state.activeLightboxIndex = index;
    dom.lightboxImg.src = item.img;
    dom.lightboxImg.alt = item.alt;
    dom.lightboxMeta.textContent = item.meta;
    dom.lightboxTitle.textContent = item.title;
    dom.lightboxDesc.textContent = item.desc;
    dom.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    dom.lightboxClose.focus();
  }

  function closeLightbox() {
    if (dom.lightbox.hidden) return;
    dom.lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function initPortfolioAndNav() {
    document.querySelectorAll("[data-lightbox-index]").forEach(function (el) {
      const idx = Number(el.dataset.lightboxIndex);
      el.addEventListener("click", function () { openLightbox(idx); });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    dom.lightboxClose.addEventListener("click", closeLightbox);
    dom.lightbox.addEventListener("click", function (e) {
      if (e.target === dom.lightbox) closeLightbox();
    });

    dom.lightboxEstimateBtn.addEventListener("click", function () {
      const item = PORTFOLIO_ITEMS[state.activeLightboxIndex];
      closeLightbox();
      if (item) {
        applyCalculatorPreset(item.project, item.tier, item.size);
      }
    });

    document.querySelectorAll("[data-preset-project]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        applyCalculatorPreset(
          btn.dataset.presetProject,
          btn.dataset.presetTier,
          btn.dataset.presetSize
        );
      });
    });

    dom.mobileMenuBtn.addEventListener("click", function () {
      const open = dom.mobileDrawer.classList.toggle("is-open");
      dom.mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });

    dom.mobileDrawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        dom.mobileDrawer.classList.remove("is-open");
        dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeLightbox();
        dom.mobileDrawer.classList.remove("is-open");
        dom.mobileMenuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* --------------------------------------------------------------------------
     Bootstrap
     -------------------------------------------------------------------------- */

  readBrandFromURL();
  applyBrandToDOM(false);
  initPersonalizer();
  initCalculator();
  initLeadForm();
  initPortfolioAndNav();
})();
