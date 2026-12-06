import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  FlaskConical,
  Plus,
  X,
  Check,
  Pencil,
  Trash2,
  ChevronDown,
  AlertTriangle,
  Minus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';
import { laboratorio } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type StatusResultado = 'normal' | 'alterado' | 'critico';

interface ItemResultado {
  nome: string;
  valor: string;
  unidade: string;
  referencia: string;
  status: StatusResultado;
}

interface ResultadoLab {
  id: number;
  titulo: string;
  data: string;
  membro: string;
  laboratorio: string;
  medico: string;
  categoria: string;
  itens: ItemResultado[];
  notas: string;
}

interface FormData {
  titulo: string;
  data: string;
  membro: string;
  laboratorio: string;
  medico: string;
  categoria: string;
  notas: string;
  itens: ItemResultado[];
}

// ─── Config (lógica pura — sem strings visíveis) ──────────────────────────────

const statusColors: Record<StatusResultado, { color: string; bg: string; border: string }> = {
  normal:  { color: 'text-green-700', bg: 'bg-green-100', border: 'border-green-300' },
  alterado:{ color: 'text-amber-700', bg: 'bg-amber-100', border: 'border-amber-300' },
  critico: { color: 'text-red-700',   bg: 'bg-red-100',   border: 'border-red-300' },
};

const categorias = ['Hemograma', 'Bioquímica', 'Hormônios', 'Urina', 'Lipídios', 'Diabetes', 'Tireoide', 'Outro'];
const membros = ['Carlos Silva', 'Ana Silva', 'Dona Maria', 'Lucas Silva'];

const initialResultados: ResultadoLab[] = [
  {
    id: 1, titulo: 'Hemograma Completo', data: '2026-06-20', membro: 'Carlos Silva',
    laboratorio: 'Lab Diagnósticos', medico: 'Dr. Roberto Alves', categoria: 'Hemograma', notas: 'Coleta em jejum de 4h',
    itens: [
      { nome: 'Hemoglobina',  valor: '14.2',    unidade: 'g/dL',   referencia: '13,5–17,5',       status: 'normal' },
      { nome: 'Hematócrito',  valor: '42',      unidade: '%',      referencia: '41–53',            status: 'normal' },
      { nome: 'Leucócitos',   valor: '7.800',   unidade: '/mm³',   referencia: '4.000–11.000',     status: 'normal' },
      { nome: 'Plaquetas',    valor: '210.000', unidade: '/mm³',   referencia: '150.000–400.000',  status: 'normal' },
    ],
  },
  {
    id: 2, titulo: 'Perfil Lipídico', data: '2026-06-20', membro: 'Carlos Silva',
    laboratorio: 'Lab Diagnósticos', medico: 'Dr. Roberto Alves', categoria: 'Lipídios', notas: 'Jejum de 12h',
    itens: [
      { nome: 'Colesterol Total', valor: '218', unidade: 'mg/dL', referencia: '< 200',  status: 'alterado' },
      { nome: 'LDL',              valor: '142', unidade: 'mg/dL', referencia: '< 130',  status: 'alterado' },
      { nome: 'HDL',              valor: '48',  unidade: 'mg/dL', referencia: '> 40',   status: 'normal' },
      { nome: 'Triglicerídeos',   valor: '140', unidade: 'mg/dL', referencia: '< 150',  status: 'normal' },
    ],
  },
  {
    id: 3, titulo: 'Glicemia e HbA1c', data: '2026-06-15', membro: 'Dona Maria',
    laboratorio: 'UBS Guareí', medico: 'Dr. Roberto Alves', categoria: 'Diabetes', notas: 'Controle do diabetes',
    itens: [
      { nome: 'Glicemia Jejum', valor: '128', unidade: 'mg/dL', referencia: '70–99',  status: 'alterado' },
      { nome: 'HbA1c',          valor: '7.4', unidade: '%',     referencia: '< 5,7',  status: 'alterado' },
      { nome: 'Insulina',       valor: '12',  unidade: 'µU/mL', referencia: '2–25',   status: 'normal' },
    ],
  },
  {
    id: 4, titulo: 'TSH e T4 Livre', data: '2026-05-10', membro: 'Ana Silva',
    laboratorio: 'Clínica Saúde da Mulher', medico: 'Dra. Beatriz Costa', categoria: 'Tireoide', notas: 'Pré-natal',
    itens: [
      { nome: 'TSH',      valor: '2.1', unidade: 'mUI/L', referencia: '0,4–4,0', status: 'normal' },
      { nome: 'T4 Livre', valor: '1.2', unidade: 'ng/dL', referencia: '0,8–1,8', status: 'normal' },
    ],
  },
  {
    id: 5, titulo: 'Urina Tipo I', data: '2026-06-10', membro: 'Lucas Silva',
    laboratorio: 'Lab Diagnósticos', medico: 'Dr. Paulo Mendes', categoria: 'Urina', notas: '',
    itens: [
      { nome: 'Proteínas', valor: 'Ausente', unidade: '',       referencia: 'Ausente', status: 'normal' },
      { nome: 'Glicose',   valor: 'Ausente', unidade: '',       referencia: 'Ausente', status: 'normal' },
      { nome: 'Leucócitos',valor: '3–5',     unidade: '/campo', referencia: '< 5',     status: 'normal' },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function getOverallStatus(itens: ItemResultado[]): StatusResultado {
  if (itens.some(i => i.status === 'critico')) return 'critico';
  if (itens.some(i => i.status === 'alterado')) return 'alterado';
  return 'normal';
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status, size = 'sm' }: { status: StatusResultado; size?: 'sm' | 'lg' }) {
  const sc = statusColors[status];
  const Icon = status === 'normal' ? Check : status === 'alterado' ? Minus : AlertTriangle;
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${sc.bg} ${sc.color} ${
      size === 'lg' ? 'text-sm px-3 py-1.5' : 'text-xs px-2.5 py-1'
    }`}>
      <Icon size={size === 'lg' ? 14 : 11} />
      {laboratorio.statusLabels[status]}
    </span>
  );
}

// ─── Item Result Row ──────────────────────────────────────────────────────────

function ItemRow({ item }: { item: ItemResultado }) {
  const sc = statusColors[item.status];
  const isAbnormal = item.status !== 'normal';
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl ${isAbnormal ? sc.bg : 'bg-muted/40'} border ${isAbnormal ? sc.border : 'border-transparent'}`}>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${isAbnormal ? sc.color : 'text-foreground'}`}>{item.nome}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          <span className="font-medium">{laboratorio.referenceLabel} </span>
          {item.referencia}
          {item.unidade ? ` ${item.unidade}` : ''}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`text-lg font-bold ${isAbnormal ? sc.color : 'text-foreground'}`}>
          {item.valor}
        </span>
        {item.unidade && (
          <span className="text-xs text-muted-foreground">{item.unidade}</span>
        )}
        <StatusBadge status={item.status} />
      </div>
    </div>
  );
}

// ─── Result Card ──────────────────────────────────────────────────────────────

function ResultadoCard({ resultado, onEdit, onDelete }: {
  resultado: ResultadoLab;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const overall = getOverallStatus(resultado.itens);
  const sc = statusColors[overall];
  const alteredCount = resultado.itens.filter(i => i.status !== 'normal').length;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`bg-white rounded-2xl border-2 overflow-hidden ${overall !== 'normal' ? sc.border : 'border-border'}`}
    >
      {/* Card header — tap to expand */}
      <button
        onClick={() => setExpanded(p => !p)}
        className="w-full flex items-start gap-4 p-5 text-left"
        aria-expanded={expanded}
      >
        {/* Icon */}
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${overall !== 'normal' ? sc.bg : 'bg-muted'}`}>
          <FlaskConical size={26} className={overall !== 'normal' ? sc.color : 'text-muted-foreground'} />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="font-bold text-foreground text-base leading-tight">{resultado.titulo}</p>
          <p className="text-sm text-muted-foreground mt-0.5">{resultado.membro}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{formatDate(resultado.data)} · {resultado.categoria}</p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <StatusBadge status={overall} size="lg" />
            {alteredCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {alteredCount} {laboratorio.alteredCount}
              </span>
            )}
          </div>
        </div>

        <ChevronDown
          size={20}
          className={`text-muted-foreground transition-transform shrink-0 mt-1 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-border pt-4 space-y-3">
              {/* Meta info */}
              <div className="grid grid-cols-2 gap-2">
                {resultado.laboratorio && (
                  <div className="bg-muted rounded-xl px-4 py-3">
                    <p className="text-xs text-muted-foreground">{laboratorio.labName}</p>
                    <p className="text-sm font-semibold text-foreground mt-0.5">{resultado.laboratorio}</p>
                  </div>
                )}
                {resultado.medico && (
                  <div className="bg-muted rounded-xl px-4 py-3">
                    <p className="text-xs text-muted-foreground">{laboratorio.doctorName}</p>
                    <p className="text-sm font-semibold text-foreground mt-0.5">{resultado.medico}</p>
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="space-y-2">
                {resultado.itens.map((item, i) => (
                  <ItemRow key={i} item={item} />
                ))}
              </div>

              {/* Notes */}
              {resultado.notas && (
                <p className="text-sm text-muted-foreground bg-muted rounded-xl px-4 py-3">
                  {resultado.notas}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <Button
                  variant="outline"
                  onClick={onEdit}
                  className="flex-1 h-12 rounded-xl gap-2 text-sm font-semibold"
                >
                  <Pencil size={16} />
                  {laboratorio.editButton}
                </Button>
                <Button
                  variant="outline"
                  onClick={onDelete}
                  className="flex-1 h-12 rounded-xl gap-2 text-sm font-semibold text-red-600 border-red-200 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  {laboratorio.deleteButton}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Item Form Row (inside modal) ─────────────────────────────────────────────

function ItemFormRow({ item, onChange, onRemove }: {
  item: ItemResultado;
  onChange: (i: ItemResultado) => void;
  onRemove: () => void;
}) {
  return (
    <div className="bg-muted rounded-xl p-3 space-y-2">
      <div className="flex gap-2">
        <Input
          value={item.nome}
          onChange={e => onChange({ ...item, nome: e.target.value })}
          placeholder="Nome do item"
          className="h-11 rounded-lg flex-1 text-sm"
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label={laboratorio.deleteButton}
          className="w-11 h-11 flex items-center justify-center rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
        >
          <X size={18} />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Input
          value={item.valor}
          onChange={e => onChange({ ...item, valor: e.target.value })}
          placeholder="Valor"
          className="h-11 rounded-lg text-sm"
        />
        <Input
          value={item.unidade}
          onChange={e => onChange({ ...item, unidade: e.target.value })}
          placeholder="Unidade"
          className="h-11 rounded-lg text-sm"
        />
        <Input
          value={item.referencia}
          onChange={e => onChange({ ...item, referencia: e.target.value })}
          placeholder="Referência"
          className="h-11 rounded-lg text-sm"
        />
      </div>
      <Select value={item.status} onValueChange={v => onChange({ ...item, status: v as StatusResultado })}>
        <SelectTrigger className="h-11 rounded-lg text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="normal">Normal</SelectItem>
          <SelectItem value="alterado">Alterado</SelectItem>
          <SelectItem value="critico">Crítico</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function LabModal({ resultado, onSave, onClose }: {
  resultado?: ResultadoLab;
  onSave: (d: FormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormData>({
    titulo:      resultado?.titulo      ?? '',
    data:        resultado?.data        ?? new Date().toISOString().slice(0, 10),
    membro:      resultado?.membro      ?? '',
    laboratorio: resultado?.laboratorio ?? '',
    medico:      resultado?.medico      ?? '',
    categoria:   resultado?.categoria   ?? 'Hemograma',
    notas:       resultado?.notas       ?? '',
    itens:       resultado?.itens       ?? [{ nome: '', valor: '', unidade: '', referencia: '', status: 'normal' }],
  });

  const set = (k: keyof FormData, v: string) => setForm(p => ({ ...p, [k]: v }));

  function addItem() {
    setForm(p => ({ ...p, itens: [...p.itens, { nome: '', valor: '', unidade: '', referencia: '', status: 'normal' }] }));
  }

  function updateItem(idx: number, item: ItemResultado) {
    setForm(p => ({ ...p, itens: p.itens.map((it, i) => i === idx ? item : it) }));
  }

  function removeItem(idx: number) {
    setForm(p => ({ ...p, itens: p.itens.filter((_, i) => i !== idx) }));
  }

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
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border sticky top-0 bg-white z-10 rounded-t-3xl">
          <h2 className="text-lg font-bold text-foreground">
            {resultado ? laboratorio.modalEditTitle : laboratorio.modalAddTitle}
          </h2>
          <button
            onClick={onClose}
            aria-label={laboratorio.cancelButton}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Título */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{laboratorio.titleLabel}</Label>
            <Input value={form.titulo} onChange={e => set('titulo', e.target.value)}
              placeholder="Ex: Hemograma Completo" className="h-14 rounded-xl text-base" />
          </div>

          {/* Membro */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{laboratorio.memberLabel}</Label>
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

          {/* Categoria */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{laboratorio.categoryLabel}</Label>
            <Select value={form.categoria} onValueChange={v => set('categoria', v)}>
              <SelectTrigger className="h-14 rounded-xl text-base">
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hemograma">Hemograma</SelectItem>
                <SelectItem value="Bioquímica">Bioquímica</SelectItem>
                <SelectItem value="Hormônios">Hormônios</SelectItem>
                <SelectItem value="Urina">Urina</SelectItem>
                <SelectItem value="Lipídios">Lipídios</SelectItem>
                <SelectItem value="Diabetes">Diabetes</SelectItem>
                <SelectItem value="Tireoide">Tireoide</SelectItem>
                <SelectItem value="Outro">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Data */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{laboratorio.dateLabel}</Label>
            <Input type="date" value={form.data} onChange={e => set('data', e.target.value)}
              className="h-14 rounded-xl text-base" />
          </div>

          {/* Lab + Médico */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm font-semibold mb-2 block">{laboratorio.labLabel}</Label>
              <Input value={form.laboratorio} onChange={e => set('laboratorio', e.target.value)}
                placeholder="Nome do laboratório" className="h-12 rounded-xl text-sm" />
            </div>
            <div>
              <Label className="text-sm font-semibold mb-2 block">{laboratorio.doctorLabel}</Label>
              <Input value={form.medico} onChange={e => set('medico', e.target.value)}
                placeholder="Nome do médico" className="h-12 rounded-xl text-sm" />
            </div>
          </div>

          {/* Itens */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">{laboratorio.itensLabel}</Label>
            <div className="space-y-2">
              {form.itens.map((item, i) => (
                <ItemFormRow
                  key={i}
                  item={item}
                  onChange={updated => updateItem(i, updated)}
                  onRemove={() => removeItem(i)}
                />
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={addItem}
              className="w-full h-12 rounded-xl mt-3 gap-2 text-sm font-semibold"
            >
              <Plus size={16} />
              {laboratorio.addItemButton}
            </Button>
          </div>

          {/* Notas */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{laboratorio.notesLabel}</Label>
            <textarea
              value={form.notas}
              onChange={e => set('notas', e.target.value)}
              placeholder={laboratorio.notesPlaceholder}
              rows={3}
              className="w-full rounded-xl border-2 border-border px-4 py-3 text-base resize-none focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1 h-14 rounded-xl text-base font-semibold">
              {laboratorio.cancelButton}
            </Button>
            <Button onClick={() => onSave(form)} className="flex-1 h-14 rounded-xl text-base font-semibold">
              {laboratorio.saveButton}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Filter Chip ──────────────────────────────────────────────────────────────

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`h-12 px-5 rounded-xl text-sm font-semibold border-2 transition-all whitespace-nowrap ${
        active
          ? 'bg-primary text-primary-foreground border-primary shadow-sm'
          : 'bg-white text-foreground border-border hover:border-primary/50'
      }`}
    >
      {label}
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LaboratorioPage() {
  const [resultados, setResultados] = useState<ResultadoLab[]>(initialResultados);
  const [modal, setModal] = useState<{ open: boolean; resultado?: ResultadoLab }>({ open: false });
  const [filtroMembro, setFiltroMembro] = useState('todos');
  const [filtroCategoria, setFiltroCategoria] = useState('todos');

  function openEdit(resultado: ResultadoLab) {
    setModal({ open: true, resultado });
  }

  function handleSave(form: FormData) {
    if (modal.resultado) {
      setResultados(p => p.map(r => r.id === modal.resultado!.id ? { ...r, ...form } : r));
    } else {
      setResultados(p => [...p, { id: Date.now(), ...form }]);
    }
    setModal({ open: false });
  }

  function handleDelete(id: number) {
    setResultados(p => p.filter(r => r.id !== id));
  }

  const filtered = resultados
    .filter(r => filtroMembro === 'todos' || r.membro === filtroMembro)
    .filter(r => filtroCategoria === 'todos' || r.categoria === filtroCategoria)
    .sort((a, b) => b.data.localeCompare(a.data));

  return (
    <AppLayout>
      <Helmet>
        <title>{laboratorio.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={laboratorio.pageDescription} />
      </Helmet>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{laboratorio.pageTitle}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{laboratorio.pageDescription}</p>
          </div>
          <Button
            onClick={() => setModal({ open: true })}
            className="h-12 px-5 rounded-xl gap-2 font-semibold shrink-0"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">{laboratorio.addButton}</span>
          </Button>
        </div>

        {/* Filtro por membro */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {laboratorio.memberLabel}
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <FilterChip
              label="Todos"
              active={filtroMembro === 'todos'}
              onClick={() => setFiltroMembro('todos')}
            />
            {membros.map(m => (
              <FilterChip
                key={m}
                label={m.split(' ')[0]}
                active={filtroMembro === m}
                onClick={() => setFiltroMembro(m)}
              />
            ))}
          </div>
        </div>

        {/* Filtro por categoria */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            {laboratorio.categoryLabel}
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <FilterChip
              label="Todos"
              active={filtroCategoria === 'todos'}
              onClick={() => setFiltroCategoria('todos')}
            />
            {categorias.map(c => (
              <FilterChip
                key={c}
                label={c}
                active={filtroCategoria === c}
                onClick={() => setFiltroCategoria(c)}
              />
            ))}
          </div>
        </div>

        {/* Lista */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                  <FlaskConical size={36} className="text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground text-lg">{laboratorio.emptyTitle}</p>
                <p className="text-muted-foreground text-sm mt-1 max-w-xs">{laboratorio.emptyHint}</p>
                <Button
                  onClick={() => setModal({ open: true })}
                  className="mt-6 h-12 px-6 rounded-xl gap-2 font-semibold"
                >
                  <Plus size={18} />
                  {laboratorio.addButton}
                </Button>
              </motion.div>
            ) : (
              filtered.map(r => (
                <ResultadoCard
                  key={r.id}
                  resultado={r}
                  onEdit={() => openEdit(r)}
                  onDelete={() => handleDelete(r.id)}
                />
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {modal.open && (
          <LabModal
            resultado={modal.resultado}
            onSave={handleSave}
            onClose={() => setModal({ open: false })}
          />
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
