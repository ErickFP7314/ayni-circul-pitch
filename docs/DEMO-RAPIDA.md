# Guía Paso a Paso — Demo Rápida con lo que Funciona Hoy (AYNI CIRCUL)

> **Propósito:** Ejecutar una demostración real, fluida y a prueba de fallos en **60 segundos** utilizando los módulos que ya están verificados y en `passing` hoy (API F01–F05 + Panel Web F09 + App Android F10 con el nuevo logo circular *Vórtice de Valor*, más respaldo opcional del RAG F06–F08).

---

## 1. Links para Ver Todo el Avance Ahora Mismo

| Qué quieres ver | URL / Dispositivo | Notas |
| --- | --- | --- |
| **Presentación interactiva (Pitch 3+1 min)** | `http://127.0.0.1:5176/` | Teclas: `→` avanzar · `N` guion + ritmo · `T` cronómetro · `S` cambiar diseño · `F` fullscreen |
| **Panel Web del Comprador (F09 + logo circular)** | `http://127.0.0.1:8010/` | Servido directo por FastAPI (sin CORS). Login: `recolector_demo` / PIN `1234` |
| **Documentación interactiva API (OpenAPI/Swagger)** | `http://127.0.0.1:8010/docs` | Permite ver contratos y probar endpoints en vivo |
| **Estado del servidor (Health Check)** | `http://127.0.0.1:8010/api/v1/health` | Debe responder `{"status":"ok",...}` |
| **Catálogo real de precios (Green Way 20-sep-2026)** | `http://127.0.0.1:8010/api/v1/catalog/materials` | 8 materiales en centavos enteros |
| **App Android del Hogar (F10 + logo circular)** | Teléfono **Infinix X6886** (ya instalada por USB) | Conecta a `http://10.168.114.238:8010` en la misma Wi-Fi. Login: `hogar_demo` / PIN `1234` |

### Credenciales Demo (sembradas por `make seed`)

| Rol | Alias | PIN | Zona | Canal |
| --- | --- | --- | --- | --- |
| **Hogar** | `hogar_demo` | `1234` | `SCZ-PLAN3000` | App Android |
| **Recolector** | `recolector_demo` | `1234` | `SCZ-PLAN3000` | Panel Web (`:8010`) |
| **Acopiadora** | `acopiadora_demo` | `1234` | `SCZ-NORTE` | Panel Web (`:8010`) |
| **Comercio** | `comercio_demo` | `1234` | `SCZ-CENTRO` | API / Web |
| **Admin** | `admin_demo` | `9999` | `SCZ-CENTRO` | API |

---

## 2. Preparación Previa (2 minutos antes de subir al escenario)

### Paso A — Reiniciar la BD limpia y levantar API + Web (puerto 8010)
Si el servidor todavía no está corriendo o quieres datos limpios para la demo:

```bash
cd /home/university/Documents/Personal/Progamming/Hackatons/CBA-nacional-brand
make seed
HOST=0.0.0.0 make dev
```

Verifica en el navegador o terminal que responde:
```bash
curl -s http://127.0.0.1:8010/api/v1/health
```

### Paso B — Levantar la Presentación (puerto 5176)
En otra terminal (si no está ya levantada):
```bash
cd /home/university/Documents/Personal/Progamming/Hackatons/ayni-circul-pitch
npm run dev
```
Abre **`http://127.0.0.1:5176/`**, presiona **`F`** para pantalla completa y deja lista la pestaña **`http://127.0.0.1:8010/`** al lado.

### Paso C — Verificar el teléfono Android (Infinix X6886)
1. Asegúrate de que el teléfono esté en la **misma Wi-Fi** que la laptop (`10.168.114.238`).
2. Abre la app **Ayni Circul** (verás el ícono circular *Vórtice de Valor* en el launcher y animado en el login).
3. Si la IP de tu laptop cambió al conectarte a otra red/hotspot:
   - Consulta tu IP con `hostname -I | awk '{print $1}'`.
   - En la app Android toca el ícono de **Ajustes (⚙)** arriba a la derecha y guarda `http://<TU_IP>:8010`.
4. Inicia sesión como **`hogar_demo`** / PIN **`1234`** y quédate en la pantalla principal (con el contador de impacto visible).

---

## 3. Coreografía Paso a Paso — Demo de 60 Segundos

### Paso 1 (`0:00 – 0:15`) · Hogar publica en Android
1. En el teléfono (ya logueado como `hogar_demo`), toca **"Elegir sin foto"** (o **"Tomar foto"** de una botella/caja si tienes una en la mano).
2. Selecciona **Cartón** (o **PET cristal**).
   - *Qué destacar en voz alta:* «Miren el precio de referencia directo de la base de datos: **Bs 0,80/kg** (o Bs 2,00/kg para PET cristal), citado con fuente Green Way 20-sep-2026.»
3. Toca **Continuar / Publicar**, ingresa cantidad **`3`** kg, deja zona **Plan 3.000** y presiona **Publicar**.
4. Verifica que aparece en **"Mis publicaciones"** con estado **`OPEN`**.

### Paso 2 (`0:15 – 0:38`) · Recolector reserva, pesa y paga en la Web (`:8010`)
1. Cambia a la pestaña **`http://127.0.0.1:8010/`**.
2. Inicia sesión como **`recolector_demo`** / PIN **`1234`** (mejor dejarlo ya logueado antes de empezar y solo presionar **F5 / recargar**).
3. En **Ofertas**, filtra por **Plan 3.000** (si hay varias): aparecerá la publicación de **3 kg** que acaba de crear el hogar.
   - *Qué destacar en voz alta:* «Fíjense en la privacidad: el comprador ve material, kilos y zona —**cero dirección y cero teléfono**.»
4. Haz clic en **Reservar**, elige una franja horaria y confirma.
5. Pasa a la pestaña **Mis tratos** en el menú izquierdo:
   - Registra el peso real: **`2.8`** kg → confirma **Recogido** (`PICKED_UP`).
   - Presiona **Marcar como Pagado** (`PAID`).

### Paso 3 (`0:38 – 0:53`) · Doble confirmación e impacto en Android
1. Vuelve al teléfono Android, abre **"Mis publicaciones"** (o recarga).
2. El trato ahora figura como **`PAID` (Pagado)**.
3. Presiona **"Marcar Recibido"** (`CLOSED`).
4. Vuelve al inicio de la app: el **contador de impacto** subió automáticamente **`+2,8 kg`**.

### Paso 4 (`0:53 – 1:00`) · Bonus rápido ES/EN + Cierre
1. En la web (`:8010`), toca el botón **`EN`** en la esquina inferior izquierda del sidebar para mostrar el cambio instantáneo a inglés (`106` claves ES/EN verificadas).
2. Cierra mirando al jurado: *«Flujo real de punta a punta, sin maquetas. Listos para sus preguntas.»*

---

## 4. Extra Opcional (Si el Jurado Pide Ver el RAG Híbrido R2 en Vivo)

El RAG R2 (F06–F08) ya tiene código funcional y resultados medidos en el worktree `../CBA-nacional-data`. Si quieres enseñar la evidencia o una consulta viva en Q&A:

1. **Mostrar el reporte versionado real:** abre `../CBA-nacional-data/evals/results/20261206-1215-rag.md` (tabla `B0 | R1 | R2` con Wilson 95% CI, `100%` exactitud test, `139 ms` p50).
2. **Prueba rápida por terminal** (cuando F06–F08 se integre a `main` y el túnel SSH a `11435` esté activo):
   ```bash
   curl -s -X POST "http://127.0.0.1:8010/api/v1/assistant/ask?llm=false" \
     -H "Content-Type: application/json" \
     -d '{"question":"¿Cuánto vale la lata de Paceña?","lang":"es"}' | jq
   ```
   Y pregunta trampa de abstención honesta:
   ```bash
   curl -s -X POST "http://127.0.0.1:8010/api/v1/assistant/ask?llm=false" \
     -H "Content-Type: application/json" \
     -d '{"question":"¿Dónde boto pilas usadas en Santa Cruz?","lang":"es"}' | jq
   ```

---

## 5. Plan B de Emergencia (Si Falla la Wi-Fi del Evento con el Teléfono)

Si en el escenario el teléfono pierde conexión con la laptop:
1. **No entres en pánico.** Todo corre local en tu laptop (`127.0.0.1:8010`).
2. Publica el listing del hogar en 3 segundos usando `http://127.0.0.1:8010/docs` (o en terminal):
   ```bash
   TOKEN=$(curl -s -X POST http://127.0.0.1:8010/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"alias":"hogar_demo","pin":"1234"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['access_token'])")
   curl -s -X POST http://127.0.0.1:8010/api/v1/listings \
     -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
     -d "{\"client_uuid\":\"$(uuidgen)\",\"material_code\":\"CARDBOARD\",\"qty\":3,\"unit\":\"kg\",\"est_kg\":3.0,\"condition\":\"clean\",\"zone_id\":\"SCZ-PLAN3000\"}" | jq
   ```
3. Continúa normalmente en el Panel Web (`http://127.0.0.1:8010/`) reservando, pesando `2.8 kg` y marcando Pagado.
4. O usa un **hotspot del propio teléfono** para conectar la laptop y actualiza la IP en Ajustes de la app Android (toma 15 segundos).
