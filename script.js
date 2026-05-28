const depthCards = document.querySelectorAll("[data-depth-card]");
const progressBar = document.querySelector("[data-scroll-progress]");
const siteHeader = document.querySelector(".site-header");
const backToTopButton = document.querySelector("[data-back-to-top]");
const revealTargets = document.querySelectorAll(`
  .hero,
  .profile-hero,
  .artifact-hero,
  .document-viewer,
  .analysis-hero,
  .reflection-hero,
  .teacher-model-hero,
  .teaching-philosophy-hero,
  .content-band,
  .portfolio-overview,
  .quick-section,
  .info-grid,
  .profile-section,
  .contact-section,
  .profile-story-grid,
  .hobby-section,
  .timeline-section,
  .cycle-overview,
  .cycle-detail,
  .assessment-appendix,
  .analysis-grid,
  .comparison-section,
  .strength-section,
  .theory-section,
  .reflection-cycle-grid,
  .reflection-story-grid,
  .learning-section,
  .vision-section,
  .mission-section,
  .competency-section,
  .ideal-character-section,
  .strategy-section,
  .future-hope-section,
  .philosophy-statement,
  .philosophy-values,
  .ki-hadjar-section,
  .guided-practice-section,
  .professional-commitment
`);
const dynamicCards = document.querySelectorAll(`
  .summary-card,
  .quick-link,
  .info-item,
  .identity-card,
  .contact-card,
  .hobby-section,
  .story-panel,
  .timeline-item,
  .cycle-card,
  .analysis-card,
  .strength-card,
  .reflection-card,
  .reflection-panel,
  .mission-card,
  .competency-card,
  .character-panel,
  .character-list,
  .philosophy-card,
  .value-card,
  .ki-panel,
  .ki-note,
  .appendix-card,
  .document-preview,
  .profile-photo-card
`);
const artifactModal = document.querySelector("[data-artifact-modal]");
const artifactFrame = document.querySelector("[data-artifact-frame]");
const artifactMessage = document.querySelector("[data-artifact-message]");
const artifactPdfViewer = document.querySelector("[data-pdf-viewer]");
const artifactModalTitle = document.querySelector("[data-artifact-modal-title]");
const artifactModalType = document.querySelector("[data-artifact-modal-type]");
let previousFocusElement = null;
let pdfJsLoadPromise = null;
let pdfRenderSession = 0;

const PDFJS_SCRIPT_URL = "assets/vendor/pdfjs/pdf.min.js";
const PDFJS_WORKER_URL = "assets/vendor/pdfjs/pdf.worker.min.js";

document.body.classList.add("is-loaded");

depthCards.forEach((depthCard) => {
  const resetDepth = () => {
    depthCard.style.setProperty("--mx", "0");
    depthCard.style.setProperty("--my", "0");
  };

  depthCard.addEventListener("pointermove", (event) => {
    const rect = depthCard.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    depthCard.style.setProperty("--mx", x.toFixed(3));
    depthCard.style.setProperty("--my", y.toFixed(3));
  });

  depthCard.addEventListener("pointerleave", resetDepth);
  depthCard.addEventListener("blur", resetDepth);
});

const updateScrollProgress = () => {
  if (!progressBar) return;

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  progressBar.style.setProperty("--progress", progress.toString());
  siteHeader?.classList.toggle("is-scrolled", window.scrollY > 24);
  backToTopButton?.classList.toggle("is-visible", window.scrollY > 420);
};

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.16 }
  );

  revealTargets.forEach((target) => {
    target.style.setProperty("--reveal-delay", `${Math.min([...revealTargets].indexOf(target) * 45, 180)}ms`);
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

dynamicCards.forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const tiltX = ((x - 50) / 50) * 2.2;
    const tiltY = ((50 - y) / 50) * 1.8;

    card.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
    card.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
    card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
  });
});

document.querySelectorAll(".button, .artifact-format, .nav-links a, .back-to-top").forEach((target) => {
  target.addEventListener("click", (event) => {
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");

    ripple.className = "click-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
});

backToTopButton?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const getYoutubeEmbedUrl = (url) => {
  try {
    const parsedUrl = new URL(url, window.location.href);
    const host = parsedUrl.hostname.replace("www.", "");
    let videoId = "";

    if (host === "youtu.be") {
      videoId = parsedUrl.pathname.slice(1);
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (parsedUrl.pathname.startsWith("/watch")) {
        videoId = parsedUrl.searchParams.get("v") || "";
      } else if (parsedUrl.pathname.startsWith("/embed/")) {
        videoId = parsedUrl.pathname.split("/embed/")[1] || "";
      } else if (parsedUrl.pathname.startsWith("/shorts/")) {
        videoId = parsedUrl.pathname.split("/shorts/")[1] || "";
      }
    }

    videoId = videoId.split(/[/?&]/)[0];
    return videoId ? `https://www.youtube.com/embed/${videoId}` : "";
  } catch {
    return "";
  }
};

const getArtifactTitle = (trigger) => {
  const itemTitle = trigger.closest("article")?.querySelector("strong, h3")?.textContent?.trim();
  const cycleTitle = trigger.closest(".cycle-detail")?.querySelector(".cycle-heading .section-kicker")?.textContent?.trim();

  return [cycleTitle, itemTitle].filter(Boolean).join(" - ") || itemTitle || "Artefak Pembelajaran";
};

const isPdfDocument = (href) => href.split(/[?#]/)[0].toLowerCase().endsWith(".pdf");

const resolveLocalAssetUrl = (url) => new URL(url, window.location.href).href;

const hideArtifactPreviews = () => {
  artifactFrame.hidden = true;
  artifactMessage.hidden = true;
  artifactFrame.removeAttribute("src");
  artifactMessage.querySelectorAll(".modal-action-link").forEach((link) => link.remove());
  artifactPdfViewer?.replaceChildren();

  if (artifactPdfViewer) {
    artifactPdfViewer.hidden = true;
  }
};

const openArtifactModal = () => {
  previousFocusElement = document.activeElement;
  artifactModal.classList.add("is-open");
  artifactModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  artifactModal.querySelector(".artifact-modal-close")?.focus();
};

const showArtifactMessage = (message, className = "pdf-error", action = null) => {
  if (!artifactMessage) return;

  const paragraph = artifactMessage.querySelector("p");
  artifactMessage.querySelector("strong").textContent = "Pratinjau belum bisa ditampilkan.";
  paragraph.textContent = message;
  artifactMessage.querySelectorAll(".modal-action-link").forEach((link) => link.remove());

  if (action?.href) {
    const actionLink = document.createElement("a");
    actionLink.className = "modal-action-link";
    actionLink.href = action.href;
    actionLink.textContent = action.label || "Buka File";
    actionLink.target = "_blank";
    actionLink.rel = "noopener";
    artifactMessage.append(actionLink);
  }

  artifactMessage.className = `artifact-modal-message ${className}`;
  artifactMessage.hidden = false;
};

const normalizeTextContent = (text) =>
  (text || "")
    .trim()
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");

const getTemplateText = (templateId) => {
  const template = document.getElementById(templateId);
  return template?.content?.textContent || "";
};

const showArtifactText = ({ title, type, text, headingLabel = "Refleksi singkat" }) => {
  if (!artifactModal || !artifactMessage || !artifactModalTitle || !artifactModalType) return;

  const heading = artifactMessage.querySelector("strong");
  const paragraph = artifactMessage.querySelector("p");

  artifactModalTitle.textContent = title;
  artifactModalType.textContent = type;
  hideArtifactPreviews();
  heading.textContent = headingLabel;
  paragraph.textContent = normalizeTextContent(text);
  artifactMessage.className = "artifact-modal-message text-reflection";
  artifactMessage.hidden = false;
  openArtifactModal();
};

const showOfficeDocument = ({ title, label, href }) => {
  if (!artifactModal || !artifactMessage || !artifactModalTitle || !artifactModalType) return;

  const heading = artifactMessage.querySelector("strong");
  const paragraph = artifactMessage.querySelector("p");
  const openLink = document.createElement("a");

  artifactModalTitle.textContent = title;
  artifactModalType.textContent = "Dokumen Office";
  hideArtifactPreviews();
  heading.textContent = label;
  paragraph.textContent = "File ini berformat Office sehingga tidak ditampilkan sebagai PDF di dalam website. Gunakan tombol berikut untuk membuka file asli.";
  openLink.className = "modal-action-link";
  openLink.href = href;
  openLink.textContent = "Buka File Asli";
  openLink.target = "_blank";
  openLink.rel = "noopener";
  artifactMessage.className = "artifact-modal-message text-reflection";
  artifactMessage.append(openLink);
  artifactMessage.hidden = false;
  openArtifactModal();
};

const loadPdfJs = () => {
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = resolveLocalAssetUrl(PDFJS_WORKER_URL);
    return Promise.resolve(window.pdfjsLib);
  }

  if (!pdfJsLoadPromise) {
    pdfJsLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = resolveLocalAssetUrl(PDFJS_SCRIPT_URL);
      script.async = true;
      script.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = resolveLocalAssetUrl(PDFJS_WORKER_URL);
        resolve(window.pdfjsLib);
      };
      script.onerror = () => {
        pdfJsLoadPromise = null;
        reject(new Error("PDF.js gagal dimuat."));
      };
      document.head.appendChild(script);
    });
  }

  return pdfJsLoadPromise;
};

const renderPdfPage = async (pdfDocument, pageNumber, renderSession) => {
  if (!artifactPdfViewer || renderSession !== pdfRenderSession) return;

  const page = await pdfDocument.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const availableWidth = Math.max(280, artifactPdfViewer.clientWidth - 38);
  const scale = Math.min(1.35, availableWidth / baseViewport.width);
  const viewport = page.getViewport({ scale });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const pageWrapper = document.createElement("article");
  const pageLabel = document.createElement("span");

  canvas.width = Math.floor(viewport.width * pixelRatio);
  canvas.height = Math.floor(viewport.height * pixelRatio);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  pageLabel.textContent = `Halaman ${pageNumber}`;
  pageWrapper.className = "pdf-page";
  pageWrapper.append(pageLabel, canvas);
  artifactPdfViewer.append(pageWrapper);

  await page.render({ canvasContext: context, viewport }).promise;
};

const renderRemainingPdfPages = (pdfDocument, pageNumber, renderSession) => {
  if (renderSession !== pdfRenderSession || pageNumber > pdfDocument.numPages) return;

  window.setTimeout(async () => {
    try {
      await renderPdfPage(pdfDocument, pageNumber, renderSession);
      renderRemainingPdfPages(pdfDocument, pageNumber + 1, renderSession);
    } catch {
      if (artifactPdfViewer && renderSession === pdfRenderSession) {
        const warning = document.createElement("p");
        warning.className = "pdf-error";
        warning.textContent = "Sebagian halaman belum bisa dimuat. Coba refresh halaman artefak.";
        artifactPdfViewer.append(warning);
      }
    }
  }, 80);
};

const renderPdfPageInto = async (pdfDocument, pageNumber, renderSession, pageHost) => {
  if (!artifactPdfViewer || renderSession !== pdfRenderSession) return;

  const page = await pdfDocument.getPage(pageNumber);
  const baseViewport = page.getViewport({ scale: 1 });
  const availableWidth = Math.max(280, artifactPdfViewer.clientWidth - 38);
  const scale = Math.min(1.35, availableWidth / baseViewport.width);
  const viewport = page.getViewport({ scale });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const pageWrapper = document.createElement("article");
  const pageLabel = document.createElement("span");

  canvas.width = Math.floor(viewport.width * pixelRatio);
  canvas.height = Math.floor(viewport.height * pixelRatio);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  pageLabel.textContent = `Halaman ${pageNumber}`;
  pageWrapper.className = "pdf-page";
  pageWrapper.append(pageLabel, canvas);
  pageHost.replaceChildren(pageWrapper);

  await page.render({ canvasContext: context, viewport }).promise;
};

const renderPdfDocument = async ({ title, type, src, message }) => {
  if (!artifactModal || !artifactPdfViewer || !artifactMessage || !artifactModalTitle || !artifactModalType) return;

  const renderSession = ++pdfRenderSession;
  artifactModalTitle.textContent = title;
  artifactModalType.textContent = type;
  hideArtifactPreviews();
  artifactPdfViewer.hidden = false;
  artifactPdfViewer.innerHTML = '<p class="pdf-loading">Memuat dokumen PDF...</p>';
  openArtifactModal();

  try {
    const pdfjsLib = await loadPdfJs();
    const pdfDocument = await pdfjsLib.getDocument(src).promise;

    if (renderSession !== pdfRenderSession) return;

    artifactPdfViewer.replaceChildren();
    let currentPage = 1;
    const toolbar = document.createElement("div");
    const prevButton = document.createElement("button");
    const pageStatus = document.createElement("span");
    const nextButton = document.createElement("button");
    const pageHost = document.createElement("div");

    toolbar.className = "pdf-toolbar";
    pageHost.className = "pdf-page-host";
    prevButton.type = "button";
    nextButton.type = "button";
    prevButton.textContent = "Sebelumnya";
    nextButton.textContent = "Berikutnya";
    toolbar.append(prevButton, pageStatus, nextButton);
    artifactPdfViewer.append(toolbar, pageHost);

    const updatePage = async (pageNumber) => {
      currentPage = Math.min(Math.max(pageNumber, 1), pdfDocument.numPages);
      pageStatus.textContent = `Halaman ${currentPage} dari ${pdfDocument.numPages}`;
      prevButton.disabled = currentPage === 1;
      nextButton.disabled = currentPage === pdfDocument.numPages;
      pageHost.innerHTML = '<p class="pdf-loading">Memuat halaman...</p>';
      await renderPdfPageInto(pdfDocument, currentPage, renderSession, pageHost);
    };

    prevButton.addEventListener("click", () => updatePage(currentPage - 1));
    nextButton.addEventListener("click", () => updatePage(currentPage + 1));
    await updatePage(1);
  } catch {
    artifactPdfViewer.hidden = true;
    showArtifactMessage(message, "pdf-error", {
      href: src,
      label: "Buka File PDF"
    });
  }
};

const showArtifactContent = ({ title, type, src, message }) => {
  if (!artifactModal || !artifactFrame || !artifactMessage || !artifactModalTitle || !artifactModalType) return;

  artifactModalTitle.textContent = title;
  artifactModalType.textContent = type;
  hideArtifactPreviews();

  if (src) {
    artifactFrame.src = src;
    artifactFrame.hidden = false;
  } else {
    showArtifactMessage(message);
  }

  openArtifactModal();
};

const closeArtifactModal = () => {
  if (!artifactModal || !artifactFrame) return;

  pdfRenderSession += 1;
  artifactModal.classList.remove("is-open");
  artifactModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  artifactFrame.removeAttribute("src");
  artifactPdfViewer?.replaceChildren();
  previousFocusElement?.focus?.();
};

document.addEventListener("click", (event) => {
  const closeTrigger = event.target.closest("[data-modal-close]");
  if (closeTrigger) {
    closeArtifactModal();
    return;
  }

  const reflectionTrigger = event.target.closest("[data-reflection-text]");
  if (reflectionTrigger && artifactModal) {
    const title = getArtifactTitle(reflectionTrigger);
    showArtifactText({
      title,
      type: "Refleksi Teks",
      text: reflectionTrigger.dataset.reflectionText || "Refleksi singkat belum ditambahkan."
    });
    return;
  }

  const analysisTrigger = event.target.closest("[data-analysis-template], [data-analysis-text]");
  if (analysisTrigger && artifactModal) {
    showArtifactText({
      title: analysisTrigger.dataset.analysisTitle || getArtifactTitle(analysisTrigger),
      type: "Analisis Singkat",
      headingLabel: "Analisis berdasarkan artefak",
      text:
        getTemplateText(analysisTrigger.dataset.analysisTemplate) ||
        analysisTrigger.dataset.analysisText ||
        "Analisis singkat belum ditambahkan."
    });
    return;
  }

  const assessmentTrigger = event.target.closest("[data-assessment-template], [data-assessment-text]");
  if (assessmentTrigger && artifactModal) {
    showArtifactText({
      title: assessmentTrigger.dataset.assessmentTitle || getArtifactTitle(assessmentTrigger),
      type: "Penilaian Teks",
      headingLabel: "Ringkasan penilaian",
      text:
        getTemplateText(assessmentTrigger.dataset.assessmentTemplate) ||
        assessmentTrigger.dataset.assessmentText ||
        "Teks penilaian belum ditambahkan."
    });
    return;
  }

  const artifactTrigger = event.target.closest("a.document-format, a.youtube-format, a.office-format");
  if (!artifactTrigger || !artifactModal) return;

  event.preventDefault();

  const title = getArtifactTitle(artifactTrigger);
  const href = artifactTrigger.getAttribute("href") || "";

  if (artifactTrigger.classList.contains("youtube-format")) {
    const embedUrl = getYoutubeEmbedUrl(href);
    showArtifactContent({
      title,
      type: "Video YouTube",
      src: embedUrl,
      message: "Link YouTube asli belum ditambahkan. Ganti href tombol ini dengan URL video YouTube agar video tampil di pop-up."
    });
    return;
  }

  if (artifactTrigger.classList.contains("office-format")) {
    showOfficeDocument({
      title,
      label: artifactTrigger.dataset.officeLabel || "Dokumen Office",
      href
    });
    return;
  }

  if (isPdfDocument(href)) {
    renderPdfDocument({
      title,
      type: "Dokumen PDF",
      src: href,
      message: "Viewer PDF gagal memuat pratinjau. File tetap tersedia dan dapat dibuka melalui tombol di bawah ini."
    });
    return;
  }

  showArtifactContent({
    title,
    type: "Dokumen",
    src: href,
    message: "Dokumen belum ditambahkan. Ganti href tombol ini dengan file PDF, Google Drive, atau tautan dokumen asli."
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeArtifactModal();
  }
});
