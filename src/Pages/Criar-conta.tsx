import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, Link } from 'react-router';
import {
  Eye, EyeOff, CheckCircle2, ArrowRight, ArrowLeft,
  Users, Shield, Bell, Heart, Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { criar_conta } from 'virtual:content';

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

function forcaSenha(senha: string): { label: string; color: string; width: string } {
  if (!senha) return { label: '', color: '', width: '0%' };
  const pontos = [senha.length >= 8, /[A-Z]/.test(senha), /\d/.test(senha), /[^A-Za-z0-9]/.test(senha)].filter(Boolean).length;
  if (pontos <= 1) return { label: criar_conta.forcaFraca, color: 'bg-red-500', width: '25%' };
  if (pontos === 2) return { label: criar_conta.forcaRegular, color: 'bg-amber-500', width: '50%' };
  if (pontos === 3) return { label: criar_conta.forcaBoa, color: 'bg-blue-500', width: '75%' };
  return { label: criar_conta.forcaForte, color: 'bg-green-500', width: '100%' };
}

const featureIcons: Record<string, React.ElementType> = {
  users: Users, shield: Shield, bell: Bell, heart: Heart,
};

// ─── Tela de sucesso ──────────────────────────────────────────────────────────

function TelaSucesso({ onEntrar }: { onEntrar: () => void }) {
  return (
    <motion.div
      key="sucesso"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="text-center py-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 15 }}
        className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5"
      >
        <CheckCircle2 size={40} className="text-green-600" />
      </motion.div>
      <h2 className="text-2xl font-bold text-foreground mb-2">{criar_conta.sucessoTitulo}</h2>
      <p className="text-muted-foreground text-sm mb-8 leading-relaxed">{criar_conta.sucessoSubtitulo}</p>
      <Button onClick={onEntrar} className="w-full h-12 rounded-xl text-sm font-semibold">
        <span className="flex items-center gap-2">{criar_conta.btnEntrar} <ArrowRight size={16} /></span>
      </Button>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CriarContaPage() {
  const navigate = useNavigate();
  const [sucesso, setSucesso] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [showSenha, setShowSenha] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);

  const forca = forcaSenha(senha);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro('');
    if (!nome.trim()) { setErro(criar_conta.erroNome); return; }
    if (!email.includes('@')) { setErro(criar_conta.erroEmail); return; }
    if (telefone.replace(/\D/g, '').length < 10) { setErro(criar_conta.erroTelefone); return; }
    if (cpf.replace(/\D/g, '').length < 11) { setErro(criar_conta.erroCPF); return; }
    if (senha.length < 6) { setErro(criar_conta.erroSenhaCurta); return; }
    if (senha !== confirmar) { setErro(criar_conta.erroSenhaDiferente); return; }
    if (!aceitouTermos) { setErro(criar_conta.erroTermos); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setLoading(false);
    setSucesso(true);
  }

  return (
    <>
      <Helmet>
        <title>{criar_conta.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={criar_conta.pageDescription} />
        <link rel="canonical" href="https://bemestargua.app/criar-conta" />
      </Helmet>

      <div className="min-h-screen flex flex-col lg:flex-row">

        {/* Left panel */}
        <div
          className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, hsl(var(--login-gradient-start)) 0%, hsl(var(--login-gradient-mid)) 55%, hsl(var(--login-gradient-end)) 100%)' }}
        >
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5" />
          <div className="absolute bottom-20 -left-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="absolute top-1/2 right-8 w-32 h-32 rounded-full bg-white/5" />

          <div className="relative z-10">
            <img src="/airo-assets/images/logo/horizontal" alt="Bem-estar Guareí" className="h-12 w-auto object-contain brightness-0 invert drop-shadow-sm" />
          </div>

          <div className="relative z-10 space-y-5">
            <div>
              <h2 className="text-3xl font-bold text-white leading-tight">{criar_conta.leftTitle}</h2>
              <p className="text-white/70 mt-3 text-sm leading-relaxed">{criar_conta.leftDesc}</p>
            </div>
            <div className="space-y-3">
              {criar_conta.leftFeatures.map(f => {
                const Icon = featureIcons[f.icon] ?? Shield;
                return (
                  <div key={f.id} className="flex items-center gap-3 bg-white/10 rounded-2xl px-4 py-3">
                    <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-white" />
                    </div>
                    <span className="text-white text-sm font-medium">{f.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="relative z-10 text-white/40 text-xs">{criar_conta.copyright}</p>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">

          {/* Mobile header */}
          <div
            className="lg:hidden flex items-center justify-center py-8 px-6"
            style={{ background: 'linear-gradient(135deg, hsl(var(--login-gradient-start)) 0%, hsl(var(--login-gradient-mid)) 100%)' }}
          >
            <img src="/airo-assets/images/logo/horizontal" alt="Bem-estar Guareí" className="h-10 w-auto object-contain brightness-0 invert" />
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
                <h1 className="sr-only">{criar_conta.pageTitle}</h1>

                <AnimatePresence mode="wait">
                  {sucesso ? (
                    <TelaSucesso key="sucesso" onEntrar={() => navigate('/login')} />
                  ) : (
                    <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>

                      <div className="mb-7">
                        <h2 className="text-2xl font-bold text-foreground">{criar_conta.heading}</h2>
                        <p className="text-muted-foreground text-sm mt-1">{criar_conta.subheading}</p>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Nome */}
                        <div>
                          <Label className="text-sm font-medium text-foreground mb-1.5 block">{criar_conta.labelNome}</Label>
                          <Input value={nome} onChange={e => { setNome(e.target.value); setErro(''); }}
                            placeholder="Seu nome completo" className="h-12 rounded-xl text-sm" autoComplete="name" />
                        </div>

                        {/* E-mail */}
                        <div>
                          <Label className="text-sm font-medium text-foreground mb-1.5 block">{criar_conta.labelEmail}</Label>
                          <Input type="email" value={email} onChange={e => { setEmail(e.target.value); setErro(''); }}
                            placeholder="seu@email.com" className="h-12 rounded-xl text-sm" autoComplete="email" />
                        </div>

                        {/* Telefone + CPF lado a lado */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-1.5 block">{criar_conta.labelTelefone}</Label>
                            <Input value={telefone} onChange={e => { setTelefone(maskTelefone(e.target.value)); setErro(''); }}
                              placeholder="(14) 99999-9999" className="h-12 rounded-xl text-sm" inputMode="tel" autoComplete="tel" />
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-foreground mb-1.5 block">{criar_conta.labelCPF}</Label>
                            <Input value={cpf} onChange={e => { setCpf(maskCPF(e.target.value)); setErro(''); }}
                              placeholder="000.000.000-00" className="h-12 rounded-xl text-sm" inputMode="numeric" />
                          </div>
                        </div>

                        {/* Senha */}
                        <div>
                          <Label className="text-sm font-medium text-foreground mb-1.5 block">{criar_conta.labelSenha}</Label>
                          <div className="relative">
                            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input type={showSenha ? 'text' : 'password'} value={senha}
                              onChange={e => { setSenha(e.target.value); setErro(''); }}
                              placeholder="Mínimo 6 caracteres" className="pl-10 pr-10 h-12 rounded-xl text-sm" autoComplete="new-password" />
                            <button type="button" onClick={() => setShowSenha(p => !p)}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                              {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                          {senha && (
                            <div className="mt-2 space-y-1">
                              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                <motion.div className={`h-full rounded-full ${forca.color}`}
                                  initial={{ width: '0%' }} animate={{ width: forca.width }} transition={{ duration: 0.3 }} />
                              </div>
                              <p className="text-xs text-muted-foreground">
                                <span>{criar_conta.forcaLabel}</span>{' '}
                                <span className="font-semibold text-foreground">{forca.label}</span>
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Confirmar senha */}
                        <div>
                          <Label className="text-sm font-medium text-foreground mb-1.5 block">{criar_conta.labelConfirmar}</Label>
                          <div className="relative">
                            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input type={showConfirmar ? 'text' : 'password'} value={confirmar}
                              onChange={e => { setConfirmar(e.target.value); setErro(''); }}
                              placeholder="Repita a senha" className="pl-10 pr-10 h-12 rounded-xl text-sm" autoComplete="new-password" />
                            <button type="button" onClick={() => setShowConfirmar(p => !p)}
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                              {showConfirmar ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                          {confirmar && senha === confirmar && (
                            <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1">
                              <CheckCircle2 size={12} /> {criar_conta.senhasCoincidentes}
                            </p>
                          )}
                        </div>

                        {/* Termos */}
                        <div className="flex items-start gap-3 pt-1">
                          <Checkbox
                            id="termos"
                            checked={aceitouTermos}
                            onCheckedChange={v => { setAceitouTermos(!!v); setErro(''); }}
                            className="mt-0.5"
                          />
                          <label htmlFor="termos" className="text-xs text-muted-foreground leading-relaxed cursor-pointer">
                            <span>{criar_conta.labelTermos} </span>
                            <button type="button" className="text-primary font-semibold hover:underline">{criar_conta.linkTermos}</button>
                            <span> {criar_conta.conjuncaoTermos} </span>
                            <button type="button" className="text-primary font-semibold hover:underline">{criar_conta.linkPrivacidade}</button>
                          </label>
                        </div>

                        {/* Erro */}
                        <AnimatePresence>
                          {erro && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                              className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
                            >{erro}</motion.p>
                          )}
                        </AnimatePresence>

                        {/* Submit */}
                        <Button type="submit" className="w-full h-12 rounded-xl text-sm font-semibold" disabled={loading}>
                          {loading ? (
                            <span className="flex items-center gap-2">
                              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>{criar_conta.btnCriando}</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-2">
                              <span>{criar_conta.btnCriar}</span> <ArrowRight size={16} />
                            </span>
                          )}
                        </Button>
                      </form>

                      <div className="mt-5 text-center">
                        <p className="text-xs text-muted-foreground">
                          <span>{criar_conta.jaTemConta} </span>
                          <Link to="/login" className="text-primary font-semibold hover:underline flex-inline items-center gap-1">
                            <ArrowLeft size={12} className="inline" /> {criar_conta.linkLogin}
                          </Link>
                        </p>
                      </div>

                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}
