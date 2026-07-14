async function renderCart() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando carrito...</div>';

  try {
    const items = await apiRequest('/cart');
    if (items.length === 0) {
      main.innerHTML = `
        <h1 style="margin-bottom:1rem">Carrito de Compras</h1>
        <p style="text-align:center;padding:3rem;color:#999">Tu carrito está vacío</p>
        <div style="text-align:center"><a href="#/" class="btn btn-primary">Ver Catálogo</a></div>
      `;
      return;
    }

    const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);

    main.innerHTML = `
      <h1 style="margin-bottom:1.5rem">Carrito de Compras</h1>
      <ul class="cart-items" id="cartList">
        ${items.map(i => `
          <li class="cart-item" data-id="${i.id}">
            <img src="${i.image_url || 'https://via.placeholder.com/80?text=No+Img'}" alt="${i.name}" onerror="this.src='https://via.placeholder.com/80?text=No+Img'">
            <div class="cart-item-info">
              <h4>${i.name}</h4>
              <div>$${Number(i.price).toFixed(2)} c/u</div>
            </div>
            <input type="number" class="cart-qty" value="${i.quantity}" min="1" max="${i.stock}" data-id="${i.id}">
            <div style="font-weight:700;min-width:80px;text-align:right">$${(i.price * i.quantity).toFixed(2)}</div>
            <button class="btn btn-danger btn-sm remove-cart-item" data-id="${i.id}">&times;</button>
          </li>
        `).join('')}
      </ul>
      <div class="cart-total">Total: $${total.toFixed(2)}</div>
      <div style="text-align:right;margin-top:1rem">
        <a href="#/" class="btn btn-secondary" style="margin-right:0.5rem">Seguir Comprando</a>
        <button class="btn btn-primary" id="checkoutBtn">Pagar Ahora</button>
      </div>
    `;

    document.querySelectorAll('.cart-qty').forEach(input => {
      input.addEventListener('change', async function() {
        try {
          await apiRequest(`/cart/${this.dataset.id}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity: parseInt(this.value) || 1 })
          });
          renderCart();
        } catch (err) { alert(err.message); }
      });
    });

    document.querySelectorAll('.remove-cart-item').forEach(btn => {
      btn.addEventListener('click', async function() {
        try {
          await apiRequest(`/cart/${this.dataset.id}`, { method: 'DELETE' });
          renderCart();
        } catch (err) { alert(err.message); }
      });
    });

    document.getElementById('checkoutBtn').addEventListener('click', async () => {
      try {
        const order = await apiRequest('/orders', { method: 'POST' });
        alert(`Orden #${order.id} creada exitosamente`);
        window.location.hash = '#/mis-ordenes';
      } catch (err) { alert(err.message); }
    });

  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderMyOrders() {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando órdenes...</div>';

  try {
    const orders = await apiRequest('/orders');
    if (orders.length === 0) {
      main.innerHTML = `
        <h1 style="margin-bottom:1rem">Mis Órdenes</h1>
        <p style="text-align:center;padding:3rem;color:#999">No tienes órdenes aún</p>
        <div style="text-align:center"><a href="#/" class="btn btn-primary">Ver Catálogo</a></div>
      `;
      return;
    }

    main.innerHTML = `
      <h1 style="margin-bottom:1.5rem">Mis Órdenes</h1>
      ${orders.map(o => `
        <div class="order-card">
          <div class="order-header">
            <span><strong>Orden #${o.id}</strong> — ${new Date(o.created_at).toLocaleDateString()}</span>
            <span class="order-status status-${o.status}">${o.status}</span>
          </div>
          <div>Total: <strong>$${Number(o.total).toFixed(2)}</strong></div>
          <a href="#/orden/${o.id}" class="btn btn-sm btn-secondary" style="margin-top:0.5rem">Ver Detalle</a>
        </div>
      `).join('')}
    `;
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}

async function renderOrderDetail(id) {
  const main = document.getElementById('mainContent');
  main.innerHTML = '<div class="loading">Cargando orden...</div>';

  try {
    const order = await apiRequest(`/orders/${id}`);
    const statusLabels = { pending: 'Pendiente', paid: 'Pagada', shipped: 'Enviada', delivered: 'Entregada', cancelled: 'Cancelada' };

    main.innerHTML = `
      <a href="#/mis-ordenes" class="btn btn-secondary btn-sm" style="margin-bottom:1rem">&larr; Mis Órdenes</a>
      <div class="order-card">
        <div class="order-header">
          <span><strong>Orden #${order.id}</strong></span>
          <span class="order-status status-${order.status}">${statusLabels[order.status] || order.status}</span>
        </div>
        <p>Fecha: ${new Date(order.created_at).toLocaleDateString()}</p>
        <hr style="margin:0.5rem 0">
        <table class="table">
          <thead><tr><th>Producto</th><th>Cant</th><th>Precio</th><th>Subtotal</th></tr></thead>
          <tbody>
            ${order.items.map(i => `
              <tr>
                <td>${i.name}</td>
                <td>${i.quantity}</td>
                <td>$${Number(i.price).toFixed(2)}</td>
                <td>$${(i.quantity * i.price).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="text-align:right;font-size:1.3rem;font-weight:700;margin-top:1rem">Total: $${Number(order.total).toFixed(2)}</div>
      </div>
    `;
  } catch (err) {
    main.innerHTML = `<div class="alert alert-error">${err.message}</div>`;
  }
}
