/**

 * H0sS_SDK 2.5.01 copryright h0s.site

 * global H0sS min.js

 */

! function() {

  "use strict";

  const t = "room_",

    e = new Set,

    i = 5e3;



  function n(t) {

    const n = function(t) {

      return `entry_${t}_${Date.now()}`

    }(t);

    e.add(n), setTimeout((() => {

      e.delete(n)

    }), i)

  }

const STYLE_ID = "micStageStyle";
  
  // أسماء فريدة لنظام النبض لتجنب تعارض الأسماء (Identifier already declared)
  let hossHeartbeatInterval = null; 
  let hossHeartbeatTimeout = null; 

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .entry-notification-card {
        background: rgba(20,20,35,0.7);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 14px;
        padding: 10px 14px;
        color: #fff;
        font-size: 13px;
        box-shadow: 0 8px 26px rgba(0,0,0,0.32);
        display: inline-flex;
        align-items: center;
        gap: 8px;
        max-width: 360px;
      }
      .entry-notification-card .entry-image {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      }
      .entry-notification-card .entry-text {
        display: flex;
        flex-direction: column;
        line-height: 1.3;
      }
      .entry-notification-card .entry-text span {
        color: #fff;
      }
      .entry-notification-container {
        pointer-events: none;
      }
      #room_mic_ui .icon-box span.mic-slot-name {
        display: inline-block;
        min-width: 40px;
        padding: 3px 8px;
        background: rgba(18,22,34,0.65);
        color: #f7f7f7 !important;
        border-radius: 12px;
        font-size: 12px;
        text-align: center;
        border: 1px solid rgba(255,255,255,0.08);
      }
      #room_mic_ui .icon-box {
        position: relative;
      }
      #room_mic_ui .mic-slot-bar {
        position: relative;
        margin-top: 12px;
        display: flex;
        justify-content: center;
      }
      #mic-fold-toggle {
        position: relative;
        top: auto;
        right: auto;
        width: 32px;
        height: 32px;
        border-radius: 12px;
        background: rgba(20,20,35,0.85);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.16);
        color: #dde2ff;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0;
      }
      #mic-fold-toggle:hover {
        background: rgba(20,20,35,0.95);
      }
      #mic-fold-toggle #fold-icon {
        font-size: 14px;
        line-height: 1;
        color: inherit;
        text-shadow: 0 1px 3px rgba(0,0,0,0.35);
      }
      .mic-game-select, .mic-game-input {
        background: rgba(20,20,35,0.75);
        color: #f0f0f0;
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 10px;
        padding: 10px 12px;
        font-size: 14px;
        width: 100%;
        box-shadow: inset 0 1px 6px rgba(0,0,0,0.25);
      }
      .mic-game-select:focus, .mic-game-input:focus {
        outline: none;
        border-color: rgba(66,133,244,0.6);
        box-shadow: 0 0 0 2px rgba(66,133,244,0.15);
      }
      .mic-game-center .mic-game-field label {
        color: #e8e8e8;
      }
      .mic-game-target-row {
        display: flex;
        gap: 10px;
        align-items: center;
      }
      .mic-game-target-row button {
        height: 44px;
        width: 44px;
        border-radius: 12px;
        background: rgba(20,20,35,0.85);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.12);
      }
      #room_mic_ui .icon img.avatar_mic {
        width: 100%;
        height: 100%;
        border-radius: 50%;
        display: block;
        object-fit: cover;
      }
    `;
    document.head.appendChild(style);
  }
  ensureStyles();
  const o = function() {

      const t = document.createElement("div");

      return t.className = "notification-container", document.body.appendChild(t), t

    }(),

    s = new Set;

  const ANNOUNCEMENT_DEFAULT_DURATION = 30;

  function getRequiredAnnouncementRank() {
    if (!window.mic_stage_settings || typeof window.mic_stage_settings.announceRank === 'undefined') {
      return 0;
    }
    var rank = Number(window.mic_stage_settings.announceRank);
    return Number.isNaN(rank) ? 0 : rank;
  }

  function getCurrentUserRank() {
    if (typeof user_rank !== 'undefined' && user_rank !== null) {
      return Number(user_rank);
    }
    if (typeof window.USER_RANK !== 'undefined' && window.USER_RANK !== null) {
      return Number(window.USER_RANK);
    }
    if (typeof window.user_rank !== 'undefined' && window.user_rank !== null) {
      return Number(window.user_rank);
    }
    return 0;
  }

  function canSendAdminAnnouncement() {
    var required = getRequiredAnnouncementRank();
    if (!required) {
      return false;
    }
    var current = getCurrentUserRank();
    return Number(current) >= Number(required);
  }

  window.canSendMicAnnouncement = canSendAdminAnnouncement;

  function sanitizeHtml(t) {
    if (null == t) return "";
    return String(t)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const AdminAnnouncement = (() => {
    const overlay = document.getElementById("micAnnouncementOverlay");
    const nameEl = overlay ? overlay.querySelector("[data-announcement-name]") : null;
    const messageEl = overlay ? overlay.querySelector("[data-announcement-message]") : null;
    const avatarEl = overlay ? overlay.querySelector("[data-announcement-avatar]") : null;
    const timerFill = overlay ? overlay.querySelector("[data-announcement-timer-fill]") : null;
    const countdownEl = overlay ? overlay.querySelector("[data-announcement-countdown]") : null;
    const closeBtn = overlay ? overlay.querySelector("[data-announcement-close]") : null;
    let countdownTimer = null;
    let hideTimer = null;

    function clearAnnouncementTimers() {
      if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
      }
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    }

    function hide() {
      if (!overlay) {
        return;
      }
      clearAnnouncementTimers();
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
    }

    function renderAvatar(sender) {
      if (!avatarEl) {
        return;
      }
      avatarEl.className = "mic-announcement-avatar";
      if (sender && sender.av_border) {
        avatarEl.className += " " + sender.av_border;
      }
      const avatarSrc = sender && sender.avatar ? sender.avatar : "";
      if (avatarSrc) {
        avatarEl.innerHTML = '<img src="' + encodeData(avatarSrc) + '" alt="Announcement sender">';
      } else {
        avatarEl.innerHTML = '<div class="mic-announcement-avatar-fallback"><i class="fa fa-bullhorn"></i></div>';
      }
    }

    function applyNameStyles(sender) {
      if (!nameEl) {
        return;
      }
      const classes = ["mic-announcement-name"];
      if (sender && sender.name_class) {
        classes.push(sender.name_class);
      }
      if (sender && sender.name_font) {
        classes.push(sender.name_font);
      }
      nameEl.className = classes.join(" ").trim();
      nameEl.textContent = sender && sender.user_name ? sender.user_name : "Administrator";
      if (sender && sender.name_bg) {
        nameEl.style.background = sender.name_bg;
        nameEl.style.padding = "4px 12px";
        nameEl.style.borderRadius = "999px";
        nameEl.style.display = "inline-flex";
        nameEl.style.alignItems = "center";
        nameEl.style.justifyContent = "center";
        nameEl.style.boxShadow = sender.name_bg_shadow || "";
      } else {
        nameEl.style.background = "";
        nameEl.style.padding = "";
        nameEl.style.borderRadius = "";
        nameEl.style.boxShadow = "";
      }
    }

    function formatMessageBody(message) {
      if (!message) {
        return "";
      }
      return sanitizeHtml(message).replace(/\\n/g, "<br>");
    }

    function startCountdown(durationSeconds) {
      clearAnnouncementTimers();
      if (!overlay) {
        return;
      }
      const duration = Math.max(5, Number(durationSeconds) || ANNOUNCEMENT_DEFAULT_DURATION);
      const totalMs = duration * 1000;
      const started = Date.now();
      const update = () => {
        const elapsed = Date.now() - started;
        const remaining = Math.max(0, totalMs - elapsed);
        const percent = Math.max(0, Math.min(1, remaining / totalMs));
        if (timerFill) {
          timerFill.style.width = (percent * 100) + "%";
        }
        if (countdownEl) {
          const seconds = Math.ceil(remaining / 1000);
          countdownEl.textContent = seconds + "s";
        }
        if (remaining <= 0) {
          hide();
        }
      };
      update();
      countdownTimer = setInterval(update, 1000);
      hideTimer = setTimeout(hide, totalMs);
    }

    function show(payload = {}) {
      if (!overlay) {
        return;
      }
      const sender = payload.sender || {};
      applyNameStyles(sender);
      renderAvatar(sender);
      if (messageEl) {
        const safe = formatMessageBody(payload.message || "");
        messageEl.innerHTML = safe || "<em>No message provided</em>";
      }
      overlay.classList.add("active");
      overlay.setAttribute("aria-hidden", "false");
      startCountdown(payload.duration || payload.expires_in || ANNOUNCEMENT_DEFAULT_DURATION);
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", hide);
    }

    return {
      show,
      hide
    };
  })();

  window.micAnnouncementCenter = AdminAnnouncement;
  window.hideMicAnnouncement = AdminAnnouncement.hide;

  function sendAdminAnnouncement(message) {
    return new Promise((resolve, reject) => {
      const socket = (typeof S !== 'undefined' && S) ? S : window.msio;
      if (!socket || !socket.connected) {
        reject(new Error("not_connected"));
        return;
      }
      socket.emit("send_admin_announcement", {
        message: message
      }, (response = {}) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(new Error(response.error || "announcement_failed"));
        }
      });
    });
  }

  function encodeData(t) {
    return encodeURIComponent(t || "");
  }

  function decodeData(t) {
    try {
      return decodeURIComponent(t || "");
    } catch (e) {
      return t || "";
    }
  }

  function resolveGiftImage(t) {
    if (!t) return "default_images/icons/gift.svg";
    const e = String(t).trim();
    if (!e) return "default_images/icons/gift.svg";
    if (/^(?:https?:)?\/\//i.test(e) || e.startsWith("data:")) return e;
    if (e.startsWith("/") || e.startsWith("./") || e.startsWith("../")) return e;
    if (e.startsWith("gift/") || e.startsWith("default_images/")) return e;
    return `gift/${e}`;
  }

  window.decodeData = decodeData;

  window.showNotify = function(t, e = "info", i = {}) {

    if ("gift" === e || t.includes("sent") && t.includes("to")) {

      document.querySelectorAll(".mics-notification.gift, .mics-notification.success").forEach((t => {

        t.querySelector(".notification-message")?.textContent.includes("sent") && t.remove()

      }))

    }

    const n = `${e}_${t}`;

    if ("gift" !== e && !t.includes("sent")) {

      if (s.has(n)) return null;

      s.add(n), setTimeout((() => s.delete(n)), 2e3)

    }

    const a = document.createElement("div");

    a.className = `mics-notification ${e}`;

    let r =

      `\n\t\t\t<button class="notification-close">&times;</button>\n\t\t\t${i.title?`<div class="notification-title">${i.title}</div>`:""}\n\t\t\t<div class="notification-message">${t}</div>\n\t\t`;

    return i.actions && (r += '<div class="notification-actions">', i.actions.forEach((t => {

      r += `<button class="notification-btn ${t.type||""}" onclick="${t.onclick}">${t.text}</button>`

    })), r += "</div>"), a.innerHTML = r, a.querySelector(".notification-close").onclick = () => {

      a.style.transform = "translateX(100%)", a.style.opacity = "0", setTimeout((() => {

        a.parentNode && a.parentNode.removeChild(a)

      }), 300)

    }, o.appendChild(a), i.persistent || setTimeout((() => {

      a.parentNode && a.querySelector(".notification-close").click()

    }), i.duration || 4e3), a

  };

  const a = {

    lastWinnerRequest: 0,

    lastStateChange: 0,

    canDetermineWinner: function() {

      const t = Date.now();

      return !(t - this.lastWinnerRequest < 2e3) && (this.lastWinnerRequest = t, !0)

    },

    canChangeState: function() {

      const t = Date.now();

      return !(t - this.lastStateChange < 2e3) && (this.lastStateChange = t, !0)

    }

  };



  function r(t) {

    C("[BigGift] Showing gift overlay:", t);

    const e = document.getElementById("bigGiftOverlay");

    if (!e) return void C("[BigGift] Overlay element not found!");

    const i = e.querySelector(".big-gift-card");

    if (!i) return void C("[BigGift] Card element not found!");

    const n = document.getElementById("bigGiftImage"),

      o = document.getElementById("bigGiftSender"),

      s = document.getElementById("bigGiftTitle"),

      a = document.getElementById("bigGiftValue").querySelector("span"),

      r = document.getElementById("bigGiftReceiver"),

      c = document.getElementById("bigGiftQuantity"),

      d = t.total_cost || t.gift_cost * (t.quantity || 1),

      l = resolveGiftImage(t.gift_image),

      h = Boolean(t.is_big_gift),

      u = h ? 50 : 18,

      g = h ? 30 : 10;

    n.src = l, o.textContent = t.sender_name, s.textContent = t.gift_title, a.textContent = d.toLocaleString(), t.quantity && t.quantity > 1 ? (c.textContent = `x${t.quantity}`, c.style.display = "inline-block") : c.style.display = "none";

    let p = "Player";

    if (window.battleProgress && window.battleProgress.players) {

      const e = window.battleProgress.players.find((e => e.id == t.target_player_id));

      e && (p = e.name)

    }

    r.textContent = `→ ${p}`, e.classList.add("active"), setTimeout((() => {

        i.classList.add("show")

      }), 50),

      function() {

        const t = document.getElementById("bigGiftParticles");

        if (!t) return;

        t.innerHTML = "";

        for (let e = 0; e < u; e++) {

          const i = document.createElement("div");

          i.className = "gift-particle";

          const n = 2 * Math.PI * e / u,

            o = 50 + 80 * Math.random(),

            s = Math.cos(n) * o + window.innerWidth / 2,

            a = Math.sin(n) * o + window.innerHeight / 2;

          i.style.left = s + "px", i.style.top = a + "px", i.style.setProperty("--x-offset", (h ? 400 : 220) * (Math.random() - .5) + "px"), i.style.animationDelay = .5 * Math.random() + "s";

          const r = ["#ffd700", "#ff6b6b", "#4facfe", "#a8edea", "#fed6e3"];

          i.style.background = r[Math.floor(Math.random() * r.length)], t.appendChild(i)

        }

      }(),

      function() {

        const t = document.getElementById("bigGiftSparkles");

        if (!t) return;

        t.innerHTML = "";

        for (let e = 0; e < g; e++) {

          const e = document.createElement("div");

          e.className = "sparkle", e.style.left = 100 * Math.random() + "%", e.style.top = 100 * Math.random() + "%", e.style.setProperty("--sparkle-x", 200 * (Math.random() - .5) + "px"), e.style.setProperty("--sparkle-y", 200 * (Math.random() - .5) + "px"), e.style.animationDelay = 2 * Math.random() + "s", t.appendChild(e)

        }

      }(), setTimeout((() => {

        i.classList.remove("show"), setTimeout((() => {

          e.classList.remove("active");

          const t = document.getElementById("bigGiftParticles"),

            i = document.getElementById("bigGiftSparkles");

          t && (t.innerHTML = ""), i && (i.innerHTML = "")

        }), 300)

      }), h ? 4e3 : 2500)

  }



  function c() {

    let t = document.getElementById("entry-notification-container");

    t || (t = document.createElement("div"), t.id = "entry-notification-container", document.body.appendChild(t), C(

      "[EntryNotification] Container created"));

    const e = d();

    return t.style.cssText =

      `\n\t\t\tposition: absolute;\n\t\t\tz-index: 9;\n\t\t\ttop: ${e}px;\n\t\t\tleft: 0;\n\t\t\tright: 0;\n\t\t\twidth: 100%;\n\t\t\tdisplay: flex;\n\t\t\tjustify-content: center;\n\t\t\tpointer-events: none;\n\t\t\toverflow: hidden;\n\t\t\ttransition: top 0.3s ease;\n\t\t`,

      t

  }



  function d() {

    let t = 60;

    const e = document.getElementById("room_mic_ui"),

      i = e && "none" !== e.style.display && e.offsetHeight > 0 && "none" !== window.getComputedStyle(e).display,

      n = document.getElementById("battleProgressBar");

    if (n && "none" !== n.style.display && n.offsetHeight > 0 && "none" !== window.getComputedStyle(n).display) {

      t = n.offsetTop + n.offsetHeight + 25, C("[EntryNotification] Positioning below battle UI at:", t)

    } else if (i) {

      t = e.offsetTop + e.offsetHeight + 25, C("[EntryNotification] Positioning below mic UI at:", t)

    } else t = 60, C("[EntryNotification] Using default position (no UI visible) at:", t);

    return t

  }



  function l(t, o, s, a, r) {

    if (function(t) {

        const n = `entry_${t}_`;

        for (let t of e)

          if (t.startsWith(n)) {

            const n = parseInt(t.split("_")[2]);

            if (Date.now() - n < i) return !0;

            e.delete(t)

      } return !1

    }(t)) return void C("[EntryNotification] Skipping duplicate for:", t);

    const storageKey = "mic_stage_entry_seen",
      normalizedName = "string" == typeof t ? t.trim().toLowerCase() : "";
    let storageRoomKey = "global",
      entrySeenState = null,
      roomStore = null,
      shouldPersist = !1;

    if (normalizedName && "undefined" != typeof sessionStorage) {

      const now = Date.now();

      try {

        storageRoomKey = "function" == typeof k ? k(M || room_id || storageRoomKey) : M || room_id || storageRoomKey

      } catch (t) {

        storageRoomKey = M || room_id || storageRoomKey

      }

      storageRoomKey = String(storageRoomKey || "global");

      try {

        const t = sessionStorage.getItem(storageKey);

        entrySeenState = t ? JSON.parse(t) : {}

      } catch (t) {

        entrySeenState = {}

      }

      roomStore = entrySeenState[storageRoomKey] && "object" == typeof entrySeenState[storageRoomKey] ? entrySeenState[

        storageRoomKey] : {};

      const lastSeen = roomStore[normalizedName],

        ttl = 3e5;

      if (lastSeen && now - lastSeen < ttl) return void C("[EntryNotification] Skipping stored entry for:",

        normalizedName);

      roomStore[normalizedName] = now;

      if (Object.keys(roomStore).length > 60) {

        const t = {};

        Object.entries(roomStore).sort(((n, o) => o[1] - n[1])).slice(0, 60).forEach((([n, o]) => {

          t[n] = o

        })), roomStore = t

      }

      entrySeenState[storageRoomKey] = roomStore;
      shouldPersist = !0

    }

    n(t);

    const entryContainer = c(),

      notificationEl = document.createElement("div");

    notificationEl.className = "entry-notification-slide-in";
    notificationEl.style.cssText =
      "\n\t\t\tdisplay: flex;\n\t\t\tjustify-content: center;\n\t\t\tmargin-bottom: 10px;\n\t\t\twidth: fit-content;\n\t\t\tmargin-left: auto;\n\t\t\tmargin-right: auto;\n\t\t";

    const h = "\u0627\u0646\u0636\u0645 \u0627\u0644\u0649 \u0627\u0644\u063a\u0631\u0641\u0629",

      u = a ? "" : `<span class="entry-sub">${sanitizeHtml(h)}</span>`,

      defaultImage = "default_images/notification/default.svg";

    let effectSrc = "string" == typeof o ? o.trim() : "";

    effectSrc ? (/^(?:https?:)?\/\//i.test(effectSrc) || effectSrc.startsWith("data:") || effectSrc.startsWith("/") || effectSrc.startsWith("default_images/") || effectSrc.includes("/") || (effectSrc = `default_images/assets/entry/${effectSrc}`)) : effectSrc = defaultImage;

    let avatarSrc = "string" == typeof r ? r.trim() : "";

    avatarSrc && (/^(?:https?:)?\/\//i.test(avatarSrc) || avatarSrc.startsWith("data:") || avatarSrc.startsWith("/") || avatarSrc.startsWith("default_images/") || avatarSrc.includes("/") || (avatarSrc = `upload/${avatarSrc}`));

    const imageSrc = sanitizeHtml(avatarSrc || effectSrc || defaultImage),

      safeName = sanitizeHtml(t || ""),

      sanitizedClass = "string" == typeof s ? sanitizeHtml(s.replace(/"/g, "")) : "";

    notificationEl.innerHTML =

      `\n\t\t\t<div class="entry-notification-card">\n\t\t\t\t<img src="${imageSrc}" alt="${safeName}" class="entry-image">\n\t\t\t\t<div class="entry-text ${sanitizedClass}">\n\t\t\t\t\t<span style="overflow: hidden; text-overflow: ellipsis; min-width: 0;">${safeName}</span>\n\t\t\t\t\t${u}\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t`,

      entryContainer.appendChild(notificationEl);
      setTimeout((() => {

        notificationEl.parentNode && (notificationEl.classList.remove("entry-notification-slide-in"), notificationEl.classList.add(

          "entry-notification-slide-out"), setTimeout((() => {

          if (notificationEl.parentNode && notificationEl.parentNode.removeChild(notificationEl), 0 === entryContainer.children.length) {

            const t = d();

            entryContainer.style.top = t + "px"

          }

        }), 500))

      }), 5e3);

      if (shouldPersist)

        try {

          sessionStorage.setItem(storageKey, JSON.stringify(entrySeenState))

        } catch (t) {

          C("[EntryNotification] Failed to persist seen state:", t)

        }

      C("[EntryNotification] Shown for:", t)

  }

  window.RPSGame = new class {

    constructor() {

      this.currentGame = null, this.currentInvite = null, this.inviteTimer = null, this.init()

    }

    init() {

      if (!document.getElementById("rpsGameModal")) {

        const t =

          '\n\t\t\t\t<div id="rpsGameModal" class="mic-modal-overlay" style="display: none;">\n\t\t\t\t\t<div class="mic-modal-container rps-game-container">\n\t\t\t\t\t\t<div class="mic-modal-header">\n\t\t\t\t\t\t\t<h3 id="rpsGameTitle">Rock Paper Scissors</h3>\n\t\t\t\t\t\t\t<div class="xo-header-controls">\n\t\t\t\t\t\t\t\t<button class="xo-minimize-btn" onclick="RPSGame.toggleMinimize()" title="Minimize">\n\t\t\t\t\t\t\t\t\t<i class="fa fa-minus" id="rpsMinimizeIcon"></i>\n\t\t\t\t\t\t\t\t</button>\n\t\t\t\t\t\t\t\t<button class="mic-modal-close" onclick="RPSGame.close()">&times;</button>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<div class="mic-modal-content" id="rpsGameContent">\n\t\t\t\t\t\t\t<div id="rpsGameBody" class="rps-game-body">\n\t\t\t\t\t\t\t\t\x3c!-- Game content here --\x3e\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t\t\n\t\t\t\t<div id="rpsInviteModal" class="mic-modal-overlay" style="display: none;">\n\t\t\t\t\t<div class="mic-modal-container rps-invite-container">\n\t\t\t\t\t\t<div class="mic-modal-header">\n\t\t\t\t\t\t\t<h3>🎮 RPS Challenge</h3>\n\t\t\t\t\t\t\t<button class="mic-modal-close" onclick="RPSGame.closeInvite()">&times;</button>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<div class="mic-modal-content">\n\t\t\t\t\t\t\t<div class="rps-invite-content">\n\t\t\t\t\t\t\t\t<div class="rps-invite-text">\n\t\t\t\t\t\t\t\t\t<p><strong id="rpsInviteUserName">User</strong> challenged you!</p>\n\t\t\t\t\t\t\t\t\t<p class="rps-invite-bet">Bet: <span id="rpsInviteBet">100</span> points</p>\n\t\t\t\t\t\t\t\t\t<p class="rps-invite-rounds">Best of <span id="rpsInviteRounds">1</span></p>\n\t\t\t\t\t\t\t\t\t<p class="rps-invite-timer">Expires in: <span id="rpsInviteTimer">30</span>s</p>\n\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t\t<div class="rps-invite-actions">\n\t\t\t\t\t\t\t\t\t<button class="mic-btn mic-btn-success" onclick="RPSGame.acceptInvite()">Accept</button>\n\t\t\t\t\t\t\t\t\t<button class="mic-btn mic-btn-danger" onclick="RPSGame.declineInvite()">Decline</button>\n\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t';

        document.body.insertAdjacentHTML("beforeend", t)

      }

      this.setupSocketListeners()

    }

    setupSocketListeners() {

      window.msio ? (window.msio.off("rps_invite_received"), window.msio.off("rps_invite_declined"), window.msio

        .off("rps_invite_expired"), window.msio.off("rps_game_started"), window.msio.off("rps_opponent_chose"),

        window.msio.off("rps_round_result"), window.msio.off("rps_next_round"), window.msio.off("rps_game_over"),

        window.msio.on("rps_invite_received", (t => {

          this.showInvite(t)

        })), window.msio.on("rps_invite_declined", (t => {

          showNotify(`${t.declined_by} declined your challenge`, "warning")

        })), window.msio.on("rps_invite_expired", (t => {

          this.closeInvite(), showNotify("Challenge expired", "warning")

        })), window.msio.on("rps_game_started", (t => {

          this.closeInvite(), this.startGame(t)

        })), window.msio.on("rps_opponent_chose", (t => {

          this.opponentChose()

        })), window.msio.on("rps_round_result", (t => {

          this.showRoundResult(t)

        })), window.msio.on("rps_next_round", (t => {

          this.nextRound(t)

        })), window.msio.on("rps_game_over", (t => {

          setTimeout((() => {

            this.gameOver(t)

          }), 200)

        }))) : setTimeout((() => this.setupSocketListeners()), 1e3)

    }

    showInvite(t) {

      this.currentInvite = t, document.getElementById("rpsInviteUserName").textContent = t.from_user_name, document

        .getElementById("rpsInviteBet").textContent = t.bet_amount, document.getElementById("rpsInviteRounds")

        .textContent = t.max_rounds;

      let e = 30;

      this.updateInviteTimer(e), this.inviteTimer = setInterval((() => {

          e--, this.updateInviteTimer(e), e <= 0 && this.closeInvite()

        }), 1e3), document.body.classList.add("modal-open"), document.getElementById("rpsInviteModal").style

        .display = "flex"

    }

    updateInviteTimer(t) {

      const e = document.getElementById("rpsInviteTimer");

      e.textContent = t, e.style.color = t <= 10 ? "#ff6b6b" : "#55f370"

    }

    closeInvite() {

      this.inviteTimer && (clearInterval(this.inviteTimer), this.inviteTimer = null), this.currentInvite = null,

        document.getElementById("rpsInviteModal").style.display = "none", document.body.classList.remove(

          "modal-open")

    }

    acceptInvite() {

      this.currentInvite && window.msio.emit("rps_invite_response", {

        invite_id: this.currentInvite.invite_id,

        accepted: !0

      }, (t => {

        t && t.error && (showNotify(t.error, "error"), this.closeInvite())

      }))

    }

    declineInvite() {

      this.currentInvite && (window.msio.emit("rps_invite_response", {

        invite_id: this.currentInvite.invite_id,

        accepted: !1

      }), this.closeInvite())

    }

    startGame(t) {

      this.currentGame = {

          game_id: t.game_id,

          opponent_name: t.opponent_name,

          bet_amount: t.bet_amount,

          max_rounds: t.max_rounds,

          current_round: 1,

          my_score: 0,

          opponent_score: 0,

          my_choice: null,

          opponent_chose: !1

        }, this.renderGame(), document.body.classList.add("modal-open"), document.getElementById("rpsGameModal")

        .style.display = "flex", showNotify("Game started! Make your choice", "success")

    }

    renderGame() {

      const t = `Round ${this.currentGame.current_round}/${this.currentGame.max_rounds}`;

      document.getElementById("rpsGameTitle").textContent = t;

      const e =

        `\n\t\t\t<div class="rps-game-info">\n\t\t\t\t<div class="rps-scores">\n\t\t\t\t\t<div class="rps-score-item">\n\t\t\t\t\t\t<span class="rps-score-label">You</span>\n\t\t\t\t\t\t<span class="rps-score-value">${this.currentGame.my_score}</span>\n\t\t\t\t\t</div>\n\t\t\t\t\t<div class="rps-score-divider">vs</div>\n\t\t\t\t\t<div class="rps-score-item">\n\t\t\t\t\t\t<span class="rps-score-label">${this.currentGame.opponent_name}</span>\n\t\t\t\t\t\t<span class="rps-score-value">${this.currentGame.opponent_score}</span>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t\t<div class="rps-bet-display">\n\t\t\t\t\t<i class="fa fa-trophy"></i> ${this.currentGame.bet_amount} points\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="rps-choices" id="rpsChoices">\n\t\t\t\t<div class="rps-choice ${"rock"===this.currentGame.my_choice?"selected":""}" \n\t\t\t\t\t onclick="RPSGame.makeChoice('rock')" data-choice="rock">\n\t\t\t\t\t<div class="rps-choice-icon">✊</div>\n\t\t\t\t\t<div class="rps-choice-name">Rock</div>\n\t\t\t\t</div>\n\t\t\t\t<div class="rps-choice ${"paper"===this.currentGame.my_choice?"selected":""}" \n\t\t\t\t\t onclick="RPSGame.makeChoice('paper')" data-choice="paper">\n\t\t\t\t\t<div class="rps-choice-icon">✋</div>\n\t\t\t\t\t<div class="rps-choice-name">Paper</div>\n\t\t\t\t</div>\n\t\t\t\t<div class="rps-choice ${"scissors"===this.currentGame.my_choice?"selected":""}" \n\t\t\t\t\t onclick="RPSGame.makeChoice('scissors')" data-choice="scissors">\n\t\t\t\t\t<div class="rps-choice-icon">✌️</div>\n\t\t\t\t\t<div class="rps-choice-name">Scissors</div>\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="rps-status" id="rpsStatus">\n\t\t\t\t${this.currentGame.my_choice?this.currentGame.opponent_chose?"Waiting for reveal...":"Waiting for opponent...":"Choose your move!"}\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="rps-game-actions">\n\t\t\t\t<button class="mic-btn mic-btn-danger" onclick="RPSGame.forfeit()">\n\t\t\t\t\t<i class="fa fa-flag"></i> Forfeit\n\t\t\t\t</button>\n\t\t\t</div>\n\t\t`;

      document.getElementById("rpsGameBody").innerHTML = e

    }

    makeChoice(t) {

      this.currentGame.my_choice ? showNotify("You already made your choice!", "warning") : (this.currentGame

        .my_choice = t, this.renderGame(), window.msio.emit("rps_submit_choice", {

          game_id: this.currentGame.game_id,

          choice: t

        }, (t => {

          t && t.error && (showNotify(t.error, "error"), this.currentGame.my_choice = null, this.renderGame())

        })))

    }

    opponentChose() {

      this.currentGame.opponent_chose = !0, this.renderGame()

    }

    getMyUserId() {

      return Number("undefined" != typeof user_id ? user_id : window.user_id || 0)

    }

    normalizePayload(t) {

      if (!t || "object" != typeof t) return t;

      const e = {

          ...t

        },

        i = this.getMyUserId(),

        n = Number(e.player1_user_id || e.player1_id || 0),

        o = Number(e.player2_user_id || e.player2_id || 0);

      if (i && o && i === o && i !== n) {

        const t = e.player1_choice;

        e.player1_choice = e.player2_choice, e.player2_choice = t;

        const s = e.player1_score;

        e.player1_score = e.player2_score, e.player2_score = s;

        const a = e.player1_user_id;

        e.player1_user_id = e.player2_user_id, e.player2_user_id = a

      }

      return e

    }

    showRoundResult(t) {

      const e = this.normalizePayload(t),

        i = e.player1_choice || e.player2_choice || "-",

        n = e.player2_choice || e.player1_choice || "-";

      this.currentGame.my_score = e.player1_score, this.currentGame.opponent_score = e.player2_score;

      const o = Number(e.round_winner || 0),

        s = this.getMyUserId();

      let a = "",

        r = "";

      o ? o === s ? (a = "You Win This Round!", r = "win") : (a = "You Lose This Round", r = "lose") : (a =

        "It's a Draw!", r = "draw");

      const c = {

          rock: "✊",

          paper: "✋",

          scissors: "✌️"

        },

        l =

        `\n\t\t\t<div class="rps-game-info">\n\t\t\t\t<div class="rps-scores">\n\t\t\t\t\t<div class="rps-score-item">\n\t\t\t\t\t\t<span class="rps-score-label">You</span>\n\t\t\t\t\t\t<span class="rps-score-value">${this.currentGame.my_score}</span>\n\t\t\t\t\t</div>\n\t\t\t\t\t<div class="rps-score-divider">vs</div>\n\t\t\t\t\t<div class="rps-score-item">\n\t\t\t\t\t\t<span class="rps-score-label">${this.currentGame.opponent_name}</span>\n\t\t\t\t\t\t<span class="rps-score-value">${this.currentGame.opponent_score}</span>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="rps-result-reveal">\n\t\t\t\t<div class="rps-reveal-choice">\n\t\t\t\t\t<div class="rps-reveal-label">You chose</div>\n\t\t\t\t\t<div class="rps-reveal-icon">${c[i]||"❔"}</div>\n\t\t\t\t\t<div class="rps-reveal-name">${i}</div>\n\t\t\t\t</div>\n\t\t\t\t<div class="rps-reveal-vs">VS</div>\n\t\t\t\t<div class="rps-reveal-choice">\n\t\t\t\t\t<div class="rps-reveal-label">Opponent chose</div>\n\t\t\t\t\t<div class="rps-reveal-icon">${c[n]||"❔"}</div>\n\t\t\t\t\t<div class="rps-reveal-name">${n}</div>\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="rps-round-result ${r}">\n\t\t\t\t${a}\n\t\t\t</div>\n\t\t`;

      document.getElementById("rpsGameBody").innerHTML = l

    }

    nextRound(t) {

      const e = Number(t.round || t.next_round || this.currentGame.current_round + 1);

      this.currentGame.current_round = e, this.currentGame.my_choice = null, this.currentGame

        .opponent_chose = !1, showNotify(`Round ${e} - Make your choice!`, "info"), this.renderGame()

    }

    gameOver(t) {

      const e = this.normalizePayload(t),

        i = `${e.player1_score} - ${e.player2_score}`,

        n = "win" === t.result || "draw" === t.result,

        o = () => {

          let e = "",

            n = "";

          "draw" === t.result ? (e = "Draw", n =

              `\n\t\t\t\t<div class="rps-result-screen rps-draw">\n\t\t\t\t\t<div class="rps-sparkles"></div>\n\t\t\t\t\t<div class="rps-result-icon">\n\t\t\t\t\t\t<i class="fa fa-handshake-o"></i>\n\t\t\t\t\t</div>\n\t\t\t\t\t<h2>It's a Draw!</h2>\n\t\t\t\t\t<p class="rps-result-message">Final Score: ${i}</p>\n\t\t\t\t\t<div class="rps-result-amount">\n\t\t\t\t\t\t<i class="fa fa-refresh"></i>\n\t\t\t\t\t\t<span>Bet Refunded: ${this.currentGame.bet_amount} points</span>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t`

              ) : "forfeit" === t.result ? t.winner_id == user_id ? (e = "Victory!", i =

              `\n\t\t\t\t\t<div class="rps-result-screen rps-win">\n\t\t\t\t\t\t<div class="rps-sparkles"></div>\n\t\t\t\t\t\t<div class="rps-result-icon">\n\t\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<h2>You Win!</h2>\n\t\t\t\t\t\t<p class="rps-result-message">${t.loser_name} forfeited</p>\n\t\t\t\t\t\t<div class="rps-result-amount rps-win-amount">\n\t\t\t\t\t\t\t<i class="fa fa-plus-circle"></i>\n\t\t\t\t\t\t\t<span>+${t.winnings} points</span>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

              ) : (e = "Defeat", i =

              `\n\t\t\t\t\t<div class="rps-result-screen rps-lose">\n\t\t\t\t\t\t<div class="rps-result-icon">\n\t\t\t\t\t\t\t<i class="fa fa-flag"></i>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<h2>You Forfeited</h2>\n\t\t\t\t\t\t<p class="rps-result-message">Better luck next time</p>\n\t\t\t\t\t\t<div class="rps-result-amount rps-lose-amount">\n\t\t\t\t\t\t\t<i class="fa fa-minus-circle"></i>\n\t\t\t\t\t\t\t<span>-${this.currentGame.bet_amount} points</span>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

              ) : "opponent_disconnected" === t.result ? (e = "Victory!", i =

              `\n\t\t\t\t<div class="rps-result-screen rps-win">\n\t\t\t\t\t<div class="rps-sparkles"></div>\n\t\t\t\t\t<div class="rps-result-icon">\n\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t</div>\n\t\t\t\t\t<h2>You Win!</h2>\n\t\t\t\t\t<p class="rps-result-message">Opponent disconnected</p>\n\t\t\t\t\t<div class="rps-result-amount rps-win-amount">\n\t\t\t\t\t\t<i class="fa fa-plus-circle"></i>\n\t\t\t\t\t\t<span>+${t.winnings} points</span>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t`

              ) : t.winner_id == user_id ? (e = "Victory!", i =

              `\n\t\t\t\t\t<div class="rps-result-screen rps-win">\n\t\t\t\t\t\t<div class="rps-sparkles"></div>\n\t\t\t\t\t\t<div class="rps-result-icon">\n\t\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<h2>You Win!</h2>\n\t\t\t\t\t\t<p class="rps-result-message">Final Score: ${i}</p>\n\t\t\t\t\t\t<div class="rps-result-amount rps-win-amount">\n\t\t\t\t\t\t\t<i class="fa fa-plus-circle"></i>\n\t\t\t\t\t\t\t<span>+${t.winnings} points</span>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

              ) : (e = "Defeat", i =

              `\n\t\t\t\t\t<div class="rps-result-screen rps-lose">\n\t\t\t\t\t\t<div class="rps-result-icon">\n\t\t\t\t\t\t\t<i class="fa fa-times-circle"></i>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<h2>You Lost</h2>\n\t\t\t\t\t\t<p class="rps-result-message">Final Score: ${i}</p>\n\t\t\t\t\t\t<div class="rps-result-amount rps-lose-amount">\n\t\t\t\t\t\t\t<i class="fa fa-minus-circle"></i>\n\t\t\t\t\t\t\t<span>-${this.currentGame.bet_amount} points</span>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

              ), i +=

            '\n\t\t\t<div class="rps-result-actions">\n\t\t\t\t<button class="mic-btn mic-btn-primary" onclick="RPSGame.close()">\n\t\t\t\t\t<i class="fa fa-check"></i> Close\n\t\t\t\t</button>\n\t\t\t</div>\n\t\t',

            document.getElementById("rpsGameBody").innerHTML = i, document.getElementById("rpsGameTitle")

            .textContent = e, t.winner_id != user_id && "draw" !== t.result || setTimeout((() => this

              .createSparkles()), 100)

        };

      n ? setTimeout((() => {

        o()

      }), 3500) : o()

    }

    createSparkles() {

      const t = document.querySelector(".rps-sparkles");

      if (t)

        for (let e = 0; e < 20; e++) {

          const e = document.createElement("div");

          e.className = "sparkle", e.style.left = 100 * Math.random() + "%", e.style.top = 100 * Math.random() +

            "%", e.style.animationDelay = 2 * Math.random() + "s", e.innerHTML = "✨", t.appendChild(e)

        }

    }

    forfeit() {

      confirm("Are you sure you want to forfeit? You will lose your bet.") && window.msio.emit("rps_forfeit", {

        game_id: this.currentGame.game_id

      })

    }

    toggleMinimize() {

      const t = document.querySelector(".rps-game-container"),

        e = document.getElementById("rpsGameContent"),

        i = document.getElementById("rpsMinimizeIcon"),

        n = document.getElementById("rpsGameModal");

      t.classList.contains("rps-minimized") ? (t.classList.remove("rps-minimized"), e.style.display = "block", i

          .className = "fa fa-minus", n.style.backgroundColor = "rgba(0, 0, 0, 0.5)", n.style.pointerEvents = "all"

          ) : (t.classList.add("rps-minimized"), e.style.display = "none", i.className = "fa fa-plus", n.style

          .backgroundColor = "transparent", n.style.pointerEvents = "none", t.style.pointerEvents = "all")

    }

    close() {

      this.currentGame = null, document.getElementById("rpsGameModal").style.display = "none", document.body

        .classList.remove("modal-open")

    }

  };

  window.XOGame = new class {

    constructor() {

      this.currentGame = null, this.mySymbol = null, this.isMyTurn = !1, this.init()

    }

    init() {

      if (!document.getElementById("xoGameModal")) {

        const t =

          '\n\t\t\t\t\t<div id="xoGameModal" class="mic-modal-overlay" style="display: none;">\n\t\t\t\t\t\t<div class="mic-modal-container xo-game-container">\n\t\t\t\t\t\t\t<div class="mic-modal-header">\n\t\t\t\t\t\t\t\t<h3 id="xoGameTitle">Tic-Tac-Toe</h3>\n\t\t\t\t\t\t\t\t<div class="xo-header-controls">\n\t\t\t\t\t\t\t\t\t<button class="xo-minimize-btn" onclick="XOGame.toggleMinimize()" title="Minimize">\n\t\t\t\t\t\t\t\t\t\t<i class="fa fa-minus" id="xoMinimizeIcon"></i>\n\t\t\t\t\t\t\t\t\t</button>\n\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="mic-modal-content" id="xoGameContent">\n\t\t\t\t\t\t\t\t<div id="xoGameBody" class="xo-game-body">\n\t\t\t\t\t\t\t\t\t\x3c!-- Game content here --\x3e\n\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t\t\n\t\t\t\t\t<div id="xoInviteModal" class="mic-modal-overlay" style="display: none;">\n\t\t\t\t\t\t<div class="mic-modal-container xo-invite-container">\n\t\t\t\t\t\t\t<div class="mic-modal-header">\n\t\t\t\t\t\t\t\t<h3>🎮 Game Invitation</h3>\n\t\t\t\t\t\t\t\t<button class="mic-modal-close" onclick="XOGame.closeInvite()">&times;</button>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="mic-modal-content">\n\t\t\t\t\t\t\t\t<div class="xo-invite-content">\n\t\t\t\t\t\t\t\t\t<div class="xo-invite-text">\n\t\t\t\t\t\t\t\t\t\t<p><strong id="xoInviteUserName">User</strong> challenged you to Tic-Tac-Toe!</p>\n\t\t\t\t\t\t\t\t\t\t<p class="xo-invite-bet">Bet Amount: <span id="xoInviteBet">100</span> points</p>\n\t\t\t\t\t\t\t\t\t\t<p class="xo-invite-timer">Expires in: <span id="xoInviteTimer">30</span>s</p>\n\t\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t\t\t<div class="xo-invite-actions">\n\t\t\t\t\t\t\t\t\t\t<button class="mic-btn mic-btn-success" onclick="XOGame.acceptInvite()">Accept</button>\n\t\t\t\t\t\t\t\t\t\t<button class="mic-btn mic-btn-danger" onclick="XOGame.declineInvite()">Decline</button>\n\t\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t';

        document.body.insertAdjacentHTML("beforeend", t)

      }

      this.setupSocketListeners()

    }

    toggleMinimize() {

      const t = document.querySelector(".xo-game-container"),

        e = document.getElementById("xoGameContent"),

        i = document.getElementById("xoMinimizeIcon"),

        n = document.getElementById("xoGameModal");

      t.classList.contains("xo-minimized") ? (t.classList.remove("xo-minimized"), e.style.display = "block", i

        .className = "fa fa-minus", n.style.backgroundColor = "rgba(0, 0, 0, 0.5)") : (t.classList.add(

          "xo-minimized"), e.style.display = "none", i.className = "fa fa-plus", n.style.backgroundColor =

        "transparent", n.style.pointerEvents = "none", t.style.pointerEvents = "all")

    }

    setupSocketListeners() {

      window.msio ? (window.msio.off("xo_invite_received"), window.msio.off("xo_invite_declined"), window.msio.off(

          "xo_invite_expired"), window.msio.off("xo_game_started"), window.msio.off("xo_opponent_moved"), window

        .msio.off("xo_game_over"), window.msio.on("xo_invite_received", (t => {

          console.log("[XO_GAME] Invite received:", t), this.showInvite(t)

        })), window.msio.on("xo_invite_declined", (t => {

          console.log("[XO_GAME] Invite declined:", t), showNotify(

            `${t.declined_by} declined your game invitation`, "warning")

        })), window.msio.on("xo_invite_expired", (t => {

          console.log("[XO_GAME] Invite expired:", t), this.closeInvite(), showNotify(

            "Game invitation expired", "warning")

        })), window.msio.on("xo_game_started", (t => {

          console.log("[XO_GAME] Game started:", t), this.closeInvite(), this.startGame(t)

        })), window.msio.on("xo_opponent_moved", (t => {

          console.log("[XO_GAME] Opponent moved:", t), this.updateBoard(t)

        })), window.msio.on("xo_game_over", (t => {

          console.log("[XO_GAME] !!!!! GAME OVER EVENT RECEIVED !!!!!", t), console.log(

              "[XO_GAME] Current user_id:", user_id), console.log("[XO_GAME] Winner ID:", t.winner_id),

            console.log("[XO_GAME] Is winner?", t.winner_id == user_id), setTimeout((() => {

              this.gameOver(t)

            }), 200)

        })), console.log("[XO_GAME] Socket listeners set up successfully")) : setTimeout((() => this

        .setupSocketListeners()), 1e3)

    }

    showInvite(t) {

      this.currentInvite = t, document.getElementById("xoInviteUserName").textContent = t.from_user_name, document

        .getElementById("xoInviteBet").textContent = t.bet_amount;

      let e = 30;

      this.updateInviteTimer(e), this.inviteTimer = setInterval((() => {

          e--, this.updateInviteTimer(e), e <= 0 && this.closeInvite()

        }), 1e3), document.body.classList.add("modal-open"), document.getElementById("xoInviteModal").style

        .display = "flex"

    }

    updateInviteTimer(t) {

      const e = document.getElementById("xoInviteTimer");

      e.textContent = t, e.style.color = t <= 10 ? "#ff6b6b" : "#55f370"

    }

    closeInvite() {

      this.inviteTimer && (clearInterval(this.inviteTimer), this.inviteTimer = null), this.currentInvite = null,

        document.getElementById("xoInviteModal").style.display = "none", document.body.classList.remove(

          "modal-open")

    }

    acceptInvite() {

      this.currentInvite && window.msio.emit("xo_invite_response", {

        invite_id: this.currentInvite.invite_id,

        accepted: !0

      }, (t => {

        t && t.error && (showNotify(t.error, "error"), this.closeInvite())

      }))

    }

    declineInvite() {

      this.currentInvite && (window.msio.emit("xo_invite_response", {

        invite_id: this.currentInvite.invite_id,

        accepted: !1

      }), this.closeInvite())

    }

    startGame(t) {

      this.currentGame = {

          game_id: t.game_id,

          my_symbol: t.your_symbol,

          opponent_name: t.opponent_name,

          bet_amount: t.bet_amount,

          board: Array(9).fill(null)

        }, this.mySymbol = t.your_symbol, this.isMyTurn = t.your_turn, this.renderGame(), document.body.classList

        .add("modal-open"), document.getElementById("xoGameModal").style.display = "flex", showNotify(

          `Game started! You are ${this.mySymbol}`, "success")

    }

    renderGame() {

      const t = `Tic-Tac-Toe - You (${this.mySymbol}) vs ${this.currentGame.opponent_name}`;

      document.getElementById("xoGameTitle").textContent = t;

      const e = this.isMyTurn ? '<span style="color: #2ecc71;">Your Turn</span>' :

        '<span style="color: #e74c3c;">Opponent\'s Turn</span>',

        i =

        `\n\t\t\t<div class="xo-game-info">\n\t\t\t\t<div class="xo-bet-display">\n\t\t\t\t\t<i class="fa fa-trophy"></i> Bet: ${this.currentGame.bet_amount} points\n\t\t\t\t</div>\n\t\t\t\t<div class="xo-turn-display">${e}</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="xo-board" id="xoBoard">\n\t\t\t\t${this.currentGame.board.map(((t,e)=>`\n\t\t\t\t\t<div class="xo-cell ${t?"filled":""}" \n\t\t\t\t\t\t data-position="${e}"\n\t\t\t\t\t\t onclick="XOGame.makeMove(${e})">\n\t\t\t\t\t\t<span class="xo-mark ${"X"===t?"xo-x":"O"===t?"xo-o":""}">${t||""}</span>\n\t\t\t\t\t</div>\n\t\t\t\t`)).join("")}\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="xo-game-actions">\n\t\t\t\t<button class="mic-btn mic-btn-danger" onclick="XOGame.forfeit()">\n\t\t\t\t\t<i class="fa fa-flag"></i> Forfeit\n\t\t\t\t</button>\n\t\t\t</div>\n\t\t`;

      document.getElementById("xoGameBody").innerHTML = i

    }

    makeMove(t) {

      this.isMyTurn ? null === this.currentGame.board[t] ? window.msio.emit("xo_make_move", {

        game_id: this.currentGame.game_id,

        position: t

      }, (t => {

        t && t.error ? showNotify(t.error, "error") : t && t.success && (this.currentGame.board = t.board,

          this.isMyTurn = t.your_turn, this.renderGame())

      })) : showNotify("Cell already taken!", "warning") : showNotify("Not your turn!", "warning")

    }

    updateBoard(t) {

      this.currentGame.board = t.board, this.isMyTurn = t.your_turn, this.renderGame()

    }

    gameOver(t) {

      console.log("[XO_GAME] Game over received:", t);

      let e = "",

        i = "";

      "draw" === t.result ? (i = "Draw", e =

          `\n\t\t\t\t\t<div class="xo-result-screen xo-draw">\n\t\t\t\t\t\t<div class="xo-sparkles"></div>\n\t\t\t\t\t\t<div class="xo-result-icon">\n\t\t\t\t\t\t\t<i class="fa fa-handshake-o"></i>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<h2>It's a Draw!</h2>\n\t\t\t\t\t\t<p class="xo-result-message">No winner this time</p>\n\t\t\t\t\t\t<div class="xo-result-amount">\n\t\t\t\t\t\t\t<i class="fa fa-refresh"></i>\n\t\t\t\t\t\t\t<span>Bet Refunded: ${this.currentGame.bet_amount} points</span>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

          ) : "forfeit" === t.result ? t.winner_id == user_id ? (i = "Victory!", e =

          `\n\t\t\t\t\t\t<div class="xo-result-screen xo-win">\n\t\t\t\t\t\t\t<div class="xo-sparkles"></div>\n\t\t\t\t\t\t\t<div class="xo-result-icon">\n\t\t\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<h2>You Win!</h2>\n\t\t\t\t\t\t\t<p class="xo-result-message">${t.loser_name} forfeited</p>\n\t\t\t\t\t\t\t<div class="xo-result-amount xo-win-amount">\n\t\t\t\t\t\t\t\t<i class="fa fa-plus-circle"></i>\n\t\t\t\t\t\t\t\t<span>+${t.winnings} points</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t`

          ) : (i = "Defeat", e =

          `\n\t\t\t\t\t\t<div class="xo-result-screen xo-lose">\n\t\t\t\t\t\t\t<div class="xo-result-icon">\n\t\t\t\t\t\t\t\t<i class="fa fa-flag"></i>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<h2>You Forfeited</h2>\n\t\t\t\t\t\t\t<p class="xo-result-message">Better luck next time</p>\n\t\t\t\t\t\t\t<div class="xo-result-amount xo-lose-amount">\n\t\t\t\t\t\t\t\t<i class="fa fa-minus-circle"></i>\n\t\t\t\t\t\t\t\t<span>-${this.currentGame.bet_amount} points</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t`

          ) : "opponent_disconnected" === t.result ? (i = "Victory!", e =

          `\n\t\t\t\t\t<div class="xo-result-screen xo-win">\n\t\t\t\t\t\t<div class="xo-sparkles"></div>\n\t\t\t\t\t\t<div class="xo-result-icon">\n\t\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<h2>You Win!</h2>\n\t\t\t\t\t\t<p class="xo-result-message">Opponent disconnected</p>\n\t\t\t\t\t\t<div class="xo-result-amount xo-win-amount">\n\t\t\t\t\t\t\t<i class="fa fa-plus-circle"></i>\n\t\t\t\t\t\t\t<span>+${t.winnings} points</span>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

          ) : t.winner_id == user_id ? (i = "Victory!", e =

          `\n\t\t\t\t\t\t<div class="xo-result-screen xo-win">\n\t\t\t\t\t\t\t<div class="xo-sparkles"></div>\n\t\t\t\t\t\t\t<div class="xo-result-icon">\n\t\t\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<h2>You Win!</h2>\n\t\t\t\t\t\t\t<p class="xo-result-message">You defeated ${t.loser_name}</p>\n\t\t\t\t\t\t\t<div class="xo-result-amount xo-win-amount">\n\t\t\t\t\t\t\t\t<i class="fa fa-plus-circle"></i>\n\t\t\t\t\t\t\t\t<span>+${t.winnings} points</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t`

          ) : (i = "Defeat", e =

          `\n\t\t\t\t\t\t<div class="xo-result-screen xo-lose">\n\t\t\t\t\t\t\t<div class="xo-result-icon">\n\t\t\t\t\t\t\t\t<i class="fa fa-times-circle"></i>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<h2>You Lost</h2>\n\t\t\t\t\t\t\t<p class="xo-result-message">${t.winner_name} won this round</p>\n\t\t\t\t\t\t\t<div class="xo-result-amount xo-lose-amount">\n\t\t\t\t\t\t\t\t<i class="fa fa-minus-circle"></i>\n\t\t\t\t\t\t\t\t<span>-${this.currentGame.bet_amount} points</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t`

          ), e +=

        '\n\t\t\t\t<div class="xo-result-actions">\n\t\t\t\t\t<button class="mic-btn mic-btn-primary" onclick="XOGame.close()">\n\t\t\t\t\t\t<i class="fa fa-check"></i> Close\n\t\t\t\t\t</button>\n\t\t\t\t</div>\n\t\t\t',

        document.getElementById("xoGameBody").innerHTML = e, document.getElementById("xoGameTitle").textContent = i,

        t.winner_id != user_id && "draw" !== t.result || setTimeout((() => this.createSparkles()), 100)

    }

    createSparkles() {

      const t = document.querySelector(".xo-sparkles");

      if (t)

        for (let e = 0; e < 20; e++) {

          const e = document.createElement("div");

          e.className = "sparkle", e.style.left = 100 * Math.random() + "%", e.style.top = 100 * Math.random() +

            "%", e.style.animationDelay = 2 * Math.random() + "s", e.innerHTML = "✨", t.appendChild(e)

        }

    }

    forfeit() {

      confirm("Are you sure you want to forfeit? You will lose your bet.") && window.msio.emit("xo_forfeit", {

        game_id: this.currentGame.game_id

      }, (t => {

        t && t.success || showNotify("Failed to forfeit", "error")

      }))

    }

    close() {

      this.currentGame = null, this.mySymbol = null, this.isMyTurn = !1, document.getElementById("xoGameModal")

        .style.display = "none", document.body.classList.remove("modal-open")

    }

  };

  window.MicModal = new class {

    constructor() {

      this.currentInvite = null, this.inviteTimer = null, this.emojis = ["clapping_hands.gif", "dizzy_face.gif",

        "face_blowing_a_kiss.gif", "face_screaming_in_fear.gif", "face_with_tears_of_joy.gif", "flushed_face.gif",

        "frowning_face.gif", "pleading_face.gif", "pouting_face.gif", "shushing_face.gif", "sleeping_face.gif",

        "smiling_face_with_heart_eyes.gif", "smiling_face_with_sunglasses.gif", "thinking_face.gif",

        "user882_2d0fe1990a92.gif", "waving_hand.gif", "winking_face.gif", "winking_face_with_tongue.gif",

        "yawning_face.gif", "zipper_mouth_face.gif"

      ], this.init()

    }

    init() {

      document.getElementById("micActionModal") || document.body.insertAdjacentHTML("beforeend",

        '\n\t\t<div id="micActionModal" class="mic-modal-overlay" style="display: none;">\n\t\t\t<div class="mic-modal-container">\n\t\t\t\t<div class="mic-modal-header">\n\t\t\t\t\t<h3 id="micModalTitle">Microphone Actions</h3>\n\t\t\t\t\t<button class="mic-modal-close" onclick="MicModal.close()">&times;</button>\n\t\t\t\t</div>\n\t\t\t\t<div class="mic-modal-content">\n\t\t\t\t\t<div id="micModalBody">\n\t\t\t\t\t\t\x3c!-- Content will be dynamically loaded here --\x3e\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t</div>\n\n\t\t<div id="micInviteModal" class="mic-modal-overlay" style="display: none;">\n\t\t\t<div class="mic-modal-container mic-invite-container">\n\t\t\t\t<div class="mic-modal-header">\n\t\t\t\t\t<h3>🎤 Microphone Invitation</h3>\n\t\t\t\t\t<button class="mic-modal-close" onclick="MicModal.closeInvite()">&times;</button>\n\t\t\t\t</div>\n\t\t\t\t<div class="mic-modal-content">\n\t\t\t\t\t<div class="mic-invite-content">\n\t\t\t\t\t\t<div class="mic-invite-text">\n\t\t\t\t\t\t\t<p><strong id="inviteUserName">User</strong> invited you to join a microphone</p>\n\t\t\t\t\t\t\t<p class="mic-invite-timer">Expires in: <span id="inviteTimer">30</span>s</p>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<div class="mic-invite-actions">\n\t\t\t\t\t\t\t<button class="mic-btn mic-btn-success" onclick="MicModal.acceptInvite()">Accept</button>\n\t\t\t\t\t\t\t<button class="mic-btn mic-btn-danger" onclick="MicModal.declineInvite()">Decline</button>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t</div>\n\t\t'

        ), document.getElementById("micActionModal").addEventListener("click", (t => {

        "micActionModal" === t.target.id && this.close()

      })), document.getElementById("micInviteModal").addEventListener("click", (t => {

        "micInviteModal" === t.target.id && this.closeInvite()

      })), document.addEventListener("keydown", (t => {

        "Escape" === t.key && (this.close(), this.closeInvite())

      }))

    }

    showGeneralOptions() {

      const t = user_rank >= 100 || user_role >= 4,

        e = !!(this.isCurrentUserOnMic() || user_rank >= 100),

        n = this.getAvailableOpponents().length > 0,

        a = canSendAdminAnnouncement(),

        i =

        `\n            <div class="mic-action-list">\n                <div class="mic-action-item primary" onclick="MicModal.toggleGlobalMute()">\n                    <i class="fa fa-volume-${m?.isGloballyMuted()?"off":"up"}"></i>\n                    <span>${m?.isGloballyMuted()?"Unmute Audio":"Mute Audio"}</span>\n                </div>\n\t\t\t\t${e?'\n\t\t\t\t\t<div class="mic-action-item success" onclick="MicModal.startBattle()">\n\t\t\t\t\t\t<i class="fa fa-trophy"></i>\n\t\t\t\t\t\t<span>Start Mic Battle</span>\n\t\t\t\t\t</div>\n\t\t\t\t':""}\n\t\t\t\t<div class="mic-action-item info" onclick="MicModal.showGameCenter()">\n\t\t\t\t\t<i class="fa fa-gamepad"></i>\n\t\t\t\t\t<span>Mini Games${n?"":" (no opponents)"}</span>\n\t\t\t\t</div>\n\t\t\t\t${t?'\n\t\t\t\t\t<div class="mic-action-item warning" onclick="MicModal.showBannedUsers()">\n\t\t\t\t\t\t<i class="fa fa-list"></i>\n\t\t\t\t\t\t<span>View Banned Users</span>\n\t\t\t\t\t</div>\n\t\t\t\t':""}\n\t\t\t\t${t && window.battleProgress && window.battleProgress.isActive?'\n\t\t\t\t\t<div class="mic-action-item danger" onclick="forceResetBattle()">\n\t\t\t\t\t\t<i class="fa fa-flag-checkered"></i>\n\t\t\t\t\t\t<span>End Active Battle</span>\n\t\t\t\t\t</div>\n\t\t\t\t':""}\n\t\t\t\t${a?'\n\t\t\t\t\t<div class="mic-action-item announcement" onclick="MicModal.showAdminAnnouncementComposer()">\n\t\t\t\t\t\t<i class="fa fa-bullhorn"></i>\n\t\t\t\t\t\t<span>Administrative Announcement</span>\n\t\t\t\t\t</div>\n\t\t\t\t':""}\n\t\t\t\t<div class="mic-action-item danger" onclick="MicModal.showConvertRuby()">\n\t\t\t\t\t<i class="fa fa-gem"></i>\n\t\t\t\t\t<span>Convert Ruby</span>\n\t\t\t\t</div>\n            </div>\n        `;

      this.show("Microphone Options", i)

    }

    showAdminAnnouncementComposer() {
      if (!canSendAdminAnnouncement()) {
        showNotify("You are not allowed to send announcements", "warning");
        return;
      }
      const template =
        `\n            <div class="mic-announcement-composer">\n                <p class="mic-announcement-hint">Share an administrative message with everyone connected to the stage.</p>\n                <textarea id="micAnnouncementTextarea" class="mic-game-input" rows="4" maxlength="500" placeholder="Type your announcement (max 500 characters)"></textarea>\n                <div class="mic-announcement-actions">\n                    <button type="button" class="mic-btn mic-btn-primary" id="micAnnouncementSend">\n                        <i class="fa fa-bullhorn"></i> Send Announcement\n                    </button>\n                </div>\n            </div>\n        `;
      this.show("Administrative Announcement", template);
      setTimeout(() => {
        const textarea = document.getElementById("micAnnouncementTextarea");
        const button = document.getElementById("micAnnouncementSend");
        if (button) {
          button.addEventListener("click", (evt) => {
            evt.preventDefault();
            this.submitAdminAnnouncement();
          });
        }
        if (textarea) {
          textarea.focus();
        }
      }, 60);
    }

    submitAdminAnnouncement() {
      if (!canSendAdminAnnouncement()) {
        showNotify("You are not allowed to send announcements", "warning");
        return;
      }
      const textarea = document.getElementById("micAnnouncementTextarea");
      const button = document.getElementById("micAnnouncementSend");
      if (!textarea) {
        return;
      }
      const message = textarea.value.trim();
      if (!message) {
        showNotify("Write your announcement before sending.", "warning");
        return;
      }
      if (message.length > 500) {
        showNotify("Announcement is too long (max 500 characters).", "warning");
        return;
      }
      if (button) {
        button.disabled = true;
        button.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Sending';
      }
      sendAdminAnnouncement(message).then(() => {
        showNotify("Announcement broadcast to all listeners.", "success");
        this.close();
      }).catch((err) => {
        showNotify(err?.message || "Failed to send announcement", "error");
      }).finally(() => {
        if (button) {
          button.disabled = false;
          button.innerHTML = '<i class="fa fa-bullhorn"></i> Send Announcement';
        }
      });
    }

    showGameCenter() {

      const t = this.getAvailableOpponents(),

        e = t.length > 0,

        i = e ? t.map((t => `<option value="${t.id}">${sanitizeHtml(t.name)}</option>`)).join("") : '<option value="">No players available</option>',

        n =

        `\n            <div class="mic-game-center">\n                <div class="mic-game-intro${e?"":" empty"}" id="micGameEmptyState" style="${e?"display:none;":""}">\n                    <i class="fa fa-users"></i>\n                    <p>No other players are on the microphones right now.</p>\n                </div>\n                <div class="mic-game-field">\n                    <label for="micGameTarget">Choose a player</label>\n                    <div class="mic-game-target-row">\n                        <select id="micGameTarget" class="mic-game-select">\n                            ${i}\n                        </select>\n                        <button type="button" class="mic-btn mic-btn-secondary" id="micGameRefresh" title="Refresh list">\n                            <i class="fa fa-refresh"></i>\n                        </button>\n                    </div>\n                </div>\n                <div class="mic-game-field">\n                    <label for="micGameBet">Bet Amount (10 - 10000)</label>\n                    <input type="number" id="micGameBet" class="mic-game-input" value="100" min="10" max="10000" step="10">\n                </div>\n                <div class="mic-game-actions">\n                    <button type="button" class="mic-btn mic-btn-primary mic-game-start" id="micGameRps" onclick="MicModal.challengeGame('rps')" ${e?"":"disabled"}>\n                        <i class="fa fa-hand-rock-o"></i> Start Rock Paper Scissors\n                    </button>\n                    <button type="button" class="mic-btn mic-btn-primary mic-game-start" id="micGameXo" onclick="MicModal.challengeGame('xo')" ${e?"":"disabled"}>\n                        <i class="fa fa-th"></i> Start Tic-Tac-Toe\n                    </button>\n                </div>\n            </div>\n        `;

      this.show("Mini Games", n), setTimeout((() => {

        const t = document.getElementById("micGameTarget"),

          e = document.getElementById("micGameBet"),

          i = document.getElementById("micGameRefresh"),

          n = () => this.updateGameActionState();

        t && t.addEventListener("change", n), e && e.addEventListener("input", n), i && i.addEventListener("click", (t => {
          t.preventDefault(), this.refreshGameTargets()
        })), this.refreshGameTargets()

      }), 50)

    }

    refreshGameTargets() {

      const t = document.getElementById("micGameTarget"),

        e = document.getElementById("micGameEmptyState");

      if (!t) return;

      const i = parseInt(t.value, 10) || 0,

        n = this.getAvailableOpponents();

      if (n.length) {

        t.innerHTML = n.map((t => `<option value="${t.id}">${sanitizeHtml(t.name)}</option>`)).join("");

        const e = n.find((t => t.id === i));

        e ? t.value = String(e.id) : (t.selectedIndex = 0)

      } else t.innerHTML = '<option value="">No players available</option>';

      e && (n.length ? (e.style.display = "none", e.classList.remove("empty")) : (e.style.display = "", e.classList.add("empty")));

      this.updateGameActionState()

    }

    updateGameActionState() {

      const t = document.getElementById("micGameTarget"),

        e = document.getElementById("micGameBet"),

        i = t ? parseInt(t.value, 10) : 0,

        n = e ? parseInt(e.value, 10) : NaN,

        o = Boolean(i),

        s = !Number.isNaN(n) && n >= 10 && n <= 1e4;

      document.querySelectorAll(".mic-game-start").forEach((t => {
        t.disabled = !(o && s)
      }))

    }

    getAvailableOpponents() {

      const t = [],

        e = new Set,

        i = parseInt("undefined" != typeof user_id ? user_id : window.user_id, 10) || 0,

        n = window.mic_count || 10;

      for (let o = 1; o <= n; o++) {
        let n = null;
        h && "function" == typeof h.getMicState ? n = h.getMicState(o) : window.micStatus && (n = window.micStatus[o]),
          n && n.user_id && !e.has(n.user_id) && parseInt(n.user_id, 10) !== i && (e.add(n.user_id), t.push({
            id: parseInt(n.user_id, 10),
            name: (n.user_name || n.username || n.name || `User ${n.user_id}`).toString()
          }))
      }

      return t.sort(((t, e) => t.name.localeCompare(e.name)))

    }

    challengeGame(t) {

      const e = document.getElementById("micGameTarget"),

        i = document.getElementById("micGameBet");

      if (!e || !i) return;

      const n = parseInt(e.value, 10);

      if (!n) return void showNotify("Select a player to challenge", "warning");

      const o = parseInt(i.value, 10);

      if (Number.isNaN(o) || o < 10 || o > 1e4) return void showNotify("Bet must be between 10 and 10000", "error");

      if (!window.msio || !window.msio.connected) return void showNotify("Connection not available", "error");

      const s = e.options[e.selectedIndex]?.text?.trim() || `User ${n}`,

        a = "xo" === t ? "initiate_xo_game" : "initiate_rps_game";

      window.msio.emit(a, {

        target_user_id: n,

        target_username: s,

        bet_amount: o

      }, (e => {

        e && e.success ? (showNotify(("xo" === t ? "Tic-Tac-Toe" : "Rock Paper Scissors") + ` challenge sent to ${s}`, "success"), MicModal.close()) : showNotify(e?.error || "Failed to send challenge", "error")

      }))

    }

    isCurrentUserOnMic() {

      if (void 0 !== g && g) return !0;

      const t = "undefined" != typeof user_id ? user_id : window.user_id;

      if (!t) return !1;

      for (let e = 1; e <= (window.mic_count || 10); e++) {

        const i = h ? h.getMicState(e) : null;

        if (i && i.user_id == t) return !0

      }

      return !1

    }

    showSelfActions(t, e) {

      this.getCurrentUser();

      const i = this.getMyMicStatus(),

        n =

        `\n            <div class="mic-action-list">\n                ${i.onMic?`\n                    <div class="mic-action-item ${i.isMuted?"success":"warning"}" onclick="MicModal.toggleMyMic()">\n                        <i class="fa fa-microphone${i.isMuted?"":"-slash"}"></i>\n                        <span>${i.isMuted?"Unmute Mic":"Mute Mic"}</span>\n                    </div>\n                    <div class="mic-action-item danger" onclick="MicModal.leaveMyMic()">\n                        <i class="fa fa-sign-out"></i>\n                        <span>Leave Microphone</span>\n                    </div>\n                `:""}\n            </div>\n            ${i.onMic?this.generateEmojiSection():'<div class="mic-loading">You are not on a microphone</div>'}\n        `;

      this.show("My Microphone", n)

    }

    showUserActions(t, e) {

      const {
          state: targetState
        } = this.findMicStateByUserId(t),
        i = this.getUserPermissions(targetState),
        n = sanitizeHtml(e || `User ${t}`),
        o = encodeData(e || "");

      const s =

        `\n            <div class="mic-action-list">\n                ${i.canKick?`\n                    <div class="mic-action-item danger" data-raw="${o}" onclick="MicModal.kickUser(${t}, decodeData(this.dataset.raw))">\n                        <i class="fa fa-sign-out"></i>\n                        <span>Remove from Mic</span>\n                    </div>\n                `:""}\n                ${i.canBan?`\n                    <div class="mic-action-item danger" data-raw="${o}" onclick="MicModal.banUser(${t}, decodeData(this.dataset.raw))">\n                        <i class="fa fa-ban"></i>\n                        <span>Ban from Mics</span>\n                    </div>\n                `:""}\n            </div>\n        `;

      this.show(n, s)

    }

    showGiftSelector() {

      if (!window.battleProgress || !window.battleProgress.isActive) return void showNotify("No active battle",

        "warning");

      this.show("🎁 Send Gift",

          '<div class="gift-selector-loading"><i class="fa fa-spinner fa-spin"></i><p>Loading gifts...</p></div>'),

        window.msio && window.msio.connected && window.msio.emit("get_available_gifts", {}, (t => {

          t && t.gifts && t.gifts.length > 0 ? this.displayGifts(t.gifts) : document.getElementById(

              "micModalBody").innerHTML =

            '<div class="gift-empty-state"><i class="fa fa-gift"></i><p>No gifts available</p></div>'

        }))

    }

    displayGifts(t) {

      const e = (window.battleProgress && Array.isArray(window.battleProgress.players) ? window.battleProgress.players : []).map((t => {
        const e = Number(t.id) || 0;
        const i = sanitizeHtml(t.name || `Player ${e}`);
        return `<option value="${e}">${i}</option>`;
      })).join("");

      const i = t.map((t => {
        const e = Number(t.id) || 0;
        const i = Number(t.gift_cost) || 0;
        const n = sanitizeHtml(t.gift_title || `Gift ${e}`);
        const o = resolveGiftImage(t.gift_image);
        return `
\t\t\t\t<div class="gift-item" data-gift-id="${e}" data-cost="${i}">
\t\t\t\t\t<img src="${o}" alt="${n}" class="gift-image">
\t\t\t\t\t<div class="gift-info">
\t\t\t\t\t\t<div class="gift-title">${n}</div>
\t\t\t\t\t\t<div class="gift-cost"><i class="fa fa-diamond"></i> <span class="cost-value">${i}</span></div>
\t\t\t\t\t</div>
\t\t\t\t\t<div class="gift-quantity-selector">
\t\t\t\t\t\t<button class="qty-btn qty-minus" type="button">-</button>
\t\t\t\t\t\t<input type="number" class="qty-input" value="1" min="1" max="100" readonly>
\t\t\t\t\t\t<button class="qty-btn qty-plus" type="button">+</button>
\t\t\t\t\t</div>
\t\t\t\t\t<button class="gift-send-btn" type="button">
\t\t\t\t\t\t<i class="fa fa-paper-plane"></i> Send
\t\t\t\t\t</button>
\t\t\t\t</div>`;
      })).join("");

      const n =

        `\n\t\t\t\t<div class="gift-selector">\n\t\t\t\t\t<div class="gift-target-selector">\n\t\t\t\t\t\t<label>Send to:</label>\n\t\t\t\t\t\t<select id="giftTarget" class="gift-target-select">\n\t\t\t\t\t\t\t<option value="">Select player...</option>\n\t\t\t\t\t\t\t${e}\n\t\t\t\t\t\t</select>\n\t\t\t\t\t</div>\n\t\t\t\t\t<div class="gift-grid">${i}</div>\n\t\t\t`;

      document.getElementById("micModalBody").innerHTML = n, setTimeout((() => {

        this.attachGiftEventListeners()

      }), 100)

    }

    attachGiftEventListeners() {

      document.querySelectorAll(".qty-minus").forEach((t => {

        t.addEventListener("click", (e => {

          e.preventDefault(), e.stopPropagation(), this.adjustQuantity(t, -1)

        }))

      })), document.querySelectorAll(".qty-plus").forEach((t => {

        t.addEventListener("click", (e => {

          e.preventDefault(), e.stopPropagation(), this.adjustQuantity(t, 1)

        }))

      })), document.querySelectorAll(".gift-send-btn").forEach((t => {

        t.addEventListener("click", (e => {

          e.preventDefault(), e.stopPropagation(), this.sendGiftWithQuantity(t)

        }))

      }))

    }

    adjustQuantity(t, e) {

      const i = t.closest(".gift-item"),

        n = i.querySelector(".qty-input"),

        o = parseInt(n.value) || 1,

        s = Math.max(1, Math.min(100, o + e));

      n.value = s;

      const a = parseInt(i.dataset.cost) * s;

      i.querySelector(".cost-value").textContent = a.toLocaleString()

    }

    sendGiftWithQuantity(t) {

      const e = t.closest(".gift-item"),

        i = e.dataset.giftId,

        n = parseInt(e.querySelector(".qty-input").value) || 1,

        o = document.getElementById("giftTarget").value;

      o ? this.sendGift(i, o, n) : showNotify("Select a player first", "warning")

    }

    sendGift(t, e, i = 1) {

      window.msio && window.msio.connected ? (console.log("[GIFT] Sending:", {

        giftId: t,

        targetId: e,

        quantity: i,

        roomId: M,

        battleId: window.battleProgress?.battleId

      }), window.msio.emit("send_battle_gift", {

        gift_id: t,

        my_name: "undefined" != typeof my_username ? my_username : "",

        target_player_id: e,

        room_id: M,

        battle_id: window.battleProgress?.battleId,

        quantity: i

      }, (e => {

        if (console.log("[GIFT] Response:", e), e && e.success) {

          showNotify("Gift sent successfully!", "success");

          const e = document.querySelector(`[data-gift-id="${t}"]`);

          if (e) {

            e.querySelector(".qty-input").value = 1;

            const t = parseInt(e.dataset.cost);

            e.querySelector(".cost-value").textContent = t.toLocaleString()

          }

        } else if (e && "Insufficient ruby" === e.error) showNotify(

          `Need ${e.required} ruby, you have ${e.current}`, "error");

        else if (e && "Players on microphones cannot send gifts" === e.error) showNotify(

          "Only listeners can send gifts during battles", "warning");

        else if (e && e.error) {

          const t = e.details ? `${e.error}: ${e.details}` : e.error;

          showNotify(t, "error"), console.error("[GIFT] Error details:", e)

        } else showNotify("Failed to send gift", "error")

      }))) : showNotify("Connection not available", "error")

    }

    showConvertRuby() {

      window.msio.emit("get_user_balances", {}, (t => {

        if (t.error) return void showNotify(t.error, "error");

        const e = t.points || 0,

          i = t.ruby || 0,

          n =

          `\n\t\t\t\t\t<div class="convert-ruby-container">\n\t\t\t\t\t\t<div class="balance-display">\n\t\t\t\t\t\t\t<div class="balance-item">\n\t\t\t\t\t\t\t\t<i class="fa fa-coins"></i>\n\t\t\t\t\t\t\t\t<span class="balance-label">Current Points:</span>\n\t\t\t\t\t\t\t\t<span class="balance-value" id="current-points">${e.toLocaleString()}</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="balance-item">\n\t\t\t\t\t\t\t\t<i class="fa fa-gem"></i>\n\t\t\t\t\t\t\t\t<span class="balance-label">Current Ruby:</span>\n\t\t\t\t\t\t\t\t<span class="balance-value ruby" id="current-ruby">${i.toLocaleString()}</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\n\t\t\t\t\t\t<div class="conversion-info">\n\t\t\t\t\t\t\t<i class="fa fa-info-circle"></i>\n\t\t\t\t\t\t\t<span>Conversion Rate: <strong>1 Ruby = 10 Points</strong></span>\n\t\t\t\t\t\t</div>\n\n\t\t\t\t\t\t<div class="form-group">\n\t\t\t\t\t\t\t<label for="ruby-amount">Ruby Amount:</label>\n\t\t\t\t\t\t\t<input \n\t\t\t\t\t\t\t\ttype="number" \n\t\t\t\t\t\t\t\tid="ruby-amount" \n\t\t\t\t\t\t\t\tclass="form-control" \n\t\t\t\t\t\t\t\tplaceholder="Enter ruby amount"\n\t\t\t\t\t\t\t\tmin="1"\n\t\t\t\t\t\t\t\tmax="${Math.floor(e/10)}"\n\t\t\t\t\t\t\t>\n\t\t\t\t\t\t\t<small class="form-text">Maximum: ${Math.floor(e/10)} ruby</small>\n\t\t\t\t\t\t</div>\n\n\t\t\t\t\t\t<div class="conversion-preview" id="conversion-preview" style="display: none;">\n\t\t\t\t\t\t\t<div class="preview-row">\n\t\t\t\t\t\t\t\t<span>Points Required:</span>\n\t\t\t\t\t\t\t\t<span class="preview-value" id="points-required">0</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="preview-row">\n\t\t\t\t\t\t\t\t<span>Ruby You'll Get:</span>\n\t\t\t\t\t\t\t\t<span class="preview-value ruby" id="ruby-get">0</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div class="preview-divider"></div>\n\t\t\t\t\t\t\t<div class="preview-row result">\n\t\t\t\t\t\t\t\t<span>After Conversion:</span>\n\t\t\t\t\t\t\t\t<span class="preview-value">\n\t\t\t\t\t\t\t\t\t<span id="new-points">0</span> Points | \n\t\t\t\t\t\t\t\t\t<span id="new-ruby" class="ruby">0</span> Ruby\n\t\t\t\t\t\t\t\t</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>\n\n\t\t\t\t\t\t<div class="button-group">\n\t\t\t\t\t\t\t<button class="btn btn-secondary" onclick="MicModal.close()">Cancel</button>\n\t\t\t\t\t\t\t<button class="btn btn-primary" onclick="MicModal.confirmConversion()" id="convert-btn" disabled>\n\t\t\t\t\t\t\t\t<i class="fa fa-exchange-alt"></i> Convert\n\t\t\t\t\t\t\t</button>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`;

        this.show("Convert Points to Ruby", n);

        const o = document.getElementById("ruby-amount"),

          s = document.getElementById("convert-btn"),

          a = document.getElementById("conversion-preview");

        o.addEventListener("input", (t => {

          const n = parseInt(t.target.value) || 0;

          if (n > 0 && n <= Math.floor(e / 10)) {

            const t = 10 * n,

              o = e - t,

              r = i + n;

            document.getElementById("points-required").textContent = t.toLocaleString(), document

              .getElementById("ruby-get").textContent = n.toLocaleString(), document.getElementById(

                "new-points").textContent = o.toLocaleString(), document.getElementById("new-ruby")

              .textContent = r.toLocaleString(), a.style.display = "block", s.disabled = !1

          } else a.style.display = "none", s.disabled = !0

        }))

      }))

    }

    confirmConversion() {

      const t = parseInt(document.getElementById("ruby-amount").value) || 0;

      if (t <= 0) return void showNotify("Please enter a valid amount", "error");

      if (!confirm(`Convert ${(10*t).toLocaleString()} points to ${t.toLocaleString()} ruby?`)) return;

      const e = document.getElementById("convert-btn");

      e.disabled = !0, e.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Converting...', window.msio.emit(

        "convert_points_to_ruby", {

          ruby_amount: t

        }, (t => {

          if (t.error) return showNotify(t.error, "error"), e.disabled = !1, void(e.innerHTML =

            '<i class="fa fa-exchange-alt"></i> Convert');

          showNotify(

            `Successfully converted ${t.points_deducted.toLocaleString()} points to ${t.ruby_added.toLocaleString()} ruby!`,

            "success");

          const i = document.querySelector(".user-points"),

            n = document.querySelector(".user-ruby");

          i && (i.textContent = t.new_points.toLocaleString()), n && (n.textContent = t.new_ruby

          .toLocaleString()), this.close()

        }))

    }

    showBattleInvite(t) {

      const e =

        `\n\t\t\t\t<div class="battle-invite-modal">\n\t\t\t\t\t<div class="battle-invite-header">\n\t\t\t\t\t\t<i class="fa fa-trophy" style="font-size: 48px; color: #f39c12;"></i>\n\t\t\t\t\t\t<h3>${t.initiator} wants to start a mic battle!</h3>\n\t\t\t\t\t</div>\n\t\t\t\t\t<div class="battle-invite-details">\n\t\t\t\t\t\t<p><strong>Duration:</strong> ${Math.floor(t.duration/60)} minutes</p>\n\t\t\t\t\t\t<p><strong>Players:</strong> ${t.invitees.length+1}</p>\n\t\t\t\t\t</div>\n\t\t\t\t\t<div class="battle-invite-actions">\n\t\t\t\t\t\t<button class="battle-invite-btn accept" onclick="MicModal.respondToBattleInvite('${t.battle_id}', true)">\n\t\t\t\t\t\t\t<i class="fa fa-check"></i> Accept\n\t\t\t\t\t\t</button>\n\t\t\t\t\t\t<button class="battle-invite-btn decline" onclick="MicModal.respondToBattleInvite('${t.battle_id}', false)">\n\t\t\t\t\t\t\t<i class="fa fa-times"></i> Decline\n\t\t\t\t\t\t</button>\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t`;

      this.show("⚔️ Battle Invitation", e, {

        persistent: !0

      }), this.currentBattleInvite = t.battle_id

    }

    respondToBattleInvite(t, e) {

      window.msio && window.msio.connected ? (this.close(), showNotify(e ? "Accepting invitation..." :

        "Declining invitation...", "info"), window.msio.emit("battle_invite_response", {

        battle_id: t,

        accepted: e

      }, (t => {

        t && t.success ? t.cancelled || t.waiting && showNotify("Waiting for other players to accept...",

          "info") : showNotify(t?.error || "Failed to respond", "error")

      }))) : showNotify("Connection not available", "error")

    }

    show(t, e) {

      document.getElementById("micModalTitle").textContent = t, document.getElementById("micModalBody").innerHTML =

        e;

      const i = window.innerWidth - document.documentElement.clientWidth;

      i > 0 && (document.body.style.paddingRight = i + "px"), document.body.classList.add("modal-open"), document

        .getElementById("micActionModal").style.display = "flex"

    }

    close() {

      document.getElementById("micActionModal").style.display = "none", document.body.style.paddingRight = "",

        document.body.classList.remove("modal-open"), window.battleProgress && window.battleProgress.hasEnded &&

        window.battleProgress.forceHide()

    }

    showInvite(t) {

      this.currentInvite = t, document.getElementById("inviteUserName").textContent = t.from_user_name;

      let e = Math.floor((t.expires_at - Date.now()) / 1e3);

      this.updateInviteTimer(e), this.inviteTimer = setInterval((() => {

        e--, this.updateInviteTimer(e), e <= 0 && (this.closeInvite(), showNotify("Microphone invite expired",

          "warning"))

      }), 1e3);

      const i = window.innerWidth - document.documentElement.clientWidth;

      i > 0 && (document.body.style.paddingRight = i + "px"), document.body.classList.add("modal-open"), document

        .getElementById("micInviteModal").style.display = "flex"

    }

    updateInviteTimer(t) {

      document.getElementById("inviteTimer").textContent = t;

      const e = document.getElementById("inviteTimer");

      e.style.color = t <= 10 ? "#ff6b6b" : t <= 20 ? "#3f9500" : "#55f370"

    }

    closeInvite() {

      this.inviteTimer && (clearInterval(this.inviteTimer), this.inviteTimer = null), this.currentInvite = null,

        document.getElementById("micInviteModal").style.display = "none", document.body.style.paddingRight = "",

        document.body.classList.remove("modal-open")

    }

    acceptInvite() {

      this.currentInvite && ("function" == typeof window.acceptMicInvite && window.acceptMicInvite(this

        .currentInvite.invite_id, this.currentInvite.room_id), this.closeInvite())

    }

    declineInvite() {

      this.currentInvite && ("function" == typeof window.declineMicInvite && window.declineMicInvite(this

        .currentInvite.invite_id, this.currentInvite.room_id), this.closeInvite())

    }

    toggleGlobalMute() {

      "function" == typeof window.toggleAudioMute && window.toggleAudioMute(), this.close()

    }

    startBattle() {

      if ("function" == typeof window.startMicBattle) {

        window.startMicBattle()

      }

      this.close()

    }

    addRandomPoints() {

      if ("function" == typeof window.randomMicPoints) {

        window.randomMicPoints() && showNotify("Random points added!", "success")

      }

      this.close()

    }

    endBattle() {

      if ("function" == typeof window.endMicBattle) {

        window.endMicBattle() && showNotify("Battle ended!", "info")

      }

      this.close()

    }

    toggleMyMic() {

      const t = this.getMyMicStatus();

      t.onMic && (t.isMuted ? "function" == typeof window.unmuteMyMic && (window.unmuteMyMic(), showNotify(

        "Microphone unmuted", "success")) : "function" == typeof window.muteMyMic && (window.muteMyMic(),

        showNotify("Microphone muted", "warning"))), this.close()

    }

    leaveMyMic() {

      "function" == typeof window.leaveMyMic && window.leaveMyMic(), this.close()

    }

    kickUser(t, e, i = 0) {

      if (1 !== i && !confirm(`Are you sure you want to remove ${e} from the microphone?`)) return;

      const {
          slotId: n,
          state: o
        } = this.findMicStateByUserId(t),
        s = this.getUserPermissions(o);
      if (!n) return showNotify("User not found on any microphone", "warning"), void this.close();
      if (!s.canKick) return showNotify("You cannot remove a higher-ranked user", "warning"), void this.close();
      const a = this.getCurrentRoomId();
      if (!a || "function" != typeof window.adminWipeSlot) return showNotify("Admin action not available", "error"), void this.close();
      window.adminWipeSlot(t, a, n, (t = {}) => {
        t.error ? showNotify(t.message || "Failed to remove user from microphone", "error") : (removeLocalMicSlot(n), showNotify(
          `${e} removed from microphone`, "success"))
      }), this.close()

    }

    banUser(t, e) {

      if (!confirm(`Are you sure you want to ban ${e} from using microphones?`)) return;

      const {
          slotId: i,
          state: n
        } = this.findMicStateByUserId(t),
        o = this.getUserPermissions(n);
      if (!o.canBan) return showNotify("You cannot ban a higher-ranked user", "warning"), void this.close();
      const s = this.getCurrentRoomId();
      if (!s || !window.msio || !window.msio.connected) return showNotify("Connection not available", "error"),
        void this.close();
      window.msio.emit("ban_user_from_mic", {
        room_id: k(s),
        target_user_id: t,
        target_username: e,
        staff_id: "undefined" != typeof user_id ? user_id : window.user_id,
        staff_name: "undefined" != typeof my_username ? my_username : window.my_username
      }, (t = {}) => {
        t.error ? showNotify(t.message || "Failed to ban user", "error") : (showNotify(`${e} banned from microphones`, "success"), i && removeLocalMicSlot(i))
      }), this.close()

    }

    showBannedUsers() {

      const t = this.getCurrentRoomId();

      if (!t || !window.msio || !window.msio.connected) return void showNotify("Connection not available", "error");

      this.show("Banned Users",

        '\n\t\t\t<div class="mic-loading">\n\t\t\t\t<i class="fa fa-spinner fa-spin"></i>\n\t\t\t\t<p>Loading banned users...</p>\n\t\t\t</div>\n\t\t'

        ), window.msio.emit("get_banned_users", {

        room_id: k(t)

      })

    }

    displayBannedUsers(t) {

      const e = "Banned Users";

      if (!t || 0 === t.length) {

        const t =

          '\n\t\t\t\t<div class="mic-empty-state">\n\t\t\t\t\t<i class="fa fa-ban"></i>\n\t\t\t\t\t<p>No users are currently banned from microphones</p>\n\t\t\t\t</div>\n\t\t\t';

        return void this.show(e, t)

      }

      const i = t.map((t => {
        const n = Number(t.user_id) || 0;
        const oRaw = t.username || `User ${n}`;
        const o = sanitizeHtml(oRaw);
        const s = sanitizeHtml(t.staff_name || "");
        const a = t.reason ? sanitizeHtml(t.reason) : "";
        const r = encodeData(oRaw);
        return `
\t\t\t<div class="mic-ban-item">
\t\t\t\t<div class="mic-ban-user-info">
\t\t\t\t\t<div class="mic-ban-user-name">${o}</div>
\t\t\t\t\t<div class="mic-ban-user-id">ID: ${n}</div>
\t\t\t\t\t${a ? `<div class="mic-ban-reason">${a}</div>` : ""}
\t\t\t\t\t${s ? `<div class="mic-ban-staff">By: ${s}</div>` : ""}
\t\t\t\t</div>
\t\t\t\t<div class="mic-ban-actions">
\t\t\t\t\t<button class="mic-btn mic-btn-success" data-raw="${r}" onclick="MicModal.unbanUser(${n}, decodeData(this.dataset.raw))">
\t\t\t\t\t\t<i class="fa fa-check"></i> Unban
\t\t\t\t\t</button>
\t\t\t\t</div>
\t\t\t</div>`
      })).join("");

      const l =

        `\n\t\t\t<div class="mic-ban-list">\n\t\t\t\t${i}\n\t\t\t</div>\n\t\t`;

      this.show(e, l)

    }

    unbanUser(t, e) {

      if (!confirm(`Unban ${e} and allow them to use microphones again?`)) return;

      const i = this.getCurrentRoomId();

      i && window.msio && window.msio.connected ? (window.msio.emit("unban_user_from_mic", {

        room_id: k(i),

        target_user_id: t,

        target_username: e,

        staff_id: "undefined" != typeof user_id ? user_id : window.user_id,

        staff_name: "undefined" != typeof my_username ? my_username : window.my_username

      }), showNotify(`Unbanning ${e}...`, "info")) : showNotify("Connection not available", "error")

    }

    inviteUser(t, e) {

      if (!confirm(`Invite ${e} to join a microphone?`)) return;

      const i = this.getCurrentRoomId();

      if (!i || !window.msio || !window.msio.connected) return showNotify("Connection not available", "error"),

        void this.close();

      const n = Date.now() + "-" + Math.random().toString(36).substr(2, 9);

      window.msio.emit("send_mic_invite", {

        room_id: function(t) {

          return "function" == typeof window.getChannelId ? window.getChannelId(t) : t.toString().startsWith(

            "room_") ? t : "room_" + t

        }(i),

        target_user_id: t,

        target_username: e,

        from_user_id: "undefined" != typeof user_id ? user_id : window.user_id,

        from_username: "undefined" != typeof my_username ? my_username : window.my_username,

        invite_id: n

      }), showNotify(`Microphone invite sent to ${e}`, "success"), this.close()

    }

    sendEmoji(t) {

      const e = this.getMyMicStatus();

      if (e.onMic)

        if (window.lastEmojiTime && Date.now() - window.lastEmojiTime < 3e3) showNotify(

          "Please wait before sending another emoji", "warning");

        else if (window.msio && window.msio.connected) {

        const i = this.getCurrentRoomId();

        window.msio.emit("set_emoji", {

          userid: "undefined" != typeof user_id ? user_id : window.user_id,

          emoji: t,

          room_id: i,

          mic_id: e.micId

        }), window.lastEmojiTime = Date.now(), showNotify("Emoji sent!", "success"), this.close()

      } else showNotify("Connection not available", "error");

      else showNotify("You must be on a microphone to send emojis", "warning")

    }

  generateEmojiSection() {

      return `\n            <div class="mic-emoji-section">\n                <h4 class="mic-emoji-title">Send Emoji</h4>\n                <div class="mic-emoji-grid">\n                    ${this.emojis.map((t=>`\n            <div class="mic-emoji-item" onclick="MicModal.sendEmoji('${t}')" title="${t.replace(".png","")}">\n                <img src="addons/mic_stage/files/emoji/${t}" alt="${t}">\n            </div>\n        `)).join("")}\n                </div>\n            </div>\n        `

    }

    getCurrentUser() {

      return {

        name: "undefined" != typeof my_username ? my_username : window.my_username || "User",

        avatar: $(".glob_av").attr("src") || "default_images/default_avatar.png"

      }

    }

    getMyMicStatus() {

      return "function" == typeof window.getMyMicStatus ? window.getMyMicStatus() : {

        onMic: !1,

        micId: null,

        isMuted: !1,

        roomId: null

      }

    }

    getUserPermissions(t = null) {

      const e = Number("undefined" != typeof user_role ? user_role : window.user_role || 0),

        i = Number("undefined" != typeof user_rank ? user_rank : window.user_rank || 0),

        n = i >= 100,

        o = {

          canKick: n || e >= 4,

          canBan: n || e >= 6,

          canInvite: !0

        };

      if (t) {

        const e = Number(t.user_rank || t.rank || 0);

        e && i < e && (o.canKick = !1, o.canBan = !1)

      }

      return o

    }

    getCurrentRoomId() {

      return void 0 !== window.room_id ? window.room_id : "undefined" != typeof room_id ? room_id : "undefined" !=

        typeof user_room ? user_room : null

    }

    findMicStateByUserId(t) {

      const e = Number(t) || null,

        i = Number(window.mic_count) || 10;

      for (let n = 1; n <= i; n++) {

        let i = null;

        if (window.persistentState && "function" == typeof window.persistentState.getMicState ? i = window.persistentState.getMicState(n) : window.micStatus && (i = window.micStatus[n]), !i) continue;

        const o = Number(i.user_id) || null;

        if (e && o === e || !e && String(i.user_id) === String(t)) return {

          slotId: n,

          state: i

        }

      }

      return {

        slotId: null,

        state: null

      }

    }

  };

  class u {

    constructor(t = "battleProgressBar") {

      this.containerId = t, this.container = null, this.players = [], this.timeRemaining = 300, this.timer = null,

        this.isActive = !1, this.battleId = null, this.colors = ["linear-gradient(90deg, #4facfe 0%, #00f2fe 100%)",

          "linear-gradient(90deg, #fa709a 0%, #fee140 100%)", "linear-gradient(90deg, #a8edea 0%, #fed6e3 100%)",

          "linear-gradient(90deg, #ffecd2 0%, #fcb69f 100%)", "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",

          "linear-gradient(90deg, #f093fb 0%, #f5576c 100%)", "linear-gradient(90deg, #4ecdc4 0%, #44a08d 100%)",

          "linear-gradient(90deg, #ffeaa7 0%, #fab1a0 100%)"

        ]

    }

    ensureContainer() {

      return this.container || (this.container = document.getElementById(this.containerId)), !!this.container

    }

    getCurrentMicPlayers() {

      const t = [];

      for (let e = 1; e <= (window.mic_count || 10); e++) {

        const i = h ? h.getMicState(e) : null;

        i && i.user_id && t.push({

          id: i.user_id,

          name: i.user_name || `Player ${e}`,

          avatar: i.avatar || "",

          micId: e,

          user_sid: i.user_sid

        })

      }

      return t

    }

    start(t = null, e = 300, n = {}) {
      const o = n || {},
        {
          suppressNotifications: s = !1
        } = o;

      if (!this.ensureContainer()) {
        s || showNotify("Battle system not ready", "error");
        return !1
      }

      if (C("[Battle] Start called with duration:", e), this.isActive && !this.hasEnded) return C(

        "[Battle] Battle already active, ignoring start request"), !1;

      if (e < 10) return C("[Battle] Duration too short:", e, "seconds"), !1;

      if ((!t || 0 === t.length) && (t = this.getCurrentMicPlayers()).length < 2) {
        s || showNotify("Need at least 2 players on microphones", "warning");
        return !1
      }

      this.isActive = !1, this.hasEnded = !1, this._modalShown = !1, this.timer && (clearInterval(this.timer), this

          .timer = null), this._fallbackTimeout && (clearTimeout(this._fallbackTimeout), this._fallbackTimeout =

        null), this.players = t.map(((t, e) => ({

          id: t.id,

          name: t.name,

          avatar: t.avatar,

          score: 0,

          micId: t.micId,

          color: this.colors[e % this.colors.length]

        }))), this.timeRemaining = e, this.isActive = !0, this.battleId = Date.now() + "-" + Math.random().toString(

          36).substr(2, 9), window.msio && window.msio.connected && window.msio.emit("battle_state_change", {

          room_id: M,

          is_active: !0,

          battle_id: this.battleId

        }), this.container.style.display = "block", this.renderPlayers(), this.startTimer(), this.updateDisplay();

      const i = document.getElementById("battle-gift-toggle");

      i && (i.style.display = "block");
      s || showNotify(`Battle started with ${this.players.length} players!`, "success");
      C("[Battle] Started successfully - timer should be running");

      return !0

    }

    renderPlayers() {

      const t = document.getElementById("playersContainer");

      t && (t.innerHTML = this.players.map((t =>

        `\n\t\t\t<div class="player-item" id="player-${t.id}">\n\t\t\t\t<div class="crown">👑</div>\n\t\t\t\t<img src="${t.avatar}" alt="${t.name}" class="player-avatar">\n\t\t\t\t<div class="player-name">${t.name}</div>\n\t\t\t\t<div class="player-score">0</div>\n\t\t\t</div>\n\t\t`

        )).join(""))

    }

    addPoints(t, e) {

      if (!this.isActive) return !1;

      const i = this.players.find((e => e.id == t));

      if (!i) return !1;

      if (i.micId) {

        const e = h ? h.getMicState(i.micId) : null;

        if (!e || e.user_id != t) return C("[Battle] Player left mic, removing from battle"), !1

      }

      return i.score += e, this.updateDisplay(), this.showGiftBurst(t), !0

    }

    updateDisplay() {

      this.players.forEach((t => {

        const e = document.getElementById(`player-${t.id}`);

        if (e) {

          const i = e.querySelector(".player-score");

          i && (i.textContent = t.score)

        }

      })), this.updateProgressBar(), this.updateLeadingPlayer()

    }

    updateProgressBar() {

      const t = document.getElementById("progressBar");

      if (!t) return;

      const e = this.players.reduce(((t, e) => t + e.score), 0);

      if (t.innerHTML = "", 0 === e) {

        const e = 100 / this.players.length;

        this.players.forEach((i => {

          const n = document.createElement("div");

          n.className = "progress-segment", n.style.background = i.color, n.style.width = e + "%", t

            .appendChild(n)

        }))

      } else this.players.forEach((i => {

        const n = i.score / e * 100;

        if (n > 0) {

          const e = document.createElement("div");

          e.className = "progress-segment", e.style.background = i.color, e.style.width = n + "%", t

            .appendChild(e)

        }

      }))

    }

    removePlayer(t) {

      if (this.hasEnded) return void C("[Battle] Already ended, ignoring removePlayer call");

      const e = this.players.findIndex((e => e.id === t));

      if (-1 === e) return;

      const i = this.players[e];

      return C(`[Battle] Removing player ${i.name}`), this.players.splice(e, 1), 0 === this.players.length ? (

          showNotify("Battle ended - all players left", "warning"), void this.end("all_left")) : 1 === this.players

        .length ? (showNotify(`${this.players[0].name} wins - last player standing!`, "success"), void this.end(

          "last_standing")) : (this.renderPlayers(), this.updateDisplay(), void showNotify(

          `${i.name} left the battle`, "info"))

    }

    updateLeadingPlayer() {

      const t = Math.max(...this.players.map((t => t.score)));

      this.players.forEach((e => {

        const i = document.getElementById(`player-${e.id}`);

        i && i.classList.toggle("leading", e.score === t && t > 0)

      }))

    }

    startTimer() {

      this.timer && (clearInterval(this.timer), this.timer = null), this.updateTimer(), C(

        "[Battle] Starting timer with", this.timeRemaining, "seconds"), this.timer = setInterval((() => {

        if (this.hasEnded || !this.isActive) return C(

          "[Battle] Timer detected battle ended, clearing interval"), clearInterval(this.timer), void(this

            .timer = null);

        if (this.timeRemaining--, this.updateTimer(), this.timeRemaining <= 0) return C(

            "[Battle] Timer reached 0, ending battle"), clearInterval(this.timer), this.timer = null,

          void this.end("timer");

        const t = this.checkActivePlayers();

        0 === t.length ? (clearInterval(this.timer), this.timer = null, showNotify(

          "Battle ended - all players left", "warning"), this.end("all_left")) : 1 === t.length && (

          clearInterval(this.timer), this.timer = null, showNotify(

            `${t[0].name} wins - last player standing!`, "success"), this.end("last_standing"))

      }), 1e3), C("[Battle] Timer interval set")

    }

    checkActivePlayers() {

      const t = [];

      return this.players.forEach((e => {

        if (e.micId) {

          const i = h ? h.getMicState(e.micId) : null;

          i && i.user_id == e.id && t.push(e)

        }

      })), t

    }

    updateTimer() {

      const t = document.getElementById("battleTimer");

      if (t) {

        const e = Math.floor(this.timeRemaining / 60),

          i = this.timeRemaining % 60;

        t.textContent = `${e}:${i.toString().padStart(2,"0")}`, t.classList.toggle("warning", this.timeRemaining <=

          30)

      }

    }

    showGiftBurst(t) {

      const e = document.getElementById(`player-${t}`);

      if (!e) return;

      const i = document.createElement("div");

      i.className = "gift-burst", i.textContent = "🎁", e.style.position = "relative", e.appendChild(i), setTimeout((

      () => i.remove()), 800)

    }

    showDrawModal(t = null) {

      let e;

      const i = this.finalPlayers || this.players;

      if (t && 0 !== t.length) {

        e =

          `\n\t\t\t\t\t<div class="battle-results">\n\t\t\t\t\t\t<div class="battle-draw-notice">\n\t\t\t\t\t\t\t<h3 style="margin: 15px 0;">It's a Draw!</h3>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t${t.map((t=>`\n\t\t\t\t\t<div class="battle-winner-item" style="background: linear-gradient(135deg, #95a5a6 0%, #bdc3c7 100%);">\n\t\t\t\t\t\t<img src="${t.avatar}" class="battle-winner-avatar">\n\t\t\t\t\t\t<div class="battle-winner-info">\n\t\t\t\t\t\t\t<div class="battle-winner-name">🤝 ${t.name}</div>\n\t\t\t\t\t\t\t<div class="battle-winner-points">${t.score} points</div>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`)).join("")}\n\t\t\t\t\t\t<div class="battle-all-players">\n\t\t\t\t\t\t\t<h4>Final Scores:</h4>\n\t\t\t\t\t\t\t${i.map((t=>`\n\t\t\t\t\t<div class="battle-player-result">\n\t\t\t\t\t\t<span>${t.name}</span>\n\t\t\t\t\t\t<span class="battle-player-score">${t.score} pts</span>\n\t\t\t\t\t</div>\n\t\t\t\t`)).join("")}\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

      } else {

        e =

          `\n\t\t\t\t\t<div class="battle-results">\n\t\t\t\t\t\t<div class="battle-draw-notice">\n\t\t\t\t\t\t\t<i class="fa fa-handshake-o" style="font-size: 48px; color: #222;"></i>\n\t\t\t\t\t\t\t<h3 style="margin: 15px 0;">It's a Draw!</h3>\n\t\t\t\t\t\t\t<p style="color: #7f8c8d;">No points were scored</p>\n\t\t\t\t\t\t</div>\n\t\t\t\t\t\t<div class="battle-all-players">\n\t\t\t\t\t\t\t<h4>Players:</h4>\n\t\t\t\t\t\t\t${i.map((t=>`\n\t\t\t\t\t<div class="battle-player-result">\n\t\t\t\t\t\t<img src="${t.avatar}" class="battle-draw-avatar">\n\t\t\t\t\t\t<span>${t.name}</span>\n\t\t\t\t\t\t<span class="battle-player-score">0 pts</span>\n\t\t\t\t\t</div>\n\t\t\t\t`)).join("")}\n\t\t\t\t\t\t</div>\n\t\t\t\t\t</div>\n\t\t\t\t`

      }

      window.MicModal && window.MicModal.show("Battle Draw", e)

    }

    end(t = "timer") {

      if (this.hasEnded) return C("[Battle] Already ended, ignoring duplicate end call"), this.finalWinners || [];

      C("[Battle] Ending battle, reason:", t), this.hasEnded = !0, this.isActive = !1, this._stopMonitoring = !0, this

        .timer && (clearInterval(this.timer), this.timer = null, C("[Battle] Timer cleared"));

      const e = this.players.map((t => ({

        id: t.id,

        name: t.name,

        avatar: t.avatar,

        score: t.score,

        micId: t.micId,

        color: t.color

      })));

      e.sort(((t, e) => e.score - t.score));

      const i = document.getElementById("battle-gift-toggle");

      if (i && (i.style.display = "none"), this.finalPlayers = e, this.endReason = t, setTimeout((() => {

          this.hasEnded && (this.hide(), C("[Battle] UI hidden after timeout"))

        }), 2e3), window.msio && window.msio.connected && a.canDetermineWinner()) {

        setTimeout((() => {

          C("[Battle] Sending winner request"), window.msio.emit("determine_battle_winner", {

            room_id: M,

            battle_id: this.battleId,

            reason: t,

            final_scores: e

          })

        }), "last_standing" === t ? 1e3 : 0), this._fallbackTimeout = setTimeout((() => {

          if (this._modalShown) return void C("[Battle] Modal already shown, skipping fallback");

          let i;

          if (C("[Battle] Server timeout - showing fallback"), this._modalShown = !0, "last_standing" === t) i =

            e.slice(0, 1);

          else {

            const t = Math.max(...e.map((t => t.score)));

            i = e.filter((e => e.score === t))

          }

          this.finalWinners = i, this.showWinnerModal(i)

        }), 5e3)

      }

      return e

    }

    forceHide() {

      C("[Battle] Force hiding UI"), this.isActive = !1, this.hasEnded = !0, this.timer && (clearInterval(this.timer),

        this.timer = null), this._fallbackTimeout && (clearTimeout(this._fallbackTimeout), this._fallbackTimeout =

        null), this.hide();

      const t = document.getElementById("battle-gift-toggle");

      t && (t.style.display = "none")

    }

    reset() {

      C("[Battle] Performing complete reset"), this.isActive = !1, this.hasEnded = !1, this._modalShown = !1, this

        .players = [], this.finalPlayers = null, this.finalWinners = null, this.timeRemaining = 300, this.battleId =

        null, this.endReason = null, this.timer && (clearInterval(this.timer), this.timer = null), this

        ._fallbackTimeout && (clearTimeout(this._fallbackTimeout), this._fallbackTimeout = null), this.hide();

      const t = document.getElementById("battle-gift-toggle");

      t && (t.style.display = "none");

      const e = document.getElementById("playersContainer");

      e && (e.innerHTML = "");

      const i = document.getElementById("progressBar");

      i && (i.innerHTML = ""), C("[Battle] Reset complete - ready for new battle")

    }

    showWinnerModal(t) {

      const e = "last_standing" === this.endReason,

        i =

        `\n\t\t\t\t<div class="battle-results">\n\t\t\t\t\t<div class="confetti-container"></div>\n\t\t\t\t\t${t.map((t=>`\n\t\t\t\t<div class="battle-winner-item">\n\t\t\t\t\t<img src="${t.avatar}" class="battle-winner-avatar">\n\t\t\t\t\t<div class="battle-winner-info">\n\t\t\t\t\t\t<div class="battle-winner-name">🏆 ${t.name}</div>\n\t\t\t\t\t\t<div class="battle-winner-points">${t.score} points</div>\n\t\t\t\t\t\t${e?'<div class="battle-winner-method">Won by opponent surrender</div>':""}\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t`)).join("")}\n\t\t\t\t\t<div class="battle-all-players">\n\t\t\t\t\t\t<h4>Final Scores:</h4>\n\t\t\t\t\t\t${(this.finalPlayers||this.players).map((t=>`\n\t\t\t\t<div class="battle-player-result">\n\t\t\t\t\t<span>${t.name}</span>\n\t\t\t\t\t<span class="battle-player-score">${t.score} pts</span>\n\t\t\t\t</div>\n\t\t\t`)).join("")}\n\t\t\t\t\t</div>\n\t\t\t\t</div>\n\t\t\t`;

      if (window.MicModal) {

        const n = e ? "Battle Winner! (Surrender)" : t.length > 1 ? "Battle Winners!" : "Battle Winner!";

        window.MicModal.show(n, i), setTimeout((() => {

          this.triggerConfetti()

        }), 100)

      }

    }

    triggerConfetti() {

      const t = document.querySelector(".confetti-container");

      if (t) {

        for (let e = 0; e < 50; e++) {

          const e = document.createElement("div");

          e.className = "confetti";

          const i = 100 * Math.random(),

            n = 3 * Math.random(),

            o = 3 + 2 * Math.random(),

            s = ["#ffd700", "#ff6b6b", "#4ecdc4", "#45b7d1", "#f093fb", "#4facfe"],

            a = s[Math.floor(Math.random() * s.length)];

          e.style.left = i + "%", e.style.backgroundColor = a, e.style.animationDelay = n + "s", e.style

            .animationDuration = o + "s", t.appendChild(e)

        }

        setTimeout((() => {

          t.innerHTML = ""

        }), 6e3)

      }

    }

    hide() {

      this.container && (this.container.style.display = "none")

    }

  }

  const m = new class {

      constructor(t = {}) {

        this.showNotify = t.showNotify || console.log, this.log = t.log || console.log, this.streams = new Map, this

          .preservedStreams = new Map, this.htmlAudioElements = new Map, this.audioNodes = new Map, this.retryTimers =

          new Map, this.activeStreamIds = new Set, this.isClaimingMic = !1, this.globalMuted = !1, this.isUnlocked = !

          1, this.audioContext = null, this.gainNode = null, this.deviceInfo = this.detectDevice(), this

          .audioCapabilities = this.checkAudioCapabilities(), this.unlockState = {

            audioContextUnlocked: !1,

            htmlAudioUnlocked: !1,

            currentTime: 0,

            currentTimeStuckAt: null,

            prevState: null,

            curState: null

          }, this.platformConfig = this.getPlatformConfig(), this.init()

      }

      detectDevice() {

        const t = navigator.userAgent.toLowerCase(),

          e = /ipad|iphone|ipod/.test(t),

          i = /android/.test(t),

          n = e || i || /mobile/.test(t);

        let o = null;

        if (e) {

          const e = t.match(/os (\d+)_(\d+)/);

          o = e ? `${e[1]}.${e[2]}` : null

        } else if (i) {

          const e = t.match(/android (\d+(?:\.\d+)?)/);

          o = e ? e[1] : null

        }

        return {

          isMobile: n,

          isDesktop: !n,

          isIOS: e,

          isAndroid: i,

          osVersion: o,

          browser: this.detectBrowser(t),

          needsSpecialHandling: e && o && parseInt(o.split(".")[0]) < 15

        }

      }

      detectBrowser(t) {

        return t.includes("chrome") ? "chrome" : t.includes("firefox") ? "firefox" : t.includes("safari") ? "safari" :

          t.includes("edge") ? "edge" : "unknown"

      }

      checkAudioCapabilities() {

        const t = {

          htmlAudio: !1,

          webAudio: !1,

          mediaElement: !1,

          webAudioMediaStreamDest: !1

        };

        try {

          new Audio, t.htmlAudio = !0

        } catch (t) {}

        try {

          const e = window.AudioContext || window.webkitAudioContext;

          if (e) {

            t.webAudio = !0;

            const i = new e;

            try {

              i.createMediaStreamDestination(), t.webAudioMediaStreamDest = !0

            } catch (t) {}

            i.close()

          }

        } catch (t) {}

        try {

          document.createElement("video"), t.mediaElement = !0

        } catch (t) {}

        return t

      }

      getPlatformConfig() {

        return this.deviceInfo.isIOS ? {

          audioMethod: "html_audio",

          unlockEvents: ["click", "contextmenu", "auxclick", "dblclick", "mousedown", "mouseup", "touchend",

            "keydown", "keyup"

          ],

          audioAttributes: {

            "x-webkit-airplay": "deny",

            disableRemotePlaybook: !0,

            playsInline: !0,

            controls: !1,

            preload: "auto"

          },

          contextResumeStrategy: "aggressive",

          rebuildOnSuspension: this.deviceInfo.needsSpecialHandling

        } : this.deviceInfo.isAndroid ? {

          audioMethod: "html_audio",

          unlockEvents: ["click", "contextmenu", "auxclick", "dblclick", "mousedown", "mouseup", "touchend",

            "keydown", "keyup"

          ],

          audioAttributes: {

            playsInline: !0,

            autoplay: !0,

            controls: !1,

            muted: !1,

            preload: "metadata",

            crossOrigin: "anonymous"

          },

          contextResumeStrategy: "aggressive",

          rebuildOnSuspension: !1,

          requiresUserGesture: !0,

          audioContextLatency: "interactive",

          forceAudioElementPlayback: !0

        } : {

          audioMethod: "html_audio",

          unlockEvents: ["click", "contextmenu", "auxclick", "dblclick", "mousedown", "mouseup", "touchend",

            "keydown", "keyup"

          ],

          audioAttributes: {

            autoplay: !0,

            controls: !1

          },

          contextResumeStrategy: "minimal",

          rebuildOnSuspension: !1

        }

      }

      async init() {

        try {

          this.setupAudioContext(), this.setupUnlockSystem(), this.startHealthMonitoring(), this.log(

            "[AudioManager] Initialized for platform:", this.deviceInfo), this.log(

            "[AudioManager] Audio capabilities:", this.audioCapabilities), this.log(

            "[AudioManager] Platform config:", this.platformConfig)

        } catch (t) {

          this.log("[AudioManager] Initialization error:", t)

        }

      }

      setupAudioContext() {

        if (this.audioCapabilities.webAudio) try {

          const t = window.AudioContext || window.webkitAudioContext,

            e = {};

          this.deviceInfo.isMobile && (e.latencyHint = "interactive", e.sampleRate = 44100), this.audioContext =

            new t(e), this.unlockState.curState = this.audioContext.state, this.gainNode = this.audioContext

            .createGain(), this.gainNode.connect(this.audioContext.destination), this.audioContext.onstatechange =

            () => {

              const t = this.unlockState.curState,

                e = this.audioContext.state;

              if (this.unlockState.prevState = t, this.unlockState.curState = e, this.log(

                  `[AudioContext] State changed: ${t} -> ${e}`), this.deviceInfo.isIOS) {

                const i = "running" === e,

                  n = "suspended" === t;

                "running" === t && "interrupted" === e ? (this.log("[AudioContext] iOS interruption started"), this

                  .handleIOSInterruption(!0)) : (n || "interrupted" === t) && i && (this.log(

                  "[AudioContext] iOS interruption ended"), this.handleIOSInterruption(!1))

              }

              "running" === e && (this.unlockState.audioContextUnlocked = !0, this.isUnlocked = !0), this

                .platformConfig.rebuildOnSuspension && "suspended" === e && this.scheduleAudioRebuild()

            }

        } catch (t) {

          this.log("[AudioContext] Setup failed:", t), this.audioCapabilities.webAudio = !1

        }

      }

      setupUnlockSystem() {

        let t = !1;

        const e = this.platformConfig.unlockEvents,

          i = async n => {

            if (!t) {

              t = !0, this.log(

                `[AudioUnlock] Attempting unlock via ${n?.type||"programmatic"} on ${this.deviceInfo.isAndroid?"Android":"iOS"}`

                );

              try {

                this.deviceInfo.isAndroid ? await this.androidSpecificUnlock() : (this.audioContext &&

                  "suspended" === this.audioContext.state && (await this.audioContext.resume(), this.log(

                    "[AudioUnlock] Audio context resumed")), await this.unlockHTMLAudio()), e.forEach((t => {

                  window.removeEventListener(t, i, {

                    capture: !0,

                    passive: !0

                  }), document.removeEventListener(t, i, {

                    capture: !0,

                    passive: !0

                  })

                })), this.isUnlocked = !0, this.log("[AudioUnlock] Unlock completed successfully")

              } catch (e) {

                this.log("[AudioUnlock] Unlock failed:", e), t = !1

              }

            }

          };

        e.forEach((t => {

          window.addEventListener(t, i, {

            capture: !0,

            passive: !0

          }), this.deviceInfo.isAndroid && document.addEventListener(t, i, {

            capture: !0,

            passive: !0

          })

        })), this.audioContext && "running" === this.audioContext.state && i()

      }

      async androidSpecificUnlock() {

        this.log("[AndroidAudio] Starting Android-specific unlock sequence");

        try {

          this.audioContext && "suspended" === this.audioContext.state && (await Promise.race([this.audioContext

            .resume(), new Promise(((t, e) => setTimeout((() => e(new Error("Context resume timeout"))), 2e3)))

          ]), this.log("[AndroidAudio] Audio context resumed"));

          const t = document.createElement("audio");

          if (t.autoplay = !0, t.playsInline = !0, t.controls = !1, t.muted = !1, t.volume = .01, t.preload =

            "metadata", t.style.position = "absolute", t.style.left = "-9999px", t.style.width = "1px", t.style

            .height = "1px", document.body.appendChild(t), this.audioContext && this.audioCapabilities

            .webAudioMediaStreamDest) {

            const e = this.audioContext.createMediaStreamDestination(),

              i = this.audioContext.createOscillator(),

              n = this.audioContext.createGain();

            i.connect(n), n.connect(e), n.gain.value = .01, i.frequency.value = 440, t.srcObject = e.stream, i

            .start(), await Promise.race([t.play(), new Promise(((t, e) => setTimeout((() => e(new Error(

                "Test audio timeout"))), 2e3)))]), i.stop(), t.pause()

          } else t.src =

            "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEaAUgAAAA=",

            await Promise.race([t.play(), new Promise(((t, e) => setTimeout((() => e(new Error(

              "Test audio timeout"))), 2e3)))]), t.pause();

          t.parentNode && t.parentNode.removeChild(t), this.unlockState.htmlAudioUnlocked = !0, this.log(

            "[AndroidAudio] Android unlock sequence completed")

        } catch (t) {

          throw this.log("[AndroidAudio] Android unlock failed:", t), t

        }

      }

      async unlockHTMLAudio() {

        if (!this.unlockState.htmlAudioUnlocked) try {

          const t = document.createElement("audio");

          if (Object.assign(t, this.platformConfig.audioAttributes), this.deviceInfo.isIOS && this.audioContext &&

            this.audioCapabilities.webAudioMediaStreamDest) {

            const e = this.audioContext.createMediaStreamDestination();

            t.srcObject = e.stream

          } else t.src =

            "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEaAUgAAAA=";

          t.volume = .01;

          const e = t.play();

          e && (await e, t.pause()), this.unlockState.htmlAudioUnlocked = !0, this.log(

            "[AudioUnlock] HTML audio unlocked")

        } catch (t) {

          this.log("[AudioUnlock] HTML audio unlock failed:", t)

        }

      }

      startHealthMonitoring() {

        setInterval((() => {

          if (!this.audioContext) return;

          const t = this.audioContext.currentTime;

          this.unlockState.currentTime !== t ? (this.unlockState.currentTimeStuckAt && (this.log(

                "[HealthMonitor] AudioContext current time resumed at", t), this.unlockState

              .currentTimeStuckAt = null), this.unlockState.currentTime = t) : t !== this.unlockState

            .currentTimeStuckAt && (this.log("[HealthMonitor] AudioContext current time stuck at", t), this

              .unlockState.currentTimeStuckAt = t, "suspended" === this.audioContext.state && this.audioContext

              .resume())

        }), 5e3)

      }

      handleIOSInterruption(t) {

        t ? this.log("[iOS] Audio interruption started") : (this.log(

          "[iOS] Audio interruption ended, restoring audio"), setTimeout((() => {

          this.restoreAllAudio()

        }), 100))

      }

      scheduleAudioRebuild() {

        this._rebuildTimeout || (this._rebuildTimeout = setTimeout((() => {

          this.rebuildAudioConnections(), this._rebuildTimeout = null

        }), 1e3))

      }

      async rebuildAudioConnections() {

        this.log("[AudioRebuild] Rebuilding audio connections for iOS compatibility");

        const t = new Map(this.streams);

        this.streams.clear(), this.activeStreamIds.clear(), this.htmlAudioElements.forEach((t => {

          t.pause(), t.srcObject = null

        })), this.htmlAudioElements.clear(), this.audioNodes.forEach((t => {

          try {

            t.source.disconnect(), t.gainNode.disconnect()

          } catch (t) {}

        })), this.audioNodes.clear();

        for (const [e, i] of t) try {

          await this.addAudioStream(e, i)

        } catch (t) {

          this.log("[AudioRebuild] Failed to rebuild stream:", e, t)

        }

        this.log("[AudioRebuild] Audio rebuild completed")

      }

      async ensureAudioContextActive(t = "addAudioStream") {

        if (!this.audioContext || !this.audioCapabilities.webAudio) return;

        const e = this.audioContext.state;

        if ("suspended" !== e && "interrupted" !== e) return;

        try {

          await this.audioContext.resume(), this.log(`[AudioManager] AudioContext resumed for ${t}`)

        } catch (i) {

          this.log(`[AudioManager] AudioContext resume failed for ${t}:`, i)

        }

      }

      async addAudioStream(t, e, i = 0) {

        if (this.activeStreamIds.has(t)) return this.log(

          `[AudioManager] Stream ${t} already exists, skipping duplicate`), !1;

        this.log(

          `[AudioManager] Adding audio stream ${t} for ${this.deviceInfo.isIOS?"iOS":this.deviceInfo.isAndroid?"Android":"Desktop"}`

          ), this.activeStreamIds.add(t), await this.ensureAudioContextActive();

        const n = this.platformConfig.audioMethod;

        try {

          return "html_audio" === n ? await this.addWithHTMLAudio(t, e) : await this.addWithWebAudio(t, e), this.log(

            `[AudioManager] Successfully added ${t} with ${n}`), this.applyGlobalMuteToStream(t), !0

        } catch (o) {

          this.log(`[AudioManager] Primary method ${n} failed, trying fallback:`, o);

          try {

            return "html_audio" === n ? await this.addWithWebAudio(t, e) : await this.addWithHTMLAudio(t, e), this

              .log(`[AudioManager] Successfully added ${t} with fallback method`), this.applyGlobalMuteToStream(t), !0

          } catch (s) {

            if (this.log(`[AudioManager] Both methods failed for ${t}:`, s), this.activeStreamIds.delete(t), i < 2) {

              const a = i + 1;

              this.log(`[AudioManager] Scheduling retry ${a} for stream ${t}`), setTimeout((() => {

                this.activeStreamIds.has(t) || this.addAudioStream(t, e, a).catch((e => {

                  this.log(`[AudioManager] Retry ${a} failed for ${t}:`, e)

                }))

              }), 400 * (a + 1))

            }

            return !1

          }

        }

      }

      handleMobileAudioDucking() {

        this.deviceInfo.isMobile && (this.htmlAudioElements.forEach(((t, e) => {

          t && g && 1 === v && (t.volume = this.globalMuted ? 0 : 1, t.muted = !1, t.autoplay = !0, this

            .audioContext && "suspended" === this.audioContext.state && this.audioContext.resume())

        })), this.audioNodes.forEach(((t, e) => {

          t.gainNode && g && 1 === v && (t.gainNode.gain.value = this.globalMuted ? 0 : 1)

        })))

      }

      applyGlobalMuteToStream(t) {

        if (!this.globalMuted) return;

        const e = this.htmlAudioElements.get(t);

        e && (e.volume = 0, this.log(`[AudioManager] Applied global mute to HTML audio ${t}`));

        const i = this.audioNodes.get(t);

        i && i.gainNode && (i.gainNode.gain.value = 0, this.log(

          `[AudioManager] Applied global mute to Web Audio ${t}`))

      }

      async addWithHTMLAudio(t, e) {

        const i = document.createElement("audio"),

          n = this.deviceInfo.isAndroid ? "Android" : this.deviceInfo.isIOS ? "iOS" : "Desktop";

        return Object.assign(i, this.platformConfig.audioAttributes), i.id = `audio_stream_${t}`, i.dataset.streamId =

          t, this.deviceInfo.isAndroid ? (i.autoplay = !0, i.playsInline = !0, i.controls = !1, i.muted = !1,

            e instanceof MediaStream ? i.srcObject = e : (i.crossOrigin = "anonymous", i.src = e), g && 1 === v ? (i

              .volume = this.globalMuted ? 0 : 1, i.preload = "auto", i.autoplay = !0, i.muted = !1) : i.volume = this

            .globalMuted ? 0 : 1, i.style.position = "absolute", i.style.left = "-9999px", i.style.width = "1px", i

            .style.height = "1px", document.body.appendChild(i)) : this.deviceInfo.isIOS ? (i.srcObject = e, g &&

            1 === v ? (i.volume = this.globalMuted ? 0 : 1, i.setAttribute("webkit-playsinline", "true"), i

              .setAttribute("x-webkit-airplay", "deny")) : i.volume = this.globalMuted ? 0 : 1) : (e instanceof MediaStream ?

            i.srcObject = e : (i.crossOrigin = "anonymous", i.src = e), i.volume = this.globalMuted ? 0 : 1), new Promise(((o,

            s) => {

            let a = !1,

              r = !1;

            const c = async () => {

                if (a || r) return;

                r = !0, this.log(`[HTMLAudio] Attempting playback for ${t} on ${n}`);

                try {

                  const s = i.play();

                  s && await s, this.deviceInfo.isMobile && g && 1 === v && setTimeout((() => {

                    i.volume = this.globalMuted ? 0 : 1

                  }), 500), h()

                } catch (l) {

                  if (this.log(`[HTMLAudio] Play failed for ${t}:`, l), r = !1, "NotAllowedError" === l.name ||

                    "SecurityError" === l.name) return void(this.deviceInfo.isAndroid ? this.scheduleAndroidAudioUnlock(i, t, e,

                    h, d) : this.schedulePlaybackUnlock(i, t, e, h, d));

                  d(l)

                }

              },

              d = l => {

                a || (a = !0, f(), i.srcObject = null, i.parentNode && i.parentNode.removeChild(i), s(l))

              },

              h = () => {

                a || (a = !0, f(), this.htmlAudioElements.set(t, i), this.streams.set(t, e), i.volume = this.globalMuted ? 0 :

                  1, this.log(`[HTMLAudio] ${n} audio playing ${t}`), this.deviceInfo.isMobile && this

                  .startMobileAudioMonitoring(t), o(!0))

              },

              f = () => {

                i.removeEventListener("canplay", c), i.removeEventListener("canplaythrough", c), i.removeEventListener(

                  "loadeddata", p), i.removeEventListener("loadedmetadata", p), i.removeEventListener("error", m)

              },

              p = () => {

                r || c()

              },

              m = l => {

                this.log(`[HTMLAudio] Error event for ${t}:`, l), d(l instanceof Error ? l : new Error("HTML audio error"))

              };

            i.addEventListener("canplay", c, {

              once: !0

            }), i.addEventListener("canplaythrough", c, {

              once: !0

            }), i.addEventListener("loadeddata", p, {

              once: !0

            }), i.addEventListener("loadedmetadata", p, {

              once: !0

            }), i.addEventListener("error", m, {

              once: !0

            }), setTimeout((() => {

              a || d(new Error("HTML audio timeout"))

            }), 3500), this.deviceInfo.isAndroid || c()

          }))

      }

      startMobileAudioMonitoring(t) {

        if (!this.deviceInfo.isMobile) return;

        const e = setInterval((() => {

          if (!this.htmlAudioElements.has(t)) return void clearInterval(e);

          const i = this.htmlAudioElements.get(t);

          i && g && 1 === v && (i.volume < 1 && !this.globalMuted && (i.volume = 1), this.audioContext &&

            "suspended" === this.audioContext.state && this.audioContext.resume())

        }), 2e3)

      }

      scheduleAndroidAudioUnlock(t, e, i, n, o) {

        this.log(`[AndroidAudio] Scheduling audio unlock for ${e}`);

        let s = !1;

        const a = ["touchstart", "touchend", "click", "mousedown"],

          r = async c => {

            if (!s) {

              s = !0, this.log(`[AndroidAudio] Unlocking via ${c.type} for ${e}`), a.forEach((t => {

                document.removeEventListener(t, r, {

                  capture: !0

                })

              }));

              try {

                await t.play(), this.htmlAudioElements.set(e, t), this.streams.set(e, i), this.log(

                  `[AndroidAudio] Unlocked and playing ${e}`), n(!0)

              } catch (i) {

                this.log(`[AndroidAudio] Unlock failed for ${e}:`, i), t.parentNode && t.parentNode.removeChild(t),

                  o(i)

              }

            }

          };

        a.forEach((t => {

          document.addEventListener(t, r, {

            capture: !0,

            once: !0

          })

        })), setTimeout((() => {

          s || (s = !0, a.forEach((t => {

            document.removeEventListener(t, r, {

              capture: !0

            })

          })), t.parentNode && t.parentNode.removeChild(t), this.log(

            `[AndroidAudio] Unlock timeout for ${e}`), o(new Error("Android audio unlock timeout")))

        }), 5e3)

      }

      schedulePlaybackUnlock(t, e, i, n, o) {

        this.log(`[HTMLAudio] Scheduling playback unlock for ${e}`);

        let s = !1;

        const a = ["click", "touchstart", "touchend", "keydown"],

          r = async l => {

            if (!s) {

              s = !0, this.log(`[HTMLAudio] Unlock attempt via ${l.type} for ${e}`), a.forEach((t => {

                document.removeEventListener(t, r, {

                  capture: !0

                })

              }));

              try {

                await t.play(), this.htmlAudioElements.set(e, t), this.streams.set(e, i), this.log(

                  `[HTMLAudio] Playback unlocked for ${e}`), n(!0)

              } catch (i) {

                this.log(`[HTMLAudio] Unlock failed for ${e}:`, i), t.parentNode && t.parentNode.removeChild(t), o(i)

              }

            }

          };

        a.forEach((t => {

          document.addEventListener(t, r, {

            capture: !0,

            once: !0

          })

        })), setTimeout((() => {

          s || (s = !0, a.forEach((t => {

            document.removeEventListener(t, r, {

              capture: !0

            })

          })), t.parentNode && t.parentNode.removeChild(t), this.log(

            `[HTMLAudio] Playback unlock timeout for ${e}`), o(new Error("audio_unlock_timeout")))

        }), 5e3)

      }

      async addWithWebAudio(t, e) {

        if (!this.audioContext || !this.audioCapabilities.webAudio) throw new Error("Web Audio API not available");

        "suspended" === this.audioContext.state && await this.audioContext.resume();

        const i = this.audioContext.createMediaStreamSource(e),

          n = this.audioContext.createGain();

        n.gain.value = this.globalMuted ? 0 : 1;

        try {

          i.connect(n), n.connect(this.audioContext.destination)

        } catch (t) {

          throw i.disconnect(), n.disconnect(), t

        }

        return this.audioNodes.set(t, {

          source: i,

          gainNode: n

        }), this.streams.set(t, e), this.log(`[WebAudio] Added ${t}`), !0

      }

      removeAudioStream(t) {

        this.log(`[AudioManager] Removing audio stream ${t}`), this.activeStreamIds.delete(t);

        const e = this.htmlAudioElements.get(t);

        e && (e.pause(), e.srcObject = null, e.parentNode && e.parentNode.removeChild(e), this.htmlAudioElements

          .delete(t));

        const i = this.audioNodes.get(t);

        if (i) {

          try {

            i.source.disconnect(), i.gainNode.disconnect()

          } catch (t) {}

          this.audioNodes.delete(t)

        }

        this.streams.delete(t)

      }

      async comprehensiveUnlock(t) {

        this.log(`[AudioUnlock] Comprehensive unlock via: ${t}`);

        try {

          return "manual" === t || t.includes("mic") ? (this.isUnlocked = !0, !0) : (this.audioContext &&

            "suspended" === this.audioContext.state && await this.audioContext.resume(), await this

            .unlockHTMLAudio(), this.isUnlocked = !0, !0)

        } catch (t) {

          return this.log("[AudioUnlock] Failed:", t), this.isUnlocked = !0, !0

        }

      }

      setGlobalMute(t) {

        const e = this.globalMuted;

        this.globalMuted = t, this.log(

            `[AudioManager] Global mute set to: ${t} (was: ${e}) Platform: ${this.deviceInfo.isIOS?"iOS":"Other"}`),

          this.deviceInfo.isIOS ? this.handleIOSMuting(t) : this.handleStandardMuting(t), this.persistGlobalMuteState(

            t)

      }

      handleIOSMuting(t) {

        this.log(`[AudioManager] Applying iOS-specific mute: ${t}`), this.htmlAudioElements.forEach(((e, i) => {

          t ? (e.pause(), e.muted = !0, e.volume = 0) : (e.muted = !1, e.volume = 1, e.play().catch((t => {

            this.log(`[AudioManager] iOS audio play failed for ${i}:`, t.message), setTimeout((() => {

              e.play().catch((() => {}))

            }), 500)

          }))), this.log(

            `[AudioManager] iOS HTML Audio ${i}: muted=${e.muted}, volume=${e.volume}, paused=${e.paused}`)

        })), this.audioNodes.forEach(((e, i) => {

          e.gainNode && (t ? e.gainNode.gain.setValueAtTime(0, this.audioContext.currentTime) : e.gainNode.gain

            .setValueAtTime(1, this.audioContext.currentTime), this.log(

              `[AudioManager] iOS Web Audio ${i} gain set to: ${e.gainNode.gain.value}`))

        })), this.audioContext && (t ? this.log("[AudioManager] iOS: Context state during mute:", this.audioContext

          .state) : "suspended" === this.audioContext.state && this.audioContext.resume().then((() => {

          this.log("[AudioManager] iOS: Audio context resumed for unmute")

        })).catch((t => {

          this.log("[AudioManager] iOS: Failed to resume audio context:", t.message)

        })))

      }

      handleStandardMuting(t) {

        this.htmlAudioElements.forEach(((e, i) => {

          e.volume = t ? 0 : 1, this.log(`[AudioManager] Updated HTML audio ${i} volume to: ${e.volume}`)

        })), this.audioNodes.forEach(((e, i) => {

          e.gainNode && (e.gainNode.gain.value = t ? 0 : 1, this.log(

            `[AudioManager] Updated Web Audio ${i} gain to: ${e.gainNode.gain.value}`))

        }))

      }

      persistGlobalMuteState(t) {

        const e = t.toString();

        let i = !1;

        try {

          sessionStorage.setItem("global_audio_muted", e), i = !0, this.log(

            `[AudioManager] Persisted global mute state via sessionStorage: ${t}`)

        } catch (t) {

          this.log("[AudioManager] sessionStorage failed:", t)

        }

        if (!i) try {

          localStorage.setItem("global_audio_muted", e), i = !0, this.log(

            `[AudioManager] Persisted global mute state via localStorage: ${t}`)

        } catch (t) {

          this.log("[AudioManager] localStorage failed:", t)

        }

        if (!i) try {

          window._globalAudioMuted = t, i = !0, this.log(

            `[AudioManager] Persisted global mute state via window variable: ${t}`)

        } catch (t) {

          this.log("[AudioManager] window variable fallback failed:", t)

        }

        if (!i) try {

          const e = new URL(window.location);

          t ? e.searchParams.set("audio_muted", "1") : e.searchParams.delete("audio_muted"), this._urlBackupMuted =

            t, i = !0, this.log(`[AudioManager] Used URL parameter backup for mute state: ${t}`)

        } catch (t) {

          this.log("[AudioManager] URL parameter backup failed:", t)

        }

        i || this.log("[AudioManager] WARNING: Failed to persist global mute state with all methods")

      }

      loadGlobalMuteState() {

        let t = null;

        try {

          const e = sessionStorage.getItem("global_audio_muted");

          null !== e && (t = "true" === e, this.log(

            `[AudioManager] Loaded global mute state from sessionStorage: ${t}`))

        } catch (t) {

          this.log("[AudioManager] sessionStorage load failed:", t)

        }

        if (null === t) try {

          const e = localStorage.getItem("global_audio_muted");

          null !== e && (t = "true" === e, this.log(

            `[AudioManager] Loaded global mute state from localStorage: ${t}`))

        } catch (t) {

          this.log("[AudioManager] localStorage load failed:", t)

        }

        if (null === t) try {

          void 0 !== window._globalAudioMuted && (t = window._globalAudioMuted, this.log(

            `[AudioManager] Loaded global mute state from window variable: ${t}`))

        } catch (t) {

          this.log("[AudioManager] window variable load failed:", t)

        }

        if (null === t) try {

          const e = new URL(window.location);

          e.searchParams.has("audio_muted") ? (t = "1" === e.searchParams.get("audio_muted"), this.log(

              `[AudioManager] Loaded global mute state from URL parameter: ${t}`)) : void 0 !== this

            ._urlBackupMuted && (t = this._urlBackupMuted, this.log(

              `[AudioManager] Loaded global mute state from URL backup: ${t}`))

        } catch (t) {

          this.log("[AudioManager] URL parameter load failed:", t)

        }

        return null !== t ? (this.globalMuted = t, this.log(`[AudioManager] Applied loaded global mute state: ${t}`),

          t) : (this.log("[AudioManager] No saved global mute state found, defaulting to false"), !1)

      }

      isGloballyMuted() {

        return this.globalMuted

      }

      forceHTMLAudioMode() {

        this.log("[AudioManager] Forcing HTML Audio mode"), this.platformConfig.audioMethod = "html_audio";

        new Map(this.streams).forEach(((t, e) => {

          this.removeAudioStream(e), setTimeout((() => {

            this.addAudioStream(e, t)

          }), 500)

        })), this.showNotify("Switched to HTML Audio mode", "info")

      }

      restoreAllAudio() {

        this.log("[AudioManager] Restoring all audio streams"), this.audioContext && "suspended" === this.audioContext

          .state && this.audioContext.resume(), this.deviceInfo.isIOS ? (this.log(

            "[AudioManager] iOS-specific audio restoration"), this.htmlAudioElements.forEach(((t, e) => {

            (t.paused || t.muted) && (this.log(`[AudioManager] Restoring iOS audio ${e}`), t.muted = this

              .globalMuted, t.volume = this.globalMuted ? 0 : 1, this.globalMuted || t.play().catch((i => {

                this.log(`[AudioRestore] iOS restore failed for ${e}:`, i), setTimeout((() => {

                  this.globalMuted || t.play().catch((() => {

                    this.log(`[AudioRestore] iOS second attempt failed for ${e}`)

                  }))

                }), 1e3)

              })))

          })), this.audioNodes.forEach(((t, e) => {

            if (t.gainNode) {

              const i = this.globalMuted ? 0 : 1;

              t.gainNode.gain.setValueAtTime(i, this.audioContext.currentTime), this.log(

                `[AudioManager] iOS Web Audio ${e} restored to gain: ${i}`)

            }

          }))) : this.htmlAudioElements.forEach(((t, e) => {

            t.paused && t.play().catch((t => {

              this.log(`[AudioRestore] Failed to restore ${e}:`, t)

            }))

          }))

      }

      preserveStreamsForMicClaiming() {

        this.log("[AudioManager] Preserving streams for mic claiming"), this.isClaimingMic = !0, this.preservedStreams

          .clear(), this.streams.forEach(((t, e) => {

            let i = "unknown";

            this.htmlAudioElements.has(e) ? i = "html_audio" : this.audioNodes.has(e) && (i = "web_audio"), this

              .preservedStreams.set(e, {

                stream: t,

                method: i,

                preservedAt: Date.now()

              }), this.log(`[AudioManager] Preserved stream ${e} using method ${i}`)

          })), this.log(`[AudioManager] Preserved ${this.preservedStreams.size} streams for mic claiming`)

      }

      restorePreservedStreams() {

        if (this.log("[AudioManager] Restoring preserved streams after mic claiming"), 0 === this.preservedStreams

          .size) return this.log("[AudioManager] No preserved streams to restore"), void(this.isClaimingMic = !1);

        let t = 0;

        const e = [];

        this.preservedStreams.forEach(((i, n) => {

          if (this.log(`[AudioManager] Restoring stream ${n} with method ${i.method}`), this.streams.has(n))

            return void this.log(`[AudioManager] Stream ${n} already exists, skipping restore`);

          const o = (async () => {

            try {

              "html_audio" === i.method ? await this.addWithHTMLAudio(n, i.stream) : "web_audio" === i.method ?

                await this.addWithWebAudio(n, i.stream) : await this.addAudioStream(n, i.stream), t++, this.log(

                  `[AudioManager] Successfully restored stream ${n}`), this.applyGlobalMuteToStream(n);

              return !0

            } catch (o) {

              this.log(`[AudioManager] Failed to restore stream ${n}:`, o);

              try {

                await this.addAudioStream(n, i.stream, 1), t++, this.log(

                  `[AudioManager] Restored stream ${n} with fallback method`), this.applyGlobalMuteToStream(n);

                return !0

              } catch (t) {

                return this.log(`[AudioManager] Failed to restore stream ${n} with fallback:`, t), !1

              }

            }

          })();

          e.push(o)

        })), Promise.allSettled(e).then((() => {

          this.log(`[AudioManager] Stream restoration completed: ${t}/${this.preservedStreams.size} restored`),

            this.preservedStreams.clear(), this.isClaimingMic = !1, t < this.preservedStreams.size && this

            .showNotify && this.showNotify("Some audio streams could not be restored. You may need to refresh.",

              "warning")

        }))

      }

      completeCleanup() {

        this.log("[AudioManager] Starting complete cleanup..."), this.activeStreamIds.clear(), this.preservedStreams

          .clear(), this.htmlAudioElements.forEach(((t, e) => {

            t.pause(), t.srcObject = null, t.parentNode && t.parentNode.removeChild(t)

          })), this.htmlAudioElements.clear(), this.audioNodes.forEach((t => {

            try {

              t.source.disconnect(), t.gainNode.disconnect()

            } catch (t) {}

          })), this.audioNodes.clear(), this.streams.clear(), this.retryTimers.forEach((t => clearTimeout(t))), this

          .retryTimers.clear(), this.log("[AudioManager] Complete cleanup finished")

      }

      gracefulShutdown() {

        this.log("[AudioManager] Graceful shutdown"), this._rebuildTimeout && (clearTimeout(this._rebuildTimeout),

            this._rebuildTimeout = null), this.completeCleanup(), this.audioContext && "closed" !== this.audioContext

          .state && this.audioContext.close()

      }

      getDebugInfo() {

        return {

          platform: this.deviceInfo,

          config: this.platformConfig,

          streamsCount: this.streams.size,

          htmlElementsCount: this.htmlAudioElements.size,

          webAudioNodesCount: this.audioNodes.size,

          activeStreamIds: Array.from(this.activeStreamIds),

          isUnlocked: this.isUnlocked,

          globalMuted: this.globalMuted,

          isClaimingMic: this.isClaimingMic,

          audioCapabilities: this.audioCapabilities,

          unlockState: this.unlockState,

          audioContextState: this.audioContext?.state

        }

      }

      resumeAllAudio() {

        return this.restoreAllAudio()

      }

      attemptUnlock(t = "manual") {

        return this.comprehensiveUnlock(t)

      }

      handleMobileInteraction() {

        return this.deviceInfo.isMobile && !this.isUnlocked ? this.comprehensiveUnlock("mobile_interaction") : Promise

          .resolve()

      }

      getStatus() {

        return this.getDebugInfo()

      }

    },

    h = new class {

      constructor() {

        this.micStates = new Map, this.userDataCache = new Map, this.localMuteStates = new Map, this.persistenceKey =

          null, this.isLoading = !1, this.autoRecoveryState = {

            attempts: new Map

          }

      }

      initialize(e) {

        this.persistenceKey = `mic_persistent_${t}${e}`, this.autoRecoveryState.attempts.clear(), manualLeaveCooldownUntil = 0, this.loadPersistedData()

      }

      cacheUserData(t, e) {

        this.userDataCache.set(String(t), {

          ...e,

          lastSeen: Date.now()

        }), this.persistData()

      }

      getCachedUserData(t) {

        return this.userDataCache.get(String(t)) || null

      }

      setLocalMuteState(t, e) {

        this.localMuteStates.set(String(t), e), this.persistData(), C(

          `[PersistentState] Set local mute state for mic ${t}: ${e}`)

      }

      getLocalMuteState(t) {

        return this.localMuteStates.get(String(t)) || !1

      }

      maybeRecoverLocalProducer(t, e) {

        try {

          const slotNumber = Number(t);

          if (Number.isNaN(slotNumber) || slotNumber <= 0 || !e || !e.user_id) return;

          const currentUserId = "undefined" != typeof user_id ? Number(user_id) : "undefined" != typeof window && "undefined" != typeof window.user_id ? Number(window.user_id) : null,
            currentUserSid = "string" == typeof f && f ? f : "undefined" != typeof window && "string" == typeof window.user_sid ? window.user_sid : null,
            slotOwnerSid = "string" == typeof e.user_sid && e.user_sid.length ? e.user_sid : null;

          if (null === currentUserId || Number(e.user_id) !== currentUserId) return;

          if (slotOwnerSid && currentUserSid && slotOwnerSid !== currentUserSid) return void C("[PersistentState] Skipping auto recovery due to SID mismatch for slot", slotNumber);

          if (!slotOwnerSid && currentUserSid && this.micStates.has(String(slotNumber))) {

            const updatedState = {
              ...e,
              user_sid: currentUserSid
            };

            this.micStates.set(String(slotNumber), updatedState);

            e = updatedState;

          }

          if (manualLeaveCooldownUntil && Date.now() < manualLeaveCooldownUntil) return void C("[PersistentState] Skipping auto recovery due to recent manual leave");

          if (!S || !S.connected) return;

          if (p.producer || p.localStream) return;

          if (m && m.isClaimingMic) return;

          const key = String(slotNumber),

            attempts = this.autoRecoveryState.attempts.get(key) || {

              inFlight: !1,

              lastAttempt: 0,

              count: 0

            },

            now = Date.now();

          if (attempts.inFlight) return;

          if (attempts.count >= 3 && now - attempts.lastAttempt < 5e3) return void C("[PersistentState] Auto recovery throttled for mic slot", slotNumber);

          attempts.inFlight = !0, attempts.lastAttempt = now, attempts.count += 1, this.autoRecoveryState.attempts.set(key, attempts), C("[PersistentState] Auto-recovering microphone slot", slotNumber, "attempt", attempts.count);

          const previousFlag = "undefined" != typeof window ? window.__msAutoRecovery : void 0;

          "undefined" != typeof window && (window.__msAutoRecovery = !0);

          Promise.resolve().then((() => j(slotNumber))).then((() => {

            C("[PersistentState] Auto recovery succeeded for slot", slotNumber);

            const t = this.autoRecoveryState.attempts.get(key);

            t && (t.count = 0, this.autoRecoveryState.attempts.set(key, t))

          })).catch((t => {

            C("[PersistentState] Auto recovery failed for slot", slotNumber, t?.message || t);

            const e = this.micStates.get(String(slotNumber));

            e && e.user_id && setTimeout((() => {

              this.maybeRecoverLocalProducer(slotNumber, this.micStates.get(String(slotNumber)))

            }), 1200)

          })).finally((() => {

            const t = this.autoRecoveryState.attempts.get(key);

            t && (t.inFlight = !1, this.autoRecoveryState.attempts.set(key, t)), "undefined" != typeof window && (void 0 === previousFlag ? delete window.__msAutoRecovery : window.__msAutoRecovery = previousFlag)

          }))

        } catch (t) {

          C("[PersistentState] Auto recovery error:", t?.message || t)

        }

      }

      setMicState(t, e) {

        const currentUserId = "undefined" != typeof user_id ? Number(user_id) : "undefined" != typeof window && "undefined" != typeof window.user_id ? Number(window.user_id) : null,

          slotNumber = Number(t),

          isSlotNumberValid = !Number.isNaN(slotNumber);

        if (e && e.user_id) {

          this.cacheUserData(e.user_id, {

            user_id: e.user_id,

            user_name: e.user_name,

            avatar: e.avatar,

            user_sid: e.user_sid

          });

          const isCurrentUser = null !== currentUserId && Number(e.user_id) === currentUserId,

            storedMute = this.getLocalMuteState(t),

            i = isCurrentUser ? storedMute : e.isMuted || !1;

          this.micStates.set(String(t), {

            ...e,

            isMuted: i,

            lastUpdated: Date.now(),

            persistent: !0

          }), isCurrentUser && isSlotNumberValid && (g = slotNumber, v = 1, w = !!i, this.maybeRecoverLocalProducer(slotNumber, this.micStates.get(String(t))))

        } else {

          this.micStates.delete(String(t)), this.localMuteStates.delete(String(t)), this.autoRecoveryState.attempts.delete(String(t)), isSlotNumberValid && g === slotNumber && (g = null, v = 0, w = !1)

        }

        this.persistData(), this.applyToUI(t, this.micStates.get(String(t)))

      }

      getMicState(t) {

        return this.micStates.get(String(t)) || null

      }

      applyToUI(t, e) {

        e && e.user_id ? this.updateMicUI(t, e) : this.clearMicUI(t)

      }

      applyAllToUI() {

        C("[PersistentState] Applying all states to UI");

        for (let t = 1; t <= (window.mic_count || 10); t++) this.clearMicUI(t);

        this.micStates.forEach(((t, e) => {

          t && t.user_id && this.updateMicUI(e, t)

        })), "function" == typeof adjustHeight && setTimeout((() => adjustHeight()), 200)

      }

      updateMicUI(t, e) {

        const i = $(`#avatar_mic${t}`),

          n = $(`#name_mic${t}`),

          o = $(`#muteIcon${t}`);

        if (!i.length) return;

        i.html("").append(`<img src="${e.avatar}" class="avatar_mic">`), e.user_sid !== f ? i.attr("onclick",

          `actionAudioUser(${e.user_id})`) : i.attr("onclick", `actionMAudioUser(${e.user_id}, ${t})`), o.attr(

          "onclick", `actionMAudioUser(${e.user_id}, ${t})`), n.html(

          `<p style="width:55px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${e.user_name}</p>`);

        const s = e.isMuted || !1;

        s ? o.addClass("show").show() : o.removeClass("show").hide(), y[t] = e, C(

          `[PersistentState] Updated UI for mic ${t}: ${e.user_name} (muted: ${s})`)

      }

      clearMicUI(t) {

        $(`#name_mic${t}`).html(t), $(`#avatar_mic${t}`).html('<i class="fa fa-microphone"></i>').attr("onclick", "")

          .removeClass("talking"), $(`#muteIcon${t}`).removeClass("show").hide(), delete y[t]

      }

      persistData() {

        if (this.persistenceKey) try {

          const t = {

            micStates: {},

            userCache: {},

            localMuteStates: {},

            foldState: this.getFoldState(),

            timestamp: Date.now()

          };

          this.micStates.forEach(((e, i) => {

            t.micStates[i] = e

          })), this.userDataCache.forEach(((e, i) => {

            t.userCache[i] = e

          })), this.localMuteStates.forEach(((e, i) => {

            t.localMuteStates[i] = e

          })), sessionStorage.setItem(this.persistenceKey, JSON.stringify(t))

        } catch (t) {

          console.warn("[PersistentState] Failed to persist data:", t)

        }

      }

      loadPersistedData() {

        if (this.persistenceKey) {

          try {

            const t = sessionStorage.getItem(this.persistenceKey);

            if (t) {

              const e = JSON.parse(t);

              if (Date.now() - e.timestamp < 3e5) return Object.keys(e.micStates || {}).forEach((t => {

                e.micStates[t] && this.micStates.set(t, e.micStates[t])

              })), Object.keys(e.userCache || {}).forEach((t => {

                e.userCache[t] && this.userDataCache.set(t, e.userCache[t])

              })), Object.keys(e.localMuteStates || {}).forEach((t => {

                this.localMuteStates.set(t, e.localMuteStates[t])

              })), void 0 !== e.foldState && this.restoreFoldState(e.foldState), C(

                "[PersistentState] Loaded persisted data:", Object.keys(e.micStates || {}).length, "mics"), !0

            }

          } catch (t) {

            console.warn("[PersistentState] Failed to load persisted data:", t)

          }

          return !1

        }

      }

      getFoldState() {

        try {

          return "true" === localStorage.getItem("mic_container_folded")

        } catch (t) {

          return !1

        }

      }

      restoreFoldState(t) {

        setTimeout((() => {

          const e = document.getElementById("room_mic_ui"),

            i = document.getElementById("mic-container"),

            n = document.getElementById("fold-icon");

          e && i && n && (t ? (e.classList.add("mic-container-folded"), e.classList.remove(

            "mic-container-expanded"), setTimeout((() => {

            $("#mic-container").slideUp(100)

          }), 2e3)) : (e.classList.add("mic-container-expanded"), e.classList.remove(

            "mic-container-folded"), setTimeout((() => {

              $("#mic-container").slideDown(100)

            }), 2e3)))

        }), 100)

      }

      broadcastMuteState(t, e) {

        S && S.connected && S.emit("user_mute_state", {

          user_id: user_id,

          room_id: k(M),

          mic_id: t,

          is_muted: e,

          user_name: my_username || "User"

        })

      }

      showLoadingUI() {

        const t = document.getElementById("room_mic_ui");

        t && (t.innerHTML = G(window.mic_count, !0))

      }

      hideLoadingUI() {

        const t = document.getElementById("room_mic_ui");

        t && t.innerHTML.includes("fa-spinner") && (t.innerHTML = G(window.mic_count), K(), P(), this.applyAllToUI())

      }

      clearAll() {

        C("[PersistentState] Performing complete state clear"), this.micStates.clear(), this.userDataCache.clear(),

          this.localMuteStates.clear(), this.autoRecoveryState.attempts.clear();

        for (let t = 1; t <= 20; t++) this.clearMicUI(t);

        manualLeaveCooldownUntil = 0;

        if (Object.keys(y).forEach((t => {

            delete y[t]

          })), this.persistenceKey) try {

          sessionStorage.removeItem(this.persistenceKey)

        } catch (t) {}

        C("[PersistentState] Complete state clear finished")

      }

    },

    p = {

      device: null,

      recvTransport: null,

      sendTransport: null,

      consumers: new Map,

      producer: null,

      localStream: null,

      reinitTimer: null

    };

  let f = null,

    g = null,

    v = 0,

    w = !1,

    manualLeaveCooldownUntil = 0;

  const y = {};

  let _, b, M = null,

    S = null,

    I = null,

    A = !0,

    E = 0;



  function k(e) {

    const i = String(e);

    return i.startsWith(t) ? i : t + i

  }



  function C() {

    try {

      var n = [].slice.call(arguments),

        o = {

          time: Date.now(),

          args: n.slice()

        };

      if (window.micStageLogger && typeof window.micStageLogger.record === 'function') window.micStageLogger.record(o);

      else {

        var e = window.micStageLog = window.micStageLog || [];

        e.push(o), e.length > 300 && e.shift()

      }

      console.log.apply(console, ['[AudioSystem]'].concat(n))

    } catch (t) {}

  }



  function T() {

    if (M && S && S.connected) {

      C("[REJOIN] Attempting to rejoin current room:", M);

      try {

        S.emit("rejoin_room_request", {

          room_id: x(M),

          user_sid: f,

          user_id: user_id

        })

      } catch (t) {

        C("[REJOIN] Error sending rejoin request:", t), setTimeout((() => {

          try {

            S.emit("set_room_data", nt({

              room_id: x(M),

              user_sid: f || user_id + "-" + Math.floor(1e6 * Math.random())

            }))

          } catch (t) {

            C("[REJOIN] Fallback rejoin failed:", t)

          }

        }), 1e3)

      }

    } else C("[REJOIN] Cannot rejoin - missing room ID or socket connection")

  }



  function x(e) {

    const i = String(e);

    return i.startsWith(t) ? i.substring(t.length) : i

  }



  function installResetRoomHook(t = 0) {

    if (window.__micStageResetPatched) return;

    if ("function" != typeof window.resetRoom) return t >= 20 ? void C("[ResetHook] resetRoom not available after retries") : void setTimeout((() => installResetRoomHook(t + 1)), 500);

    const e = window.resetRoom;

    if ("function" != typeof e) return;

    window.resetRoom = function() {

      const t = "undefined" != typeof window.user_room ? window.user_room : null,

        i = arguments && arguments.length > 0 ? arguments[0] : null,

        n = e.apply(this, arguments);

      try {

        const e = i && i.room_id ? i.room_id : "undefined" != typeof window.user_room ? window.user_room : null;

        if (e && e !== t) {

          if ("function" == typeof window.switchToRoom) window.switchToRoom(e, i);

          else if (g && "function" == typeof window.msLeaveMyMic) window.msLeaveMyMic(g)

        }

      } catch (o) {

        C("[ResetHook] Error handling room switch:", o?.message || o)

      }

      return n

    }, window.__micStageResetPatched = !0, C("[ResetHook] resetRoom hook installed")

  }



  function N() {

    const t = !document.hidden,

      e = Date.now(),

      i = A;

    A = t, C("[Visibility] Page visibility changed:", t ? "visible" : "hidden"), !i && t && (E = e, setTimeout((() => {

      C("[Visibility] Handling page became visible..."), m.resumeAllAudio(), h.applyAllToUI(), S.emit(

        "heartbeat")

    }), 1e3))

  }



  function B(t, e, i) {

    C("[Emoji] Showing emoji:", e, "on mic", t, "by", i);

    const n = document.getElementById("avatar_mic" + t);

    if (!n) return void C("[Emoji] Mic element not found:", "avatar_mic" + t);

    const o = n.querySelector(".emoji-overlay");

    o && o.remove();

    const s = document.createElement("div");

    s.className = "emoji-overlay", s.innerHTML =

      `<img src="addons/mic_stage/files/emoji/${e}" style="width: 50px; height: 50px;">`, "static" === window.getComputedStyle(

      n).position && (n.style.position = "relative"), n.appendChild(s), setTimeout((() => {

      s && s.parentNode && s.remove()

      }), 4e3)

  }



  function P() {

    const t = $("#mute_icon"),

      e = $("#join_broadcast"),

      i = $("#mute_toggle");

    m.isGloballyMuted() ? (t.removeClass("fa-volume-up").addClass("fa-volume-off"), e.hide(), i.show()) : (t

      .removeClass("fa-volume-off").addClass("fa-volume-up"), i.hide(), e.show())

  }



  function G(t, e = !1) {

    let i =

      '\n\t\t<div class="mic-stage-wrapper">\n\t\t\t<div class="mic-stage-overlay"></div>\n\t\t\t<div class="mic-stage-inner">\n\t\t\t\t<div class="icon-container" id="mic-container">';

    for (let n = 1; n <= t; n++) i +=

      `\n\t\t\t<div class="icon-box star_audio">\n\t\t\t\t<div id="avatar_mic${n}" class="icon">\n\t\t\t\t\t<span id="mic${n}">\n\t\t\t\t\t\t${e?'<i class="fa fa-spinner fa-spin"></i>':'<i class="fa fa-microphone"></i>'}\n\t\t\t\t\t</span>\n\t\t\t\t</div>\n\t\t\t\t<i id="muteIcon${n}" class="fa fa-microphone-slash mic-muted-icon" style="display: none;"></i>\n\t\t\t\t<span class="mic-slot-name" id="name_mic${n}">${e?"...":n}</span>\n\t\t\t</div>`;

    return i +=

      '\n\t\t\t\t<div class="icon-box" onclick="showMicOptions();">\n\t\t\t\t\t<div class="icon"><i class="fa fa-bars"></i></div>\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t\t<div class="mic-slot-bar">\n\t\t\t\t<button id="mic-fold-toggle" class="mic-fold-btn" onclick="toggleMicContainer()" title="Collapse/Expand Microphones">\n\t\t\t\t\t<i class="fa fa-arrows-alt-v" id="fold-icon"></i>\n\t\t\t\t</button>\n\t\t\t</div>\n\t\t</div>\n\t</div>',

      i +=

      '\n\t\t<div class="battle-progress-bar" id="battleProgressBar" style="display: none;">\n\t\t\t<div class="battle-header">\n\t\t\t\t<div class="battle-timer" id="battleTimer">5:00</div>\n\t\t\t\t<div class="battle-title">Mic Battle</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="players-container" id="playersContainer">\n\t\t\t\t\x3c!-- Players will be dynamically added here --\x3e\n\t\t\t</div>\n\t\t\t\n\t\t\t<div class="progress-container">\n\t\t\t\t<div class="progress-bar" id="progressBar">\n\t\t\t\t\t\x3c!-- Progress segments will be dynamically added here --\x3e\n\t\t\t\t</div>\n\t\t\t\t<div class="progress-labels" id="progressLabels">\n\t\t\t\t\t\x3c!-- Labels will be dynamically added here --\x3e\n\t\t\t\t</div>\n\t\t\t</div>\n\t\t\t\n\t\t\t<button id="battle-gift-toggle" class="mic-fold-btn" onclick="showBattleGifts()" title="Send Gift" style="display: none;">\n\t\t\t\t<i class="fa fa-gift" id="gift-icon"></i>\n\t\t\t</button>\n\t\t</div>\n\t',

      i

  }



  function U(t) {

    const e = `; ${document.cookie}`.split(`; ${t}=`);

    return 2 === e.length ? e.pop().split(";").shift() : null

  }



  function L() {

    if (S && S.connected) return S;

    if (S && (S.removeAllListeners(), S.disconnect()), "undefined" == typeof utk || !utk) return console.error(

      "[Auth] No token available"), showNotify("Authentication token missing", "error"), null;

    if ("undefined" == typeof user_id || !user_id) return console.error("[Auth] No user_id available"), showNotify(

      "User ID missing", "error"), null;

    const t = U(window.MS_BOOM_PREFIX + "userid"),

      e = U(window.MS_BOOM_PREFIX + "utk");

    return S = io(window.MS_SIGNAL_ORIGIN || "http://localhost", {

      path: window.MS_SIGNAL_PATH || "/ms-io/",

      reconnection: !0,

      reconnectionAttempts: 10,

      reconnectionDelay: 2e3,

      reconnectionDelayMax: 1e4,

      transports: ["websocket"],

      withCredentials: !1,

      auth: {

        utk: e,

        user_id: t,

        token: utk

      }

    }), window.msio = S, (window.micStageLogger && typeof window.micStageLogger.bindSocket === 'function' && window

      .micStageLogger.bindSocket(S)), S.on("connect", (() => {

      C("[Socket] Connected successfully"), et(), Y()

    })), S.on("connect_error", (t => {

      console.error("[Socket] Connection error:", t.message), showNotify("Failed to connect to server", "error")

    })), S.on("disconnect", (t => {

      C("[Socket] Disconnected:", t), _ && (clearInterval(_), _ = null), b && (clearTimeout(b), b = null), g &&

      H()

    })), S.on("battle_state_response", (t => {

      if (!t || !t.is_active) return;

      C("[Battle] Received battle state:", t), window.battleProgress || (window.battleProgress = new u);

      if (!window.battleProgress.isActive) {

        const e = window.battleProgress.start(t.players || null, t.time_remaining || 300, {
          suppressNotifications: !0
        });

        e && (t.scores && Object.keys(t.scores).forEach((e => {

          const i = t.scores[e];

          i > 0 && window.battleProgress.addPoints(e, i)

        })), showNotify("Rejoined active battle", "info"))

      }

    })), S.on("battle_state_updated", (t => {

      const e = document.getElementById("battle-gift-toggle");

      e && (e.style.display = t.is_active ? "block" : "none"), t.is_active || (C(

        "[Battle] Battle ended - mic claims enabled"), setTimeout((() => {

        showNotify("Battle ended - microphones now available", "info")

      }), 3500)), C("[Battle] State updated:", t.is_active ? "ACTIVE" : "INACTIVE")

    })), S.on("admin_announcement", (t => {

      AdminAnnouncement.show(t || {});

    })), S.on("battle_gift_received", (t => {

      if (C("[GIFT] Battle gift received:", t), window.battleProgress && window.battleProgress.isActive) {

        if (window.battleProgress.addPoints) {

          const e = t.total_cost || t.points || t.gift_cost;

          window.battleProgress.addPoints(t.target_player_id, e)

        }

        r(t);

        if (!t.is_big_gift) {

          const e = window.battleProgress.players.find((e => e.id == t.target_player_id)),

            i = e ? e.name : "Player",

            n = t.quantity > 1 ? ` x${t.quantity}` : "";

          showNotify(`${t.sender_name} sent ${t.gift_title}${n} to ${i}`, "gift", {

            title: "🎁 Gift Received",

            duration: 2e3

          })

        }

      } else C("[GIFT] No active battle, ignoring gift")

    })), S.off("show_entry_name"), S.on("show_entry_name", (t => {

      C("[ENTRY NAME] Got entry name for user:", t), l(t.user_name, t.name_entry, t.eclass, t.isVip, t.avatar)

    })), S.on("battle_started", (t => {

      C("[Battle] Battle started by", t.started_by), window.battleProgress ? window.battleProgress.reset() :

        window.battleProgress = new u, setTimeout((() => {

          if (window.battleProgress.start(t.players || null, t.duration || 300)) {

            const e = "undefined" != typeof my_username ? my_username : window.my_username;

            t.started_by !== e && showNotify(`${t.started_by} started a battle!`, "info")

          } else C("[Battle] Failed to start battle from server event")

        }), 200)

    })), S.on("battle_claim_blocked", (t => {

      showNotify(t.message || "Cannot join mic during battle", "warning")

    })), S.on("battle_winner_determined", (t => {

      if (C("[Battle] Server response:", t), !window.battleProgress) return;

      if (window.battleProgress._modalShown) return void C("[Battle] Modal already shown, ignoring duplicate");

      if (!window.battleProgress.isActive && window.battleProgress.hasEnded) return void C(

        "[Battle] Battle already processed, ignoring duplicate");

      window.battleProgress._fallbackTimeout && (clearTimeout(window.battleProgress._fallbackTimeout), window

          .battleProgress._fallbackTimeout = null), window.battleProgress._modalShown = !0, window.battleProgress

        .isActive = !1, window.battleProgress.hasEnded = !0, window.battleProgress.timer && (clearInterval(window

          .battleProgress.timer), window.battleProgress.timer = null), window.battleProgress._stopMonitoring = !0;

      const e = t.all_players || [],

        i = t.winners || [];

      C("[Battle] Winners from server:", i.map((t => `${t.name}(${t.score})`))), window.battleProgress

        .finalPlayers = e, window.battleProgress.finalWinners = i, setTimeout((() => {

          0 === i.length ? window.battleProgress.showDrawModal(null) : 1 === i.length ? window.battleProgress

            .showWinnerModal(i) : window.battleProgress.showDrawModal(i)

        }), 1e3)

    })), S.on("battle_invite_received", (t => {

      C("[Battle] Invitation received from", t.initiator);

      const e = "undefined" != typeof user_id ? user_id : window.user_id,

        i = t.initiator_id == e;

      t.invitees.some((t => t.id == e)) && !i ? window.MicModal && window.MicModal.showBattleInvite(t) :

        showNotify(`${t.initiator} is starting a battle with ${t.invitees.length+1} players`, "info")

    })), S.on("battle_invite_declined", (t => {

      C("[Battle] Declined by", t.decliner), showNotify(`${t.decliner} has refused to start mic battle`,

          "warning"), window.MicModal && window.MicModal.currentBattleInvite === t.battle_id && window.MicModal

        .close()

    })), S.on("battle_invite_expired", (t => {

      C("[Battle] Invitation expired"), showNotify("Battle invitation expired", "warning"), window.MicModal &&

        window.MicModal.currentBattleInvite === t.battle_id && window.MicModal.close()

    })), S.on("reconnect", (() => {

      C("[Socket] Reconnected successfully"), et(), cancelRecvTransportRecovery(), scheduleRecvTransportRecovery(

        "socket-reconnect", 500), setTimeout((() => {

        h.applyAllToUI();

        const t = h.getFoldState();

        h.restoreFoldState(t), m.resumeAllAudio()

      }), 1e3)

    })), S.on("update_mic", (t => {

      k(t.room_id) === k(M) && h.setMicState(t.micId, t)

    })), S.on("remove_mic", (t => {

      if (k(t.room_id) === k(M) && (h.setMicState(t.micId, null), window.battleProgress && window.battleProgress

          .isActive)) {

        const e = h.getMicState(t.micId);

        e && e.user_id && setTimeout((() => {

          q()

        }), 500)

      }

    })), S.on("initial_mic_status", (t => {

      C("[Socket] Received initial mic status:", Object.keys(t).length, "mics");

      for (let e = 1; e <= (window.mic_count || 10); e++) t[e] && t[e].user_id ? h.setMicState(e, {

        ...t[e],

        isMuted: t[e].isMuted || !1

      }) : h.setMicState(e, null)

    })), S.on("ms_mic_update", Z), S.on("ms_talking", tt), S.on("room_data_updated", (t => {

      k(t.room_id) === k(M) && function(t) {

        const e = I;

        I = t, window.mic_count = t.mic_count, window.mic_rank = t.mic_rank, e && e.mic_count !== t.mic_count &&

          (showNotify(`Microphone count changed from ${e.mic_count} to ${t.mic_count}`, "info", {

            title: "Room Update"

          }), X(t.mic_count));

        if (e && e.mic_rank !== t.mic_rank) {

          const i = t.mic_rank > e.mic_rank ? "increased" : "decreased";

          showNotify(`Required microphone rank ${i} from ${e.mic_rank} to ${t.mic_rank}`, "warning", {

            title: "Microphone Requirement Update"

          })

        }

      }(t)

    })), S.on("user_mute_state", (t => {

      if (k(t.room_id) === k(M) && t.user_id != user_id) {

        C(`[MuteSystem] Received mute state: User ${t.user_id} ${t.is_muted?"muted":"unmuted"} mic ${t.mic_id}`);

        const e = h.getMicState(t.mic_id);

        e && e.user_id == t.user_id && h.setMicState(t.mic_id, {

          ...e,

          isMuted: t.is_muted

        })

      }

})), S.on("connect", (() => {
    C("[Socket] Connected - starting heartbeat and checking mute state");
    
    // تشغيل النبض
    if (typeof window.forceHeartBeat === "function") {
        window.forceHeartBeat();
    }

    // تحديث حالة الكتم بعد ثانيتين
    setTimeout((() => {
        if (g) {
            const t = h.getLocalMuteState(g);
            h.broadcastMuteState(g, t);
        }
    }), 2e3);
})), 

// ضع مستمع الرد هنا (منفصل) ليكون الكود أنظف وأسرع
S.on("heartbeat_ack", (() => {
    if (typeof b !== 'undefined' && b) {
        clearTimeout(b); 
        console.log("[HEARTBEAT] Acknowledged");
    }
})),

S.on("user_rank_insufficient", (t => {
    showNotify(`This microphone requires rank ${t.required_rank} or higher. Your current rank: ${t.user_rank}`, 
    "warning", {
        title: "Insufficient Rank",
        duration: 5e3
    });
})), 

S.on("mic_ban_notification", (t => {
    })), S.on("user_rank_insufficient", (t => {

      showNotify(`This microphone requires rank ${t.required_rank} or higher. Your current rank: ${t.user_rank}`,

        "warning", {

          title: "Insufficient Rank",

          duration: 5e3

        })

    })), S.on("mic_ban_notification", (t => {

      showNotify(t.message || "You are banned from using microphones in this room", "error", {

        title: "Microphone Ban",

        duration: 8e3

      })

    })), S.on("user_left", (t => {

      C("[UserLeft] User left:", t.user_id, t.user_sid);

      for (let e = 1; e <= (window.mic_count || 10); e++) {

        const i = h.getMicState(e);

        i && i.user_sid === t.user_sid && (C("[UserLeft] Clearing mic slot", e, "for departed user"), h

          .setMicState(e, null))

      }

    })), S.on("show_emoji", (t => {

      k(t.room_id) === k(M) && B(t.mic_id, t.emoji, t.username)

    })), S.on("emoji_error", (t => {

      showNotify(t.message || "Failed to send emoji", "error")

    })), S.on("heartbeat_ack", (t => {

      console.log("[HEARTBEAT] Received heartbeat ack:", t), b && (clearTimeout(b), b = null), t && t.error && (

        console.warn("[HEARTBEAT] Server reported error:", t.error), "activity_update_failed" === t.error &&

        setTimeout((() => {

          T()

        }), 2e3))

    })), S.on("server_maintenance", (t => {

      console.warn("[SERVER] Maintenance notification:", t), "worker_restart_failed" === t.type ? showNotify(

        "Audio services temporarily unavailable. Please refresh your page.", "error", {

          title: "Server Maintenance",

          persistent: !0,

          actions: [{

            text: "Refresh Page",

            onclick: "location.reload()",

            type: "primary"

          }]

        }) : "worker_restarted" === t.type && (showNotify("Audio services restored.", "success", {

        title: "Service Restored"

      }), setTimeout((() => {

        V()

      }), 2e3))

    })), S.on("rejoin_room_needed", (t => {

      console.warn("[REJOIN] Server requesting room rejoin:", t), showNotify("Reconnecting to room...", "info", {

        title: "Reconnecting"

      }), setTimeout((() => {

        T()

      }), 1e3)

    })), S.on("rejoin_room_response", (t => {

      t.success ? (console.log("[REJOIN] Successfully rejoined room:", t.room_id), showNotify(

        "Reconnected to room successfully", "success"), setTimeout((() => {

        V()

      }), 1e3)) : (console.error("[REJOIN] Failed to rejoin room:", t.error), showNotify(

        "Failed to reconnect to room. Please refresh the page.", "error", {

          persistent: !0,

          actions: [{

            text: "Refresh Page",

            onclick: "location.reload()",

            type: "primary"

          }]

        }))

    })), S.on("inactivity_warning", (t => {

      console.warn("[INACTIVITY] Warning received:", t);

      const e = Math.ceil(t.timeRemaining / 6e4);

      showNotify(

        `You will be disconnected in ${e} minutes due to inactivity. Move your mouse or click to stay connected.`,

        "warning", {

          title: "Inactivity Warning",

          duration: 1e4,

          actions: [{

            text: "I'm Here",

            onclick: "window.confirmUserActive()",

            type: "primary"

          }]

        })

    })), S.on("admin_wipe_slot", (t => {
      const eventRoom = t.room_id || t.uroom;
      if (!eventRoom || k(eventRoom) !== k(M)) return;

      const e = t.micId || t.slotId || t.slot || t.mic_id || null;

      e && (g && g == e ? "function" == typeof leaveMyMic && leaveMyMic() : removeLocalMicSlot(e)), window.user_id == t.uId && showNotify(

        "You were removed from the microphone by " + t.staff, "error")

    })), S.on("user_banned_from_mic", (t => {

      if (k(t.room_id) === k(M)) {

        showNotify(`${t.username} has been banned from microphones by ${t.staff_name}`, "warning"), t.user_id == user_id &&

          showNotify("You have been banned from using microphones in this room", "error", {

            title: "Microphone Ban",

            duration: 1e4

          });

        const e = document.getElementById("micModalBody");

        e && e.querySelector(".mic-ban-list") && window.MicModal && "function" == typeof window.MicModal.showBannedUsers &&

          MicModal.showBannedUsers()

      }

    })), S.on("user_unbanned_from_mic", (t => {

      if (k(t.room_id) === k(M)) {

        showNotify(`${t.username} has been unbanned from microphones by ${t.staff_name}`, "success"), t.user_id ==

          user_id && showNotify("You can now use microphones in this room again", "success", {

            title: "Microphone Access Restored",

            duration: 8e3

          });

        const e = document.getElementById("micModalBody");

        e && e.querySelector(".mic-ban-list") && MicModal.showBannedUsers()

      }

    })), S.on("banned_users_list", (t => {

      k(t.room_id) === k(M) && window.MicModal && "function" == typeof window.MicModal.displayBannedUsers &&

        window.MicModal.displayBannedUsers(t.banned_users)

    })), S.on("ban_operation_error", (t => {

      showNotify(t.message || "Ban operation failed", "error")

    })), S.on("force_html_audio_mode", (t => {

      k(t.room_id) === k(M) && t.user_sid !== f && setTimeout((() => m.forceHTMLAudioMode()), 300)

    })), S.on("mic_invite_received", (t => {

      const {

        invite_id: e,

        room_id: i,

        from_user_id: n,

        from_user_name: o,

        expires_at: s

      } = t;

      if (C("[MIC_INVITE] Received invite from", o, "invite_id:", e), k(i) !== k(M)) return void C(

        "[MIC_INVITE] Invite ignored - different room");

      s - Date.now() <= 0 ? C("[MIC_INVITE] Invite expired") : MicModal.showInvite({

        invite_id: e,

        room_id: i,

        from_user_id: n,

        from_user_name: o,

        expires_at: s

      })

    })), S.on("mic_invite_accepted_slot", (async t => {

      const {

        invite_id: e,

        slot_id: i,

        room_id: n

      } = t;

      if (C("[MIC_INVITE] Invite accepted, assigned slot:", i), 1 === v) return void showNotify(

        "You are already on a microphone", "warning");

      const o = $("#avatar_mic" + i);

      if (o.length) {

        const t = o.html();

        o.html('<i class="fa fa-spinner fa-spin"></i>');

        try {

          await j(i);

        const t = {

          micId: i,

          room_id: k(n),

          avatar: $(".glob_av").attr("src") || "",

          user_name: my_username || "User",

          user_id: user_id,

          user_sid: f,

          user_rank: Number("undefined" != typeof user_rank ? user_rank : window.user_rank || 0),

          user_role: Number("undefined" != typeof user_role ? user_role : window.user_role || 0)

        };

        h.setMicState(i, t), g = i, v = 1, showNotify("Successfully joined microphone", "success")

        } catch (e) {

          o.html(t);
          const i = "object" == typeof e ? e.code || e.message : e;
          "slot_occupied" === i || showNotify("Failed to join microphone", "error")

        }

      }

    })), S.on("mic_invite_sent", (t => {

      C("[MIC_INVITE] Invite sent successfully:", t.invite_id)

    })), S.on("mic_invite_error", (t => {

      showNotify(t.message || "Failed to send microphone invite", "error")

    })), S.on("mic_invite_declined", (t => {

      showNotify("User declined your invite", "error")

    })), S

  }



  function R(t, e) {

    return new Promise(((i, n) => {

      if (!S || !S.connected) return n("Socket not connected");

      e && !e.channelId && (e.channelId = k(M)), S.emit(t, e, (t => {

        if (!t || t.error) return n(t?.error || "No response");

        i(t)

      }))

    }))

  }



  function D() {

    return p.device && p.device.loaded ? Promise.resolve(p.device) : window.mediasoupClient ? (p.device = new window

      .mediasoupClient.Device, R("ms::getRouterRtpCapabilities", {

        channelId: k(M)

      }).then((t => {

        if (!t.routerRtpCapabilities) throw new Error("Invalid router RTP capabilities received");

        return p.device.load({

          routerRtpCapabilities: t.routerRtpCapabilities

        })

      })).then((() => {

        if (!p.device.loaded) throw new Error("Device failed to load properly");

        return C("[Device] MediaSoup device loaded successfully"), p.device

      })).catch((t => {

        throw C("[Device] Error loading device:", t), p.device = null, t

      }))) : Promise.reject("mediasoup-client missing")

  }



  function O() {

    return p.recvTransport && !p.recvTransport.closed ? Promise.resolve(p.recvTransport) : D().then((() => {

      if (!p.device || !p.device.loaded) throw new Error("Device not loaded before creating recv transport");

      return R("ms::createTransport", {

        channelId: k(M),

        direction: "recv"

      })

    })).then((t => {

      if (!t) throw new Error("Invalid transport options received");

      return C("[Transport] Creating recv transport with options:", Object.keys(t)), p.recvTransport = p.device

        .createRecvTransport(t), p.recvTransport.on("connect", (({

          dtlsParameters: t

        }, e, i) => {

          R("ms::connectTransport", {

            transportId: p.recvTransport.id,

            dtlsParameters: t,

            channelId: k(M)

          }).then(e).catch(i)

        })), p.recvTransport.on("connectionstatechange", (t => {

          if (C("[RecvTransport] Connection state changed to:", t), "connected" === t) cancelRecvTransportRecovery();

          else if ("failed" === t || "closed" === t) {

            try {

              p.recvTransport && p.recvTransport.close()

            } catch (t) {}

            p.recvTransport = null, destroyAllConsumers(), scheduleRecvTransportRecovery("transport-" + t)

          } else "disconnected" === t && scheduleRecvTransportRecovery("transport-disconnected", 2e3)

        })), p.recvTransport

    }))

  }



  function j(t) {

    const slotIdRef = t;

    return console.log("[StartMic] STEP 1: Starting microphone for slot:", t), w = !1, console.log(

        "[StartMic] STEP 0: Preserving existing audio streams..."), m && (m.preserveStreamsForMicClaiming(), console

        .log("[StartMic] STEP 0: Audio streams preserved, count:", m.streams.size)), new Promise((async (t, e) => {

        try {

          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(

            "MediaDevices API not supported in this browser");

          try {

            const t = (await navigator.mediaDevices.enumerateDevices()).filter((t => "audioinput" === t.kind));

            if (C("[MIC] Found", t.length, "audio input devices"), 0 === t.length) throw new Error(

              "No microphone devices found");

            t.forEach(((t, e) => {

              C(`[MIC] Device ${e}: ${t.label||"Unknown"} (${t.deviceId})`)

            }))

          } catch (t) {

            C("[MIC] Device enumeration failed:", t.message)

          }

          const e = [{

            echoCancellation: !0,

            noiseSuppression: !0,

            autoGainControl: !0,

            sampleRate: 48e3,

            channelCount: 1

          }, {

            echoCancellation: !0,

            noiseSuppression: !0,

            autoGainControl: !0

          }, {

            echoCancellation: !1,

            noiseSuppression: !1,

            autoGainControl: !1

          }, !0];

          let i = null,

            n = null;

          for (let o = 0; o < e.length; o++) try {

            C(`[MIC] Trying audio constraint set ${o+1}/${e.length}`), i = await navigator.mediaDevices

              .getUserMedia({

                video: !1,

                audio: e[o]

              });

            const n = i.getAudioTracks();

            if (0 === n.length) throw new Error("Stream has no audio tracks");

            const s = n[0];

            if (C(`[MIC] Got microphone stream: ${s.label||"Unknown"} (${s.kind})`), C("[MIC] Stream settings:",

                JSON.stringify(s.getSettings())), "live" !== s.readyState) throw new Error(

              `Track state is ${s.readyState}, expected 'live'`);

            return n.forEach((t => t.stop())), C("[MIC] Microphone permission granted successfully"), void t(!0)

          } catch (t) {

            n = t, C(`[MIC] Constraint set ${o+1} failed:`, t.message), i && (i.getTracks().forEach((t => t

              .stop())), i = null)

          }

          throw n || new Error("All microphone attempts failed")

        } catch (t) {

          C("[MIC] Permission request failed:", t);

          let i = "Failed to access microphone";

          "NotAllowedError" === t.name ? i =

            "Microphone permission denied. Please allow microphone access and try again." : "NotFoundError" === t

            .name ? i = "No microphone found. Please connect a microphone or headset and try again." :

            "NotReadableError" === t.name ? i =

            "Microphone is being used by another application. Please close other apps and try again." :

            "OverconstrainedError" === t.name ? i =

            "Your microphone does not meet the required specifications. Try using a different microphone." : t

            .message.includes("not supported") && (i =

              "Your browser does not support microphone access. Please use a modern browser."), e(new Error(i))

        }

      })).then((() => (console.log("[StartMic] STEP 2: Mic permission granted"), console.log(

        "[StartMic] STEP 3: Skipping audio unlock for mic claiming"), m && (m.isUnlocked = !0), Promise.resolve())))

      .then((() => (console.log("[StartMic] STEP 4: Ensuring send transport..."), p.sendTransport && !p.sendTransport

        .closed ? Promise.resolve(p.sendTransport) : D().then((() => {

          if (!p.device || !p.device.loaded) throw new Error(

          "Device not loaded before creating send transport");

          return R("ms::createTransport", {

            channelId: k(M),

            direction: "send"

          })

        })).then((t => {

          if (!t) throw new Error("Invalid transport options received");

          return C("[Transport] Creating send transport with options:", Object.keys(t)), p.sendTransport = p

            .device.createSendTransport(t), p.sendTransport.on("connect", (({

              dtlsParameters: t

            }, e, i) => {

              R("ms::connectTransport", {

                transportId: p.sendTransport.id,

                dtlsParameters: t,

                channelId: k(M)

              }).then(e).catch(i)

            })), p.sendTransport.on("produce", (({

              kind: t,

              rtpParameters: e

            }, i, n) => {

              const producePayload = {

                channelId: k(M),

                transportId: p.sendTransport.id,

                kind: t,

                rtpParameters: e

              };

              if (slotIdRef) {

                producePayload.slotId = slotIdRef;

              }

              R("ms::produce", producePayload).then((({
                producerId: t
              }) => {
                // تفعيل النبض لصوتك أنت بعد نجاح الاتصال بالسيرفر
                if (p.localStream && window.startMicPulse) {
                    const localTrack = p.localStream.getAudioTracks()[0];
                    if (localTrack) {
                        window.startMicPulse(localTrack, slotIdRef || 1);
                    }
                }
                
                return i({ id: t });
              })).catch(n)

            })), p.sendTransport.on("connectionstatechange", (t => {
              C("[SendTransport] Connection state changed to:", t), "failed" !== t && "disconnected" !==

                t || p.sendTransport && "failed" === p.sendTransport.connectionState && (p.sendTransport =

                  null)

            })), p.sendTransport

        }))))).then((async () => {

        console.log("[StartMic] STEP 5: Send transport ready, requesting user media...");

        if (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(navigator.userAgent

          .toLowerCase())) return console.log(

            "[StartMic] Mobile device detected - letting browser choose best device"), navigator.mediaDevices

          .getUserMedia({

            video: !1,

            audio: {

              channelCount: 1,

              sampleRate: 48e3,

              echoCancellation: !0,

              noiseSuppression: !0,

              autoGainControl: !0

            }

          }).catch((async t => (console.log(

              "[StartMic] Mobile primary audio constraints failed, trying fallback:", t.message),

            navigator.mediaDevices.getUserMedia({

              video: !1,

              audio: {

                echoCancellation: !0,

                noiseSuppression: !0,

                autoGainControl: !0

              }

            }))));

        console.log("[StartMic] Desktop device detected - selecting best microphone...");

        try {

          const t = (await navigator.mediaDevices.enumerateDevices()).filter((t => "audioinput" === t.kind &&

            "default" !== t.deviceId));

          console.log("[StartMic] Available audio inputs:", t.map((t => ({

            label: t.label,

            deviceId: t.deviceId

          }))));

          let e = null;

          if (t.length > 0) {

            const i = ["headset", "headphone", "usb", "wireless", "bluetooth", "external", "gaming", "stereo",

                "microphone", "corsair", "logitech", "razer", "hyperx", "steelseries", "sennheiser",

                "audio-technica", "plantronics", "jabra", "bose", "sony"

              ],

              n = ["built-in", "internal", "array", "integrated", "default", "laptop", "webcam", "camera",

                "realtek", "conexant"

              ],

              o = t.map((t => {

                const e = t.label.toLowerCase();

                let o = 0;

                return i.forEach((t => {

                  e.includes(t) && (o += 10)

                })), n.forEach((t => {

                  e.includes(t) && (o -= 5)

                })), e.length > 20 && (o += 2), (e.includes("usb") || e.includes("wireless") || e.includes(

                  "bluetooth")) && (o += 15), {

                  device: t,

                  score: o,

                  label: e

                }

              }));

            o.sort(((t, e) => e.score - t.score)), console.log("[StartMic] Device scores:", o.map((t => ({

              label: t.label,

              score: t.score

            })))), o[0].score > 0 ? (e = o[0].device.deviceId, console.log(

              "[StartMic] Selected headset/external mic:", o[0].label)) : console.log(

              "[StartMic] No clear headset detected, using browser default")

          }

          const i = {

            channelCount: 1,

            sampleRate: 48e3,

            echoCancellation: !0,

            noiseSuppression: !0,

            autoGainControl: !0

          };

          return e && (i.deviceId = {

            exact: e

          }), console.log("[StartMic] Using audio constraints:", i), navigator.mediaDevices.getUserMedia({

            video: !1,

            audio: i

          })

        } catch (t) {

          return console.log("[StartMic] Device enumeration failed, using browser default:", t.message), navigator

            .mediaDevices.getUserMedia({

              video: !1,

              audio: {

                channelCount: 1,

                sampleRate: 48e3,

                echoCancellation: !0,

                noiseSuppression: !0,

                autoGainControl: !0

              }

            })

        }

      })).catch((async t => (console.log("[StartMic] Primary getUserMedia failed, trying universal fallback:", t

        .message), navigator.mediaDevices.getUserMedia({

        video: !1,

        audio: {

          echoCancellation: !0,

          noiseSuppression: !0,

          autoGainControl: !0

        }

      })))).then((e => {

        console.log("[StartMic] STEP 6: Got microphone stream:", e.id);

        const i = e.getAudioTracks();

        if (0 === i.length) throw new Error("Stream has no audio tracks");

        const n = i[0];

        return console.log("[StartMic] Audio track info:", {

          label: n.label,

          kind: n.kind,

          readyState: n.readyState,

          enabled: n.enabled,

          muted: n.muted

        }), p.localStream = e, z(!0), e.getAudioTracks().forEach((e => {

          e.addEventListener("ended", (() => {

            console.log("[StartMic] Audio track ended, cleaning up..."), g === t && (H(), g = null, v =

              0, z(!1))

          }))

        })), console.log("[StartMic] STEP 7: Creating producer..."), p.sendTransport.produce({

          track: e.getAudioTracks()[0],

          codecOptions: {

            opusStereo: 0,

            opusDtx: 1,

            opusFec: 1

          }

        })

      })).then((e => (console.log("[StartMic] STEP 8: Producer created:", e.id), p.producer = e, e.on("transportclose",

        (() => {

          console.log("[StartMic] Producer transport closed"), p.producer = null, H(), z(!1)

        })), e.on("trackended", (() => {

        console.log("[StartMic] Producer track ended"), H(), p.producer = null, z(!1)

      })), console.log("[StartMic] STEP 9: Claiming mic slot on server..."), R("ms::claimMic", {

        channelId: k(M),

        slotId: t,

        producerId: e.id,

        avatar: $(".glob_av").attr("src") || "",

        user_name: my_username || "User",

        user_id: user_id

      })))).then((e => {

        const i = e || {},

          n = Number(i.slotId || t) || t,

          o = i.user || {},

          s = Number(o.user_rank || ("undefined" != typeof user_rank ? user_rank : window.user_rank || 0)),

          a = Number(o.user_role || ("undefined" != typeof user_role ? user_role : window.user_role || 0));

        console.log("[StartMic] STEP 10: Mic claimed successfully:", i), g = n, v = 1, console.log(

          "[StartMic] STEP 11: Microphone setup complete for slot:", n);

        const r = {

          micId: n,

          room_id: k(M),

          avatar: $(".glob_av").attr("src") || "",

          user_name: my_username || "User",

          user_id: user_id,

          user_sid: f,

          user_rank: s,

          user_role: a

        };

        h && h.setMicState(n, r);

        $("#avatar_mic" + n).html(`<img src="${$(".glob_av").attr("src")||""}" class="avatar_mic">`), console.log(

          "[StartMic] STEP 12: Restoring preserved audio streams...");

        const restoreStreamsNow = () => {

          if (!m) return;

          m.restorePreservedStreams(), console.log("[StartMic] Audio streams restoration triggered"), setTimeout((() => {

            const t = m.getDebugInfo();

            console.log("[StartMic] Audio status after restore:", {

              streamsCount: t.streamsCount,

              htmlAudioCount: t.htmlElementsCount,

              webAudioCount: t.webAudioNodesCount

            }), 0 === t.streamsCount && p.consumers.size > 0 && (console.log(

              "[StartMic] No audio streams after restore, re-initializing..."), setTimeout((() => {

              V()

            }), 1e3))

          }), 1e3)

        };

        restoreStreamsNow(), setTimeout(restoreStreamsNow, 1e3), setTimeout((() => {

          S && S.connected && S.emit("force_html_audio_mode", {

            room_id: k(M),

            user_sid: f

          })

        }), 2e3), manualLeaveCooldownUntil = 0, console.log("[StartMic] SUCCESS: Mic claimed successfully"), ("undefined" == typeof window || !window.__msAutoRecovery) && showNotify(

          "Successfully joined microphone", "success")

      })).catch((e => {

        console.error("[StartMic] ERROR at some step:", e), e?.stack && console.error("[StartMic] Error stack:", e.stack),

          console.log("[StartMic] Restoring audio streams after error..."), m && m.restorePreservedStreams(), H(),

          z(!1);

        $("#avatar_mic" + t).html('<i class="fa fa-microphone"></i>');

        const n = e instanceof Error ? e : new Error("string" == typeof e ? e : e?.error || "mic_start_failed");

        "object" == typeof e && null !== e && e !== n && (n.code = e.code || e.error || n.code);

        const o = n.name || "",

          s = n.message || "",

          a = (n.code || ("string" == typeof e ? e : e?.error) || s || "").toString(),

          r = s ? s.toLowerCase() : "",

          c = "undefined" != typeof window && window.__msAutoRecovery,

          d = (t => {

            if ("slot_occupied" === t) {

              const e = slotIdRef ? `Microphone ${slotIdRef}` : "This microphone";

              return `${e} is already taken`

            }

            if ("NotAllowedError" === o || r.includes("permission denied")) return "Microphone permission denied";

            if ("NotFoundError" === o || r.includes("no microphone")) return "No microphone device found";

            if ("NotReadableError" === o || r.includes("being used")) return "Microphone is being used by another application";

            return "Failed to join microphone"

          })(a),

          h = "slot_occupied" === a ? "warning" : "error",

          f = "slot_occupied" === a ? "Microphone Busy" : "Microphone Error";

        !c && showNotify(d, h, {

          title: f,

          duration: 5e3

        });

        if ("slot_occupied" === a) {

          n.code = "slot_occupied", n.message = "slot_occupied";

        }

        throw n

      }))

  }



  function H() {

    if (console.log("[CleanupLocalMic] Starting cleanup..."), p.localStream && (console.log(

        "[CleanupLocalMic] Stopping", p.localStream.getTracks().length, "tracks"), p.localStream.getTracks().forEach((

        (t, e) => {

          console.log(`[CleanupLocalMic] Stopping track ${e}:`, t.kind, t.readyState), t.stop()

        })), p.localStream = null, console.log("[CleanupLocalMic] Local stream cleared")), p.producer) {

      try {

        p.producer.close(), console.log("[CleanupLocalMic] Producer closed")

      } catch (t) {

        console.error("[CleanupLocalMic] Error closing producer:", t)

      }

      p.producer = null

    }

    m && m.deviceInfo.isMobile && setTimeout((() => {

      m.restoreAllAudio(), console.log("[CleanupLocalMic] Mobile audio levels restored")

    }), 500), console.log("[CleanupLocalMic] Cleanup complete")

  }



  function q() {

    if (!window.battleProgress || !window.battleProgress.isActive || window.battleProgress.hasEnded || window

      .battleProgress._stopMonitoring) return;

    const t = window.battleProgress.checkActivePlayers(),

      e = [];

    window.battleProgress.players.forEach((i => {

      t.find((t => t.id === i.id)) || e.push(i)

    })), e.length > 0 && (C("[Battle] Batch removing", e.length, "players"), e.forEach((t => {

      window.battleProgress.removePlayer(t.id)

    })))

  }



  async function waitForTrackLive(t, e, i = 6e3, n = 200) {

    if (!t) throw new Error("track_missing");

    if ("live" === t.readyState) return;

    await new Promise(((o, s) => {

      const a = Date.now();

      let r = !1,

        c = null;

      const d = () => {

          c && (clearInterval(c), c = null), t.removeEventListener("unmute", h), t.removeEventListener("ended", f), t

            .removeEventListener("mute", p)

        },

        h = () => {

          r || l()

        },

        f = () => {

          r || (r = !0, d(), s(new Error("track_ended")))

        },

        p = () => {

          "ended" === t.readyState && f()

        },

        l = () => {

          if (r) return;

          if ("live" === t.readyState) return r = !0, d(), void o(!0);

          Date.now() - a > i && (r = !0, d(), s(new Error("track_not_live")))

        };

      c = setInterval(l, n), t.addEventListener("unmute", h), t.addEventListener("ended", f), t.addEventListener(

        "mute", p), l()

    })), C("[ConsumeProducer] Track became live:", e)

  }



  async function resumeConsumerSafely(t, e) {

    if (!t) throw new Error("consumer_missing");

    try {

      await t.resume()

    } catch (i) {

      i?.message && /not\s+paused/i.test(i.message) || C("[ConsumeProducer] Local resume issue for", e, i?.message || i)

    }

    await R("ms::resume", {

      consumerId: t.id,

      channelId: k(M)

    })

  }



  async function F(t) {

    const {

      producerId: e,

      slotId: i,

      user_sid: n

    } = t;

    if (n === f) return;

    if (p.consumers.has(e)) return void C("[ConsumeProducer] Producer already being consumed:", e);

    let o = null;

    try {

      await O();

      const s = await R("ms::consume", {

        channelId: k(M),

        producerId: e,

        rtpCapabilities: p.device.rtpCapabilities,

        transportId: p.recvTransport ? p.recvTransport.id : null

      });

      if (!p.recvTransport) throw new Error("recv_transport_missing");

      const a = await p.recvTransport.consume({

        id: s.id,

        producerId: s.producerId,

        kind: s.kind,

        rtpParameters: s.rtpParameters

      });

      o = a;
// --- التعديل هنا: تشغيل النبض تلقائياً للأعضاء ---
      if (a.kind === 'audio') {
          // i هو رقم المايك (slotId) الممرر للدالة أصلاً
          window.startMicPulse(a.track, i);
      }
      const r = new MediaStream([a.track]),

        c = {

          ended: () => {

            C("[ConsumeProducer] Track ended:", e), W(e)

          },

          mute: () => {

            "ended" === a.track.readyState ? c.ended() : C("[ConsumeProducer] Track muted for", e)

          },

          unmute: () => {

            m && m.resumeAllAudio && m.resumeAllAudio()

          }

        };

      a.track.addEventListener("ended", c.ended), a.track.addEventListener("mute", c.mute), a.track.addEventListener(

        "unmute", c.unmute), a.on("transportclose", (() => {

        C("[ConsumeProducer] Transport closed for producer:", e), W(e)

      })), a.on("producerclose", (() => {

        C("[ConsumeProducer] Producer closed:", e), W(e)

      })), a.on("close", (() => {

        C("[ConsumeProducer] Consumer closed:", e), W(e)

      })), p.consumers.set(e, {

        consumer: a,

        slotId: i,

        user_sid: n,

        stream: r,

        listeners: c

      }), await resumeConsumerSafely(a, e), await waitForTrackLive(a.track, e);

      const d = await m.addAudioStream(e, r);

      if (!d) throw new Error("audio_attach_failed");

      return a

    } catch (s) {

      C("Error consuming producer:", e, s?.message || s), o && (function(t) {

        try {

          t.close()

        } catch (t) {}

      }(o)), p.consumers.has(e) && W(e);

      throw s

    }

  }



  function W(t) {

    const e = p.consumers.get(t);

    if (e) {

      C("[DetachConsumer] Removing consumer for producer:", t);

      if (e.listeners && e.consumer && e.consumer.track) {

        try {

          e.listeners.ended && e.consumer.track.removeEventListener("ended", e.listeners.ended), e.listeners.mute && e

            .consumer.track.removeEventListener("mute", e.listeners.mute), e.listeners.unmute && e.consumer.track

            .removeEventListener("unmute", e.listeners.unmute)

        } catch (e) {

          C("[DetachConsumer] Error removing track listeners:", e?.message || e)

        }

      }

      try {

        e.consumer.close()

      } catch (t) {

        C("[DetachConsumer] Error closing consumer:", t.message)

      }

      m && m.removeAudioStream && m.removeAudioStream(t), p.consumers.delete(t)

    }

  }



  function destroyAllConsumers() {

    if (!p.consumers || 0 === p.consumers.size) return;

    C("[AudioSystem] Destroying all active consumers:", p.consumers.size);

    const t = Array.from(p.consumers.keys());

    t.forEach((t => {

      try {

        W(t)

      } catch (e) {

        C("[AudioSystem] Failed to destroy consumer", t, e?.message || e)

      }

    })), p.consumers.clear()

  }



  function scheduleRecvTransportRecovery(t, e = 1e3) {

    if (p.reinitTimer) return void C("[AudioSystem] Recovery already scheduled - reason:", t);

    C(`[AudioSystem] Scheduling recv transport recovery (${t}) in ${e}ms`), p.reinitTimer = setTimeout((() => {

      p.reinitTimer = null;

      if (!S || !S.connected) return C("[AudioSystem] Socket not ready for recovery, rescheduling..."), void scheduleRecvTransportRecovery("waiting-for-socket", 1e3);

      C("[AudioSystem] Starting recv transport recovery - reason:", t), destroyAllConsumers(), V()

    }), e)

  }



  function cancelRecvTransportRecovery() {

    p.reinitTimer && (clearTimeout(p.reinitTimer), p.reinitTimer = null, C("[AudioSystem] Cancelled pending recv transport recovery"))

  }



  function removeLocalMicSlot(t) {

    if (!t) return;

    const e = "function" == typeof h.getMicState ? h.getMicState(t) : null,

      i = new Set;

    e && e.producerId && i.add(e.producerId), p.consumers && p.consumers.forEach(((e, n) => {

      e && e.slotId == t && i.add(n)

    })), i.forEach((t => {

      try {

        W(t)

      } catch (e) {

        C("[MicState] Failed to detach consumer", t, e?.message || e)

      }

    })), "function" == typeof h.setMicState ? h.setMicState(t, null) : ($(`#name_mic${t}`).html(t), $(`#avatar_mic${t}`).html('<i class="fa fa-microphone"></i>').removeClass("talking").attr("onclick", ""), $(`#muteIcon${t}`).removeClass("show").hide()), window.micStatus && "object" == typeof window.micStatus && (window.micStatus[t] = null), C("[MicState] Cleared local state for mic slot", t, e && e.user_name ? `(${e.user_name})` : "")

  }



  function z(t) {

    const e = document.querySelectorAll('[id^="avatar_mic"]');

    t ? document.title = document.title.includes("🎤") ? document.title : "🎤 " + document.title : (document.title =

      document.title.replace("🎤 ", ""), e.forEach((t => {

        t.style.border = "none"

      })))

  }

  function nt(e = {}) {

    const roomSource = Object.prototype.hasOwnProperty.call(e, 'room_id') ? e.room_id : (typeof M !== 'undefined' && null !== M ? M : (typeof room_id !== 'undefined' ? room_id : null));
    let roomValue = roomSource;
    if (roomValue === null || roomValue === undefined) {
      roomValue = typeof M !== 'undefined' && M !== null ? M : room_id || '';
    }
    roomValue = String(roomValue || '');
    const fallbackRoom = M || room_id || '';
    let normalizedRoom = roomValue || String(fallbackRoom || '');
    normalizedRoom = normalizedRoom ? (normalizedRoom.startsWith(t) ? normalizedRoom : k(normalizedRoom)) : '';
    const rawUserId = typeof user_id !== 'undefined' && user_id !== null ? user_id : (typeof USER_ID !== 'undefined' ? USER_ID : null);
    const parsedUserId = rawUserId !== null && rawUserId !== undefined && !Number.isNaN(Number(rawUserId)) ? Number(rawUserId) : null;
    const sid = Object.prototype.hasOwnProperty.call(e, 'user_sid') && e.user_sid ? e.user_sid : (f || (parsedUserId !== null ? `${parsedUserId}-${Math.floor(1e6 * Math.random())}` : `guest-${Math.floor(1e6 * Math.random())}`));
    if (!f) {
      f = sid;
    }
    const rawName = e.user_name || my_username || window.USER_NAME || window.user_name || (typeof USER_NAME !== 'undefined' ? USER_NAME : null);
    const hasUserId = parsedUserId !== null;
    const displayName = rawName && String(rawName).trim().length ? String(rawName).trim() : (hasUserId ? `User ${parsedUserId}` : 'Guest');
    const avatar = e.avatar || ($('.glob_av').attr('src') || '');
    const payload = {
      room_id: normalizedRoom,
      user_sid: sid,
      user_id: hasUserId ? parsedUserId : rawUserId,
      user_name: displayName,
      avatar: avatar
    };
    const micCountSource = Object.prototype.hasOwnProperty.call(e, 'mic_count') ? e.mic_count : (typeof window.mic_count !== 'undefined' ? window.mic_count : (window.mic_stage_settings && window.mic_stage_settings.seats));
    if (micCountSource !== undefined && micCountSource !== null && !Number.isNaN(Number(micCountSource))) {
      payload.mic_count = Number(micCountSource);
    }
    const allowBattleSource = Object.prototype.hasOwnProperty.call(e, 'allow_battle') ? e.allow_battle : (I && Object.prototype.hasOwnProperty.call(I, 'allow_battle') ? I.allow_battle : (window.mic_stage_settings && Object.prototype.hasOwnProperty.call(window.mic_stage_settings, 'allowBattle') ? window.mic_stage_settings.allowBattle : null));
    if (allowBattleSource !== undefined && allowBattleSource !== null && allowBattleSource !== '') {
      payload.allow_battle = Number(allowBattleSource);
    }
    const micRankSource = Object.prototype.hasOwnProperty.call(e, 'mic_rank') ? e.mic_rank : (I && Object.prototype.hasOwnProperty.call(I, 'mic_rank') ? I.mic_rank : (typeof window.mic_rank !== 'undefined' ? window.mic_rank : null));
    if (micRankSource !== undefined && micRankSource !== null && !Number.isNaN(Number(micRankSource))) {
      payload.mic_rank = Number(micRankSource);
    }
    const entryEffect = Object.prototype.hasOwnProperty.call(e, 'entry_effect') ? e.entry_effect : (typeof window.entry_effect !== 'undefined' ? window.entry_effect : null);
    if (entryEffect !== undefined && entryEffect !== null && '' !== entryEffect) {
      payload.entry_effect = entryEffect;
    }
    const entryClass = Object.prototype.hasOwnProperty.call(e, 'entry_class') ? e.entry_class : (typeof window.entry_class !== 'undefined' ? window.entry_class : '');
    if (entryClass) {
      payload.entry_class = entryClass;
    }
    if (Object.prototype.hasOwnProperty.call(e, 'is_vip')) {
      payload.is_vip = !!e.is_vip;
    } else {
      payload.is_vip = Boolean(window.user_vip || window.USER_VIP || window.is_vip);
    }
    return payload;
  }


  function Y() {

    f = f || user_id + "-" + Math.floor(1e6 * Math.random());

    try {

      window.socket && window.socket.emit("join_rooma", {

        room_id: M,

        user_sid: f,

        user_id: user_id,

        user_rank: user_rank,

        user_role: user_role,

        mic_count: mic_count,

        mic_rank: mic_rank

      })

    } catch (t) {}

    S && S.connected && (S.emit("set_room_data", nt()), setTimeout((() => {

      S.emit("get_battle_state", {

        room_id: k(M)

      }, (t => {

        if (t && t.is_active) {

          if (C("[Battle] Server says battle is active"), t.time_remaining < 15) return void C(

            "[Battle] Battle ending soon (<15s), not restoring UI");

          if (window.battleProgress && window.battleProgress.isActive && !window.battleProgress.hasEnded)

            return void C("[Battle] Battle already active, skipping restoration");

          window.battleProgress || (window.battleProgress = new u), (window.battleProgress.isActive ||

            window.battleProgress.hasEnded) && (C(

              "[Battle] Resetting existing battle state before restoration"), window.battleProgress

            .reset()), C("[Battle] Starting battle restoration...");

          const e = window.battleProgress.start(t.players || null, t.time_remaining, {
            suppressNotifications: !0
          });

          if (!e) return void C("[Battle] Failed to restore battle");

          setTimeout((() => {

            t.scores && (C("[Battle] Restoring scores:", t.scores), Object.keys(t.scores).forEach((

              e => {

                const i = t.scores[e];

                i > 0 && window.battleProgress.addPoints(e, i)

              }))), showNotify("Rejoined active battle", "info"), C(

              "[Battle] Battle restored successfully")

          }), 500)

        }

      }))

    }), 3e3), setTimeout((() => {

      V()

    }), 1e3))

  }



  function V() {

    C("[Init] Starting MediaSoup initialization..."), O().then((() => (C(

      "[Init] Recv transport ready, listing producers..."), R("ms::listProducers", {

      channelId: k(M)

    })))).then((t => {

      const e = t.list || [];

      C("[Init] Found", e.length, "producers to consume");

      const n = new Set(e.map((t => t.producerId))),

        o = [];

      p.consumers.forEach(((t, e) => {

        n.has(e) || o.push(e)

      })), o.length > 0 && (C("[Init] Detaching", o.length, "stale consumers"), o.forEach((t => {

        try {

          W(t)

        } catch (t) {

          C("[Init] Failed to detach stale consumer:", t?.message || t)

        }

      })));

      const i = [];

      return e.forEach((t => {

        p.consumers.has(t.producerId) || (C("[Init] Starting consumption of producer:", t.producerId), i

          .push(F(t).catch((e => {

            C("[Init] Failed to consume producer", t.producerId, ":", e.message)

          }))))

      })), Promise.allSettled(i)

    })).then((t => {

      C("[Init] MediaSoup initialization completed:", t.filter((t => "fulfilled" === t.status)).length,

        "successful,", t.filter((t => "rejected" === t.status)).length, "failed"), setTimeout((() => {

        m.resumeAllAudio();

        m.loadGlobalMuteState() && (m.setGlobalMute(!0), P(), C(

          "[Init] Restored global mute state after initialization"))

      }), 1e3)

    })).catch((t => {

      C("[Init] Error initializing MediaSoup:", t.message), setTimeout((() => {

        C("[Init] Attempting recovery..."), destroyAllConsumers(), p.device = null, p.recvTransport = null, p.sendTransport = null,

          setTimeout((() => {

            V()

          }), 3e3)

      }), 1e3)

    }))

  }



  function X(t) {

    const e = window.mic_count || 0;

    if (t !== e) {

      if (t < e)

        for (let i = e; i > t; i--) {

          const t = h.getMicState(i);

          t && t.user_id && g == i && msLeaveMyMic(i), h.setMicState(i, null)

        }

      window.mic_count = t, J(t)

    }

  }



  function Q(t, e, i) {

    return new Promise(((n, o) => {

      try {

        const o = window.mic_count || 0,

          s = i && i !== M;

        if (s && (C("[UpdateMicCount] Room switch detected - forcing user mic cleanup"), g && (C(

              "[UpdateMicCount] User was on mic", g, "clearing state for room switch"), H(), g = null, v = 0,

            w = !1, z(!1)), p.consumers.forEach(((t, e) => {

            try {

              t.consumer.closed || t.consumer.close()

            } catch (t) {}

            m.removeAudioStream(e)

          })), p.consumers.clear(), m.completeCleanup()), 0 === t) {

          g && !s && (C("[UpdateMicCount] Entering room with 0 mics - clearing user mic state"), H(), g = null,

            v = 0, w = !1, z(!1));

          for (let t = 1; t <= o; t++) {

            const e = h.getMicState(t);

            e && e.user_id && g == t && msLeaveMyMic(t), h.setMicState(t, null)

          }

          const t = document.getElementById("room_mic_ui");

          if (t && (t.innerHTML = "", t.style.display = "none"), window.mic_count = 0, s) {

            C("[UpdateMicCount] Room switch to 0-mic room - performing complete cleanup");

            const t = M;

            return p.consumers.forEach(((t, e) => {

              try {

                t.consumer.closed || t.consumer.close()

              } catch (t) {}

              m.removeAudioStream(e)

            })), p.consumers.clear(), m.completeCleanup(), h.clearAll(), Object.keys(y).forEach((t => {

              delete y[t]

            })), M = i, window.room_id = i, h.initialize(i), S && S.connected && (C(

              "[UpdateMicCount] User changed room with no mic slots"), t && S.emit("leave_room", {

              room_id: k(t)

            }), S.emit("set_room_data", nt({

              room_id: k(i),

              user_sid: f || user_id + "-" + Math.floor(1e6 * Math.random())

            }))), void setTimeout((() => {

              C("[UpdateMicCount] 0-mic room switch completed"), n({

                action: "room_switched_to_0_mics",

                micCount: 0,

                roomChanged: !0

              })

            }), 2e3)

          }

          return void n({

            action: "hidden",

            micCount: 0

          })

        }

        const a = document.getElementById("room_mic_ui");

        if (a && (a.style.display = "block"), t === o && !e) return void n({

          action: "no_change",

          micCount: t

        });

        if (t < o)

          for (let e = o; e > t; e--) {

            const t = h.getMicState(e);

            t && t.user_id && g == e && msLeaveMyMic(e), h.setMicState(e, null)

          }

        if (window.mic_count = t, J(t), e) {

          if (C("[UpdateMicCount] Force sync requested - initializing audio system"), s) {

            C("[UpdateMicCount] Switching to new room:", i);

            const t = M;

            for (let t = 1; t <= 20; t++) h.clearMicUI(t);

            p.consumers.forEach(((t, e) => {

              try {

                t.consumer.closed || t.consumer.close()

              } catch (t) {}

              m.removeAudioStream(e)

            })), p.consumers.clear(), m.completeCleanup(), h.clearAll(), Object.keys(y).forEach((t => {

              delete y[t]

            })), M = i, window.room_id = i, h.initialize(i), S && S.connected && (t && S.emit("leave_room", {

              room_id: k(t)

            }), S.emit("set_room_data", nt({

              room_id: k(i),

              user_sid: f || user_id + "-" + Math.floor(1e6 * Math.random())

            })))

          }

          setTimeout((() => {

            if (s) {

              if (C("[UpdateMicCount] Resetting transports for new room"), p.recvTransport) {

                try {

                  p.recvTransport.closed || p.recvTransport.close()

                } catch (t) {}

                p.recvTransport = null

              }

              if (p.sendTransport) {

                try {

                  p.sendTransport.closed || p.sendTransport.close()

                } catch (t) {}

                p.sendTransport = null

              }

              p.device && (p.device = null)

            }

            if (V(), S && S.connected) {

              const e = k(M);

              new Promise((t => {

                S.emit("ms::getMicStatus", {

                  channelId: e

                }, (e => {

                  if (e && e.micStatus) {

                    C("[UpdateMicCount] Received server mic status for force sync"), h.micStates

                      .clear();

                    for (let t = 1; t <= (window.mic_count || 20); t++) h.clearMicUI(t);

                    let t = 0;

                    Object.keys(e.micStatus).forEach((i => {

                        if (e.micStatus[i] && e.micStatus[i].user_id) {

                          if (e.micStatus[i].user_id == user_id) return void C(

                            "[UpdateMicCount] WARNING: Server shows current user on mic",

                            i, "but local state was cleared - server sync issue");

                          C("[UpdateMicCount] Setting mic", i, "for user", e.micStatus[i]

                            .user_name), h.setMicState(i, e.micStatus[i]), t++

                        }

                      })), C("[UpdateMicCount] Applied", t, "mic states from server"), h

                      .applyAllToUI()

                  } else {

                    C("[UpdateMicCount] No mic status from server - ensuring clean state"), h

                      .micStates.clear();

                    for (let t = 1; t <= (window.mic_count || 20); t++) h.clearMicUI(t)

                  }

                  t()

                }))

              })).then((() => {

                setTimeout((() => {

                  S.emit("ms::listProducers", {

                    channelId: e

                  }, (e => {

                    if (e && e.list && e.list.length > 0) {

                      C("[UpdateMicCount] Found", e.list.length, "producers to consume");

                      const i = e.list.map((t => F(t).then((() => (C(

                        "[UpdateMicCount] Successfully consumed producer:", t

                        .producerId), !0))).catch((e => (C(

                        "[UpdateMicCount] Failed to consume producer:", t

                        .producerId, e.message), !1)))));

                      Promise.allSettled(i).then((i => {

                        const o = i.filter((t => "fulfilled" === t.status && !0 ===

                          t.value)).length;

                        C("[UpdateMicCount] Producer consumption completed:", o,

                          "successful,", i.filter((t => "rejected" === t.status ||

                            !1 === t.value)).length, "failed"), setTimeout((

                      () => {

                          m.resumeAllAudio();

                          m.loadGlobalMuteState() && (m.setGlobalMute(!0),

                          P(), C(

                              "[UpdateMicCount] Restored global mute state after room sync"

                              ))

                        }), 500), n({

                          action: "force_synced",

                          micCount: t,

                          roomChanged: s,

                          audioRestored: o,

                          totalProducers: e.list.length

                        })

                      }))

                    } else C("[UpdateMicCount] No producers to consume in this room"),

                      setTimeout((() => {

                        m.loadGlobalMuteState() && (m.setGlobalMute(!0), P(), C(

                          "[UpdateMicCount] Restored global mute state (no producers)"

                          ))

                      }), 500), n({

                        action: "force_synced",

                        micCount: t,

                        roomChanged: s,

                        audioRestored: 0,

                        totalProducers: 0

                      })

                  }))

                }), 800)

              }))

            } else C("[UpdateMicCount] No socket connection available"), n({

              action: "updated",

              micCount: t,

              socketConnected: !1

            })

          }), s ? 2e3 : 1e3)

        } else n({

          action: "updated",

          micCount: t

        })

      } catch (t) {

        C("[UpdateMicCount] Critical error:", t), o(t)

      }

    }))

  }



  function J(t) {

    const e = document.getElementById("room_mic_ui");

    e && (e.innerHTML = G(t, !0), setTimeout((() => {

      e.innerHTML = G(t), K(), P(), h.applyAllToUI()

    }), 500))

  }



  function K() {

    $("#mute_toggle, #join_broadcast").off("click.mute").on("click.mute", (function(t) {

      t.preventDefault(), toggleAudioMute()

    })), $(document).off("click.mics").on("click.mics", ".star_audio .icon", (function(t) {

      if (t.preventDefault(), "function" == typeof boomAllow && !boomAllow(mic_rank)) return !1;

      if (1 === v) return !1;

      const e = $(this).attr("id")?.replace("avatar_mic", "");

      if (!e || $("#avatar_mic" + e).find("img").length) return !1;

      if (!confirm("Are you sure you want to join the microphone?")) return;

      const i = $("#avatar_mic" + e),

        n = i.html();

      i.html('<i class="fa fa-spinner fa-spin"></i>'), j(e).then((() => {

        let t = h && "function" == typeof h.getMicState ? h.getMicState(e) : null;

        if (!t) {

          t = {

            micId: e,

            room_id: k(M),

            avatar: $(".glob_av").attr("src") || "",

            user_name: my_username || "User",

            user_id: user_id,

            user_sid: f,

            user_rank: Number("undefined" != typeof user_rank ? user_rank : window.user_rank || 0),

            user_role: Number("undefined" != typeof user_role ? user_role : window.user_role || 0)

          }, h.setMicState(e, t)

        }

        g = t.micId || e, v = 1

      })).catch((t => {

        i.html(n);
        const e = "object" == typeof t ? t.code || t.message : t;
        "slot_occupied" === e || showNotify("Failed to join microphone", "error")

      }))

    }))

  }



  function Z(t) {

    if (!t || k(t.room_id) !== k(M)) return;

    const slotId = t.slotId || t.micId;
    if (slotId && h && typeof h.setMicState === 'function') {
      if (t.user_id !== undefined && t.user_id !== null) {
        const hasNumericUserId = !Number.isNaN(Number(t.user_id));
        const numericUserId = hasNumericUserId ? Number(t.user_id) : null;
        const state = {
          micId: slotId,
          room_id: t.room_id || k(M),
          avatar: t.avatar || '',
          user_name: t.user_name || (hasNumericUserId ? `User ${numericUserId}` : 'User'),
          user_id: hasNumericUserId ? numericUserId : t.user_id,
          user_sid: t.user_sid || null,
          isMuted: !!t.isMuted,
          isTalking: !!t.isTalking,
          producerId: t.producerId || null,
          user_rank: Number(t.user_rank || 0),
          user_role: Number(t.user_role || 0)
        };
        h.setMicState(slotId, state);
      } else {
        h.setMicState(slotId, null);
      }
    }

    if (t.producerId) {
      p.consumers.has(t.producerId) || F({
        producerId: t.producerId,
        slotId: slotId,
        user_sid: t.user_sid
      });
    } else if (slotId) {
      p.consumers.forEach(((e, i) => {
        e.slotId === slotId && W(i);
      }));
    }

  }



  function tt(t) {

    if (!t || k(t.room_id) !== k(M)) return;

    const slotId = t.slotId || t.micId;
    const isTalking = typeof t.isTalking === 'boolean' ? t.isTalking : !!t.talking;
    const e = slotId ? document.getElementById("avatar_mic" + slotId) : null;
    e && e.classList.toggle("talking", isTalking);
    if (slotId && h && typeof h.getMicState === 'function' && typeof h.setMicState === 'function') {
      const currentState = h.getMicState(slotId);
      if (currentState) {
        h.setMicState(slotId, Object.assign({}, currentState, {
          isTalking: isTalking
        }));
      }
    }

  }



  function et() {
    // إيقاف أي نبض قديم باستخدام الأسماء الجديدة لمنع التراكم
    if (hossHeartbeatInterval) clearInterval(hossHeartbeatInterval);
    if (hossHeartbeatTimeout) clearTimeout(hossHeartbeatTimeout);

    hossHeartbeatInterval = setInterval((() => {
      if (S && S.connected) {
        console.log("[HEARTBEAT] Sending heartbeat...");
        S.emit("heartbeat");
        
        hossHeartbeatTimeout = setTimeout((() => {
          console.warn("[HEARTBEAT] No heartbeat response from server");
        }), 1e4);
      }
    }), 3e4);
  }
  "undefined" != typeof room_id ? M = room_id : "undefined" != typeof user_room && (M = user_room), window

    .closeNotification = function(t) {

      const e = t.closest(".notification");

      if (e) {

        const t = e.querySelector(".notification-close");

        t && t.click()

      }

    }, window.msMuteMyMic = function(t) {

      p.producer && !w && (p.producer.pause(), w = !0, h.setLocalMuteState(t, !0), $(`#muteIcon${t}`).addClass("show")

        .show(), h.broadcastMuteState(t, !0), C(`[MuteSystem] Muted mic ${t}`))

    }, window.msUnmuteMyMic = function(t) {

      p.producer && w && (p.producer.resume(), w = !1, h.setLocalMuteState(t, !1), $(`#muteIcon${t}`).removeClass(

        "show").hide(), h.broadcastMuteState(t, !1), C(`[MuteSystem] Unmuted mic ${t}`))

    }, window.toggleMicContainer = function() {

      const t = document.getElementById("room_mic_ui"),

        e = document.getElementById("mic-container"),

        i = document.getElementById("fold-icon");

      if (!t || !e || !i) return;

      if (t.classList.contains("mic-container-folded")) {

        t.classList.remove("mic-container-folded"), t.classList.add("mic-container-expanded"), $("#mic-container")

          .slideDown(100);

        try {

          localStorage.setItem("mic_container_folded", "false")

        } catch (t) {}

      } else {

        t.classList.remove("mic-container-expanded"), t.classList.add("mic-container-folded"), $("#mic-container")

          .slideUp(100);

        try {

          localStorage.setItem("mic_container_folded", "true")

        } catch (t) {}

      }

      h.persistData(), "function" == typeof adjustHeight && setTimeout((() => adjustHeight()), 400)

    }, window.msLeaveMyMic = function(t) {

      if (!t) return;

      manualLeaveCooldownUntil = Date.now() + 5e3, console.log("[LeaveMyMic] Starting complete mic leave process for:", t), H(), h.setMicState(t, null), h

        .localMuteStates.delete(String(t)), h.clearMicUI(t), S && S.connected && (S.emit("leave_mic", {

          micId: t,

          user_sid: f,

          room_id: k(M),

          roomContext: k(M),

          slotId: t

        }), S.emit("ms::releaseMic", {

          channelId: k(M),

          slotId: t,

          roomContext: k(M)

        })), v = 0, g = null, w = !1, $(`#avatar_mic${t}`).attr("onclick", "").html('<i class="fa fa-microphone"></i>')

        .removeClass("talking"), $(`#name_mic${t}`).html(t), $(`#muteIcon${t}`).removeClass("show").hide(), delete y[t],

        z(!1), setTimeout((() => {

          m.resumeAllAudio()

        }), 500), console.log("[LeaveMyMic] Complete mic leave process finished")

    }, setInterval((() => {

      if (g && p.producer) {

        const t = $("#muteIcon" + g);

        w ? t.addClass("show").show() : t.removeClass("show").hide()

      }

    }), 1e3), window.toggleAudioMute = function() {

      const t = !m.isGloballyMuted();

      console.log("[ToggleMute] Toggling mute from", m.isGloballyMuted(), "to", t), m.setGlobalMute(t), P(), m

        .deviceInfo.isIOS && setTimeout((() => {

          P(), console.log("[ToggleMute] iOS UI update completed")

        }), 200);

      try {

        S && S.connected && S.emit("user_mute_toggle", {

          user_id: user_id,

          room_id: k(M),

          is_muted: t

        })

      } catch (t) {}

    }, window.forceHeartBeat = function() {

      return et(), !0

    }, window.leaveMyMic = function() {

      return g ? (msLeaveMyMic(g), !0) : (showNotify("You are not on any microphone", "warning"), !1)

    }, window.muteMyMic = function() {

      return g ? w ? (showNotify("Microphone is already muted", "info"), !1) : (msMuteMyMic(g), !0) : (showNotify(

        "You are not on any microphone", "warning"), !1)

    }, window.unmuteMyMic = function() {

      return g ? w ? (msUnmuteMyMic(g), !0) : (showNotify("Microphone is not muted", "info"), !1) : (showNotify(

        "You are not on any microphone", "warning"), !1)

    }, window.toggleMyMic = function() {

      return g ? w ? unmuteMyMic() : muteMyMic() : (showNotify("You are not on any microphone", "warning"), !1)

    }, window.getMyMicStatus = function() {

      return {

        onMic: !!g,

        micId: g,

        isMuted: w,

        roomId: M

      }

    }, window.switchToRoom = function(t, e = null) {

      if (t === M) return !0;

      C("[RoomSwitch] Switching from", M, "to", t), h.showLoadingUI();

      const i = m.isGloballyMuted();

      C("[RoomSwitch] Preserving global mute state:", i), g && msLeaveMyMic(g);

      const n = k(M);

      return S && S.connected && S.emit("leave_room", {

          room_id: n

        }), M = t, window.room_id = t, e && (I = e, window.mic_count = e.mic_count, window.mic_rank = e.mic_rank), h

        .initialize(t), S && S.connected && setTimeout((() => {

          destroyAllConsumers();

          if (p.recvTransport) {

            try {

              p.recvTransport.close()

            } catch (t) {}

            p.recvTransport = null

          }

          if (p.sendTransport) {

            try {

              p.sendTransport.close()

            } catch (t) {}

            p.sendTransport = null

          }

          Y(), setTimeout((() => {

            h.applyAllToUI(), i && (m.setGlobalMute(!0), P(), C(

              "[RoomSwitch] Restored global mute state after room switch")), C(

              "[RoomSwitch] Room switch completed successfully"), showNotify(`Switched to room ${t}`,

              "success")

          }), 2e3)

        }), 500), !0

    }, window.updateMicCount = function(t) {

      return X(t), !0

    }, window.msUpdateAndSyncMics = function(t, e = !1, i = null, n = 1e4) {

      return new Promise(((o, s) => {

        const a = () => {

          const t = {

            msioConnected: S && S.connected,

            hasMediaSoup: void 0 !== window.mediasoupClient,

            hasUpdateFunction: !0,

            hasPersistentState: void 0 !== h

          };

          return Object.values(t).every((t => !0 === t))

        };

        if (a()) return void d();

        const r = Date.now(),

          c = () => {

            const t = Date.now() - r;

            a() || t >= n ? d() : setTimeout(c, 500)

          };



        function d() {

          try {

            Q(t, e, i).then((t => {

              t.roomChanged && console.log("Successfully joined new room channel"), o(t)

            })).catch((e => {

              console.error("[msUpdateAndSyncMics] Update failed:", e);

              const i = {

                action: "failed",

                error: e.message || "Update failed",

                micCount: t,

                fallback: !0

              };

              try {

                if (window.mic_count = t, 0 === t) {

                  const t = document.getElementById("room_mic_ui");

                  t && (t.style.display = "none")

                } else {

                  const e = document.getElementById("room_mic_ui");

                  e && (e.style.display = "block"), J(t)

                }

                i.uiUpdated = !0

              } catch (t) {

                console.error("[msUpdateAndSyncMics] UI fallback failed:", t), i.uiUpdated = !1

              }

              o(i)

            }))

          } catch (e) {

            console.error("[msUpdateAndSyncMics] Critical error:", e), o({

              action: "critical_error",

              error: e.message,

              micCount: t

            })

          }

        }

        c()

      }))

    }, window.sendMicInvite = function(t) {

      if (!S || !M) return showNotify("Connection not available", "error"), !1;

      const e = $(t).attr("data"),

        i = $(t).attr("value"),

        n = Date.now() + "-" + Math.random().toString(36).substr(2, 9);

      return S.emit("send_mic_invite", {

        room_id: k(M),

        my_name: window.USER_NAME,

        target_user_id: e,

        invite_id: n

      }), C("[MIC_INVITE] Invite sent from hunter successfully:", n), showNotify(`Microphone invite sent to ${i}`,

        "success"), !0

    }, window.getCurrentRoomData = function() {

      return I

    }, window.regenerateMicUI = function(t = null) {

      return J(t || window.mic_count || 5), !0

    }, window.testEmoji = function(t, e) {

      B(t || g || 1, e || "smile.png", "Test User")

    }, window.canUseMic = function() {

      return !!I && user_rank >= I.mic_rank

    }, window.sendEmoji = function(t) {

      const e = getMyMicStatus();

      return e.onMic ? window.lastEmojiTime && Date.now() - window.lastEmojiTime < 3e3 ? (showNotify(

        "Please wait before sending another emoji", "warning"), !1) : S && S.connected ? (S.emit("set_emoji", {

        userid: user_id,

        emoji: t,

        room_id: k(M),

        mic_id: e.micId

      }), window.lastEmojiTime = Date.now(), "function" == typeof hideOver && hideOver(), C("[Emoji] Sent emoji:",

        t, "on mic:", e.micId), !0) : (showNotify("Connection not available", "error"), !1) : (showNotify(

        "You must be on a microphone to send emojis", "warning"), !1)

    }, window.acceptMicInvite = function(t, e) {

      if (!S || !S.connected) return void showNotify("Connection not available", "error");

      C("[MIC_INVITE] Accepting invite:", t), S.emit("mic_invite_response", {

        invite_id: t,

        room_id: e,

        accepted: !0

      });

      document.querySelectorAll(".notification").forEach((t => {

        if (t.textContent.includes("invited you to join a microphone")) {

          const e = t.querySelector(".notification-close");

          e && e.click()

        }

      }))

    }, window.declineMicInvite = function(t, e) {

      if (!S || !S.connected) return;

      C("[MIC_INVITE] Declining invite:", t), S.emit("mic_invite_response", {

        invite_id: t,

        room_id: e,

        accepted: !1

      });

      document.querySelectorAll(".notification").forEach((t => {

        if (t.textContent.includes("invited you to join a microphone")) {

          const e = t.querySelector(".notification-close");

          e && e.click()

        }

      })), showNotify("Microphone invite declined", "info")

    }, window.actionMAudioUser = function(t, e) {

      MicModal.showSelfActions(t, e)

    }, window.actionAudioUser = function(t) {

      let e = null,

        i = null;

      for (let n = 1; n <= (window.mic_count || 10); n++) {

        let o = null;

        if (window.persistentState && "function" == typeof window.persistentState.getMicState ? o = window

          .persistentState.getMicState(n) : window.micStatus && (o = window.micStatus[n]), o && o.user_id == t) {

          e = o, i = n;

          break

        }

      }

      e ? MicModal.showUserActions(e.user_id, e.user_name, e.avatar) : showNotify("User not found on any microphone",

        "warning")

    }, window.showMicOptions = function() {

      MicModal.showGeneralOptions()

    }, window.checkMicAccess = function() {

      console.log("=== MIC ACCESS DEBUG ==="), console.log("User mic:", g), console.log("Micd:", v), console.log(

        "Local stream:", p.localStream), console.log("Producer:", p.producer), console.log("Audio Manager Status:", m

        .getStatus()), p.localStream && (console.log("Local stream tracks:"), p.localStream.getTracks().forEach(((t,

        e) => {

        console.log(`Track ${e}:`, {

          kind: t.kind,

          label: t.label,

          enabled: t.enabled,

          readyState: t.readyState,

          muted: t.muted

        })

      }))), navigator.mediaDevices && navigator.mediaDevices.enumerateDevices().then((t => {

        const e = t.filter((t => "audioinput" === t.kind));

        console.log("Available audio inputs:", e.length)

      })), console.log("========================")

    }, window.adminWipeSlot = function(t, e, i, n) {

      const o = k(e);

      if (!S || !S.connected) return "function" == typeof n && n({

        error: "not_connected",

        message: "Connection not available"

      }), !1;

      S.emit("admin_wipe_slot", {

        userId: t,

        my_name: window.USER_NAME,

        room_id: o,

        micId: i

      }, (t => {

        "function" == typeof n && n(t || {})

      }))

    }, window.forceResetBattle = function() {

      window.msio && window.msio.connected && (C("[Battle] Force resetting battle state"), window.msio.emit(

        "force_reset_battle", {

          room_id: M

        }), window.battleProgress && window.battleProgress.reset(), showNotify("Battle state reset", "info"))

    }, window.startMicBattle = function() {

      return window.msio && window.msio.connected ? (window.battleProgress ? (window.battleProgress.isActive || window

        .battleProgress.hasEnded) && (C("[Battle] Resetting existing battle before starting new one"), window

        .battleProgress.reset()) : window.battleProgress = new u, window.msio.emit("initiate_battle", {

        room_id: M,

        my_name: window.USER_NAME,

        duration: 300

      }, (t => {

        t && t.success ? showNotify(`Battle invitation sent to ${t.invitee_count} player(s)`, "success") : t &&

          "battle_active" === t.error ? showNotify("Battle already in progress", "error") : t &&

          "not_on_mic" === t.error ? showNotify("You must be on a microphone", "error") : t &&

          "insufficient_players" === t.error ? showNotify("No other players on microphones", "warning") :

          showNotify(t?.message || "Failed to send invitation", "error")

      })), !0) : (showNotify("Connection not available", "error"), !1)

    }, window.showBattleGifts = function() {

      window.MicModal && window.MicModal.showGiftSelector()

    }, window.debugAudioSystem = function() {

      console.log("=== COMPLETE AUDIO SYSTEM DEBUG ==="), console.log("Audio Manager Status:", m.getStatus()), console

        .log("Active Streams:", m.streams.size), console.log("Active Stream IDs:", Array.from(m.activeStreamIds)),

        console.log("Web Audio Streams:", m.audioNodes.size), console.log("HTML Audio Streams:", m.htmlAudioElements

          .size), console.log("MediaSoup Consumers:", p.consumers.size), console.log("Current Room:", M), console.log(

          "User Mic:", g), console.log("Self Muted:", w), console.log("Global Muted:", m.isGloballyMuted()), m

        .htmlAudioElements.forEach(((t, e) => {

          console.log(`HTML Audio ${e}:`, {

            paused: t.paused,

            muted: t.muted,

            volume: t.volume,

            readyState: t.readyState,

            networkState: t.networkState,

            currentTime: t.currentTime,

            duration: t.duration

          })

        })), console.log("================================")

    }, window.forceAudioResume = function() {

      console.log("Forcing audio resume..."), m.resumeAllAudio(), showNotify("Audio resume forced", "info")

    }, window.switchAudioMode = function() {

      console.log("Switching to HTML audio mode..."), m.forceHTMLAudioMode(), showNotify("Switched to HTML audio mode",

        "info")

    }, window.confirmUserActive = function() {

      S && S.connected && (S.emit("user_activity_confirmed"), showNotify("Activity confirmed", "success"))

    }, Object.defineProperties(window, {

      isMuted: {

        get: () => m.isGloballyMuted(),

        set: t => {

          m.setGlobalMute(Boolean(t)), P()

        }

      }

    }), window.challengeUserToXO = function(t) {

      const e = prompt("Enter bet amount (10-10000 points):", "100");

      if (!e) return;

      const i = $(t).attr("data"),

        n = $(t).attr("value"),

        o = parseInt(e);

      isNaN(o) || o < 10 || o > 1e4 ? showNotify("Invalid bet amount (10-10000)", "error") : window.msio.emit(

        "initiate_xo_game", {

          target_user_id: i,

          target_username: n,

          bet_amount: o

        }, (t => {

          t && t.error ? showNotify(t.error, "error") : t && t.success && showNotify(`Game invitation sent to ${n}`,

            "success")

        }))

    }, window.challengeUserToRPS = function(t) {

      const e = prompt("Enter bet amount (10-10000 points):", "100");

      if (!e) return;

      const i = parseInt(e),

        n = $(t).attr("data"),

        o = $(t).attr("value");

      isNaN(i) || i < 10 || i > 1e4 ? showNotify("Invalid bet amount (10-10000)", "error") : window.msio.emit(

        "initiate_rps_game", {

          target_user_id: n,

          target_username: o,

          bet_amount: i

        }, (t => {

          t && t.error ? showNotify(t.error, "error") : t && t.success && showNotify(`Challenge sent to ${o}`,

            "success")

        }))

    }, window.emitRoomEntryNotification = function(t, e = 1e3) {

      return new Promise(((i, n) => {

        const o = t || M || window.room_id;

        return o ? S && S.connected ? (console.log("[EntryEmit] ===== EMITTING ENTRY NOTIFICATION ====="), console

          .log("[EntryEmit] Room ID:", o), console.log("[EntryEmit] Delay:", e, "ms"), console.log(

            "[EntryEmit] Socket connected:", S.connected), void setTimeout((() => {

            console.log("[EntryEmit] Sending user_room_entry event now"), S.emit("user_room_entry", {

              room_id: o

            }), console.log("[EntryEmit] ✓ Event emitted successfully"), console.log(

              "[EntryEmit] ====================================="), i(!0)

          }), e)) : (console.error("[EntryEmit] Socket not connected"), void n("Socket not connected")) : (

          console.error("[EntryEmit] No room ID provided or available"), void n("No room ID"))

      }))
}, window.startMicPulse = async function(track, slotId) {
        if (!track || track.kind !== 'audio') return;
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') await audioCtx.resume();

            const source = audioCtx.createMediaStreamSource(new MediaStream([track]));
            const analyser = audioCtx.createAnalyser();
            analyser.fftSize = 32; 
            source.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const update = () => {
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) { sum += dataArray[i]; }
                const volume = sum / dataArray.length;

                const el = document.getElementById(`avatar_mic${slotId}`);
                if (el) {
                    // حساسية التقاط الصوت (12) - يمكنك رفعها أو خفضها حسب الرغبة
                    if (volume > 12) { 
                        el.classList.add('talking');
                    } else {
                        el.classList.remove('talking');
                    }
                }
                requestAnimationFrame(update);
            };
            update();
        } catch (e) { 
            console.error("Pulse Error:", e); 
        }
    }, window.audioManager = m, window.persistentState = h, $(document).ready((function() {

      if (window.mic_count || (window.mic_count = document.querySelectorAll('[id^="avatar_mic"]').length || 5), !M)

        return void console.error("room_id not defined");

      h.initialize(M), c();

      if (!document.getElementById("mic-stage-style-overrides")) {
        const styleEl = document.createElement("style");
        styleEl.id = "mic-stage-style-overrides";
        styleEl.textContent = "\n#room_mic_ui .icon.talking{position:relative;border:2px solid rgba(76,175,80,0.9)!important;box-shadow:0 0 18px rgba(76,175,80,0.65);animation:micTalkingPulse 1.2s ease-in-out infinite;border-radius:50%;overflow:visible;z-index:1}\n#room_mic_ui .icon.talking::after{content:\"\";position:absolute;inset:-6px;border-radius:50%;border:2px solid rgba(102,187,106,0.85);box-shadow:0 0 20px rgba(102,187,106,0.65);pointer-events:none;animation:micTalkingRing 1.2s ease-out infinite}\n#room_mic_ui .icon.talking img.avatar_mic{border-radius:50%}\n@keyframes micTalkingPulse{0%{box-shadow:0 0 12px rgba(76,175,80,0.35)}50%{box-shadow:0 0 24px rgba(76,175,80,0.85)}100%{box-shadow:0 0 12px rgba(76,175,80,0.35)}}\n@keyframes micTalkingRing{0%{transform:scale(0.9);opacity:0.85}70%{transform:scale(1.15);opacity:0.2}100%{transform:scale(1.3);opacity:0}}\n@media (prefers-reduced-motion:reduce){#room_mic_ui .icon.talking{animation:none}#room_mic_ui .icon.talking::after{animation:none;opacity:0.75}}\n";
        document.head.appendChild(styleEl);
      }

      m.loadGlobalMuteState() && (m.setGlobalMute(!0), C("[Init] Loaded global mute state from storage"));

      let t = document.getElementById("room_mic_ui");

      if (!t) {

        const e = document.querySelector(".panel_top.bhead");

        if (!e) return void console.error("No mic UI container found");

        t = document.createElement("div"), t.id = "room_mic_ui", e.parentNode.replaceChild(t, e)

      }

      t.innerHTML = G(window.mic_count, !0), setTimeout((() => {

        t.innerHTML = G(window.mic_count), K(), P(), h.applyAllToUI()

      }), 1e3), document.addEventListener("visibilitychange", N), window.addEventListener("beforeunload", (() => {

        console.log("[PageUnload] Cleaning up microphone access..."), H()

      })), m.deviceInfo.isMobile && (document.addEventListener("touchstart", (() => {

        m.handleMobileInteraction()

      }), {

        passive: !0

      }), window.addEventListener("pagehide", (() => {

        console.log("[PageHide] Mobile page hide event")

      })), window.addEventListener("pageshow", (t => {

        console.log("[PageShow] Mobile page show event, persisted:", t.persisted), t.persisted &&

          setTimeout((() => {

            m.resumeAllAudio()

          }), 500)

      }))), L(), setInterval(q, 5e3), installResetRoomHook(), C("[System] Enhanced Audio handler initialized successfully"), C(

        "[System] Mobile device detected:", m.deviceInfo.isMobile), C("[System] iOS device detected:", m

        .deviceInfo.isIOS), C("[System] Android device detected:", m.deviceInfo.isAndroid)

    }))

}();
