// ===== Administración de cuentas (solo administrador) =====

import { Cuenta, EstadoCuenta, ResultadoOperacion } from "../types/tipos.js";
import { cuentas } from "../services/estado.js";
import { esAdministrador } from "./permisos.js";
import { buscarCuentaPorId } from "./consultaCuentas.js";
import {
  redondearADosDecimales,
  validarContrasena,
  validarSaldoInicial,
  validarTitular,
  validarUsuario,
} from "./validaciones.js";

const SIN_PERMISO: ResultadoOperacion = {
  exito: false,
  mensaje: "Esta acción es solo para el administrador.",
};

// Genera el siguiente ID usando el número mayor de las cuentas existentes.
function generarIdCuenta(): number {
  let mayor = 0;
  for (const cuenta of cuentas) {
    if (cuenta.id > mayor) {
      mayor = cuenta.id;
    }
  }
  return mayor + 1;
}

// Comprueba que el nombre de usuario no esté asignado a otra cuenta.
function usuarioDisponible(usuario: string, cuentaIdExcluir?: number): boolean {
  return !cuentas.some(function (cuenta) {
    return cuenta.usuario.toLowerCase() === usuario.trim().toLowerCase()
      && cuenta.id !== cuentaIdExcluir;
  });
}

// Registra una cuenta nueva con usuario y contraseña propios.
export function registrarCuenta(
  titular: string,
  usuario: string,
  contrasena: string,
  saldoInicial: number,
  estado: EstadoCuenta
): ResultadoOperacion {
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  const revisiones = [
    validarTitular(titular),
    validarUsuario(usuario),
    validarContrasena(contrasena),
    validarSaldoInicial(saldoInicial),
  ];

  for (const revision of revisiones) {
    if (!revision.exito) {
      return revision;
    }
  }

  if (!usuarioDisponible(usuario)) {
    return { exito: false, mensaje: "Ese nombre de usuario ya está registrado." };
  }

  const nueva: Cuenta = {
    id: generarIdCuenta(),
    titular: titular.trim(),
    usuario: usuario.trim(),
    contrasena: contrasena.trim(),
    estado: estado,
    saldo: redondearADosDecimales(saldoInicial),
  };

  cuentas.push(nueva);
  return { exito: true, mensaje: `Cuenta ${nueva.id} registrada para ${nueva.titular}.` };
}

// Modifica el titular y las credenciales. Si la contraseña queda vacía, se conserva.
export function modificarCuenta(
  cuentaId: number,
  titular: string,
  usuario: string,
  contrasena: string
): ResultadoOperacion {
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  const cuenta = buscarCuentaPorId(cuentaId);
  if (cuenta === undefined) {
    return { exito: false, mensaje: "La cuenta no existe." };
  }

  const revisionTitular = validarTitular(titular);
  if (!revisionTitular.exito) {
    return revisionTitular;
  }

  const revisionUsuario = validarUsuario(usuario);
  if (!revisionUsuario.exito) {
    return revisionUsuario;
  }

  if (!usuarioDisponible(usuario, cuentaId)) {
    return { exito: false, mensaje: "Ese nombre de usuario ya está registrado en otra cuenta." };
  }

  if (contrasena.trim() !== "") {
    const revisionContrasena = validarContrasena(contrasena);
    if (!revisionContrasena.exito) {
      return revisionContrasena;
    }
    cuenta.contrasena = contrasena.trim();
  }

  cuenta.titular = titular.trim();
  cuenta.usuario = usuario.trim();
  return { exito: true, mensaje: `Cuenta ${cuenta.id} actualizada.` };
}

// Cambia el estado de una cuenta entre activa e inactiva.
export function cambiarEstadoCuenta(cuentaId: number, nuevoEstado: EstadoCuenta): ResultadoOperacion {
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  const cuenta = buscarCuentaPorId(cuentaId);
  if (cuenta === undefined) {
    return { exito: false, mensaje: "La cuenta no existe." };
  }

  if (cuenta.estado === nuevoEstado) {
    return { exito: false, mensaje: `La cuenta ya está ${nuevoEstado}.` };
  }

  cuenta.estado = nuevoEstado;
  return { exito: true, mensaje: `La cuenta ${cuenta.id} ahora está ${nuevoEstado}.` };
}

// Elimina una cuenta del arreglo (solo administrador).
export function eliminarCuenta(cuentaId: number): ResultadoOperacion {
  if (!esAdministrador()) {
    return SIN_PERMISO;
  }

  const indice = cuentas.findIndex(function (cuenta) {
    return cuenta.id === cuentaId;
  });

  if (indice === -1) {
    return { exito: false, mensaje: "La cuenta no existe." };
  }

  cuentas.splice(indice, 1);
  return { exito: true, mensaje: `La cuenta ${cuentaId} fue eliminada correctamente.` };
}

