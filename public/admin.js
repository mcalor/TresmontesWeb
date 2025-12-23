import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, onSnapshot, query, where } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 1. TU CONFIGURACIÓN (Pégala aquí de nuevo)
const firebaseConfig = {
    apiKey: "AIzaSyDRcEZCKIzwtqppKrb0tGkD9u7rXApVu1A",
    authDomain: "authservice-f133c.firebaseapp.com",
    databaseURL: "https://authservice-f133c-default-rtdb.firebaseio.com",
    projectId: "authservice-f133c",
    storageBucket: "authservice-f133c.firebasestorage.app",
    messagingSenderId: "794996652440",
    appId: "1:794996652440:web:39ae2afc496300ef2593ed"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// 2. VERIFICAR SESIÓN (Protección básica)
const nombreUsuario = sessionStorage.getItem("userName");
if (!nombreUsuario) {
    window.location.href = "index.html"; // Si no hay usuario, devolver al login
} else {
    document.getElementById("txtNombreUsuario").innerText = "Admin: " + nombreUsuario;
}

// 3. LOGOUT
document.getElementById("btnLogout").addEventListener("click", () => {
    signOut(auth).then(() => {
        sessionStorage.clear();
        window.location.href = "index.html";
    });
});

// 4. LÓGICA DE TIEMPO REAL (La Magia) 📡
// Solo queremos ver a los EMPLEADOS en la lista
const q = query(collection(db, "usuarios"), where("rol", "==", "EMPLEADO"));

// onSnapshot se ejecuta CADA VEZ que alguien cambia en la base de datos
onSnapshot(q, (snapshot) => {
    
    let total = 0;
    let entregados = 0;
    let pendientes = 0;
    
    // Limpiamos la tabla antes de llenarla de nuevo
    const tabla = document.getElementById("tablaUsuarios");
    tabla.innerHTML = ""; 

    snapshot.forEach((doc) => {
        const user = doc.data();
        total++;

        // A. Cálculos matemáticos
        if (user.entregado) {
            entregados++;
        } else {
            pendientes++;
        }

        // B. Dibujar Fila en la Tabla
        const fila = `
            <tr>
                <td>
                    <span class="status-badge ${user.entregado ? 'status-ok' : 'status-pending'}">
                        ${user.entregado ? 'RETIRADO ✅' : 'PENDIENTE ⏳'}
                    </span>
                </td>
                <td>${user.nombre} ${user.apellido}</td>
                <td>${user.rut}</td>
                <td>${user.contrato}</td>
            </tr>
        `;
        tabla.innerHTML += fila;
    });

    // C. Actualizar Tarjetas de Arriba
    document.getElementById("lblTotal").innerText = total;
    document.getElementById("lblEntregados").innerText = entregados;
    document.getElementById("lblPendientes").innerText = pendientes;

    console.log("Datos actualizados en tiempo real");
});