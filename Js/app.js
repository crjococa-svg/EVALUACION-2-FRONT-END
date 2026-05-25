// Variables Globales 
let carritoActual = [];
let historialPedidos = JSON.parse(localStorage.getItem("historial")) || [];

// 1. Inicialización y Carga de Componentes con fetch() 
document.addEventListener("DOMContentLoaded", () => {
    fetch("components/nav.html").then(res => res.text()).then(html => document.getElementById("nav-container").innerHTML = html);
    loadPage("inicio");
});

// 2. Navegación Dinámica 
function loadPage(page) {
    fetch(`pages/${page}.html`)
        .then(res => res.text())
        .then(html => {
            document.getElementById("content-main").innerHTML = html;
            if(page === "pedidos") initPedidoEvents();
            if(page === "historial") renderHistorial();
        });
}

// 3. Lógica de Negocio: Gestión de Pedidos 
function initPedidoEvents() {
    const form = document.getElementById("form-pedido");
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const select = document.getElementById("producto");
        const cantidad = parseInt(document.getElementById("cantidad").value);
        
        // Validación 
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
                    <button class="btn btn-danger btn-sm" onclick="eliminarDelCarrito(${item.id})">
                        🗑️ Eliminar
                    </button>
                </td>
            </tr>`;
    });
    document.getElementById("total-pedido").innerText = total;
}

// función para eliminar un producto individual del carrito actual
function eliminarDelCarrito(id) {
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