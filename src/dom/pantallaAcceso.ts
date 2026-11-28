// ===== Pantalla de acceso (cliente y administrador) =

//creamos la pantalla de acceso para que los usuarios puedan iniciar sesión como clientes o administradores. 
// Esta pantalla incluye formularios para ingresar el ID y PIN del cliente, así como el usuario y clave del administrador. 
// Se proporcionan funciones para limpiar los formularios, configurar los eventos de envío y manejar el inicio de sesión, 
// mostrando mensajes de éxito o error según corresponda.


// Importa las funciones que permiten iniciar sesión como cliente o administrador.
import { iniciarSesionCliente, iniciarSesionAdministrador } from "../functions/acceso.js";
// Importa las funciones para buscar elementos, mostrar avisos y obtener formularios.
import { el, mostrarAviso, obtenerEntrada, obtenerFormulario } from "./utilidades.js";

// Limpia los dos formularios de acceso.
export function limpiarFormulariosAcceso(): void {
  obtenerFormulario("form-acceso-cliente").reset();
  obtenerFormulario("form-acceso-admin").reset();
}

// Configura los eventos de inicio de sesión.
export function configurarAcceso(alIniciarSesion: () => void): void {
  // Formulario de acceso del cliente.
  el("form-acceso-cliente").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const usuario = obtenerEntrada("acceso-usuario-cliente").value;
    const contrasena = obtenerEntrada("acceso-contrasena-cliente").value;
    const resultado = iniciarSesionCliente(usuario, contrasena);

    mostrarAviso(resultado.mensaje, resultado.exito);

    if (resultado.exito) {
      limpiarFormulariosAcceso();
      alIniciarSesion();
    } else {
      obtenerEntrada("acceso-contrasena-cliente").value = "";
    }
  });

  // Formulario de acceso del administrador.
  el("form-acceso-admin").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const resultado = iniciarSesionAdministrador(
      obtenerEntrada("acceso-usuario").value,
      obtenerEntrada("acceso-clave").value
    );

    mostrarAviso(resultado.mensaje, resultado.exito);

    if (resultado.exito) {
      limpiarFormulariosAcceso();
      alIniciarSesion();
    } else {
      obtenerEntrada("acceso-clave").value = "";
    }
  });
}
