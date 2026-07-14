async function renderAdminDashboard() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando dashboard...</div>';

  try {
    const data = await apiRequest('/admin/dashboard');
    const { stats, lowStock } = data;

    main.innerHTML = `
      <div class="admin-header">
        <h1>Dashboard</h1>
        <div>
          <a href="#/admin/productos" class="btn btn-primary btn-sm">Productos</a>
          <a href="#/admin/ordenes" class="btn btn-primary btn-sm">Órdenes</a>
          <a href="#/admin/usuarios" class="btn btn-primary btn-sm">Usuarios</a>
          <a href="#/admin/categorias" class="btn btn-primary btn-sm">Categorías</a>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card"><h3>Ventas Hoy</h3><div class="value">$${Number(stats.todaySales).toFixed(2)}</div></div>
        <div class="stat-card"><h3>Ventas del Mes</h3><div class="value">$${Number(stats.monthSales).toFixed(2)}</div></div>
        <div class="stat-card"><h3>Órdenes Totales</h3><div class="value">${stats.totalOrders}</div></div>
        <div class="stat-card"><h3>Usuarios</h3><div class="value">${stats.totalUsers}</div></div>
        <div class="stat-card"><h3>Productos</h3><div class="value">${stats.totalProducts}</div></div>
      </div>

      <h2 style="margin-bottom:0.5rem">Productos con Stock Bajo</h2>
      ${lowStock.length === 0 ? '<p style="color:#999">Sin productos con stock bajo</p>' : `
      <table class="table">
        <thead><tr><th>Producto</th><th>Categoría</th><th>Stock</th><th>Acción</th></tr></thead>
        <tbody>
          ${lowStock.map(p => `
            <tr>
              <td>${p.name}</td>
              <td>${p.category_name}</td>
              <td style="color:${p.stock === 0 ? 'red' : 'orange'};font-weight:600">${p.stock}</td>
              <td><a href="#/admin/productos/editar/${p.id}" class="btn btn-sm btn-secondary">Editar</a></td>
            </tr>
          `).join('')}
        </tbody>
      </table>`}

      <h2 style="margin:1rem 0 0.5rem">Últimas Órdenes</h2>
      ${renderOrdersTable(data.recentOrders)}
    `;
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderAdminProducts() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando productos...</div>';

  try {
    const data = await apiRequest('/admin/products');
    main.innerHTML = `
      <div class="admin-header">
        <h1>Productos</h1>
        <a href="#/admin/productos/nuevo" class="btn btn-primary">+ Nuevo Producto</a>
      </div>
      <table class="table">
        <thead><tr><th>ID</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          ${data.products.map(p => `
            <tr>
              <td>${p.id}</td>
              <td>${p.name}</td>
              <td>${p.category_name}</td>
              <td>$${Number(p.price).toFixed(2)}</td>
              <td>${p.stock}</td>
              <td>${p.status === 'active' ? 'Activo' : 'Inactivo'}</td>
              <td>
                <a href="#/admin/productos/editar/${p.id}" class="btn btn-sm btn-secondary">Editar</a>
                <button class="btn btn-sm btn-danger delete-product" data-id="${p.id}">Eliminar</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    document.querySelectorAll('.delete-product').forEach(btn => {
      btn.addEventListener('click', async function() {
        if (!confirm('¿Desactivar este producto?')) return;
        try {
          await apiRequest(`/admin/products/${this.dataset.id}`, { method: 'DELETE' });
          renderAdminProducts();
        } catch (err) { alert(err.message); }
      });
    });
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderProductForm(id) {
  const isEdit = !!id;
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando...</div>';

  let product = {};
  let categories = [];

  try {
    if (isEdit) product = await apiRequest(`/products/${id}`);
    categories = await apiRequest('/admin/categories');

    main.innerHTML = `
      <a href="#/admin/productos" class="btn btn-secondary btn-sm" style="margin-bottom:1rem">&larr; Volver</a>
      <div class="auth-form" style="max-width:600px">
        <h2>${isEdit ? 'Editar Producto' : 'Nuevo Producto'}</h2>
        <div id="formAlert"></div>
        <form id="productForm">
          <div class="form-group">
            <label>Categoría</label>
            <select class="form-control" id="pfCategory" required>
              <option value="">Seleccionar...</option>
              ${categories.map(c => `<option value="${c.id}" ${c.id == product.category_id ? 'selected' : ''}>${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Nombre</label>
            <input type="text" class="form-control" id="pfName" value="${product.name || ''}" required>
          </div>
          <div class="form-group">
            <label>Descripción</label>
            <textarea class="form-control" id="pfDescription" rows="3">${product.description || ''}</textarea>
          </div>
          <div class="form-group">
            <label>Precio ($)</label>
            <input type="number" step="0.01" class="form-control" id="pfPrice" value="${product.price || ''}" required>
          </div>
          <div class="form-group">
            <label>Stock</label>
            <input type="number" class="form-control" id="pfStock" value="${product.stock || 0}" required>
          </div>
          <div class="form-group">
            <label>URL de Imagen (o sube un archivo)</label>
            <input type="url" class="form-control" id="pfImageUrl" value="${product.image_url && product.image_type === 'url' ? product.image_url : ''}" placeholder="https://...">
          </div>
          <div class="form-group">
            <label>Subir Imagen</label>
            <input type="file" class="form-control" id="pfImage" accept="image/*">
          </div>
          ${isEdit ? `
          <div class="form-group">
            <label>Estado</label>
            <select class="form-control" id="pfStatus">
              <option value="active" ${product.status === 'active' ? 'selected' : ''}>Activo</option>
              <option value="inactive" ${product.status === 'inactive' ? 'selected' : ''}>Inactivo</option>
            </select>
          </div>` : ''}
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar Cambios' : 'Crear Producto'}</button>
        </form>
      </div>
    `;

    document.getElementById('productForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertDiv = document.getElementById('formAlert');
      const formData = new FormData();
      formData.append('category_id', document.getElementById('pfCategory').value);
      formData.append('name', document.getElementById('pfName').value);
      formData.append('description', document.getElementById('pfDescription').value);
      formData.append('price', document.getElementById('pfPrice').value);
      formData.append('stock', document.getElementById('pfStock').value);

      const imageUrl = document.getElementById('pfImageUrl').value;
      const imageFile = document.getElementById('pfImage').files[0];

      if (isEdit) {
        if (document.getElementById('pfStatus').value) formData.append('status', document.getElementById('pfStatus').value);
        if (imageFile) {
          formData.append('image', imageFile);
        } else if (imageUrl) {
          formData.append('image_url', imageUrl);
          formData.append('image_type', 'url');
        }
        try {
          await apiRequest(`/admin/products/${id}`, {
            method: 'PUT',
            headers: {},
            body: formData
          });
          window.location.hash = '#/admin/productos';
        } catch (err) { alertDiv.innerHTML = `<div class="alert alert-error">${err.message}</div>`; }
      } else {
        if (imageFile) {
          formData.append('image', imageFile);
        } else if (imageUrl) {
          formData.append('image_url', imageUrl);
          formData.append('image_type', 'url');
        }
        try {
          await apiRequest('/admin/products', {
            method: 'POST',
            headers: {},
            body: formData
          });
          window.location.hash = '#/admin/productos';
        } catch (err) { alertDiv.innerHTML = `<div class="alert alert-error">${err.message}</div>`; }
      }
    });

  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderAdminOrders() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando órdenes...</div>';

  try {
    const data = await apiRequest('/admin/orders');
    main.innerHTML = `
      <div class="admin-header">
        <h1>Órdenes</h1>
      </div>
      ${renderOrdersTable(data.orders, true)}
    `;
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

function renderOrdersTable(orders, showActions = false) {
  if (!orders || orders.length === 0) return '<p style="color:#999">Sin órdenes</p>';

  const statusLabels = { pending: 'Pendiente', paid: 'Pagada', shipped: 'Enviada', delivered: 'Entregada', cancelled: 'Cancelada' };

  return `
    <table class="table">
      <thead><tr><th>#</th><th>Cliente</th><th>Total</th><th>Estado</th><th>Fecha</th>${showActions ? '<th>Acción</th>' : ''}</tr></thead>
      <tbody>
        ${orders.map(o => `
          <tr>
            <td>${o.id}</td>
            <td>${o.user_name || 'N/A'}</td>
            <td>$${Number(o.total).toFixed(2)}</td>
            <td><span class="order-status status-${o.status}">${statusLabels[o.status] || o.status}</span></td>
            <td>${new Date(o.created_at).toLocaleDateString()}</td>
            ${showActions ? `<td>
              <select class="form-control order-status-select" data-id="${o.id}" style="width:auto;display:inline">
                ${Object.entries(statusLabels).map(([k,v]) => `<option value="${k}" ${k === o.status ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
            </td>` : ''}
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

async function renderAdminUsers() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando usuarios...</div>';

  try {
    const users = await apiRequest('/admin/users');
    main.innerHTML = `
      <div class="admin-header">
        <h1>Usuarios</h1>
      </div>
      <table class="table">
        <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th><th>Registro</th></tr></thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td>${u.id}</td>
              <td>${u.name}</td>
              <td>${u.email}</td>
              <td>${u.role === 'admin' ? 'Administrador' : 'Cliente'}</td>
              <td>${new Date(u.created_at).toLocaleDateString()}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderAdminCategories() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando categorías...</div>';

  try {
    const categories = await apiRequest('/admin/categories');
    main.innerHTML = `
      <div class="admin-header">
        <h1>Categorías</h1>
        <button class="btn btn-primary" id="newCategoryBtn">+ Nueva Categoría</button>
      </div>
      <table class="table">
        <thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          ${categories.map(c => `
            <tr>
              <td>${c.id}</td>
              <td>${c.name}</td>
              <td>${c.description || '-'}</td>
              <td>${c.status === 'active' ? 'Activa' : 'Inactiva'}</td>
              <td>
                <button class="btn btn-sm btn-secondary edit-category" data-id="${c.id}" data-name="${c.name}" data-desc="${c.description || ''}">Editar</button>
                <button class="btn btn-sm btn-danger delete-category" data-id="${c.id}">Desactivar</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="modal" id="categoryModal">
        <div class="modal-content">
          <h3 id="modalTitle">Nueva Categoría</h3>
          <form id="categoryForm">
            <div class="form-group">
              <label>Nombre</label>
              <input type="text" class="form-control" id="catName" required>
            </div>
            <div class="form-group">
              <label>Descripción</label>
              <textarea class="form-control" id="catDesc" rows="2"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Guardar</button>
            <button type="button" class="btn btn-secondary" id="closeModalBtn">Cancelar</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('newCategoryBtn').addEventListener('click', () => openCategoryModal());
    document.getElementById('closeModalBtn').addEventListener('click', () => document.getElementById('categoryModal').classList.remove('show'));
    document.getElementById('categoryModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.target.classList.remove('show');
    });

    document.querySelectorAll('.edit-category').forEach(btn => {
      btn.addEventListener('click', () => openCategoryModal(btn.dataset.id, btn.dataset.name, btn.dataset.desc));
    });

    document.querySelectorAll('.delete-category').forEach(btn => {
      btn.addEventListener('click', async function() {
        if (!confirm('¿Desactivar esta categoría?')) return;
        try {
          await apiRequest(`/admin/categories/${this.dataset.id}`, { method: 'DELETE' });
          renderAdminCategories();
        } catch (err) { alert(err.message); }
      });
    });

    document.getElementById('categoryForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = e.target.dataset.editId;
      const body = {
        name: document.getElementById('catName').value,
        description: document.getElementById('catDesc').value
      };
      try {
        if (id) {
          await apiRequest(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) });
        } else {
          await apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(body) });
        }
        document.getElementById('categoryModal').classList.remove('show');
        renderAdminCategories();
      } catch (err) { alert(err.message); }
    });

  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

function openCategoryModal(id, name, desc) {
  const modal = document.getElementById('categoryModal');
  const form = document.getElementById('categoryForm');
  document.getElementById('modalTitle').textContent = id ? 'Editar Categoría' : 'Nueva Categoría';
  document.getElementById('catName').value = name || '';
  document.getElementById('catDesc').value = desc || '';
  form.dataset.editId = id || '';
  modal.classList.add('show');
}
