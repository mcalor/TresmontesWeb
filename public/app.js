// 1. IMPORTAMOS LIBRERÍAS (CDN)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 2. TU CONFIGURACIÓN
const firebaseConfig = {
  apiKey: "AIzaSyDRcEZCKIzwtqppKrb0tGkD9u7rXApVu1A",
  authDomain: "authservice-f133c.firebaseapp.com",
  databaseURL: "https://authservice-f133c-default-rtdb.firebaseio.com",
  projectId: "authservice-f133c",
  storageBucket: "authservice-f133c.firebasestorage.app",
  messagingSenderId: "794996652440",
  appId: "1:794996652440:web:39ae2afc496300ef2593ed"
};

// 3. INICIALIZAR FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// 4. REFERENCIAS HTML
const btnGoogle = document.getElementById('btnIngresarGoogle');
const btnRut = document.getElementById('btnIngresarRut');
const inputRut = document.getElementById('txtRut');
const inputClave = document.getElementById('txtClave');

// ==========================================
// A. LÓGICA DE LOGIN CON GOOGLE
// ==========================================
btnGoogle.addEventListener('click', async () => {
    try {
        const textoOriginal = btnGoogle.innerHTML;
        btnGoogle.innerText = "VERIFICANDO...";
        
        // Login con Google
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const email = user.email;

        console.log("Intento de login con:", email);

        // Consultar Base de Datos
        const q = query(collection(db, "usuarios"), where("email", "==", email));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            // Usuario Encontrado
            const usuarioData = querySnapshot.docs[0].data();
            
            // Guardar Sesión
            sessionStorage.setItem("userRole", usuarioData.rol);
            sessionStorage.setItem("userName", usuarioData.nombre);

            alert(`✅ BIENVENIDO/A: ${usuarioData.nombre}`);

            // Redireccionar
            redirigirUsuario(usuarioData.rol);
            
        } else {
            // Usuario No Encontrado
            alert("⛔ Tu correo no está en la nómina de Tresmontes.");
            await signOut(auth);
            btnGoogle.innerHTML = textoOriginal;
        }

    } catch (error) {
        console.error("Error Google:", error);
        if (error.code === 'auth/popup-closed-by-user') {
            alert("Cancelaste el inicio de sesión.");
        } else {
            alert("Error: " + error.message);
        }
        btnGoogle.innerText = "INGRESAR CON GOOGLE";
    }
});

// ==========================================
// B. LÓGICA DE LOGIN CON RUT
// ==========================================
btnRut.addEventListener('click', async () => {
    
    const rutIngresado = inputRut.value.trim();
    const claveIngresada = inputClave.value.trim();

    if (rutIngresado === "" || claveIngresada === "") {
        alert("Completa el RUT y la Contraseña.");
        return;
    }

    try {
        const textoOriginal = btnRut.innerText;
        btnRut.innerText = "BUSCANDO...";
        btnRut.disabled = true;

        // Buscar por RUT en Firestore
        const q = query(collection(db, "usuarios"), where("rut", "==", rutIngresado));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const usuarioData = querySnapshot.docs[0].data();

            // Verificar Contraseña
            if (usuarioData.clave === claveIngresada) {
                console.log("Login RUT exitoso");
                
                sessionStorage.setItem("userRole", usuarioData.rol);
                sessionStorage.setItem("userName", usuarioData.nombre);
                
                redirigirUsuario(usuarioData.rol);

            } else {
                alert("⛔ Contraseña incorrecta.");
                btnRut.innerText = textoOriginal;
                btnRut.disabled = false;
            }

        } else {
            alert("⚠️ RUT no encontrado.");
            btnRut.innerText = textoOriginal;
            btnRut.disabled = false;
        }

    } catch (error) {
        console.error("Error RUT:", error);
        alert("Error de conexión.");
        btnRut.innerText = "INGRESAR CON RUT";
        btnRut.disabled = false;
    }
});

// ==========================================
// C. FUNCIÓN AUXILIAR DE REDIRECCIÓN
// ==========================================
function redirigirUsuario(rol) {
    if (rol === "ADMIN") {
        window.location.href = "admin.html";
    } else if (rol === "GUARDIA") {
        window.location.href = "guardia.html";
    } else {
        window.location.href = "empleado.html";
    }
}