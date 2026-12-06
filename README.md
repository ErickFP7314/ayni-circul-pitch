# AYNI CIRCUL — Pitch Interactivo, Guion Retórico y Demo Rápida

**Hackathon Nacional 2026 — Reto: De la basura al recurso (Santa Cruz de la Sierra, Bolivia)**

🌐 **Presentación en vivo (GitHub Pages):** https://erickfp7314.github.io/ayni-circul-pitch/

> *Energía · Reciprocidad · Valor* — Ayudamos a hogares de Santa Cruz a decidir en menos de 30 segundos si un residuo se vende, cuánto vale, cómo prepararlo y a quién entregarlo, comprobado con datos reales.

## Qué incluye este repositorio

- **Presentación interactiva en React + Vite + WebGL Fluid Simulation** (`src/`):
  - 9 diapositivas cronometradas para **3 minutos de pitch + 1 minuto de demo en vivo**.
  - Simulación de fluidos Navier–Stokes en WebGL2 (fondo vivo + transiciones líquidas deterministas con la paleta *Midnight Obsidian + Esmeralda + Lila*).
  - **4 estilos visuales intercambiables en vivo** (`S`): *Ayni Noir*, *Aurora*, *Editorial* (claro para proyector) y *Neon*.
  - **Cronómetro integrado** (`T`) con presets `3:00 PITCH` y `1:00 DEMO`.
  - **Guion del presentador con ritmo y dispositivos retóricos** (`N`), vista general (`O`) y pantalla completa (`F`).
  - Gráficas reales con **Recharts** (cifras verificadas del Diagnóstico Nacional MMAyA/Helvetas y benchmark real **B0 vs R1 vs R2** con intervalos de Wilson 95%).
  - Widgets interactivos: máquina de estados clickable (`OPEN → RESERVED → PICKED_UP → PAID → CLOSED`), Muro de Privacidad antes/después de reservar, y simulador de impacto piloto vs escala urbana.
- **Identidad visual oficial** (`public/brand/`):
  - `ayni-circul-mark.svg`: logo circular *Vórtice de Valor* (usado en la app Android, panel Web y chrome).
  - `ayni-circul-stacked.svg` y `ayni-circul-horizontal.svg`: logos completos con tipografía para presentaciones.
- **Documentación lista para escenario** (`docs/`):
  - [`docs/GUION-PITCH-AYNI-CIRCUL.md`](docs/GUION-PITCH-AYNI-CIRCUL.md): guion retórico con ritmo, tono, seguridad, carisma, hoja de bolsillo y las 10 preguntas del jurado.
  - [`docs/DEMO-RAPIDA.md`](docs/DEMO-RAPIDA.md): guía paso a paso para la demo en vivo de 60 segundos con lo que ya funciona hoy.

## Cómo ejecutar la presentación

```bash
npm install
npm run dev
```

Abre **`http://127.0.0.1:5176/`**.

### Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `→` / `Espacio` / `PageDown` | Siguiente diapositiva |
| `←` / `PageUp` | Diapositiva anterior |
| `1` – `9` | Saltar directo a una diapositiva |
| `N` | Abrir/cerrar guion del presentador (ritmo, tono, dispositivos) |
| `T` | Iniciar/pausar cronómetro de 3:00 / 1:00 |
| `S` | Cambiar estilo visual (*Ayni Noir / Aurora / Editorial / Neon*) |
| `W` | Activar/desactivar simulación WebGL fluida |
| `O` | Vista general de las 9 diapositivas |
| `F` | Pantalla completa |
