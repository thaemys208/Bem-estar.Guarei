import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  ChevronRight,
  Plus,
  X,
  Check,
  Pencil,
  Trash2,
  Calendar,
  Droplets,
  Baby,
  Activity,
  AlertCircle,
  ChevronLeft,
  ChevronDown,
  Smile,
  Frown,
  Meh,
  Thermometer,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

type CicloFase = 'menstruacao' | 'folicular' | 'ovulacao' | 'lutea';
type Humor = 'otimo' | 'bom' | 'neutro' | 'ruim' | 'pessimo';
type Sintoma = 'colicas' | 'dor_cabeca' | 'inchaço' | 'fadiga' | 'acne' | 'sensibilidade' | 'nausea' | 'irritabilidade';

interface CicloDia {
  date: string; // YYYY-MM-DD
  fase: CicloFase;
  fluxo?: 'leve' | 'moderado' | 'intenso';
  humor?: Humor;
  sintomas: Sintoma[];
  notas: string;
}

interface Ciclo {
  id: number;
  startDate: string;
  endDate: string;
  duracao: number;
  dias: CicloDia[];
}

interface Vacina {
  id: number;
  name: string;
  date: string;
  nextDate: string;
  local: string;
  notes: string;
}

interface Exame {
  id: number;
  name: string;
  date: string;
  nextDate: string;
  resultado: string;
  doctor: string;
}

// ─── Initial data ─────────────────────────────────────────────────────────────

const initialCiclos: Ciclo[] = [
  {
    id: 1, startDate: '2026-06-01', endDate: '2026-06-05', duracao: 28,
    dias: [
      { date: '2026-06-01', fase: 'menstruacao', fluxo: 'moderado', humor: 'ruim', sintomas: ['colicas', 'fadiga'], notas: 'Início do ciclo' },
      { date: '2026-06-02', fase: 'menstruacao', fluxo: 'intenso', humor: 'ruim', sintomas: ['colicas', 'dor_cabeca'], notas: '' },
      { date: '2026-06-03', fase: 'menstruacao', fluxo: 'moderado', humor: 'neutro', sintomas: ['fadiga'], notas: '' },
      { date: '2026-06-04', fase: 'menstruacao', fluxo: 'leve', humor: 'neutro', sintomas: [], notas: '' },
      { date: '2026-06-05', fase: 'menstruacao', fluxo: 'leve', humor: 'bom', sintomas: [], notas: 'Fim da menstruação' },
    ],
  },
  {
    id: 2, startDate: '2026-05-04', endDate: '2026-05-08', duracao: 28,
    dias: [],
  },
];

const initialVacinas: Vacina[] = [
  { id: 1, name: 'HPV (Gardasil)', date: '2025-03-15', nextDate: '2026-03-15', local: 'UBS Guareí', notes: 'Dose de reforço anual' },
  { id: 2, name: 'Influenza', date: '2026-04-10', nextDate: '2027-04-10', local: 'UBS Guareí', notes: 'Campanha anual' },
  { id: 3, name: 'Hepatite B', date: '2024-01-20', nextDate: '', local: 'Clínica Saúde da Mulher', notes: 'Esquema completo (3 doses)' },
];

const initialExames: Exame[] = [
  { id: 1, name: 'Papanicolau', date: '2026-02-14', nextDate: '2027-02-14', resultado: 'Normal', doctor: 'Dra. Beatriz Costa' },
  { id: 2, name: 'Mamografia', date: '2025-11-20', nextDate: '2026-11-20', resultado: 'Normal – BI-RADS 1', doctor: 'Dra. Beatriz Costa' },
  { id: 3, name: 'Ultrassom Pélvico', date: '2026-06-15', nextDate: '', resultado: 'Sem alterações', doctor: 'Dra. Beatriz Costa' },
  { id: 4, name: 'Hormônios (TSH, T4)', date: '2026-06-10', nextDate: '2026-12-10', resultado: 'TSH: 2.1 – Normal', doctor: 'Dr. Roberto Alves' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function getDaysUntil(iso: string) {
  if (!iso) return null;
  const diff = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  return diff;
}

const humorIcon: Record<Humor, React.ReactNode> = {
  otimo: <Smile size={14} className="text-green-500" />,
  bom: <Smile size={14} className="text-lime-500" />,
  neutro: <Meh size={14} className="text-yellow-500" />,
  ruim: <Frown size={14} className="text-orange-500" />,
  pessimo: <Frown size={14} className="text-red-500" />,
};

const sintomaInfo: Record<Sintoma, { label: string; icon: React.ReactNode }> = {
  colicas: { label: 'Cólicas', icon: <Zap size={11} /> },
  dor_cabeca: { label: 'Dor de cabeça', icon: <Thermometer size={11} /> },
  inchaço: { label: 'Inchaço', icon: <Activity size={11} /> },
  fadiga: { label: 'Fadiga', icon: <Activity size={11} /> },
  acne: { label: 'Acne', icon: <AlertCircle size={11} /> },
  sensibilidade: { label: 'Sensibilidade', icon: <Heart size={11} /> },
  nausea: { label: 'Náusea', icon: <Thermometer size={11} /> },
  irritabilidade: { label: 'Irritabilidade', icon: <Zap size={11} /> },
};

// ─── Cycle Calendar ───────────────────────────────────────────────────────────

function CycleCalendar({ ciclos }: { ciclos: Ciclo[] }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = viewDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  // Build a map of date → dia info
  const diaMap: Record<string, CicloDia> = {};
  ciclos.forEach(c => c.dias.forEach(d => { diaMap[d.date] = d; }));

  // Predict next cycle
  const lastCiclo = ciclos[0];
  const nextStart = lastCiclo
    ? new Date(new Date(lastCiclo.startDate).getTime() + lastCiclo.duracao * 86400000)
    : null;

  function getDayClass(dayNum: number) {
    const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const dia = diaMap[iso];
    const isToday = iso === today.toISOString().slice(0, 10);
    const isPredicted = nextStart && iso === nextStart.toISOString().slice(0, 10);

    if (dia?.fase === 'menstruacao') return 'bg-red-400 text-white font-semibold';
    if (dia?.fase === 'ovulacao') return 'bg-purple-400 text-white font-semibold';
    if (dia?.fase === 'folicular') return 'bg-pink-200 text-pink-800';
    if (dia?.fase === 'lutea') return 'bg-indigo-200 text-indigo-800';
    if (isPredicted) return 'bg-red-100 text-red-600 border border-red-300 border-dashed';
    if (isToday) return 'bg-primary text-primary-foreground font-bold';
    return 'text-foreground hover:bg-muted';
  }

  return (
    <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground capitalize">{monthName}</h3>
        <div className="flex gap-1">
          <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft size={15} />
          </button>
          <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-1">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
          <div key={i} className="text-center text-xs font-medium text-muted-foreground py-1">{d}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-0.5">
        {Array.from({ length: firstDay }).map((_, i) => <div key={`e-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          return (
            <div key={day} className={`aspect-square flex items-center justify-center rounded-lg text-xs cursor-default transition-colors ${getDayClass(day)}`}>
              {day}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-border">
        {[
          { color: 'bg-red-400', label: 'Menstruação' },
          { color: 'bg-purple-400', label: 'Ovulação' },
          { color: 'bg-pink-200', label: 'Folicular' },
          { color: 'bg-indigo-200', label: 'Lútea' },
          { color: 'bg-primary', label: 'Hoje' },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded-full ${l.color}`} />
            <span className="text-xs text-muted-foreground">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Log Dia Modal ────────────────────────────────────────────────────────────

interface LogDiaModalProps {
  onSave: (dia: Omit<CicloDia, 'fase'>) => void;
  onClose: () => void;
}

function LogDiaModal({ onSave, onClose }: LogDiaModalProps) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [fluxo, setFluxo] = useState<'leve' | 'moderado' | 'intenso' | ''>('');
  const [humor, setHumor] = useState<Humor>('neutro');
  const [sintomas, setSintomas] = useState<Sintoma[]>([]);
  const [notas, setNotas] = useState('');

  function toggleSintoma(s: Sintoma) {
    setSintomas(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({ date, fluxo: fluxo || undefined, humor, sintomas, notas });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: 'easeOut' as const }}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Registrar dia do ciclo</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Data</Label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} required />
          </div>

          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-2 block">Fluxo menstrual</Label>
            <div className="flex gap-2">
              {(['', 'leve', 'moderado', 'intenso'] as const).map(f => (
                <button key={f} type="button" onClick={() => setFluxo(f)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${fluxo === f ? 'bg-red-100 border-red-300 text-red-700' : 'border-border text-muted-foreground hover:border-red-200'}`}>
                  {f === '' ? 'Nenhum' : f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-2 block">Humor</Label>
            <div className="flex gap-2">
              {(['otimo', 'bom', 'neutro', 'ruim', 'pessimo'] as Humor[]).map(h => (
                <button key={h} type="button" onClick={() => setHumor(h)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all flex flex-col items-center gap-1 ${humor === h ? 'bg-muted border-primary' : 'border-border hover:border-muted-foreground/40'}`}>
                  {humorIcon[h]}
                  <span className="capitalize text-[10px]">{h === 'otimo' ? 'Ótimo' : h.charAt(0).toUpperCase() + h.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-2 block">Sintomas</Label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(sintomaInfo) as Sintoma[]).map(s => (
                <button key={s} type="button" onClick={() => toggleSintoma(s)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all ${sintomas.includes(s) ? 'bg-pink-100 border-pink-300 text-pink-700' : 'border-border text-muted-foreground hover:border-pink-200'}`}>
                  {sintomaInfo[s].icon} {sintomaInfo[s].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Notas</Label>
            <Input value={notas} onChange={e => setNotas(e.target.value)} placeholder="Como você está se sentindo?" />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1">
              <Check size={15} className="mr-1.5" /> Salvar
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Exame / Vacina Modals ────────────────────────────────────────────────────

interface ExameFormData { name: string; date: string; nextDate: string; resultado: string; doctor: string; }
interface VacinaFormData { name: string; date: string; nextDate: string; local: string; notes: string; }

function ExameModal({ exame, onSave, onClose }: { exame?: Exame; onSave: (d: ExameFormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<ExameFormData>(exame ?? { name: '', date: '', nextDate: '', resultado: '', doctor: '' });
  const set = (k: keyof ExameFormData, v: string) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }} className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">{exame ? 'Editar exame' : 'Novo exame preventivo'}</h2>
          <button onClick={onClose}><X size={18} className="text-muted-foreground" /></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-3">
          <div><Label className="text-xs text-muted-foreground mb-1 block">Nome do exame *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-muted-foreground mb-1 block">Data realizado</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">Próximo exame</Label><Input type="date" value={form.nextDate} onChange={e => set('nextDate', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Resultado</Label><Input value={form.resultado} onChange={e => set('resultado', e.target.value)} placeholder="Ex: Normal" /></div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Médico(a)</Label><Input value={form.doctor} onChange={e => set('doctor', e.target.value)} /></div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1"><Check size={14} className="mr-1" /> Salvar</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function VacinaModal({ vacina, onSave, onClose }: { vacina?: Vacina; onSave: (d: VacinaFormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<VacinaFormData>(vacina ?? { name: '', date: '', nextDate: '', local: '', notes: '' });
  const set = (k: keyof VacinaFormData, v: string) => setForm(p => ({ ...p, [k]: v }));
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }} className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">{vacina ? 'Editar vacina' : 'Nova vacina'}</h2>
          <button onClick={onClose}><X size={18} className="text-muted-foreground" /></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-3">
          <div><Label className="text-xs text-muted-foreground mb-1 block">Nome da vacina *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-muted-foreground mb-1 block">Data aplicada</Label><Input type="date" value={form.date} onChange={e => set('date', e.target.value)} /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">Próxima dose</Label><Input type="date" value={form.nextDate} onChange={e => set('nextDate', e.target.value)} /></div>
          </div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Local</Label><Input value={form.local} onChange={e => set('local', e.target.value)} /></div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Observações</Label><Input value={form.notes} onChange={e => set('notes', e.target.value)} /></div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1"><Check size={14} className="mr-1" /> Salvar</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type Tab = 'ciclo' | 'preventivos' | 'vacinas';

export default function SaudeFemininaPage() {
  const [tab, setTab] = useState<Tab>('ciclo');
  const [ciclos, setCiclos] = useState<Ciclo[]>(initialCiclos);
  const [exames, setExames] = useState<Exame[]>(initialExames);
  const [vacinas, setVacinas] = useState<Vacina[]>(initialVacinas);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showExameModal, setShowExameModal] = useState(false);
  const [showVacinaModal, setShowVacinaModal] = useState(false);
  const [editingExame, setEditingExame] = useState<Exame | undefined>();
  const [editingVacina, setEditingVacina] = useState<Vacina | undefined>();
  const [expandedCiclo, setExpandedCiclo] = useState<number | null>(ciclos[0]?.id ?? null);

  // Cycle stats
  const lastCiclo = ciclos[0];
  const avgDuracao = ciclos.length > 1
    ? Math.round(ciclos.reduce((a, c) => a + c.duracao, 0) / ciclos.length)
    : lastCiclo?.duracao ?? 28;
  const nextStart = lastCiclo
    ? new Date(new Date(lastCiclo.startDate).getTime() + lastCiclo.duracao * 86400000)
    : null;
  const daysUntilNext = nextStart ? getDaysUntil(nextStart.toISOString().slice(0, 10)) : null;

  function handleLogDia(dia: Omit<CicloDia, 'fase'>) {
    const fase: CicloFase = dia.fluxo ? 'menstruacao' : 'folicular';
    const fullDia: CicloDia = { ...dia, fase };
    setCiclos(prev => {
      const updated = [...prev];
      if (updated.length === 0) {
        updated.unshift({ id: Date.now(), startDate: dia.date, endDate: dia.date, duracao: 28, dias: [fullDia] });
      } else {
        const existing = updated[0].dias.findIndex(d => d.date === dia.date);
        if (existing >= 0) updated[0].dias[existing] = fullDia;
        else updated[0] = { ...updated[0], dias: [...updated[0].dias, fullDia].sort((a, b) => a.date.localeCompare(b.date)) };
      }
      return updated;
    });
    setShowLogModal(false);
  }

  function handleSaveExame(data: ExameFormData) {
    if (editingExame) {
      setExames(prev => prev.map(e => e.id === editingExame.id ? { ...e, ...data } : e));
    } else {
      setExames(prev => [...prev, { id: Date.now(), ...data }]);
    }
    setShowExameModal(false); setEditingExame(undefined);
  }

  function handleSaveVacina(data: VacinaFormData) {
    if (editingVacina) {
      setVacinas(prev => prev.map(v => v.id === editingVacina.id ? { ...v, ...data } : v));
    } else {
      setVacinas(prev => [...prev, { id: Date.now(), ...data }]);
    }
    setShowVacinaModal(false); setEditingVacina(undefined);
  }

  const fadeIn = {
    hidden: { opacity: 0, y: 12 },
    visible: (i: number) => ({
      opacity: 1, y: 0,
      transition: { duration: 0.3, delay: i * 0.06, ease: 'easeOut' as const },
    }),
  };

  return (
    <>
      <Helmet>
        <title>Saúde da Mulher — Bem-estar Guareí</title>
        <meta name="description" content="Acompanhe o ciclo menstrual, exames preventivos e vacinas femininas." />
        <link rel="canonical" href="https://bemestargua.app/saude-feminina" />
      </Helmet>

      <AppLayout>
        {/* Header */}
        <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-0.5">
              <span>Dashboard</span><ChevronRight size={12} />
              <span className="text-foreground font-medium">Saúde da Mulher</span>
            </div>
            <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Heart size={20} className="text-pink-500" />
              Saúde da Mulher
            </h1>
          </div>
          <Button size="sm" onClick={() => {
            if (tab === 'ciclo') setShowLogModal(true);
            else if (tab === 'preventivos') { setEditingExame(undefined); setShowExameModal(true); }
            else { setEditingVacina(undefined); setShowVacinaModal(true); }
          }}>
            <Plus size={15} className="mr-1.5" />
            {tab === 'ciclo' ? 'Registrar dia' : tab === 'preventivos' ? 'Novo exame' : 'Nova vacina'}
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: 'Próxima menstruação',
                value: daysUntilNext !== null ? (daysUntilNext <= 0 ? 'Hoje' : `${daysUntilNext} dias`) : '—',
                sub: nextStart ? formatDate(nextStart.toISOString().slice(0, 10)) : '—',
                icon: Droplets, color: 'text-red-500', bg: 'bg-red-50',
              },
              {
                label: 'Duração média do ciclo',
                value: `${avgDuracao} dias`,
                sub: `${ciclos.length} ciclo(s) registrado(s)`,
                icon: Calendar, color: 'text-pink-600', bg: 'bg-pink-50',
              },
              {
                label: 'Exames preventivos',
                value: exames.length,
                sub: `${exames.filter(e => e.nextDate && getDaysUntil(e.nextDate)! < 60).length} próximos do prazo`,
                icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50',
              },
              {
                label: 'Vacinas registradas',
                value: vacinas.length,
                sub: `${vacinas.filter(v => v.nextDate && getDaysUntil(v.nextDate)! < 90).length} com reforço próximo`,
                icon: Baby, color: 'text-indigo-600', bg: 'bg-indigo-50',
              },
            ].map((card, i) => (
              <motion.div key={card.label} custom={i} initial="hidden" animate="visible" variants={fadeIn} className="bg-white rounded-2xl p-4 border border-border shadow-sm">
                <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center mb-2`}>
                  <card.icon size={17} className={card.color} />
                </div>
                <p className="text-xl font-bold text-foreground">{card.value}</p>
                <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <motion.div custom={4} initial="hidden" animate="visible" variants={fadeIn} className="flex gap-1 p-1 bg-muted rounded-xl w-fit">
            {([
              { key: 'ciclo', label: 'Ciclo Menstrual', icon: Droplets },
              { key: 'preventivos', label: 'Exames Preventivos', icon: Activity },
              { key: 'vacinas', label: 'Vacinas', icon: Baby },
            ] as { key: Tab; label: string; icon: React.ElementType }[]).map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${tab === t.key ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </motion.div>

          {/* Tab content */}
          <AnimatePresence mode="wait">

            {/* ── Ciclo ── */}
            {tab === 'ciclo' && (
              <motion.div key="ciclo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <CycleCalendar ciclos={ciclos} />

                {/* Cycle history */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">Histórico de ciclos</h3>
                  {ciclos.map((ciclo, i) => (
                    <motion.div key={ciclo.id} custom={i} initial="hidden" animate="visible" variants={fadeIn} className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                      <button
                        className="w-full flex items-center gap-3 p-4 hover:bg-muted/40 transition-colors"
                        onClick={() => setExpandedCiclo(prev => prev === ciclo.id ? null : ciclo.id)}
                      >
                        <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                          <Droplets size={16} className="text-red-500" />
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-sm font-semibold text-foreground">
                            Ciclo de {new Date(ciclo.startDate).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(ciclo.startDate)} → {formatDate(ciclo.endDate)} · {ciclo.duracao} dias de ciclo
                          </p>
                        </div>
                        <ChevronDown size={15} className={`text-muted-foreground transition-transform ${expandedCiclo === ciclo.id ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {expandedCiclo === ciclo.id && ciclo.dias.length > 0 && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden border-t border-border"
                          >
                            <div className="p-4 space-y-2">
                              {ciclo.dias.map(dia => (
                                <div key={dia.date} className="flex items-start gap-3 p-2 rounded-xl bg-muted">
                                  <span className="text-xs font-semibold text-primary w-16 shrink-0">{formatDate(dia.date)}</span>
                                  <div className="flex-1 flex flex-wrap gap-1.5 items-center">
                                    {dia.fluxo && (
                                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full flex items-center gap-1">
                                        <Droplets size={10} /> {dia.fluxo}
                                      </span>
                                    )}
                                    {dia.humor && (
                                      <span className="text-xs bg-white border border-border px-2 py-0.5 rounded-full flex items-center gap-1">
                                        {humorIcon[dia.humor]}
                                        {dia.humor === 'otimo' ? 'Ótimo' : dia.humor.charAt(0).toUpperCase() + dia.humor.slice(1)}
                                      </span>
                                    )}
                                    {dia.sintomas.map(s => (
                                      <span key={s} className="text-xs bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                                        {sintomaInfo[s].icon} {sintomaInfo[s].label}
                                      </span>
                                    ))}
                                    {dia.notas && <span className="text-xs text-muted-foreground italic">{dia.notas}</span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Preventivos ── */}
            {tab === 'preventivos' && (
              <motion.div key="preventivos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {exames.map((exame, i) => {
                  const days = exame.nextDate ? getDaysUntil(exame.nextDate) : null;
                  const urgent = days !== null && days < 60;
                  return (
                    <motion.div key={exame.id} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                      className={`bg-white rounded-2xl border shadow-sm p-4 ${urgent ? 'border-amber-300' : 'border-border'}`}>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center shrink-0">
                          <Activity size={18} className="text-purple-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{exame.name}</p>
                              <p className="text-xs text-muted-foreground">{exame.doctor}</p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <button onClick={() => { setEditingExame(exame); setShowExameModal(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"><Pencil size={13} /></button>
                              <button onClick={() => setExames(prev => prev.filter(e => e.id !== exame.id))} className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={13} /></button>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-3 mt-2">
                            {exame.date && <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar size={11} /> Realizado: {formatDate(exame.date)}</span>}
                            {exame.nextDate && (
                              <span className={`text-xs flex items-center gap-1 font-medium ${urgent ? 'text-amber-600' : 'text-muted-foreground'}`}>
                                {urgent && <AlertCircle size={11} />}
                                Próximo: {formatDate(exame.nextDate)} {days !== null && days >= 0 ? `(${days} dias)` : days !== null ? '(vencido)' : ''}
                              </span>
                            )}
                            {exame.resultado && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{exame.resultado}</span>}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
                {exames.length === 0 && (
                  <div className="bg-white rounded-2xl border border-dashed border-border p-10 text-center">
                    <Activity size={32} className="text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-medium text-muted-foreground">Nenhum exame registrado</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Vacinas ── */}
            {tab === 'vacinas' && (
              <motion.div key="vacinas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {vacinas.map((vacina, i) => {
                  const days = vacina.nextDate ? getDaysUntil(vacina.nextDate) : null;
                  const urgent = days !== null && days < 90;
                  return (
                    <motion.div key={vacina.id} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                      className={`bg-white rounded-2xl border shadow-sm p-4 ${urgent ? 'border-amber-300' : 'border-border'}`}>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                          <Baby size={18} className="text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{vacina.name}</p>
                              <p className="text-xs text-muted-foreground">{vacina.local}</p>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <button onClick={() => { setEditingVacina(vacina); setShowVacinaModal(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"><Pencil size={13} /></button>
                              <button onClick={() => setVacinas(prev => prev.filter(v => v.id !== vacina.id))} className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={13} /></button>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-3 mt-2">
                            {vacina.date && <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar size={11} /> Aplicada: {formatDate(vacina.date)}</span>}
                            {vacina.nextDate && (
                              <span className={`text-xs flex items-center gap-1 font-medium ${urgent ? 'text-amber-600' : 'text-muted-foreground'}`}>
                                {urgent && <AlertCircle size={11} />}
                                Reforço: {formatDate(vacina.nextDate)} {days !== null && days >= 0 ? `(${days} dias)` : days !== null ? '(vencido)' : ''}
                              </span>
                            )}
                            {vacina.notes && <span className="text-xs text-muted-foreground italic">{vacina.notes}</span>}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
                {vacinas.length === 0 && (
                  <div className="bg-white rounded-2xl border border-dashed border-border p-10 text-center">
                    <Baby size={32} className="text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-medium text-muted-foreground">Nenhuma vacina registrada</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showLogModal && <LogDiaModal onSave={handleLogDia} onClose={() => setShowLogModal(false)} />}
        {showExameModal && <ExameModal exame={editingExame} onSave={handleSaveExame} onClose={() => { setShowExameModal(false); setEditingExame(undefined); }} />}
        {showVacinaModal && <VacinaModal vacina={editingVacina} onSave={handleSaveVacina} onClose={() => { setShowVacinaModal(false); setEditingVacina(undefined); }} />}
      </AnimatePresence>
    </>
  );
}
