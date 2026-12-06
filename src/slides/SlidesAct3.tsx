import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Coins,
  ExternalLink,
  Globe,
  Layers,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
} from 'lucide-react';

/* ============================================================================
 * SLIDE 07 — IA RESPONSABLE E IMPACTO CON SUPUESTOS EXPLÍCITOS (2:30–2:48)
 * ============================================================================ */
export const Slide07EthicsImpact: React.FC = () => {
  const [scaleMode, setScaleMode] = useState<'pilot' | 'city'>('pilot');

  const stats =
    scaleMode === 'pilot'
      ? {
          label: 'Piloto 2–3 barrios (1.000 hogares · 40% activos = 400)',
          tonsYear: '40,8 t / año',
          tonsMonth: '3,4 t / mes desviadas',
          valueMonth: 'Bs 5.900 / mes',
          note: 'Honestidad: 3,4 t/mes es una fracción pequeña de SCZ (~60.000 t/mes); el valor es probar un modelo replicable y rutas rentables.',
        }
      : {
          label: 'Escala urbana (10.000 hogares activos en Santa Cruz)',
          tonsYear: '1.020 t / año',
          tonsMonth: '85 t / mes desviadas',
          valueMonth: 'Bs 147.500 / mes',
          note: 'Cálculo lineal con S1 (8,5 kg/hogar/mes: 3 kg PET, 5 kg cartón, 0,5 kg aluminio) y S2 (precios Green Way 20-sep-2026).',
        };

  return (
    <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
      <div className="kicker-row">
        <span className="mono-badge emerald">07 · IA RESPONSABLE & IMPACTO (CRITERIOS C Y E)</span>
        <span className="mono-badge lilac">SUPUESTOS EXPLÍCITOS S1–S6</span>
      </div>

      <div>
        <h2 className="slide-title">Ética en el código. Impacto sin inflar números.</h2>
        <p className="slide-subtitle">
          Cada garantía ética es un test automático en el repositorio, y cada proyección de impacto
          muestra abiertamente sus supuestos verificables.
        </p>
      </div>

      <div className="grid-4">
        {[
          {
            icon: ShieldCheck,
            title: 'Fuentes trazables',
            text: 'Corpus curado con URL y fecha (Green Way 20-sep-2026, Helvetas 2025). Cero datos sin fuente.',
            color: '#29D89B',
          },
          {
            icon: UserCheck,
            title: 'Persona en el bucle',
            text: 'El hogar confirma siempre el material; el peso real se acuerda al pesar; doble confirmación.',
            color: '#9B7CFF',
          },
          {
            icon: Layers,
            title: 'Privacidad por diseño',
            text: 'Solo zona antes de reservar, k ≥ 5 en agregados, EXIF borrado y cero preguntas crudas en logs.',
            color: '#00FEB2',
          },
          {
            icon: Sparkles,
            title: 'Abstención honesta',
            text: 'Si no hay punto verificado para pilas o aceite en SCZ, el asistente lo dice y nunca inventa.',
            color: '#F59E0B',
          },
        ].map(({ icon: Icon, title, text, color }) => (
          <div key={title} className="card" style={{ borderColor: `${color}55` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon size={18} color={color} />
              <strong style={{ fontSize: '0.9rem' }}>{title}</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {text}
            </p>
          </div>
        ))}
      </div>

      <div className="card card-emerald" style={{ gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="mono-badge emerald">MODELO DE IMPACTO VERIFICABLE (S1–S6)</span>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
              {stats.label}
            </div>
          </div>
          <div className="tab-group">
            <button
              type="button"
              className={`tab-btn ${scaleMode === 'pilot' ? 'active' : ''}`}
              onClick={() => setScaleMode('pilot')}
            >
              Piloto (400 activos)
            </button>
            <button
              type="button"
              className={`tab-btn ${scaleMode === 'city' ? 'active-lilac' : ''}`}
              onClick={() => setScaleMode('city')}
            >
              Escala (10.000 activos)
            </button>
          </div>
        </div>

        <motion.div
          key={scaleMode}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid-3"
        >
          <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--bg-card-strong)' }}>
            <div className="stat-value emerald" style={{ fontSize: '1.85rem' }}>{stats.tonsYear}</div>
            <div className="stat-label">{stats.tonsMonth}</div>
          </div>
          <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--bg-card-strong)' }}>
            <div className="stat-value lilac" style={{ fontSize: '1.85rem' }}>{stats.valueMonth}</div>
            <div className="stat-label">Movidos hacia la cadena local</div>
          </div>
          <div style={{ padding: '12px 14px', borderRadius: 12, background: 'var(--bg-card-strong)' }}>
            <div className="stat-value amber" style={{ fontSize: '1.85rem' }}>&lt; 30 s</div>
            <div className="stat-label">Tiempo de decisión en casa (S5)</div>
          </div>
        </motion.div>

        <div className="stat-source">{stats.note}</div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 08 — VIABILIDAD, MODELO DE NEGOCIO Y BONUS (2:48–3:00)
 * ============================================================================ */
export const Slide08BusinessModel: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div className="kicker-row">
      <span className="mono-badge lilac">
        <Coins size={13} /> 08 · MODELO DE NEGOCIO Y SOSTENIBILIDAD (CRITERIO F)
      </span>
      <span className="mono-badge emerald">PUNTO DE EQUILIBRIO: 2–3 ACOPIADORAS</span>
    </div>

    <div>
      <h2 className="slide-title">Gratis para el vecino. Rentable con 3 acopiadoras.</h2>
      <p className="slide-subtitle">
        No cobramos comisiones imposibles de Bs 0,75 al hogar: monetizamos donde está el margen real
        y el dolor logístico —las empresas acopiadoras.
      </p>
    </div>

    <div className="grid-3">
      <div className="card card-emerald">
        <span className="mono-badge emerald">GRATIS SIEMPRE</span>
        <div className="stat-value emerald" style={{ fontSize: '1.9rem' }}>Bs 0</div>
        <div className="stat-label">Hogares · Recolectores · Comercios</div>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Cero fricción de adopción. Inclusión real de recolectores de base desde cualquier navegador
          móvil.
        </p>
      </div>

      <div className="card card-lilac">
        <span className="mono-badge lilac">PLAN COMPRADOR B2B</span>
        <div className="stat-value lilac" style={{ fontSize: '1.9rem' }}>Bs 199–299</div>
        <div className="stat-label">Por acopiadora / mes</div>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Reservas ilimitadas, publicar precio propio por zona, tablero de oferta agregada (k≥5) y
          alertas de volumen.
        </p>
      </div>

      <div className="card card-amber">
        <span className="mono-badge amber">COSTO OPERATIVO REAL</span>
        <div className="stat-value amber" style={{ fontSize: '1.9rem' }}>USD 30–60</div>
        <div className="stat-label">≈ Bs 360–720 / mes (a Bs 12/USD)</div>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          VPS 4 vCPU / 8 GB + embeddings locales + visión opcional USD 0,70 / 10.000 fotos.
          Break-even en 2–3 clientes.
        </p>
      </div>
    </div>

    <div className="grid-2">
      <div className="card">
        <span className="mono-badge">RUTA DE ESCALADO Y MANTENIMIENTO</span>
        <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <li><strong>Actualización mensual</strong> del corpus + eval automática de regresión en cada cambio.</li>
          <li><strong>Puertos listos:</strong> SQLite → Postgres + PostGIS y caché semántico sin reescribir reglas.</li>
          <li><strong>Código abierto y auditable:</strong> historial continuo de commits + declaración transparente de IA.</li>
        </ul>
      </div>

      <div className="card card-emerald">
        <span className="mono-badge emerald">
          <Globe size={12} /> BONUS EXTRA (+5 PTS)
        </span>
        <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <li><strong>RAG Avanzado medido:</strong> +15 pts exactitud sobre B0, +56 pts sobre R1 y 100% abstención.</li>
          <li><strong>Bilingüe ES / EN:</strong> 106 claves en Web, 70 claves en Android y 15 preguntas EN en eval.</li>
          <li><strong>Arquitectura Offline / Edge:</strong> paquete local <code>/knowledge/pack</code> y outbox idempotente en marcha.</li>
        </ul>
      </div>
    </div>
  </div>
);

/* ============================================================================
 * SLIDE 09 — LIVE DEMO LAUNCHPAD (3:00–4:00 · 60 s EN VIVO)
 * ============================================================================ */
export const Slide09LiveDemo: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
    <div className="kicker-row">
      <span className="mono-badge emerald">
        <PlayCircle size={13} /> 09 · DEMO EN VIVO · 60 SEGUNDOS
      </span>
      <span className="mono-badge lilac">FLUJO REAL DE DOS LADOS</span>
    </div>

    <div className="grid-asymmetric" style={{ alignItems: 'center', gap: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 className="slide-title" style={{ marginBottom: 0 }}>
          Veámoslo circular en vivo ahora mismo
        </h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
          Sin maquetas ni videos pregrabados: <strong>Android real (Infinix X6886)</strong>{' '}
          hablando con nuestra <strong>API FastAPI + Panel Web React</strong> en la red local.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {[
            ['0:00–0:15', 'Android (hogar_demo / 1234)', 'Selecciona Cartón (Bs 0,80/kg ref. BD) y publica 3 kg en Plan 3.000.'],
            ['0:15–0:38', 'Panel Web (recolector_demo / 1234)', 'Ve oferta en Plan 3.000 SIN teléfono ni dirección → Reserva → Pesa 2,8 kg → Pagado.'],
            ['0:38–0:52', 'Android (hogar_demo)', 'Confirma Recibido → el trato cierra y el contador de impacto sube +2,8 kg.'],
            ['0:52–1:00', 'Bonus ES / EN + RAG', 'Cambio de idioma al vuelo y validación de contrato OpenAPI en vivo.'],
          ].map(([time, actor, desc]) => (
            <div
              key={time}
              style={{
                display: 'flex',
                gap: 12,
                alignItems: 'flex-start',
                padding: '10px 14px',
                borderRadius: 12,
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <span className="mono-badge emerald" style={{ flexShrink: 0 }}>{time}</span>
              <div style={{ fontSize: '0.85rem' }}>
                <strong>{actor}:</strong>{' '}
                <span style={{ color: 'var(--text-secondary)' }}>{desc}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
          <a
            href="http://127.0.0.1:8010/"
            target="_blank"
            rel="noreferrer"
            className="demo-link-btn"
          >
            <span>Abrir Panel Web Comprador (:8010)</span>
            <ExternalLink size={16} />
          </a>
          <a
            href="http://127.0.0.1:8010/docs"
            target="_blank"
            rel="noreferrer"
            className="demo-link-btn lilac"
          >
            <span>OpenAPI Swagger (:8010/docs)</span>
            <ExternalLink size={16} />
          </a>
          <a
            href="http://127.0.0.1:8010/api/v1/health"
            target="_blank"
            rel="noreferrer"
            className="demo-link-btn"
          >
            <span>Health Check</span>
            <CheckCircle2 size={16} />
          </a>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.55 }}
        className="card card-emerald"
        style={{
          alignItems: 'center',
          textAlign: 'center',
          padding: '28px 22px',
          gap: 14,
          background: 'radial-gradient(circle at 50% 40%, rgba(41,216,155,0.16), rgba(155,124,255,0.1) 55%, var(--bg-card) 100%)',
        }}
      >
        <img
          src={`${import.meta.env.BASE_URL}brand/ayni-circul-stacked.svg`}
          alt="AYNI CIRCUL — Energía, Reciprocidad, Valor"
          style={{ width: 'min(320px, 100%)', height: 'auto' }}
        />
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: 'var(--bg-card-strong)',
            border: '1px solid var(--border-lilac)',
            width: '100%',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.76rem',
            lineHeight: 1.7,
          }}
        >
          <div style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>
            <Smartphone size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            CREDENCIALES DEMO EN VIVO
          </div>
          <div>Hogar: <strong>hogar_demo</strong> / PIN <strong>1234</strong></div>
          <div>Recolector: <strong>recolector_demo</strong> / PIN <strong>1234</strong></div>
          <div>LAN API: <strong>http://10.168.114.238:8010</strong></div>
        </div>
      </motion.div>
    </div>
  </div>
);
