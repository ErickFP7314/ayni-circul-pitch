import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  MapPin,
  Scale,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
};

/* ============================================================================
 * SLIDE 01 — OPENING & RHETORICAL HOOK (0:00–0:20)
 * Uses the full stacked SVG logo (with wordmark AYNI • CIRCUL) as hero!
 * ============================================================================ */
export const Slide01Opening: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
    <motion.div {...fadeUp} transition={{ duration: 0.4 }} className="kicker-row">
      <span className="mono-badge emerald">
        <Sparkles size={13} /> HACKATHON NACIONAL 2026 · BOLIVIA
      </span>
      <span className="mono-badge lilac">
        <MapPin size={13} /> SANTA CRUZ DE LA SIERRA
      </span>
      <span className="mono-badge">DE LA BASURA AL RECURSO</span>
    </motion.div>

    <div className="grid-asymmetric" style={{ alignItems: 'center', gap: 28 }}>
      <motion.div
        {...fadeUp}
        transition={{ duration: 0.5, delay: 0.08 }}
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <h1
          className="slide-title"
          style={{ fontSize: 'clamp(2.3rem, 4.4vw, 3.8rem)', marginBottom: 4 }}
        >
          El problema no es indiferencia. Es duda.
        </h1>

        <div className="rhetoric-quote">
          «¿Cuántas veces esta semana sostuviste una botella o unas pilas y las tiraste a la basura
          común… <strong>no por falta de conciencia, sino por falta de respuesta</strong>?»
        </div>

        <p style={{ margin: 0, fontSize: '1.05rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>AYNI CIRCUL</strong> responde en{' '}
          <strong style={{ color: 'var(--accent-emerald)' }}>&lt; 30 segundos</strong> si un
          residuo se vende, cuánto vale con precios reales, cómo prepararlo y quién lo recoge en tu
          zona — conectando hogares con recolectores y acopiadoras.
        </p>

        <div className="grid-3" style={{ marginTop: 4 }}>
          <div className="card card-emerald" style={{ padding: '12px 14px' }}>
            <span className="stat-value emerald" style={{ fontSize: '1.55rem' }}>
              100%
            </span>
            <span className="stat-label" style={{ fontSize: '0.8rem' }}>
              Exactitud RAG (test)
            </span>
          </div>
          <div className="card card-lilac" style={{ padding: '12px 14px' }}>
            <span className="stat-value lilac" style={{ fontSize: '1.55rem' }}>
              139 ms
            </span>
            <span className="stat-label" style={{ fontSize: '0.8rem' }}>
              Latencia p50 local
            </span>
          </div>
          <div className="card" style={{ padding: '12px 14px' }}>
            <span className="stat-value" style={{ fontSize: '1.55rem', color: 'var(--text-primary)' }}>
              2 Lados
            </span>
            <span className="stat-label" style={{ fontSize: '0.8rem' }}>
              Android + Web en vivo
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="card card-emerald"
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 24px',
          background: 'radial-gradient(circle at 50% 42%, rgba(41,216,155,0.14), rgba(155,124,255,0.08) 52%, var(--bg-card) 100%)',
        }}
      >
        <img
          src={`${import.meta.env.BASE_URL}brand/ayni-circul-stacked.svg`}
          alt="AYNI CIRCUL — Energía, Reciprocidad, Valor"
          style={{ width: 'min(360px, 100%)', height: 'auto', display: 'block' }}
        />
        <div
          style={{
            marginTop: 12,
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <span className="mono-badge emerald">Android Kotlin · Hogar</span>
          <span className="mono-badge lilac">Web React · Comprador</span>
          <span className="mono-badge">FastAPI · RAG Híbrido</span>
        </div>
      </motion.div>
    </div>
  </div>
);

/* ============================================================================
 * SLIDE 02 — LA HERIDA EN CIFRAS VERIFICADAS (0:20–0:45)
 * ============================================================================ */
const BOLIVIA_CHART_DATA = [
  { name: 'Botaderos ilegales', pct: 87.5, color: '#FF716C', detail: '300 de 343 municipios' },
  { name: 'Residuo seco (valorizable)', pct: 48.0, color: '#9B7CFF', detail: 'Plástico, cartón, metal, vidrio' },
  { name: 'Relleno sanitario', pct: 12.5, color: '#F59E0B', detail: 'Solo 43 municipios' },
  { name: 'Aprovechamiento real', pct: 5.7, color: '#29D89B', detail: 'De 8.285 t/día generadas' },
];

export const Slide02Problem: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div className="kicker-row">
      <span className="mono-badge amber">
        <AlertTriangle size={13} /> 02 · EL PROBLEMA CON FUENTES VERIFICADAS
      </span>
      <span className="mono-badge">DIAGNÓSTICO NACIONAL MMAyA / HELVETAS (DIC-2025)</span>
    </div>

    <div>
      <h2 className="slide-title">8.285 toneladas diarias. Solo 5,7% se aprovecha.</h2>
      <p className="slide-subtitle">
        El residuo seco no llega al botadero por falta de valor: se pierde por{' '}
        <strong style={{ color: 'var(--text-primary)' }}>fricción de decisión</strong> en casa y
        ceguera de oferta en las calles de Santa Cruz.
      </p>
    </div>

    <div className="grid-4">
      <motion.div {...fadeUp} transition={{ delay: 0.05 }} className="card card-amber">
        <span className="stat-value amber">5,7%</span>
        <span className="stat-label">Aprovechamiento nacional</span>
        <span className="stat-source">de 8.285 t/día · MMAyA / Helvetas dic-2025</span>
      </motion.div>

      <motion.div {...fadeUp} transition={{ delay: 0.1 }} className="card" style={{ borderColor: 'rgba(255,113,108,0.45)' }}>
        <span className="stat-value rose">300 / 343</span>
        <span className="stat-label">Municipios en botaderos ilegales</span>
        <span className="stat-source">87,5% · Correo del Sur / eju.tv jul-2026</span>
      </motion.div>

      <motion.div {...fadeUp} transition={{ delay: 0.15 }} className="card card-lilac">
        <span className="stat-value lilac">~2.000 t/d</span>
        <span className="stat-label">Basura diaria en Santa Cruz</span>
        <span className="stat-source">48% material seco · eju.tv (supuesto SCZ)</span>
      </motion.div>

      <motion.div {...fadeUp} transition={{ delay: 0.2 }} className="card card-emerald">
        <span className="stat-value emerald">+5.000</span>
        <span className="stat-label">Familias recolectoras en SCZ</span>
        <span className="stat-source">Sin mapa de oferta · Coca-Cola Bolivia</span>
      </motion.div>
    </div>

    <div className="grid-asymmetric">
      <div className="card" style={{ minHeight: 220 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="stat-label">Brecha estructural en Bolivia (% verificado)</span>
          <span className="mono-badge">Escala 0–100%</span>
        </div>
        <div style={{ width: '100%', height: 185 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={BOLIVIA_CHART_DATA} layout="vertical" margin={{ top: 6, right: 24, left: 10, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,124,255,0.12)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} stroke="#8b95b5" fontSize={11} />
              <YAxis type="category" dataKey="name" width={165} stroke="#c8d0e8" fontSize={11.5} />
              <Tooltip
                cursor={{ fill: 'rgba(155,124,255,0.08)' }}
                contentStyle={{
                  background: '#0D1321',
                  border: '1px solid rgba(41,216,155,0.4)',
                  borderRadius: 10,
                  color: '#EEF1FC',
                  fontSize: 12,
                }}
                formatter={(val: number, _name, props) => [`${val}% (${props.payload.detail})`, 'Indicador']}
              />
              <Bar dataKey="pct" radius={[0, 8, 8, 0]} barSize={22}>
                {BOLIVIA_CHART_DATA.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card card-lilac" style={{ justifyContent: 'space-between' }}>
        <span className="mono-badge lilac">LAS 3 DUDAS QUE MATAN EL RECICLAJE</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Scale size={18} color="#29D89B" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>¿Se vende y cuánto vale?</strong>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Nadie distingue PET cristal (Bs 2,00/kg) de PET color (Bs 1,20) o aluminio (Bs 9,50).
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Compass size={18} color="#9B7CFF" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>¿Cómo lo preparo o dónde van los especiales?</strong>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Pilas, aceite usado y electrónicos contaminan lo reciclable cuando no hay guía honesta.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <Users size={18} color="#F59E0B" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>¿Quién lo recoge sin regalar mi privacidad?</strong>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                El recolector recorre calles a ciegas; el vecino teme exponer dirección o teléfono.
              </p>
            </div>
          </div>
        </div>
        <div className="stat-source">
          Fuentes: Diagnóstico Nacional 2025 · Inventario de Botaderos 2026 · Green Way 20-sep-2026
        </div>
      </div>
    </div>
  </div>
);

/* ============================================================================
 * SLIDE 03 — LA DECISIÓN Y EL DIFERENCIAL EN SANTA CRUZ (0:45–1:05)
 * ============================================================================ */
const COMPARE_ROWS = [
  {
    feature: 'Decisión "¿qué hago con esto?" con IA (jerga cruceña + ES/EN)',
    greenway: false,
    yoreciclo: false,
    ayni: true,
  },
  {
    feature: 'Citas verificadas + abstención honesta en residuos especiales',
    greenway: false,
    yoreciclo: false,
    ayni: true,
  },
  {
    feature: 'Precios de referencia públicos con fecha trazable (20-sep-2026)',
    greenway: true,
    yoreciclo: false,
    ayni: true,
  },
  {
    feature: 'Panel B2B de oferta por zona y precios para acopiadoras',
    greenway: false,
    yoreciclo: false,
    ayni: true,
  },
  {
    feature: 'Arquitectura offline / baja conectividad + privacidad antes de reservar',
    greenway: false,
    yoreciclo: false,
    ayni: true,
  },
];

export const Slide03Decision: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div className="kicker-row">
      <span className="mono-badge emerald">03 · PROPUESTA Y POSICIONAMIENTO</span>
      <span className="mono-badge lilac">ALIADOS, NO CLONES</span>
    </div>

    <div>
      <h2 className="slide-title">Una decisión medible. Cero duplicación.</h2>
      <p className="slide-subtitle">
        Green Way y Yo Reciclo ya piden recojos en Santa Cruz. Nosotros citamos los precios públicos
        de Green Way como referencia —convirtiéndolo en aliado— y resolvemos la decisión inteligente
        previa + el mercado B2B.
      </p>
    </div>

    <div className="rhetoric-quote">
      <strong>Fórmula oficial del reto:</strong> Ayudamos a{' '}
      <strong style={{ color: 'var(--accent-emerald)' }}>hogares de Santa Cruz</strong> a{' '}
      <strong style={{ color: 'var(--accent-lilac)' }}>
        decidir si un residuo se vende, cuánto vale, cómo prepararlo y a quién entregarlo
      </strong>
      , y lo comprobamos con un banco de <strong>80 preguntas reales (B0 vs R1 vs R2)</strong> y
      un flujo en vivo de dos lados.
    </div>

    <div className="card">
      <table className="data-table">
        <thead>
          <tr>
            <th>Capacidad clave</th>
            <th style={{ textAlign: 'center' }}>Green Way</th>
            <th style={{ textAlign: 'center' }}>Yo Reciclo</th>
            <th style={{ textAlign: 'center', color: 'var(--accent-emerald)' }}>AYNI CIRCUL</th>
          </tr>
        </thead>
        <tbody>
          {COMPARE_ROWS.map((row) => (
            <tr key={row.feature} className="highlight-row">
              <td>{row.feature}</td>
              <td style={{ textAlign: 'center' }}>
                {row.greenway ? (
                  <CheckCircle2 size={18} color="#94a3b8" />
                ) : (
                  <XCircle size={17} color="#64748b" opacity={0.5} />
                )}
              </td>
              <td style={{ textAlign: 'center' }}>
                {row.yoreciclo ? (
                  <CheckCircle2 size={18} color="#94a3b8" />
                ) : (
                  <XCircle size={17} color="#64748b" opacity={0.5} />
                )}
              </td>
              <td style={{ textAlign: 'center' }}>
                <CheckCircle2 size={19} color="#29D89B" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="stat-source" style={{ marginTop: 6 }}>
        Nota honesta: El 52% orgánico queda fuera de la venta en el MVP (sin comprador local); el
        asistente orienta sobre compost solo si hay fuente citada.
      </div>
    </div>
  </div>
);
