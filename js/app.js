(function () {
  "use strict";

  const DATA = window.ALBUM_DATA;
  if (!DATA || !Array.isArray(DATA.destinations)) {
    return;
  }

  const STORAGE_SETTINGS_KEY = "album_10_80_settings_v4";
  const STORAGE_FAV_KEY = "album_10_80_favs_v1";
  const PHOTO_CACHE_VER = "20261207e";
  const ROMAN_CHAPTERS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  const DEFAULT_SETTINGS = {
    coupleTitle: DATA.meta.defaultCoupleTitle,
    coupleSubtitle: DATA.meta.defaultSubtitle,
    theme: "light",
    cinemaBright: true,
  };

  const state = {
    view: "album", // "album" | "map"
    yearFilter: "all",
    continentFilter: "all",
    onlyWithPhotos: false,
    onlyFavorites: false,
    onlyWedding: false,
    search: "",
    settings: loadSettings(),
    favorites: loadFavoriteSet(),
    loadedPhotos: new Set(),
    localPreviews: new Map(), // id -> ObjectURL
    coverPreviewUrl: null,
    activeModalId: null, // number (1..80) | "cover" | null
    slideshowMode: "photos", // "photos" | "wedding" | "favorites" | "all"
    slideshowList: [],
    slideshowIndex: 0,
    slideshowPlaying: true,
    slideshowTimer: null,
    lastFocusedElement: null,
  };

  const dom = {
    brandHomeLink: document.getElementById("brandHomeLink"),
    coupleTitle: document.getElementById("coupleTitle"),
    coupleSubtitle: document.getElementById("coupleSubtitle"),
    progressText: document.getElementById("progressText"),
    favCountText: document.getElementById("favCountText"),
    progressBar: document.getElementById("progressBar"),
    btnGoAlbum: document.getElementById("btnGoAlbum"),
    btnHeroSlideshow: document.getElementById("btnHeroSlideshow"),
    btnSlideshow: document.getElementById("btnSlideshow"),
    btnThemeToggle: document.getElementById("btnThemeToggle"),
    btnOpenSettings: document.getElementById("btnOpenSettings"),
    btnLocalImport: document.getElementById("btnLocalImport"),
    batchFileInput: document.getElementById("batchFileInput"),
    singleFileInput: document.getElementById("singleFileInput"),
    coverCard: document.getElementById("coverCard"),
    coverImg: document.getElementById("coverImg"),
    coverPlaceholder: document.getElementById("coverPlaceholder"),
    viewAlbum: document.getElementById("viewAlbum"),
    viewMap: document.getElementById("viewMap"),
    chapterStrip: document.getElementById("chapterStrip"),
    continentStrip: document.getElementById("continentStrip"),
    weddingToggle: document.getElementById("weddingToggle"),
    favoritesToggle: document.getElementById("favoritesToggle"),
    onlyPhotosToggle: document.getElementById("onlyPhotosToggle"),
    searchInput: document.getElementById("searchInput"),
    resultSummary: document.getElementById("resultSummary"),
    stageNote: document.getElementById("stageNote"),
    albumContainer: document.getElementById("albumContainer"),
    mapContainer: document.getElementById("mapContainer"),
    footerSlideshowBtn: document.getElementById("footerSlideshowBtn"),
    footerTopBtn: document.getElementById("footerTopBtn"),
    backToTopBtn: document.getElementById("backToTopBtn"),
    detailModal: document.getElementById("detailModal"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalPhotoFrame: document.getElementById("modalPhotoFrame"),
    modalPrevBtn: document.getElementById("modalPrevBtn"),
    modalNextBtn: document.getElementById("modalNextBtn"),
    modalBadge: document.getElementById("modalBadge"),
    modalCoords: document.getElementById("modalCoords"),
    modalTitle: document.getElementById("modalTitle"),
    modalCountry: document.getElementById("modalCountry"),
    modalCaption: document.getElementById("modalCaption"),
    modalLandmark: document.getElementById("modalLandmark"),
    modalOutfit: document.getElementById("modalOutfit"),
    modalLighting: document.getElementById("modalLighting"),
    modalFavBtn: document.getElementById("modalFavBtn"),
    modalShareBtn: document.getElementById("modalShareBtn"),
    modalDownloadBtn: document.getElementById("modalDownloadBtn"),
    settingsModal: document.getElementById("settingsModal"),
    settingsCloseBtn: document.getElementById("settingsCloseBtn"),
    settingsForm: document.getElementById("settingsForm"),
    inputCoupleTitle: document.getElementById("inputCoupleTitle"),
    inputCoupleSubtitle: document.getElementById("inputCoupleSubtitle"),
    inputCinemaBright: document.getElementById("inputCinemaBright"),
    btnResetSettings: document.getElementById("btnResetSettings"),
    slideshowOverlay: document.getElementById("slideshowOverlay"),
    slideshowBackdrop: document.getElementById("slideshowBackdrop"),
    slideshowCounter: document.getElementById("slideshowCounter"),
    slideModeBtn: document.getElementById("slideModeBtn"),
    slidePrevBtn: document.getElementById("slidePrevBtn"),
    slideToggleBtn: document.getElementById("slideToggleBtn"),
    slideNextBtn: document.getElementById("slideNextBtn"),
    slideCloseBtn: document.getElementById("slideCloseBtn"),
    slideshowStage: document.getElementById("slideshowStage"),
    slideshowYear: document.getElementById("slideshowYear"),
    slideshowTitle: document.getElementById("slideshowTitle"),
    slideshowText: document.getElementById("slideshowText"),
    slideshowProgress: document.getElementById("slideshowProgress"),
    toast: document.getElementById("toast"),
  };

  function loadSettings() {
    try {
      const rawV4 = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (rawV4) {
        const p4 = JSON.parse(rawV4);
        return {
          coupleTitle: p4.coupleTitle || DEFAULT_SETTINGS.coupleTitle,
          coupleSubtitle: p4.coupleSubtitle || DEFAULT_SETTINGS.coupleSubtitle,
          theme: p4.theme === "dark" ? "dark" : "light",
          cinemaBright: p4.cinemaBright !== false,
        };
      }
      const rawLegacy =
        localStorage.getItem("album_10_80_settings_v3") ||
        localStorage.getItem("album_10_80_settings_v2") ||
        localStorage.getItem("album_10_80_settings_v1");
      if (!rawLegacy) return Object.assign({}, DEFAULT_SETTINGS);
      const parsed = JSON.parse(rawLegacy);
      const isOldDefaultTitle = !parsed.coupleTitle || parsed.coupleTitle === "Hành Trình Của Hai Đứa";
      return {
        coupleTitle: isOldDefaultTitle ? DEFAULT_SETTINGS.coupleTitle : parsed.coupleTitle,
        coupleSubtitle: isOldDefaultTitle ? DEFAULT_SETTINGS.coupleSubtitle : (parsed.coupleSubtitle || DEFAULT_SETTINGS.coupleSubtitle),
        theme: parsed.theme === "dark" ? "dark" : "light",
        cinemaBright: true,
      };
    } catch (_) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    } catch (_) {
      /* Bỏ qua nếu trình duyệt chặn storage */
    }
  }

  function loadFavoriteSet() {
    try {
      const raw = localStorage.getItem(STORAGE_FAV_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw));
    } catch (_) {
      return new Set();
    }
  }

  function saveFavoriteSet() {
    try {
      localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify(Array.from(state.favorites)));
    } catch (_) {
      /* Bỏ qua nếu trình duyệt chặn storage */
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      dom.toast.classList.remove("is-visible");
    }, 2400);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(label || "Đã sao chép.");
        },
        function () {
          fallbackCopy(text, label);
        }
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(label || "Đã sao chép.");
    } catch (_) {
      showToast("Không thể sao chép tự động.");
    }
    document.body.removeChild(ta);
  }

  function hasReadyPhoto(id) {
    return state.loadedPhotos.has(id) || state.localPreviews.has(id);
  }

  function getPhotoSource(item) {
    if (state.localPreviews.has(item.id)) {
      return state.localPreviews.get(item.id);
    }
    return item.photoPath + "?v=" + PHOTO_CACHE_VER;
  }

  function getFilteredDestinations() {
    const keyword = state.search.trim().toLowerCase();
    return DATA.destinations.filter(function (item) {
      if (state.yearFilter !== "all" && String(item.yearIndex) !== state.yearFilter) {
        return false;
      }
      if (state.continentFilter !== "all" && item.continent !== state.continentFilter) {
        return false;
      }
      if (state.onlyWithPhotos && !hasReadyPhoto(item.id)) {
        return false;
      }
      if (state.onlyFavorites && !state.favorites.has(item.id)) {
        return false;
      }
      if (state.onlyWedding && !item.isWeddingShot) {
        return false;
      }
      if (!keyword) return true;
      const haystack = [
        "#" + String(item.id).padStart(2, "0"),
        "No." + String(item.id).padStart(2, "0"),
        item.name,
        item.nameEn,
        item.country,
        item.countryEn,
        item.outfitVi,
        item.landmarkVi,
        item.captionVi,
        item.yearLabel,
        item.isWeddingShot ? "ảnh cưới wedding" : "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.indexOf(keyword) !== -1;
    });
  }

  function renderReservedFrame(item, labelBottom) {
    const num = String(item.id).padStart(2, "0");
    return (
      '<div class="reserved-plate mood-' + escapeHtml(item.mood) + '">' +
      '  <div class="reserved-border">' +
      '    <div class="reserved-top">' +
      "      <span>" + escapeHtml(item.yearLabel) + "</span>" +
      "      <span>" + escapeHtml(item.continent) + "</span>" +
      "    </div>" +
      '    <div class="reserved-center">' +
      '      <div class="reserved-no">No. ' + num + "</div>" +
      '      <h3 class="reserved-name">' + escapeHtml(item.name) + "</h3>" +
      '      <div class="reserved-country">' + escapeHtml(item.country) + "</div>" +
      "    </div>" +
      '    <div class="reserved-bottom">' +
      "      <span>" + item.lat.toFixed(2) + "°, " + item.lng.toFixed(2) + "°</span>" +
      "      <span>" + escapeHtml(labelBottom || "Chờ khung hình") + "</span>" +
      "    </div>" +
      "  </div>" +
      "</div>"
    );
  }

  function updateProgressUI() {
    const uniqueIds = new Set(state.loadedPhotos);
    state.localPreviews.forEach(function (_, id) {
      uniqueIds.add(id);
    });
    const totalLoaded = Math.min(uniqueIds.size, DATA.destinations.length);
    const favCount = state.favorites.size;

    dom.progressText.textContent = totalLoaded + " / 80 khung hình";
    dom.progressBar.style.width = ((totalLoaded / DATA.destinations.length) * 100).toFixed(1) + "%";
    dom.favCountText.textContent = favCount + " khung hình yêu thích";
    dom.favoritesToggle.textContent = "Yêu thích (" + favCount + ")";
  }

  function markCardPhotoReady(id) {
    const imgEl = dom.albumContainer.querySelector('img[data-img-id="' + id + '"]');
    if (!imgEl) return;
    imgEl.classList.add("is-loaded");
    const reserved = imgEl.parentElement.querySelector(".reserved-plate");
    if (reserved) reserved.classList.add("is-hidden");
    const card = imgEl.closest(".exhibit-card");
    if (card) {
      const metaLine = card.querySelector(".plate-index-line");
      if (metaLine && !metaLine.querySelector(".plate-status-dot")) {
        const dot = document.createElement("span");
        dot.className = "plate-status-dot";
        dot.textContent = "● Đã lên khung";
        metaLine.appendChild(dot);
      }
    }
  }

  // Thăm dò sự tồn tại của đủ 80 ảnh bằng HEAD theo lô (tránh tải nặng trang khi mới mở)
  function probeAllPhotos() {
    const queue = DATA.destinations.slice();
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    const concurrency = isHttp ? 8 : 4;

    function fallbackImageProbe(item) {
      return new Promise(function (resolve) {
        const probe = new Image();
        probe.onload = function () {
          state.loadedPhotos.add(item.id);
          updateProgressUI();
          markCardPhotoReady(item.id);
          resolve();
        };
        probe.onerror = function () {
          resolve();
        };
        probe.src = item.photoPath;
      });
    }

    function checkOne(item) {
      if (state.localPreviews.has(item.id) || state.loadedPhotos.has(item.id)) {
        return Promise.resolve();
      }

      if (isHttp && typeof window.fetch === "function") {
        return fetch(item.photoPath, { method: "HEAD" })
          .then(function (res) {
            if (res.ok) {
              state.loadedPhotos.add(item.id);
              updateProgressUI();
              markCardPhotoReady(item.id);
              return;
            }
            return fallbackImageProbe(item);
          })
          .catch(function () {
            return fallbackImageProbe(item);
          });
      }

      return fallbackImageProbe(item);
    }

    function worker() {
      const next = queue.shift();
      if (!next) return Promise.resolve();
      return checkOne(next).then(worker);
    }

    const workers = [];
    for (let i = 0; i < concurrency; i += 1) {
      workers.push(worker());
    }
    Promise.all(workers).then(function () {
      if (state.view === "map") {
        renderMapView(getFilteredDestinations());
      }
    });
  }

  function applySettingsToUI() {
    dom.coupleTitle.textContent = state.settings.coupleTitle || DEFAULT_SETTINGS.coupleTitle;
    dom.coupleSubtitle.textContent = state.settings.coupleSubtitle || DEFAULT_SETTINGS.coupleSubtitle;

    const theme = state.settings.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute(
      "data-cinema-bright",
      state.settings.cinemaBright === false ? "off" : "on"
    );
    dom.btnThemeToggle.textContent = theme === "dark" ? "Giao diện sáng" : "Giao diện tối";
  }

  function renderCover() {
    const src = state.coverPreviewUrl || (DATA.cover.image + "?v=" + PHOTO_CACHE_VER);
    dom.coverImg.classList.remove("is-loaded");
    dom.coverPlaceholder.classList.remove("is-hidden");
    dom.coverImg.onload = function () {
      dom.coverImg.classList.add("is-loaded");
      dom.coverPlaceholder.classList.add("is-hidden");
    };
    dom.coverImg.onerror = function () {
      dom.coverImg.classList.remove("is-loaded");
      dom.coverPlaceholder.classList.remove("is-hidden");
    };
    dom.coverImg.src = src;
  }

  let revealObserver = null;
  function observeReveals(container) {
    if (revealObserver) revealObserver.disconnect();
    const cards = container.querySelectorAll(".reveal-card");
    if (!("IntersectionObserver" in window)) {
      cards.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "40px 0px", threshold: 0.05 }
    );

    cards.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast("Đã bỏ khỏi danh sách yêu thích.");
    } else {
      state.favorites.add(id);
      showToast("Đã lưu vào danh sách yêu thích.");
    }
    saveFavoriteSet();
    updateProgressUI();

    if (state.onlyFavorites) {
      renderActiveView();
    } else {
      dom.albumContainer.querySelectorAll('[data-fav-id="' + id + '"]').forEach(function (btn) {
        const isFav = state.favorites.has(id);
        btn.classList.toggle("is-active", isFav);
        btn.setAttribute("aria-pressed", String(isFav));
      });
    }

    if (state.activeModalId === id) {
      updateModalFavButton(id);
    }
  }

  function updateModalFavButton(id) {
    const isFav = typeof id === "number" && state.favorites.has(id);
    dom.modalFavBtn.classList.toggle("is-active", isFav);
    dom.modalFavBtn.textContent = isFav ? "♥ Đã yêu thích" : "♡ Yêu thích";
  }

  function renderAlbumView(items) {
    if (!items.length) {
      dom.albumContainer.innerHTML =
        '<div class="empty-state">Chưa có khung hình nào khớp bộ lọc hiện tại.</div>';
      return;
    }

    const grouped = new Map();
    items.forEach(function (item) {
      if (!grouped.has(item.yearIndex)) {
        grouped.set(item.yearIndex, []);
      }
      grouped.get(item.yearIndex).push(item);
    });

    const chapterMap = new Map(
      DATA.chapters.map(function (c) {
        return [c.yearIndex, c];
      })
    );

    const fragments = [];
    grouped.forEach(function (list, yearIndex) {
      const ch = chapterMap.get(yearIndex);
      const roman = ROMAN_CHAPTERS[yearIndex - 1] || String(yearIndex);
      const cardsHtml = list
        .map(function (item) {
          const num = String(item.id).padStart(2, "0");
          const src = getPhotoSource(item);
          const ready = hasReadyPhoto(item.id);
          const isFav = state.favorites.has(item.id);
          const loadingAttr = item.yearIndex === 1 ? "" : ' loading="lazy"';

          return (
            '<article class="exhibit-card reveal-card" data-open-id="' + item.id + '" tabindex="0" role="button" aria-label="Mở khung hình ' + escapeHtml(item.name) + '">' +
            '  <div class="plate-frame">' +
            '    <div class="plate-inner">' +
            '      <button type="button" class="fav-pin-btn' + (isFav ? " is-active" : "") + '" data-fav-id="' + item.id + '" aria-label="Yêu thích ' + escapeHtml(item.name) + '" aria-pressed="' + isFav + '">&#9829;</button>' +
            '      <img class="plate-img' + (ready ? " is-loaded" : "") + '" data-img-id="' + item.id + '" src="' + escapeHtml(src) + '" alt="' + escapeHtml(item.name + " — " + item.country) + '" width="1920" height="1280" decoding="async"' + loadingAttr + ">" +
            (ready ? "" : renderReservedFrame(item, "Chờ khung hình")) +
            '      <div class="plate-hover-veil">' +
            '        <p class="veil-quote">“' + escapeHtml(item.captionVi) + '”</p>' +
            '        <span class="veil-cta">Xem câu chuyện &rarr;</span>' +
            "      </div>" +
            "    </div>" +
            "  </div>" +
            '  <div class="plate-meta">' +
            '    <div class="plate-index-line">' +
            "      <span>NO. " + num + " · " + escapeHtml(item.country.toUpperCase()) +
            (item.isWeddingShot ? '<span class="wedding-pill">✦ Ảnh cưới</span>' : "") +
            "</span>" +
            (ready ? '<span class="plate-status-dot">● Đã lên khung</span>' : "") +
            "    </div>" +
            '    <h3 class="plate-title">' + escapeHtml(item.name) + "</h3>" +
            '    <p class="plate-excerpt">' + escapeHtml(item.captionVi) + "</p>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");

      fragments.push(
        '<section class="chapter-spread">' +
        '  <header class="chapter-opener reveal-card">' +
        '    <div class="chapter-numeral">' + roman + "</div>" +
        "    <div>" +
        '      <div class="chapter-kicker">' + escapeHtml(ch.yearLabel) + "</div>" +
        '      <h2 class="chapter-heading">' + escapeHtml(ch.title) + "</h2>" +
        "    </div>" +
        '    <div class="chapter-region">' + escapeHtml(ch.subtitle) + " · " + list.length + " điểm</div>" +
        "  </header>" +
        '  <div class="gallery-grid">' +
        cardsHtml +
        "  </div>" +
        "</section>"
      );
    });

    dom.albumContainer.innerHTML = fragments.join("");

    dom.albumContainer.querySelectorAll("img[data-img-id]").forEach(function (imgEl) {
      const id = Number(imgEl.getAttribute("data-img-id"));
      imgEl.addEventListener("load", function () {
        if (!state.localPreviews.has(id)) {
          state.loadedPhotos.add(id);
        }
        markCardPhotoReady(id);
        updateProgressUI();
      });

      imgEl.addEventListener("error", function () {
        imgEl.classList.remove("is-loaded");
        const reserved = imgEl.parentElement.querySelector(".reserved-plate");
        if (reserved) reserved.classList.remove("is-hidden");
      });
    });

    observeReveals(dom.albumContainer);
  }

  function projectLngLat(lng, lat) {
    const x = ((lng + 180) / 360) * 1000;
    const y = ((90 - lat) / 180) * 500;
    return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
  }

  function renderMapView(items) {
    const chapterColorMap = new Map(
      DATA.chapters.map(function (c) {
        return [c.yearIndex, c.color];
      })
    );

    const gridLines = [];
    for (let gx = 100; gx < 1000; gx += 100) {
      gridLines.push('<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="500" stroke="currentColor" stroke-opacity="0.06" stroke-width="1"/>');
    }
    for (let gy = 50; gy < 500; gy += 50) {
      gridLines.push('<line x1="0" y1="' + gy + '" x2="1000" y2="' + gy + '" stroke="currentColor" stroke-opacity="0.06" stroke-width="1"/>');
    }

    const continentsSvg =
      '<g fill="var(--map-land)" stroke="var(--map-land-stroke)" stroke-width="1.1">' +
      '  <path d="M55,82 L120,62 L185,55 L270,58 L308,84 L292,118 L314,142 L288,162 L262,168 L236,198 L215,212 L228,232 L245,246 L232,252 L205,230 L176,204 L152,175 L125,148 L96,122 L66,112 Z"/>' +
      '  <path d="M335,28 L398,24 L424,52 L396,86 L354,84 L334,58 Z"/>' +
      '  <path d="M250,256 L292,248 L334,274 L374,302 L366,346 L338,388 L308,432 L288,460 L274,452 L266,404 L252,346 L242,292 Z"/>' +
      '  <path d="M466,144 L478,124 L496,116 L516,84 L548,54 L582,58 L586,92 L566,112 L588,128 L576,154 L554,162 L526,158 L496,162 L468,156 Z"/>' +
      '  <path d="M462,92 L474,90 L476,112 L460,114 Z"/>' +
      '  <path d="M430,66 L452,64 L454,76 L432,78 Z"/>' +
      '  <path d="M458,176 L516,166 L568,176 L592,206 L622,226 L604,268 L584,316 L562,356 L542,374 L520,352 L506,294 L492,258 L452,242 L442,210 Z"/>' +
      '  <path d="M614,314 L628,310 L626,348 L612,346 Z"/>' +
      '  <path d="M582,82 L665,64 L775,66 L882,82 L926,102 L898,126 L868,136 L856,162 L840,188 L814,206 L792,222 L772,216 L750,248 L724,232 L702,262 L688,236 L656,216 L628,228 L596,204 L584,168 L578,122 Z"/>' +
      '  <path d="M876,136 L892,130 L896,156 L878,166 Z"/>' +
      '  <path d="M768,262 L818,266 L822,282 L768,278 Z"/>' +
      '  <path d="M832,216 L844,218 L846,244 L832,242 Z"/>' +
      '  <path d="M794,322 L856,312 L904,328 L918,372 L884,406 L826,400 L792,368 Z"/>' +
      '  <path d="M936,396 L954,392 L950,424 L930,428 Z"/>' +
      "</g>";

    const sortedAll = items.slice().sort(function (a, b) {
      return a.id - b.id;
    });

    const routePaths = [];
    for (let i = 0; i < sortedAll.length - 1; i += 1) {
      const p1 = projectLngLat(sortedAll[i].lng, sortedAll[i].lat);
      const p2 = projectLngLat(sortedAll[i + 1].lng, sortedAll[i + 1].lat);
      if (Math.abs(p2.x - p1.x) > 500) continue;
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 - Math.min(28, Math.hypot(p2.x - p1.x, p2.y - p1.y) * 0.14);
      routePaths.push("M" + p1.x + "," + p1.y + " Q" + mx.toFixed(2) + "," + my.toFixed(2) + " " + p2.x + "," + p2.y);
    }

    const pinsSvg = sortedAll
      .map(function (item) {
        const pt = projectLngLat(item.lng, item.lat);
        const color = chapterColorMap.get(item.yearIndex) || "#A87444";
        const ready = hasReadyPhoto(item.id);
        return (
          (ready
            ? '<circle class="map-pin-halo" cx="' + pt.x + '" cy="' + pt.y + '" r="10" fill="' + color + '" fill-opacity="0.28"/>'
            : "") +
          '<circle class="map-pin" cx="' +
          pt.x +
          '" cy="' +
          pt.y +
          '" r="' +
          (ready ? "6" : "4.5") +
          '" fill="' +
          color +
          '" stroke="#ffffff" stroke-width="' +
          (ready ? "2" : "1.2") +
          '" data-map-id="' +
          item.id +
          '"><title>No. ' +
          String(item.id).padStart(2, "0") +
          " · " +
          escapeHtml(item.name) +
          " (" +
          escapeHtml(item.country) +
          ")</title></circle>"
        );
      })
      .join("");

    const legendHtml = DATA.chapters
      .map(function (c) {
        return (
          '<span class="legend-item"><span class="legend-dot" style="background:' +
          c.color +
          '"></span>' +
          escapeHtml(c.yearLabel) +
          "</span>"
        );
      })
      .join("");

    dom.mapContainer.innerHTML =
      '<div class="map-editorial-panel">' +
      '  <div class="map-editorial-head">' +
      "    <div>" +
      '      <div class="chapter-kicker">BẢN ĐỒ HÀNH TRÌNH · 2016 — 2026</div>' +
      "      <h2>Tám Mươi Tọa Độ Quanh Thế Giới</h2>" +
      "    </div>" +
      '    <span class="chapter-kicker">' + items.length + " TỌA ĐỘ HIỂN THỊ</span>" +
      "  </div>" +
      '  <div class="map-canvas-wrap">' +
      '    <svg class="world-svg" viewBox="0 0 1000 500" role="img" aria-label="Bản đồ 80 địa điểm du lịch">' +
      gridLines.join("") +
      continentsSvg +
      (routePaths.length
        ? '<path fill="none" stroke="var(--accent)" stroke-width="1.15" stroke-dasharray="3 4" stroke-opacity="0.65" d="' +
          routePaths.join(" ") +
          '"/>'
        : "") +
      pinsSvg +
      "    </svg>" +
      "  </div>" +
      '  <div class="map-hover-bar" id="mapHoverCard">Di chuột hoặc chạm vào một tọa độ trên bản đồ để xem trước khung hình.</div>' +
      '  <div class="map-legend">' +
      legendHtml +
      "  </div>" +
      "</div>";

    const hoverCard = document.getElementById("mapHoverCard");
    dom.mapContainer.querySelectorAll("[data-map-id]").forEach(function (pin) {
      const id = Number(pin.getAttribute("data-map-id"));
      const item = DATA.destinations.find(function (d) {
        return d.id === id;
      });
      if (!item) return;

      pin.addEventListener("mouseenter", function () {
        if (!hoverCard) return;
        const thumbHtml = hasReadyPhoto(item.id)
          ? '<img class="map-hover-thumb" src="' + escapeHtml(getPhotoSource(item)) + '" alt="" width="66" height="44" decoding="async">'
          : "";
        hoverCard.innerHTML =
          thumbHtml +
          "<div><strong>NO. " +
          String(item.id).padStart(2, "0") +
          " · " +
          escapeHtml(item.name) +
          ", " +
          escapeHtml(item.country) +
          "</strong><br><span style='color:var(--ink-soft)'>" +
          escapeHtml(item.yearLabel) +
          " · " +
          escapeHtml(item.captionVi) +
          "</span></div>";
      });
      pin.addEventListener("click", function () {
        openDetailModal(item.id);
      });
    });
  }

  function renderChapterStrip() {
    const buttons = [
      '<button type="button" class="chapter-pill' +
        (state.yearFilter === "all" ? " is-active" : "") +
        '" data-year="all">Tất cả (80)</button>',
    ];

    DATA.chapters.forEach(function (ch) {
      const roman = ROMAN_CHAPTERS[ch.yearIndex - 1] || String(ch.yearIndex);
      const yearStart = (2015 + ch.yearIndex).toString();
      const active = String(ch.yearIndex) === state.yearFilter ? " is-active" : "";
      buttons.push(
        '<button type="button" class="chapter-pill' +
          active +
          '" data-year="' +
          ch.yearIndex +
          '">' +
          roman +
          " · " +
          yearStart +
          "</button>"
      );
    });

    dom.chapterStrip.innerHTML = buttons.join("");
  }

  function renderActiveView() {
    const items = getFilteredDestinations();
    dom.resultSummary.textContent =
      "Hiển thị " + items.length + " / " + DATA.destinations.length + " địa điểm";

    dom.viewAlbum.classList.toggle("is-active", state.view === "album");
    dom.viewMap.classList.toggle("is-active", state.view === "map");

    dom.viewAlbum.setAttribute("aria-selected", String(state.view === "album"));
    dom.viewMap.setAttribute("aria-selected", String(state.view === "map"));

    dom.albumContainer.classList.toggle("is-hidden", state.view !== "album");
    dom.mapContainer.classList.toggle("is-hidden", state.view !== "map");

    if (state.view === "album") {
      dom.stageNote.textContent = "Tập ảnh trưng bày · Chọn từng khung hình để xem câu chuyện chi tiết";
      renderAlbumView(items);
    } else {
      dom.stageNote.textContent = "Bản đồ tọa độ · Điểm phát sáng là địa điểm đã có ảnh lên khung";
      renderMapView(items);
    }
  }

  function switchView(nextView, scrollToBar) {
    state.view = nextView;
    renderActiveView();
    if (scrollToBar) {
      dom.chapterStrip.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function updateUrlHash(idOrCover) {
    if (!window.history || !window.history.replaceState) return;
    if (idOrCover === null) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
      return;
    }
    const nextHash = idOrCover === "cover" ? "#cover" : "#diem-" + String(idOrCover);
    window.history.replaceState(null, "", nextHash);
  }

  function openDetailModal(idOrCover, skipHashUpdate) {
    if (dom.detailModal.classList.contains("is-hidden")) {
      state.lastFocusedElement = document.activeElement;
    }
    state.activeModalId = idOrCover;
    if (!skipHashUpdate) {
      updateUrlHash(idOrCover);
    }
    renderDetailModalContent();
    dom.detailModal.classList.remove("is-hidden");
    if (dom.modalCloseBtn) {
      window.requestAnimationFrame(function () {
        dom.modalCloseBtn.focus({ preventScroll: true });
      });
    }
  }

  function renderDetailModalContent() {
    const target = state.activeModalId;
    if (target === null) return;

    dom.modalPhotoFrame.classList.toggle("is-portrait", target === "cover");

    if (target === "cover") {
      const coverSrc = state.coverPreviewUrl || (DATA.cover.image + "?v=" + PHOTO_CACHE_VER);
      dom.modalPhotoFrame.innerHTML =
        '<img id="modalDynamicImg" src="' +
        escapeHtml(coverSrc) +
        '" alt="Ảnh bìa" width="1280" height="1920" decoding="async" style="display:none">' +
        '<div class="cover-placeholder" id="modalCoverFallback">' +
        dom.coverPlaceholder.innerHTML +
        "</div>";
      const dynImg = document.getElementById("modalDynamicImg");
      const fallback = document.getElementById("modalCoverFallback");
      dom.modalDownloadBtn.classList.add("is-hidden");
      dynImg.onload = function () {
        dynImg.style.display = "block";
        fallback.style.display = "none";
        dom.modalDownloadBtn.href = coverSrc;
        dom.modalDownloadBtn.setAttribute("download", "cover.jpg");
        dom.modalDownloadBtn.classList.remove("is-hidden");
      };
      dom.modalBadge.textContent = "BÌA TẬP ẢNH · 2016–2026";
      dom.modalCoords.textContent = "Leica 35mm · Kodak Portra 400";
      dom.modalTitle.textContent = DATA.cover.title;
      dom.modalCountry.textContent = DATA.cover.subtitle;
      dom.modalCaption.textContent = "Trang mở đầu tổng hợp hành trình mười năm qua tám mươi miền đất.";
      dom.modalLandmark.textContent = "Khung cảnh biển núi lúc hoàng hôn vàng ấm";
      dom.modalOutfit.textContent = "Trang phục linen đồng điệu tông kem và cát";
      dom.modalLighting.textContent = "Ánh chiều giờ vàng dịu nhẹ";
      dom.modalFavBtn.classList.add("is-hidden");
      dom.modalPrevBtn.disabled = true;
      dom.modalNextBtn.disabled = true;
      return;
    }

    const item = DATA.destinations.find(function (d) {
      return d.id === target;
    });
    if (!item) return;

    const src = getPhotoSource(item);
    dom.modalPhotoFrame.innerHTML =
      '<img id="modalDynamicImg" src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(item.name + " — " + item.country) +
      '" width="1920" height="1280" decoding="async" style="display:none">' +
      renderReservedFrame(item, "Chờ khung hình");

    const dynImg = document.getElementById("modalDynamicImg");
    const reserved = dom.modalPhotoFrame.querySelector(".reserved-plate");
    dom.modalDownloadBtn.classList.add("is-hidden");
    dynImg.onload = function () {
      dynImg.style.display = "block";
      if (reserved) reserved.classList.add("is-hidden");
      dom.modalDownloadBtn.href = src;
      dom.modalDownloadBtn.setAttribute("download", item.slug + ".jpg");
      dom.modalDownloadBtn.classList.remove("is-hidden");
    };

    dom.modalBadge.innerHTML =
      "NO. " +
      String(item.id).padStart(2, "0") +
      " · " +
      escapeHtml(item.yearLabel) +
      (item.isWeddingShot ? '<span class="wedding-pill">✦ Ảnh cưới</span>' : "");
    dom.modalCoords.textContent = item.lat.toFixed(4) + "°, " + item.lng.toFixed(4) + "°";
    dom.modalTitle.textContent = item.name;
    dom.modalCountry.textContent = item.country + " — " + item.nameEn;
    dom.modalCaption.textContent = item.captionVi;
    dom.modalLandmark.textContent = item.landmarkVi;
    dom.modalOutfit.textContent = item.outfitVi;
    dom.modalLighting.textContent = item.lightingVi;
    dom.modalFavBtn.classList.remove("is-hidden");
    updateModalFavButton(item.id);
    dom.modalPrevBtn.disabled = item.id <= 1;
    dom.modalNextBtn.disabled = item.id >= DATA.destinations.length;
  }

  function closeDetailModal() {
    dom.detailModal.classList.add("is-hidden");
    state.activeModalId = null;
    updateUrlHash(null);
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus({ preventScroll: true });
      state.lastFocusedElement = null;
    }
  }

  function handleBatchFileImport(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    let matchedCount = 0;
    files.forEach(function (file) {
      const lower = file.name.toLowerCase();
      if (lower.indexOf("cover") !== -1) {
        if (state.coverPreviewUrl) URL.revokeObjectURL(state.coverPreviewUrl);
        state.coverPreviewUrl = URL.createObjectURL(file);
        matchedCount += 1;
        return;
      }

      let matchedItem = DATA.destinations.find(function (d) {
        return lower.indexOf(d.slug) !== -1;
      });

      if (!matchedItem) {
        const m = lower.match(/^0?([1-9]|[1-7][0-9]|80)\b/);
        if (m) {
          const idx = Number(m[1]);
          matchedItem = DATA.destinations.find(function (d) {
            return d.id === idx;
          });
        }
      }

      if (matchedItem) {
        if (state.localPreviews.has(matchedItem.id)) {
          URL.revokeObjectURL(state.localPreviews.get(matchedItem.id));
        }
        state.localPreviews.set(matchedItem.id, URL.createObjectURL(file));
        matchedCount += 1;
      }
    });

    renderCover();
    renderActiveView();
    updateProgressUI();

    if (matchedCount > 0) {
      showToast("Đã ghép thử " + matchedCount + " ảnh vào tập ảnh.");
    } else {
      showToast("Chưa khớp tên file (hãy đặt dạng 01-hoi-an.jpg, 01.jpg hoặc cover.jpg).");
    }
  }

  function handleSingleFileImport(file) {
    if (!file || state.activeModalId === null) return;
    const url = URL.createObjectURL(file);
    if (state.activeModalId === "cover") {
      if (state.coverPreviewUrl) URL.revokeObjectURL(state.coverPreviewUrl);
      state.coverPreviewUrl = url;
      renderCover();
    } else {
      const id = state.activeModalId;
      if (state.localPreviews.has(id)) URL.revokeObjectURL(state.localPreviews.get(id));
      state.localPreviews.set(id, url);
      renderActiveView();
    }
    updateProgressUI();
    renderDetailModalContent();
    showToast("Đã gắn ảnh xem trước.");
  }

  function buildSlideshowList() {
    if (state.slideshowMode === "wedding") {
      const weddingItems = DATA.destinations.filter(function (d) {
        return d.isWeddingShot;
      });
      if (weddingItems.length > 0) return weddingItems;
    }
    if (state.slideshowMode === "favorites") {
      const favItems = DATA.destinations.filter(function (d) {
        return state.favorites.has(d.id);
      });
      if (favItems.length > 0) return favItems;
    }
    if (state.slideshowMode === "photos" || state.slideshowMode === "favorites" || state.slideshowMode === "wedding") {
      const readyItems = DATA.destinations.filter(function (d) {
        return hasReadyPhoto(d.id);
      });
      if (readyItems.length > 0) {
        state.slideshowMode = "photos";
        return readyItems;
      }
    }
    state.slideshowMode = "all";
    return DATA.destinations.slice();
  }

  function openSlideshow() {
    state.lastFocusedElement = document.activeElement;
    const readyCount = DATA.destinations.filter(function (d) {
      return hasReadyPhoto(d.id);
    }).length;
    state.slideshowMode = readyCount > 0 ? "photos" : "all";
    state.slideshowList = buildSlideshowList();
    state.slideshowIndex = 0;
    state.slideshowPlaying = true;
    dom.slideshowOverlay.classList.remove("is-hidden");
    renderSlideshowSlide();
    startSlideshowTimer();
    if (dom.slideCloseBtn) {
      window.requestAnimationFrame(function () {
        dom.slideCloseBtn.focus({ preventScroll: true });
      });
    }
  }

  function closeSlideshow() {
    clearInterval(state.slideshowTimer);
    state.slideshowTimer = null;
    dom.slideshowOverlay.classList.add("is-hidden");
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus({ preventScroll: true });
      state.lastFocusedElement = null;
    }
  }

  function startSlideshowTimer() {
    clearInterval(state.slideshowTimer);
    dom.slideToggleBtn.textContent = state.slideshowPlaying ? "Tạm dừng" : "Tiếp tục";
    if (!state.slideshowPlaying || state.slideshowList.length <= 1) return;
    state.slideshowTimer = setInterval(function () {
      state.slideshowIndex = (state.slideshowIndex + 1) % state.slideshowList.length;
      renderSlideshowSlide();
    }, 5000);
  }

  function renderSlideshowSlide() {
    if (!state.slideshowList.length) return;
    const item = state.slideshowList[state.slideshowIndex];
    const total = state.slideshowList.length;
    const num = String(item.id).padStart(2, "0");

    if (state.slideshowMode === "wedding") {
      dom.slideModeBtn.textContent = "Chế độ: Ảnh cưới (" + total + ")";
    } else if (state.slideshowMode === "favorites") {
      dom.slideModeBtn.textContent = "Chế độ: Yêu thích (" + total + ")";
    } else if (state.slideshowMode === "photos") {
      dom.slideModeBtn.textContent = "Chế độ: Chỉ ảnh đã có (" + total + ")";
    } else {
      dom.slideModeBtn.textContent = "Chế độ: Toàn bộ 80 điểm";
    }

    dom.slideshowCounter.textContent = "NO. " + num + " · " + (state.slideshowIndex + 1) + " / " + total;
    dom.slideshowYear.textContent = item.yearLabel + " · " + item.country;
    dom.slideshowTitle.textContent = item.name;
    dom.slideshowText.textContent = item.captionVi;
    dom.slideshowProgress.style.width = (((state.slideshowIndex + 1) / total) * 100).toFixed(1) + "%";

    const src = getPhotoSource(item);
    dom.slideshowBackdrop.style.backgroundImage = "";
    dom.slideshowStage.innerHTML =
      '<img id="slideDynamicImg" src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(item.name + " — " + item.country) +
      '" decoding="async" style="display:none">' +
      renderReservedFrame(item, "Chờ khung hình");

    const img = document.getElementById("slideDynamicImg");
    const reserved = dom.slideshowStage.querySelector(".reserved-plate");
    img.onload = function () {
      img.style.display = "block";
      if (reserved) reserved.classList.add("is-hidden");
      dom.slideshowBackdrop.style.backgroundImage = 'url("' + src + '")';
    };
  }

  function openSettingsModal() {
    state.lastFocusedElement = document.activeElement;
    dom.inputCoupleTitle.value = state.settings.coupleTitle;
    dom.inputCoupleSubtitle.value = state.settings.coupleSubtitle;
    if (dom.inputCinemaBright) {
      dom.inputCinemaBright.checked = state.settings.cinemaBright !== false;
    }
    dom.settingsModal.classList.remove("is-hidden");
    if (dom.settingsCloseBtn) {
      window.requestAnimationFrame(function () {
        dom.settingsCloseBtn.focus({ preventScroll: true });
      });
    }
  }

  function closeSettingsModal() {
    dom.settingsModal.classList.add("is-hidden");
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus({ preventScroll: true });
      state.lastFocusedElement = null;
    }
  }

  function openFromUrlHash() {
    const h = (window.location.hash || "").toLowerCase();
    if (!h) return;
    if (h === "#cover") {
      openDetailModal("cover", true);
      return;
    }
    const m = h.match(/^#(?:diem|no)-0?([1-9]|[1-7][0-9]|80)$/);
    if (m) {
      const id = Number(m[1]);
      const card = dom.albumContainer.querySelector('[data-open-id="' + id + '"]');
      if (card && typeof card.scrollIntoView === "function") {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      openDetailModal(id, true);
    }
  }

  function attachSwipe(el, onLeft, onRight) {
    let startX = 0;
    let startY = 0;
    el.addEventListener(
      "touchstart",
      function (ev) {
        if (!ev.touches || !ev.touches.length) return;
        startX = ev.touches[0].clientX;
        startY = ev.touches[0].clientY;
      },
      { passive: true }
    );
    el.addEventListener(
      "touchend",
      function (ev) {
        if (!ev.changedTouches || !ev.changedTouches.length) return;
        const dx = ev.changedTouches[0].clientX - startX;
        const dy = ev.changedTouches[0].clientY - startY;
        if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) onLeft();
          else onRight();
        }
      },
      { passive: true }
    );
  }

  function bindEvents() {
    dom.brandHomeLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dom.footerTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    dom.backToTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener(
      "scroll",
      function () {
        dom.backToTopBtn.classList.toggle("is-hidden", window.scrollY <= 600);
      },
      { passive: true }
    );

    dom.btnGoAlbum.addEventListener("click", function () {
      switchView("album", true);
    });
    dom.btnHeroSlideshow.addEventListener("click", openSlideshow);
    dom.btnSlideshow.addEventListener("click", openSlideshow);
    dom.footerSlideshowBtn.addEventListener("click", openSlideshow);

    dom.viewAlbum.addEventListener("click", function () {
      switchView("album", false);
    });
    dom.viewMap.addEventListener("click", function () {
      switchView("map", false);
    });

    dom.btnThemeToggle.addEventListener("click", function () {
      state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
      saveSettings();
      applySettingsToUI();
    });

    dom.chapterStrip.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-year]");
      if (!btn) return;
      state.yearFilter = btn.getAttribute("data-year");
      renderChapterStrip();
      renderActiveView();
    });

    dom.continentStrip.addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-continent]");
      if (!btn) return;
      state.continentFilter = btn.getAttribute("data-continent");
      dom.continentStrip.querySelectorAll("[data-continent]").forEach(function (el) {
        el.classList.toggle("is-active", el === btn);
      });
      renderActiveView();
    });

    dom.weddingToggle.addEventListener("click", function () {
      state.onlyWedding = !state.onlyWedding;
      dom.weddingToggle.classList.toggle("is-active", state.onlyWedding);
      dom.weddingToggle.setAttribute("aria-pressed", String(state.onlyWedding));
      renderActiveView();
    });

    dom.favoritesToggle.addEventListener("click", function () {
      state.onlyFavorites = !state.onlyFavorites;
      dom.favoritesToggle.classList.toggle("is-active", state.onlyFavorites);
      dom.favoritesToggle.setAttribute("aria-pressed", String(state.onlyFavorites));
      renderActiveView();
    });

    dom.onlyPhotosToggle.addEventListener("click", function () {
      state.onlyWithPhotos = !state.onlyWithPhotos;
      dom.onlyPhotosToggle.classList.toggle("is-active", state.onlyWithPhotos);
      dom.onlyPhotosToggle.setAttribute("aria-pressed", String(state.onlyWithPhotos));
      renderActiveView();
    });

    dom.searchInput.addEventListener("input", function () {
      state.search = dom.searchInput.value;
      renderActiveView();
    });

    dom.coverCard.addEventListener("click", function () {
      openDetailModal("cover");
    });
    dom.coverCard.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        openDetailModal("cover");
      }
    });

    dom.btnLocalImport.addEventListener("click", function () {
      dom.batchFileInput.click();
    });
    dom.batchFileInput.addEventListener("change", function () {
      handleBatchFileImport(dom.batchFileInput.files);
      dom.batchFileInput.value = "";
    });
    dom.singleFileInput.addEventListener("change", function () {
      handleSingleFileImport(dom.singleFileInput.files && dom.singleFileInput.files[0]);
      dom.singleFileInput.value = "";
    });

    // Event delegation cho thẻ ảnh & nút tim yêu thích
    document.addEventListener("click", function (ev) {
      const favBtn = ev.target.closest("[data-fav-id]");
      if (favBtn) {
        ev.stopPropagation();
        toggleFavorite(Number(favBtn.getAttribute("data-fav-id")));
        return;
      }

      const openBtn = ev.target.closest("[data-open-id]");
      if (openBtn) {
        openDetailModal(Number(openBtn.getAttribute("data-open-id")));
      }
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      if (ev.target && ev.target.closest("[data-fav-id]")) return;
      const card = ev.target && ev.target.closest(".exhibit-card[data-open-id]");
      if (card) {
        ev.preventDefault();
        ev.stopPropagation();
        openDetailModal(Number(card.getAttribute("data-open-id")));
      }
    });

    // Lightbox controls
    dom.modalCloseBtn.addEventListener("click", closeDetailModal);
    dom.detailModal.addEventListener("click", function (ev) {
      if (ev.target === dom.detailModal) closeDetailModal();
    });
    dom.modalPrevBtn.addEventListener("click", function () {
      if (typeof state.activeModalId === "number" && state.activeModalId > 1) {
        openDetailModal(state.activeModalId - 1);
      }
    });
    dom.modalNextBtn.addEventListener("click", function () {
      if (typeof state.activeModalId === "number" && state.activeModalId < DATA.destinations.length) {
        openDetailModal(state.activeModalId + 1);
      }
    });
    dom.modalFavBtn.addEventListener("click", function () {
      if (typeof state.activeModalId === "number") {
        toggleFavorite(state.activeModalId);
      }
    });
    dom.modalShareBtn.addEventListener("click", function () {
      copyText(window.location.href, "Đã sao chép đường dẫn khung hình này!");
    });

    attachSwipe(
      dom.detailModal,
      function () {
        if (!dom.modalNextBtn.disabled) dom.modalNextBtn.click();
      },
      function () {
        if (!dom.modalPrevBtn.disabled) dom.modalPrevBtn.click();
      }
    );

    // Settings modal
    dom.btnOpenSettings.addEventListener("click", openSettingsModal);
    dom.settingsCloseBtn.addEventListener("click", closeSettingsModal);
    dom.settingsModal.addEventListener("click", function (ev) {
      if (ev.target === dom.settingsModal) closeSettingsModal();
    });
    dom.settingsForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      state.settings.coupleTitle = dom.inputCoupleTitle.value.trim() || DEFAULT_SETTINGS.coupleTitle;
      state.settings.coupleSubtitle = dom.inputCoupleSubtitle.value.trim() || DEFAULT_SETTINGS.coupleSubtitle;
      if (dom.inputCinemaBright) {
        state.settings.cinemaBright = dom.inputCinemaBright.checked;
      }
      saveSettings();
      applySettingsToUI();
      closeSettingsModal();
      showToast("Đã lưu thiết lập tập ảnh.");
    });
    dom.btnResetSettings.addEventListener("click", function () {
      const keepTheme = state.settings.theme;
      state.settings = Object.assign({}, DEFAULT_SETTINGS, { theme: keepTheme });
      saveSettings();
      applySettingsToUI();
      openSettingsModal();
      showToast("Đã khôi phục cấu hình mặc định.");
    });

    // Cinema Slideshow controls
    dom.slideCloseBtn.addEventListener("click", closeSlideshow);
    dom.slideModeBtn.addEventListener("click", function () {
      const hasFavs = state.favorites.size > 0;
      if (state.slideshowMode === "photos") {
        state.slideshowMode = "wedding";
      } else if (state.slideshowMode === "wedding") {
        state.slideshowMode = hasFavs ? "favorites" : "all";
      } else if (state.slideshowMode === "favorites") {
        state.slideshowMode = "all";
      } else {
        state.slideshowMode = "photos";
      }
      state.slideshowList = buildSlideshowList();
      state.slideshowIndex = 0;
      renderSlideshowSlide();
      startSlideshowTimer();
    });
    dom.slidePrevBtn.addEventListener("click", function () {
      if (!state.slideshowList.length) return;
      state.slideshowIndex = (state.slideshowIndex - 1 + state.slideshowList.length) % state.slideshowList.length;
      renderSlideshowSlide();
      startSlideshowTimer();
    });
    dom.slideNextBtn.addEventListener("click", function () {
      if (!state.slideshowList.length) return;
      state.slideshowIndex = (state.slideshowIndex + 1) % state.slideshowList.length;
      renderSlideshowSlide();
      startSlideshowTimer();
    });
    dom.slideToggleBtn.addEventListener("click", function () {
      state.slideshowPlaying = !state.slideshowPlaying;
      startSlideshowTimer();
    });

    attachSwipe(
      dom.slideshowOverlay,
      function () {
        dom.slideNextBtn.click();
      },
      function () {
        dom.slidePrevBtn.click();
      }
    );

    window.addEventListener("hashchange", openFromUrlHash);

    // Phím tắt điều hướng (không chặn khi người dùng đang gõ trong ô nhập liệu)
    document.addEventListener("keydown", function (ev) {
      const target = ev.target;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (!dom.slideshowOverlay.classList.contains("is-hidden")) {
        if (ev.key === "Escape") {
          closeSlideshow();
          return;
        }
        if (isTyping) return;
        if (ev.key === "ArrowLeft") dom.slidePrevBtn.click();
        if (ev.key === "ArrowRight") dom.slideNextBtn.click();
        if (ev.key === " ") {
          ev.preventDefault();
          dom.slideToggleBtn.click();
        }
        return;
      }

      if (!dom.settingsModal.classList.contains("is-hidden")) {
        if (ev.key === "Escape") closeSettingsModal();
        return;
      }

      if (!dom.detailModal.classList.contains("is-hidden")) {
        if (ev.key === "Escape") {
          closeDetailModal();
          return;
        }
        if (isTyping) return;
        if (ev.key === "ArrowLeft") dom.modalPrevBtn.click();
        if (ev.key === "ArrowRight") dom.modalNextBtn.click();
      }
    });
  }

  function init() {
    renderChapterStrip();
    applySettingsToUI();
    renderCover();
    updateProgressUI();
    bindEvents();
    renderActiveView();
    probeAllPhotos();
    openFromUrlHash();
  }

  init();
})();
