import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, query, where, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 1. TU CONFIGURACIÓN (PÉGALA AQUÍ)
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

// 2. VERIFICAR SESIÓN
const nombreUsuario = sessionStorage.getItem("userName");
if (!nombreUsuario) {
    window.location.href = "index.html";
} else {
    document.getElementById("txtNombreEmpleado").innerText = nombreUsuario;
}

// 3. LOGOUT
document.getElementById("btnLogout").addEventListener("click", () => {
    signOut(auth).then(() => {
        sessionStorage.clear();
        window.location.href = "index.html";
    });
});

// 4. LÓGICA PRINCIPAL: GENERAR QR Y ESCUCHAR CAMBIOS
// Buscamos al usuario por el nombre guardado en sesión
const q = query(collection(db, "usuarios"), where("nombre", "==", nombreUsuario));

// Escuchamos en tiempo real
onSnapshot(q, (snapshot) => {
    if (!snapshot.empty) {
        const data = snapshot.docs[0].data();
        
        // A. Mostrar Textos Informativos
        const textoCaja = data.contrato === "INDEFINIDO" ? "🎁 CAJA PREMIUM" : "📦 CAJA ESTÁNDAR";
        document.getElementById("lblTipoCaja").innerText = textoCaja;
        document.getElementById("lblContrato").innerText = `Contrato: ${data.contrato}`;

        // B. Generar el QR (Solo si no existe aún, para que no parpadee)
        const divQR = document.getElementById("contenedorQR");
        if (divQR.innerHTML === "") {
            // Esta función viene de la librería que importamos en el HTML
            new QRCode(divQR, {
                text: data.rut,       // EL DATO QUE CONTIENE EL QR (RUT)
                width: 180,
                height: 180,
                colorDark : "#000000",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
        }

        // C. Actualizar colores según estado (Entregado vs Pendiente)
        actualizarEstadoVisual(data.entregado);
    }
});

function actualizarEstadoVisual(esEntregado) {
    const box = document.getElementById("boxEstado");
    const qrContainer = document.getElementById("contenedorQR");

    if (esEntregado) {
        // MODO ENTREGADO
        box.innerText = "✅ BENEFICIO YA RETIRADO";
        box.style.backgroundColor = "#d4edda"; // Verde claro
        box.style.color = "#155724";           // Verde oscuro
        
        // Hacemos el QR borroso para indicar que ya no sirve
        qrContainer.style.opacity = "0.2"; 
    } else {
        // MODO PENDIENTE
        box.innerText = "⏳ PENDIENTE DE RETIRO";
        box.style.backgroundColor = "#fff3cd"; // Amarillo claro
        box.style.color = "#856404";           // Amarillo oscuro
        
        // QR Totalmente visible
        qrContainer.style.opacity = "1.0";
    }

    // ... (Tus imports y configuración de Firebase van arriba igual que antes) ...

// ... (Toda la lógica de búsqueda y confirmación que ya tenías) ...

// ==========================================
// 🎥 LÓGICA DEL ESCÁNER WEB (CÁMARA)
// ==========================================

function onScanSuccess(decodedText, decodedResult) {
    // Esta función corre cuando el escáner LEE ALGO
    console.log(`Código escaneado: ${decodedText}`);
    
    // 1. Ponemos el texto (RUT) en el input
    document.getElementById('txtRutBusqueda').value = decodedText;
    
    // 2. Simulamos clic en el botón BUSCAR automáticamente
    document.getElementById('btnBuscar').click();

    // 3. (Opcional) Detener cámara tras éxito para no gastar batería
    // html5QrcodeScanner.clear(); 
}

function onScanFailure(error) {
    // Si falla o está buscando, no hacemos nada para no llenar la consola
    // console.warn(`Error de escaneo: ${error}`);
}

// Inicializamos el escáner en el div con id "reader"
let html5QrcodeScanner = new Html5QrcodeScanner(
  "reader",
  { fps: 10, qrbox: { width: 250, height: 250 } },
  /* verbose= */ false
);

html5QrcodeScanner.render(onScanSuccess, onScanFailure);
}