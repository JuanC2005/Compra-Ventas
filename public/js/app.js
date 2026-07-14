function navigateTo(path) {
  window.location.hash = path;
}

function updateNav() {
  const isAuth = isAuthenticated();
  const admin = isAdmin();
  document.querySelectorAll('.nav-guest-only').forEach(el => el.style.display = isAuth ? 'none' : '');
  document.querySelectorAll('.nav-auth-only').forEach(el => el.style.display = isAuth ? '' : 'none');
  document.querySelectorAll('.nav-client-only').forEach(el => el.style.display = (isAuth && !admin) ? '' : 'none');
  document.querySelectorAll('.nav-admin-only').forEach(el => el.style.display = admin ? '' : 'none');
}

function router() {
  const hash = window.location.hash.slice(1) || '/';
  const main = document.getElementById('mainContent');

  if (hash.startsWith('/producto/')) {
    const id = hash.split('/')[2];
    renderProductDetail(id);
  } else if (hash.startsWith('/orden/')) {
    if (!isAuthenticated()) { window.location.hash = '#/login'; return; }
    const id = hash.split('/')[2];
    renderOrderDetail(id);
  } else if (hash.startsWith('/admin/productos/nuevo')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    renderProductForm();
  } else if (hash.startsWith('/admin/productos/editar/')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    const id = hash.split('/')[4];
    renderProductForm(id);
  } else if (hash.startsWith('/admin/productos')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    renderAdminProducts();
  } else if (hash.startsWith('/admin/ordenes')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    renderAdminOrders();
  } else if (hash.startsWith('/admin/usuarios')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    renderAdminUsers();
  } else if (hash.startsWith('/admin/categorias')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    renderAdminCategories();
  } else if (hash.startsWith('/admin')) {
    if (!isAdmin()) { window.location.hash = '#/'; return; }
    renderAdminDashboard();
  } else if (hash === '/login') {
    renderLogin();
  } else if (hash === '/register') {
    renderRegister();
  } else if (hash === '/carrito') {
    if (!isAuthenticated()) { window.location.hash = '#/login'; return; }
    renderCart();
  } else if (hash === '/mis-ordenes') {
    if (!isAuthenticated()) { window.location.hash = '#/login'; return; }
    renderMyOrders();
  } else {
    renderCatalog();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  updateNav();

  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('navMenu').classList.toggle('show');
  });

  document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateNav();
    window.location.hash = '#/';
  });

  window.addEventListener('hashchange', () => {
    document.getElementById('navMenu').classList.remove('show');
    router();
  });

  router();
});
