(function () {
  "use strict";

  const DATA = window.ALBUM_DATA;
  if (!DATA || !Array.isArray(DATA.destinations)) {
    return;
  }

  const STORAGE_SETTINGS_KEY = "album_10_80_settings_v1";
  const STORAGE_DONE_KEY = "album_10_80_done_v1";

  const DEFAULT_SETTINGS = {
    coupleTitle: DATA.meta.defaultCoupleTitle,
    coupleSubtitle: DATA.meta.defaultSubtitle,
    appearanceVi: "",
    appearanceEn: "",
    lang: "vi",
    ratio: "4:5",
  };

  const state = {
    view: "album", // "album" | "prompts" | "map"
    yearFilter: "all",
    continentFilter: "all",
    search: "",
    settings: loadSettings(),
    donePrompts: loadDoneSet(),
    loadedPhotos: new Set(),
    localPreviews: new Map(), // id -> ObjectURL
    coverPreviewUrl: null,
    activeModalId: null, // number (1..80) | "cover" | null
    modalLang: "vi",
    slideshowIndex: 0,
    slideshowPlaying: true,
    slideshowTimer: null,
  };

  const dom = {
    coupleTitle: document.getElementById("coupleTitle"),
    coupleSubtitle: document.getElementById("coupleSubtitle"),
    progressText: document.getElementById("progressText"),
    promptDoneText: document.getElementById("promptDoneText"),
    progressBar: document.getElementById("progressBar"),
    btnGoAlbum: document.getElementById("btnGoAlbum"),
    btnGoPrompts: document.getElementById("btnGoPrompts"),
    btnGoMap: document.getElementById("btnGoMap"),
    btnSlideshow: document.getElementById("btnSlideshow"),
    btnLocalImport: document.getElementById("btnLocalImport"),
    btnExportPrompts: document.getElementById("btnExportPrompts"),
    btnOpenSettings: document.getElementById("btnOpenSettings"),
    batchFileInput: document.getElementById("batchFileInput"),
    singleFileInput: document.getElementById("singleFileInput"),
    coverCard: document.getElementById("coverCard"),
    coverMedia: document.getElementById("coverMedia"),
    coverImg: document.getElementById("coverImg"),
    coverPlaceholder: document.getElementById("coverPlaceholder"),
    btnCopyCoverPrompt: document.getElementById("btnCopyCoverPrompt"),
    btnViewCoverPrompt: document.getElementById("btnViewCoverPrompt"),
    viewAlbum: document.getElementById("viewAlbum"),
    viewPrompts: document.getElementById("viewPrompts"),
    viewMap: document.getElementById("viewMap"),
    yearFilter: document.getElementById("yearFilter"),
    continentFilter: document.getElementById("continentFilter"),
    searchInput: document.getElementById("searchInput"),
    langViBtn: document.getElementById("langViBtn"),
    langEnBtn: document.getElementById("langEnBtn"),
    ratioSelect: document.getElementById("ratioSelect"),
    resultSummary: document.getElementById("resultSummary"),
    albumContainer: document.getElementById("albumContainer"),
    promptStudioContainer: document.getElementById("promptStudioContainer"),
    mapContainer: document.getElementById("mapContainer"),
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
    modalTabVi: document.getElementById("modalTabVi"),
    modalTabEn: document.getElementById("modalTabEn"),
    modalCopyPromptBtn: document.getElementById("modalCopyPromptBtn"),
    modalPromptText: document.getElementById("modalPromptText"),
    modalDoneCheck: document.getElementById("modalDoneCheck"),
    settingsModal: document.getElementById("settingsModal"),
    settingsCloseBtn: document.getElementById("settingsCloseBtn"),
    settingsHeading: document.getElementById("settingsHeading"),
    settingsForm: document.getElementById("settingsForm"),
    inputCoupleTitle: document.getElementById("inputCoupleTitle"),
    inputCoupleSubtitle: document.getElementById("inputCoupleSubtitle"),
    inputAppearanceVi: document.getElementById("inputAppearanceVi"),
    inputAppearanceEn: document.getElementById("inputAppearanceEn"),
    btnResetSettings: document.getElementById("btnResetSettings"),
    slideshowOverlay: document.getElementById("slideshowOverlay"),
    slideshowCounter: document.getElementById("slideshowCounter"),
    slidePrevBtn: document.getElementById("slidePrevBtn"),
    slideToggleBtn: document.getElementById("slideToggleBtn"),
    slideNextBtn: document.getElementById("slideNextBtn"),
    slideCloseBtn: document.getElementById("slideCloseBtn"),
    slideshowStage: document.getElementById("slideshowStage"),
    slideshowYear: document.getElementById("slideshowYear"),
    slideshowTitle: document.getElementById("slideshowTitle"),
    slideshowText: document.getElementById("slideshowText"),
    toast: document.getElementById("toast"),
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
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
          showToast(label || "Đã sao chép vào bộ nhớ tạm.");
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
      showToast(label || "Đã sao chép vào bộ nhớ tạm.");
    } catch (_) {
      showToast("Không thể sao chép tự động, hãy bôi đen và Ctrl+C.");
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
      if (!keyword) return true;
      const haystack = [
        "#" + String(item.id).padStart(2, "0"),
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

  function getPhotoSource(item) {
    if (state.localPreviews.has(item.id)) {
      return state.localPreviews.get(item.id);
    }
    return item.photoPath;
  }

  function renderPostcardMarkup(item) {
    const num = String(item.id).padStart(2, "0");
    return (
      '<div class="postcard mood-' + escapeHtml(item.mood) + '">' +
      '  <div class="postcard-top">' +
      "    <span>" + escapeHtml(item.yearLabel) + "</span>" +
      "    <span>" + escapeHtml(item.continent) + "</span>" +
      "  </div>" +
      '  <div class="postcard-center">' +
      '    <div class="postcard-num">#' + num + "</div>" +
      '    <h3 class="postcard-place">' + escapeHtml(item.name) + "</h3>" +
      '    <div class="postcard-country">' + escapeHtml(item.country) + "</div>" +
      "  </div>" +
      '  <div class="postcard-bottom">' +
      "    <span>" + item.lat.toFixed(2) + ", " + item.lng.toFixed(2) + "</span>" +
      "    <span>" + escapeHtml(item.photoPath) + "</span>" +
      "  </div>" +
      "</div>"
    );
  }

  function updateProgressUI() {
    const photoCount = state.loadedPhotos.size + state.localPreviews.size;
    // Tránh đếm trùng nếu vừa có ảnh local vừa có ảnh static cùng ID
    const uniqueIds = new Set(state.loadedPhotos);
    state.localPreviews.forEach(function (_, id) {
      uniqueIds.add(id);
    });
    const totalLoaded = Math.min(uniqueIds.size, DATA.destinations.length);
    const totalDone = state.donePrompts.size;

    dom.progressText.textContent = totalLoaded + " / 80 ảnh đã lên khung";
    dom.promptDoneText.textContent = totalDone + " / 80 prompt đã đánh dấu";
    dom.progressBar.style.width = ((totalLoaded / DATA.destinations.length) * 100).toFixed(1) + "%";
    void photoCount;
  }

  function applySettingsToUI() {
    dom.coupleTitle.textContent = state.settings.coupleTitle || DEFAULT_SETTINGS.coupleTitle;
    dom.coupleSubtitle.textContent = state.settings.coupleSubtitle || DEFAULT_SETTINGS.coupleSubtitle;
    dom.langViBtn.classList.toggle("is-active", state.settings.lang === "vi");
    dom.langEnBtn.classList.toggle("is-active", state.settings.lang === "en");
    dom.ratioSelect.value = state.settings.ratio || "4:5";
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

  function renderAlbumView(items) {
    if (!items.length) {
      dom.albumContainer.innerHTML =
        '<div class="empty-state">Không tìm thấy địa điểm nào khớp bộ lọc hiện tại.</div>';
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
      const cardsHtml = list
        .map(function (item) {
          const num = String(item.id).padStart(2, "0");
          const src = getPhotoSource(item);
          const isDone = state.donePrompts.has(item.id);
          return (
            '<article class="photo-card" data-id="' + item.id + '">' +
            '  <div class="card-media" data-open-id="' + item.id + '">' +
            '    <img class="card-real-img" data-img-id="' + item.id + '" src="' + escapeHtml(src) + '" alt="' + escapeHtml(item.name) + '" loading="lazy">' +
            renderPostcardMarkup(item) +
            '    <span class="card-index-pill">#' + num + "</span>" +
            (isDone ? '<span class="card-done-pill">Đã tạo</span>' : "") +
            "  </div>" +
            '  <div class="card-body">' +
            '    <div class="card-meta">' + escapeHtml(item.country) + "</div>" +
            '    <h3 class="card-title">' + escapeHtml(item.name) + "</h3>" +
            '    <p class="card-caption">' + escapeHtml(item.captionVi) + "</p>" +
            '    <div class="card-actions">' +
            '      <button type="button" class="btn btn-sm btn-secondary" data-copy-id="' + item.id + '">Copy Prompt</button>' +
            '      <button type="button" class="btn btn-sm btn-outline" data-open-id="' + item.id + '">Chi tiết</button>' +
            "    </div>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");

      fragments.push(
        '<section class="chapter-block">' +
        '  <div class="chapter-header">' +
        "    <div>" +
        '      <div class="chapter-year">' + escapeHtml(ch.yearLabel) + "</div>" +
        '      <h2 class="chapter-title">' + escapeHtml(ch.title) + "</h2>" +
        "    </div>" +
        '    <div class="chapter-sub">' + escapeHtml(ch.subtitle) + " · " + list.length + " điểm</div>" +
        "  </div>" +
        '  <div class="photo-grid">' +
        cardsHtml +
        "  </div>" +
        "</section>"
      );
    });

    dom.albumContainer.innerHTML = fragments.join("");

    // Gắn sự kiện load/error cho từng ảnh để ẩn postcard khi ảnh thật tồn tại
    dom.albumContainer.querySelectorAll("img[data-img-id]").forEach(function (imgEl) {
      const id = Number(imgEl.getAttribute("data-img-id"));
      const postcard = imgEl.parentElement.querySelector(".postcard");
      imgEl.addEventListener("load", function () {
        imgEl.classList.add("is-loaded");
        if (postcard) postcard.classList.add("is-hidden");
        if (!state.localPreviews.has(id)) {
          state.loadedPhotos.add(id);
        }
        updateProgressUI();
      });
      imgEl.addEventListener("error", function () {
        imgEl.classList.remove("is-loaded");
        if (postcard) postcard.classList.remove("is-hidden");
      });
    });
  }

  function renderPromptStudio(items) {
    const lang = state.settings.lang;
    const appText =
      lang === "vi" ? state.settings.appearanceVi.trim() : state.settings.appearanceEn.trim();
    const banner =
      '<div class="studio-banner">' +
      "  <div>" +
      "    <strong>Prompt Studio — " + items.length + " địa điểm đang hiển thị</strong>" +
      "    <p>" +
      (appText
        ? "Đang tự động chèn mô tả ngoại hình cố định: <code>" + escapeHtml(appText) + "</code>"
        : "Mẹo: bấm \"Tùy Chỉnh Album\" để nhập mô tả ngoại hình cố định của 2 bạn, hệ thống sẽ tự chèn vào cả 80 prompt.") +
      "    </p>" +
      "  </div>" +
      '  <div class="hero-actions">' +
      '    <button type="button" class="btn btn-sm btn-outline" id="studioExportMdBtn">Tải 80 Prompt (.md)</button>' +
      '    <button type="button" class="btn btn-sm btn-primary" id="studioExportTxtBtn">Tải 80 Prompt (.txt)</button>' +
      "  </div>" +
      "</div>";

    if (!items.length) {
      dom.promptStudioContainer.innerHTML =
        banner + '<div class="empty-state">Không có prompt nào khớp bộ lọc.</div>';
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
          '  <div class="prompt-card-head">' +
          "    <div>" +
          '      <div class="card-meta">#' + num + " · " + escapeHtml(item.yearLabel) + "</div>" +
          '      <h3 class="prompt-card-title">' + escapeHtml(item.name) + ", " + escapeHtml(item.country) + "</h3>" +
          '      <div class="prompt-card-sub">File lưu: <code>' + escapeHtml(item.photoPath) + "</code></div>" +
          "    </div>" +
          '    <label class="checkbox-label">' +
          '      <input type="checkbox" data-toggle-done="' + item.id + '"' + (isDone ? " checked" : "") + ">" +
          "      <span>Đã tạo</span>" +
          "    </label>" +
          "  </div>" +
          '  <pre class="prompt-snippet">' + escapeHtml(promptText) + "</pre>" +
          '  <div class="prompt-card-foot">' +
          '    <button type="button" class="btn btn-sm btn-secondary" data-copy-vi="' + item.id + '">Copy VI</button>' +
          '    <button type="button" class="btn btn-sm btn-outline" data-copy-en="' + item.id + '">Copy EN</button>' +
          '    <button type="button" class="btn btn-sm btn-ghost" data-open-id="' + item.id + '">Mở chi tiết</button>' +
          "  </div>" +
          "</article>"
        );
      })
      .join("");

    dom.promptStudioContainer.innerHTML = banner + '<div class="prompt-list">' + cards + "</div>";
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
      gridLines.push('<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="500" stroke="#d5e1e6" stroke-width="1"/>');
    }
    for (let gy = 50; gy < 500; gy += 50) {
      gridLines.push('<line x1="0" y1="' + gy + '" x2="1000" y2="' + gy + '" stroke="#d5e1e6" stroke-width="1"/>');
    }

    // Hình khối châu lục tối giản chuẩn Equirectangular (1000x500)
    const continentsSvg =
      '<g fill="#d8cfc2" stroke="#bfb2a0" stroke-width="1.2" opacity="0.9">' +
      '  <path d="M90,70 L280,65 L320,120 L255,175 L220,215 L175,205 L120,145 Z"/>' + // Bắc Mỹ
      '  <path d="M250,235 L335,255 L365,335 L305,445 L265,435 L245,320 Z"/>' + // Nam Mỹ
      '  <path d="M465,75 L575,65 L590,140 L525,155 L465,140 Z"/>' + // Châu Âu
      '  <path d="M460,165 L565,170 L605,245 L555,360 L495,350 L450,255 Z"/>' + // Châu Phi
      '  <path d="M580,75 L880,85 L915,180 L835,245 L725,255 L615,215 L585,150 Z"/>' + // Châu Á
      '  <path d="M790,310 L905,315 L935,390 L860,425 L795,380 Z"/>' + // Châu Đại Dương
      "</g>";

    const sortedAll = items.slice().sort(function (a, b) {
      return a.id - b.id;
    });

    const routePoints = sortedAll
      .map(function (item) {
        const pt = projectLngLat(item.lng, item.lat);
        return pt.x + "," + pt.y;
      })
      .join(" ");

    const pinsSvg = sortedAll
      .map(function (item) {
        const pt = projectLngLat(item.lng, item.lat);
        const color = chapterColorMap.get(item.yearIndex) || "#B87D4B";
        return (
          '<circle class="map-pin" cx="' +
          pt.x +
          '" cy="' +
          pt.y +
          '" r="5.5" fill="' +
          color +
          '" stroke="#ffffff" stroke-width="1.5" data-map-id="' +
          item.id +
          '"><title>#' +
          String(item.id).padStart(2, "0") +
          " " +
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
      '<div class="map-panel">' +
      '  <div class="map-head">' +
      "    <div>" +
      "      <h2>Bản Đồ Hành Trình 80 Địa Điểm (2016–2026)</h2>" +
      '      <p class="card-caption" style="margin:4px 0 0">Đường nối thứ tự #01 &rarr; #80. Di chuột vào điểm bất kỳ để xem nhanh hoặc bấm để mở chi tiết.</p>' +
      "    </div>" +
      "    <span>" + items.length + " ghim tọa độ</span>" +
      "  </div>" +
      '  <div class="map-svg-wrap">' +
      '    <svg class="world-svg" viewBox="0 0 1000 500" role="img" aria-label="Bản đồ 80 địa điểm du lịch">' +
      '      <rect width="1000" height="500" fill="#eaf1f4"/>' +
      gridLines.join("") +
      continentsSvg +
      (routePoints
        ? '<polyline fill="none" stroke="#976135" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.7" points="' +
          routePoints +
          '"/>'
        : "") +
      pinsSvg +
      "    </svg>" +
      "  </div>" +
      '  <div class="map-hover-card" id="mapHoverCard">Di chuột hoặc chạm vào một điểm trên bản đồ để xem thông tin địa điểm.</div>' +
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
        hoverCard.innerHTML =
          "<strong>#" +
          String(item.id).padStart(2, "0") +
          " · " +
          escapeHtml(item.name) +
          ", " +
          escapeHtml(item.country) +
          "</strong> — " +
          escapeHtml(item.yearLabel) +
          " (" +
          item.lat.toFixed(2) +
          ", " +
          item.lng.toFixed(2) +
          ') · <em>Bấm vào điểm để mở chi tiết</em>';
      });
      pin.addEventListener("click", function () {
        openDetailModal(item.id);
      });
    });
  }

  function renderActiveView() {
    const items = getFilteredDestinations();
    dom.resultSummary.textContent = "Đang hiển thị " + items.length + " / " + DATA.destinations.length + " địa điểm";

    dom.viewAlbum.classList.toggle("is-active", state.view === "album");
    dom.viewPrompts.classList.toggle("is-active", state.view === "prompts");
    dom.viewMap.classList.toggle("is-active", state.view === "map");

    dom.albumContainer.classList.toggle("is-hidden", state.view !== "album");
    dom.promptStudioContainer.classList.toggle("is-hidden", state.view !== "prompts");
    dom.mapContainer.classList.toggle("is-hidden", state.view !== "map");

    if (state.view === "album") {
      renderAlbumView(items);
    } else if (state.view === "prompts") {
      renderPromptStudio(items);
    } else {
      renderMapView(items);
    }
  }

  function switchView(nextView, scrollToToolbar) {
    state.view = nextView;
    renderActiveView();
    if (scrollToToolbar) {
      dom.viewAlbum.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openDetailModal(idOrCover) {
    state.activeModalId = idOrCover;
    state.modalLang = state.settings.lang;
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
      dom.modalBadge.textContent = "BÌA PHOTOBOOK · 2016–2026";
      dom.modalCoords.textContent = "Leica 35mm · Kodak Portra 400";
      dom.modalTitle.textContent = DATA.cover.title;
      dom.modalCountry.textContent = DATA.cover.subtitle;
      dom.modalCaption.textContent = "Trang mở đầu tổng hợp hành trình mười năm qua tám mươi miền đất.";
      dom.modalLandmark.textContent = "Bìa giấy mỹ thuật Kinfolk ghép polaroid nhiều địa danh";
      dom.modalOutfit.textContent = "Trang phục đồng điệu đứng quay lưng ngắm hoàng hôn";
      dom.modalLighting.textContent = "Hoàng hôn vàng ấm dịu";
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
      renderPostcardMarkup(item);

    const dynImg = document.getElementById("modalDynamicImg");
    const postcard = dom.modalPhotoFrame.querySelector(".postcard");
    dynImg.onload = function () {
      dynImg.style.display = "block";
      if (postcard) postcard.classList.add("is-hidden");
    };

    dom.modalBadge.textContent = "#" + String(item.id).padStart(2, "0") + " · " + item.yearLabel;
    dom.modalCoords.textContent = item.lat.toFixed(4) + ", " + item.lng.toFixed(4);
    dom.modalTitle.textContent = item.name;
    dom.modalCountry.textContent = item.country + " (" + item.nameEn + ")";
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
      showToast("Đã ghép thử " + matchedCount + " ảnh từ máy vào album.");
    } else {
      showToast("Không khớp tên file (hãy đặt tên dạng 01-hoi-an.jpg hoặc 01.jpg, cover.jpg).");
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

  function openSlideshow(startIdx) {
    state.slideshowIndex = typeof startIdx === "number" ? startIdx : 0;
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
    if (!state.slideshowPlaying) return;
    state.slideshowTimer = setInterval(function () {
      state.slideshowIndex = (state.slideshowIndex + 1) % DATA.destinations.length;
      renderSlideshowSlide();
    }, 5000);
  }

  function renderSlideshowSlide() {
    const item = DATA.destinations[state.slideshowIndex];
    if (!item) return;
    const num = String(item.id).padStart(2, "0");
    dom.slideshowCounter.textContent = "#" + num + " / " + DATA.destinations.length;
    dom.slideshowYear.textContent = item.yearLabel + " · " + item.country;
    dom.slideshowTitle.textContent = item.name;
    dom.slideshowText.textContent = item.captionVi;

    const src = getPhotoSource(item);
    dom.slideshowStage.innerHTML =
      '<img id="slideDynamicImg" src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(item.name) +
      '" style="display:none">' +
      renderPostcardMarkup(item);
    const img = document.getElementById("slideDynamicImg");
    const postcard = dom.slideshowStage.querySelector(".postcard");
    img.onload = function () {
      img.style.display = "block";
      if (postcard) postcard.classList.add("is-hidden");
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

  function populateYearFilter() {
    DATA.chapters.forEach(function (ch) {
      const opt = document.createElement("option");
      opt.value = String(ch.yearIndex);
      opt.textContent = ch.yearLabel + " · " + ch.title;
      dom.yearFilter.appendChild(opt);
    });
  }

  function bindEvents() {
    dom.btnGoAlbum.addEventListener("click", function () {
      switchView("album", true);
    });
    dom.btnGoPrompts.addEventListener("click", function () {
      switchView("prompts", true);
    });
    dom.btnGoMap.addEventListener("click", function () {
      switchView("map", true);
    });

    dom.viewAlbum.addEventListener("click", function () {
      switchView("album", false);
    });
    dom.viewPrompts.addEventListener("click", function () {
      switchView("prompts", false);
    });
    dom.viewMap.addEventListener("click", function () {
      switchView("map", false);
    });

    dom.yearFilter.addEventListener("change", function () {
      state.yearFilter = dom.yearFilter.value;
      renderActiveView();
    });
    dom.continentFilter.addEventListener("change", function () {
      state.continentFilter = dom.continentFilter.value;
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

    dom.btnCopyCoverPrompt.addEventListener("click", function () {
      copyText(formatPrompt(DATA.cover, state.settings.lang), "Đã copy Prompt ảnh bìa!");
    });
    dom.btnViewCoverPrompt.addEventListener("click", function () {
      openDetailModal("cover");
    });

    dom.btnExportPrompts.addEventListener("click", function () {
      downloadAllPrompts("txt");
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

    // Event delegation cho Album & Prompt Studio
    document.addEventListener("click", function (ev) {
      const openBtn = ev.target.closest("[data-open-id]");
      if (openBtn) {
        openDetailModal(Number(openBtn.getAttribute("data-open-id")));
        return;
      }

      const copyBtn = ev.target.closest("[data-copy-id]");
      if (copyBtn) {
        const id = Number(copyBtn.getAttribute("data-copy-id"));
        const item = DATA.destinations.find(function (d) {
          return d.id === id;
        });
        if (item) {
          copyText(
            formatPrompt(item, state.settings.lang),
            "Đã copy Prompt #" + String(id).padStart(2, "0") + " (" + state.settings.lang.toUpperCase() + ")"
          );
        }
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

    // Detail Modal controls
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

    // Settings Modal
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
      showToast("Đã lưu tùy chỉnh album và ngoại hình cặp đôi.");
    });
    dom.btnResetSettings.addEventListener("click", function () {
      state.settings = Object.assign({}, DEFAULT_SETTINGS);
      saveSettings();
      applySettingsToUI();
      openSettingsModal();
      renderActiveView();
      showToast("Đã khôi phục cấu hình mặc định.");
    });

    // Slideshow
    dom.btnSlideshow.addEventListener("click", function () {
      openSlideshow(0);
    });
    dom.slideCloseBtn.addEventListener("click", closeSlideshow);
    dom.slidePrevBtn.addEventListener("click", function () {
      state.slideshowIndex = (state.slideshowIndex - 1 + DATA.destinations.length) % DATA.destinations.length;
      renderSlideshowSlide();
      startSlideshowTimer();
    });
    dom.slideNextBtn.addEventListener("click", function () {
      state.slideshowIndex = (state.slideshowIndex + 1) % DATA.destinations.length;
      renderSlideshowSlide();
      startSlideshowTimer();
    });
    dom.slideToggleBtn.addEventListener("click", function () {
      state.slideshowPlaying = !state.slideshowPlaying;
      startSlideshowTimer();
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", function (ev) {
      if (!dom.slideshowOverlay.classList.contains("is-hidden")) {
        if (ev.key === "Escape") closeSlideshow();
        if (ev.key === "ArrowLeft") dom.slidePrevBtn.click();
        if (ev.key === "ArrowRight") dom.slideNextBtn.click();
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
    populateYearFilter();
    applySettingsToUI();
    renderCover();
    updateProgressUI();
    bindEvents();
    renderActiveView();
  }

  init();
})();
