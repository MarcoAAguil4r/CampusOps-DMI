# Semana 13 — Entregar una versión instalable y verificable de CampusOps

**Actividad:** Artefacto firmado y distribución verificable. **Valor:** 8 puntos. **Equipo:** 3 integrantes.

Disponible del **24 de noviembre de 2026 a las 08:00** al **30 de noviembre de 2026 a las 23:59**, hora de Ciudad de México.

## El resultado que buscamos

Esta semana cerrarán la versión de CampusOps y demostrarán que otra persona puede instalarla desde el canal interno o privado. No basta con entregar un archivo: debe poder relacionarse con el código, sus pruebas y su procedimiento de recuperación.

## Antes de empezar

Integren y comprueben el trabajo de las semanas anteriores sin agregar funciones fuera del alcance. La entrega cierra esta semana; la semana 14 queda reservada para evaluación y cierre.

El reparto sugerido de implementación para los tres integrantes está en [week-13-team-plan.md](week-13-team-plan.md). Asignen los roles a los integrantes reales del roster y registren aportaciones verificables; no inventen identidades ni resultados.

Usen el mismo repositorio y stack: **React Native + Expo + TypeScript**. Instalen el ZIP `week-13-distribucion-verificable.zip` siguiendo `STARTER_AND_REPOSITORY.md`. Lean el alcance en `docs/CAMPUSOPS.md` y el contrato público en `docs/CAMPUSOPS_API.md`. Mantengan las funciones y controles acumulados: avanzar de semana no permite desactivar lo anterior. Si una dificultad previa les impide continuar, repórtenla al docente con evidencia del problema para recibir apoyo.

## ¿Qué deben hacer?

### 1. Preparen la versión final

Generen un artefacto instalable y firmado de CampusOps con datos y cuentas ficticios. Demuestren el flujo acumulado y conserven la relación con el SHA y las pruebas. No añadan panel web, iOS, datos reales ni integraciones institucionales.

### 2. Verifiquen integridad y procedencia

Calculen el hash del artefacto real y registren su ruta relativa en release/checksums.txt. Comprueben que el archivo existe y que su hash coincide. Incluyan inventario de dependencias y evidencia de inspección; un archivo copiado a mano sin relación con el SHA no basta.

### 3. Distribuyan y comprueben la instalación

Usen el canal interno o privado disponible y conserven evidencia de acceso e instalación. No se exige publicar en una tienda. Justifiquen el canal y documenten la evidencia equivalente si una aprobación externa impide el canal público.

### 4. Completen el expediente de liberación

Reúnan notas de versión, metadatos, pruebas, requisitos de cumplimiento y preparación para distribución pública. Documenten cómo volver a una versión válida si la nueva falla. Protejan las claves de firma y mantengan verificable la relación entre artefacto, documentación y repositorio.

## Términos que usarán

- **Release:** Versión preparada para entregarse y utilizarse fuera del entorno de desarrollo.
- **Dossier:** Expediente que reúne la evidencia y documentación de la liberación.
- **Checksum SHA-256:** Huella del archivo distribuido; no es el SHA de 40 caracteres de un commit Git.
- **Rollback:** Procedimiento para volver a una versión válida si la nueva presenta problemas.
- **Canal interno o privado:** Medio de distribución controlado que permite probar acceso e instalación sin publicar en una tienda.

## ¿Qué archivos deben entregar?

Las rutas son relativas a la raíz del repositorio. Además del código y las pruebas del hito, deben quedar estos archivos:

| Archivo | Qué debe contener |
|---|---|
| `release/release-dossier.md` | Expediente de liberación: notas de versión, canal, instalación, inventario, cumplimiento, preparación pública y rollback. |
| `release/checksums.txt` | Una línea por archivo: hash SHA-256 de 64 caracteres, espacio y ruta relativa al artefacto existente dentro del repositorio. |
| `reports/week-13/artifact-inspection.json` | Resultados reproducibles de inspección del artefacto, integridad, procedencia y distribución. |
| `evidence/week-13/engineering.json` | Decisión justificada, alternativas, beneficios y costos, requisito y comprobación relacionada. |
| `evidence/week-13/individual.json` | Un registro técnico por integrante; los tres se reúnen en un solo archivo. |

**Decisión que deben justificar:** Justifiquen la selección de canal y la evidencia equivalente cuando exista un bloqueo externo.

El formato de reportes, campos JSON y evidencia individual se explica en `STARTER_AND_REPOSITORY.md` y `docs/EVIDENCE_CONTRACT.md`. No basta con crear archivos vacíos o escribir que las pruebas pasaron: conserven comandos y observaciones reales.

## ¿Cómo comprueban y entregan?

Sigan el orden completo de `STARTER_AND_REPOSITORY.md`: guarden el código, completen evidencias, ejecuten `make feedback`, `make verify-week-13` y `make public-test-week-13`, y guarden el commit exclusivo de reportes/evidencias. Después creen la etiqueta **`week-13-final`** y ejecuten **`make evidence-week-13`**. Ese último comando necesita que la etiqueta ya exista.

Cuando las comprobaciones pasen, suban la versión y la etiqueta a GitHub. En Classroom entreguen **el enlace del repositorio, `week-13-final` y su SHA completo**. El SHA identifica exactamente la versión que se calificará; los cambios posteriores no forman parte de esa entrega. No basta con adjuntar capturas o guardar el proyecto sólo en su computadora.

La guía de entrega también está en el ZIP como `docs/assignments/week-13-repository.md`.

## ¿Cómo se califica?

- **AC-01 — 2.5 puntos:** instalación y verificación reproducibles desde la versión entregada.
- **AC-02 — 2 puntos:** Existe un artefacto instalable y verificable, con firma, hash, notas de versión, distribución interna o privada y expediente de preparación pública completo.
- **AC-03 — 1.5 puntos:** Demuestren que el archivo corresponde al SHA, que hay recuperación documentada y que el cumplimiento puede verificarse; no basta un archivo sin procedencia.
- **AC-04 — 1.5 puntos:** decisión técnica justificada y relacionada con una prueba y su resultado.
- **AC-05 — 0.5 puntos:** aportación técnica individual verificable y explicación cuando se solicite.

**Total: 8 puntos.** Lean `RUBRIC_PUBLIC.md` para los niveles completo, parcial y sin crédito y para las condiciones que limitan la calificación. El ZIP la incluye en `docs/assignments/week-13-rubric.md`.

## Cómo se obtiene tu calificación

La actividad **no se califica por cantidad de archivos ni por número de commits**. Se suman cinco criterios independientes y el resultado máximo es **8 puntos**:

1. **AC-01 — 2.5 puntos, automático.** Se fija tu tag/SHA y se reproduce el proyecto. El nivel completo requiere instalación y checks obligatorios reproducibles; una deficiencia no crítica reproducible es parcial; sin reproducción o con el check central fallido no hay crédito.
2. **AC-02 — 2 puntos, automático.** Se ejecutan las pruebas públicas y los casos declarados. El nivel completo requiere demostrar el comportamiento completo y sus límites; el nivel parcial significa que el flujo principal funciona pero falla un caso límite. En este hito se busca: Existe un artefacto instalable y verificable, con firma, hash, notas de versión, distribución interna o privada y expediente de preparación pública completo.
3. **AC-03 — 1.5 puntos, automático.** Se reproduce la falla declarada y se revisa su manejo. El nivel completo requiere una corrección segura y evidencia útil; evidencia incompleta es parcial; un cierre inesperado, bucle, corrupción o exposición no obtiene crédito. Para esta semana deben demostrar: Demuestren que el archivo corresponde al SHA, que hay recuperación documentada y que el cumplimiento puede verificarse; no basta un archivo sin procedencia.
4. **AC-04 — 1.5 puntos, semiautomático.** Se valida `engineering.json` y se contrasta con el repositorio. El nivel completo conecta requisito, alternativas, decisión, trade-off, prueba y resultado; un documento genérico o contradictorio no obtiene crédito. La decisión central es: Justifiquen la selección de canal y la evidencia equivalente cuando exista un bloqueo externo.
5. **AC-05 — 0.5 puntos, semiautomático.** Se revisa `individual.json` y la señal técnica de cada integrante. El nivel completo es una aportación verificable y explicable; una señal limitada pero coherente es parcial; la ausencia de evidencia no obtiene crédito. Los flags y la muestra rotativa sólo activan corroboración: no son un descuento automático.

Los tres primeros criterios suman **6 puntos automáticos** y los dos últimos **2 puntos semiautomáticos**. No hay puntos manuales rutinarios. Los quality gates son límites, no descuentos adicionales; si coinciden varios, se aplica una sola vez el límite más restrictivo. La rúbrica no asigna un porcentaje inventado al nivel parcial: el resultado se determina por la evidencia observada en cada criterio.

GitHub Actions ofrece retroalimentación; la calificación final se obtiene al verificar la versión entregada. No usen secretos ni datos reales, no alteren pruebas para forzar éxito y no sustituyan evidencia ejecutable con capturas. Mantengan las políticas de IA y evidencia individual explicadas en la guía de entrega.

## Antes de cerrar esta semana

- Comprueben el funcionamiento requerido y el caso de falla, no sólo el camino exitoso.
- Revisen que código, documentos y reportes describan la misma versión.
- Confirmen la aportación de los tres integrantes y el envío de etiqueta y SHA.
- Cada integrante debe responder el **quiz semanal 13** por separado: **3 preguntas, 2 puntos**, adicionales a los 8 de esta actividad. Ambos forman parte de la evaluación continua.
