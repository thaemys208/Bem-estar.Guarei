import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Baby,
  ChevronRight,
  Plus,
  X,
  Check,
  Pencil,
  Calendar,
  Heart,
  Activity,
  AlertCircle,
  ChevronDown,
  Ruler,
  Weight,
  Droplets,
  Stethoscope,
  Star,
  FileText,
  Smile,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Gestacao {
  id: number;
  mae: string;
  dum: string; // Data da última menstruação
  dataProvavel: string;
  nomeBebe: string;
  sexoBebe: 'masculino' | 'feminino' | 'surpresa';
  ativa: boolean;
}

interface ConsultaPre {
  id: number;
  gestacaoId: number;
  semana: number;
  data: string;
  medico: string;
  local: string;
  peso: string;
  pa: string;
  bcf: string; // Batimentos cardíacos fetais
  altura: string;
  notas: string;
}

interface Sintoma {
  id: number;
  gestacaoId: number;
  data: string;
  descricao: string;
  intensidade: 'leve' | 'moderado' | 'intenso';
}

interface MarcoDesenvolvimento {
  semana: number;
  titulo: string;
  descricao: string;
  tamanho: string;
  peso: string;
  emoji: string;
}

// ─── Marcos de desenvolvimento ────────────────────────────────────────────────

const marcos: MarcoDesenvolvimento[] = [
  { semana: 4,  titulo: 'Embrião implantado',     descricao: 'O embrião se implanta no útero. O coração começa a se formar.',                                   tamanho: '2 mm',    peso: '< 1 g',   emoji: '🌱' },
  { semana: 6,  titulo: 'Batimentos cardíacos',   descricao: 'O coração do bebê já bate! Primeiros esboços de braços e pernas.',                                 tamanho: '6 mm',    peso: '< 1 g',   emoji: '💓' },
  { semana: 8,  titulo: 'Feto em formação',       descricao: 'Todos os órgãos principais estão se formando. Dedos das mãos e pés aparecem.',                     tamanho: '1,6 cm',  peso: '1 g',     emoji: '🫘' },
  { semana: 10, titulo: 'Movimentos iniciais',    descricao: 'O bebê já se move, mas você ainda não sente. Unhas começam a crescer.',                            tamanho: '3 cm',    peso: '4 g',     emoji: '🤲' },
  { semana: 12, titulo: 'Fim do 1º trimestre',    descricao: 'Risco de aborto reduz significativamente. Genitais externos visíveis no ultrassom.',               tamanho: '5,4 cm',  peso: '14 g',    emoji: '🎉' },
  { semana: 16, titulo: 'Sexo identificável',     descricao: 'Possível identificar o sexo no ultrassom. Bebê ouve sons externos.',                               tamanho: '11,6 cm', peso: '100 g',   emoji: '👶' },
  { semana: 20, titulo: 'Metade da gestação!',    descricao: 'Morfológico do 2º trimestre. Bebê engole líquido amniótico e tem sobrancelhas.',                   tamanho: '16,4 cm', peso: '300 g',   emoji: '🌟' },
  { semana: 24, titulo: 'Viabilidade extrauterina', descricao: 'Com suporte médico intensivo, o bebê tem chances de sobreviver fora do útero.',                  tamanho: '21 cm',   peso: '600 g',   emoji: '💪' },
  { semana: 28, titulo: 'Início do 3º trimestre', descricao: 'Olhos se abrem. Bebê distingue luz e escuridão. Pulmões em maturação.',                            tamanho: '25 cm',   peso: '1 kg',    emoji: '👁️' },
  { semana: 32, titulo: 'Posição cefálica',       descricao: 'Bebê geralmente vira de cabeça para baixo. Pulmões quase maduros.',                                tamanho: '28 cm',   peso: '1,7 kg',  emoji: '🔄' },
  { semana: 36, titulo: 'Quase pronto!',          descricao: 'Bebê está quase a termo. Gordura subcutânea aumenta. Movimentos mais restritos.',                  tamanho: '32 cm',   peso: '2,6 kg',  emoji: '🏁' },
  { semana: 40, titulo: 'A termo!',               descricao: 'Bebê completamente desenvolvido e pronto para nascer. Peso médio de 3,4 kg.',                      tamanho: '36 cm',   peso: '3,4 kg',  emoji: '🎊' },
];

// ─── Initial data ─────────────────────────────────────────────────────────────

const initialGestacao: Gestacao = {
  id: 1,
  mae: 'Ana Silva',
  dum: '2026-01-07',
  dataProvavel: '2026-10-14',
  nomeBebe: 'Bebê Silva',
  sexoBebe: 'surpresa',
  ativa: true,
};

const initialConsultas: ConsultaPre[] = [
  { id: 1, gestacaoId: 1, semana: 8,  data: '2026-03-04', medico: 'Dra. Beatriz Costa', local: 'Clínica Saúde da Mulher', peso: '62 kg',  pa: '110/70', bcf: '168 bpm', altura: '165 cm', notas: 'Primeira consulta. Ultrassom confirma gestação de 8 semanas. Tudo normal.' },
  { id: 2, gestacaoId: 1, semana: 12, data: '2026-04-01', medico: 'Dra. Beatriz Costa', local: 'Clínica Saúde da Mulher', peso: '63 kg',  pa: '112/72', bcf: '160 bpm', altura: '165 cm', notas: 'Translucência nucal normal. Risco baixo para cromossomopatias.' },
  { id: 3, gestacaoId: 1, semana: 16, data: '2026-04-29', medico: 'Dra. Beatriz Costa', local: 'Clínica Saúde da Mulher', peso: '64 kg',  pa: '110/70', bcf: '152 bpm', altura: '165 cm', notas: 'Exames de sangue normais. Bebê ativo.' },
  { id: 4, gestacaoId: 1, semana: 20, data: '2026-05-27', medico: 'Dra. Beatriz Costa', local: 'Clínica Saúde da Mulher', peso: '65,5 kg', pa: '115/75', bcf: '148 bpm', altura: '165 cm', notas: 'Morfológico do 2º trimestre: sem alterações. Placenta anterior.' },
  { id: 5, gestacaoId: 1, semana: 24, data: '2026-06-24', medico: 'Dra. Beatriz Costa', local: 'Clínica Saúde da Mulher', peso: '67 kg',  pa: '118/76', bcf: '145 bpm', altura: '165 cm', notas: 'Glicemia de jejum normal. Bebê com movimentos ativos.' },
];

const initialSintomas: Sintoma[] = [
  { id: 1, gestacaoId: 1, data: '2026-02-10', descricao: 'Náuseas matinais intensas', intensidade: 'intenso' },
  { id: 2, gestacaoId: 1, data: '2026-03-15', descricao: 'Enjôo ao cheiro de comida', intensidade: 'moderado' },
  { id: 3, gestacaoId: 1, data: '2026-04-20', descricao: 'Dor lombar leve', intensidade: 'leve' },
  { id: 4, gestacaoId: 1, data: '2026-05-10', descricao: 'Inchaço nos pés ao final do dia', intensidade: 'leve' },
  { id: 5, gestacaoId: 1, data: '2026-06-01', descricao: 'Movimentos fetais perceptíveis', intensidade: 'leve' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function calcSemanasGestacao(dum: string): number {
  const diff = Date.now() - new Date(dum).getTime();
  return Math.floor(diff / (7 * 86400000));
}

function calcDiasRestantes(dataProvavel: string): number {
  return Math.ceil((new Date(dataProvavel).getTime() - Date.now()) / 86400000);
}

function getTrimestre(semanas: number): { num: number; label: string; color: string; bg: string } {
  if (semanas <= 13) return { num: 1, label: '1º Trimestre', color: 'text-pink-600', bg: 'bg-pink-50' };
  if (semanas <= 26) return { num: 2, label: '2º Trimestre', color: 'text-purple-600', bg: 'bg-purple-50' };
  return { num: 3, label: '3º Trimestre', color: 'text-indigo-600', bg: 'bg-indigo-50' };
}

function getMarcoAtual(semanas: number): MarcoDesenvolvimento {
  const passed = marcos.filter(m => m.semana <= semanas);
  return passed[passed.length - 1] ?? marcos[0];
}

function getProximoMarco(semanas: number): MarcoDesenvolvimento | null {
  return marcos.find(m => m.semana > semanas) ?? null;
}

const intensidadeConfig = {
  leve:     { label: 'Leve',     color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
  moderado: { label: 'Moderado', color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200' },
  intenso:  { label: 'Intenso',  color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200' },
};

// ─── Consulta Modal ───────────────────────────────────────────────────────────

interface ConsultaFormData { semana: string; data: string; medico: string; local: string; peso: string; pa: string; bcf: string; notas: string; }

function ConsultaModal({ consulta, onSave, onClose }: { consulta?: ConsultaPre; onSave: (d: ConsultaFormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<ConsultaFormData>({
    semana: consulta ? String(consulta.semana) : '',
    data: consulta?.data ?? new Date().toISOString().slice(0, 10),
    medico: consulta?.medico ?? '',
    local: consulta?.local ?? '',
    peso: consulta?.peso ?? '',
    pa: consulta?.pa ?? '',
    bcf: consulta?.bcf ?? '',
    notas: consulta?.notas ?? '',
  });
  const set = (k: keyof ConsultaFormData, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2, ease: 'easeOut' as const }}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-white z-10">
          <h2 className="text-base font-semibold">{consulta ? 'Editar consulta' : 'Nova consulta pré-natal'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-lg hover:bg-muted"><X size={18} /></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="px-6 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-muted-foreground mb-1 block">Semana gestacional *</Label><Input type="number" min="1" max="42" value={form.semana} onChange={e => set('semana', e.target.value)} required placeholder="Ex: 20" /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">Data *</Label><Input type="date" value={form.data} onChange={e => set('data', e.target.value)} required /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label className="text-xs text-muted-foreground mb-1 block">Médico(a)</Label><Input value={form.medico} onChange={e => set('medico', e.target.value)} placeholder="Dra. Nome" /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">Local</Label><Input value={form.local} onChange={e => set('local', e.target.value)} placeholder="Clínica / Hospital" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label className="text-xs text-muted-foreground mb-1 block">Peso</Label><Input value={form.peso} onChange={e => set('peso', e.target.value)} placeholder="Ex: 65 kg" /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">Pressão arterial</Label><Input value={form.pa} onChange={e => set('pa', e.target.value)} placeholder="120/80" /></div>
            <div><Label className="text-xs text-muted-foreground mb-1 block">BCF (bpm)</Label><Input value={form.bcf} onChange={e => set('bcf', e.target.value)} placeholder="150 bpm" /></div>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground mb-1 block">Notas / Observações</Label>
            <textarea value={form.notas} onChange={e => set('notas', e.target.value)} rows={3} placeholder="Resultados, condutas, próximos exames..." className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none" />
          </div>
          <div className="flex gap-3 pt-1">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1"><Check size={14} className="mr-1.5" /> Salvar</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Sintoma Modal ────────────────────────────────────────────────────────────

interface SintomaFormData { data: string; descricao: string; intensidade: 'leve' | 'moderado' | 'intenso'; }

function SintomaModal({ sintoma, onSave, onClose }: { sintoma?: Sintoma; onSave: (d: SintomaFormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<SintomaFormData>({
    data: sintoma?.data ?? new Date().toISOString().slice(0, 10),
    descricao: sintoma?.descricao ?? '',
    intensidade: sintoma?.intensidade ?? 'leve',
  });
  const set = (k: keyof SintomaFormData, v: string) => setForm(p => ({ ...p, [k]: v as SintomaFormData[typeof k] }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">{sintoma ? 'Editar sintoma' : 'Registrar sintoma'}</h2>
          <button onClick={onClose}><X size={18} className="text-muted-foreground" /></button>
        </div>
        <form onSubmit={e => { e.preventDefault(); onSave(form); }} className="space-y-4">
          <div><Label className="text-xs text-muted-foreground mb-1 block">Data</Label><Input type="date" value={form.data} onChange={e => set('data', e.target.value)} /></div>
          <div><Label className="text-xs text-muted-foreground mb-1 block">Descrição *</Label><Input value={form.descricao} onChange={e => set('descricao', e.target.value)} placeholder="Ex: Náuseas matinais" required /></div>
          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">Intensidade</Label>
            <div className="flex gap-2">
              {(['leve', 'moderado', 'intenso'] as const).map(i => (
                <button key={i} type="button" onClick={() => set('intensidade', i)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all capitalize ${form.intensidade === i ? `${intensidadeConfig[i].bg} ${intensidadeConfig[i].border} ${intensidadeConfig[i].color}` : 'border-border text-muted-foreground hover:border-muted-foreground/40'}`}>
                  {intensidadeConfig[i].label}
                </button>
              ))}
            </div>
          </div>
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

type Tab = 'visao-geral' | 'consultas' | 'sintomas' | 'desenvolvimento';

export default function GestacaoPage() {
  const [gestacao] = useState<Gestacao>(initialGestacao);
  const [consultas, setConsultas] = useState<ConsultaPre[]>(initialConsultas);
  const [sintomas, setSintomas] = useState<Sintoma[]>(initialSintomas);
  const [tab, setTab] = useState<Tab>('visao-geral');
  const [showConsultaModal, setShowConsultaModal] = useState(false);
  const [showSintomaModal, setShowSintomaModal] = useState(false);
  const [editingConsulta, setEditingConsulta] = useState<ConsultaPre | undefined>();
  const [editingSintoma, setEditingSintoma] = useState<Sintoma | undefined>();
  const [expandedConsulta, setExpandedConsulta] = useState<number | null>(consultas[consultas.length - 1]?.id ?? null);

  const semanas = calcSemanasGestacao(gestacao.dum);
  const diasRestantes = calcDiasRestantes(gestacao.dataProvavel);
  const trimestre = getTrimestre(semanas);
  const marcoAtual = getMarcoAtual(semanas);
  const proximoMarco = getProximoMarco(semanas);
  const progressoPct = Math.min(Math.round((semanas / 40) * 100), 100);

  const ultimaConsulta = [...consultas].sort((a, b) => b.data.localeCompare(a.data))[0];

  function handleSaveConsulta(data: ConsultaFormData) {
    if (editingConsulta) {
      setConsultas(prev => prev.map(c => c.id === editingConsulta.id ? { ...c, ...data, semana: Number(data.semana), altura: editingConsulta.altura } : c));
    } else {
      setConsultas(prev => [...prev, { id: Date.now(), gestacaoId: gestacao.id, ...data, semana: Number(data.semana), altura: '' }]);
    }
    setShowConsultaModal(false); setEditingConsulta(undefined);
  }

  function handleSaveSintoma(data: SintomaFormData) {
    if (editingSintoma) {
      setSintomas(prev => prev.map(s => s.id === editingSintoma.id ? { ...s, ...data } : s));
    } else {
      setSintomas(prev => [...prev, { id: Date.now(), gestacaoId: gestacao.id, ...data }]);
    }
    setShowSintomaModal(false); setEditingSintoma(undefined);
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
        <title>Acompanhamento Gestacional — Bem-estar Guareí</title>
        <meta name="description" content="Acompanhe a gestação semana a semana: consultas pré-natal, desenvolvimento do bebê, sintomas e marcos importantes." />
        <link rel="canonical" href="https://bemestargua.app/gestacao" />
      </Helmet>

      <AppLayout>
        {/* Header */}
        <header className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-0.5">
              <span>Dashboard</span><ChevronRight size={12} />
              <span className="text-foreground font-medium">Gestação</span>
            </div>
            <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Baby size={20} className="text-pink-500" />
              Acompanhamento Gestacional
            </h1>
          </div>
          <Button size="sm" onClick={() => {
            if (tab === 'consultas') { setEditingConsulta(undefined); setShowConsultaModal(true); }
            else if (tab === 'sintomas') { setEditingSintoma(undefined); setShowSintomaModal(true); }
            else setShowConsultaModal(true);
          }}>
            <Plus size={15} className="mr-1.5" />
            {tab === 'sintomas' ? 'Registrar sintoma' : 'Nova consulta'}
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">

          {/* Hero card — gestação atual */}
          <motion.div custom={0} initial="hidden" animate="visible" variants={fadeIn}
            className="bg-gradient-to-br from-pink-500 via-purple-500 to-indigo-500 rounded-2xl p-5 text-white shadow-lg">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-white/70 text-xs font-medium mb-1">{gestacao.mae} · {trimestre.label}</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-bold">{semanas}</span>
                  <span className="text-xl font-medium text-white/80">semanas</span>
                </div>
                <p className="text-white/80 text-sm mt-1">
                  {diasRestantes > 0
                    ? `${diasRestantes} dias para a data provável do parto`
                    : diasRestantes === 0 ? 'Data provável do parto é hoje!'
                    : `${Math.abs(diasRestantes)} dias após a data provável`}
                </p>
                <p className="text-white/60 text-xs mt-0.5">DPP: {formatDate(gestacao.dataProvavel)}</p>
              </div>
              <div className="text-5xl shrink-0">{marcoAtual.emoji}</div>
            </div>

            {/* Progress bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-white/60 mb-1.5">
                <span>Semana 1</span>
                <span className="font-medium text-white">{progressoPct}% concluído</span>
                <span>Semana 40</span>
              </div>
              <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressoPct}%` }}
                  transition={{ duration: 1, ease: 'easeOut' as const, delay: 0.3 }}
                  className="h-full bg-white rounded-full"
                />
              </div>
              {/* Trimester markers */}
              <div className="flex mt-1.5">
                <div className="flex-1 text-center text-[10px] text-white/50">1º Tri</div>
                <div className="flex-1 text-center text-[10px] text-white/50">2º Tri</div>
                <div className="flex-1 text-center text-[10px] text-white/50">3º Tri</div>
              </div>
            </div>
          </motion.div>

          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Consultas realizadas', value: consultas.length, icon: Stethoscope, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Último peso', value: ultimaConsulta?.peso ?? '—', icon: Weight, color: 'text-purple-600', bg: 'bg-purple-50' },
              { label: 'Último BCF', value: ultimaConsulta?.bcf ?? '—', icon: Heart, color: 'text-pink-600', bg: 'bg-pink-50' },
              { label: 'Sintomas registrados', value: sintomas.length, icon: Activity, color: 'text-amber-600', bg: 'bg-amber-50' },
            ].map((card, i) => (
              <motion.div key={card.label} custom={i + 1} initial="hidden" animate="visible" variants={fadeIn}
                className="bg-white rounded-2xl p-4 border border-border shadow-sm">
                <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center mb-2`}>
                  <card.icon size={17} className={card.color} />
                </div>
                <p className="text-lg font-bold text-foreground">{card.value}</p>
                <p className="text-xs text-muted-foreground font-medium">{card.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Tabs */}
          <motion.div custom={5} initial="hidden" animate="visible" variants={fadeIn}
            className="flex gap-1 p-1 bg-muted rounded-xl w-fit flex-wrap">
            {([
              { key: 'visao-geral', label: 'Visão Geral', icon: Star },
              { key: 'consultas', label: 'Consultas', icon: Stethoscope },
              { key: 'sintomas', label: 'Sintomas', icon: Activity },
              { key: 'desenvolvimento', label: 'Desenvolvimento', icon: Baby },
            ] as { key: Tab; label: string; icon: React.ElementType }[]).map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${tab === t.key ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </motion.div>

          {/* Tab content */}
          <AnimatePresence mode="wait">

            {/* ── Visão Geral ── */}
            {tab === 'visao-geral' && (
              <motion.div key="visao-geral" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">

                {/* Marco atual */}
                <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Star size={15} className="text-amber-500" /> Marco atual — Semana {semanas}
                  </h3>
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{marcoAtual.emoji}</div>
                    <div className="flex-1">
                      <p className="text-base font-semibold text-foreground">{marcoAtual.titulo}</p>
                      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{marcoAtual.descricao}</p>
                      <div className="flex gap-4 mt-3">
                        <span className="text-xs bg-pink-50 text-pink-700 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Ruler size={10} /> {marcoAtual.tamanho}
                        </span>
                        <span className="text-xs bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Weight size={10} /> {marcoAtual.peso}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Próximo marco */}
                {proximoMarco && (
                  <div className="bg-white rounded-2xl border border-dashed border-purple-200 shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Clock size={15} className="text-purple-500" /> Próximo marco — Semana {proximoMarco.semana}
                    </h3>
                    <div className="flex items-start gap-4">
                      <div className="text-3xl opacity-60">{proximoMarco.emoji}</div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">{proximoMarco.titulo}</p>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{proximoMarco.descricao}</p>
                        <p className="text-xs text-purple-600 font-medium mt-2">
                          Em {proximoMarco.semana - semanas} semana(s)
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Última consulta */}
                {ultimaConsulta && (
                  <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Stethoscope size={15} className="text-blue-500" /> Última consulta — Semana {ultimaConsulta.semana}
                    </h3>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      {[
                        { label: 'Peso', value: ultimaConsulta.peso, icon: Weight, color: 'text-purple-600', bg: 'bg-purple-50' },
                        { label: 'Pressão', value: ultimaConsulta.pa, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
                        { label: 'BCF', value: ultimaConsulta.bcf, icon: Heart, color: 'text-pink-600', bg: 'bg-pink-50' },
                      ].map(m => (
                        <div key={m.label} className={`${m.bg} rounded-xl p-3 text-center`}>
                          <m.icon size={14} className={`${m.color} mx-auto mb-1`} />
                          <p className="text-xs font-bold text-foreground">{m.value}</p>
                          <p className="text-[10px] text-muted-foreground">{m.label}</p>
                        </div>
                      ))}
                    </div>
                    {ultimaConsulta.notas && (
                      <p className="text-xs text-muted-foreground leading-relaxed">{ultimaConsulta.notas}</p>
                    )}
                  </div>
                )}

                {/* Sintomas recentes */}
                {sintomas.length > 0 && (
                  <div className="bg-white rounded-2xl border border-border shadow-sm p-5">
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Smile size={15} className="text-amber-500" /> Sintomas recentes
                    </h3>
                    <div className="space-y-2">
                      {[...sintomas].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 3).map(s => {
                        const cfg = intensidadeConfig[s.intensidade];
                        return (
                          <div key={s.id} className="flex items-center gap-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.bg} ${cfg.color} shrink-0`}>{cfg.label}</span>
                            <span className="text-sm text-foreground flex-1">{s.descricao}</span>
                            <span className="text-xs text-muted-foreground shrink-0">{formatDate(s.data)}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Consultas ── */}
            {tab === 'consultas' && (
              <motion.div key="consultas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {[...consultas].sort((a, b) => b.data.localeCompare(a.data)).map((consulta, i) => (
                  <motion.div key={consulta.id} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                    className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
                    <button className="w-full flex items-start gap-3 p-4 hover:bg-muted/30 transition-colors text-left"
                      onClick={() => setExpandedConsulta(prev => prev === consulta.id ? null : consulta.id)}>
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-blue-600">{consulta.semana}ª</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground">Consulta — Semana {consulta.semana}</p>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar size={10} /> {formatDate(consulta.data)}</span>
                          {consulta.medico && <span className="text-xs text-muted-foreground flex items-center gap-1"><Stethoscope size={10} /> {consulta.medico}</span>}
                        </div>
                      </div>
                      <ChevronDown size={15} className={`text-muted-foreground transition-transform shrink-0 mt-1 ${expandedConsulta === consulta.id ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {expandedConsulta === consulta.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                          <div className="px-4 pb-4 border-t border-border pt-3 space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { label: 'Peso', value: consulta.peso, icon: Weight, color: 'text-purple-600', bg: 'bg-purple-50' },
                                { label: 'Pressão', value: consulta.pa, icon: Droplets, color: 'text-blue-600', bg: 'bg-blue-50' },
                                { label: 'BCF', value: consulta.bcf, icon: Heart, color: 'text-pink-600', bg: 'bg-pink-50' },
                              ].map(m => (
                                <div key={m.label} className={`${m.bg} rounded-xl p-2.5 text-center`}>
                                  <m.icon size={13} className={`${m.color} mx-auto mb-1`} />
                                  <p className="text-xs font-bold text-foreground">{m.value || '—'}</p>
                                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                                </div>
                              ))}
                            </div>
                            {consulta.local && <p className="text-xs text-muted-foreground flex items-center gap-1"><FileText size={11} /> {consulta.local}</p>}
                            {consulta.notas && <p className="text-sm text-foreground leading-relaxed">{consulta.notas}</p>}
                            <div className="flex gap-2 pt-1">
                              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => { setEditingConsulta(consulta); setShowConsultaModal(true); }}>
                                <Pencil size={12} className="mr-1" /> Editar
                              </Button>
                              <Button size="sm" variant="outline" className="h-8 text-xs text-red-500 hover:text-red-600 hover:border-red-300"
                                onClick={() => setConsultas(prev => prev.filter(c => c.id !== consulta.id))}>
                                <X size={12} className="mr-1" /> Excluir
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
                {consultas.length === 0 && (
                  <div className="bg-white rounded-2xl border border-dashed border-border p-12 text-center">
                    <Stethoscope size={32} className="text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-medium text-muted-foreground">Nenhuma consulta registrada</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Sintomas ── */}
            {tab === 'sintomas' && (
              <motion.div key="sintomas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {[...sintomas].sort((a, b) => b.data.localeCompare(a.data)).map((sintoma, i) => {
                  const cfg = intensidadeConfig[sintoma.intensidade];
                  return (
                    <motion.div key={sintoma.id} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                      className={`bg-white rounded-2xl border shadow-sm p-4 ${cfg.border}`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
                          <AlertCircle size={16} className={cfg.color} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{sintoma.descricao}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                                <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar size={10} /> {formatDate(sintoma.data)}</span>
                              </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <button onClick={() => { setEditingSintoma(sintoma); setShowSintomaModal(true); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"><Pencil size={13} /></button>
                              <button onClick={() => setSintomas(prev => prev.filter(s => s.id !== sintoma.id))} className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"><X size={13} /></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
                {sintomas.length === 0 && (
                  <div className="bg-white rounded-2xl border border-dashed border-border p-12 text-center">
                    <Activity size={32} className="text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-medium text-muted-foreground">Nenhum sintoma registrado</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Desenvolvimento ── */}
            {tab === 'desenvolvimento' && (
              <motion.div key="desenvolvimento" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
                {marcos.map((marco, i) => {
                  const passed = marco.semana <= semanas;
                  const current = marco.semana <= semanas && (marcos[i + 1]?.semana ?? 999) > semanas;
                  return (
                    <motion.div key={marco.semana} custom={i} initial="hidden" animate="visible" variants={fadeIn}
                      className={`rounded-2xl border shadow-sm p-4 transition-all ${
                        current ? 'bg-gradient-to-r from-pink-50 to-purple-50 border-purple-300 ring-2 ring-purple-200'
                        : passed ? 'bg-white border-border opacity-80'
                        : 'bg-white border-dashed border-border opacity-50'
                      }`}>
                      <div className="flex items-start gap-3">
                        <div className="text-2xl shrink-0">{marco.emoji}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-foreground">{marco.titulo}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              current ? 'bg-purple-100 text-purple-700'
                              : passed ? 'bg-green-100 text-green-700'
                              : 'bg-muted text-muted-foreground'
                            }`}>
                              {current ? '✓ Semana atual' : passed ? '✓ Concluído' : `Semana ${marco.semana}`}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{marco.descricao}</p>
                          <div className="flex gap-3 mt-2">
                            <span className="text-xs text-muted-foreground flex items-center gap-1"><Ruler size={10} /> {marco.tamanho}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1"><Weight size={10} /> {marco.peso}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showConsultaModal && (
          <ConsultaModal
            consulta={editingConsulta}
            onSave={handleSaveConsulta}
            onClose={() => { setShowConsultaModal(false); setEditingConsulta(undefined); }}
          />
        )}
        {showSintomaModal && (
          <SintomaModal
            sintoma={editingSintoma}
            onSave={handleSaveSintoma}
            onClose={() => { setShowSintomaModal(false); setEditingSintoma(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
