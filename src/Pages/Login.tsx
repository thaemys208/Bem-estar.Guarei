import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation, Link } from 'react-router';
import {
  Mail,
  Phone,
  CreditCard,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft,
  Accessibility,
  Volume2,
  Keyboard,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from 'virtual:content';
import { signIn } from '@/lib/auth';

// ─── Types ────────────────────────────────────────────────────────────────────

type MetodoLogin = 'email' | 'telefone' | 'cpf';

interface MetodoConfig {
  id: MetodoLogin;
  label: string;
  icon: React.ElementType;
  placeholder: string;
  inputType: string;
  mask?: (v: string) => string;
  hint: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function maskTelefone(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function maskCPF(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const metodos: MetodoConfig[] = [
  {
    id: 'email',
    label: 'E-mail',
    icon: Mail,
    placeholder: 'seu@email.com',
    inputType: 'email',
    hint: 'Use o e-mail cadastrado na sua conta',
  },
  {
    id: 'telefone',
    label: 'Telefone',
    icon: Phone,
    placeholder: '(11) 99999-9999',
    inputType: 'tel',
    mask: maskTelefone,
    hint: 'Número com DDD, celular ou fixo',
  },
  {
    id: 'cpf',
    label: 'CPF',
    icon: CreditCard,
    placeholder: '000.000.000-00',
    inputType: 'text',
    mask: maskCPF,
    hint: 'Informe o CPF do titular da conta',
  },
];

// ─── Acessibilidade Modal ─────────────────────────────────────────────────────

function AcessibilidadeModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.25, ease: 'easeOut' as const }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6"
      >
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Accessibility size={24} className="text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{login.accessibility.modalTitle}</h2>
            <p className="text-xs text-muted-foreground">{login.accessibility.modalSubtitle}</p>
          </div>
        </div>

        <div className="space-y-3">
          <button className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left group">
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition-colors">
              <Phone size={20} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{login.accessibility.phoneTitle}</p>
              <p className="text-xs text-muted-foreground">{login.accessibility.phoneSubtitle}</p>
              <p className="text-sm font-bold text-primary mt-0.5">{login.accessibility.phoneNumber}</p>
            </div>
          </button>

          <button className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left group">
            <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center shrink-0 group-hover:bg-green-100 transition-colors">
              <Volume2 size={20} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{login.accessibility.readerTitle}</p>
              <p className="text-xs text-muted-foreground">{login.accessibility.readerSubtitle}</p>
            </div>
          </button>

          <button className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left group">
            <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center shrink-0 group-hover:bg-purple-100 transition-colors">
              <Keyboard size={20} className="text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{login.accessibility.keyboardTitle}</p>
              <p className="text-xs text-muted-foreground">{login.accessibility.keyboardSubtitle}</p>
            </div>
          </button>

          <button className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 border-border hover:border-primary/40 hover:bg-primary/5 transition-all text-left group">
            <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center shrink-0 group-hover:bg-amber-100 transition-colors">
              <HelpCircle size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{login.accessibility.tutorialTitle}</p>
              <p className="text-xs text-muted-foreground">{login.accessibility.tutorialSubtitle}</p>
            </div>
          </button>
        </div>

        <Button variant="outline" className="w-full mt-4 rounded-xl" onClick={onClose}>
          {login.accessibility.closeButton}
        </Button>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname ?? '/';

  const [metodo, setMetodo] = useState<MetodoLogin>('email');
  const [identificador, setIdentificador] = useState('');
  const [senha, setSenha] = useState('');
  const [showSenha, setShowSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showAcessibilidade, setShowAcessibilidade] = useState(false);
  const [erro, setErro] = useState('');

  const cfg = metodos.find(m => m.id === metodo)!;

  function handleIdentificador(v: string) {
    setErro('');
    setIdentificador(cfg.mask ? cfg.mask(v) : v);
  }

  function handleMetodo(id: MetodoLogin) {
    setMetodo(id);
    setIdentificador('');
    setErro('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identificador.trim()) { setErro(login.form.errorIdentificador); return; }
    if (!senha.trim()) { setErro(login.form.errorSenha); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    signIn();
    setLoading(false);
    navigate(from, { replace: true });
  }

  return (
    <>
      <Helmet>
        <title>Entrar — Bem-estar Guareí</title>
        <meta name="description" content="Acesse o sistema de saúde familiar Bem-estar Guareí." />
        <link rel="canonical" href="https://bemestargua.app/login" />
      </Helmet>

      <div className="min-h-screen flex flex-col lg:flex-row">

        {/* Left panel — branding */}
        <div
          className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, hsl(var(--login-gradient-start)) 0%, hsl(var(--login-gradient-mid)) 55%, hsl(var(--login-gradient-end)) 100%)' }}
        >
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5" />
          <div className="absolute bottom-20 -left-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute top-1/2 right-8 w-32 h-32 rounded-full bg-white/5" />

          <div className="relative z-10">
            <img
              src="/airo-assets/images/logo/horizontal"
              alt="Bem-estar Guareí"
              className="h-12 w-auto object-contain brightness-0 invert drop-shadow-sm"
            />
          </div>

          <div className="relative z-10 space-y-6">
            <div>
              <h1 className="text-4xl font-bold text-white leading-tight">
                <span>{login.hero.title}</span><br /><span>{login.hero.subtitle}</span>
              </h1>
              <p className="text-white/70 mt-3 text-base leading-relaxed">
                {login.hero.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {login.stats.map(s => (
                <div key={s.id} className="bg-white/10 rounded-2xl p-4">
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-white/60 text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-white/40 text-xs">
            {login.hero.copyright}
          </p>
        </div>

        {/* Right panel — form */}
        <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">

          {/* Mobile header */}
          <div
            className="lg:hidden flex items-center justify-center py-8 px-6"
            style={{ background: 'linear-gradient(135deg, hsl(var(--login-gradient-start)) 0%, hsl(var(--login-gradient-mid)) 100%)' }}
          >
            <img
              src="/airo-assets/images/logo/horizontal"
              alt="Bem-estar Guareí"
              className="h-10 w-auto object-contain brightness-0 invert"
            />
          </div>

          {/* Form area */}
          <div className="flex-1 flex items-center justify-center px-6 py-10" style={{ background: 'hsl(var(--login-bg))' }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' as const }}
              className="w-full max-w-md"
            >
              <div className="bg-white rounded-3xl shadow-xl border border-border p-8">

                <div className="mb-7">
                  <h2 className="text-2xl font-bold text-foreground">{login.form.heading}</h2>
                  <p className="text-muted-foreground text-sm mt-1">{login.form.subheading}</p>
                </div>

                {/* Method selector */}
                <div className="flex gap-2 p-1 bg-muted rounded-2xl mb-6">
                  {metodos.map(m => {
                    const Icon = m.icon;
                    const active = metodo === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleMetodo(m.id)}
                        className={`flex-1 flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all ${
                          active
                            ? 'bg-white text-primary shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Icon size={16} />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={metodo}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.18 }}
                    >
                      <Label className="text-sm font-medium text-foreground mb-1.5 block">
                        {cfg.label}
                      </Label>
                      <div className="relative">
                        <cfg.icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          type={cfg.inputType}
                          value={identificador}
                          onChange={e => handleIdentificador(e.target.value)}
                          placeholder={cfg.placeholder}
                          className="pl-10 h-12 rounded-xl text-sm"
                          autoComplete={metodo === 'email' ? 'email' : 'off'}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5">{cfg.hint}</p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Password */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <Label className="text-sm font-medium text-foreground">{login.form.passwordLabel}</Label>
                      <Link to="/esqueci-senha" className="text-xs text-primary hover:underline font-medium">
                        {login.form.forgotPassword}
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type={showSenha ? 'text' : 'password'}
                        value={senha}
                        onChange={e => { setSenha(e.target.value); setErro(''); }}
                        placeholder="••••••••"
                        className="pl-10 pr-10 h-12 rounded-xl text-sm"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowSenha(p => !p)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Error */}
                  <AnimatePresence>
                    {erro && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
                      >
                        {erro}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Submit */}
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-sm font-semibold"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>{login.form.loadingText}</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <span>{login.form.submitButton}</span> <ArrowRight size={16} />
                      </span>
                    )}
                  </Button>
                </form>

                <div className="mt-4 text-center">
                  <p className="text-xs text-muted-foreground">
                    <span>{login.form.noAccount}</span>{' '}
                    <Link to="/criar-conta" className="text-primary font-semibold hover:underline">
                      {login.form.requestAccess}
                    </Link>
                  </p>
                </div>
              </div>

              {/* Accessibility button */}
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.3 }}
                onClick={() => setShowAcessibilidade(true)}
                className="mt-5 w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl border-2 border-dashed border-primary/30 bg-white hover:border-primary/60 hover:bg-primary/5 transition-all group"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Accessibility size={18} className="text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground">{login.accessibility.buttonTitle}</p>
                  <p className="text-xs text-muted-foreground">{login.accessibility.buttonSubtitle}</p>
                </div>
                <ChevronLeft size={16} className="text-muted-foreground ml-auto rotate-180 group-hover:translate-x-0.5 transition-transform" />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAcessibilidade && (
          <AcessibilidadeModal onClose={() => setShowAcessibilidade(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
