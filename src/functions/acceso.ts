// ===== Acceso: iniciar y cerrar sesión =====

// Importa los tipos de datos y funciones necesarias para el manejo de sesiones y cuentas.
import { ResultadoOperacion } from "../types/tipos.js";
// Importa el estado compartido de la aplicación, que incluye la sesión actual.
import { sesion, cuentas } from "../services/estado.js";

// Credenciales ficticias del administrador para este proyecto académico.
const USUARIO_ADMIN = "admin";
const CLAVE_ADMIN = "admin123";

// Inicia la sesión de un cliente buscando su usuario y contraseña.
export function iniciarSesionCliente(usuario: string, contrasena: string): ResultadoOperacion {
  // Comprueba que los dos campos tengan información.
  if (usuario.trim() === "" || contrasena.trim() === "") {
    return { exito: false, mensaje: "Escriba su usuario y contraseña." };
  }

  // Busca una cuenta que coincida con las dos credenciales.
  const cuenta = cuentas.find(function (registro) {
    return registro.usuario.toLowerCase() === usuario.trim().toLowerCase()
      && registro.contrasena === contrasena.trim();
  });

  // Utiliza un mismo mensaje cuando las credenciales no coinciden.
  if (cuenta === undefined) {
    return { exito: false, mensaje: "Usuario o contraseña incorrectos." };
  }

  // Una cuenta inactiva no puede iniciar sesión.
  if (cuenta.estado !== "activa") {
    return { exito: false, mensaje: "La cuenta está inactiva. Acceso denegado." };
  }

  // Guarda la sesión del cliente y la cuenta a la que pertenece.
  sesion.rol = "cliente";
  sesion.cuentaId = cuenta.id;
  return { exito: true, mensaje: `Bienvenido(a), ${cuenta.titular}.` };
}

// Inicia la sesión de administrador si el usuario y la contraseña coinciden.
export function iniciarSesionAdministrador(usuario: string, contrasena: string): ResultadoOperacion {
  // Comprueba que los campos no estén vacíos.
  if (usuario.trim() === "" || contrasena.trim() === "") {
    return { exito: false, mensaje: "Escriba el usuario y la contraseña del administrador." };
  }

  // Compara las credenciales con las definidas para el administrador.
  if (usuario.trim() !== USUARIO_ADMIN || contrasena !== CLAVE_ADMIN) {
    return { exito: false, mensaje: "Usuario o contraseña incorrectos." };
  }

  // Guarda la sesión como administrador sin asociarla a una cuenta de cliente.
  sesion.rol = "administrador";
  sesion.cuentaId = null;
  return { exito: true, mensaje: "Sesión de administrador iniciada." };
}

// Cierra la sesión actual eliminando el rol y la cuenta seleccionados.
export function cerrarSesion(): void {
  sesion.rol = null;
  sesion.cuentaId = null;
}
