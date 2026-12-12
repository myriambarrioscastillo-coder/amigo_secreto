const state = {
  gifts: [],
  dolarValor: null,
  favorites: new Set(JSON.parse(localStorage.getItem("amigoSecretoFavs") || "[]")),
  onlyFavorites: false,
};

const els = {
  grid: document.getElementById("gifts-grid"),
  resultsCount: document.getElementById("results-count"),
  search: document.getElementById("search-input"),
  store: document.getElementById("store-select"),
  category: document.getElementById("category-select"),
  sort: document.getElementById("sort-select"),
  priceRange: document.getElementById("price-range"),
  priceLabel: document.getElementById("price-range-label"),
  btnReset: document.getElementById("btn-reset"),
  btnFavs: document.getElementById("btn-favoritos"),
  favCount: document.getElementById("fav-count"),
  viewModeLabel: document.getElementById("view-mode-label"),
  usdValue: document.getElementById("usd-value"),
  budgetUsd: document.getElementById("budget-usd"),
  ufValue: document.getElementById("uf-value"),
  apiDate: document.getElementById("api-date"),
  apiError: document.getElementById("api-error"),
};

const formatCLP = (amount) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);

async function loadIndicators() {
  try {
    const response = await fetch("https://mindicador.cl/api");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();

    state.dolarValor = data.dolar?.valor || null;
    const ufValor = data.uf?.valor || null;

    els.usdValue.textContent = state.dolarValor ? formatCLP(state.dolarValor) : "No disponible";
    els.ufValue.textContent = ufValor ? formatCLP(ufValor) : "No disponible";
    els.budgetUsd.textContent = state.dolarValor
      ? `US$ ${(20000 / state.dolarValor).toFixed(2)}`
      : "No disponible";

    const fecha = data.fecha ? new Date(data.fecha).toLocaleDateString("es-CL") : "Hoy";
    els.apiDate.textContent = fecha;
    els.apiError.classList.add("hidden");
  } catch (err) {
    els.usdValue.textContent = "Sin conexión";
    els.ufValue.textContent = "Sin conexión";
    els.budgetUsd.textContent = "—";
    els.apiDate.textContent = "Error";
    els.apiError.textContent = `No se pudo consultar mindicador.cl/api (${err.message}). El catálogo sigue funcionando normalmente.`;
    els.apiError.classList.remove("hidden");
  }
}

async function loadGifts() {
  try {
    let response = await fetch("data/regalos.json");
    if (!response.ok) {
      response = await fetch("regalos.json");
    }
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    state.gifts = await response.json();
    populateFilters();
    render();
  } catch (err) {
    els.grid.innerHTML = `<div class="empty-state">Error al cargar el catálogo: ${err.message}</div>`;
  }
}

function populateFilters() {
  const stores = [...new Set(state.gifts.map((g) => g.tienda))].sort();
  stores.forEach((store) => {
    const opt = document.createElement("option");
    opt.value = store;
    opt.textContent = store;
    els.store.appendChild(opt);
  });

  const categories = [...new Set(state.gifts.map((g) => g.categoria))].sort();
  categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    els.category.appendChild(opt);
  });
}

function getFilteredGifts() {
  const query = els.search.value.trim().toLowerCase();
  const store = els.store.value;
  const category = els.category.value;
  const maxPrice = Number(els.priceRange.value);
  const sortBy = els.sort.value;

  let list = state.gifts.filter((g) => {
    if (state.onlyFavorites && !state.favorites.has(g.id)) return false;
    if (g.precio_clp > maxPrice) return false;
    if (store !== "todas" && g.tienda !== store) return false;
    if (category !== "todas" && g.categoria !== category) return false;
    if (query) {
      const haystack = `${g.nombre} ${g.descripcion} ${g.tienda} ${g.etiquetas.join(" ")}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  if (sortBy === "precio-asc") {
    list.sort((a, b) => a.precio_clp - b.precio_clp);
  } else if (sortBy === "precio-desc") {
    list.sort((a, b) => b.precio_clp - a.precio_clp);
  } else if (sortBy === "nombre-asc") {
    list.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }

  return list;
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
  } else {
    state.favorites.add(id);
  }
  localStorage.setItem("amigoSecretoFavs", JSON.stringify([...state.favorites]));
  render();
}

const categoryImages = {
  "Hogar y Deco": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=75",
  "Tecnología": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=75",
  "Juegos y Libros": "https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=600&q=75",
  "Accesorios y Moda": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=75",
  "Belleza y Autocuidado": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=75",
  "Gourmet y Café": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=75",
};

const fallbackImg =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220"><rect width="400" height="220" fill="#e2e8f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="18">Regalo Amigo Secreto</text></svg>`
  );

function getGiftImage(item) {
  return item.imagen || categoryImages[item.categoria] || fallbackImg;
}

function render() {
  els.favCount.textContent = state.favorites.size;
  els.btnFavs.classList.toggle("active", state.onlyFavorites);
  els.viewModeLabel.classList.toggle("hidden", !state.onlyFavorites);

  const items = getFilteredGifts();
  els.resultsCount.textContent = `Mostrando ${items.length} de ${state.gifts.length} regalos`;

  if (items.length === 0) {
    els.grid.innerHTML = `
      <div class="empty-state">
        <p>No se encontraron regalos con esos filtros.</p>
      </div>
    `;
    return;
  }

  els.grid.innerHTML = items
    .map((item) => {
      const isFav = state.favorites.has(item.id);
      const usdText = state.dolarValor
        ? `≈ US$ ${(item.precio_clp / state.dolarValor).toFixed(2)}`
        : "";
      const tagsHtml = item.etiquetas
        .map((t) => `<span class="tag">#${t}</span>`)
        .join("");

      return `
        <article class="card">
          <div class="card-img-wrap">
            <img
              class="card-img"
              src="${getGiftImage(item)}"
              alt="${item.nombre}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${fallbackImg}';"
            />
          </div>
          <div class="card-body">
            <div>
              <div class="card-top">
                <span class="store-tag">${item.tienda}</span>
                <span class="cat-tag">${item.categoria}</span>
              </div>
              <h2>${item.nombre}</h2>
              <p class="card-desc">${item.descripcion}</p>
            </div>
            <div>
              <div class="tags-row">${tagsHtml}</div>
              <div class="card-footer">
                <div>
                  <span class="price">${formatCLP(item.precio_clp)}</span>
                  ${usdText ? `<span class="price-usd">${usdText}</span>` : ""}
                </div>
                <div class="card-actions">
                  <button
                    class="btn-heart ${isFav ? "saved" : ""}"
                    type="button"
                    data-id="${item.id}"
                    title="Guardar en Mi Lista"
                  >
                    ${isFav ? "♥" : "♡"}
                  </button>
                  <a class="btn-link" href="${item.url}" target="_blank" rel="noopener noreferrer">
                    Ver tienda
                  </a>
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

els.grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn-heart");
  if (!btn) return;
  toggleFavorite(Number(btn.dataset.id));
});

[els.search, els.store, els.category, els.sort].forEach((el) => {
  el.addEventListener("input", render);
});

els.priceRange.addEventListener("input", () => {
  els.priceLabel.textContent = formatCLP(Number(els.priceRange.value));
  render();
});

els.btnReset.addEventListener("click", () => {
  els.search.value = "";
  els.store.value = "todas";
  els.category.value = "todas";
  els.sort.value = "precio-asc";
  els.priceRange.value = "20000";
  els.priceLabel.textContent = "$20.000";
  state.onlyFavorites = false;
  render();
});

els.btnFavs.addEventListener("click", () => {
  state.onlyFavorites = !state.onlyFavorites;
  render();
});

(async function init() {
  await loadIndicators();
  await loadGifts();
})();
