function renderLogin() {
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="auth-form">
      <h2>Iniciar Sesión</h2>
      <div id="authAlert"></div>
      <form id="loginForm">
        <div class="form-group">
          <label>Email</label>
          <input type="email" class="form-control" id="loginEmail" required>
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" class="form-control" id="loginPassword" required>
        </div>
        <button type="submit" class="btn btn-primary">Ingresar</button>
      </form>
      <p style="text-align:center;margin-top:1rem">
        ¿No tienes cuenta? <a href="#/register" style="color:#e91e63">Regístrate</a>
      </p>
    </div>
  `;

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const alertDiv = document.getElementById('authAlert');

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      updateNav();
      window.location.hash = isAdmin() ? '#/admin' : '#/';
    } catch (err) {
      alertDiv.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  });
}

function renderRegister() {
  const main = document.getElementById('mainContent');
  main.innerHTML = `
    <div class="auth-form">
      <h2>Crear Cuenta</h2>
      <div id="authAlert"></div>
      <form id="registerForm">
        <div class="form-group">
          <label>Nombre</label>
          <input type="text" class="form-control" id="regName" required>
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" class="form-control" id="regEmail" required>
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" class="form-control" id="regPassword" minlength="6" required>
        </div>
        <button type="submit" class="btn btn-primary">Registrarse</button>
      </form>
      <p style="text-align:center;margin-top:1rem">
        ¿Ya tienes cuenta? <a href="#/login" style="color:#e91e63">Inicia Sesión</a>
      </p>
    </div>
  `;

  document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const alertDiv = document.getElementById('authAlert');

    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      updateNav();
      window.location.hash = '#/';
    } catch (err) {
      alertDiv.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
    }
  });
}
