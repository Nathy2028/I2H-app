---
name: cerrar-spec
description: Usar cuando una spec de docs/specs/ está implementada y hay que comprobar sus criterios, marcarlos y hacer el commit. Revisa tipos y autopruebas, separa lo que se comprueba en el código de lo que se ve en Expo Go, y no marca nada sin evidencia.
---

# Cerrar una spec

Así cerramos cada spec del proyecto (AGENTS.md, sección 7). Una spec a la vez.

## 1. Revisar el código contra la spec
- Lee la spec completa y los documentos de «Lee antes».
- Compara cada criterio de la tabla «Criterio | Verificación» con el código. Si algo no cumple, corrígelo antes de seguir y anótalo en «Dudas».
- Busca también lo que la spec no dice pero rompe el criterio (por ejemplo: sin conexión, Firestore entrega una lista vacía desde la caché en lugar de un error; las pestañas no se desmontan y lo que depende de la hora debe renovarse con `useAhora`).

## 2. Comprobar lo que se puede desde la terminal
```bash
npx tsc --noEmit
npm run prueba:mapa
npm run prueba:auspiciantes
npm run prueba:horarios
npx expo export --platform web   # si se tocó algo que usa el panel
```

## 3. Pedir las pruebas en el teléfono
- Da una lista corta y concreta de qué mirar en Expo Go (y en el panel web si aplica), con el resultado esperado.
- Si hace falta una fecha del evento, cambia `FECHA_PRUEBA` en `src/datos/agenda.ts` y **devuélvela a `null` antes del commit**.
- Marca `[x]` solo lo que la persona confirmó o lo que se comprobó en el código o con una autoprueba, y escribe en la columna «Verificación» cómo se comprobó. Si algo no se probó, dilo en la celda.

## 4. Commit
- Un commit por spec: `feat: spec NN nombre`. Las correcciones previas van en commits `fix: ... (spec NN)`.
- La spec nueva va en su propio commit **antes** que el código (`docs: spec NN ...`).
- Nunca `.env` ni claves.
