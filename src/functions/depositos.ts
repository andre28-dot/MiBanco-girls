// ===== Depósitos =====
// Este módulo contiene la función que permite realizar depósitos en las cuentas,
import { ResultadoOperacion } from "../types/tipos.js";
// Importa la función que valida los datos de la operación y redondea a dos decimales.
import { validarOperacion, redondearADosDecimales } from "./validaciones.js";
// Importa la función que permite buscar una cuenta por su ID.
import { registrarMovimiento } from "./historial.js";

// Valida un depósito y, si todo está correcto, actualiza el saldo y el historial.
export function depositar(cuentaId: number, monto: number): ResultadoOperacion {
  // 1. Validar cuenta y monto. Si falla, se sale SIN cambiar nada.
  const validacion = validarOperacion(cuentaId, monto);
  if (!validacion.exito || validacion.cuenta === null) {
    return { exito: false, mensaje: validacion.mensaje };
  }

  // 2. Aumentar el saldo
  const cuenta = validacion.cuenta;
  cuenta.saldo = redondearADosDecimales(cuenta.saldo + monto);

  // 3. Registrar exactamente un movimiento
  registrarMovimiento(cuenta.id, "deposito", monto);

  // Devuelve el resultado exitoso con el monto depositado y el saldo actualizado.
  return {
    exito: true,
    mensaje: `Depósito de $${monto.toFixed(2)} realizado. Nuevo saldo: $${cuenta.saldo.toFixed(2)}.`,
  };
}
