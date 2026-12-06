import { home } from 'virtual:content';
import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router';
import {
  Users, Calendar, Pill, FlaskConical,
  CheckCircle2, Circle, ChevronRight, Bell,
  Heart, Baby, Activity, Weight, TestTube, ClipboardList,
  ShieldCheck, Lock, Settings,
} from 'lucide-react';
import AppLayout from '@/components/AppLayout';

const medications = [
  { id: 1, time: '08h00', name: 'Vitamina D3',      member: 'Ana Silva',    done: true },
  { id: 2, time: '12h00', name: 'Amoxicilina 500mg', member: 'Pedro Silva', done: false },
  { id: 3, time: '20h00', name: 'Ômega 3',           member: 'Carlos Silva', done: false },
  { id: 4, time: '22h00', name: 'Melatonina 5mg',    member: 'Ana Silva',   done: false },
];

const statusStyle: Record<string, string> = {
  'Saudável':           'bg-green-100 text-green-700',
  'Atenção':            'bg-amber-100 text-amber-700',
  'Consulta agendada':  'bg-blue-100  text-blue-700',
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const navigate = useNavigate();
  const [medDone, setMedDone] = useState<Record<number, boolean>>(
    Object.fromEntries(medications.map(m => [m.id, m.done]))
  );

  const today = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  const doneCnt  = Object.values(medDone).filter(Boolean).length;
  const totalMed = medications.length;

  return (
    <>
      <Helmet>
        <title>Início — Bem-estar Guareí</title>
        <meta name="description" content="Gerencie a saúde de toda a sua família em Guareí." />
        <link rel="canonical" href="https://bemestargua.app/" />
      </Helmet>

      <AppLayout>
        {/* Top bar */}
        <header className="bg-white border-b border-border px-6 py-5 flex items-center gap-4 shrink-0">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground">Olá, Família Silva 👋</h1>
            <p className="text-sm text-muted-foreground capitalize mt-0.5">{today}</p>
          </div>
          <button
            onClick={() => navigate('/avisos')}
            className="relative p-3 rounded-2xl hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            aria-label="Notificações"
          >
            <Bell size={22} />
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-8">

          {/* ── Quick nav cards ── */}
          <section aria-label="Acesso rápido">
            <h2 className="text-lg font-bold text-foreground mb-4">Acesso Rápido</h2>

            {/* Principais */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {[
                { icon: Users,        label: 'Família',      sub: '4 membros',              color: 'text-blue-600',   bg: 'bg-blue-50',   path: '/membros' },
                { icon: Calendar,     label: 'Consultas',    sub: 'Próxima: 28 Jun',         color: 'text-indigo-600', bg: 'bg-indigo-50', path: '/consultas' },
                { icon: Pill,         label: 'Medicamentos', sub: `${totalMed - doneCnt} pendentes`, color: 'text-amber-600', bg: 'bg-amber-50', path: '/medicamentos' },
                { icon: FlaskConical, label: 'Exames',       sub: '2 novos',                color: 'text-teal-600',   bg: 'bg-teal-50',   path: '/exames' },
              ].map((card, i) => (
                <motion.button
                  key={card.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.06, ease: 'easeOut' as const }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(card.path)}
                  className="bg-white rounded-3xl p-4 shadow-sm border border-border flex flex-col items-start gap-3 text-left hover:border-primary/30 hover:shadow-md transition-all"
                  aria-label={`Ir para ${card.label}`}
                >
                  <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center`}>
                    <card.icon size={24} className={card.color} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-foreground">{card.label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Saúde */}
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 px-1">Saúde</p>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[
                { icon: Heart,         label: 'Saúde da Mulher', color: 'text-pink-600',   bg: 'bg-pink-50',   path: '/saude-feminina' },
                { icon: Baby,          label: 'Gestação',         color: 'text-rose-600',   bg: 'bg-rose-50',   path: '/gestacao' },
                { icon: Activity,      label: 'Sinais Vitais',    color: 'text-red-600',    bg: 'bg-red-50',    path: '/sinais-vitais' },
                { icon: Weight,        label: 'Peso',             color: 'text-orange-600', bg: 'bg-orange-50', path: '/peso' },
                { icon: TestTube,      label: 'Laboratório',      color: 'text-violet-600', bg: 'bg-violet-50', path: '/laboratorio' },
                { icon: ClipboardList, label: 'Histórico',        color: 'text-slate-600',  bg: 'bg-slate-100', path: '/historico' },
              ].map((card, i) => (
                <motion.button
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.24 + i * 0.05, ease: 'easeOut' as const }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(card.path)}
                  className="bg-white rounded-2xl p-3 shadow-sm border border-border flex flex-col items-center gap-2 text-center hover:border-primary/30 transition-all"
                  aria-label={`Ir para ${card.label}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                    <card.icon size={20} className={card.color} aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold text-foreground leading-tight">{card.label}</p>
                </motion.button>
              ))}
            </div>

            {/* Gestão */}
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 px-1">Gestão</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { icon: ShieldCheck, label: 'Cuidadores',    color: 'text-emerald-600', bg: 'bg-emerald-50', path: '/cuidadores' },
                { icon: Lock,        label: 'Permissões',    color: 'text-cyan-600',    bg: 'bg-cyan-50',    path: '/permissoes-membros' },
                { icon: Bell,        label: 'Notificações',  color: 'text-yellow-600',  bg: 'bg-yellow-50',  path: '/avisos' },
                { icon: Settings,    label: 'Configurações', color: 'text-gray-600',    bg: 'bg-gray-100',   path: '/configuracoes' },
              ].map((card, i) => (
                <motion.button
                  key={card.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: 0.54 + i * 0.05, ease: 'easeOut' as const }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(card.path)}
                  className="bg-white rounded-2xl p-3 shadow-sm border border-border flex flex-col items-center gap-2 text-center hover:border-primary/30 transition-all"
                  aria-label={`Ir para ${card.label}`}
                >
                  <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center`}>
                    <card.icon size={20} className={card.color} aria-hidden="true" />
                  </div>
                  <p className="text-xs font-semibold text-foreground leading-tight">{card.label}</p>
                </motion.button>
              ))}
            </div>
          </section>

          {/* ── Family members ── */}
          <section aria-label="Membros da família">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Membros da Família</h2>
              <button
                onClick={() => navigate('/membros')}
                className="text-sm text-primary font-semibold hover:underline flex items-center gap-1"
              >
                Ver todos <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {home.familyMembers.map(member => (
                <motion.button
                  key={member.id}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/membros')}
                  className="bg-white rounded-3xl p-4 shadow-sm border border-border flex flex-col items-center gap-3 hover:border-primary/30 transition-all"
                  aria-label={`${member.name}, ${member.role}`}
                >
                  <div className={`w-14 h-14 rounded-full ${member.color} flex items-center justify-center text-white font-bold text-lg`}>
                    {member.initials}
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-bold text-foreground">{member.name.split(' ')[0]}</p>
                    <p className="text-xs text-muted-foreground">{member.role}</p>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${statusStyle[member.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {member.status}
                  </span>
                </motion.button>
              ))}
            </div>
          </section>

          {/* ── Upcoming appointments ── */}
          <section aria-label="Próximas consultas">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Próximas Consultas</h2>
              <button
                onClick={() => navigate('/consultas')}
                className="text-sm text-primary font-semibold hover:underline flex items-center gap-1"
              >
                Ver agenda <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-3">
              {home.appointments.map(appt => (
                <button
                  key={appt.id}
                  onClick={() => navigate('/consultas')}
                  className="w-full bg-white rounded-3xl p-4 shadow-sm border border-border flex items-center gap-4 hover:border-primary/30 transition-all text-left"
                  aria-label={`${appt.doctor}, ${appt.specialty}, ${appt.date} às ${appt.time}`}
                >
                  <div className={`w-12 h-12 rounded-full ${appt.color} flex items-center justify-center text-white text-sm font-bold shrink-0`}>
                    {appt.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-semibold text-foreground truncate">{appt.doctor}</p>
                    <p className="text-sm text-muted-foreground">{appt.specialty} · {appt.member}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-primary">{appt.date}</p>
                    <p className="text-sm text-muted-foreground">{appt.time}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* ── Today's medications ── */}
          <section aria-label="Medicamentos de hoje">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground">Medicamentos de Hoje</h2>
              <span className="text-sm bg-amber-100 text-amber-700 font-semibold px-3 py-1 rounded-full">
                {doneCnt}/{totalMed} tomados
              </span>
            </div>
            <div className="space-y-3">
              {medications.map(med => (
                <button
                  key={med.id}
                  onClick={() => setMedDone(prev => ({ ...prev, [med.id]: !prev[med.id] }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-3xl border-2 transition-all text-left ${
                    medDone[med.id]
                      ? 'bg-green-50 border-green-200'
                      : 'bg-white border-border hover:border-amber-300'
                  }`}
                  aria-pressed={medDone[med.id]}
                  aria-label={`${med.name} às ${med.time} — ${medDone[med.id] ? 'tomado' : 'pendente'}`}
                >
                  <div className="shrink-0">
                    {medDone[med.id]
                      ? <CheckCircle2 size={28} className="text-green-500" aria-hidden="true" />
                      : <Circle size={28} className="text-muted-foreground" aria-hidden="true" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-base font-semibold truncate ${medDone[med.id] ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {med.name}
                    </p>
                    <p className="text-sm text-muted-foreground">{med.member}</p>
                  </div>
                  <span className="text-base font-bold text-primary shrink-0">{med.time}</span>
                </button>
              ))}
            </div>
          </section>

        </div>
      </AppLayout>
    </>
  );
}
