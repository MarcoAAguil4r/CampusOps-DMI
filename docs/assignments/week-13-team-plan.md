# Semana 13 — reparto de trabajo del equipo

Asignen estos tres roles a los integrantes reales del roster antes de empezar.
Los nombres e identificadores se registran después en `evidence/week-13/individual.json`;
este plan no reemplaza esa evidencia ni debe llenarse con identidades inventadas.

## Integrante 1 — artefacto Android y firma

- Preparar la configuración de versión/build para generar el artefacto Android
  instalable y firmado, manteniendo el flujo acumulado y usando únicamente
  datos y cuentas ficticios.
- Proteger el material de firma fuera del repositorio; comprobar que no se
  incluyan claves, credenciales ni datos reales en el commit o el APK.
- Ejecutar y registrar la compilación, el flujo de aplicación y las pruebas
  aplicables; entregar al equipo el artefacto y su ruta relativa para que los
  demás puedan inspeccionarlo e instalarlo.
- Aceptación: artefacto real reproducible desde el SHA candidato, firma
  verificable y pruebas acumulativas habilitadas.
- Comando de build: `npm run package:android`; la configuración de firma usa
  secretos locales y está documentada en `week-13-repository.md`.

## Integrante 2 — integridad, procedencia e inspección

- Relacionar el artefacto entregado por el integrante 1 con el SHA completo del
  código y con los resultados de pruebas de esa misma versión.
- Calcular y comprobar SHA-256 del archivo existente y mantener
  `release/checksums.txt` con el formato y la ruta relativa exigidos.
- Preparar el inventario de dependencias y la evidencia reproducible de
  inspección, integridad, procedencia y distribución en
  `reports/week-13/artifact-inspection.json`.
- Ejecutar los casos límite/falla de verificación y revisar que los checks
  fallen explícitamente ante un archivo faltante, alterado o con checksum
  incorrecto.
- Aceptación: los checksums se recalculan desde el artefacto real y el reporte
  concuerda con el SHA, comandos y resultados observados.

## Integrante 3 — distribución, instalación y expediente

- Elegir y justificar con el equipo un canal interno o privado realmente
  disponible; conservar evidencia de acceso e instalación por otra persona.
  Si una aprobación externa bloquea una opción pública, documentar la
  alternativa privada y la evidencia equivalente, sin afirmar una publicación
  que no ocurrió.
- Redactar `release/release-dossier.md` con notas de versión, metadatos,
  instalación, cumplimiento, inventario, preparación pública y pasos de
  rollback a una versión válida.
- Coordinar la revisión final de que el dossier, el canal, el artefacto, sus
  hashes y los reportes describan la misma versión.
- Aceptación: una persona distinta del equipo instala desde el canal elegido y
  el procedimiento de recuperación es concreto y comprobable.

## Integración y responsabilidad compartida

1. Los tres revisan cambios de las otras áreas y ejecutan las comprobaciones
   obligatorias: `make feedback`, `make verify-week-13` y
   `make public-test-week-13`.
2. Vinculen cada salida con el SHA correcto. No creen checksums, capturas,
   reportes ni resultados de instalación de ejemplo para hacer pasar las
   comprobaciones.
3. Completen `evidence/week-13/engineering.json` con la decisión de canal,
   alternativas, trade-off y verificaciones reales. Cada integrante aporta su
   propio registro técnico en `evidence/week-13/individual.json`, incluyendo
   commits, archivos y pruebas/revisiones que pueda explicar.
4. Integren cambios de código y documentación antes de generar la evidencia
   final. Sigan la guía de repositorio para guardar evidencias, crear
   `week-13-final`, correr `make evidence-week-13` y entregar el SHA completo.

La división asigna responsables, no permite omitir trabajo compartido ni
desactivar pruebas anteriores. No se incorporan panel web, iOS, datos reales
ni integraciones institucionales.
