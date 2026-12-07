(function () {
  "use strict";

  const DATA = window.ALBUM_DATA;
  if (!DATA || !Array.isArray(DATA.destinations)) {
    return;
  }

  const STORAGE_SETTINGS_KEY = "album_10_80_settings_v2";
  const STORAGE_DONE_KEY = "album_10_80_done_v1";
  const ROMAN_CHAPTERS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  const DEFAULT_SETTINGS = {
    coupleTitle: DATA.meta.defaultCoupleTitle,
    coupleSubtitle: DATA.meta.defaultSubtitle,
    appearanceVi: "",
    appearanceEn: "",
    lang: "vi",
    ratio: "4:5",
    theme: "light",
  };

  const state = {
    view: "album", // "album" | "map" | "prompts"
    yearFilter: "all",
    continentFilter: "all",
    onlyWithPhotos: false,
    search: "",
    settings: loadSettings(),
    donePrompts: loadDoneSet(),
    loadedPhotos: new Set(),
    failedPhotos: new Set(),
    localPreviews: new Map(), // id -> ObjectURL
    coverPreviewUrl: null,
    activeModalId: null, // number (1..80) | "cover" | null
    modalLang: "vi",
    slideshowOnlyPhotos: false,
    slideshowList: [],
    slideshowIndex: 0,
    slideshowPlaying: true,
    slideshowTimer: null,
  };

  const dom = {
    brandHomeLink: document.getElementById("brandHomeLink"),
    coupleTitle: document.getElementById("coupleTitle"),
    coupleSubtitle: document.getElementById("coupleSubtitle"),
    progressText: document.getElementById("progressText"),
    promptDoneText: document.getElementById("promptDoneText"),
    progressBar: document.getElementById("progressBar"),
    btnGoAlbum: document.getElementById("btnGoAlbum"),
    btnHeroSlideshow: document.getElementById("btnHeroSlideshow"),
    btnSlideshow: document.getElementById("btnSlideshow"),
    btnThemeToggle: document.getElementById("btnThemeToggle"),
    btnLocalImport: document.getElementById("btnLocalImport"),
    btnOpenSettings: document.getElementById("btnOpenSettings"),
    btnExportPrompts: document.getElementById("btnExportPrompts"),
    batchFileInput: document.getElementById("batchFileInput"),
    singleFileInput: document.getElementById("singleFileInput"),
    coverCard: document.getElementById("coverCard"),
    coverImg: document.getElementById("coverImg"),
    coverPlaceholder: document.getElementById("coverPlaceholder"),
    viewAlbum: document.getElementById("viewAlbum"),
    viewMap: document.getElementById("viewMap"),
    viewPrompts: document.getElementById("viewPrompts"),
    chapterStrip: document.getElementById("chapterStrip"),
    continentStrip: document.getElementById("continentStrip"),
    onlyPhotosToggle: document.getElementById("onlyPhotosToggle"),
    searchInput: document.getElementById("searchInput"),
    promptToolsInline: document.getElementById("promptToolsInline"),
    langViBtn: document.getElementById("langViBtn"),
    langEnBtn: document.getElementById("langEnBtn"),
    ratioSelect: document.getElementById("ratioSelect"),
    resultSummary: document.getElementById("resultSummary"),
    stageNote: document.getElementById("stageNote"),
    albumContainer: document.getElementById("albumContainer"),
    mapContainer: document.getElementById("mapContainer"),
    promptStudioContainer: document.getElementById("promptStudioContainer"),
    footerToPrompts: document.getElementById("footerToPrompts"),
    detailModal: document.getElementById("detailModal"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalPhotoFrame: document.getElementById("modalPhotoFrame"),
    modalTryPhotoBtn: document.getElementById("modalTryPhotoBtn"),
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
    modalFilePath: document.getElementById("modalFilePath"),
    modalPromptDrawer: document.getElementById("modalPromptDrawer"),
    modalTabVi: document.getElementById("modalTabVi"),
    modalTabEn: document.getElementById("modalTabEn"),
    modalCopyPromptBtn: document.getElementById("modalCopyPromptBtn"),
    modalPromptText: document.getElementById("modalPromptText"),
    modalDoneCheck: document.getElementById("modalDoneCheck"),
    settingsModal: document.getElementById("settingsModal"),
    settingsCloseBtn: document.getElementById("settingsCloseBtn"),
    settingsForm: document.getElementById("settingsForm"),
    inputCoupleTitle: document.getElementById("inputCoupleTitle"),
    inputCoupleSubtitle: document.getElementById("inputCoupleSubtitle"),
    inputAppearanceVi: document.getElementById("inputAppearanceVi"),
    inputAppearanceEn: document.getElementById("inputAppearanceEn"),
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
      const raw =
        localStorage.getItem(STORAGE_SETTINGS_KEY) ||
        localStorage.getItem("album_10_80_settings_v1");
      if (!raw) return Object.assign({}, DEFAULT_SETTINGS);
      return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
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

  function loadDoneSet() {
    try {
      const raw = localStorage.getItem(STORAGE_DONE_KEY);
      if (!raw) return new Set();
      return new Set(JSON.parse(raw));
    } catch (_) {
      return new Set();
    }
  }

  function saveDoneSet() {
    try {
      localStorage.setItem(STORAGE_DONE_KEY, JSON.stringify(Array.from(state.donePrompts)));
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

  function hasReadyPhoto(id) {
    return state.loadedPhotos.has(id) || state.localPreviews.has(id);
  }

  function getPhotoSource(item) {
    if (state.localPreviews.has(item.id)) {
      return state.localPreviews.get(item.id);
    }
    return item.photoPath;
  }

  function formatPrompt(itemOrCover, lang) {
    const ratio = state.settings.ratio || "4:5";
    const isVi = lang === "vi";
    let text = isVi ? itemOrCover.promptVi : itemOrCover.promptEn;

    if (isVi) {
      const appVi = state.settings.appearanceVi.trim();
      if (appVi) {
        text = text.replace(
          "giữ nguyên gương mặt và đặc điểm nhận diện từ ảnh tham chiếu",
          "giữ nguyên gương mặt và đặc điểm nhận diện từ ảnh tham chiếu (" + appVi + ")"
        );
        text = text.replace(
          "giữ nguyên gương mặt từ ảnh tham chiếu",
          "giữ nguyên gương mặt từ ảnh tham chiếu (" + appVi + ")"
        );
      }
      text = text.replace(/Tỷ lệ khung hình 4:5\.|Tỷ lệ 4:5\./g, "Tỷ lệ khung hình " + ratio + ".");
    } else {
      const appEn = state.settings.appearanceEn.trim();
      if (appEn) {
        text = text.replace(
          "preserving exact facial identities and likeness from the reference photos",
          "preserving exact facial identities and likeness from the reference photos (" + appEn + ")"
        );
        text = text.replace(
          "preserving exact facial identities from reference photo",
          "preserving exact facial identities from reference photo (" + appEn + ")"
        );
      }
      text = text.replace(/--ar 4:5/g, "--ar " + ratio);
    }

    return text;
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
      showToast("Không thể sao chép tự động, vui lòng bôi đen và Ctrl+C.");
    }
    document.body.removeChild(ta);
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
    const totalDone = state.donePrompts.size;

    dom.progressText.textContent = totalLoaded + " / 80 khung hình";
    dom.promptDoneText.textContent = totalDone + " / 80 đã đánh dấu";
    dom.progressBar.style.width = ((totalLoaded / DATA.destinations.length) * 100).toFixed(1) + "%";
  }

  function applySettingsToUI() {
    dom.coupleTitle.textContent = state.settings.coupleTitle || DEFAULT_SETTINGS.coupleTitle;
    dom.coupleSubtitle.textContent = state.settings.coupleSubtitle || DEFAULT_SETTINGS.coupleSubtitle;
    dom.langViBtn.classList.toggle("is-active", state.settings.lang === "vi");
    dom.langEnBtn.classList.toggle("is-active", state.settings.lang === "en");
    dom.ratioSelect.value = state.settings.ratio || "4:5";

    const theme = state.settings.theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    dom.btnThemeToggle.textContent = theme === "dark" ? "Giao diện sáng" : "Giao diện tối";
  }

  function renderCover() {
    const src = state.coverPreviewUrl || DATA.cover.image;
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

  function probeInitialPhotos() {
    DATA.destinations.forEach(function (item) {
      if (state.localPreviews.has(item.id) || state.loadedPhotos.has(item.id)) return;
      const probe = new Image();
      probe.onload = function () {
        state.loadedPhotos.add(item.id);
        state.failedPhotos.delete(item.id);
        updateProgressUI();
        if (state.view === "map") {
          renderMapView(getFilteredDestinations());
        }
      };
      probe.onerror = function () {
        state.failedPhotos.add(item.id);
      };
      probe.src = item.photoPath;
    });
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

  function renderAlbumView(items) {
    if (!items.length) {
      dom.albumContainer.innerHTML =
        '<div class="empty-state">Chưa có khung hình nào khớp bộ lọc hiện tại. Hãy tắt "Chỉ ảnh đã có" hoặc đổi từ khóa tìm kiếm.</div>';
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
          const loadingAttr = item.yearIndex === 1 ? "" : ' loading="lazy"';

          return (
            '<article class="exhibit-card reveal-card" data-open-id="' + item.id + '" tabindex="0">' +
            '  <div class="plate-frame">' +
            '    <div class="plate-inner">' +
            '      <img class="plate-img' + (ready ? " is-loaded" : "") + '" data-img-id="' + item.id + '" src="' + escapeHtml(src) + '" alt="' + escapeHtml(item.name) + '"' + loadingAttr + ">" +
            (ready ? "" : renderReservedFrame(item, "Chờ khung hình")) +
            '      <div class="plate-hover-veil">' +
            '        <p class="veil-quote">“' + escapeHtml(item.captionVi) + '”</p>' +
            '        <span class="veil-cta">Xem câu chuyện &rarr;</span>' +
            "      </div>" +
            "    </div>" +
            "  </div>" +
            '  <div class="plate-meta">' +
            '    <div class="plate-index-line">' +
            "      <span>NO. " + num + " · " + escapeHtml(item.country.toUpperCase()) + "</span>" +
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
      const reserved = imgEl.parentElement.querySelector(".reserved-plate");
      const metaLine = imgEl.closest(".exhibit-card").querySelector(".plate-index-line");

      imgEl.addEventListener("load", function () {
        imgEl.classList.add("is-loaded");
        if (reserved) reserved.classList.add("is-hidden");
        if (!state.localPreviews.has(id)) {
          state.loadedPhotos.add(id);
        }
        if (metaLine && !metaLine.querySelector(".plate-status-dot")) {
          const dot = document.createElement("span");
          dot.className = "plate-status-dot";
          dot.textContent = "● Đã lên khung";
          metaLine.appendChild(dot);
        }
        updateProgressUI();
      });

      imgEl.addEventListener("error", function () {
        imgEl.classList.remove("is-loaded");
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

    // Bản đồ thế giới cách điệu chi tiết theo hệ Equirectangular (1000x500)
    const continentsSvg =
      '<g fill="var(--map-land)" stroke="var(--map-land-stroke)" stroke-width="1.1">' +
      // Bắc Mỹ & Trung Mỹ
      '  <path d="M55,82 L120,62 L185,55 L270,58 L308,84 L292,118 L314,142 L288,162 L262,168 L236,198 L215,212 L228,232 L245,246 L232,252 L205,230 L176,204 L152,175 L125,148 L96,122 L66,112 Z"/>' +
      // Greenland
      '  <path d="M335,28 L398,24 L424,52 L396,86 L354,84 L334,58 Z"/>' +
      // Nam Mỹ
      '  <path d="M250,256 L292,248 L334,274 L374,302 L366,346 L338,388 L308,432 L288,460 L274,452 L266,404 L252,346 L242,292 Z"/>' +
      // Châu Âu lục địa + Scandinavia
      '  <path d="M466,144 L478,124 L496,116 L516,84 L548,54 L582,58 L586,92 L566,112 L588,128 L576,154 L554,162 L526,158 L496,162 L468,156 Z"/>' +
      // Anh & Ireland + Iceland
      '  <path d="M462,92 L474,90 L476,112 L460,114 Z"/>' +
      '  <path d="M430,66 L452,64 L454,76 L432,78 Z"/>' +
      // Châu Phi + Madagascar
      '  <path d="M458,176 L516,166 L568,176 L592,206 L622,226 L604,268 L584,316 L562,356 L542,374 L520,352 L506,294 L492,258 L452,242 L442,210 Z"/>' +
      '  <path d="M614,314 L628,310 L626,348 L612,346 Z"/>' +
      // Châu Á & Trung Đông & Đông Nam Á
      '  <path d="M582,82 L665,64 L775,66 L882,82 L926,102 L898,126 L868,136 L856,162 L840,188 L814,206 L792,222 L772,216 L750,248 L724,232 L702,262 L688,236 L656,216 L628,228 L596,204 L584,168 L578,122 Z"/>' +
      // Nhật Bản
      '  <path d="M876,136 L892,130 L896,156 L878,166 Z"/>' +
      // Quần đảo Đông Nam Á (Indonesia / Philippines)
      '  <path d="M768,262 L818,266 L822,282 L768,278 Z"/>' +
      '  <path d="M832,216 L844,218 L846,244 L832,242 Z"/>' +
      // Úc & New Zealand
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
      if (Math.abs(p2.x - p1.x) > 500) continue; // Tránh gạch ngang qua mép bản đồ Thái Bình Dương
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
          ? '<img class="map-hover-thumb" src="' + escapeHtml(getPhotoSource(item)) + '" alt="">'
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

  function renderPromptStudio(items) {
    const lang = state.settings.lang;
    const appText =
      lang === "vi" ? state.settings.appearanceVi.trim() : state.settings.appearanceEn.trim();

    const banner =
      '<div class="studio-head-card">' +
      "  <div>" +
      '    <div class="chapter-kicker">PHÒNG PROMPT SONG NGỮ</div>' +
      "    <h2>Kho 80 Prompt Ảnh Đồng Bộ (" + items.length + " mục)</h2>" +
      "    <p>" +
      (appText
        ? "Đang tự động chèn mô tả ngoại hình cố định: <code>" + escapeHtml(appText) + "</code>"
        : "Mở \"Tùy chỉnh\" ở góc trên để thêm mô tả ngoại hình cố định nếu cần chèn vào cả 80 prompt.") +
      "    </p>" +
      "  </div>" +
      '  <div class="studio-actions">' +
      '    <button type="button" class="btn-editorial btn-editorial-ghost btn-compact" id="studioExportMdBtn">Tải Markdown (.md)</button>' +
      '    <button type="button" class="btn-editorial btn-editorial-solid btn-compact" id="studioExportTxtBtn">Tải Văn Bản (.txt)</button>' +
      "  </div>" +
      "</div>";

    if (!items.length) {
      dom.promptStudioContainer.innerHTML =
        banner + '<div class="empty-state">Không có prompt nào khớp bộ lọc hiện tại.</div>';
      bindStudioExportButtons();
      return;
    }

    const cards = items
      .map(function (item) {
        const num = String(item.id).padStart(2, "0");
        const isDone = state.donePrompts.has(item.id);
        const promptText = formatPrompt(item, lang);
        return (
          '<article class="prompt-card' + (isDone ? " is-done" : "") + '">' +
          '  <div class="prompt-card-top">' +
          "    <div>" +
          '      <div class="chapter-kicker">NO. ' + num + " · " + escapeHtml(item.yearLabel) + "</div>" +
          '      <h3 class="prompt-card-title">' + escapeHtml(item.name) + ", " + escapeHtml(item.country) + "</h3>" +
          '      <div class="prompt-card-file">File ảnh: <code>' + escapeHtml(item.photoPath) + "</code></div>" +
          "    </div>" +
          '    <label class="drawer-check">' +
          '      <input type="checkbox" data-toggle-done="' + item.id + '"' + (isDone ? " checked" : "") + ">" +
          "      <span>Xong</span>" +
          "    </label>" +
          "  </div>" +
          '  <pre class="prompt-pre">' + escapeHtml(promptText) + "</pre>" +
          '  <div class="prompt-card-actions">' +
          '    <button type="button" class="btn-editorial btn-editorial-solid btn-compact" data-copy-vi="' + item.id + '">Copy VI</button>' +
          '    <button type="button" class="btn-editorial btn-editorial-ghost btn-compact" data-copy-en="' + item.id + '">Copy EN</button>' +
          '    <button type="button" class="btn-editorial btn-editorial-ghost btn-compact" data-open-id="' + item.id + '">Mở khung</button>' +
          "  </div>" +
          "</article>"
        );
      })
      .join("");

    dom.promptStudioContainer.innerHTML = banner + '<div class="prompt-grid">' + cards + "</div>";
    bindStudioExportButtons();
  }

  function bindStudioExportButtons() {
    const btnTxt = document.getElementById("studioExportTxtBtn");
    const btnMd = document.getElementById("studioExportMdBtn");
    if (btnTxt) {
      btnTxt.addEventListener("click", function () {
        downloadAllPrompts("txt");
      });
    }
    if (btnMd) {
      btnMd.addEventListener("click", function () {
        downloadAllPrompts("md");
      });
    }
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
    dom.viewPrompts.classList.toggle("is-active", state.view === "prompts");

    dom.viewAlbum.setAttribute("aria-selected", String(state.view === "album"));
    dom.viewMap.setAttribute("aria-selected", String(state.view === "map"));
    dom.viewPrompts.setAttribute("aria-selected", String(state.view === "prompts"));

    dom.albumContainer.classList.toggle("is-hidden", state.view !== "album");
    dom.mapContainer.classList.toggle("is-hidden", state.view !== "map");
    dom.promptStudioContainer.classList.toggle("is-hidden", state.view !== "prompts");

    dom.promptToolsInline.classList.toggle("is-hidden", state.view !== "prompts");

    if (state.view === "album") {
      dom.stageNote.textContent = "Tập ảnh trưng bày · Chọn từng khung hình để xem câu chuyện chi tiết";
      renderAlbumView(items);
    } else if (state.view === "map") {
      dom.stageNote.textContent = "Bản đồ tọa độ · Điểm phát sáng là địa điểm đã có ảnh lên khung";
      renderMapView(items);
    } else {
      dom.stageNote.textContent = "Kho 80 prompt · Hỗ trợ chèn ngoại hình cố định và xuất tệp hàng loạt";
      renderPromptStudio(items);
    }
  }

  function switchView(nextView, scrollToBar) {
    state.view = nextView;
    renderActiveView();
    if (scrollToBar) {
      dom.chapterStrip.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openDetailModal(idOrCover) {
    state.activeModalId = idOrCover;
    state.modalLang = state.settings.lang;
    dom.modalPromptDrawer.open = false;
    renderDetailModalContent();
    dom.detailModal.classList.remove("is-hidden");
  }

  function renderDetailModalContent() {
    const target = state.activeModalId;
    if (target === null) return;

    dom.modalTabVi.classList.toggle("is-active", state.modalLang === "vi");
    dom.modalTabEn.classList.toggle("is-active", state.modalLang === "en");

    if (target === "cover") {
      const coverSrc = state.coverPreviewUrl || DATA.cover.image;
      dom.modalPhotoFrame.innerHTML =
        '<img id="modalDynamicImg" src="' +
        escapeHtml(coverSrc) +
        '" alt="Ảnh bìa" style="display:none">' +
        '<div class="cover-placeholder" id="modalCoverFallback">' +
        dom.coverPlaceholder.innerHTML +
        "</div>";
      const dynImg = document.getElementById("modalDynamicImg");
      const fallback = document.getElementById("modalCoverFallback");
      dynImg.onload = function () {
        dynImg.style.display = "block";
        fallback.style.display = "none";
      };
      dom.modalBadge.textContent = "BÌA TẬP ẢNH · 2016–2026";
      dom.modalCoords.textContent = "Leica 35mm · Kodak Portra 400";
      dom.modalTitle.textContent = DATA.cover.title;
      dom.modalCountry.textContent = DATA.cover.subtitle;
      dom.modalCaption.textContent = "Trang mở đầu tổng hợp hành trình mười năm qua tám mươi miền đất.";
      dom.modalLandmark.textContent = "Khung cảnh biển núi lúc hoàng hôn vàng ấm";
      dom.modalOutfit.textContent = "Trang phục linen đồng điệu tông kem và cát";
      dom.modalLighting.textContent = "Ánh chiều giờ vàng dịu nhẹ";
      dom.modalFilePath.textContent = DATA.cover.image;
      dom.modalPromptText.textContent = formatPrompt(DATA.cover, state.modalLang);
      dom.modalDoneCheck.checked = false;
      dom.modalDoneCheck.disabled = true;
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
      escapeHtml(item.name) +
      '" style="display:none">' +
      renderReservedFrame(item, "Chờ khung hình");

    const dynImg = document.getElementById("modalDynamicImg");
    const reserved = dom.modalPhotoFrame.querySelector(".reserved-plate");
    dynImg.onload = function () {
      dynImg.style.display = "block";
      if (reserved) reserved.classList.add("is-hidden");
    };

    dom.modalBadge.textContent = "NO. " + String(item.id).padStart(2, "0") + " · " + item.yearLabel;
    dom.modalCoords.textContent = item.lat.toFixed(4) + "°, " + item.lng.toFixed(4) + "°";
    dom.modalTitle.textContent = item.name;
    dom.modalCountry.textContent = item.country + " — " + item.nameEn;
    dom.modalCaption.textContent = item.captionVi;
    dom.modalLandmark.textContent = item.landmarkVi;
    dom.modalOutfit.textContent = item.outfitVi;
    dom.modalLighting.textContent = item.lightingVi;
    dom.modalFilePath.textContent = item.photoPath;
    dom.modalPromptText.textContent = formatPrompt(item, state.modalLang);
    dom.modalDoneCheck.disabled = false;
    dom.modalDoneCheck.checked = state.donePrompts.has(item.id);
    dom.modalPrevBtn.disabled = item.id <= 1;
    dom.modalNextBtn.disabled = item.id >= DATA.destinations.length;
  }

  function closeDetailModal() {
    dom.detailModal.classList.add("is-hidden");
    state.activeModalId = null;
  }

  function downloadAllPrompts(ext) {
    const isMd = ext === "md";
    const ratio = state.settings.ratio || "4:5";
    const lines = [];

    if (isMd) {
      lines.push("# " + (state.settings.coupleTitle || DEFAULT_SETTINGS.coupleTitle));
      lines.push("");
      lines.push("> " + (state.settings.coupleSubtitle || DEFAULT_SETTINGS.coupleSubtitle));
      lines.push("> Tỷ lệ ảnh: `" + ratio + "` · Phong cách: Leica 35mm / Kodak Portra 400");
      lines.push("");
      lines.push("## Ảnh Bìa (`photos/cover.jpg`)");
      lines.push("");
      lines.push("**VI:** " + formatPrompt(DATA.cover, "vi"));
      lines.push("");
      lines.push("**EN:** " + formatPrompt(DATA.cover, "en"));
      lines.push("");
    } else {
      lines.push((state.settings.coupleTitle || DEFAULT_SETTINGS.coupleTitle).toUpperCase());
      lines.push("10 YEARS · 80 PLACES (2016–2026) | RATIO: " + ratio);
      lines.push("=".repeat(72));
      lines.push("[COVER - photos/cover.jpg]");
      lines.push("VI: " + formatPrompt(DATA.cover, "vi"));
      lines.push("EN: " + formatPrompt(DATA.cover, "en"));
      lines.push("");
    }

    DATA.destinations.forEach(function (item) {
      const num = String(item.id).padStart(2, "0");
      if (isMd) {
        lines.push("---");
        lines.push("## #" + num + ". " + item.name + ", " + item.country + " (`" + item.photoPath + "`)");
        lines.push("- **Giai đoạn:** " + item.yearLabel + " — " + item.chapterTitle);
        lines.push("");
        lines.push("**Prompt Tiếng Việt:**");
        lines.push("```text");
        lines.push(formatPrompt(item, "vi"));
        lines.push("```");
        lines.push("");
        lines.push("**Prompt English:**");
        lines.push("```text");
        lines.push(formatPrompt(item, "en"));
        lines.push("```");
        lines.push("");
      } else {
        lines.push("-".repeat(72));
        lines.push("#" + num + " | " + item.yearLabel + " | " + item.name + ", " + item.country + " | File: " + item.photoPath);
        lines.push("VI: " + formatPrompt(item, "vi"));
        lines.push("EN: " + formatPrompt(item, "en"));
        lines.push("");
      }
    });

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "80-prompts-10-nam-2016-2026." + ext;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast("Đã tải xuống bộ 80 prompt (." + ext + ").");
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
    const readyItems = DATA.destinations.filter(function (d) {
      return hasReadyPhoto(d.id);
    });
    if (state.slideshowOnlyPhotos && readyItems.length > 0) {
      return readyItems;
    }
    return DATA.destinations.slice();
  }

  function openSlideshow() {
    const readyCount = DATA.destinations.filter(function (d) {
      return hasReadyPhoto(d.id);
    }).length;
    state.slideshowOnlyPhotos = readyCount > 0;
    state.slideshowList = buildSlideshowList();
    state.slideshowIndex = 0;
    state.slideshowPlaying = true;
    dom.slideshowOverlay.classList.remove("is-hidden");
    renderSlideshowSlide();
    startSlideshowTimer();
  }

  function closeSlideshow() {
    clearInterval(state.slideshowTimer);
    state.slideshowTimer = null;
    dom.slideshowOverlay.classList.add("is-hidden");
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

    dom.slideModeBtn.textContent = state.slideshowOnlyPhotos
      ? "Chế độ: Chỉ ảnh đã có (" + total + ")"
      : "Chế độ: Toàn bộ 80 điểm";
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
      escapeHtml(item.name) +
      '" style="display:none">' +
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
    dom.inputCoupleTitle.value = state.settings.coupleTitle;
    dom.inputCoupleSubtitle.value = state.settings.coupleSubtitle;
    dom.inputAppearanceVi.value = state.settings.appearanceVi;
    dom.inputAppearanceEn.value = state.settings.appearanceEn;
    dom.settingsModal.classList.remove("is-hidden");
  }

  function closeSettingsModal() {
    dom.settingsModal.classList.add("is-hidden");
  }

  function bindEvents() {
    dom.brandHomeLink.addEventListener("click", function (ev) {
      ev.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    dom.btnGoAlbum.addEventListener("click", function () {
      switchView("album", true);
    });
    dom.btnHeroSlideshow.addEventListener("click", openSlideshow);
    dom.btnSlideshow.addEventListener("click", openSlideshow);
    dom.footerToPrompts.addEventListener("click", function () {
      switchView("prompts", true);
    });

    dom.viewAlbum.addEventListener("click", function () {
      switchView("album", false);
    });
    dom.viewMap.addEventListener("click", function () {
      switchView("map", false);
    });
    dom.viewPrompts.addEventListener("click", function () {
      switchView("prompts", false);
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

    dom.langViBtn.addEventListener("click", function () {
      state.settings.lang = "vi";
      saveSettings();
      applySettingsToUI();
      renderActiveView();
    });
    dom.langEnBtn.addEventListener("click", function () {
      state.settings.lang = "en";
      saveSettings();
      applySettingsToUI();
      renderActiveView();
    });
    dom.ratioSelect.addEventListener("change", function () {
      state.settings.ratio = dom.ratioSelect.value;
      saveSettings();
      renderActiveView();
      if (state.activeModalId !== null) renderDetailModalContent();
      showToast("Đã chuyển tỷ lệ prompt sang " + state.settings.ratio);
    });

    dom.btnExportPrompts.addEventListener("click", function () {
      downloadAllPrompts("txt");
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

    dom.modalTryPhotoBtn.addEventListener("click", function () {
      dom.singleFileInput.click();
    });
    dom.singleFileInput.addEventListener("change", function () {
      handleSingleFileImport(dom.singleFileInput.files && dom.singleFileInput.files[0]);
      dom.singleFileInput.value = "";
    });

    // Event delegation cho thẻ ảnh & prompt studio
    document.addEventListener("click", function (ev) {
      const openBtn = ev.target.closest("[data-open-id]");
      if (openBtn) {
        openDetailModal(Number(openBtn.getAttribute("data-open-id")));
        return;
      }

      const copyViBtn = ev.target.closest("[data-copy-vi]");
      if (copyViBtn) {
        const id = Number(copyViBtn.getAttribute("data-copy-vi"));
        const item = DATA.destinations.find(function (d) {
          return d.id === id;
        });
        if (item) copyText(formatPrompt(item, "vi"), "Đã copy Prompt Tiếng Việt #" + String(id).padStart(2, "0"));
        return;
      }

      const copyEnBtn = ev.target.closest("[data-copy-en]");
      if (copyEnBtn) {
        const id = Number(copyEnBtn.getAttribute("data-copy-en"));
        const item = DATA.destinations.find(function (d) {
          return d.id === id;
        });
        if (item) copyText(formatPrompt(item, "en"), "Đã copy Prompt English #" + String(id).padStart(2, "0"));
      }
    });

    document.addEventListener("keydown", function (ev) {
      if ((ev.key === "Enter" || ev.key === " ") && ev.target.classList && ev.target.classList.contains("exhibit-card")) {
        ev.preventDefault();
        openDetailModal(Number(ev.target.getAttribute("data-open-id")));
      }
    });

    document.addEventListener("change", function (ev) {
      const chk = ev.target.closest("[data-toggle-done]");
      if (!chk) return;
      const id = Number(chk.getAttribute("data-toggle-done"));
      if (chk.checked) {
        state.donePrompts.add(id);
      } else {
        state.donePrompts.delete(id);
      }
      saveDoneSet();
      updateProgressUI();
      renderActiveView();
    });

    // Lightbox controls
    dom.modalCloseBtn.addEventListener("click", closeDetailModal);
    dom.detailModal.addEventListener("click", function (ev) {
      if (ev.target === dom.detailModal) closeDetailModal();
    });
    dom.modalTabVi.addEventListener("click", function () {
      state.modalLang = "vi";
      renderDetailModalContent();
    });
    dom.modalTabEn.addEventListener("click", function () {
      state.modalLang = "en";
      renderDetailModalContent();
    });
    dom.modalCopyPromptBtn.addEventListener("click", function () {
      const target =
        state.activeModalId === "cover"
          ? DATA.cover
          : DATA.destinations.find(function (d) {
              return d.id === state.activeModalId;
            });
      if (target) {
        copyText(formatPrompt(target, state.modalLang), "Đã sao chép Prompt!");
      }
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
    dom.modalDoneCheck.addEventListener("change", function () {
      if (typeof state.activeModalId !== "number") return;
      if (dom.modalDoneCheck.checked) {
        state.donePrompts.add(state.activeModalId);
      } else {
        state.donePrompts.delete(state.activeModalId);
      }
      saveDoneSet();
      updateProgressUI();
      renderActiveView();
    });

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
      state.settings.appearanceVi = dom.inputAppearanceVi.value.trim();
      state.settings.appearanceEn = dom.inputAppearanceEn.value.trim();
      saveSettings();
      applySettingsToUI();
      renderActiveView();
      closeSettingsModal();
      showToast("Đã lưu thiết lập tập ảnh.");
    });
    dom.btnResetSettings.addEventListener("click", function () {
      const keepTheme = state.settings.theme;
      state.settings = Object.assign({}, DEFAULT_SETTINGS, { theme: keepTheme });
      saveSettings();
      applySettingsToUI();
      openSettingsModal();
      renderActiveView();
      showToast("Đã khôi phục cấu hình mặc định.");
    });

    // Cinema Slideshow controls
    dom.slideCloseBtn.addEventListener("click", closeSlideshow);
    dom.slideModeBtn.addEventListener("click", function () {
      state.slideshowOnlyPhotos = !state.slideshowOnlyPhotos;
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

    // Phím tắt điều hướng
    document.addEventListener("keydown", function (ev) {
      if (!dom.slideshowOverlay.classList.contains("is-hidden")) {
        if (ev.key === "Escape") closeSlideshow();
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
        if (ev.key === "Escape") closeDetailModal();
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
    probeInitialPhotos();
  }

  init();
})();
