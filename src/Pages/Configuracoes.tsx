mport { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import {
  User, Palette, Shield, Database, Info,
  ChevronRight, Check, LogOut, Sun, Moon, Monitor,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/components/AppLayout';
import { useNavigate } from 'react-router';
import { signOut } from '@/lib/auth';
import { configuracoes } from 'virtual:content';

type Theme = 'light' | 'dark' | 'system';
type FontSize = 'small' | 'normal' | 'large' | 'xlarge';
type AutoLock = '1min' | '5min' | '15min' | '30min' | 'never';

interface AppSettings {
  name: string; email: string; phone: string; city: string;
  theme: Theme; fontSize: FontSize;
  pinEnabled: boolean; biometricEnabled: boolean; autoLock: AutoLock;
  backupEnabled: boolean;
}

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} aria-pressed={enabled}
      className={`w-14 h-8 rounded-full transition-colors relative shrink-0 ${enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
      <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  );
}

export default function ConfiguracoesPage() {
  const navigate = useNavigate();
  const [s, setS] = useState<AppSettings>({
    name: 'Carlos Silva', email: 'carlos@email.com', phone: '(14) 99999-0000', city: 'Guareí – SP',
    theme: 'system', fontSize: 'normal',
    pinEnabled: false, biometricEnabled: false, autoLock: '5min',
    backupEnabled: true,
  });
  const [saved, setSaved] = useState(false);
  const set = <K extends keyof AppSettings>(k: K, v: AppSettings[K]) => setS(p => ({ ...p, [k]: v }));
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };
  const handleLogout = () => { signOut(); navigate('/login'); };

  const thCls = (t: Theme) => `flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${s.theme === t ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-border text-muted-foreground'}`;
  const fsCls = (f: FontSize) => `flex-1 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${s.fontSize === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-white text-foreground border-border'}`;
  const alCls = (l: AutoLock) => `h-10 px-3 rounded-xl border-2 text-sm font-semibold transition-all ${s.autoLock === l ? 'bg-primary text-primary-foreground border-primary' : 'bg-white text-foreground border-border'}`;
  const secHdr = 'flex items-center gap-3 px-5 py-4 border-b border-border';
  const secIcon = 'w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0';

  return (
    <AppLayout>
      <Helmet>
        <title>{configuracoes.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={configuracoes.pageDescription} />
      </Helmet>
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{configuracoes.pageTitle}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{configuracoes.pageDescription}</p>
        </div>

        {/* ── Perfil ── */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className={secHdr}><div className={secIcon}><User size={18} className="text-primary" /></div><p className="font-bold text-foreground text-base">{configuracoes.sections.profile}</p></div>
          <div className="p-5 space-y-4">
            <div><Label className="text-sm font-semibold mb-2 block">{configuracoes.profile.nameLabel}</Label><Input value={s.name} onChange={e => set('name', e.target.value)} placeholder="Seu nome completo" className="h-14 rounded-xl text-base" /></div>
            <div><Label className="text-sm font-semibold mb-2 block">{configuracoes.profile.emailLabel}</Label><Input type="email" value={s.email} onChange={e => set('email', e.target.value)} placeholder="seu@email.com" className="h-14 rounded-xl text-base" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-sm font-semibold mb-2 block">{configuracoes.profile.phoneLabel}</Label><Input type="tel" value={s.phone} onChange={e => set('phone', e.target.value)} placeholder="(11) 99999-9999" className="h-12 rounded-xl text-sm" /></div>
              <div><Label className="text-sm font-semibold mb-2 block">{configuracoes.profile.cityLabel}</Label><Input value={s.city} onChange={e => set('city', e.target.value)} placeholder="Guareí – SP" className="h-12 rounded-xl text-sm" /></div>
            </div>
          </div>
        </div>

        {/* ── Aparência ── */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className={secHdr}><div className={secIcon}><Palette size={18} className="text-primary" /></div><p className="font-bold text-foreground text-base">{configuracoes.sections.appearance}</p></div>
          <div className="p-5 space-y-4">
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">{configuracoes.appearance.themeLabel}</p>
              <div className="flex gap-2">
                <button onClick={() => set('theme', 'light')}  aria-pressed={s.theme === 'light'}  className={thCls('light')}><Sun size={20} /><span className="text-xs font-semibold">{configuracoes.appearance.themeLight}</span></button>
                <button onClick={() => set('theme', 'dark')}   aria-pressed={s.theme === 'dark'}   className={thCls('dark')}><Moon size={20} /><span className="text-xs font-semibold">{configuracoes.appearance.themeDark}</span></button>
                <button onClick={() => set('theme', 'system')} aria-pressed={s.theme === 'system'} className={thCls('system')}><Monitor size={20} /><span className="text-xs font-semibold">{configuracoes.appearance.themeSystem}</span></button>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground mb-3">{configuracoes.appearance.fontSizeLabel}</p>
              <div className="flex gap-2">
                <button onClick={() => set('fontSize', 'small')}  aria-pressed={s.fontSize === 'small'}  className={fsCls('small')}>{configuracoes.appearance.fontSizeSmall}</button>
                <button onClick={() => set('fontSize', 'normal')} aria-pressed={s.fontSize === 'normal'} className={fsCls('normal')}>{configuracoes.appearance.fontSizeNormal}</button>
                <button onClick={() => set('fontSize', 'large')}  aria-pressed={s.fontSize === 'large'}  className={fsCls('large')}>{configuracoes.appearance.fontSizeLarge}</button>
                <button onClick={() => set('fontSize', 'xlarge')} aria-pressed={s.fontSize === 'xlarge'} className={fsCls('xlarge')}>{configuracoes.appearance.fontSizeXLarge}</button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Privacidade ── */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className={secHdr}><div className={secIcon}><Shield size={18} className="text-primary" /></div><p className="font-bold text-foreground text-base">{configuracoes.sections.privacy}</p></div>
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4 min-h-[48px]">
              <div className="flex-1"><p className="font-semibold text-foreground text-base">{configuracoes.privacy.pinLabel}</p><p className="text-sm text-muted-foreground mt-0.5">{configuracoes.privacy.pinHint}</p></div>
              <Toggle enabled={s.pinEnabled} onToggle={() => set('pinEnabled', !s.pinEnabled)} />
            </div>
            <div className="flex items-center gap-4 min-h-[48px]">
              <div className="flex-1"><p className="font-semibold text-foreground text-base">{configuracoes.privacy.biometricLabel}</p><p className="text-sm text-muted-foreground mt-0.5">{configuracoes.privacy.biometricHint}</p></div>
              <Toggle enabled={s.biometricEnabled} onToggle={() => set('biometricEnabled', !s.biometricEnabled)} />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">{configuracoes.privacy.autoLockLabel}</p>
              <p className="text-sm text-muted-foreground mb-3">{configuracoes.privacy.autoLockHint}</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => set('autoLock', '1min')}  aria-pressed={s.autoLock === '1min'}  className={alCls('1min')}>{configuracoes.privacy.autoLockOptions['1min']}</button>
                <button onClick={() => set('autoLock', '5min')}  aria-pressed={s.autoLock === '5min'}  className={alCls('5min')}>{configuracoes.privacy.autoLockOptions['5min']}</button>
                <button onClick={() => set('autoLock', '15min')} aria-pressed={s.autoLock === '15min'} className={alCls('15min')}>{configuracoes.privacy.autoLockOptions['15min']}</button>
                <button onClick={() => set('autoLock', '30min')} aria-pressed={s.autoLock === '30min'} className={alCls('30min')}>{configuracoes.privacy.autoLockOptions['30min']}</button>
                <button onClick={() => set('autoLock', 'never')} aria-pressed={s.autoLock === 'never'} className={alCls('never')}>{configuracoes.privacy.autoLockOptions['never']}</button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Dados ── */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className={secHdr}><div className={secIcon}><Database size={18} className="text-primary" /></div><p className="font-bold text-foreground text-base">{configuracoes.sections.data}</p></div>
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-4 min-h-[48px]">
              <div className="flex-1"><p className="font-semibold text-foreground text-base">{configuracoes.data.backupLabel}</p><p className="text-sm text-muted-foreground mt-0.5">{configuracoes.data.backupHint}</p></div>
              <Toggle enabled={s.backupEnabled} onToggle={() => set('backupEnabled', !s.backupEnabled)} />
            </div>
            <div className="flex items-center gap-4 min-h-[48px]">
              <div className="flex-1"><p className="font-semibold text-foreground text-base">{configuracoes.data.exportLabel}</p><p className="text-sm text-muted-foreground mt-0.5">{configuracoes.data.exportHint}</p></div>
              <Button variant="outline" className="h-11 px-4 rounded-xl text-sm font-semibold gap-2 shrink-0">{configuracoes.data.exportButton}<ChevronRight size={16} /></Button>
            </div>
            <div className="flex items-center gap-4 min-h-[48px]">
              <div className="flex-1"><p className="font-semibold text-foreground text-base">{configuracoes.data.clearLabel}</p><p className="text-sm text-muted-foreground mt-0.5">{configuracoes.data.clearHint}</p></div>
              <Button variant="outline" className="h-11 px-4 rounded-xl text-sm font-semibold shrink-0 text-amber-600 border-amber-200 hover:bg-amber-50">{configuracoes.data.clearButton}</Button>
            </div>
          </div>
        </div>

        {/* ── Sobre ── */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className={secHdr}><div className={secIcon}><Info size={18} className="text-primary" /></div><p className="font-bold text-foreground text-base">{configuracoes.sections.about}</p></div>
          <div className="p-5 space-y-3">
            <div className="flex justify-between items-center min-h-[48px]"><p className="text-sm text-muted-foreground">{configuracoes.about.versionLabel}</p><p className="text-sm font-semibold text-foreground">{configuracoes.about.versionValue}</p></div>
            <div className="flex justify-between items-center min-h-[48px]"><p className="text-sm text-muted-foreground">{configuracoes.about.buildLabel}</p><p className="text-sm font-semibold text-foreground">{configuracoes.about.buildValue}</p></div>
            <div className="flex justify-between items-center min-h-[48px]"><p className="text-sm text-muted-foreground">{configuracoes.about.developerLabel}</p><p className="text-sm font-semibold text-foreground">{configuracoes.about.developerValue}</p></div>
            <div className="flex gap-3 pt-2">
              <button className="flex-1 h-12 rounded-xl border-2 border-border text-sm font-semibold text-muted-foreground hover:border-primary/40 transition-colors">{configuracoes.about.termsLabel}</button>
              <button className="flex-1 h-12 rounded-xl border-2 border-border text-sm font-semibold text-muted-foreground hover:border-primary/40 transition-colors">{configuracoes.about.privacyLabel}</button>
              <button className="flex-1 h-12 rounded-xl border-2 border-border text-sm font-semibold text-muted-foreground hover:border-primary/40 transition-colors">{configuracoes.about.supportLabel}</button>
            </div>
          </div>
        </div>

        <Button onClick={handleSave} className="w-full h-14 rounded-xl text-base font-semibold gap-2">
          {saved ? <><Check size={20} /><span>{configuracoes.savedMessage}</span></> : <span>{configuracoes.saveButton}</span>}
        </Button>
        <Button variant="outline" onClick={handleLogout} className="w-full h-14 rounded-xl text-base font-semibold gap-2 text-red-600 border-red-200 hover:bg-red-50 mb-6">
          <LogOut size={20} />{configuracoes.logoutButton}
        </Button>
      </div>
    </AppLayout>
  );
}
