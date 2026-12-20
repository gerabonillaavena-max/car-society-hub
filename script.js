import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyC5_JCgWDmq6PTjHvb4h0c4bKVO_sKbiQg",
  authDomain: "car-society-hub.firebaseapp.com",
  projectId: "car-society-hub",
  storageBucket: "car-society-hub.firebasestorage.app",
  messagingSenderId: "612551909122",
  appId: "1:612551909122:web:9ccfa31ec751870d2fac1b",
  measurementId: "G-KC5ZXVQJQE"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export const founderUID = "z5c604IHNBUN3QomOXTTXdmYY3z2";

// REGISTRO
export async function registrarUsuario(email, password, username) {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  const user = credential.user;

  await updateProfile(user, {
    displayName: username
  });

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    displayName: username,
    email: email,
    status: "pending",
    createdAt: serverTimestamp()
  });

  return user;
}

// INICIAR SESIÓN
export async function iniciarSesion(email, password) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return credential.user;
}

// CERRAR SESIÓN
export async function cerrarSesion() {
  await signOut(auth);
}

// COMPROBAR ACCESO
export async function comprobarAcceso(user) {
  if (!user) return false;

  if (user.uid === founderUID) return true;

  const reference = doc(db, "users", user.uid);
  const userDocument = await getDoc(reference);

  if (!userDocument.exists()) return false;

  const status = userDocument.data().status;

  return status === "approved" || status === "admin";
}

// INTERFAZ DE REGISTRO E INICIO DE SESIÓN
const style = document.createElement("style");

style.textContent = `
.auth-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0,0,0,.86);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.auth-box {
  width: 100%;
  max-width: 390px;
  background: #111117;
  border: 1px solid #30243f;
  border-radius: 18px;
  padding: 25px;
  color: white;
  font-family: Arial, sans-serif;
}

.auth-box h2 {
  font-size: 23px;
  margin-bottom: 8px;
}

.auth-box p {
  color: #aaa;
  font-size: 13px;
  margin-bottom: 22px;
}

.auth-box input {
  display: block;
  width: 100%;
  padding: 14px;
  margin-bottom: 12px;
  border-radius: 9px;
  border: 1px solid #393342;
  background: #1b1b24;
  color: white;
  outline: none;
  font-size: 14px;
}

.auth-box input:focus {
  border-color: #8b45ff;
}

.auth-submit {
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 9px;
  background: #792cff;
  color: white;
  font-weight: bold;
  cursor: pointer;
  margin-top: 5px;
}

.auth-close {
  background: none;
  border: none;
  color: #aaa;
  font-size: 25px;
  float: right;
  cursor: pointer;
}

.auth-switch {
  display: block;
  text-align: center;
  margin-top: 18px;
  color: #b78aff;
  font-size: 13px;
  cursor: pointer;
}

.auth-error {
  color: #ff7777 !important;
  margin: 12px 0 !important;
  line-height: 1.4;
}
`;

document.head.appendChild(style);

function mostrarFormulario(tipo) {
  document.querySelector(".auth-overlay")?.remove();

  const esRegistro = tipo === "register";

  const overlay = document.createElement("div");
  overlay.className = "auth-overlay";

  overlay.innerHTML = `
    <div class="auth-box">
      <button class="auth-close" type="button">×</button>

      <h2>${esRegistro ? "Crear cuenta" : "Bienvenido de nuevo"}</h2>

      <p>
        ${esRegistro
          ? "Únete a la comunidad Car Society."
          : "Inicia sesión en Car Society Hub."}
      </p>

      <form id="authForm">
        ${esRegistro
          ? `<input id="username" type="text" placeholder="Nombre de usuario" maxlength="30" required>`
          : ""}

        <input id="email" type="email" placeholder="Correo electrónico" required>

        <input id="password" type="password" placeholder="Contraseña" minlength="6" required>

        <p class="auth-error" id="authError"></p>

        <button class="auth-submit" id="authSubmit" type="submit">
          ${esRegistro ? "CREAR CUENTA" : "INICIAR SESIÓN"}
        </button>
      </form>

      <span class="auth-switch">
        ${esRegistro
          ? "¿Ya tienes cuenta? Inicia sesión"
          : "¿No tienes cuenta? Crear cuenta"}
      </span>
    </div>
  `;

  document.body.appendChild(overlay);

  overlay.querySelector(".auth-close").addEventListener("click", () => {
    overlay.remove();
  });

  overlay.querySelector(".auth-switch").addEventListener("click", () => {
    mostrarFormulario(esRegistro ? "login" : "register");
  });

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) overlay.remove();
  });

  overlay.querySelector("#authForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = overlay.querySelector("#email").value.trim();
    const password = overlay.querySelector("#password").value;
    const username = esRegistro
      ? overlay.querySelector("#username").value.trim()
      : "";

    const errorElement = overlay.querySelector("#authError");
    const submitButton = overlay.querySelector("#authSubmit");

    errorElement.textContent = "";
    submitButton.disabled = true;
    submitButton.textContent = "PROCESANDO...";

    try {
      if (esRegistro) {
        if (username.length < 3) {
          throw new Error("El nombre debe tener al menos 3 caracteres.");
        }

        await registrarUsuario(email, password, username);

        alert("¡Cuenta creada! Tu cuenta está pendiente de aprobación.");
        overlay.remove();
        return;
      }

      const user = await iniciarSesion(email, password);
      const autorizado = await comprobarAcceso(user);

      if (!autorizado) {
        alert("Tu cuenta todavía está pendiente de aprobación.");
        return;
      }

      window.location.href = "chat.html";

    } catch (error) {
      console.error(error);

      const errores = {
        "auth/email-already-in-use": "Este correo ya está registrado.",
        "auth/invalid-email": "El correo no es válido.",
        "auth/weak-password": "La contraseña debe tener al menos 6 caracteres.",
        "auth/invalid-credential": "Correo o contraseña incorrectos.",
        "auth/network-request-failed": "Error de conexión. Revisa tu internet.",
        "permission-denied": "Firebase no permitió guardar los datos."
      };

      errorElement.textContent =
        errores[error.code] || error.message || "Ocurrió un error.";
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = esRegistro
        ? "CREAR CUENTA"
        : "INICIAR SESIÓN";
    }
  });
}

// BOTONES DE LA PANTALLA PRINCIPAL
document.getElementById("loginBtn")?.addEventListener("click", () => {
  mostrarFormulario("login");
});

document.getElementById("registerBtn")?.addEventListener("click", () => {
  mostrarFormulario("register");
});