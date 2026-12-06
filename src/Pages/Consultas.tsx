import { consultas as consultasContent } from 'virtual:content';
import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar, Plus, X, Check, Stethoscope,
  MapPin, FileText, Pencil, Trash2, ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

type ConsultaStatus = 'agendada' | 'realizada' | 'cancelada';

interface Consulta {
  id: number;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  member: string;
  memberColor: string;
  memberInitials: string;
  location: string;
  notes: string;
  status: ConsultaStatus;
}

interface FormData {
  doctor: string; specialty: string; date: string; time: string;
  member: string; location: string; notes: string; status: ConsultaStatus;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const initialConsultas: Consulta[] = [
  { id: 1, doctor: 'Dr. Carlos Mendes',  specialty: 'Cardiologia',  date: '2026-06-28', time: '14:00', member: 'Carlos Silva', memberColor: 'bg-blue-500',   memberInitials: 'CS', location: 'Clínica CardioVida – Guareí', notes: 'Retorno exame de sangue',  status: 'agendada' },
  { id: 2, doctor: 'Dra. Fernanda Lima', specialty: 'Pediatria',    date: '2026-07-02', time: '09:30', member: 'Pedro Silva',  memberColor: 'bg-green-400',  memberInitials: 'PS', location: 'UBS Guareí Centro',          notes: 'Consulta de rotina',       status: 'agendada' },
  { id: 3, doctor: 'Dra. Beatriz Costa', specialty: 'Ginecologia',  date: '2026-07-10', time: '11:00', member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', location: 'Clínica Saúde da Mulher',    notes: 'Pré-natal 28ª semana',     status: 'agendada' },
  { id: 4, doctor: 'Dr. Roberto Alves',  specialty: 'Clínico Geral',date: '2026-06-10', time: '10:00', member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', location: 'UBS Guareí Centro',          notes: 'Renovação de receita',     status: 'realizada' },
  { id: 5, doctor: 'Dra. Mariana Souza', specialty: 'Dermatologia', date: '2026-05-20', time: '15:30', member: 'Sofia Silva',  memberColor: 'bg-purple-400', memberInitials: 'SS', location: 'Clínica DermaCare',          notes: 'Alergia de pele',          status: 'realizada' },
  { id: 6, doctor: 'Dr. Paulo Neto',     specialty: 'Ortopedia',    date: '2026-06-05', time: '08:00', member: 'Carlos Silva', memberColor: 'bg-blue-500',   memberInitials: 'CS', location: 'Hospital Regional',          notes: '',                         status: 'cancelada' },
];

const members = [
  { name: 'Ana Silva',    initials: 'AS', color: 'bg-pink-400' },
  { name: 'Carlos Silva', initials: 'CS', color: 'bg-blue-500' },
  { name: 'Sofia Silva',  initials: 'SS', color: 'bg-purple-400' },
  { name: 'Pedro Silva',  initials: 'PS', color: 'bg-green-400' },
];

const emptyForm: FormData = {
  doctor: '', specialty: 'Clínico Geral', date: '', time: '',
  member: 'Ana Silva', location: '', notes: '', status: 'agendada',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

const statusClass: Record<ConsultaStatus, string> = {
  agendada:  'bg-blue-100  text-blue-700',
  realizada: 'bg-green-100 text-green-700',
  cancelada: 'bg-red-100   text-red-600',
};

// ─── Modal ────────────────────────────────────────────────────────────────────

function ConsultaModal({ consulta, onSave, onClose }: { consulta?: Consulta; onSave: (d: FormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<FormData>(
    consulta
      ? { doctor: consulta.doctor, specialty: consulta.specialty, date: consulta.date, time: consulta.time, member: consulta.member, location: consulta.location, notes: consulta.notes, status: consulta.status }
      : emptyForm
  );
  const set = (field: keyof FormData, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        transition={{ duration: 0.25, ease: 'easeOut' as const }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="text-xl font-bold text-foreground">{consulta ? 'Editar Consulta' : 'Nova Consulta'}</h2>
          <button onClick={onClose} aria-label="Fechar" className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={e => { e.preventDefault(); if (!form.doctor.trim() || !form.date) return; onSave(form); }}
          className="px-6 py-6 space-y-5"
        >
          <div>
            <Label className="text-base font-semibold text-foreground mb-2 block">Médico(a) *</Label>
            <Input value={form.doctor} onChange={e => set('doctor', e.target.value)} placeholder="Ex: Dr. João Silva" required className="h-12 text-base" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Especialidade</Label>
              <Select value={form.specialty} onValueChange={v => set('specialty', v)}>
                <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Clínico Geral">Clínico Geral</SelectItem>
                  <SelectItem value="Cardiologia">Cardiologia</SelectItem>
                  <SelectItem value="Pediatria">Pediatria</SelectItem>
                  <SelectItem value="Ginecologia">Ginecologia</SelectItem>
                  <SelectItem value="Dermatologia">Dermatologia</SelectItem>
                  <SelectItem value="Ortopedia">Ortopedia</SelectItem>
                  <SelectItem value="Neurologia">Neurologia</SelectItem>
                  <SelectItem value="Oftalmologia">Oftalmologia</SelectItem>
                  <SelectItem value="Odontologia">Odontologia</SelectItem>
                  <SelectItem value="Psicologia">Psicologia</SelectItem>
                  <SelectItem value="Outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Membro</Label>
              <Select value={form.member} onValueChange={v => set('member', v)}>
                <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ana Silva">Ana Silva</SelectItem>
                  <SelectItem value="Carlos Silva">Carlos Silva</SelectItem>
                  <SelectItem value="Sofia Silva">Sofia Silva</SelectItem>
                  <SelectItem value="Pedro Silva">Pedro Silva</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Data *</Label>
              <Input type="date" value={form.date} onChange={e => set('date', e.target.value)} required className="h-12 text-base" />
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Horário</Label>
              <Input type="time" value={form.time} onChange={e => set('time', e.target.value)} className="h-12 text-base" />
            </div>
          </div>
          <div>
            <Label className="text-base font-semibold text-foreground mb-2 block">Local / Clínica</Label>
            <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="Ex: UBS Guareí Centro" className="h-12 text-base" />
          </div>
          <div>
            <Label className="text-base font-semibold text-foreground mb-2 block">Observações</Label>
            <Input value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Ex: Levar exames anteriores" className="h-12 text-base" />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1 h-14 text-base rounded-2xl" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1 h-14 text-base rounded-2xl">
              <Check size={18} className="mr-2" />
              {consulta ? 'Salvar' : 'Agendar'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Consulta Card ────────────────────────────────────────────────────────────

function ConsultaCard({ consulta, onEdit, onDelete, onMarkDone, expanded, onToggle }: {
  consulta: Consulta; onEdit: () => void; onDelete: () => void;
  onMarkDone: () => void; expanded: boolean; onToggle: () => void;
}) {
  return (
    <div className={`bg-white rounded-3xl border-2 shadow-sm overflow-hidden transition-all ${consulta.status === 'agendada' ? 'border-primary/30' : 'border-border'} ${consulta.status === 'cancelada' ? 'opacity-60' : ''}`}>
      <button
        className="w-full flex items-center gap-4 p-5 hover:bg-muted/30 transition-colors text-left"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <div className={`w-14 h-14 rounded-full ${consulta.memberColor} flex items-center justify-center text-white font-bold text-base shrink-0`}>
          {consulta.memberInitials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-bold text-foreground truncate">{consulta.doctor}</p>
          <p className="text-sm text-muted-foreground">{consulta.specialty} · {consulta.member}</p>
          <span className={`inline-block mt-1.5 text-xs font-semibold px-3 py-1 rounded-full ${statusClass[consulta.status]}`}>
            {consulta.status === 'agendada' ? <span>{consultasContent.statusLabels.agendada}</span> : consulta.status === 'realizada' ? <span>{consultasContent.statusLabels.realizada}</span> : <span>{consultasContent.statusLabels.cancelada}</span>}
          </span>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-bold text-primary">{formatDate(consulta.date)}</p>
          {consulta.time && <p className="text-sm text-muted-foreground">{consulta.time}</p>}
        </div>
        <ChevronDown size={20} className={`text-muted-foreground transition-transform shrink-0 ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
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
            <div className="px-5 pb-5 pt-0 border-t border-border space-y-4">
              <div className="pt-4 space-y-2">
                {consulta.location && (
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>{consulta.location}</span>
                  </div>
                )}
                {consulta.notes && (
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <FileText size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>{consulta.notes}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-3 flex-wrap">
                {consulta.status === 'agendada' && (
                  <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50 h-11 px-4 text-sm rounded-xl" onClick={onMarkDone}>
                    <Check size={15} className="mr-1.5" /> Marcar realizada
                  </Button>
                )}
                <Button size="sm" variant="outline" className="h-11 px-4 text-sm rounded-xl" onClick={onEdit}>
                  <Pencil size={15} className="mr-1.5" /> Editar
                </Button>
                <Button size="sm" variant="outline" className="text-red-500 border-red-200 hover:bg-red-50 h-11 px-4 text-sm rounded-xl ml-auto" onClick={onDelete}>
                  <Trash2 size={15} className="mr-1.5" /> Excluir
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ConsultasPage() {
  const [consultas, setConsultas] = useState<Consulta[]>(initialConsultas);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Consulta | undefined>(undefined);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [filter, setFilter] = useState<'todas' | ConsultaStatus>('todas');

  function getMemberMeta(name: string) {
    return members.find(m => m.name === name) ?? { initials: name.slice(0, 2).toUpperCase(), color: 'bg-gray-400' };
  }

  function handleSave(data: FormData) {
    const meta = getMemberMeta(data.member);
    if (editing) {
      setConsultas(prev => prev.map(c => c.id === editing.id ? { ...c, ...data, memberInitials: meta.initials, memberColor: meta.color } : c));
    } else {
      setConsultas(prev => [...prev, { id: Date.now(), ...data, memberInitials: meta.initials, memberColor: meta.color }]);
    }
    setShowModal(false);
    setEditing(undefined);
  }

  const filtered = consultas
    .filter(c => filter === 'todas' || c.status === filter)
    .sort((a, b) => new Date(`${a.date}T${a.time || '00:00'}`).getTime() - new Date(`${b.date}T${b.time || '00:00'}`).getTime());

  const counts = {
    agendada:  consultas.filter(c => c.status === 'agendada').length,
    realizada: consultas.filter(c => c.status === 'realizada').length,
    cancelada: consultas.filter(c => c.status === 'cancelada').length,
  };

  return (
    <>
      <Helmet>
        <title>Consultas — Bem-estar Guareí</title>
        <meta name="description" content="Agende e acompanhe as consultas médicas da sua família." />
        <link rel="canonical" href="https://bemestargua.app/consultas" />
      </Helmet>

      <AppLayout>
        <header className="bg-white border-b border-border px-6 py-5 flex items-center justify-between shrink-0">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-3">
            <Stethoscope size={24} className="text-primary" aria-hidden="true" />
            Consultas Médicas
          </h1>
          <Button
            onClick={() => { setEditing(undefined); setShowModal(true); }}
            className="h-12 px-5 text-base rounded-2xl"
          >
            <Plus size={20} className="mr-2" aria-hidden="true" />
            Nova consulta
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">

          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            {([
              { label: 'Agendadas',  value: counts.agendada,  icon: Calendar,    color: 'text-blue-600',  bg: 'bg-blue-50' },
              { label: 'Realizadas', value: counts.realizada, icon: Check,       color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Canceladas', value: counts.cancelada, icon: X,           color: 'text-red-500',   bg: 'bg-red-50' },
            ] as const).map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.07 }}
                className="bg-white rounded-3xl p-4 border border-border shadow-sm text-center"
              >
                <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center mx-auto mb-2`}>
                  <card.icon size={22} className={card.color} aria-hidden="true" />
                </div>
                <p className="text-2xl font-bold text-foreground">{card.value}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 flex-wrap" role="group" aria-label="Filtrar consultas">
            <button
              onClick={() => setFilter('todas')}
              aria-pressed={filter === 'todas'}
              className={`h-11 px-5 text-sm font-semibold rounded-2xl transition-all ${filter === 'todas' ? 'bg-primary text-primary-foreground' : 'bg-white border-2 border-border text-muted-foreground hover:border-primary/40'}`}
            >
              <span>{consultasContent.filterLabels.todas}</span>
            </button>
            <button
              onClick={() => setFilter('agendada')}
              aria-pressed={filter === 'agendada'}
              className={`h-11 px-5 text-sm font-semibold rounded-2xl transition-all ${filter === 'agendada' ? 'bg-primary text-primary-foreground' : 'bg-white border-2 border-border text-muted-foreground hover:border-primary/40'}`}
            >
              <span>{consultasContent.filterLabels.agendada}</span>
            </button>
            <button
              onClick={() => setFilter('realizada')}
              aria-pressed={filter === 'realizada'}
              className={`h-11 px-5 text-sm font-semibold rounded-2xl transition-all ${filter === 'realizada' ? 'bg-primary text-primary-foreground' : 'bg-white border-2 border-border text-muted-foreground hover:border-primary/40'}`}
            >
              <span>{consultasContent.filterLabels.realizada}</span>
            </button>
            <button
              onClick={() => setFilter('cancelada')}
              aria-pressed={filter === 'cancelada'}
              className={`h-11 px-5 text-sm font-semibold rounded-2xl transition-all ${filter === 'cancelada' ? 'bg-primary text-primary-foreground' : 'bg-white border-2 border-border text-muted-foreground hover:border-primary/40'}`}
            >
              <span>{consultasContent.filterLabels.cancelada}</span>
            </button>
          </div>

          {/* List */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-3xl border-2 border-dashed border-border p-12 text-center">
                <Stethoscope size={40} className="text-muted-foreground mx-auto mb-4" aria-hidden="true" />
                <p className="text-base font-semibold text-muted-foreground">Nenhuma consulta encontrada</p>
                <p className="text-sm text-muted-foreground mt-1">Tente mudar o filtro ou agende uma nova consulta</p>
              </div>
            ) : (
              filtered.map((c, i) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <ConsultaCard
                    consulta={c}
                    expanded={expanded === c.id}
                    onToggle={() => setExpanded(prev => prev === c.id ? null : c.id)}
                    onEdit={() => { setEditing(c); setShowModal(true); }}
                    onDelete={() => { setConsultas(prev => prev.filter(x => x.id !== c.id)); if (expanded === c.id) setExpanded(null); }}
                    onMarkDone={() => setConsultas(prev => prev.map(x => x.id === c.id ? { ...x, status: 'realizada' } : x))}
                  />
                </motion.div>
              ))
            )}
          </div>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showModal && (
          <ConsultaModal
            consulta={editing}
            onSave={handleSave}
            onClose={() => { setShowModal(false); setEditing(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
