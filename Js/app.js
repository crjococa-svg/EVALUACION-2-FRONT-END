// Variables Globales
let carritoActual = [];
let historialPedidos = JSON.parse(localStorage.getItem("historial")) || [];

// Lista de productos inicial por defecto (si no existe en localStorage)
let listaProductos = JSON.parse(localStorage.getItem("productos")) || [
    { id: 1, nombre: "Espresso", precio: 1500 },
    { id: 2, nombre: "Capuccino", precio: 2500 },
    { id: 3, nombre: "Muffin", precio: 1800 }
];

if(!localStorage.getItem("productos")) {
    localStorage.setItem("productos", JSON.stringify(listaProductos));
}

document.addEventListener("DOMContentLoaded", () => {
    fetch("components/nav.html")
        .then(res => res.text())
        .then(html => {
            document.getElementById("nav-container").innerHTML = html;
        });
    loadPage("inicio");
});

// 2. Navegación Dinámica
function loadPage(page) {
    fetch(`pages/${page}.html`)
        .then(res => res.text())
        .then(html => {
            document.getElementById("content-main").innerHTML = html;
            if(page === "pedidos") {
                renderSelectProductos();
                initPedidoEvents();
            }
            if(page === "historial") renderHistorial();
            if(page === "productos") renderAdminProductos();

            const navbarCollapse = document.getElementById("navbarNav");
            if (navbarCollapse && navbarCollapse.classList.contains("show")) {
                navbarCollapse.classList.remove("show");
            }
        });
}

function renderSelectProductos() {
    const select = document.getElementById("producto");
    if(!select) return;

    select.innerHTML = '<option value="">Seleccione un producto...</option>';
    listaProductos.forEach(prod => {
        select.innerHTML += `<option value="${prod.nombre}" data-precio="${prod.precio}">${prod.nombre} ($${prod.precio})</option>`;
    });
}

function renderAdminProductos() {
    const tbody = document.getElementById("tabla-admin-productos");
    if(!tbody) return;

    tbody.innerHTML = '';
    listaProductos.forEach(prod => {
        tbody.innerHTML += `
            <tr>
                <td>${prod.nombre}</td>
                <td>$${prod.precio}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="eliminarProductoDelCatalogo(${prod.id})">Eliminar</button>
                </td>
            </tr>`;
    });
}

function guardarProducto(e) {
    e.preventDefault();
    const nombre = document.getElementById("nuevo-nombre").value.trim();
    const precio = parseInt(document.getElementById("nuevo-precio").value);

    if(!nombre || precio < 1) return alert("Datos de producto inválidos");

    const nuevoProd = {
        id: Date.now(),
        nombre: nombre,
        precio: precio
    };

    listaProductos.push(nuevoProd);
    localStorage.setItem("productos", JSON.stringify(listaProductos));
    document.getElementById("form-admin-productos").reset();
    renderAdminProductos();
    alert("Producto agregado correctamente.");
}

function eliminarProductoDelCatalogo(id) {
    if(confirm("¿Estás seguro de eliminar este producto? No aparecerá en nuevos pedidos.")) {
        listaProductos = listaProductos.filter(prod => prod.id !== id);
        localStorage.setItem("productos", JSON.stringify(listaProductos));
        renderAdminProductos();
    }
}

function initPedidoEvents() {
    const form = document.getElementById("form-pedido");
    if(!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const select = document.getElementById("producto");
        const cantidad = parseInt(document.getElementById("cantidad").value);
        if(!select.value || cantidad < 1) return alert("Datos inválidos");

        const nuevoItem = {
            id: Date.now(),
            nombre: select.value,
            precio: parseInt(select.options[select.selectedIndex].dataset.precio),
            cantidad: cantidad
        };

        carritoActual.push(nuevoItem);
        renderTablaPedido();
    });
}

function renderTablaPedido() {
    const tbody = document.getElementById("tabla-resumen");
    if(!tbody) return;
    tbody.innerHTML = '';
    let total = 0;

    carritoActual.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        tbody.innerHTML += `
            <tr>
                <td>${item.nombre}</td>
                <td>${item.cantidad}</td>
                <td>$${subtotal}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="eliminarItem(${item.id})">Eliminar</button>
                </td>
            </tr>`;
    });
    document.getElementById("total-pedido").innerText = total;
}

function eliminarItem(id) {
    carritoActual = carritoActual.filter(item => item.id !== id);
    renderTablaPedido();
}

function finalizarPedido() {
    if(carritoActual.length === 0) return alert("El pedido está vacío");

    const pedidoFinal = {
        id: historialPedidos.length + 1,
        items: [...carritoActual],
        total: carritoActual.reduce((acc, item) => acc + (item.precio * item.cantidad), 0),
        estado: 'Pendiente',
        fecha: new Date().toLocaleString()
    };

    historialPedidos.push(pedidoFinal);
    localStorage.setItem("historial", JSON.stringify(historialPedidos));
    carritoActual = [];
    alert("¡Pedido registrado con éxito!");
    loadPage("historial");
}

function renderHistorial() {
    const container = document.getElementById("content-main");
    let html = '<h2>Historial de Pedidos</h2><div class="list-group">';
    [...historialPedidos].reverse().forEach(p => {
        html += `
            <div class="list-group-item mb-2 shadow-sm">
                <div class="d-flex w-100 justify-content-between">
                    <h5 class="mb-1">Pedido #${p.id}</h5>
                    <small>${p.fecha}</small>
                </div>
                <p class="mb-1">Total: <strong>$${p.total}</strong> | Estado: <span class="badge bg-warning text-dark">${p.estado}</span></p>
            </div>`;
    });
    html += '</div>';
    container.innerHTML = html;
}