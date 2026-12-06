import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Weight,
  ChevronRight,
  Plus,
  X,
  Check,
  Pencil,
  Trash2,
  Calendar,
  User,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Activity,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RegistroPeso {
  id: number;
  membro: string;
  data: string;
  peso: number;   // kg
  altura: number; // cm
  notas: string;
}

interface MetaPeso {
  membro: string;
  meta: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function calcIMC(peso: number, altura: number): number {
  const h = altura / 100;
  return peso / (h * h);
}

function classIMC(imc: number): { label: string; color: string; bg: string } {
  if (imc < 18.5) return { label: 'Abaixo do peso', color: 'text-blue-700',  bg: 'bg-blue-50' };
  if (imc < 25)   return { label: 'Peso normal',    color: 'text-green-700', bg: 'bg-green-50' };
  if (imc < 30)   return { label: 'Sobrepeso',      color: 'text-amber-700', bg: 'bg-amber-50' };
  if (imc < 35)   return { label: 'Obesidade I',    color: 'text-orange-700',bg: 'bg-orange-50' };
  return                  { label: 'Obesidade II+', color: 'text-red-700',   bg: 'bg-red-50' };
}

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const membros = ['Carlos Silva', 'Ana Silva', 'Dona Maria', 'Lucas Silva'];

const alturas: Record<string, number> = {
  'Carlos Silva': 178,
  'Ana Silva': 165,
  'Dona Maria': 158,
  'Lucas Silva': 172,
};

// ─── Initial data ─────────────────────────────────────────────────────────────

const initialRegistros: RegistroPeso[] = [
  { id: 1,  membro: 'Carlos Silva', data: '2026-06-24', peso: 84.2, altura: 178, notas: '' },
  { id: 2,  membro: 'Carlos Silva', data: '2026-06-17', peso: 84.8, altura: 178, notas: '' },
  { id: 3,  membro: 'Carlos Silva', data: '2026-06-10', peso: 85.1, altura: 178, notas: '' },
  { id: 4,  membro: 'Carlos Silva', data: '2026-06-03', peso: 85.5, altura: 178, notas: 'Início da dieta' },
  { id: 5,  membro: 'Carlos Silva', data: '2026-05-27', peso: 86.0, altura: 178, notas: '' },
  { id: 6,  membro: 'Ana Silva',    data: '2026-06-24', peso: 67.0, altura: 165, notas: '28ª semana de gestação' },
  { id: 7,  membro: 'Ana Silva',    data: '2026-06-10', peso: 65.5, altura: 165, notas: '' },
  { id: 8,  membro: 'Ana Silva',    data: '2026-05-27', peso: 64.0, altura: 165, notas: '' },
  { id: 9,  membro: 'Dona Maria',   data: '2026-06-20', peso: 72.3, altura: 158, notas: '' },
  { id: 10, membro: 'Dona Maria',   data: '2026-06-06', peso: 72.8, altura: 158, notas: '' },
  { id: 11, membro: 'Lucas Silva',  data: '2026-06-15', peso: 70.5, altura: 172, notas: '' },
];

const initialMetas: MetaPeso[] = [
  { membro: 'Carlos Silva', meta: 80 },
  { membro: 'Dona Maria',   meta: 68 },
];

// ─── Mini sparkline ───────────────────────────────────────────────────────────

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const w = 80; const h = 28;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={w} height={h} className="shrink-0">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary" />
    </svg>
  );
}

// ─── Form Modal ───────────────────────────────────────────────────────────────

interface FormData { membro: string; data: string; peso: string; altura: string; notas: string; }

function PesoModal({ registro, onSave, onClose }: { registro?: RegistroPeso; onSave: (d: FormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<FormData>({
    membro: registro?.membro ?? '',
    data: registro?.data ?? new Date().toISOString().slice(0, 10),
    peso: registro ? String(registro.peso) : '',
    altura: registro ? String(registro.altura) : '',
    notas: registro?.notas ?? '',
  });
  const set = (k: keyof FormData, v: string) => setForm(p => ({ ...p, [k]: v }));

  // Auto-fill altura when membro changes
  const handleMembro = (v: string) => {
    setForm(p => ({ ...p, membro: v, altura: p.altura || String(alturas[v] ?? '') }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' as const }}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">{registro ? 'Editar registro' : 'Novo registro de peso'}</h2>
          <button onClick={onClose}><X size={18} className="text-muted-foreground" /></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Membro *</Label>
            <Select value={form.membro} onValueChange={handleMembro}>
              <SelectTrigger><SelectValue placeholder="Selecionar membro" /></SelectTrigger>
              <SelectContent>{membros.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-muted-foreground mb-1 block">Peso (kg) *</Label><Input type="number" step="0.1" value={form.peso} onChange={e => set('peso', e.target.value)} placeholder="70.5" required /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">Altura (cm)</Label><Input type="number" value={form.altura} onChange={e => set('altura', e.target.value)} placeholder="170" /></div>
          </div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Data *</Label><Input type="date" value={form.data} onChange={e => set('data', e.target.value)} required /></div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Observações</Label><Input value={form.notas} onChange={e => set('notas', e.target.value)} placeholder="Ex: após exercício, em jejum..." /></div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1"><Check size={14} className="mr-1.5" /> Salvar</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PesoPage() {
  const [registros, setRegistros] = useState<RegistroPeso[]>(initialRegistros);
  const [metas] = useState<MetaPeso[]>(initialMetas);
  const [filterMembro, setFilterMembro] = useState('Todos');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<RegistroPeso | undefined>();

  const filtered = registros
    .filter(r => filterMembro === 'Todos' || r.membro === filterMembro)
    .sort((a, b) => b.data.localeCompare(a.data));

  function handleSave(data: FormData) {
    const entry = { ...data, peso: Number(data.peso), altura: Number(data.altura) || alturas[data.membro] || 170 };
    if (editing) {
      setRegistros(prev => prev.map(r => r.id === editing.id ? { ...r, ...entry } : r));
    } else {
      setRegistros(prev => [...prev, { id: Date.now(), ...entry }]);
    }
    setShowModal(false); setEditing(undefined);
  }

  // Per-member summary
  const memberSummaries = membros.map(m => {
    const items = registros.filter(r => r.membro === m).sort((a, b) => b.data.localeCompare(a.data));
    if (!items.length) return null;
    const latest = items[0];
    const prev = items[1];
    const diff = prev ? latest.peso - prev.peso : 0;
    const imc = calcIMC(latest.peso, latest.altura);
    const imcClass = classIMC(imc);
    const meta = metas.find(mt => mt.membro === m);
    const sparkValues = [...items].reverse().map(r => r.peso);
    return { m, latest, diff, imc, imcClass, meta, sparkValues, count: items.length };
  }).filter((s): s is NonNullable<typeof s> => s !== null);

  const fadeIn = {
    hidden: { opacity: 0, y: 12 },
    visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.3, delay: i * 0.06, ease: 'easeOut' as const } }),
  };

  return (
    <>
      <Helmet>
        <title>Controle de Peso — Bem-estar Guareí</title>
        <meta name="description" content="Acompanhe o peso e IMC de cada membro da família com histórico e metas." />
        <link rel="canonical" href="https://bemestargua.app/peso" />
      </Helmet>

      <AppLayout>
        <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-0.5">
              <span>Dashboard</span><ChevronRight size={12} />
              <span className="text-foreground font-medium">Controle de Peso</span>
            </div>
            <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Weight size={20} className="text-primary" /> Controle de Peso
            </h1>
          </div>
          <Button size="sm" onClick={() => { setEditing(undefined); setShowModal(true); }}>
            <Plus size={15} className="mr-1.5" /> Registrar
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Member cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {memberSummaries.map((s, i) => (
              <motion.div key={s.m} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                className="bg-white rounded-2xl border border-border shadow-sm p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <User size={14} className="text-muted-foreground" /> {s.m}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{s.count} registro(s) · último: {formatDate(s.latest.data)}</p>
                  </div>
                  <Sparkline values={s.sparkValues} />
                </div>

                <div className="flex items-end gap-3 mb-3">
                  <div>
                    <p className="text-3xl font-bold text-foreground">{s.latest.peso.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">kg</p>
                  </div>
                  <div className="mb-1">
                    {s.diff > 0.1 && <span className="text-xs text-red-500 flex items-center gap-0.5"><TrendingUp size={12} /> +{s.diff.toFixed(1)} kg</span>}
                    {s.diff < -0.1 && <span className="text-xs text-green-600 flex items-center gap-0.5"><TrendingDown size={12} /> {s.diff.toFixed(1)} kg</span>}
                    {Math.abs(s.diff) <= 0.1 && <span className="text-xs text-muted-foreground flex items-center gap-0.5"><Minus size={12} /> estável</span>}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.imcClass.bg} ${s.imcClass.color}`}>
                    IMC {s.imc.toFixed(1)} · {s.imcClass.label}
                  </span>
                  {s.meta && (
                    <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-primary/10 text-primary flex items-center gap-1">
                      <Target size={10} /> Meta: {s.meta.meta} kg ({(s.latest.peso - s.meta.meta).toFixed(1)} kg restam)
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Filter + list */}
          <motion.div custom={4} initial="hidden" animate="visible" variants={fadeIn}
            className="bg-white rounded-2xl border border-border shadow-sm p-4 flex items-center gap-3">
            <Select value={filterMembro} onValueChange={setFilterMembro}>
              <SelectTrigger className="h-9 text-sm w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os membros</SelectItem>
                {membros.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
              </SelectContent>
            </Select>
            {filterMembro !== 'Todos' && (
              <button onClick={() => setFilterMembro('Todos')} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                <X size={12} /> Limpar
              </button>
            )}
            <span className="ml-auto text-xs text-muted-foreground">{filtered.length} registro(s)</span>
          </motion.div>

          <div className="space-y-2">
            {filtered.map((r, i) => {
              const imc = calcIMC(r.peso, r.altura);
              const imcClass = classIMC(imc);
              return (
                <motion.div key={r.id} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                  className="bg-white rounded-2xl border border-border shadow-sm p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                    <Weight size={17} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-foreground">{r.peso.toFixed(1)} kg</p>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${imcClass.bg} ${imcClass.color}`}>
                        IMC {imc.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><User size={10} /> {r.membro}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar size={10} /> {formatDate(r.data)}</span>
                      {r.altura > 0 && <span className="text-xs text-muted-foreground flex items-center gap-1"><Activity size={10} /> {r.altura} cm</span>}
                    </div>
                    {r.notas && <p className="text-xs text-muted-foreground mt-0.5 italic">{r.notas}</p>}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => { setEditing(r); setShowModal(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"><Pencil size={13} /></button>
                    <button onClick={() => setRegistros(prev => prev.filter(x => x.id !== r.id))} className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={13} /></button>
                  </div>
                </motion.div>
              );
            })}
            {filtered.length === 0 && (
              <div className="bg-white rounded-2xl border border-dashed border-border p-12 text-center">
                <Weight size={32} className="text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium text-muted-foreground">Nenhum registro encontrado</p>
              </div>
            )}
          </div>

          {/* IMC reference */}
          <motion.div custom={30} initial="hidden" animate="visible" variants={fadeIn}
            className="bg-white rounded-2xl border border-border shadow-sm p-5">
            <h3 className="text-sm font-semibold text-foreground mb-3">Classificação do IMC (adultos)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { label: 'Abaixo do peso', range: '< 18,5', color: 'text-blue-700', bg: 'bg-blue-50' },
                { label: 'Peso normal',    range: '18,5–24,9', color: 'text-green-700', bg: 'bg-green-50' },
                { label: 'Sobrepeso',      range: '25–29,9', color: 'text-amber-700', bg: 'bg-amber-50' },
                { label: 'Obesidade I',    range: '30–34,9', color: 'text-orange-700', bg: 'bg-orange-50' },
                { label: 'Obesidade II+',  range: '≥ 35', color: 'text-red-700', bg: 'bg-red-50' },
              ].map(c => (
                <div key={c.label} className={`${c.bg} rounded-xl p-2.5 text-center`}>
                  <p className={`text-xs font-semibold ${c.color}`}>{c.range}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{c.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showModal && (
          <PesoModal registro={editing} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(undefined); }} />
        )}
      </AnimatePresence>
    </>
  );
}
