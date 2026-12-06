import { medicamentos } from 'virtual:content';
import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pill, Plus, X, Check, Pencil, Trash2,
  Bell, Clock, Calendar, CheckCircle2, Circle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

type Frequencia = 'diario' | '2x_dia' | '3x_dia' | 'semanal' | 'mensal' | 'conforme_necessario';
type Periodo = 'manha' | 'tarde' | 'noite' | 'madrugada';

interface Horario { id: number; time: string; periodo: Periodo; taken: boolean; }

interface Medicamento {
  id: number; name: string; dosage: string; member: string;
  memberColor: string; memberInitials: string; frequencia: Frequencia;
  horarios: Horario[]; startDate: string; endDate: string;
  doctor: string; notes: string; active: boolean; color: string;
}

interface FormData {
  name: string; dosage: string; member: string; frequencia: Frequencia;
  times: string[]; startDate: string; endDate: string;
  doctor: string; notes: string; color: string; active: boolean;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const initialMeds: Medicamento[] = [
  { id: 1, name: 'Vitamina D3', dosage: '2000UI', member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', frequencia: 'diario',        color: 'bg-yellow-400', horarios: [{ id: 1, time: '08:00', periodo: 'manha', taken: true }],  startDate: '2026-05-01', endDate: '', doctor: 'Dra. Beatriz Costa', notes: '1 cápsula ao dia com refeição',   active: true },
  { id: 2, name: 'Losartana',   dosage: '50mg',   member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', frequencia: 'diario',        color: 'bg-red-400',    horarios: [{ id: 1, time: '08:00', periodo: 'manha', taken: true }],  startDate: '2026-01-10', endDate: '', doctor: 'Dr. Roberto Alves',  notes: 'Uso contínuo – hipertensão',     active: true },
  { id: 3, name: 'Amoxicilina', dosage: '500mg',  member: 'Pedro Silva',  memberColor: 'bg-green-400',  memberInitials: 'PS', frequencia: '3x_dia',        color: 'bg-orange-400', horarios: [{ id: 1, time: '08:00', periodo: 'manha', taken: true }, { id: 2, time: '14:00', periodo: 'tarde', taken: false }, { id: 3, time: '20:00', periodo: 'noite', taken: false }], startDate: '2026-06-18', endDate: '2026-06-25', doctor: 'Dra. Fernanda Lima', notes: '7 dias de tratamento', active: true },
  { id: 4, name: 'Ômega 3',     dosage: '1000mg', member: 'Carlos Silva', memberColor: 'bg-blue-500',   memberInitials: 'CS', frequencia: 'diario',        color: 'bg-blue-400',   horarios: [{ id: 1, time: '20:00', periodo: 'noite', taken: false }], startDate: '2026-03-01', endDate: '', doctor: 'Dr. Carlos Mendes',  notes: 'Com jantar',                     active: true },
  { id: 5, name: 'Melatonina',  dosage: '5mg',    member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', frequencia: 'diario',        color: 'bg-purple-400', horarios: [{ id: 1, time: '22:00', periodo: 'noite', taken: false }], startDate: '2026-04-15', endDate: '', doctor: 'Dr. Roberto Alves',  notes: '30 min antes de dormir',         active: true },
];

const members = [
  { name: 'Ana Silva',    initials: 'AS', color: 'bg-pink-400' },
  { name: 'Carlos Silva', initials: 'CS', color: 'bg-blue-500' },
  { name: 'Sofia Silva',  initials: 'SS', color: 'bg-purple-400' },
  { name: 'Pedro Silva',  initials: 'PS', color: 'bg-green-400' },
];

const frequenciaLabel: Record<Frequencia, string> = {
  diario:               medicamentos.frequenciaLabels.diario,
  '2x_dia':             medicamentos.frequenciaLabels['2x_dia'],
  '3x_dia':             medicamentos.frequenciaLabels['3x_dia'],
  semanal:              medicamentos.frequenciaLabels.semanal,
  mensal:               medicamentos.frequenciaLabels.mensal,
  conforme_necessario:  medicamentos.frequenciaLabels.conforme_necessario,
};

const freqToCount: Record<Frequencia, number> = {
  diario: 1, '2x_dia': 2, '3x_dia': 3, semanal: 1, mensal: 1, conforme_necessario: 0,
};

const defaultTimes: Record<number, string[]> = {
  0: [], 1: ['08:00'], 2: ['08:00', '20:00'], 3: ['08:00', '14:00', '20:00'],
};

const emptyForm: FormData = {
  name: '', dosage: '', member: 'Ana Silva', frequencia: 'diario',
  times: ['08:00'], startDate: '', endDate: '', doctor: '', notes: '',
  color: 'bg-blue-400', active: true,
};

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function getPeriodo(time: string): Periodo {
  const h = parseInt(time.split(':')[0]);
  return h < 12 ? 'manha' : h < 18 ? 'tarde' : h < 22 ? 'noite' : 'madrugada';
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function MedModal({ med, onSave, onClose }: { med?: Medicamento; onSave: (d: FormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<FormData>(
    med
      ? { name: med.name, dosage: med.dosage, member: med.member, frequencia: med.frequencia, times: med.horarios.map(h => h.time), startDate: med.startDate, endDate: med.endDate, doctor: med.doctor, notes: med.notes, color: med.color, active: med.active }
      : emptyForm
  );

  const set = (field: keyof FormData, value: string | boolean | string[]) =>
    setForm(prev => ({ ...prev, [field]: value }));

  function handleFreqChange(freq: Frequencia) {
    const count = freqToCount[freq];
    setForm(prev => ({ ...prev, frequencia: freq, times: defaultTimes[count] ?? [] }));
  }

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
          <h2 className="text-xl font-bold text-foreground">{med ? 'Editar medicamento' : 'Novo medicamento'}</h2>
          <button onClick={onClose} aria-label="Fechar" className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={e => { e.preventDefault(); if (!form.name.trim()) return; onSave(form); }}
          className="px-6 py-6 space-y-5"
        >
          {/* Color */}
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl ${form.color} flex items-center justify-center shrink-0`}>
              <Pill size={24} className="text-white" aria-hidden="true" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {medicamentos.medColors.map(c => (
                <button key={c.value} type="button" onClick={() => set('color', c.value)} aria-label={c.label}
                  className={`w-8 h-8 rounded-full ${c.value} transition-all ${form.color === c.value ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'hover:scale-105'}`}
                />
              ))}
            </div>
          </div>

          <div>
            <Label className="text-base font-semibold text-foreground mb-2 block">Nome do medicamento *</Label>
            <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Amoxicilina" required className="h-12 text-base" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Dosagem</Label>
              <Input value={form.dosage} onChange={e => set('dosage', e.target.value)} placeholder="Ex: 500mg" className="h-12 text-base" />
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
            <div className="col-span-2">
              <Label className="text-base font-semibold text-foreground mb-2 block">Frequência</Label>
              <Select value={form.frequencia} onValueChange={v => handleFreqChange(v as Frequencia)}>
                <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="diario">{medicamentos.frequenciaLabels.diario}</SelectItem>
                    <SelectItem value="2x_dia">{medicamentos.frequenciaLabels['2x_dia']}</SelectItem>
                    <SelectItem value="3x_dia">{medicamentos.frequenciaLabels['3x_dia']}</SelectItem>
                    <SelectItem value="semanal">{medicamentos.frequenciaLabels.semanal}</SelectItem>
                    <SelectItem value="mensal">{medicamentos.frequenciaLabels.mensal}</SelectItem>
                    <SelectItem value="conforme_necessario">{medicamentos.frequenciaLabels.conforme_necessario}</SelectItem>
                  </SelectContent>
              </Select>
            </div>
            {form.times.length > 0 && (
              <div className="col-span-2">
                <Label className="text-base font-semibold text-foreground mb-2 block">Horários</Label>
                <div className="flex gap-3 flex-wrap">
                  {form.times.map((t, i) => (
                    <Input key={i} type="time" value={t} onChange={e => { const ts = [...form.times]; ts[i] = e.target.value; set('times', ts); }} className="w-36 h-12 text-base" />
                  ))}
                </div>
              </div>
            )}
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Data de início</Label>
              <Input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} className="h-12 text-base" />
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Data de término</Label>
              <Input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} className="h-12 text-base" />
            </div>
            <div className="col-span-2">
              <Label className="text-base font-semibold text-foreground mb-2 block">Instruções</Label>
              <Input value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Ex: Tomar com água, após refeição" className="h-12 text-base" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1 h-14 text-base rounded-2xl" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1 h-14 text-base rounded-2xl">
              <Check size={18} className="mr-2" />
              {med ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MedicamentosPage() {
  const [meds, setMeds] = useState<Medicamento[]>(initialMeds);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Medicamento | undefined>(undefined);
  const [tab, setTab] = useState<'hoje' | 'todos'>('hoje');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  function getMemberMeta(name: string) {
    return members.find(m => m.name === name) ?? { initials: name.slice(0, 2).toUpperCase(), color: 'bg-gray-400' };
  }

  function handleSave(data: FormData) {
    const meta = getMemberMeta(data.member);
    const horarios: Horario[] = data.times.map((t, i) => ({ id: i + 1, time: t, periodo: getPeriodo(t), taken: false }));
    if (editing) {
      setMeds(prev => prev.map(m => m.id === editing.id ? { ...m, ...data, horarios, memberInitials: meta.initials, memberColor: meta.color } : m));
    } else {
      setMeds(prev => [...prev, { id: Date.now(), ...data, horarios, memberInitials: meta.initials, memberColor: meta.color }]);
    }
    setShowModal(false);
    setEditing(undefined);
  }

  function toggleTaken(medId: number, horarioId: number) {
    setMeds(prev => prev.map(m =>
      m.id === medId ? { ...m, horarios: m.horarios.map(h => h.id === horarioId ? { ...h, taken: !h.taken } : h) } : m
    ));
  }

  const activeMeds = meds.filter(m => m.active);
  const todayMeds = activeMeds.filter(m => m.horarios.length > 0);
  const takenToday = todayMeds.reduce((acc, m) => acc + m.horarios.filter(h => h.taken).length, 0);
  const totalToday = todayMeds.reduce((acc, m) => acc + m.horarios.length, 0);
  const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      <Helmet>
        <title>Medicamentos — Bem-estar Guareí</title>
        <meta name="description" content="Lembretes e controle de medicamentos da sua família." />
        <link rel="canonical" href="https://bemestargua.app/medicamentos" />
      </Helmet>

      <AppLayout>
        <header className="bg-white border-b border-border px-6 py-5 flex items-center justify-between shrink-0">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-3">
            <Pill size={24} className="text-primary" aria-hidden="true" />
            Medicamentos
          </h1>
          <Button
            onClick={() => { setEditing(undefined); setShowModal(true); }}
            className="h-12 px-5 text-base rounded-2xl"
          >
            <Plus size={20} className="mr-2" aria-hidden="true" />
            Adicionar
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">

          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Ativos',          value: activeMeds.length,        icon: Pill,         color: 'text-blue-600',   bg: 'bg-blue-50' },
              { label: 'Horário atual',   value: timeStr,                  icon: Clock,        color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Tomados hoje',    value: takenToday,               icon: CheckCircle2, color: 'text-green-600',  bg: 'bg-green-50' },
              { label: 'Pendentes hoje',  value: totalToday - takenToday,  icon: Bell,         color: 'text-amber-600',  bg: 'bg-amber-50' },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.07 }}
                className="bg-white rounded-3xl p-4 border border-border shadow-sm"
              >
                <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center mb-2`}>
                  <card.icon size={22} className={card.color} aria-hidden="true" />
                </div>
                <p className="text-2xl font-bold text-foreground">{card.value}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Progress bar */}
          {totalToday > 0 && (
            <div className="bg-white rounded-3xl border border-border shadow-sm p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-base font-bold text-foreground">Progresso de hoje</p>
                <span className="text-base font-bold text-primary">{takenToday}/{totalToday}</span>
              </div>
              <div className="w-full h-4 bg-muted rounded-full overflow-hidden" role="progressbar" aria-valuenow={takenToday} aria-valuemax={totalToday}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(takenToday / totalToday) * 100}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' as const }}
                  className="h-full bg-primary rounded-full"
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {takenToday === totalToday ? 'Todos os medicamentos tomados hoje!' : `${totalToday - takenToday} dose(s) pendente(s)`}
              </p>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2" role="tablist" aria-label="Visualização">
            {(['hoje', 'todos'] as const).map(t => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`flex-1 h-12 text-base font-semibold rounded-2xl transition-all ${tab === t ? 'bg-primary text-primary-foreground' : 'bg-white border-2 border-border text-muted-foreground hover:border-primary/40'}`}
              >
                {t === 'hoje' ? 'Hoje' : 'Todos os medicamentos'}
              </button>
            ))}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {tab === 'hoje' ? (
              <motion.div key="hoje" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {todayMeds.length === 0 ? (
                  <div className="bg-white rounded-3xl border-2 border-dashed border-border p-12 text-center">
                    <Pill size={40} className="text-muted-foreground mx-auto mb-4" aria-hidden="true" />
                    <p className="text-base font-semibold text-muted-foreground">Nenhum medicamento para hoje</p>
                  </div>
                ) : (
                  todayMeds.map((med, i) => (
                    <motion.div
                      key={med.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.05 }}
                      className="bg-white rounded-3xl border border-border shadow-sm p-5"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`w-14 h-14 rounded-2xl ${med.color} flex items-center justify-center shrink-0`}>
                          <Pill size={24} className="text-white" aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-base font-bold text-foreground truncate">{med.name} {med.dosage}</p>
                          <p className="text-sm text-muted-foreground">{med.member}</p>
                        </div>
                        <div className={`w-12 h-12 rounded-full ${med.memberColor} flex items-center justify-center text-white font-bold shrink-0`}>
                          {med.memberInitials}
                        </div>
                      </div>
                      <div className="space-y-2">
                        {med.horarios.map(h => (
                          <button
                            key={h.id}
                            onClick={() => toggleTaken(med.id, h.id)}
                            aria-pressed={h.taken}
                            aria-label={`${med.name} às ${h.time} — ${h.taken ? 'tomado' : 'pendente'}`}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${h.taken ? 'bg-green-50 border-green-200' : 'bg-muted border-transparent hover:border-amber-300'}`}
                          >
                            {h.taken
                              ? <CheckCircle2 size={26} className="text-green-500 shrink-0" aria-hidden="true" />
                              : <Circle size={26} className="text-muted-foreground shrink-0" aria-hidden="true" />
                            }
                            <span className={`text-base font-semibold ${h.taken ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                              {h.time}
                            </span>
                            <span className="text-sm text-muted-foreground ml-auto">
                              {h.taken ? 'Tomado ✓' : 'Toque para marcar'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  ))
                )}
              </motion.div>
            ) : (
              <motion.div key="todos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {meds.map((med, i) => (
                  <motion.div
                    key={med.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    className={`bg-white rounded-3xl border border-border shadow-sm p-5 ${!med.active ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-2xl ${med.color} flex items-center justify-center shrink-0`}>
                        <Pill size={24} className="text-white" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-bold text-foreground">{med.name} <span className="font-normal text-muted-foreground">{med.dosage}</span></p>
                        <p className="text-sm text-muted-foreground">{med.member} · {frequenciaLabel[med.frequencia]}</p>
                        {med.horarios.length > 0 && (
                          <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
                            <Clock size={14} aria-hidden="true" />
                            <span>{med.horarios.map(h => h.time).join(' · ')}</span>
                          </div>
                        )}
                        {med.startDate && (
                          <div className="flex items-center gap-1.5 mt-0.5 text-sm text-muted-foreground">
                            <Calendar size={14} aria-hidden="true" />
                            <span>{formatDate(med.startDate)}{med.endDate ? ` → ${formatDate(med.endDate)}` : ''}</span>
                          </div>
                        )}
                        {med.notes && <p className="text-sm text-muted-foreground mt-1 italic">{med.notes}</p>}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => { setEditing(med); setShowModal(true); }}
                          aria-label={`Editar ${med.name}`}
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => setMeds(prev => prev.filter(m => m.id !== med.id))}
                          aria-label={`Remover ${med.name}`}
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showModal && (
          <MedModal
            med={editing}
            onSave={handleSave}
            onClose={() => { setShowModal(false); setEditing(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
