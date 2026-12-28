import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Estado del despliegue",
  description:
    "Muestra las revisiones activas, los commits pendientes, el progreso del despliegue y los resultados guardados de las pruebas básicas de navegador.",
  error: "No se pudo consultar el estado del despliegue.",
  head: "HEAD local",
  nodes: "Nodos de producción",
  activity: "Actividad de despliegue local",
  smoke: "Resultados guardados de las pruebas básicas de navegador",
  s1: "S1",
  s2: "S2",
  combined: "Ambos nodos",
  unavailable: "No disponible",
  pending: "Commits pendientes",
  target: "Revisión de destino",
  checked: "Verificado a las",
  passed: "Superada",
  failed: "Fallida",
  gate: "Verificaciones previas al despliegue en curso",
  testsRunning: "Esperando las pruebas de GitHub",
  testRun: "Pruebas en GitHub",
  push: "Compilación o envío de la imagen en curso",
  running: "Proceso de despliegue en curso",
  idle: "No se encontró ningún proceso de despliegue en este servidor",
  smokeRunning: "Pruebas básicas de navegador en curso",
};
