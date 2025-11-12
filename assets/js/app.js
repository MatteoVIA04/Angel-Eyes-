// Configurazione brand - aggiorna questi dati prima del go-live.
// TODO: Sostituire email, IBAN e numero WhatsApp con quelli reali.
export const CONFIG = {
  BRAND: "Angel Eyes Capo",
  EMAIL_ORDINI: "ordini@example.com",
  EMAIL_INFO: "info@example.com",
  NUM_WHATSAPP: "39333111222", // senza prefisso +
  IBAN: "IT00X000000000000000000000",
  INTESTATARIO: "Mario Rossi",
  BANCA: "Revolut Bank UAB"
};

import { PRODUCTS } from "./store.js";

const state = {
  toastTimeout: null,
  currentPage: 1,
  filters: {},
  filteredProducts: PRODUCTS
};

const selectors = {
  navLinks: "#navLinks",
  menuBtn: "#menuBtn"
};

const PRODUCTS_PER_PAGE = 9;

document.addEventListener("DOMContentLoaded", () => {
  initNavbarMobile();
  initDropdownButtons();
  initAccordions();
  hydratePage();
});

function hydratePage() {
  const page = document.body.dataset.page;
  switch (page) {
    case "home":
      initHomePage();
      break;
    case "catalogo":
      initCatalogPage();
      break;
    case "prodotto":
      initProductPage();
      break;
    case "ordine":
      initOrderPage();
      break;
    case "pagamento":
      initPaymentPage();
      break;
    case "faq":
      initFaqPage();
      break;
    case "contatti":
      initContactPage();
      break;
    default:
      break;
  }
}

/* ========== Utilities ========== */

function initNavbarMobile() {
  const navLinks = document.querySelector(selectors.navLinks);
  const menuBtn = document.querySelector(selectors.menuBtn);
  if (!navLinks || !menuBtn) return;

  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("show");
    });
  });
}

function initDropdownButtons() {
  const dropdowns = document.querySelectorAll(".dropdown");
  dropdowns.forEach((dropdown) => {
    const button = dropdown.querySelector(".dropbtn");
    button?.addEventListener("click", (event) => {
      event.preventDefault();
      dropdown.classList.toggle("open");
    });
  });

  document.addEventListener("click", (event) => {
    document.querySelectorAll(".dropdown.open").forEach((dropdown) => {
      if (!dropdown.contains(event.target)) {
        dropdown.classList.remove("open");
      }
    });
  });
}

function initAccordions() {
  const accordionButtons = document.querySelectorAll("[data-accordion-button]");
  accordionButtons.forEach((button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;

    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.classList.toggle("open");
      panel.style.maxHeight = panel.classList.contains("open")
        ? `${panel.scrollHeight}px`
        : 0;
    });
  });
}

function getParams() {
  const params = new URLSearchParams(window.location.search);
  const result = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

function formatPrice(value) {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR"
  }).format(value);
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copiato!");
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "absolute";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    showToast("Copiato!");
  }
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");

  if (state.toastTimeout) {
    clearTimeout(state.toastTimeout);
  }
  state.toastTimeout = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}

function getDifficultyText(level) {
  if (level === null || level === undefined) return "";
  if (level <= 2) return "Facile";
  if (level === 3) return "Medio";
  return "Difficile";
}

function getAvailabilityText(product) {
  return product.in_stock
    ? '<span class="availability in-stock">Disponibile</span>'
    : '<span class="availability out-stock">Non disponibile</span>';
}

function getBadge(product) {
  if (product.tipo === "KIT") {
    return `<span class="badge badge-kit">Fai-da-te · ${getDifficultyText(
      product.difficolta_installazione
    )}</span>`;
  }
  return `<span class="badge badge-finito">Assemblato su misura · ${product.tempi_lavorazione}</span>`;
}

function renderProductCard(product) {
  const image = product.immagini?.[0] || "/assets/img/placeholder.jpg";
  return `
    <article class="card">
      <a href="prodotto.html?slug=${product.slug}">
        <img src="${image}" alt="${product.nome}" loading="lazy" />
      </a>
      <div>
        ${getBadge(product)}
      </div>
      <h3><a href="prodotto.html?slug=${product.slug}">${product.nome}</a></h3>
      <p>${product.breve}</p>
      <div class="product-meta">
        <span class="pill pill-muted">${product.marca}</span>
        <span class="pill pill-muted">${product.modello}</span>
      </div>
      <div class="price">${formatPrice(product.prezzo)}</div>
      ${getAvailabilityText(product)}
      <a class="btn btn-outline" href="prodotto.html?slug=${product.slug}">Vedi dettagli</a>
    </article>
  `;
}

function updateURLQuery(params) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.set(key, value);
    }
  });
  const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
  window.history.replaceState({}, "", newUrl);
}

/* ========== Home ========== */
function initHomePage() {
  const featuredGrid = document.querySelector("#featuredProducts");
  if (!featuredGrid) return;

  const featured = [...PRODUCTS]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 8);

  featuredGrid.innerHTML = featured.map(renderProductCard).join("");
}

/* ========== Catalogo ========== */
function initCatalogPage() {
  const params = getParams();
  const form = document.querySelector("#filtersForm");
  const results = document.querySelector("#catalogResults");
  if (!form || !results) return;

  populateFilterOptions(form);

  state.filters = {
    search: params.search || params.q || "",
    tipo: params.tipo || "",
    categoria: params.categoria || "",
    marca: params.marca || "",
    modello: params.modello || "",
    prezzoMin: params.prezzoMin || "",
    prezzoMax: params.prezzoMax || "",
    stock: params.stock || ""
  };
  state.currentPage = Number(params.page || 1);

  applyFilters();

  form.addEventListener("input", (event) => {
    if (event.target.matches("input, select")) {
      const formData = new FormData(form);
      state.filters = Object.fromEntries(formData.entries());
      state.currentPage = 1;
      applyFilters();
      renderCatalog(results);
      updateURLQuery({ ...state.filters, page: state.currentPage });
    }
  });

  document
    .querySelector("#resetFilters")
    ?.addEventListener("click", (event) => {
      event.preventDefault();
      form.reset();
      state.filters = {
        search: "",
        tipo: "",
        categoria: "",
        marca: "",
        modello: "",
        prezzoMin: "",
        prezzoMax: "",
        stock: ""
      };
      state.currentPage = 1;
      applyFilters();
      renderCatalog(results);
      updateURLQuery({});
    });

  restoreFormValues(form, state.filters);
  renderCatalog(results);
}

function populateFilterOptions(form) {
  const marcaSelect = form.querySelector('[name="marca"]');
  const modelloSelect = form.querySelector('[name="modello"]');

  const marche = Array.from(new Set(PRODUCTS.map((p) => p.marca))).sort();
  const modelli = Array.from(new Set(PRODUCTS.map((p) => p.modello))).sort();

  marche.forEach((marca) => {
    const option = document.createElement("option");
    option.value = marca;
    option.textContent = marca;
    marcaSelect.appendChild(option);
  });

  modelli.forEach((modello) => {
    const option = document.createElement("option");
    option.value = modello;
    option.textContent = modello;
    modelloSelect.appendChild(option);
  });
}

function restoreFormValues(form, filters) {
  Object.entries(filters).forEach(([key, value]) => {
    const field = form.querySelector(`[name="${key}"]`);
    if (field) field.value = value;
  });
  const searchInput = form.querySelector('[name="search"]');
  if (searchInput) searchInput.value = filters.search || "";
}

function applyFilters() {
  const { search, tipo, categoria, marca, modello, prezzoMin, prezzoMax, stock } =
    state.filters;

  state.filteredProducts = PRODUCTS.filter((product) => {
    const matchSearch =
      !search ||
      product.nome.toLowerCase().includes(search.toLowerCase()) ||
      product.breve.toLowerCase().includes(search.toLowerCase());

    const matchTipo = !tipo || product.tipo === tipo;
    const matchCategoria = !categoria || product.categoria === categoria;
    const matchMarca = !marca || product.marca === marca;
    const matchModello = !modello || product.modello === modello;

    const matchPrezzoMin =
      !prezzoMin || Number(product.prezzo) >= Number(prezzoMin);
    const matchPrezzoMax =
      !prezzoMax || Number(product.prezzo) <= Number(prezzoMax);

    const matchStock =
      !stock ||
      (stock === "in" && product.in_stock) ||
      (stock === "out" && !product.in_stock);

    return (
      matchSearch &&
      matchTipo &&
      matchCategoria &&
      matchMarca &&
      matchModello &&
      matchPrezzoMin &&
      matchPrezzoMax &&
      matchStock
    );
  });
}

function renderCatalog(container) {
  if (!container) return;

  if (!state.filteredProducts.length) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Nessun prodotto trovato</h3>
        <p>Modifica i filtri o contattaci per una richiesta personalizzata.</p>
      </div>`;
    document.querySelector("#catalogPagination")?.replaceChildren();
    return;
  }

  const totalPages = Math.ceil(
    state.filteredProducts.length / PRODUCTS_PER_PAGE
  );
  if (state.currentPage > totalPages) {
    state.currentPage = totalPages;
  }

  const start = (state.currentPage - 1) * PRODUCTS_PER_PAGE;
  const end = start + PRODUCTS_PER_PAGE;
  const items = state.filteredProducts.slice(start, end);

  container.innerHTML = items.map(renderProductCard).join("");
  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const paginationEl = document.querySelector("#catalogPagination");
  if (!paginationEl) return;

  if (totalPages <= 1) {
    paginationEl.innerHTML = "";
    return;
  }

  const buttons = Array.from({ length: totalPages }, (_, index) => {
    const pageNumber = index + 1;
    const activeClass = state.currentPage === pageNumber ? "active" : "";
    return `<button type="button" data-page="${pageNumber}" class="${activeClass}">${pageNumber}</button>`;
  }).join("");
  paginationEl.innerHTML = buttons;

  paginationEl.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.currentPage = Number(button.dataset.page);
      renderCatalog(document.querySelector("#catalogResults"));
      updateURLQuery({ ...state.filters, page: state.currentPage });
    });
  });
}

/* ========== Prodotto dettaglio ========== */
function initProductPage() {
  const params = getParams();
  const target = document.querySelector("#productDetail");
  if (!target) return;

  const product = PRODUCTS.find((item) => item.slug === params.slug);
  if (!product) {
    target.innerHTML = `
      <div class="empty-state">
        <h2>Prodotto non trovato</h2>
        <p>Il prodotto richiesto non è presente. Torna al <a href="prodotti.html">catalogo</a>.</p>
      </div>`;
    return;
  }

  renderProductDetail(product, target);
  renderRelatedProducts(product);
  initAccordionPanels();
  initVariantSelects(product);
  initGallery();
  initProductButtons(product);
}

function renderProductDetail(product, container) {
  const images = product.immagini && product.immagini.length
    ? product.immagini
    : ["/assets/img/placeholder.jpg"];

  const variantsHtml = product.varianti
    .map((variant, index) => {
      const options = variant.opzioni
        .map(
          (option, idx) =>
            `<option value="${option}" ${
              idx === 0 ? "selected" : ""
            }>${option}</option>`
        )
        .join("");
      return `
        <label>
          <span>${variant.nome}</span>
          <select name="variant-${index}">
            ${options}
          </select>
        </label>
      `;
    })
    .join("");

  const compatibilityList = product.compatibilita
    .map((item) => `<li>${item}</li>`)
    .join("");

  const ratingStars = `${product.rating} ★`;

  container.innerHTML = `
    <div class="product-layout">
      <section class="gallery" aria-label="Galleria immagini">
        <div class="gallery-main">
          <img src="${images[0]}" alt="${product.nome}" id="mainImage" />
        </div>
        <div class="gallery-thumbs" role="list">
          ${images
            .map(
              (img, index) =>
                `<img src="${img}" alt="Anteprima ${index + 1} di ${
                  product.nome
                }" data-gallery-thumb ${index === 0 ? "class=\"active\"" : ""} />`
            )
            .join("")}
        </div>
      </section>
      <section class="product-info">
        <div class="product-meta">
          ${getBadge(product)}
          <span class="pill pill-muted">${ratingStars}</span>
          ${getAvailabilityText(product)}
        </div>
        <h1>${product.nome}</h1>
        <div class="price">${formatPrice(product.prezzo)}</div>
        <p>${product.descrizione}</p>
        <div>
          <strong>Compatibilità:</strong>
          <ul>${compatibilityList}</ul>
        </div>
        <div class="pill pill-muted">SKU ${product.sku}</div>
        <div class="variants" id="variantSelectors">
          ${variantsHtml}
        </div>
        <div class="cta-buttons">
          <button id="addToOrder" class="btn btn-primary">Aggiungi all’ordine</button>
          <a id="whatsappBtn" class="btn btn-outline" target="_blank" rel="noopener">
            WhatsApp
          </a>
        </div>
        <div class="accordion" id="productAccordion">
          ${renderAccordionContent(product)}
        </div>
        <article>
          <h2>Descrizione estesa</h2>
          <p>Testo segnaposto: descrizione approfondita del prodotto, materiali utilizzati, processi di sigillatura e test, suggerimenti per l’installazione e precauzioni di sicurezza.</p>
        </article>
      </section>
    </div>
  `;
}

function renderAccordionContent(product) {
  if (product.tipo === "KIT") {
    return `
      ${createAccordionItem("includes", "Cosa include", product.include)}
      ${createAccordionItem(
        "tools",
        "Strumenti necessari",
        product.strumenti_necessari
      )}
      <div class="accordion-item">
        <button type="button" data-accordion-button aria-expanded="false" aria-controls="tutorial-panel">
          Difficoltà & Tutorial
          <span aria-hidden="true">+</span>
        </button>
        <div id="tutorial-panel" class="accordion-panel" role="region" aria-labelledby="tutorial">
          <p>Difficoltà segnaposto: ${getDifficultyText(
            product.difficolta_installazione
          )}. Inserire link a video o PDF tutorial.</p>
        </div>
      </div>
    `;
  }

  return `
    <div class="accordion-item">
      <button type="button" data-accordion-button aria-expanded="false" aria-controls="tempi-panel">
        Tempi di lavorazione
        <span aria-hidden="true">+</span>
      </button>
      <div id="tempi-panel" class="accordion-panel" role="region" aria-labelledby="tempi">
        <p>${product.tempi_lavorazione} stimati dalla conferma ordine. Comunicazione aggiornata via email/WhatsApp.</p>
      </div>
    </div>
    <div class="accordion-item">
      <button type="button" data-accordion-button aria-expanded="false" aria-controls="personalizzazione-panel">
        Opzioni personalizzazione
        <span aria-hidden="true">+</span>
      </button>
      <div id="personalizzazione-panel" class="accordion-panel" role="region" aria-labelledby="personalizzazione">
        <p>Segnaposto: finiture interne, colore angel eyes, eventuali DRL o modifiche estetiche aggiuntive.</p>
      </div>
    </div>
    <div class="accordion-item">
      <button type="button" data-accordion-button aria-expanded="false" aria-controls="omologazione-panel">
        Note omologazione
        <span aria-hidden="true">+</span>
      </button>
      <div id="omologazione-panel" class="accordion-panel" role="region" aria-labelledby="omologazione">
        <p>${product.note_omologazione}. Il cliente è responsabile di verificare normative locali e requisiti stradali.</p>
      </div>
    </div>
  `;
}

function createAccordionItem(id, title, entries) {
  const content = Array.isArray(entries)
    ? `<ul>${entries.map((item) => `<li>${item}</li>`).join("")}</ul>`
    : `<p>${entries}</p>`;
  return `
    <div class="accordion-item">
      <button type="button" data-accordion-button aria-expanded="false" aria-controls="${id}-panel" id="${id}">
        ${title}
        <span aria-hidden="true">+</span>
      </button>
      <div id="${id}-panel" class="accordion-panel" role="region" aria-labelledby="${id}">
        ${content}
      </div>
    </div>
  `;
}

function renderRelatedProducts(product) {
  const container = document.querySelector("#relatedProducts");
  if (!container) return;

  const related = PRODUCTS.filter(
    (item) =>
      item.id !== product.id &&
      (item.marca === product.marca ||
        item.modello === product.modello ||
        item.tags.some((tag) => product.tags.includes(tag)))
  )
    .slice(0, 4);

  if (!related.length) {
    container.innerHTML =
      "<p>Nessun prodotto correlato disponibile al momento.</p>";
    return;
  }

  container.innerHTML = related.map(renderProductCard).join("");
}

function initAccordionPanels() {
  const buttons = document.querySelectorAll(
    "#productAccordion [data-accordion-button]"
  );
  buttons.forEach((button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.classList.toggle("open");
      panel.style.maxHeight = panel.classList.contains("open")
        ? `${panel.scrollHeight}px`
        : 0;
    });
  });
}

function initVariantSelects(product) {
  const variantContainer = document.getElementById("variantSelectors");
  if (!variantContainer) return;

  variantContainer
    .querySelectorAll("select")
    .forEach((select, index) => {
      select.dataset.variantName = product.varianti[index].nome;
    });
}

function initGallery() {
  const mainImage = document.getElementById("mainImage");
  const thumbs = document.querySelectorAll("[data-gallery-thumb]");
  if (!mainImage || !thumbs.length) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      mainImage.src = thumb.src;
      mainImage.alt = thumb.alt;
      document
        .querySelectorAll("[data-gallery-thumb]")
        .forEach((img) => img.classList.remove("active"));
      thumb.classList.add("active");
    });
  });
}

function initProductButtons(product) {
  const addToOrder = document.getElementById("addToOrder");
  const whatsappBtn = document.getElementById("whatsappBtn");
  const variantSelects = document.querySelectorAll("#variantSelectors select");

  const updateWhatsAppLink = () => {
    const selectedVariants = Array.from(variantSelects)
      .map((select) => `${select.dataset.variantName}: ${select.value}`)
      .join(" | ");
    const message = `Richiesta info su ${product.nome} ${
      selectedVariants ? `(${selectedVariants})` : ""
    }`;
    whatsappBtn.href = `https://wa.me/${CONFIG.NUM_WHATSAPP}?text=${encodeURIComponent(
      message
    )}`;
  };

  updateWhatsAppLink();

  variantSelects.forEach((select) => {
    select.addEventListener("change", updateWhatsAppLink);
  });

  addToOrder?.addEventListener("click", () => {
    const query = new URLSearchParams({
      product: product.slug,
      tipo: product.tipo,
      variante: Array.from(variantSelects)
        .map((select) => `${select.dataset.variantName}:${select.value}`)
        .join(",")
    });
    window.location.href = `ordine.html?${query.toString()}`;
  });
}

/* ========== Ordine manuale ========== */
function initOrderPage() {
  const params = getParams();
  const form = document.querySelector("#orderForm");
  const productSelect = document.querySelector("#orderProduct");
  const variantSelect = document.querySelector("#orderVariant");
  const totalEl = document.querySelector("#orderTotal");
  const confirmation = document.querySelector("#orderConfirmation");
  const tipoField = document.querySelector("#orderTipo");

  if (!form || !productSelect) return;

  populateOrderProducts(productSelect);

  if (params.product) {
    productSelect.value = params.product;
    const productMatch = PRODUCTS.find((item) => item.slug === params.product);
    if (productMatch && tipoField) {
      tipoField.value = productMatch.tipo;
    }
    updateVariants(productSelect, variantSelect, params.variante);
  } else {
    updateVariants(productSelect, variantSelect);
  }

  if (params.tipo) {
    if (tipoField) tipoField.value = params.tipo;
  }

  form.querySelector("#orderName").value = params.nome || "";
  form.querySelector("#orderEmail").value = params.email || "";
  form.querySelector("#orderPhone").value = params.telefono || "";
  form.querySelector("#orderQuantity").value = params.quantita || 1;

  calculateTotal(productSelect, form.querySelector("#orderQuantity"), totalEl);

  productSelect.addEventListener("change", () => {
    const selectedProduct = PRODUCTS.find(
      (item) => item.slug === productSelect.value
    );
    if (tipoField && selectedProduct) {
      tipoField.value = selectedProduct.tipo;
    }
    updateVariants(productSelect, variantSelect);
    calculateTotal(
      productSelect,
      form.querySelector("#orderQuantity"),
      totalEl
    );
  });

  form.querySelector("#orderQuantity").addEventListener("input", () => {
    calculateTotal(
      productSelect,
      form.querySelector("#orderQuantity"),
      totalEl
    );
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const order = Object.fromEntries(formData.entries());
    const selectedProduct = PRODUCTS.find((item) => item.slug === order.prodotto);

    if (!selectedProduct) {
      showToast("Seleziona un prodotto valido.");
      return;
    }

    const quantity = Number(order.quantita) || 1;
    const total = selectedProduct.prezzo * quantity;
    const orderNumber = generateOrderNumber();
    const variantDisplay = order.variante || "Nessuna variante";

    saveOrder({
      orderNumber,
      createdAt: new Date().toISOString(),
      ...order,
      totale: total
    });

    const mailSubject = encodeURIComponent(
      `Richiesta ordine ${orderNumber} - ${order.nome}`
    );
    const mailBody = encodeURIComponent(
      `Ciao ${CONFIG.BRAND},%0D%0A%0D%0AVorrei confermare un ordine:%0D%0A` +
        `Numero ordine: ${orderNumber}%0D%0A` +
        `Prodotto: ${selectedProduct.nome}%0D%0A` +
        `Variante: ${variantDisplay}%0D%0A` +
        `Quantità: ${quantity}%0D%0A` +
        `Totale indicativo: ${formatPrice(total)}%0D%0A%0D%0A` +
        `Dati cliente:%0D%0A` +
        `Nome: ${order.nome}%0D%0A` +
        `Email: ${order.email}%0D%0A` +
        `Telefono: ${order.telefono}%0D%0A` +
        `Indirizzo: ${order.indirizzo || "Non indicato"}%0D%0A` +
        `Provincia e CAP: ${order.provinciaCap || "Non indicato"}%0D%0A%0D%0A` +
        `Note: ${order.note || "Nessuna"}%0D%0A%0D%0A` +
        `Grazie, resto in attesa di conferma.`
    );

    window.location.href = `mailto:${CONFIG.EMAIL_ORDINI}?subject=${mailSubject}&body=${mailBody}`;

    confirmation.querySelector(
      "[data-order-number]"
    ).textContent = orderNumber;
    confirmation.querySelector(
      "[data-order-total]"
    ).textContent = formatPrice(total);
    confirmation.classList.add("show");
    confirmation.querySelector(
      "[data-payment-link]"
    ).href = `pagamento.html?order=${orderNumber}&cognome=${encodeURIComponent(
      order.nome.split(" ").slice(-1)[0] || ""
    )}`;
  });
}

function populateOrderProducts(select) {
  PRODUCTS.forEach((product) => {
    const option = document.createElement("option");
    option.value = product.slug;
    option.textContent = `${product.nome} (${product.tipo})`;
    select.appendChild(option);
  });
}

function updateVariants(productSelect, variantSelect, variantParam = "") {
  if (!variantSelect) return;
  variantSelect.innerHTML = "";
  const product = PRODUCTS.find((item) => item.slug === productSelect.value);
  if (!product) return;
  const variantLabel = document.querySelector("#variantLabel");

  const variantString = variantParam
    ? decodeURIComponent(variantParam)
    : "";
  const variantFromParam = variantString.split(",")[0]?.split(":")[1] || "";

  if (!product.varianti || !product.varianti.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Nessuna variante disponibile";
    variantSelect.appendChild(opt);
    variantSelect.disabled = true;
    if (variantLabel) variantLabel.textContent = "Variante";
    return;
  }

  variantSelect.disabled = false;
  if (variantLabel) variantLabel.textContent = product.varianti[0].nome;

  product.varianti[0].opzioni?.forEach((option) => {
    const opt = document.createElement("option");
    opt.value = option;
    opt.textContent = option;
    if (
      (!variantFromParam && product.varianti[0].opzioni[0] === option) ||
      variantFromParam === option
    ) {
      opt.selected = true;
    }
    variantSelect.appendChild(opt);
  });
}

function calculateTotal(productSelect, quantityInput, target) {
  const product = PRODUCTS.find((item) => item.slug === productSelect.value);
  if (!product || !target) return;
  const qty = Number(quantityInput.value) || 1;
  const total = product.prezzo * qty;
  target.textContent = formatPrice(total);
}

function generateOrderNumber() {
  const now = new Date();
  const year = now.getFullYear();
  const sequence = Math.floor(100 + Math.random() * 900);
  return `ORD-${year}-${sequence}`;
}

function saveOrder(order) {
  const orders = JSON.parse(localStorage.getItem("aecOrders") || "[]");
  orders.push(order);
  localStorage.setItem("aecOrders", JSON.stringify(orders));
}

/* ========== Pagamento ========== */
function initPaymentPage() {
  const toggleBtn = document.querySelector("#togglePayment");
  const details = document.querySelector("#paymentDetails");
  const copyBtn = document.querySelector("#copyIban");
  const ibanSpan = document.querySelector("#ibanValue");
  const orderEl = document.querySelector("[data-payment-order]");
  const holderEl = document.querySelector("#paymentHolder");
  const bankEl = document.querySelector("#paymentBank");
  const params = getParams();

  if (holderEl) holderEl.textContent = CONFIG.INTESTATARIO;
  if (bankEl) bankEl.textContent = CONFIG.BANCA;
  if (ibanSpan) ibanSpan.textContent = CONFIG.IBAN;

  if (orderEl && params.order) {
    const causale = `${params.order}${params.cognome ? " - " + params.cognome : ""}`;
    orderEl.textContent = causale;
  }

  toggleBtn?.addEventListener("click", () => {
    details?.classList.toggle("show");
  });

  copyBtn?.addEventListener("click", () => {
    if (ibanSpan) copyToClipboard(CONFIG.IBAN);
  });
}

/* ========== FAQ ========== */
function initFaqPage() {
  const buttons = document.querySelectorAll(".faq-list [data-accordion-button]");
  buttons.forEach((button) => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      panel.classList.toggle("open");
      panel.style.maxHeight = panel.classList.contains("open")
        ? `${panel.scrollHeight}px`
        : 0;
    });
  });
}

/* ========== Contatti ========== */
function initContactPage() {
  const form = document.querySelector("#contactForm");
  const message = document.querySelector("#contactMessage");
  const whatsappLinks = document.querySelectorAll("[data-whatsapp-link]");
  const emailLink = document.querySelector("[data-email-link]");

  if (emailLink) {
    emailLink.href = `mailto:${CONFIG.EMAIL_INFO}`;
    emailLink.textContent = `Scrivi a ${CONFIG.EMAIL_INFO}`;
  }
  whatsappLinks.forEach((link) => {
    const text = link.dataset.whatsappText || "Ciao, vorrei info...";
    link.href = `https://wa.me/${CONFIG.NUM_WHATSAPP}?text=${encodeURIComponent(
      text
    )}`;
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    showToast("Messaggio inviato! Ti ricontatteremo al più presto.");
    form.reset();
    message?.classList.add("show");
  });
}

export { getParams, formatPrice, copyToClipboard };
