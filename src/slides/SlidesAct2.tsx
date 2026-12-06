import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  Database,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

/* ============================================================================
 * SLIDE 04 — LÓGICA DE NEGOCIO: CICLO DE DOS LADOS & PRIVACIDAD (1:05–1:35)
 * Interactive Deal State Machine + Privacy Wall Toggle!
 * ============================================================================ */
const DEAL_STATES = [
  {
    code: 'OPEN',
    actor: 'Hogar (Android)',
    desc: 'Publica material, kg estimados y zona con client_uuid idempotente.',
    color: '#9B7CFF',
  },
  {
    code: 'RESERVED',
    actor: 'Recolector / Acopiadora (Web)',
    desc: 'Reserva con franja horaria. Recién aquí se revela el contacto solo a esta contraparte.',
    color: '#38BDF8',
  },
  {
    code: 'PICKED_UP',
    actor: 'Comprador (Web)',
    desc: 'Registra peso real (kg). Si |real − est| > 30%, dispara bandera automática a REVIEW.',
    color: '#F59E0B',
  },
  {
    code: 'PAID',
    actor: 'Comprador (Web)',
    desc: 'Marca Pagado con registro inmutable en deal_event (append-only).',
    color: '#10B981',
  },
  {
    code: 'CLOSED',
    actor: 'Hogar (Android)',
    desc: 'Doble confirmación: marca Recibido → cierra el trato y suma kilos al contador de impacto.',
    color: '#00FEB2',
  },
];

export const Slide04BusinessLogic: React.FC = () => {
  const [activeStep, setActiveStep] = useState(1);
  const [reservedView, setReservedView] = useState(false);
  const current = DEAL_STATES[activeStep];

  return (
    <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
      <div className="kicker-row">
        <span className="mono-badge emerald">04 · LÓGICA DE NEGOCIO Y CONFIANZA</span>
        <span className="mono-badge lilac">INTERACTIVO · HAZ CLIC EN LOS ESTADOS</span>
      </div>

      <div>
        <h2 className="slide-title">Reciprocidad con reglas duras: ciclo y privacidad</h2>
        <p className="slide-subtitle">
          Honestidad económica: un hogar genera ~8,5 kg/mes (<strong>Bs 14,75</strong>) —el dinero
          no lo motiva, lo motiva la <strong>certeza en &lt;30 s</strong>. El valor económico está
          en el recolector que agrupa rutas ≥20 kg y en la acopiadora.
        </p>
      </div>

      {/* Interactive Deal State Machine */}
      <div className="card card-emerald" style={{ gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span className="mono-badge emerald">MÁQUINA DE ESTADOS AUDITABLE (F05 · deal_event append-only)</span>
          <span className="mono-badge amber">GUARDIA: Δ peso &gt; 30% o 48 h → REVIEW</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {DEAL_STATES.map((st, idx) => (
            <React.Fragment key={st.code}>
              <button
                type="button"
                onClick={() => setActiveStep(idx)}
                style={{
                  flex: '1 1 130px',
                  padding: '10px 12px',
                  borderRadius: 12,
                  cursor: 'pointer',
                  textAlign: 'left',
                  border: `1.5px solid ${idx === activeStep ? st.color : 'var(--border-subtle)'}`,
                  background: idx === activeStep ? 'rgba(41,216,155,0.14)' : 'var(--bg-card-strong)',
                  color: 'var(--text-primary)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 700, color: st.color }}>
                  {idx + 1}. {st.code}
                </div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                  {st.actor}
                </div>
              </button>
              {idx < DEAL_STATES.length - 1 && <ArrowRight size={15} color="#7c85a3" />}
            </React.Fragment>
          ))}
        </div>

        <motion.div
          key={current.code}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            background: 'rgba(155,124,255,0.09)',
            borderLeft: `3px solid ${current.color}`,
            fontSize: '0.9rem',
          }}
        >
          <strong style={{ color: current.color }}>{current.code}</strong> ({current.actor}):{' '}
          {current.desc}
        </motion.div>
      </div>

      {/* Interactive Privacy Wall + Real Green Way Prices */}
      <div className="grid-2">
        <div className="card card-lilac" style={{ gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="mono-badge lilac">
              <Lock size={12} /> MURO DE PRIVACIDAD (F04)
            </span>
            <div className="tab-group">
              <button
                type="button"
                className={`tab-btn ${!reservedView ? 'active' : ''}`}
                onClick={() => setReservedView(false)}
              >
                <EyeOff size={12} style={{ marginRight: 4, verticalAlign: -2 }} />
                Antes de reservar
              </button>
              <button
                type="button"
                className={`tab-btn ${reservedView ? 'active-lilac' : ''}`}
                onClick={() => setReservedView(true)}
              >
                <Eye size={12} style={{ marginRight: 4, verticalAlign: -2 }} />
                Tras reservar
              </button>
            </div>
          </div>

          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.78rem',
              padding: '12px 14px',
              borderRadius: 10,
              background: 'var(--bg-card-strong)',
              border: '1px solid var(--border-subtle)',
              lineHeight: 1.6,
            }}
          >
            <div>material: <strong style={{ color: '#29D89B' }}>"PET_CLEAR"</strong> · est_kg: <strong>3.0</strong> · zone: <strong>"SCZ-PLAN3000"</strong></div>
            <div>
              contact:{' '}
              {reservedView ? (
                <strong style={{ color: '#9B7CFF' }}>"Solo visible para recolector_demo (trato activo)"</strong>
              ) : (
                <strong style={{ color: '#FF716C' }}>OMITIDO POR CONTRATO (test_privacy PASS)</strong>
              )}
            </div>
            <div>
              private_address:{' '}
              {reservedView ? (
                <strong style={{ color: '#9B7CFF' }}>"Referencia del barrio revelada a contraparte"</strong>
              ) : (
                <strong style={{ color: '#FF716C' }}>NUNCA EXPUESTO EN /listings/offers</strong>
              )}
            </div>
          </div>
        </div>

        <div className="card" style={{ gap: 8 }}>
          <span className="mono-badge emerald">PRECIOS REALES EN BD (GREEN WAY · 20-SEP-2026)</span>
          <div className="grid-2" style={{ gap: 8, marginTop: 2 }}>
            {[
              ['Aluminio', 'Bs 9,50 / kg', '#29D89B'],
              ['PET cristal', 'Bs 2,00 / kg', '#29D89B'],
              ['HDPE duro', 'Bs 1,60 / kg', '#9B7CFF'],
              ['PET color', 'Bs 1,20 / kg', '#9B7CFF'],
              ['Cartón', 'Bs 0,80 / kg', '#C4B5FD'],
              ['Chatarra / Papel / Vidrio', 'Bs 1,00 / 0,50 / 0,40', '#A6AEC7'],
            ].map(([mat, price, col]) => (
              <div
                key={mat}
                style={{
                  padding: '7px 10px',
                  borderRadius: 9,
                  background: 'var(--bg-card-strong)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.78rem',
                }}
              >
                <span>{mat}</span>
                <strong style={{ fontFamily: 'var(--font-mono)', color: col }}>{price}</strong>
              </div>
            ))}
          </div>
          <span className="stat-source">Almacenados en centavos enteros · Nunca generados por el LLM</span>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SLIDE 05 — ARQUITECTURA & REGLA DE ORO DE IA (1:35–2:00)
 * ============================================================================ */
export const Slide05Architecture: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
    <div className="kicker-row">
      <span className="mono-badge lilac">05 · ARQUITECTURA MODULAR & ADR-04 / ADR-11</span>
      <span className="mono-badge emerald">CRITERIO B · QUÉ USA IA Y QUÉ NO</span>
    </div>

    <div>
      <h2 className="slide-title">Regla de oro: el LLM nunca genera precios</h2>
      <p className="slide-subtitle">
        Monolito modular con puertos y adaptadores (testeable sin red). Separamos radicalmente lo
        que requiere comprensión semántica de lo que exige exactitud determinista.
      </p>
    </div>

    {/* Architecture Flow Strip */}
    <div className="grid-4">
      <div className="card card-emerald">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Smartphone size={18} color="#29D89B" />
          <strong>Android Hogar</strong>
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Kotlin + Jetpack Compose · MVVM · ES/EN · APK instalado en Infinix X6886.
        </p>
        <span className="stat-source">F10 Passing · F11/F15/F16 WIP</span>
      </div>

      <div className="card card-lilac">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Cpu size={18} color="#9B7CFF" />
          <strong>FastAPI Monolito</strong>
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Módulos aislados (identity, catalog, listings, deals, assistant) · OpenAPI → tipos TS.
        </p>
        <span className="stat-source">Puerto 8010 · Sirve Web en /</span>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Database size={18} color="#00FEB2" />
          <strong>SQLite Híbrido</strong>
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          WAL + FTS5 (BM25) + sqlite-vec (1024-dim) · 9 documentos curados con URL y fecha.
        </p>
        <span className="stat-source">Precios reales + kb_chunk</span>
      </div>

      <div className="card card-emerald">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} color="#29D89B" />
          <strong>Ollama Local (LAN)</strong>
        </div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Túnel SSH seguro · qwen3-embedding:0.6b (0,3 s) + qwen3.5:4b opcional (?llm=true).
        </p>
        <span className="stat-source">0 costo API · Fake para CI</span>
      </div>
    </div>

    {/* Deterministic vs AI Matrix */}
    <div className="grid-2">
      <div className="card card-emerald">
        <span className="mono-badge emerald">
          <ShieldCheck size={13} /> DETERMINISTA (SIN LLM — 100% AUDITABLE)
        </span>
        <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.88rem' }}>
          <li>
            <strong>Precios y fechas:</strong> consulta exacta a BD en centavos enteros. Test{' '}
            <code>test_prices_never_come_from_llm</code> rechaza números del LLM.
          </li>
          <li>
            <strong>Estados de venta y privacidad:</strong> máquina de estados pura + serializador sin
            contacto ni dirección antes de reservar.
          </li>
          <li>
            <strong>Oferta agregada y anonimato:</strong> suma exacta por zona ocultando celdas con{' '}
            <code>k &lt; 5</code> publicaciones.
          </li>
        </ul>
      </div>

      <div className="card card-lilac">
        <span className="mono-badge lilac">
          <Sparkles size={13} /> INTELIGENCIA ARTIFICIAL (DONDE SÍ APORTA VALOR)
        </span>
        <ul style={{ margin: '6px 0 0', paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.88rem' }}>
          <li>
            <strong>RAG Híbrido R2:</strong> BM25 + embeddings densos + fusión RRF + glosario local
            (<em>«lata de Paceña», «botella de Pil», «pilas»</em>) en ES y EN.
          </li>
          <li>
            <strong>Guardia y abstención calibrada (τ = 0,4179):</strong> bloquea prompt-injection y
            responde honestamente cuando no hay punto verificado.
          </li>
          <li>
            <strong>Redacción opcional (?llm=true):</strong> <code>qwen3.5:4b</code> humaniza la
            ficha sin tocar campos estructurados ni cifras.
          </li>
        </ul>
      </div>
    </div>
  </div>
);

/* ============================================================================
 * SLIDE 06 — EVIDENCIA MEDIDA B0 vs R1 vs R2 (2:00–2:30)
 * REAL numbers from evals/results/20261206-1215-rag.md (Wilson 95% CI!)
 * ============================================================================ */
const EVAL_CHART_DATA = [
  { metric: 'Exactitud material', B0: 86, R1: 44, R2: 100 },
  { metric: '¿Se vende?', B0: 88, R1: 40, R2: 100 },
  { metric: 'Recall@4', B0: 82, R1: 52, R2: 100 },
  { metric: 'Acierto cita', B0: 63, R1: 48, R2: 92 },
  { metric: 'Abstención prec.', B0: 22, R1: 0, R2: 100 },
  { metric: 'JSON válido', B0: 100, R1: 40, R2: 100 },
];

export const Slide06Evidence: React.FC = () => (
  <div className="slide-container" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
    <div className="kicker-row">
      <span className="mono-badge emerald">
        <TrendingUp size={13} /> 06 · EVIDENCIA REAL (DESEMPATE CRITERIO B)
      </span>
      <span className="mono-badge lilac">BANCO 80 PREGUNTAS · WILSON 95% CI</span>
      <span className="mono-badge">20261206-1215-rag.md</span>
    </div>

    <div>
      <h2 className="slide-title">100% exactitud en test. 393× más rápido en p95.</h2>
      <p className="slide-subtitle">
        Comparamos <strong>B0</strong> (BM25 sin IA), <strong>R1</strong> (RAG ingenuo + LLM directo)
        y <strong>R2</strong> (nuestro RAG híbrido determinista). Umbral τ calibrado solo en dev (24
        ítems) y validado en test oculto (56 ítems).
      </p>
    </div>

    <div className="grid-4">
      <div className="card card-emerald" style={{ padding: '12px 14px' }}>
        <span className="stat-value emerald">100%</span>
        <span className="stat-label">Exactitud test (46/46)</span>
        <span className="stat-source">IC 95% [92%–100%] vs B0 85%</span>
      </div>
      <div className="card card-emerald" style={{ padding: '12px 14px' }}>
        <span className="stat-value emerald">100%</span>
        <span className="stat-label">Precisión abstención</span>
        <span className="stat-source">13/13 trampas · B0 test: 0%</span>
      </div>
      <div className="card card-lilac" style={{ padding: '12px 14px' }}>
        <span className="stat-value lilac">139 ms</span>
        <span className="stat-label">Latencia p50 R2</span>
        <span className="stat-source">p95 227 ms vs R1 89.214 ms</span>
      </div>
      <div className="card card-amber" style={{ padding: '12px 14px' }}>
        <span className="stat-value amber">+56 pts</span>
        <span className="stat-label">Mejora R2 sobre R1</span>
        <span className="stat-source">R1 JSON válido solo 40% en CPU</span>
      </div>
    </div>

    <div className="grid-asymmetric">
      <div className="card" style={{ minHeight: 225 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="stat-label">Comparativa B0 (sin IA) vs R1 (ingenuo) vs R2 (Ayni Circul)</span>
          <span className="mono-badge emerald">n: B0=80 · R1=30* · R2=80</span>
        </div>
        <div style={{ width: '100%', height: 195 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={EVAL_CHART_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(155,124,255,0.12)" vertical={false} />
              <XAxis dataKey="metric" stroke="#b4bdd8" fontSize={10.5} />
              <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} stroke="#8b95b5" fontSize={10.5} />
              <Tooltip
                contentStyle={{
                  background: '#0D1321',
                  border: '1px solid rgba(41,216,155,0.4)',
                  borderRadius: 10,
                  color: '#EEF1FC',
                  fontSize: 12,
                }}
                formatter={(val: number) => `${val}%`}
              />
              <Legend wrapperStyle={{ fontSize: 11.5 }} />
              <Bar dataKey="B0" name="B0 · Sin IA" fill="#64748B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="R1" name="R1 · RAG ingenuo" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="R2" name="R2 · Ayni Circul" fill="#29D89B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card card-emerald" style={{ justifyContent: 'space-between' }}>
        <span className="mono-badge emerald">SPLIT TEST OCULTO (n=56 · τ NUNCA LO VIO)</span>
        <table className="data-table" style={{ fontSize: '0.78rem' }}>
          <thead>
            <tr>
              <th>Métrica</th>
              <th>B0</th>
              <th style={{ color: 'var(--accent-emerald)' }}>R2</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Material</td>
              <td>85% [72–92]</td>
              <td style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>100% [92–100]</td>
            </tr>
            <tr>
              <td>Recall@4</td>
              <td>80% [67–89]</td>
              <td style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>100% [92–100]</td>
            </tr>
            <tr>
              <td>Cita válida</td>
              <td>61% [46–74]</td>
              <td style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>91% [80–97]</td>
            </tr>
            <tr>
              <td>Abstención (prec / rec)</td>
              <td>0% / 0%</td>
              <td style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>100% / 80%</td>
            </tr>
          </tbody>
        </table>
        <div className="stat-source">
          *R1 corrió en subconjunto estratificado de 30 ítems por latencia de qwen3.5:4b en CPU (ADR-11).
        </div>
      </div>
    </div>
  </div>
);
