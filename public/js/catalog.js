let catalogPage = 1;
let catalogCategory = '';
let catalogSearch = '';
let currentProduct = null;

async function renderCatalog() {
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <h1 style="margin-bottom:1.5rem">Catálogo de Productos</h1>
    <div class="search-bar">
      <input type="text" id="searchInput" placeholder="Buscar productos..." value="${catalogSearch}">
      <select id="categoryFilter">
        <option value="">Todas las categorías</option>
      </select>
      <button class="btn btn-primary" id="searchBtn">Buscar</button>
    </div>
    <div id="productGrid" class="grid"></div>
    <div id="catalogPagination" class="pagination"></div>
  `;

  loadCategories();
  document.getElementById('searchBtn').addEventListener('click', () => {
    catalogSearch = document.getElementById('searchInput').value;
    catalogCategory = document.getElementById('categoryFilter').value;
    catalogPage = 1;
    loadProducts();
  });
  document.getElementById('searchInput').addEventListener('keyup', (e) => {
    if (e.key === 'Enter') document.getElementById('searchBtn').click();
  });

  await loadProducts();
}

async function loadCategories() {
  try {
    const cats = await apiRequest('/products/categories');
    const select = document.getElementById('categoryFilter');
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = c.name;
      if (c.id == catalogCategory) opt.selected = true;
      select.appendChild(opt);
    });
  } catch (err) { /* ignore */ }
}

async function loadProducts() {
  const grid = document.getElementById('productGrid');
  const pagination = document.getElementById('catalogPagination');
  grid.innerHTML = '<div class="loading">Cargando productos...</div>';

  try {
    const params = new URLSearchParams({ page: catalogPage, limit: 12 });
    if (catalogCategory) params.set('category', catalogCategory);
    if (catalogSearch) params.set('search', catalogSearch);

    const data = await apiRequest(`/products?${params}`);
    const totalPages = Math.ceil(data.total / 12);

    if (data.products.length === 0) {
      grid.innerHTML = '<p style="text-align:center;padding:3rem;color:#999">No se encontraron productos</p>';
      pagination.innerHTML = '';
      return;
    }

    grid.innerHTML = data.products.map(p => `
      <div class="card" onclick="navigateTo('/producto/${p.id}')">
        <img src="${p.image_url || 'https://via.placeholder.com/300x200?text=Sin+Imagen'}" alt="${p.name}" class="card-img" onerror="this.src='https://via.placeholder.com/300x200?text=Sin+Imagen'">
        <div class="card-body">
          <h3 class="card-title">${p.name}</h3>
          <div class="card-text">${p.category_name}</div>
          <div class="card-price">$${Number(p.price).toFixed(2)}</div>
        </div>
      </div>
    `).join('');

    pagination.innerHTML = '';
    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement('button');
      btn.textContent = i;
      btn.className = i === catalogPage ? 'active' : '';
      btn.addEventListener('click', () => {
        catalogPage = i;
        loadProducts();
        window.scrollTo(0, 0);
      });
      pagination.appendChild(btn);
    }
  } catch (err) {
    grid.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderProductDetail(id) {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando producto...</div>';

  try {
    const p = await apiRequest(`/products/${id}`);
    main.innerHTML = `
      <a href="#/" class="btn btn-secondary btn-sm" style="margin-bottom:1rem">&larr; Volver al catálogo</a>
      <div class="product-detail">
        <img src="${p.image_url || 'https://via.placeholder.com/400x400?text=Sin+Imagen'}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/400x400?text=Sin+Imagen'">
        <div class="product-info">
          <h1>${p.name}</h1>
          <div style="color:#666">${p.category_name}</div>
          <div class="price">$${Number(p.price).toFixed(2)}</div>
          <div class="stock">${p.stock > 0 ? `Stock disponible: ${p.stock} unidades` : 'Producto agotado'}</div>
          <p class="description">${p.description || 'Sin descripción'}</p>
          <div style="margin-top:1rem">
            <label>Cantidad:</label>
            <input type="number" id="detailQty" value="1" min="1" max="${p.stock}" class="form-control" style="width:80px;display:inline;margin-left:0.5rem">
          </div>
          <button class="btn btn-primary" id="addToCartBtn" style="margin-top:1rem" ${p.stock === 0 ? 'disabled' : ''}>
            ${p.stock > 0 ? 'Agregar al Carrito' : 'Agotado'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('addToCartBtn').addEventListener('click', async () => {
      if (!isAuthenticated()) {
        window.location.hash = '#/login';
        return;
      }
      const qty = parseInt(document.getElementById('detailQty').value) || 1;
      try {
        await apiRequest('/cart', {
          method: 'POST',
          body: JSON.stringify({ product_id: id, quantity: qty })
        });
        alert('Producto agregado al carrito');
      } catch (err) {
        alert(err.message);
      }
    });
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}
