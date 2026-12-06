import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Plus,
  X,
  Check,
  Pencil,
  Trash2,
  Heart,
  Droplets,
  Thermometer,
  Wind,
  Minus,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';
import { sinais_vitais } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type TipoSinal = 'pressao' | 'frequencia' | 'temperatura' | 'saturacao' | 'glicemia' | 'frequencia_resp';
type Status = 'normal' | 'atencao' | 'critico';

interface SinalVital {
  id: number;
  tipo: TipoSinal;
  valor: string;
  valor2?: string;
  data: string;
  hora: string;
  membro: string;
  notas: string;
}

interface FormData {
  tipo: TipoSinal;
  valor: string;
  valor2: string;
  data: string;
  hora: string;
  membro: string;
  notas: string;
}

// ─── Config (lógica pura — sem strings visíveis ao usuário) ───────────────────

const tipoIcons: Record<TipoSinal, React.ElementType> = {
  pressao: Activity,
  frequencia: Heart,
  temperatura: Thermometer,
  saturacao: Droplets,
  glicemia: Droplets,
  frequencia_resp: Wind,
};

const tipoColors: Record<TipoSinal, { color: string; bg: string; border: string; activeBg: string }> = {
  pressao:        { color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200',   activeBg: 'bg-blue-600' },
  frequencia:     { color: 'text-pink-600',   bg: 'bg-pink-50',   border: 'border-pink-200',   activeBg: 'bg-pink-600' },
  temperatura:    { color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', activeBg: 'bg-orange-600' },
  saturacao:      { color: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-200',   activeBg: 'bg-teal-600' },
  glicemia:       { color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', activeBg: 'bg-purple-600' },
  frequencia_resp:{ color: 'text-cyan-600',   bg: 'bg-cyan-50',   border: 'border-cyan-200',   activeBg: 'bg-cyan-600' },
};

const statusColors: Record<Status, { color: string; bg: string; border: string }> = {
  normal:  { color: 'text-green-700', bg: 'bg-green-100', border: 'border-green-300' },
  atencao: { color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-300' },
  critico: { color: 'text-red-700',   bg: 'bg-red-100',   border: 'border-red-300' },
};

function avaliar(tipo: TipoSinal, valor: string, valor2?: string): Status {
  switch (tipo) {
    case 'pressao': {
      const s = Number(valor); const d = Number(valor2 ?? '0');
      if (s >= 180 || d >= 120) return 'critico';
      if (s >= 140 || d >= 90)  return 'atencao';
      return 'normal';
    }
    case 'frequencia': {
      const n = Number(valor);
      if (n < 40 || n > 150) return 'critico';
      if (n < 60 || n > 100) return 'atencao';
      return 'normal';
    }
    case 'temperatura': {
      const n = Number(valor.replace(',', '.'));
      if (n >= 39.5 || n < 35)  return 'critico';
      if (n >= 37.5 || n < 36)  return 'atencao';
      return 'normal';
    }
    case 'saturacao': {
      const n = Number(valor);
      if (n < 90) return 'critico';
      if (n < 95) return 'atencao';
      return 'normal';
    }
    case 'glicemia': {
      const n = Number(valor);
      if (n < 50 || n > 300) return 'critico';
      if (n < 70 || n > 126)  return 'atencao';
      return 'normal';
    }
    case 'frequencia_resp': {
      const n = Number(valor);
      if (n < 8 || n > 30)   return 'critico';
      if (n < 12 || n > 20)  return 'atencao';
      return 'normal';
    }
  }
}

const membros = ['Carlos Silva', 'Ana Silva', 'Dona Maria', 'Lucas Silva'];

const initialSinais: SinalVital[] = [
  { id: 1,  tipo: 'pressao',        valor: '138', valor2: '88', data: '2026-06-24', hora: '08:00', membro: 'Carlos Silva', notas: 'Medido em repouso' },
  { id: 2,  tipo: 'pressao',        valor: '130', valor2: '82', data: '2026-06-20', hora: '08:15', membro: 'Carlos Silva', notas: '' },
  { id: 3,  tipo: 'frequencia',     valor: '72',               data: '2026-06-24', hora: '08:05', membro: 'Carlos Silva', notas: '' },
  { id: 4,  tipo: 'temperatura',    valor: '36,8',             data: '2026-06-22', hora: '10:00', membro: 'Ana Silva',    notas: '' },
  { id: 5,  tipo: 'temperatura',    valor: '38,2',             data: '2026-06-18', hora: '19:30', membro: 'Ana Silva',    notas: 'Leve febre, tomou dipirona' },
  { id: 6,  tipo: 'saturacao',      valor: '98',               data: '2026-06-24', hora: '08:10', membro: 'Carlos Silva', notas: '' },
  { id: 7,  tipo: 'glicemia',       valor: '105',              data: '2026-06-23', hora: '07:00', membro: 'Dona Maria',   notas: 'Jejum de 8h' },
  { id: 8,  tipo: 'glicemia',       valor: '142',              data: '2026-06-20', hora: '07:00', membro: 'Dona Maria',   notas: 'Acima do esperado' },
  { id: 9,  tipo: 'frequencia_resp',valor: '16',               data: '2026-06-24', hora: '08:12', membro: 'Carlos Silva', notas: '' },
];

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function displayValor(s: SinalVital) {
  return s.tipo === 'pressao' ? `${s.valor}/${s.valor2}` : s.valor;
}

// ─── Tipo Selector Card ───────────────────────────────────────────────────────

function TipoCard({ tipo, selected, onSelect }: { tipo: TipoSinal; selected: boolean; onSelect: () => void }) {
  const Icon = tipoIcons[tipo];
  const c = tipoColors[tipo];
  const cfg = sinais_vitais.tipos[tipo];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all min-h-[80px] ${
        selected
          ? `${c.activeBg} border-transparent text-white shadow-md`
          : `bg-white ${c.border} ${c.color} hover:${c.bg}`
      }`}
    >
      <Icon size={28} />
      <span className="text-xs font-semibold text-center leading-tight">{cfg.label}</span>
    </button>
  );
}

// ─── Input Card ───────────────────────────────────────────────────────────────

function InputCard({ tipo, valor, valor2, onChange, onChangeValor2 }: {
  tipo: TipoSinal;
  valor: string;
  valor2: string;
  onChange: (v: string) => void;
  onChangeValor2: (v: string) => void;
}) {
  const cfg = sinais_vitais.tipos[tipo];
  const c = tipoColors[tipo];
  const Icon = tipoIcons[tipo];

  return (
    <div className={`rounded-2xl border-2 ${c.border} ${c.bg} p-5`}>
      <div className={`flex items-center gap-3 mb-4 ${c.color}`}>
        <div className={`w-12 h-12 rounded-xl ${c.activeBg} flex items-center justify-center`}>
          <Icon size={24} className="text-white" />
        </div>
        <div>
          <p className="font-bold text-base text-foreground">{cfg.label}</p>
          <p className="text-xs text-muted-foreground">{cfg.hint}</p>
        </div>
      </div>

      {tipo === 'pressao' ? (
        <div className="flex gap-3 items-center">
          <div className="flex-1">
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Sistólica</Label>
            <Input
              value={valor}
              onChange={e => onChange(e.target.value)}
              placeholder={cfg.placeholder1}
              inputMode="numeric"
              className="h-14 text-xl font-bold text-center rounded-xl border-2"
            />
          </div>
          <span className="text-2xl font-bold text-muted-foreground mt-5">/</span>
          <div className="flex-1">
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Diastólica</Label>
            <Input
              value={valor2}
              onChange={e => onChangeValor2(e.target.value)}
              placeholder={'placeholder2' in cfg ? cfg.placeholder2 : ''}
              inputMode="numeric"
              className="h-14 text-xl font-bold text-center rounded-xl border-2"
            />
          </div>
          <div className="mt-5">
            <span className="text-sm font-semibold text-muted-foreground">{cfg.unidade}</span>
          </div>
        </div>
      ) : (
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <Input
              value={valor}
              onChange={e => onChange(e.target.value)}
              placeholder={cfg.placeholder1}
              inputMode={tipo === 'temperatura' ? 'decimal' : 'numeric'}
              className="h-16 text-2xl font-bold text-center rounded-xl border-2"
            />
          </div>
          <div className="pb-3">
            <span className="text-sm font-semibold text-muted-foreground">{cfg.unidade}</span>
          </div>
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-3">
        <span className="font-semibold">Normal: </span>
        <span>{cfg.normal}</span>
      </p>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function SinalModal({ sinal, onSave, onClose }: {
  sinal?: SinalVital;
  onSave: (d: FormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormData>({
    tipo:   sinal?.tipo   ?? 'pressao',
    valor:  sinal?.valor  ?? '',
    valor2: sinal?.valor2 ?? '',
    data:   sinal?.data   ?? new Date().toISOString().slice(0, 10),
    hora:   sinal?.hora   ?? new Date().toTimeString().slice(0, 5),
    membro: sinal?.membro ?? '',
    notas:  sinal?.notas  ?? '',
  });

  const set = (k: keyof FormData, v: string) => setForm(p => ({ ...p, [k]: v }));

  const tipos: TipoSinal[] = ['pressao', 'frequencia', 'temperatura', 'saturacao', 'glicemia', 'frequencia_resp'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ duration: 0.25, ease: 'easeOut' as const }}
        className="relative bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-border sticky top-0 bg-white z-10 rounded-t-3xl">
          <h2 className="text-lg font-bold text-foreground">
            {sinal ? sinais_vitais.modalEditTitle : sinais_vitais.modalAddTitle}
          </h2>
          <button
            onClick={onClose}
            aria-label={sinais_vitais.cancelButton}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <Label className="text-sm font-semibold text-foreground mb-3 block">
              {sinais_vitais.selectTipoLabel}
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {tipos.map(t => (
                <TipoCard
                  key={t}
                  tipo={t}
                  selected={form.tipo === t}
                  onSelect={() => set('tipo', t)}
                />
              ))}
            </div>
          </div>

          <InputCard
            tipo={form.tipo}
            valor={form.valor}
            valor2={form.valor2}
            onChange={v => set('valor', v)}
            onChangeValor2={v => set('valor2', v)}
          />

          <div>
            <Label className="text-sm font-semibold text-foreground mb-2 block">
              {sinais_vitais.memberLabel}
            </Label>
            <Select value={form.membro} onValueChange={v => set('membro', v)}>
              <SelectTrigger className="h-14 rounded-xl text-base">
                <SelectValue placeholder="Selecione o membro" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Carlos Silva">Carlos Silva</SelectItem>
                <SelectItem value="Ana Silva">Ana Silva</SelectItem>
                <SelectItem value="Dona Maria">Dona Maria</SelectItem>
                <SelectItem value="Lucas Silva">Lucas Silva</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm font-semibold text-foreground mb-2 block">
                {sinais_vitais.dateLabel}
              </Label>
              <Input
                type="date"
                value={form.data}
                onChange={e => set('data', e.target.value)}
                className="h-14 rounded-xl text-base"
              />
            </div>
            <div>
              <Label className="text-sm font-semibold text-foreground mb-2 block">
                {sinais_vitais.timeLabel}
              </Label>
              <Input
                type="time"
                value={form.hora}
                onChange={e => set('hora', e.target.value)}
                className="h-14 rounded-xl text-base"
              />
            </div>
          </div>

          <div>
            <Label className="text-sm font-semibold text-foreground mb-2 block">
              {sinais_vitais.notesLabel}
            </Label>
            <textarea
              value={form.notas}
              onChange={e => set('notas', e.target.value)}
              placeholder={sinais_vitais.notesPlaceholder}
              rows={3}
              className="w-full rounded-xl border-2 border-border px-4 py-3 text-base resize-none focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 h-14 rounded-xl text-base font-semibold"
            >
              {sinais_vitais.cancelButton}
            </Button>
            <Button
              onClick={() => onSave(form)}
              className="flex-1 h-14 rounded-xl text-base font-semibold"
            >
              {sinais_vitais.saveButton}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Record Card ──────────────────────────────────────────────────────────────

function SinalCard({ sinal, onEdit, onDelete }: {
  sinal: SinalVital;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const status = avaliar(sinal.tipo, sinal.valor, sinal.valor2);
  const sc = statusColors[status];
  const tc = tipoColors[sinal.tipo];
  const Icon = tipoIcons[sinal.tipo];
  const cfg = sinais_vitais.tipos[sinal.tipo];
  const StatusIcon = status === 'normal' ? Check : status === 'atencao' ? Minus : X;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="bg-white rounded-2xl border-2 border-border overflow-hidden"
    >
      <button
        onClick={() => setExpanded(p => !p)}
        className="w-full flex items-center gap-4 p-4 text-left"
        aria-expanded={expanded}
      >
        <div className={`w-14 h-14 rounded-2xl ${tc.bg} ${tc.border} border-2 flex items-center justify-center shrink-0`}>
          <Icon size={26} className={tc.color} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-bold text-foreground text-base">{cfg.label}</p>
          <p className="text-muted-foreground text-sm">{sinal.membro}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{formatDate(sinal.data)} às {sinal.hora}</p>
        </div>

        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="text-xl font-bold text-foreground">
            {displayValor(sinal)}
          </span>
          <span className="text-xs font-medium text-muted-foreground">{cfg.unidade}</span>
          <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${sc.bg} ${sc.color}`}>
            <StatusIcon size={10} />
            {sinais_vitais.statusLabels[status]}
          </span>
        </div>

        <ChevronDown
          size={18}
          className={`text-muted-foreground transition-transform shrink-0 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 border-t border-border pt-3 space-y-3">
              {sinal.notas && (
                <p className="text-sm text-muted-foreground bg-muted rounded-xl px-4 py-3">
                  {sinal.notas}
                </p>
              )}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={onEdit}
                  className="flex-1 h-12 rounded-xl gap-2 text-sm font-semibold"
                >
                  <Pencil size={16} />
                  {sinais_vitais.editButton}
                </Button>
                <Button
                  variant="outline"
                  onClick={onDelete}
                  className="flex-1 h-12 rounded-xl gap-2 text-sm font-semibold text-red-600 border-red-200 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  {sinais_vitais.deleteButton}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Quick-add type buttons ───────────────────────────────────────────────────

function QuickTypeButton({ tipo, onAdd }: { tipo: TipoSinal; onAdd: (t: TipoSinal) => void }) {
  const Icon = tipoIcons[tipo];
  const c = tipoColors[tipo];
  const cfg = sinais_vitais.tipos[tipo];
  return (
    <button
      onClick={() => onAdd(tipo)}
      className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 ${c.border} ${c.bg} hover:shadow-md transition-all min-h-[88px]`}
    >
      <div className={`w-12 h-12 rounded-xl ${c.activeBg} flex items-center justify-center`}>
        <Icon size={24} className="text-white" />
      </div>
      <span className={`text-xs font-semibold text-center leading-tight ${c.color}`}>{cfg.label}</span>
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SinaisVitaisPage() {
  const [sinais, setSinais] = useState<SinalVital[]>(initialSinais);
  const [modal, setModal] = useState<{ open: boolean; sinal?: SinalVital; presetTipo?: TipoSinal }>({ open: false });
  const [filtroMembro, setFiltroMembro] = useState('todos');
  const [filtroTipo, setFiltroTipo] = useState<TipoSinal | 'todos'>('todos');

  const tipos: TipoSinal[] = ['pressao', 'frequencia', 'temperatura', 'saturacao', 'glicemia', 'frequencia_resp'];

  function openAdd(presetTipo?: TipoSinal) {
    setModal({ open: true, presetTipo });
  }

  function openEdit(sinal: SinalVital) {
    setModal({ open: true, sinal });
  }

  function handleSave(form: FormData) {
    if (modal.sinal) {
      setSinais(p => p.map(s => s.id === modal.sinal!.id ? { ...s, ...form } : s));
    } else {
      setSinais(p => [...p, { id: Date.now(), ...form }]);
    }
    setModal({ open: false });
  }

  function handleDelete(id: number) {
    setSinais(p => p.filter(s => s.id !== id));
  }

  const filtered = sinais
    .filter(s => filtroMembro === 'todos' || s.membro === filtroMembro)
    .filter(s => filtroTipo === 'todos' || s.tipo === filtroTipo)
    .sort((a, b) => b.data.localeCompare(a.data) || b.hora.localeCompare(a.hora));

  return (
    <AppLayout>
      <Helmet>
        <title>{sinais_vitais.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={sinais_vitais.pageDescription} />
      </Helmet>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{sinais_vitais.pageTitle}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{sinais_vitais.pageDescription}</p>
          </div>
          <Button
            onClick={() => openAdd()}
            className="h-12 px-5 rounded-xl gap-2 font-semibold shrink-0"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">{sinais_vitais.addButton}</span>
          </Button>
        </div>

        <div>
          <p className="text-sm font-semibold text-muted-foreground mb-3">Registrar medição rápida</p>
          <div className="grid grid-cols-3 gap-3">
            {tipos.map(t => (
              <QuickTypeButton key={t} tipo={t} onAdd={openAdd} />
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Select value={filtroMembro} onValueChange={setFiltroMembro}>
            <SelectTrigger className="h-12 rounded-xl flex-1 text-sm font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">{sinais_vitais.filterAll}</SelectItem>
              {membros.map(m => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filtroTipo} onValueChange={v => setFiltroTipo(v as TipoSinal | 'todos')}>
            <SelectTrigger className="h-12 rounded-xl flex-1 text-sm font-medium">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">{sinais_vitais.filterAll}</SelectItem>
              <SelectItem value="pressao">Pressão Arterial</SelectItem>
              <SelectItem value="frequencia">Freq. Cardíaca</SelectItem>
              <SelectItem value="temperatura">Temperatura</SelectItem>
              <SelectItem value="saturacao">Saturação O₂</SelectItem>
              <SelectItem value="glicemia">Glicemia</SelectItem>
              <SelectItem value="frequencia_resp">Freq. Respiratória</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground">{sinais_vitais.recentTitle}</p>

          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Activity size={36} className="text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground text-lg">{sinais_vitais.emptyTitle}</p>
                <p className="text-muted-foreground text-sm mt-1 max-w-xs">{sinais_vitais.emptyHint}</p>
                <Button onClick={() => openAdd()} className="mt-6 h-12 px-6 rounded-xl gap-2 font-semibold">
                  <Plus size={18} />
                  {sinais_vitais.addButton}
                </Button>
              </motion.div>
            ) : (
              filtered.map(s => (
                <SinalCard
                  key={s.id}
                  sinal={s}
                  onEdit={() => openEdit(s)}
                  onDelete={() => handleDelete(s.id)}
                />
              ))
            )}
          </AnimatePresence>
        </div>

        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="font-bold text-foreground">{sinais_vitais.referenceTitle}</p>
          </div>
          <div className="divide-y divide-border">
            {([
              { tipo: 'pressao'        as TipoSinal, label: sinais_vitais.tipos.pressao.label,         unidade: sinais_vitais.tipos.pressao.unidade,         normal: sinais_vitais.tipos.pressao.normal },
              { tipo: 'frequencia'     as TipoSinal, label: sinais_vitais.tipos.frequencia.label,      unidade: sinais_vitais.tipos.frequencia.unidade,      normal: sinais_vitais.tipos.frequencia.normal },
              { tipo: 'temperatura'    as TipoSinal, label: sinais_vitais.tipos.temperatura.label,     unidade: sinais_vitais.tipos.temperatura.unidade,     normal: sinais_vitais.tipos.temperatura.normal },
              { tipo: 'saturacao'      as TipoSinal, label: sinais_vitais.tipos.saturacao.label,       unidade: sinais_vitais.tipos.saturacao.unidade,       normal: sinais_vitais.tipos.saturacao.normal },
              { tipo: 'glicemia'       as TipoSinal, label: sinais_vitais.tipos.glicemia.label,        unidade: sinais_vitais.tipos.glicemia.unidade,        normal: sinais_vitais.tipos.glicemia.normal },
              { tipo: 'frequencia_resp'as TipoSinal, label: sinais_vitais.tipos.frequencia_resp.label, unidade: sinais_vitais.tipos.frequencia_resp.unidade, normal: sinais_vitais.tipos.frequencia_resp.normal },
            ] as const).map(row => {
              const Icon = tipoIcons[row.tipo];
              const c = tipoColors[row.tipo];
              return (
                <div key={row.tipo} className="flex items-center gap-4 px-5 py-4">
                  <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={20} className={c.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground">{row.label}</p>
                    <p className="text-xs text-muted-foreground">{row.unidade}</p>
                  </div>
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full text-right">
                    {row.normal}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modal.open && (
          <SinalModal
            sinal={modal.sinal ?? (modal.presetTipo ? { tipo: modal.presetTipo } as SinalVital : undefined)}
            onSave={handleSave}
            onClose={() => setModal({ open: false })}
          />
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
