import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, Mail, MessageSquare, Moon, Clock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/components/AppLayout';
import { notificacoes } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type Channel = 'push' | 'email' | 'sms';
type CategoryKey = 'medicamentos' | 'consultas' | 'exames' | 'sinais_vitais' | 'laboratorio' | 'peso' | 'gestacao' | 'vacinas';
type AntecedenceKey = '15min' | '30min' | '1h' | '2h' | '1d' | '2d';
interface CategoryConfig { enabled: boolean; antecedence: AntecedenceKey; }
interface NotifSettings {
  channels: Record<Channel, boolean>;
  silenceEnabled: boolean; silenceFrom: string; silenceTo: string;
  categories: Record<CategoryKey, CategoryConfig>;
}

const defaultSettings: NotifSettings = {
  channels: { push: true, email: false, sms: false },
  silenceEnabled: true, silenceFrom: '22:00', silenceTo: '07:00',
  categories: {
    medicamentos:  { enabled: true,  antecedence: '30min' },
    consultas:     { enabled: true,  antecedence: '1d' },
    exames:        { enabled: true,  antecedence: '2d' },
    sinais_vitais: { enabled: true,  antecedence: '15min' },
    laboratorio:   { enabled: true,  antecedence: '1h' },
    peso:          { enabled: false, antecedence: '1d' },
    gestacao:      { enabled: true,  antecedence: '1d' },
    vacinas:       { enabled: true,  antecedence: '2d' },
  },
};

// ─── Toggle (no content props) ────────────────────────────────────────────────

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} aria-pressed={enabled}
      className={`w-14 h-8 rounded-full transition-colors relative shrink-0 ${enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
      <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  );
}

// ─── Antecedence picker (accesses notificacoes directly, no content props) ────

function AntecedencePicker({ config, onChange }: { config: CategoryConfig; onChange: (c: CategoryConfig) => void }) {
  const [open, setOpen] = useState(false);
  if (!config.enabled) return null;
  const pick = (a: AntecedenceKey) => { onChange({ ...config, antecedence: a }); setOpen(false); };
  const cls = (a: AntecedenceKey) => `h-10 px-4 rounded-xl text-sm font-semibold border-2 transition-all ${config.antecedence === a ? 'bg-primary text-primary-foreground border-primary' : 'bg-white text-foreground border-border'}`;
  const currentLabel =
    config.antecedence === '15min' ? notificacoes.antecedenceOptions['15min']
    : config.antecedence === '30min' ? notificacoes.antecedenceOptions['30min']
    : config.antecedence === '1h'    ? notificacoes.antecedenceOptions['1h']
    : config.antecedence === '2h'    ? notificacoes.antecedenceOptions['2h']
    : config.antecedence === '1d'    ? notificacoes.antecedenceOptions['1d']
    :                                  notificacoes.antecedenceOptions['2d'];
  return (
    <>
      <button onClick={() => setOpen(p => !p)} aria-expanded={open}
        className="h-9 px-3 rounded-xl bg-white border-2 border-border text-xs font-semibold text-muted-foreground flex items-center gap-1.5 hover:border-primary/40 transition-colors">
        {currentLabel}
        <svg width="12" height="12" viewBox="0 0 12 12" className={`transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 4l4 4 4-4"/></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.16 }} className="overflow-hidden w-full order-last">
            <div className="pt-3 pb-1 border-t border-border mt-2">
              <p className="text-xs font-semibold text-muted-foreground mb-2">{notificacoes.antecedenceTitle}</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => pick('15min')} aria-pressed={config.antecedence === '15min'} className={cls('15min')}>{notificacoes.antecedenceOptions['15min']}</button>
                <button onClick={() => pick('30min')} aria-pressed={config.antecedence === '30min'} className={cls('30min')}>{notificacoes.antecedenceOptions['30min']}</button>
                <button onClick={() => pick('1h')}    aria-pressed={config.antecedence === '1h'}    className={cls('1h')}>{notificacoes.antecedenceOptions['1h']}</button>
                <button onClick={() => pick('2h')}    aria-pressed={config.antecedence === '2h'}    className={cls('2h')}>{notificacoes.antecedenceOptions['2h']}</button>
                <button onClick={() => pick('1d')}    aria-pressed={config.antecedence === '1d'}    className={cls('1d')}>{notificacoes.antecedenceOptions['1d']}</button>
                <button onClick={() => pick('2d')}    aria-pressed={config.antecedence === '2d'}    className={cls('2d')}>{notificacoes.antecedenceOptions['2d']}</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function NotificacoesPage() {
  const [s, setS] = useState<NotifSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  const toggleCh = (ch: Channel) => setS(p => ({ ...p, channels: { ...p.channels, [ch]: !p.channels[ch] } }));
  const updCat = (key: CategoryKey, cfg: CategoryConfig) => setS(p => ({ ...p, categories: { ...p.categories, [key]: cfg } }));
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  const catCls = (enabled: boolean) => `rounded-2xl border-2 overflow-hidden transition-colors ${enabled ? 'border-primary/20 bg-primary/5' : 'border-border bg-white'}`;
  const catRow = 'flex flex-wrap items-center gap-3 px-4 py-4';

  return (
    <AppLayout>
      <Helmet>
        <title>{notificacoes.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={notificacoes.pageDescription} />
      </Helmet>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{notificacoes.pageTitle}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{notificacoes.pageDescription}</p>
        </div>

        {/* Canal */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="font-bold text-foreground text-base">{notificacoes.channelTitle}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{notificacoes.channelHint}</p>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.channels.push ? 'bg-primary/10' : 'bg-muted'}`}><Smartphone size={22} className={s.channels.push ? 'text-primary' : 'text-muted-foreground'} /></div>
              <p className="flex-1 font-semibold text-foreground text-base">{notificacoes.channels.push}</p>
              <Toggle enabled={s.channels.push} onToggle={() => toggleCh('push')} />
            </div>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.channels.email ? 'bg-primary/10' : 'bg-muted'}`}><Mail size={22} className={s.channels.email ? 'text-primary' : 'text-muted-foreground'} /></div>
              <p className="flex-1 font-semibold text-foreground text-base">{notificacoes.channels.email}</p>
              <Toggle enabled={s.channels.email} onToggle={() => toggleCh('email')} />
            </div>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.channels.sms ? 'bg-primary/10' : 'bg-muted'}`}><MessageSquare size={22} className={s.channels.sms ? 'text-primary' : 'text-muted-foreground'} /></div>
              <p className="flex-1 font-semibold text-foreground text-base">{notificacoes.channels.sms}</p>
              <Toggle enabled={s.channels.sms} onToggle={() => toggleCh('sms')} />
            </div>
          </div>
        </div>

        {/* Silêncio */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border"><p className="font-bold text-foreground text-base">{notificacoes.silenceTitle}</p></div>
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.silenceEnabled ? 'bg-indigo-100' : 'bg-muted'}`}><Moon size={22} className={s.silenceEnabled ? 'text-indigo-600' : 'text-muted-foreground'} /></div>
              <div className="flex-1">
                <p className="font-semibold text-foreground text-base">{notificacoes.silenceToggle}</p>
                <p className="text-sm text-muted-foreground">{notificacoes.silenceHint}</p>
              </div>
              <Toggle enabled={s.silenceEnabled} onToggle={() => setS(p => ({ ...p, silenceEnabled: !p.silenceEnabled }))} />
            </div>
            <AnimatePresence>
              {s.silenceEnabled && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
                  <div className="flex items-center gap-3 pt-1">
                    <Clock size={16} className="text-muted-foreground shrink-0" />
                    <span className="text-sm font-semibold text-muted-foreground">{notificacoes.silenceFrom}</span>
                    <input type="time" value={s.silenceFrom} onChange={e => setS(p => ({ ...p, silenceFrom: e.target.value }))} className="h-12 px-3 rounded-xl border-2 border-border text-base font-semibold text-foreground focus:outline-none focus:border-primary transition-colors flex-1" />
                    <span className="text-sm font-semibold text-muted-foreground">{notificacoes.silenceTo}</span>
                    <input type="time" value={s.silenceTo} onChange={e => setS(p => ({ ...p, silenceTo: e.target.value }))} className="h-12 px-3 rounded-xl border-2 border-border text-base font-semibold text-foreground focus:outline-none focus:border-primary transition-colors flex-1" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Categorias */}
        <div>
          <div className="mb-3">
            <p className="font-bold text-foreground text-base">{notificacoes.categoriesTitle}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categoriesHint}</p>
          </div>
          <div className="space-y-3">
            <div className={catCls(s.categories.medicamentos.enabled)}><div className={catRow}><span className="text-2xl shrink-0">💊</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.medicamentos.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.medicamentos.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.medicamentos} onChange={c => updCat('medicamentos', c)} /><Toggle enabled={s.categories.medicamentos.enabled} onToggle={() => updCat('medicamentos', { ...s.categories.medicamentos, enabled: !s.categories.medicamentos.enabled })} /></div></div></div>
            <div className={catCls(s.categories.consultas.enabled)}><div className={catRow}><span className="text-2xl shrink-0">🏥</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.consultas.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.consultas.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.consultas} onChange={c => updCat('consultas', c)} /><Toggle enabled={s.categories.consultas.enabled} onToggle={() => updCat('consultas', { ...s.categories.consultas, enabled: !s.categories.consultas.enabled })} /></div></div></div>
            <div className={catCls(s.categories.exames.enabled)}><div className={catRow}><span className="text-2xl shrink-0">📋</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.exames.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.exames.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.exames} onChange={c => updCat('exames', c)} /><Toggle enabled={s.categories.exames.enabled} onToggle={() => updCat('exames', { ...s.categories.exames, enabled: !s.categories.exames.enabled })} /></div></div></div>
            <div className={catCls(s.categories.sinais_vitais.enabled)}><div className={catRow}><span className="text-2xl shrink-0">❤️</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.sinais_vitais.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.sinais_vitais.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.sinais_vitais} onChange={c => updCat('sinais_vitais', c)} /><Toggle enabled={s.categories.sinais_vitais.enabled} onToggle={() => updCat('sinais_vitais', { ...s.categories.sinais_vitais, enabled: !s.categories.sinais_vitais.enabled })} /></div></div></div>
            <div className={catCls(s.categories.laboratorio.enabled)}><div className={catRow}><span className="text-2xl shrink-0">🧪</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.laboratorio.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.laboratorio.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.laboratorio} onChange={c => updCat('laboratorio', c)} /><Toggle enabled={s.categories.laboratorio.enabled} onToggle={() => updCat('laboratorio', { ...s.categories.laboratorio, enabled: !s.categories.laboratorio.enabled })} /></div></div></div>
            <div className={catCls(s.categories.peso.enabled)}><div className={catRow}><span className="text-2xl shrink-0">⚖️</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.peso.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.peso.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.peso} onChange={c => updCat('peso', c)} /><Toggle enabled={s.categories.peso.enabled} onToggle={() => updCat('peso', { ...s.categories.peso, enabled: !s.categories.peso.enabled })} /></div></div></div>
            <div className={catCls(s.categories.gestacao.enabled)}><div className={catRow}><span className="text-2xl shrink-0">🤱</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.gestacao.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.gestacao.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.gestacao} onChange={c => updCat('gestacao', c)} /><Toggle enabled={s.categories.gestacao.enabled} onToggle={() => updCat('gestacao', { ...s.categories.gestacao, enabled: !s.categories.gestacao.enabled })} /></div></div></div>
            <div className={catCls(s.categories.vacinas.enabled)}><div className={catRow}><span className="text-2xl shrink-0">💉</span><div className="flex-1 min-w-0"><p className="font-semibold text-foreground text-base">{notificacoes.categories.vacinas.label}</p><p className="text-sm text-muted-foreground mt-0.5">{notificacoes.categories.vacinas.hint}</p></div><div className="flex items-center gap-2 shrink-0"><AntecedencePicker config={s.categories.vacinas} onChange={c => updCat('vacinas', c)} /><Toggle enabled={s.categories.vacinas.enabled} onToggle={() => updCat('vacinas', { ...s.categories.vacinas, enabled: !s.categories.vacinas.enabled })} /></div></div></div>
          </div>
        </div>

        <div className="pb-6">
          <Button onClick={handleSave} className="w-full h-14 rounded-xl text-base font-semibold gap-2">
            {saved ? <><Check size={20} /><span>{notificacoes.savedMessage}</span></> : <span>{notificacoes.saveButton}</span>}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
