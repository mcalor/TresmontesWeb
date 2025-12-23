import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, query, where, getDocs, updateDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// 1. TU CONFIGURACIÓN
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

// Variables globales
let idDocumentoEncontrado = ""; 
let emailUsuarioEncontrado = "";

// 2. LOGOUT
document.getElementById("btnLogout").addEventListener("click", () => {
    signOut(auth).then(() => {
        sessionStorage.clear();
        window.location.href = "index.html";
    });
});

// 3. BUSCAR EMPLEADO POR RUT
const btnBuscar = document.getElementById("btnBuscar");
const txtRut = document.getElementById("txtRutBusqueda");
const card = document.getElementById("cardResultado");

btnBuscar.addEventListener("click", async () => {
    const rut = txtRut.value.trim();
    if(rut === "") return;

    const textoOriginal = btnBuscar.innerText;
    btnBuscar.innerText = "BUSCANDO...";
    
    // Consulta a Firestore
    const q = query(collection(db, "usuarios"), where("rut", "==", rut));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
        // ENCONTRADO
        const documento = snapshot.docs[0];
        const datos = documento.data();
        
        idDocumentoEncontrado = documento.id; 

        // Mostrar datos
        card.style.display = "block";
        document.getElementById("lblNombre").innerText = `${datos.nombre} ${datos.apellido}`;
        
        const lblCaja = document.getElementById("lblCaja");
        if (datos.contrato === "INDEFINIDO") {
            lblCaja.innerText = "🎁 CAJA PREMIUM";
            lblCaja.style.color = "#2A9D8F";
        } else {
            lblCaja.innerText = "📦 CAJA ESTÁNDAR";
            lblCaja.style.color = "#E9C46A";
        }

        actualizarEstadoVisual(datos.entregado);

    } else {
        alert("RUT no encontrado");
        card.style.display = "none";
    }
    btnBuscar.innerText = textoOriginal;
});

// 4. CONFIRMAR ENTREGA
const btnConfirmar = document.getElementById("btnConfirmar");

btnConfirmar.addEventListener("click", async () => {
    try {
        if (!idDocumentoEncontrado) return;

        btnConfirmar.innerText = "PROCESANDO...";
        btnConfirmar.disabled = true;

        const docRef = doc(db, "usuarios", idDocumentoEncontrado);

        await updateDoc(docRef, {
            entregado: true
        });

        alert("✅ ¡Entrega Registrada con Éxito!");
        actualizarEstadoVisual(true);

    } catch (error) {
        console.error(error);
        alert("Error al guardar: " + error.message);
        btnConfirmar.innerText = "REINTENTAR";
        btnConfirmar.disabled = false;
    }
});

// Función auxiliar (Cierre correcto de llave aquí)
function actualizarEstadoVisual(estaEntregado) {
    const lblEstado = document.getElementById("lblEstado");
    const btn = document.getElementById("btnConfirmar");

    if (estaEntregado) {
        lblEstado.innerText = "YA RETIRADO ✅";
        lblEstado.style.color = "red";
        btn.innerText = "YA ENTREGADO";
        btn.disabled = true;
        btn.style.backgroundColor = "#ccc";
    } else {
        lblEstado.innerText = "PENDIENTE ⏳";
        lblEstado.style.color = "#E76F51";
        btn.innerText = "CONFIRMAR ENTREGA";
        btn.disabled = false;
        btn.style.backgroundColor = "#2A9D8F";
    }
} 
// <--- ¡AQUÍ ESTABA EL ERROR! Faltaba cerrar esta llave antes de poner el código de abajo

// ==========================================
// 🎥 LÓGICA DEL ESCÁNER WEB (AHORA SÍ FUNCIONARÁ)
// ==========================================

function onScanSuccess(decodedText, decodedResult) {
    console.log(`Código escaneado: ${decodedText}`);
    
    // Poner el texto en el input
    document.getElementById('txtRutBusqueda').value = decodedText;
    
    // Clic automático en buscar
    document.getElementById('btnBuscar').click();
    
    // Opcional: pausar escáner tras éxito
    // html5QrcodeScanner.clear(); 
}

function onScanFailure(error) {
    // Se mantiene vacío para limpiar consola
}

// INICIAR CÁMARA
// Esto buscará el <div id="reader"> y pondrá la cámara dentro
let html5QrcodeScanner = new Html5QrcodeScanner(
  "reader", 
  { fps: 10, qrbox: { width: 250, height: 250 } }, 
  false
);

html5QrcodeScanner.render(onScanSuccess, onScanFailure);