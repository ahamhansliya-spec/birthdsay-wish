/**
 * =============================================================================
 * NEUROCEN — Single-Page App Controller (Hash Routes + Animations + State)
 * =============================================================================
 */

(function () {
  "use strict";

  const CONTENT = window.NEUROCEN_CONTENT || {};
  const CORRECT_CODE = String((CONTENT.passcode && CONTENT.passcode.code) || "0701");
  const PROTECTED_ROUTES = new Set(["menu", "message", "wishes", "gift"]);
  const ALL_ROUTES = new Set(["welcome", "passcode", "reveal", "menu", "message", "wishes", "gift"]);

  const state = {
    route: "welcome",
    unlocked: false,
    revealPlayed: false,
    revealInProgress: false,
    entered: "",
    inputLocked: false,
    errorResetTimer: null,
    errorActive: false,
    envelopeOpened: false,
    typeTimer: null,
    typingActive: false,
    giftOpened: false,
  };

  // --- DOM References -------------------------------------------------------
  const dom = {
    body: document.body,
    ambientSky: document.getElementById("ambientSky"),
    fireworksCanvas: document.getElementById("fireworksCanvas"),
    fireworksGlow: document.getElementById("fireworksGlow"),
    brandName: document.getElementById("brandName"),
    brandLogo: document.getElementById("brandLogo"),
    soundBtn: document.getElementById("soundToggleBtn"),
    soundIconOn: document.getElementById("soundIconOn"),
    soundIconOff: document.getElementById("soundIconOff"),
    soundLabel: document.getElementById("soundLabel"),
    songCaptionBar: document.getElementById("songCaptionBar"),
    songCaptionText: document.getElementById("songCaptionText"),

    views: {
      welcome: document.getElementById("view-welcome"),
      passcode: document.getElementById("view-passcode"),
      reveal: document.getElementById("view-reveal"),
      menu: document.getElementById("view-menu"),
      message: document.getElementById("view-message"),
      wishes: document.getElementById("view-wishes"),
      gift: document.getElementById("view-gift"),
    },

    welcomeDeco: document.getElementById("welcomeDeco"),
    welcomeBadge: document.getElementById("welcomeBadge"),
    welcomeHeading: document.getElementById("welcomeHeading"),
    welcomeRecipient: document.getElementById("welcomeRecipient"),
    welcomeSub: document.getElementById("welcomeSub"),
    enterBtn: document.getElementById("enterBtn"),
    enterBtnText: document.getElementById("enterBtnText"),

    passcodeCard: document.getElementById("passcodeCard"),
    passcodeHeading: document.getElementById("passcodeHeading"),
    passcodeSub: document.getElementById("passcodeSub"),
    passcodeFeedback: document.getElementById("passcodeFeedback"),
    passcodeHint: document.getElementById("passcodeHint"),
    pinDots: Array.from(document.querySelectorAll("#pinDots .pin-dot")),
    dialpad: document.getElementById("dialpad"),
    dialKeys: Array.from(document.querySelectorAll("#dialpad .dial-key")),

    revealText: document.getElementById("revealText"),
    revealBannerTitle: document.getElementById("revealBannerTitle"),
    revealBannerSub: document.getElementById("revealBannerSub"),

    menuHeading: document.getElementById("menuHeading"),
    menuSub: document.getElementById("menuSub"),
    menuMessageTitle: document.getElementById("menuMessageTitle"),
    menuMessageCaption: document.getElementById("menuMessageCaption"),
    menuWishesTitle: document.getElementById("menuWishesTitle"),
    menuWishesCaption: document.getElementById("menuWishesCaption"),
    menuGiftTitle: document.getElementById("menuGiftTitle"),
    menuGiftCaption: document.getElementById("menuGiftCaption"),
    replayFireworksBtn: document.getElementById("replayFireworksBtn"),

    messagePageTitle: document.getElementById("messagePageTitle"),
    envelopeScene: document.getElementById("envelopeScene"),
    envelopeHint: document.getElementById("envelopeHint"),
    letterPaper: document.getElementById("letterPaper"),
    letterDate: document.getElementById("letterDate"),
    letterGreeting: document.getElementById("letterGreeting"),
    letterBody: document.getElementById("letterBody"),
    letterFooter: document.getElementById("letterFooter"),
    letterClosing: document.getElementById("letterClosing"),
    letterSignature: document.getElementById("letterSignature"),
    skipTypeBtn: document.getElementById("skipTypeBtn"),

    wishesPageTitle: document.getElementById("wishesPageTitle"),
    wishesPageSubtitle: document.getElementById("wishesPageSubtitle"),
    wishesBalloons: document.getElementById("wishesBalloons"),
    wishesGrid: document.getElementById("wishesGrid"),

    giftPageTitle: document.getElementById("giftPageTitle"),
    giftPageSubtitle: document.getElementById("giftPageSubtitle"),
    giftBoxBtn: document.getElementById("giftBoxBtn"),
    giftTapHint: document.getElementById("giftTapHint"),
    giftRevealCard: document.getElementById("giftRevealCard"),
    giftRevealHeading: document.getElementById("giftRevealHeading"),
    giftMediaFrame: document.getElementById("giftMediaFrame"),
    giftVoucherBox: document.getElementById("giftVoucherBox"),
    giftVoucherLabel: document.getElementById("giftVoucherLabel"),
    giftVoucherCode: document.getElementById("giftVoucherCode"),
    giftNote: document.getElementById("giftNote"),
    giftLinkBtn: document.getElementById("giftLinkBtn"),
    rewrapGiftBtn: document.getElementById("rewrapGiftBtn"),
  };

  // --- Audio + Fireworks Instances ------------------------------------------
  const audio = new window.NeurocenAudio(CONTENT.music);
  const fireworks = new window.FireworksEngine(dom.fireworksCanvas, dom.fireworksGlow, audio);

  const reducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- SVG Helpers (all drawn inline, zero broken images) -------------------
  const WISH_ICONS = {
    sparkle: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>`,
    cake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M12 8v3"/><path d="M12 4a1 1 0 0 1 1 1c0 1-1 2-1 2s-1-1-1-2a1 1 0 0 1 1-1z"/></svg>`,
    flower: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="6" r="3" opacity="0.82"/><circle cx="12" cy="18" r="3" opacity="0.82"/><circle cx="6" cy="12" r="3" opacity="0.82"/><circle cx="18" cy="12" r="3" opacity="0.82"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  };

  let balloonGradSeq = 0;
  function createBalloonSVG(colorTop, colorBottom) {
    const gradId = `b_${++balloonGradSeq}`;
    return `<svg viewBox="0 0 64 96" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="${gradId}" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#FFF5EA" stop-opacity="0.88"/>
          <stop offset="28%" stop-color="${colorTop}"/>
          <stop offset="100%" stop-color="${colorBottom}"/>
        </radialGradient>
      </defs>
      <path d="M32 62 C31 72 36 78 30 88 C28 91 31 94 33 95" fill="none" stroke="rgba(255,232,163,0.65)" stroke-width="1.4" stroke-linecap="round"/>
      <polygon points="29,60 35,60 32,55" fill="${colorBottom}"/>
      <ellipse cx="32" cy="32" rx="23" ry="27" fill="url(#${gradId})"/>
      <ellipse cx="23" cy="22" rx="5" ry="9" transform="rotate(-24 23 22)" fill="#FFFFFF" opacity="0.38"/>
    </svg>`;
  }

  function buildGiftPlaceholderHTML() {
    const g = CONTENT.gift || {};
    const title = escapeHtml(g.placeholderTitle || "Wrapped with Love");
    const text = escapeHtml(
      g.placeholderText ||
        "Your special keepsake goes here! Add a file to /assets and update gift.file in content.js."
    );
    return `
      <div class="gift-placeholder">
        <svg viewBox="0 0 96 96" aria-hidden="true">
          <circle cx="48" cy="48" r="42" fill="rgba(244,160,181,0.18)" stroke="#F5C96A" stroke-opacity="0.55" stroke-width="2" />
          <path d="M48 68s-18-11-22-21c-3.5-8.4 1.6-17 10.6-17 5.2 0 9.1 3 11.4 6.8 2.3-3.8 6.2-6.8 11.4-6.8 9 0 14.1 8.6 10.6 17C66 57 48 68 48 68z" fill="#FF9EBB" stroke="#FFE8A3" stroke-width="2"/>
          <path d="M48 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#FFE8A3"/>
          <circle cx="24" cy="28" r="2.6" fill="#FFE8A3" opacity="0.8"/>
          <circle cx="74" cy="64" r="2.4" fill="#FFD6E5" opacity="0.8"/>
        </svg>
        <p class="gift-placeholder-title">${title}</p>
        <p class="gift-placeholder-text">${text}</p>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // --- Populate Content from content.js -------------------------------------
  function hydrateContent() {
    const brand = CONTENT.brand || "Neurocen";
    document.title = brand;
    dom.brandName.textContent = brand;

    const w = CONTENT.welcome || {};
    dom.welcomeBadge.textContent = w.badge || "A Little Celebration";
    dom.welcomeHeading.textContent = w.heading || "Happy Birthday";
    dom.welcomeRecipient.textContent = CONTENT.recipientName || "";
    dom.welcomeRecipient.hidden = !CONTENT.recipientName;
    dom.welcomeSub.textContent = w.subheading || "";
    dom.enterBtnText.textContent = w.enterButton || "Enter";

    const p = CONTENT.passcode || {};
    dom.passcodeHeading.textContent = p.heading || "Secret Entry";
    dom.passcodeSub.textContent = p.subheading || "Enter the 4-digit birthday code";
    dom.passcodeHint.textContent = p.hint || "";
    dom.passcodeHint.hidden = !p.hint;

    const r = CONTENT.reveal || {};
    dom.revealBannerTitle.textContent = r.bannerText || "Happy Birthday!";
    dom.revealBannerSub.textContent = r.bannerSubtext || "Make a wish under the stars";

    const m = CONTENT.menu || {};
    const mi = m.items || {};
    dom.menuHeading.textContent = m.heading || "Your Birthday Corner";
    dom.menuSub.textContent = m.subheading || "";
    dom.menuMessageTitle.textContent = (mi.message && mi.message.title) || "A Special Message for You";
    dom.menuMessageCaption.textContent = (mi.message && mi.message.caption) || "";
    dom.menuWishesTitle.textContent = (mi.wishes && mi.wishes.title) || "Birthday Wishes";
    dom.menuWishesCaption.textContent = (mi.wishes && mi.wishes.caption) || "";
    dom.menuGiftTitle.textContent = (mi.gift && mi.gift.title) || "A Secret Gift for You";
    dom.menuGiftCaption.textContent = (mi.gift && mi.gift.caption) || "";

    const msg = CONTENT.message || {};
    dom.messagePageTitle.textContent = msg.pageTitle || "A Special Message for You";
    dom.envelopeHint.textContent = msg.envelopeHint || "Tap the wax seal to open";
    dom.letterDate.textContent = msg.dateLabel || "";
    dom.letterGreeting.textContent = msg.greeting || "Dear Friend,";
    dom.letterClosing.textContent = msg.closing || "With warm wishes,";
    dom.letterSignature.textContent = msg.signature || brand;

    const wi = CONTENT.wishes || {};
    dom.wishesPageTitle.textContent = wi.pageTitle || "Birthday Wishes";
    dom.wishesPageSubtitle.textContent = wi.pageSubtitle || "";
    renderWishes(wi.cards || []);

    const g = CONTENT.gift || {};
    dom.giftPageTitle.textContent = g.pageTitle || "A Secret Gift for You";
    dom.giftPageSubtitle.textContent = g.pageSubtitle || "";
    dom.giftTapHint.textContent = g.tapHint || "Tap to unwrap";
    dom.giftRevealHeading.textContent = g.revealHeading || "Surprise!";
    dom.giftNote.textContent = g.revealNote || "";
    renderGiftMedia();
  }

  function renderWishes(cards) {
    const frag = document.createDocumentFragment();
    cards.forEach((card, i) => {
      const el = document.createElement("article");
      el.className = "wish-card";
      el.style.setProperty("--stagger", `${0.08 + i * 0.1}s`);
      const iconSvg = WISH_ICONS[card.icon] || WISH_ICONS.sparkle;
      el.innerHTML = `
        <div class="wish-card-head">
          <span class="wish-icon-badge" aria-hidden="true">${iconSvg}</span>
          <h3 class="wish-title">${escapeHtml(card.title || "")}</h3>
        </div>
        <p class="wish-text">${escapeHtml(card.text || "")}</p>
        ${card.from ? `<span class="wish-from">${escapeHtml(card.from)}</span>` : ""}
      `;
      frag.appendChild(el);
    });
    dom.wishesGrid.innerHTML = "";
    dom.wishesGrid.appendChild(frag);
  }

  function renderGiftMedia() {
    const g = CONTENT.gift || {};
    const file = typeof g.file === "string" ? g.file.trim() : "";
    const type = (g.type || "image").toLowerCase();

    // Voucher block
    if (g.voucherCode && g.voucherCode.trim()) {
      dom.giftVoucherBox.hidden = false;
      dom.giftVoucherLabel.textContent = g.voucherLabel || "Special Voucher Code";
      dom.giftVoucherCode.textContent = g.voucherCode.trim();
    } else {
      dom.giftVoucherBox.hidden = true;
    }

    // Optional link button
    if (g.linkUrl && g.linkUrl.trim()) {
      dom.giftLinkBtn.hidden = false;
      dom.giftLinkBtn.href = g.linkUrl.trim();
      dom.giftLinkBtn.textContent = g.linkLabel || "Open Your Gift";
    } else {
      dom.giftLinkBtn.hidden = true;
    }

    dom.giftMediaFrame.innerHTML = "";

    // Empty file path or placeholder type -> show cute SVG placeholder immediately (zero 404s!)
    if (!file || type === "placeholder" || type === "voucher") {
      dom.giftMediaFrame.innerHTML = buildGiftPlaceholderHTML();
      return;
    }

    if (type === "video") {
      const video = document.createElement("video");
      video.src = file;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.addEventListener("error", () => {
        dom.giftMediaFrame.innerHTML = buildGiftPlaceholderHTML();
      });
      dom.giftMediaFrame.appendChild(video);
    } else if (type === "audio") {
      const wrap = document.createElement("div");
      wrap.style.width = "100%";
      wrap.innerHTML = `<div style="padding:18px 16px 0;font-size:0.9rem;color:#FFE8A3;">🎧 Press play to listen to your surprise</div>`;
      const aud = document.createElement("audio");
      aud.src = file;
      aud.controls = true;
      aud.preload = "metadata";
      aud.addEventListener("error", () => {
        dom.giftMediaFrame.innerHTML = buildGiftPlaceholderHTML();
      });
      wrap.appendChild(aud);
      dom.giftMediaFrame.appendChild(wrap);
    } else {
      const img = document.createElement("img");
      img.src = file;
      img.alt = g.alt || "Your special birthday gift";
      img.loading = "lazy";
      img.addEventListener("error", () => {
        dom.giftMediaFrame.innerHTML = buildGiftPlaceholderHTML();
      });
      dom.giftMediaFrame.appendChild(img);
    }
  }

  // --- Decorative SVG Generators --------------------------------------------
  function populateAmbientSky() {
    const frag = document.createDocumentFragment();
    const isSmall = window.innerWidth < 600;
    const heartCount = isSmall ? 10 : 16;
    const dotCount = isSmall ? 18 : 28;

    for (let i = 0; i < heartCount; i++) {
      const heart = document.createElement("span");
      heart.className = "twinkle-heart";
      const size = 10 + Math.random() * 14;
      heart.style.left = `${Math.random() * 96 + 2}%`;
      heart.style.top = `${Math.random() * 94 + 2}%`;
      heart.style.width = `${size}px`;
      heart.style.height = `${size}px`;
      heart.style.setProperty("--dur", `${3 + Math.random() * 3.5}s`);
      heart.style.setProperty("--delay", `${-Math.random() * 4}s`);
      heart.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
      frag.appendChild(heart);
    }

    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement("span");
      dot.className = "twinkle-dot";
      const size = 4 + Math.random() * 8;
      dot.style.left = `${Math.random() * 98}%`;
      dot.style.top = `${Math.random() * 98}%`;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.setProperty("--dur", `${2.8 + Math.random() * 3.8}s`);
      dot.style.setProperty("--delay", `${-Math.random() * 4}s`);
      frag.appendChild(dot);
    }

    dom.ambientSky.innerHTML = "";
    dom.ambientSky.appendChild(frag);
  }

  function populateWelcomeDecorations() {
    const frag = document.createDocumentFragment();
    const balloonSpecs = [
      { left: "4%", top: "14%", size: 58, topC: "#FF9EBB", botC: "#C93A63", dur: "6.8s", delay: "-1s" },
      { left: "84%", top: "12%", size: 62, topC: "#FFE8A3", botC: "#CF962B", dur: "7.4s", delay: "-2.4s" },
      { left: "8%", top: "64%", size: 52, topC: "#FFD6E5", botC: "#C45D7E", dur: "8.1s", delay: "-0.4s" },
      { left: "82%", top: "62%", size: 54, topC: "#F4A0B5", botC: "#9E2346", dur: "6.5s", delay: "-3.1s" },
    ];

    balloonSpecs.forEach((b) => {
      const el = document.createElement("div");
      el.className = "floating-balloon";
      el.style.left = b.left;
      el.style.top = b.top;
      el.style.setProperty("--size", `${b.size}px`);
      el.style.setProperty("--dur", b.dur);
      el.style.setProperty("--delay", b.delay);
      el.innerHTML = createBalloonSVG(b.topC, b.botC);
      frag.appendChild(el);
    });

    const confettiColors = ["#FFE8A3", "#FF9EBB", "#FFF5EA", "#F472B6", "#D9A441"];
    const confettiCount = window.innerWidth < 600 ? 16 : 26;
    for (let i = 0; i < confettiCount; i++) {
      const c = document.createElement("span");
      c.className = `confetti-piece${i % 3 === 0 ? " is-round" : ""}`;
      const size = 5 + Math.random() * 6;
      c.style.left = `${Math.random() * 98}%`;
      c.style.width = `${size}px`;
      c.style.height = i % 3 === 0 ? `${size}px` : `${size * 1.6}px`;
      c.style.background = confettiColors[i % confettiColors.length];
      c.style.setProperty("--dur", `${6 + Math.random() * 6}s`);
      c.style.setProperty("--delay", `${-Math.random() * 10}s`);
      c.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
      c.style.setProperty("--spin", `${(Math.random() > 0.5 ? 1 : -1) * (320 + Math.random() * 340)}deg`);
      frag.appendChild(c);
    }

    dom.welcomeDeco.innerHTML = "";
    dom.welcomeDeco.appendChild(frag);
  }

  function populateWishesBalloons() {
    const frag = document.createDocumentFragment();
    const specs = [
      { left: "2%", top: "18%", size: 46, topC: "#FF9EBB", botC: "#B53057", dur: "7.5s", delay: "-1.5s" },
      { left: "90%", top: "14%", size: 48, topC: "#FFE8A3", botC: "#C7922E", dur: "8.2s", delay: "-0.7s" },
      { left: "88%", top: "74%", size: 44, topC: "#FFD6E5", botC: "#B95070", dur: "7.2s", delay: "-2.8s" },
      { left: "3%", top: "76%", size: 42, topC: "#F4A0B5", botC: "#8E1D3B", dur: "6.9s", delay: "-2.1s" },
    ];
    specs.forEach((b) => {
      const el = document.createElement("div");
      el.className = "floating-balloon";
      el.style.left = b.left;
      el.style.top = b.top;
      el.style.opacity = "0.62";
      el.style.setProperty("--size", `${b.size}px`);
      el.style.setProperty("--dur", b.dur);
      el.style.setProperty("--delay", b.delay);
      el.innerHTML = createBalloonSVG(b.topC, b.botC);
      frag.appendChild(el);
    });

    const confettiColors = ["#FFE8A3", "#FF9EBB", "#FFF5EA", "#D8A4FF"];
    for (let i = 0; i < 12; i++) {
      const c = document.createElement("span");
      c.className = `confetti-piece${i % 2 === 0 ? " is-round" : ""}`;
      const size = 5 + Math.random() * 5;
      c.style.left = `${Math.random() * 98}%`;
      c.style.width = `${size}px`;
      c.style.height = i % 2 === 0 ? `${size}px` : `${size * 1.5}px`;
      c.style.background = confettiColors[i % confettiColors.length];
      c.style.setProperty("--dur", `${7 + Math.random() * 6}s`);
      c.style.setProperty("--delay", `${-Math.random() * 8}s`);
      c.style.setProperty("--drift", `${(Math.random() - 0.5) * 70}px`);
      c.style.setProperty("--spin", `380deg`);
      frag.appendChild(c);
    }

    dom.wishesBalloons.innerHTML = "";
    dom.wishesBalloons.appendChild(frag);
  }

  // --- Sound Button UI ------------------------------------------------------
  function syncSoundUI(isMuted) {
    dom.soundBtn.classList.toggle("is-muted", isMuted);
    dom.soundBtn.setAttribute("aria-pressed", String(isMuted));
    dom.soundIconOn.hidden = isMuted;
    dom.soundIconOff.hidden = !isMuted;
    dom.soundLabel.textContent = isMuted ? "Muted" : "Sound";
    if (dom.songCaptionBar) {
      dom.songCaptionBar.classList.toggle("is-muted", isMuted);
    }
  }

  // --- Router (Hash-based SPA) ----------------------------------------------
  function parseHashRoute() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "").toLowerCase();
    return ALL_ROUTES.has(raw) ? raw : "welcome";
  }

  function navigate(route, replace = false) {
    const targetHash = `#${route}`;
    if (window.location.hash !== targetHash) {
      if (replace) {
        history.replaceState(null, "", targetHash);
      } else {
        window.location.hash = targetHash;
        return; // hashchange listener will invoke showView
      }
    }
    showView(route);
  }

  function showView(requestedRoute) {
    let route = requestedRoute;

    // Prevent bypassing passcode via manual hash edits before unlocking
    if (PROTECTED_ROUTES.has(route) && !state.unlocked) {
      route = "passcode";
      history.replaceState(null, "", "#passcode");
    }

    // If user tries to navigate to #reveal directly without unlocking
    if (route === "reveal" && !state.unlocked) {
      route = "passcode";
      history.replaceState(null, "", "#passcode");
    }

    // If reveal is already finished and user navigates back to #reveal manually, allow replay
    state.route = route;

    // If leaving message view mid-typewriter, render the complete letter so returning never looks half-typed
    if (route !== "message" && state.typingActive) {
      renderFullLetter((CONTENT.message && CONTENT.message.paragraphs) || []);
    }

    // Toggle active view
    Object.keys(dom.views).forEach((key) => {
      dom.views[key].classList.toggle("is-active", key === route);
    });

    // Update body route class for z-index & blackout rules (preserve has-captions)
    const hasCaptions = dom.body.classList.contains("has-captions");
    dom.body.className = `route-${route}`;
    if (hasCaptions) dom.body.classList.add("has-captions");
    if (route === "reveal") {
      dom.body.classList.add("is-blackout");
      startRevealShow();
    } else {
      dom.body.classList.remove("is-blackout");
      dom.revealText.classList.remove("is-visible");
      if (state.revealPlayed) {
        // Gentle ambient fireworks continue behind menu and subpages
        fireworks.setAmbientMode(route === "menu" ? 1.0 : 0.7);
      } else {
        fireworks.setIdleMode();
      }
    }

    // Scroll to top when switching views
    window.scrollTo({ top: 0, behavior: "auto" });

    // Trigger route-specific setup
    if (route === "passcode") {
      if (!state.unlocked) {
        resetPasscodeState(true);
      }
      setDialpadDisabled(false);
    } else if (route === "message") {
      // If user leaves mid-typewriter and comes back, ensure full letter is visible
      if (!state.envelopeOpened) {
        dom.envelopeScene.classList.remove("is-opened");
        dom.envelopeHint.hidden = false;
        dom.letterPaper.classList.remove("is-visible");
        dom.skipTypeBtn.hidden = true;
      } else if (!state.typingActive && !dom.letterFooter.classList.contains("is-visible")) {
        renderFullLetter((CONTENT.message && CONTENT.message.paragraphs) || []);
      }
    } else if (route === "gift") {
      // Leave gift state ready to unwrap
      if (!state.giftOpened) {
        dom.giftBoxBtn.classList.remove("is-open");
        dom.giftBoxBtn.classList.add("is-shaking");
        dom.giftRevealCard.classList.remove("is-visible");
      }
    }
  }

  // --- Passcode Logic (robust against fast tapping) -------------------------
  function updatePinDots() {
    dom.pinDots.forEach((dot, idx) => {
      dot.classList.toggle("is-filled", idx < state.entered.length);
    });
  }

  function setDialpadDisabled(disabled) {
    dom.dialKeys.forEach((btn) => {
      btn.disabled = disabled;
    });
  }

  function clearErrorTimer() {
    if (state.errorResetTimer) {
      clearTimeout(state.errorResetTimer);
      state.errorResetTimer = null;
    }
  }

  function resetPasscodeState(clearMessage = false) {
    clearErrorTimer();
    state.entered = "";
    state.inputLocked = false;
    state.errorActive = false;
    dom.passcodeCard.classList.remove("is-shaking", "is-error", "is-success");
    updatePinDots();
    if (clearMessage) dom.passcodeFeedback.textContent = "";
    setDialpadDisabled(false);
  }

  function handleDigitInput(digit) {
    if (state.route !== "passcode" || state.inputLocked) return;

    audio.unlock();
    syncSoundUI(audio.muted);

    // If user starts tapping quickly after the error shake, immediately clear error & accept digit!
    if (state.errorActive) {
      resetPasscodeState(true);
    }

    if (state.entered.length >= 4) return;
    state.entered += digit;
    updatePinDots();
    audio.playKeyTap(Number(digit));

    // Visual pulse for keyboard press feedback
    const keyBtn = dom.dialpad.querySelector(`.dial-key[data-digit="${digit}"]`);
    if (keyBtn) {
      keyBtn.classList.add("is-pressed");
      setTimeout(() => keyBtn.classList.remove("is-pressed"), 110);
    }

    if (state.entered.length === 4) {
      verifyPasscode();
    }
  }

  function handleDelete() {
    if (state.route !== "passcode" || state.inputLocked) return;
    audio.unlock();
    if (state.errorActive) {
      resetPasscodeState(true);
      return;
    }
    if (state.entered.length > 0) {
      state.entered = state.entered.slice(0, -1);
      updatePinDots();
      audio.playKeyTap(10);
    }
  }

  function handleClear() {
    if (state.route !== "passcode" || state.inputLocked) return;
    audio.unlock();
    resetPasscodeState(true);
    audio.playKeyTap(11);
  }

  function verifyPasscode() {
    if (state.entered === CORRECT_CODE) {
      state.inputLocked = true;
      state.unlocked = true;
      setDialpadDisabled(true);
      dom.passcodeCard.classList.remove("is-error", "is-shaking");
      dom.passcodeCard.classList.add("is-success");
      dom.passcodeFeedback.textContent =
        (CONTENT.passcode && CONTENT.passcode.successMessage) || "Unlocked! Get ready...";
      audio.playSparkleChime();

      setTimeout(() => {
        navigate("reveal");
      }, 420);
    } else {
      state.inputLocked = true;
      state.errorActive = true;
      audio.playWrong();
      dom.passcodeCard.classList.remove("is-shaking");
      // Force reflow so rapid retries always restart the shake animation
      void dom.passcodeCard.offsetWidth;
      dom.passcodeCard.classList.add("is-error", "is-shaking");
      dom.passcodeFeedback.textContent =
        (CONTENT.passcode && CONTENT.passcode.wrongMessage) ||
        "Oopsie! Wrong code, try again 🥺";

      // Unlock input right after shake ends (380ms) so quick users don't feel stuck,
      // and auto-reset fully after 1350ms if they wait
      setTimeout(() => {
        if (state.errorActive) {
          state.inputLocked = false;
        }
      }, 380);

      clearErrorTimer();
      state.errorResetTimer = setTimeout(() => {
        resetPasscodeState(true);
      }, 1350);
    }
  }

  // --- Reveal Fireworks Sequence --------------------------------------------
  function startRevealShow() {
    if (state.revealInProgress) return;
    state.revealInProgress = true;
    dom.revealText.classList.remove("is-visible");

    const rCfg = CONTENT.reveal || {};
    fireworks.startRevealSequence({
      blackoutMs: rCfg.blackoutMs || 1500,
      finaleMs: rCfg.finaleMs || 8000,
      onHeroBurst: () => {
        if (state.route === "reveal") {
          dom.revealText.classList.add("is-visible");
        }
      },
      onFinaleComplete: () => {
        state.revealInProgress = false;
        state.revealPlayed = true;
        if (state.route === "reveal") {
          navigate("menu", true);
        }
      },
    });
  }

  // --- Message Envelope & Typewriter ----------------------------------------
  function openEnvelope() {
    if (state.envelopeOpened) return;
    audio.unlock();
    audio.playSparkleChime();
    state.envelopeOpened = true;
    dom.envelopeScene.classList.add("is-opened");
    dom.envelopeHint.hidden = true;

    const msg = CONTENT.message || {};
    const paragraphs = Array.isArray(msg.paragraphs) ? msg.paragraphs : [];

    setTimeout(() => {
      dom.letterPaper.classList.add("is-visible");
      if (reducedMotion()) {
        renderFullLetter(paragraphs);
      } else {
        startTypewriter(paragraphs);
      }
    }, 520);
  }

  function renderFullLetter(paragraphs) {
    if (state.typeTimer) {
      clearTimeout(state.typeTimer);
      state.typeTimer = null;
    }
    state.typingActive = false;
    dom.letterBody.innerHTML = paragraphs
      .map((t) => `<p>${escapeHtml(t)}</p>`)
      .join("");
    dom.letterFooter.classList.add("is-visible");
    dom.skipTypeBtn.hidden = true;
  }

  function startTypewriter(paragraphs) {
    dom.letterBody.innerHTML = "";
    dom.letterFooter.classList.remove("is-visible");
    dom.skipTypeBtn.hidden = false;
    state.typingActive = true;

    let pIdx = 0;
    let cIdx = 0;
    let currentP = null;
    const cursor = document.createElement("span");
    cursor.className = "type-cursor";
    cursor.setAttribute("aria-hidden", "true");

    const step = () => {
      if (!state.typingActive || state.route !== "message") return;

      if (pIdx >= paragraphs.length) {
        cursor.remove();
        state.typingActive = false;
        dom.skipTypeBtn.hidden = true;
        dom.letterFooter.classList.add("is-visible");
        return;
      }

      if (!currentP) {
        currentP = document.createElement("p");
        dom.letterBody.appendChild(currentP);
      }

      const text = paragraphs[pIdx];
      cIdx += 1;
      currentP.textContent = text.slice(0, cIdx);
      currentP.appendChild(cursor);

      if (cIdx >= text.length) {
        pIdx += 1;
        cIdx = 0;
        currentP = null;
        state.typeTimer = setTimeout(step, 300);
      } else {
        const ch = text[cIdx - 1];
        const delay = ch === "." || ch === "!" || ch === "?" ? 120 : ch === "," ? 65 : 22;
        state.typeTimer = setTimeout(step, delay);
      }
    };

    step();
  }

  // --- Gift Unwrap Animation ------------------------------------------------
  function openGiftBox() {
    if (state.giftOpened) return;
    audio.unlock();
    state.giftOpened = true;

    dom.giftBoxBtn.classList.remove("is-shaking");
    dom.giftBoxBtn.classList.add("is-open");

    const rect = dom.giftBoxBtn.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height * 0.42;

    // Bursts of confetti right out of the opening gift box!
    setTimeout(() => {
      fireworks.triggerConfettiBurst(ox, oy);
    }, 150);
    setTimeout(() => {
      fireworks.triggerConfettiBurst(ox - 40, oy - 16, 48);
      fireworks.triggerConfettiBurst(ox + 40, oy - 16, 48);
    }, 380);

    setTimeout(() => {
      dom.giftRevealCard.classList.add("is-visible");
    }, 620);
  }

  function rewrapGift() {
    state.giftOpened = false;
    dom.giftRevealCard.classList.remove("is-visible");
    dom.giftBoxBtn.classList.remove("is-open");
    dom.giftBoxBtn.classList.add("is-shaking");
  }

  // --- Event Listeners ------------------------------------------------------
  function bindEvents() {
    // Sound toggle
    dom.soundBtn.addEventListener("click", () => {
      const muted = audio.toggleMute();
      syncSoundUI(muted);
    });

    // Welcome Enter button (also unlocks audio context on first tap!)
    dom.enterBtn.addEventListener("click", () => {
      audio.unlock();
      syncSoundUI(audio.muted);
      audio.playSparkleChime();
      navigate("passcode");
    });

    // Brand logo click
    dom.brandLogo.addEventListener("click", (e) => {
      e.preventDefault();
      audio.unlock();
      navigate(state.unlocked ? "menu" : "welcome");
    });

    // Dialpad click / tap handling (fast-tap safe)
    dom.dialpad.addEventListener("click", (e) => {
      const btn = e.target.closest(".dial-key");
      if (!btn || btn.disabled) return;
      const digit = btn.dataset.digit;
      const action = btn.dataset.action;
      if (digit !== undefined) {
        handleDigitInput(digit);
      } else if (action === "delete") {
        handleDelete();
      } else if (action === "clear") {
        handleClear();
      }
    });

    // Full keyboard support for passcode
    window.addEventListener("keydown", (e) => {
      if (state.route !== "passcode") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigitInput(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleDelete();
      } else if (e.key === "Escape" || e.key === "Delete") {
        e.preventDefault();
        handleClear();
      }
    });

    // Menu cards
    document.querySelectorAll(".menu-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.unlock();
        audio.playKeyTap(6);
        const route = btn.dataset.route;
        if (route) navigate(route);
      });
    });

    // Replay fireworks button on menu
    dom.replayFireworksBtn.addEventListener("click", () => {
      audio.unlock();
      state.revealInProgress = false;
      navigate("reveal");
    });

    // Back buttons
    document.querySelectorAll(".back-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        audio.unlock();
        audio.playKeyTap(2);
        navigate(btn.dataset.back || "menu");
      });
    });

    // Envelope interactions
    dom.envelopeScene.addEventListener("click", openEnvelope);
    dom.envelopeScene.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });
    dom.skipTypeBtn.addEventListener("click", () => {
      renderFullLetter((CONTENT.message && CONTENT.message.paragraphs) || []);
    });

    // Gift interactions
    dom.giftBoxBtn.addEventListener("click", openGiftBox);
    dom.rewrapGiftBtn.addEventListener("click", rewrapGift);

    // Hash routing
    window.addEventListener("hashchange", () => {
      showView(parseHashRoute());
    });

    // Handle window resize cleanly (re-check orientation & regenerate subtle sky)
    let resizeTimer = null;
    window.addEventListener(
      "resize",
      () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          populateAmbientSky();
        }, 250);
      },
      { passive: true }
    );
  }

  // --- Animated Top Song Captions -------------------------------------------
  let captionEntries = [];
  let captionTimer = null;
  let lastCaptionIndex = -1;
  let idleCaptionElapsed = 0;

  function setCaptionText(text) {
    if (!dom.songCaptionText || dom.songCaptionText.textContent === text) return;
    dom.songCaptionText.classList.remove("is-swapping");
    void dom.songCaptionText.offsetWidth;
    dom.songCaptionText.textContent = text;
    dom.songCaptionText.classList.add("is-swapping");
  }

  function updateSongCaptions() {
    if (!dom.songCaptionBar || captionEntries.length === 0 || document.hidden) return;
    const playing = audio.isMusicPlaying();
    dom.songCaptionBar.classList.toggle("is-playing", playing);

    const musicCfg = CONTENT.music || {};
    const loopFallback = musicCfg.captionLoop !== false;
    const lastTs = captionEntries[captionEntries.length - 1][0];
    const songTime = audio.getCurrentTime();

    let nextIndex = 0;
    if (playing && songTime > 0 && (!loopFallback || songTime <= lastTs + 6)) {
      for (let i = 0; i < captionEntries.length; i++) {
        if (songTime >= captionEntries[i][0]) nextIndex = i;
        else break;
      }
    } else if (loopFallback) {
      // Smoothly cycle through starter captions (~6s each) before playback or after last cue
      nextIndex = Math.floor(idleCaptionElapsed / 6) % captionEntries.length;
    } else {
      nextIndex = captionEntries.length - 1;
    }

    if (nextIndex !== lastCaptionIndex) {
      lastCaptionIndex = nextIndex;
      setCaptionText(captionEntries[nextIndex][1]);
    }
  }

  function initSongCaptions() {
    if (!dom.songCaptionBar || !dom.songCaptionText) return;
    const musicCfg = CONTENT.music || {};
    const raw = Array.isArray(musicCfg.captions) ? musicCfg.captions : [];
    const enabled = musicCfg.captionsEnabled !== false && raw.length > 0;

    if (!enabled) {
      dom.songCaptionBar.hidden = true;
      dom.body.classList.remove("has-captions");
      return;
    }

    captionEntries = raw
      .filter((entry) => Array.isArray(entry) && entry.length >= 2 && typeof entry[1] === "string")
      .map((entry) => [Number(entry[0]) || 0, entry[1]])
      .sort((a, b) => a[0] - b[0]);

    if (captionEntries.length === 0) {
      dom.songCaptionBar.hidden = true;
      dom.body.classList.remove("has-captions");
      return;
    }

    dom.songCaptionBar.hidden = false;
    dom.body.classList.add("has-captions");
    lastCaptionIndex = 0;
    dom.songCaptionText.textContent = captionEntries[0][1];

    if (captionTimer) clearInterval(captionTimer);
    captionTimer = setInterval(() => {
      if (!document.hidden) {
        idleCaptionElapsed += 0.5;
        updateSongCaptions();
      }
    }, 500);
  }

  // --- Init -----------------------------------------------------------------
  function init() {
    hydrateContent();
    populateAmbientSky();
    populateWelcomeDecorations();
    populateWishesBalloons();
    syncSoundUI(false);
    initSongCaptions();
    bindEvents();

    const initialRoute = parseHashRoute();
    showView(initialRoute);
  }

  init();
})();
