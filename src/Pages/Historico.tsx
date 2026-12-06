import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  ClipboardList,
  ChevronRight,
  Plus,
  X,
  Check,
  Pencil,
  Trash2,
  Calendar,
  User,
  Search,
  Filter,
  ChevronDown,
  Stethoscope,
  FlaskConical,
  Pill,
  Syringe,
  AlertTriangle,
  Heart,
  Activity,
  FileText,
  Tag,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

type EventoTipo =
  | 'consulta'
  | 'exame'
  | 'cirurgia'
  | 'internacao'
  | 'vacina'
  | 'medicamento'
  | 'alergia'
  | 'diagnostico'
  | 'outro';

interface EventoSaude {
  id: number;
  tipo: EventoTipo;
  titulo: string;
  data: string;
  membro: string;
  medico: string;
  local: string;
  descricao: string;
  resultado: string;
  tags: string[];
}

// ─── Initial data ─────────────────────────────────────────────────────────────

const initialEventos: EventoSaude[] = [
  {
    id: 1, tipo: 'diagnostico', titulo: 'Diagnóstico de Hipertensão',
    data: '2024-03-10', membro: 'Carlos Silva', medico: 'Dr. Roberto Alves',
    local: 'Clínica CardioVida', descricao: 'Diagnóstico de hipertensão arterial sistêmica leve. Iniciado tratamento com mudanças no estilo de vida.',
    resultado: 'PA: 145/95 mmHg. Iniciado acompanhamento mensal.', tags: ['crônico', 'cardiologia'],
  },
  {
    id: 2, tipo: 'cirurgia', titulo: 'Apendicectomia',
    data: '2023-08-22', membro: 'Ana Silva', medico: 'Dr. Marcos Ferreira',
    local: 'Hospital Santa Casa', descricao: 'Cirurgia de emergência para remoção do apêndice inflamado. Procedimento laparoscópico sem complicações.',
    resultado: 'Alta hospitalar após 2 dias. Recuperação completa em 2 semanas.', tags: ['cirurgia', 'emergência'],
  },
  {
    id: 3, tipo: 'alergia', titulo: 'Alergia a Penicilina',
    data: '2022-05-14', membro: 'Ana Silva', medico: 'Dra. Beatriz Costa',
    local: 'UBS Guareí', descricao: 'Reação alérgica grave após uso de amoxicilina. Urticária generalizada e angioedema.',
    resultado: 'Contraindicado uso de penicilinas e cefalosporinas. Usar macrolídeos como alternativa.', tags: ['alergia', 'importante'],
  },
  {
    id: 4, tipo: 'internacao', titulo: 'Internação por Pneumonia',
    data: '2023-01-05', membro: 'Dona Maria', medico: 'Dr. Paulo Mendes',
    local: 'Hospital Regional', descricao: 'Internação por pneumonia bacteriana lobar direita. Tratamento com antibioticoterapia IV.',
    resultado: 'Alta após 5 dias. Antibiótico oral por mais 7 dias. Recuperação total.', tags: ['internação', 'respiratório'],
  },
  {
    id: 5, tipo: 'exame', titulo: 'Colonoscopia',
    data: '2025-09-18', membro: 'Carlos Silva', medico: 'Dr. Henrique Lima',
    local: 'Clínica Gastro', descricao: 'Colonoscopia de rotina para rastreamento de câncer colorretal.',
    resultado: 'Sem alterações. Próximo exame em 5 anos.', tags: ['preventivo', 'gastro'],
  },
  {
    id: 6, tipo: 'vacina', titulo: 'Vacina Febre Amarela',
    data: '2024-11-02', membro: 'Lucas Silva', medico: '',
    local: 'UBS Guareí', descricao: 'Dose única da vacina contra febre amarela.',
    resultado: 'Sem reações adversas. Validade vitalícia.', tags: ['vacina', 'preventivo'],
  },
  {
    id: 7, tipo: 'diagnostico', titulo: 'Diabetes Tipo 2',
    data: '2025-02-20', membro: 'Dona Maria', medico: 'Dr. Roberto Alves',
    local: 'Clínica CardioVida', descricao: 'Diagnóstico de diabetes mellitus tipo 2. Glicemia de jejum 145 mg/dL, HbA1c 7.2%.',
    resultado: 'Iniciado metformina 500mg 2x/dia. Dieta e exercícios. Retorno em 3 meses.', tags: ['crônico', 'endocrinologia'],
  },
  {
    id: 8, tipo: 'consulta', titulo: 'Consulta Cardiológica de Rotina',
    data: '2026-04-15', membro: 'Carlos Silva', medico: 'Dr. Roberto Alves',
    local: 'Clínica CardioVida', descricao: 'Consulta de acompanhamento da hipertensão. ECG e ecocardiograma realizados.',
    resultado: 'Pressão controlada (130/85). Mantida medicação atual. Retorno em 6 meses.', tags: ['rotina', 'cardiologia'],
  },
];

const membros = ['Todos', 'Carlos Silva', 'Ana Silva', 'Dona Maria', 'Lucas Silva'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const tipoConfig: Record<EventoTipo, { label: string; icon: React.ElementType; color: string; bg: string; border: string }> = {
  consulta:    { label: 'Consulta',    icon: Stethoscope,    color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200' },
  exame:       { label: 'Exame',       icon: FlaskConical,   color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  cirurgia:    { label: 'Cirurgia',    icon: Activity,       color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200' },
  internacao:  { label: 'Internação',  icon: Heart,          color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
  vacina:      { label: 'Vacina',      icon: Syringe,        color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
  medicamento: { label: 'Medicamento', icon: Pill,           color: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-200' },
  alergia:     { label: 'Alergia',     icon: AlertTriangle,  color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200' },
  diagnostico: { label: 'Diagnóstico', icon: FileText,       color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200' },
  outro:       { label: 'Outro',       icon: ClipboardList,  color: 'text-gray-600',   bg: 'bg-gray-50',   border: 'border-gray-200' },
};

// ─── Event Form Modal ─────────────────────────────────────────────────────────

interface EventoFormData {
  tipo: EventoTipo;
  titulo: string;
  data: string;
  membro: string;
  medico: string;
  local: string;
  descricao: string;
  resultado: string;
  tags: string;
}

function EventoModal({
  evento,
  onSave,
  onClose,
}: {
  evento?: EventoSaude;
  onSave: (d: EventoFormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<EventoFormData>({
    tipo: evento?.tipo ?? 'consulta',
    titulo: evento?.titulo ?? '',
    data: evento?.data ?? new Date().toISOString().slice(0, 10),
    membro: evento?.membro ?? '',
    medico: evento?.medico ?? '',
    local: evento?.local ?? '',
    descricao: evento?.descricao ?? '',
    resultado: evento?.resultado ?? '',
    tags: evento?.tags.join(', ') ?? '',
  });

  const set = (k: keyof EventoFormData, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2, ease: 'easeOut' as const }}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-white z-10">
          <h2 className="text-base font-semibold text-foreground">
            {evento ? 'Editar evento' : 'Novo evento de saúde'}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="px-6 py-5 space-y-4">
          {/* Tipo */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-2 block">Tipo de evento *</Label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(tipoConfig) as EventoTipo[]).map(t => {
                const cfg = tipoConfig[t];
                const Icon = cfg.icon;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set('tipo', t)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                      form.tipo === t
                        ? `${cfg.bg} ${cfg.border} ${cfg.color}`
                        : 'border-border text-muted-foreground hover:border-muted-foreground/40'
                    }`}
                  >
                    <Icon size={13} /> {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Título */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Título *</Label>
            <Input value={form.titulo} onChange={e => set('titulo', e.target.value)} placeholder="Ex: Cirurgia de joelho" required />
          </div>

          {/* Data + Membro */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">Data *</Label>
              <Input type="date" value={form.data} onChange={e => set('data', e.target.value)} required />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">Membro *</Label>
              <Select value={form.membro} onValueChange={v => set('membro', v)}>
                <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  {membros.filter(m => m !== 'Todos').map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Médico + Local */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">Médico(a)</Label>
              <Input value={form.medico} onChange={e => set('medico', e.target.value)} placeholder="Dr. Nome" />
            </div>
            <div>
              <Label className="text-xs font-medium text-muted-foreground mb-1 block">Local</Label>
              <Input value={form.local} onChange={e => set('local', e.target.value)} placeholder="Hospital / Clínica" />
            </div>
          </div>

          {/* Descrição */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Descrição</Label>
            <textarea
              value={form.descricao}
              onChange={e => set('descricao', e.target.value)}
              placeholder="Descreva o evento, procedimento ou diagnóstico..."
              rows={3}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Resultado */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Resultado / Observações</Label>
            <textarea
              value={form.resultado}
              onChange={e => set('resultado', e.target.value)}
              placeholder="Resultado do exame, conduta médica, próximos passos..."
              rows={2}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-1 block">Tags (separadas por vírgula)</Label>
            <Input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="Ex: crônico, cardiologia, importante" />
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

// ─── Event Card ───────────────────────────────────────────────────────────────

function EventoCard({
  evento,
  onEdit,
  onDelete,
  index,
}: {
  evento: EventoSaude;
  onEdit: () => void;
  onDelete: () => void;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = tipoConfig[evento.tipo];
  const Icon = cfg.icon;

  const fadeIn = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1, y: 0,
      transition: { duration: 0.3, delay: index * 0.05, ease: 'easeOut' as const },
    },
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeIn}
      className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${
        evento.tipo === 'alergia' ? 'border-amber-300' : 'border-border'
      }`}
    >
      <button
        className="w-full flex items-start gap-3 p-4 hover:bg-muted/30 transition-colors text-left"
        onClick={() => setExpanded(p => !p)}
      >
        <div className={`w-10 h-10 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0 mt-0.5`}>
          <Icon size={18} className={cfg.color} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-semibold text-foreground">{evento.titulo}</p>
                {evento.tipo === 'alergia' && (
                  <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                    <AlertTriangle size={10} /> Importante
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <User size={10} /> {evento.membro}
                </span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar size={10} /> {formatDate(evento.data)}
                </span>
              </div>
            </div>
            <ChevronDown size={15} className={`text-muted-foreground transition-transform shrink-0 mt-1 ${expanded ? 'rotate-180' : ''}`} />
          </div>
        </div>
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
            <div className="px-4 pb-4 space-y-3 border-t border-border pt-3">
              {/* Meta */}
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {evento.medico && (
                  <span className="flex items-center gap-1">
                    <Stethoscope size={11} /> {evento.medico}
                  </span>
                )}
                {evento.local && (
                  <span className="flex items-center gap-1">
                    <ClipboardList size={11} /> {evento.local}
                  </span>
                )}
              </div>

              {/* Descrição */}
              {evento.descricao && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground mb-1">Descrição</p>
                  <p className="text-sm text-foreground leading-relaxed">{evento.descricao}</p>
                </div>
              )}

              {/* Resultado */}
              {evento.resultado && (
                <div className="bg-muted rounded-xl p-3">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">Resultado / Observações</p>
                  <p className="text-sm text-foreground leading-relaxed">{evento.resultado}</p>
                </div>
              )}

              {/* Tags */}
              {evento.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {evento.tags.map(tag => (
                    <span key={tag} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Tag size={9} /> {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-1">
                <Button size="sm" variant="outline" className="h-8 text-xs" onClick={onEdit}>
                  <Pencil size={12} className="mr-1" /> Editar
                </Button>
                <Button size="sm" variant="outline" className="h-8 text-xs text-red-500 hover:text-red-600 hover:border-red-300" onClick={onDelete}>
                  <Trash2 size={12} className="mr-1" /> Excluir
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HistoricoPage() {
  const [eventos, setEventos] = useState<EventoSaude[]>(initialEventos);
  const [search, setSearch] = useState('');
  const [filterMembro, setFilterMembro] = useState('Todos');
  const [filterTipo, setFilterTipo] = useState<EventoTipo | 'todos'>('todos');
  const [showModal, setShowModal] = useState(false);
  const [editingEvento, setEditingEvento] = useState<EventoSaude | undefined>();

  // Stats
  const totalEventos = eventos.length;
  const alergias = eventos.filter(e => e.tipo === 'alergia').length;
  const diagnosticosCronicos = eventos.filter(e => e.tipo === 'diagnostico').length;
  const cirurgias = eventos.filter(e => e.tipo === 'cirurgia' || e.tipo === 'internacao').length;

  // Filter
  const filtered = eventos
    .filter(e => {
      const q = search.toLowerCase();
      if (q && !e.titulo.toLowerCase().includes(q) && !e.descricao.toLowerCase().includes(q) && !e.membro.toLowerCase().includes(q)) return false;
      if (filterMembro !== 'Todos' && e.membro !== filterMembro) return false;
      if (filterTipo !== 'todos' && e.tipo !== filterTipo) return false;
      return true;
    })
    .sort((a, b) => b.data.localeCompare(a.data));

  function handleSave(data: EventoFormData) {
    const tags = data.tags.split(',').map(t => t.trim()).filter(Boolean);
    if (editingEvento) {
      setEventos(prev => prev.map(e => e.id === editingEvento.id ? { ...e, ...data, tags } : e));
    } else {
      setEventos(prev => [...prev, { id: Date.now(), ...data, tags }]);
    }
    setShowModal(false);
    setEditingEvento(undefined);
  }

  function handleDelete(id: number) {
    setEventos(prev => prev.filter(e => e.id !== id));
  }

  // Group by year
  const byYear: Record<string, EventoSaude[]> = {};
  filtered.forEach(e => {
    const year = e.data.slice(0, 4);
    if (!byYear[year]) byYear[year] = [];
    byYear[year].push(e);
  });
  const years = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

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
        <title>Histórico de Saúde — Bem-estar Guareí</title>
        <meta name="description" content="Histórico completo de eventos médicos da família: consultas, cirurgias, diagnósticos, alergias e mais." />
        <link rel="canonical" href="https://bemestargua.app/historico" />
      </Helmet>

      <AppLayout>
        {/* Header */}
        <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-0.5">
              <span>Dashboard</span><ChevronRight size={12} />
              <span className="text-foreground font-medium">Histórico de Saúde</span>
            </div>
            <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <ClipboardList size={20} className="text-primary" />
              Histórico de Saúde
            </h1>
          </div>
          <Button size="sm" onClick={() => { setEditingEvento(undefined); setShowModal(true); }}>
            <Plus size={15} className="mr-1.5" /> Novo evento
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total de eventos', value: totalEventos, icon: ClipboardList, color: 'text-primary', bg: 'bg-blue-50' },
              { label: 'Alergias registradas', value: alergias, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Diagnósticos', value: diagnosticosCronicos, icon: FileText, color: 'text-indigo-600', bg: 'bg-indigo-50' },
              { label: 'Cirurgias / Internações', value: cirurgias, icon: Activity, color: 'text-red-600', bg: 'bg-red-50' },
            ].map((card, i) => (
              <motion.div key={card.label} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                className="bg-white rounded-2xl p-4 border border-border shadow-sm">
                <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center mb-2`}>
                  <card.icon size={17} className={card.color} />
                </div>
                <p className="text-xl font-bold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <motion.div custom={4} initial="hidden" animate="visible" variants={fadeIn}
            className="bg-white rounded-2xl border border-border shadow-sm p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por título, membro..."
                className="pl-9 h-9 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-muted-foreground shrink-0" />
              <Select value={filterMembro} onValueChange={setFilterMembro}>
                <SelectTrigger className="h-9 text-sm w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {membros.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterTipo} onValueChange={v => setFilterTipo(v as EventoTipo | 'todos')}>
                <SelectTrigger className="h-9 text-sm w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os tipos</SelectItem>
                  {(Object.keys(tipoConfig) as EventoTipo[]).map(t => (
                    <SelectItem key={t} value={t}>{tipoConfig[t].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(search || filterMembro !== 'Todos' || filterTipo !== 'todos') && (
              <button
                onClick={() => { setSearch(''); setFilterMembro('Todos'); setFilterTipo('todos'); }}
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
              >
                <X size={12} /> Limpar
              </button>
            )}
          </motion.div>

          {/* Timeline grouped by year */}
          {filtered.length === 0 ? (
            <motion.div custom={5} initial="hidden" animate="visible" variants={fadeIn}
              className="bg-white rounded-2xl border border-dashed border-border p-12 text-center">
              <ClipboardList size={36} className="text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium text-muted-foreground">Nenhum evento encontrado</p>
              <p className="text-xs text-muted-foreground mt-1">Tente ajustar os filtros ou adicione um novo evento</p>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {years.map(year => (
                <div key={year}>
                  {/* Year divider */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary-foreground">{year}</span>
                    </div>
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-xs text-muted-foreground shrink-0">{byYear[year].length} evento(s)</span>
                  </div>

                  <div className="space-y-3 pl-1">
                    {byYear[year].map((evento, i) => (
                      <EventoCard
                        key={evento.id}
                        evento={evento}
                        index={i}
                        onEdit={() => { setEditingEvento(evento); setShowModal(true); }}
                        onDelete={() => handleDelete(evento.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AppLayout>

      <AnimatePresence>
        {showModal && (
          <EventoModal
            evento={editingEvento}
            onSave={handleSave}
            onClose={() => { setShowModal(false); setEditingEvento(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
