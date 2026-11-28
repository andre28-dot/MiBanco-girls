
// ===== Administracion de cuentas (solo administrador) =====

// Importamos los tipos que necesitamos para trabajar con las cuentas y los resultados
import { Cuenta, EstadoCuenta, ResultadoOperacion } from "../types/tipos.js";

// Importamos el arreglo donde se guardan todas las cuentas
import { cuentas } from "../services/estado.js";

// Importamos la funcion que comprueba si el usuario actual es administrador
import { esAdministrador } from "./permisos.js";

// Importamos la funcion que permite buscar una cuenta por su ID
import { buscarCuentaPorId } from "./consultaCuentas.js";

// Importamos las funciones que revisan que los datos ingresados sean validos
import {
  redondearADosDecimales,
  validarContrasena,
  validarSaldoInicial,
  validarTitular,
  validarUsuario,
} from "./validaciones.js";

// Guardamos un mensaje para cuando alguien que no es administrador intente realizar una accion
const SIN_PERMISO: ResultadoOperacion = {
  exito: false,
  mensaje: "Esta acción es solo para el administrador.",
};

// Genera el siguiente ID usando el numero mayor de las cuentas existentes
function generarIdCuenta(): number {
  // Iniciamos el numero mayor en cero
  let mayor = 0;

  // Recorremos todas las cuentas para encontrar el ID mas alto
  for (const cuenta of cuentas) {
    if (cuenta.id > mayor) {
      mayor = cuenta.id;
    }
  }

  // Retornamos el numero mayor mas uno para asignarlo a la nueva cuenta
  return mayor + 1;
}

// Comprueba que el nombre de usuario no este asignado a otra cuenta
function usuarioDisponible(usuario: string, cuentaIdExcluir?: number): boolean {
  // Buscamos si existe otra cuenta que tenga el mismo nombre de usuario
  return !cuentas.some(function (cuenta) {
    // Comparamos los usuarios sin importar mayusculas o minusculas
    // Tambien evitamos comparar la cuenta que estamos modificando
    return cuenta.usuario.toLowerCase() === usuario.trim().toLowerCase()
      && cuenta.id !== cuentaIdExcluir;
  });
}

// Registra una cuenta nueva con usuario y contraseña propios
export function registrarCuenta(
  titular: string,
  usuario: string,
  contrasena: string,
  saldoInicial: number,
  estado: EstadoCuenta
): ResultadoOperacion {

  // Verificamos que solamente el administrador pueda registrar cuentas
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  // Revisamos que todos los datos ingresados cumplan con las validaciones
  const revisiones = [
    validarTitular(titular),
    validarUsuario(usuario),
    validarContrasena(contrasena),
    validarSaldoInicial(saldoInicial),
  ];

  // Recorremos las revisiones para comprobar si algun dato tiene errores
  for (const revision of revisiones) {
    if (!revision.exito) {
      // Si una validacion falla retornamos el mensaje de error
      return revision;
    }
  }

  // Comprobamos que el nombre de usuario no este registrado en otra cuenta
  if (!usuarioDisponible(usuario)) {
    return { exito: false, mensaje: "Ese nombre de usuario ya está registrado." };
  }

  // Creamos el objeto con los datos de la nueva cuenta
  const nueva: Cuenta = {
    id: generarIdCuenta(),
    titular: titular.trim(),
    usuario: usuario.trim(),
    contrasena: contrasena.trim(),
    estado: estado,
    saldo: redondearADosDecimales(saldoInicial),
  };

  // Agregamos la nueva cuenta al arreglo de cuentas
  cuentas.push(nueva);

  // Retornamos un mensaje indicando que la cuenta fue registrada correctamente
  return { exito: true, mensaje: `Cuenta ${nueva.id} registrada para ${nueva.titular}.` };
}

// Modifica el titular y las credenciales de una cuenta
// Si la contraseña queda vacia se conserva la que ya tenia
export function modificarCuenta(
  cuentaId: number,
  titular: string,
  usuario: string,
  contrasena: string
): ResultadoOperacion {

  // Verificamos que solamente el administrador pueda modificar cuentas
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  // Buscamos la cuenta que se desea modificar usando su ID
  const cuenta = buscarCuentaPorId(cuentaId);

  // Comprobamos que la cuenta exista
  if (cuenta === undefined) {
    return { exito: false, mensaje: "La cuenta no existe." };
  }

  // Validamos que el nombre del titular sea correcto
  const revisionTitular = validarTitular(titular);

  if (!revisionTitular.exito) {
    return revisionTitular;
  }

  // Validamos que el nombre de usuario sea correcto
  const revisionUsuario = validarUsuario(usuario);

  if (!revisionUsuario.exito) {
    return revisionUsuario;
  }

  // Comprobamos que el usuario no pertenezca a otra cuenta
  if (!usuarioDisponible(usuario, cuentaId)) {
    return { exito: false, mensaje: "Ese nombre de usuario ya está registrado en otra cuenta." };
  }

  // Verificamos si se escribio una nueva contraseña
  if (contrasena.trim() !== "") {

    // Revisamos que la nueva contraseña cumpla con las condiciones
    const revisionContrasena = validarContrasena(contrasena);

    if (!revisionContrasena.exito) {
      return revisionContrasena;
    }

    // Actualizamos la contraseña de la cuenta
    cuenta.contrasena = contrasena.trim();
  }

  // Actualizamos el nombre del titular y el nombre de usuario
  cuenta.titular = titular.trim();
  cuenta.usuario = usuario.trim();

  // Retornamos un mensaje indicando que la cuenta fue actualizada
  return { exito: true, mensaje: `Cuenta ${cuenta.id} actualizada.` };
}

// Cambia el estado de una cuenta entre activa e inactiva
export function cambiarEstadoCuenta(cuentaId: number, nuevoEstado: EstadoCuenta): ResultadoOperacion {

  // Verificamos que solamente el administrador pueda cambiar el estado
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  // Buscamos la cuenta que se desea modificar
  const cuenta = buscarCuentaPorId(cuentaId);

  // Comprobamos que la cuenta exista
  if (cuenta === undefined) {
    return { exito: false, mensaje: "La cuenta no existe." };
  }

  // Revisamos si la cuenta ya tiene el estado que se quiere asignar
  if (cuenta.estado === nuevoEstado) {
    return { exito: false, mensaje: `La cuenta ya está ${nuevoEstado}.` };
  }

  // Actualizamos el estado de la cuenta
  cuenta.estado = nuevoEstado;

  // Retornamos un mensaje indicando que el estado fue cambiado
  return { exito: true, mensaje: `La cuenta ${cuenta.id} ahora está ${nuevoEstado}.` };
}

// Elimina una cuenta del arreglo y permite esta accion solamente al administrador
export function eliminarCuenta(cuentaId: number): ResultadoOperacion {

  // Verificamos que solamente el administrador pueda eliminar cuentas
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  // Buscamos la posicion de la cuenta que se desea eliminar
  const indice = cuentas.findIndex(function (cuenta) {
    return cuenta.id === cuentaId;
  });

  // Comprobamos si encontramos la cuenta
  if (indice === -1) {
    return { exito: false, mensaje: "La cuenta no existe." };
  }

  // Eliminamos la cuenta del arreglo usando la posicion que encontramos
  cuentas.splice(indice, 1);

  // Retornamos un mensaje indicando que la cuenta fue eliminada correctamente
  return { exito: true, mensaje: `La cuenta ${cuentaId} fue eliminada correctamente.` };
}


