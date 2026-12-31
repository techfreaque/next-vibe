import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Confirmar el boletín del registro",
  description:
    "Confirma el boletín de quienes lo marcaron al registrarse y confirmaron su dirección, pero nunca pulsaron el enlace del correo. No envía nada.",
  failed:
    "La ejecución se detuvo por un error. Repítela: lo ya hecho no cambia.",
  otherRun: "Otra ejecución sigue en marcha. Espera a que termine.",
  complete: "Listo.",
  dryRun: "Solo vista previa",
  dryRunHelp: "Cuenta a las personas sin cambiar nada.",
  undoRun: "Deshacer una ejecución",
  undoRunHelp:
    "Pega el nombre de una ejecución para dejar a sus personas otra vez sin confirmar.",
  limit: "Como máximo",
  limitHelp: "Cuántas personas confirma esta ejecución.",
  run: "Ejecución",
  found: "Personas encontradas",
  changed: "Personas cambiadas",
  heldWave: "Excluidos: registros automáticos",
  heldBanned: "Excluidos: cuentas bloqueadas",
  heldSuppressed: "Excluidos: bajas, quejas o bloqueos",
  heldUndeliverable: "Excluidos: dirección sin entrega",
  heldOtherAddress: "Excluidos: dirección distinta a la de la cuenta",
};
