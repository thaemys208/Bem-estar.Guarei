import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import {
  Mail, Phone, CreditCard, ArrowRight, ArrowLeft,
  Lock, Eye, EyeOff, CheckCircle2, RefreshCw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { esqueci_senha } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type Etapa = 'identificacao' | 'codigo' | 'nova-senha' | 'sucesso';
type MetodoRecuperacao = 'email' | 'telefone' | 'cpf';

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

// ─── Metodos ──────────────────────────────────────────────────────────────────

interface MetodoConfig {
  id: MetodoRecuperacao;
  label: string;
  icon: React.ElementType;
  placeholder: string;
  inputType: string;
  mask?: (v: string) => string;
  hint: string;
  codigoHint: string;
}

const metodos: MetodoConfig[] = [
  {
    id: 'email',
    label: 'E-mail',
    icon: Mail,
    placeholder: 'seu@email.com',
    inputType: 'email',
    hint: 'Enviaremos um código de 6 dígitos para seu e-mail',
    codigoHint: 'Verifique sua caixa de entrada e pasta de spam',
  },
  {
    id: 'telefone',
    label: 'Telefone',
    icon: Phone,
    placeholder: '(11) 99999-9999',
    inputType: 'tel',
    mask: maskTelefone,
    hint: 'Enviaremos um SMS com o código de verificação',
    codigoHint: 'Verifique as mensagens do seu celular',
  },
  {
    id: 'cpf',
    label: 'CPF',
    icon: CreditCard,
    placeholder: '000.000.000-00',
    inputType: 'text',
    mask: maskCPF,
    hint: 'Usaremos o CPF para localizar sua conta',
    codigoHint: 'O código foi enviado para o contato cadastrado',
  },
];

// ─── Etapa 1 — Identificação ──────────────────────────────────────────────────

function EtapaIdentificacao({ onNext }: { onNext: (metodo: MetodoRecuperacao, valor: string) => void }) {
  const [metodo, setMetodo] = useState<MetodoRecuperacao>('email');
  const [valor, setValor] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const cfg = metodos.find(m => m.id === metodo)!;

  function handleValor(v: string) {
    setErro('');
    setValor(cfg.mask ? cfg.mask(v) : v);
  }

  function handleMetodo(id: MetodoRecuperacao) {
    setMetodo(id);
    setValor('');
    setErro('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valor.trim()) { setErro(esqueci_senha.erroCampoVazio); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    onNext(metodo, valor);
  }

  return (
    <motion.div key="identificacao" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">{esqueci_senha.step1Title}</h2>
        <p className="text-muted-foreground text-sm mt-1">{esqueci_senha.step1Subtitle}</p>
      </div>
      <div className="flex gap-2 p-1 bg-muted rounded-2xl mb-6">
        {metodos.map(m => {
          const Icon = m.icon;
          const active = metodo === m.id;
          return (
            <button key={m.id} type="button" onClick={() => handleMetodo(m.id)}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl text-xs font-semibold transition-all ${active ? 'bg-white text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>
              <Icon size={16} />{m.label}
            </button>
          );
        })}
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence mode="wait">
          <motion.div key={metodo} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.18 }}>
            <Label className="text-sm font-medium text-foreground mb-1.5 block">{cfg.label}</Label>
            <div className="relative">
              <cfg.icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input type={cfg.inputType} value={valor} onChange={e => handleValor(e.target.value)}
                placeholder={cfg.placeholder} className="pl-10 h-12 rounded-xl text-sm"
                autoComplete={metodo === 'email' ? 'email' : 'off'} />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">{cfg.hint}</p>
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>
          {erro && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{erro}</motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" className="w-full h-12 rounded-xl text-sm font-semibold" disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{esqueci_senha.btnEnviando}</span>
          ) : (
            <span className="flex items-center gap-2">{esqueci_senha.btnEnviar} <ArrowRight size={16} /></span>
          )}
        </Button>
      </form>
    </motion.div>
  );
}

// ─── Etapa 2 — Código ─────────────────────────────────────────────────────────

function EtapaCodigo({ metodo, valor, onNext, onBack }: { metodo: MetodoRecuperacao; valor: string; onNext: () => void; onBack: () => void }) {
  const [codigo, setCodigo] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [reenvioContagem, setReenvioContagem] = useState(0);

  const cfg = metodos.find(m => m.id === metodo)!;

  function mascaraValor() {
    if (metodo === 'email') {
      const parts = valor.split('@');
      if (parts.length < 2) return valor;
      return `${parts[0].slice(0, 2)}***@${parts[1]}`;
    }
    if (metodo === 'telefone') return valor.replace(/(\(\d{2}\))\s\d{5}/, '$1 *****');
    return `***.***.'${valor.slice(-6)}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (codigo.replace(/\D/g, '').length < 6) { setErro(esqueci_senha.erroCodigo); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);
    onNext();
  }

  function handleReenvio() {
    setReenvioContagem(30);
    setErro('');
    const interval = setInterval(() => {
      setReenvioContagem(p => { if (p <= 1) { clearInterval(interval); return 0; } return p - 1; });
    }, 1000);
  }

  return (
    <motion.div key="codigo" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">{esqueci_senha.step2Title}</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Enviamos um código para <span className="font-semibold text-foreground">{mascaraValor()}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{cfg.codigoHint}</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-foreground mb-1.5 block">Código de 6 dígitos</Label>
          <Input type="text" inputMode="numeric" value={codigo}
            onChange={e => { setErro(''); setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6)); }}
            placeholder="000000" maxLength={6}
            className="h-14 rounded-xl text-2xl font-bold tracking-[0.5em] text-center"
            autoComplete="one-time-code" />
        </div>
        <AnimatePresence>
          {erro && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{erro}</motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" className="w-full h-12 rounded-xl text-sm font-semibold" disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{esqueci_senha.btnVerificando}</span>
          ) : (
            <span className="flex items-center gap-2">{esqueci_senha.btnVerificar} <ArrowRight size={16} /></span>
          )}
        </Button>
        <div className="flex items-center justify-between pt-1">
          <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft size={14} /> Voltar
          </button>
          <button type="button" onClick={handleReenvio} disabled={reenvioContagem > 0}
            className="flex items-center gap-1.5 text-sm text-primary hover:underline disabled:text-muted-foreground disabled:no-underline transition-colors">
            <RefreshCw size={14} />
            {reenvioContagem > 0 ? `Reenviar em ${reenvioContagem}s` : 'Reenviar código'}
          </button>
        </div>
      </form>
    </motion.div>
  );
}

// ─── Etapa 3 — Nova senha ─────────────────────────────────────────────────────

function EtapaNovaSenha({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [showNova, setShowNova] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  function forcaLabel(): { label: string; color: string; width: string } {
    const len = novaSenha.length;
    const temMaiuscula = /[A-Z]/.test(novaSenha);
    const temNumero = /\d/.test(novaSenha);
    const temEspecial = /[^A-Za-z0-9]/.test(novaSenha);
    const pontos = [len >= 8, temMaiuscula, temNumero, temEspecial].filter(Boolean).length;
    if (!novaSenha) return { label: '', color: '', width: '0%' };
    if (pontos <= 1) return { label: 'Fraca', color: 'bg-red-500', width: '25%' };
    if (pontos === 2) return { label: 'Regular', color: 'bg-amber-500', width: '50%' };
    if (pontos === 3) return { label: 'Boa', color: 'bg-blue-500', width: '75%' };
    return { label: 'Forte', color: 'bg-green-500', width: '100%' };
  }

  const forca = forcaLabel();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (novaSenha.length < 6) { setErro(esqueci_senha.erroSenhaCurta); return; }
    if (novaSenha !== confirmar) { setErro(esqueci_senha.erroSenhaDiferente); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    setLoading(false);
    onNext();
  }

  return (
    <motion.div key="nova-senha" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">{esqueci_senha.step3Title}</h2>
        <p className="text-muted-foreground text-sm mt-1">{esqueci_senha.step3Subtitle}</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-sm font-medium text-foreground mb-1.5 block">Nova senha</Label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input type={showNova ? 'text' : 'password'} value={novaSenha}
              onChange={e => { setNovaSenha(e.target.value); setErro(''); }}
              placeholder="Mínimo 6 caracteres" className="pl-10 pr-10 h-12 rounded-xl text-sm" autoComplete="new-password" />
            <button type="button" onClick={() => setShowNova(p => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showNova ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {novaSenha && (
            <div className="mt-2 space-y-1">
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div className={`h-full rounded-full ${forca.color}`} initial={{ width: '0%' }} animate={{ width: forca.width }} transition={{ duration: 0.3 }} />
              </div>
              <p className="text-xs text-muted-foreground">Força: <span className="font-semibold text-foreground">{forca.label}</span></p>
            </div>
          )}
        </div>
        <div>
          <Label className="text-sm font-medium text-foreground mb-1.5 block">Confirmar senha</Label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input type={showConfirmar ? 'text' : 'password'} value={confirmar}
              onChange={e => { setConfirmar(e.target.value); setErro(''); }}
              placeholder="Repita a nova senha" className="pl-10 pr-10 h-12 rounded-xl text-sm" autoComplete="new-password" />
            <button type="button" onClick={() => setShowConfirmar(p => !p)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              {showConfirmar ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {confirmar && novaSenha === confirmar && (
            <p className="text-xs text-green-600 mt-1.5 flex items-center gap-1"><CheckCircle2 size={12} />{esqueci_senha.senhasCoincidentes}</p>
          )}
        </div>
        <AnimatePresence>
          {erro && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">{erro}</motion.p>
          )}
        </AnimatePresence>
        <Button type="submit" className="w-full h-12 rounded-xl text-sm font-semibold" disabled={loading}>
          {loading ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{esqueci_senha.btnSalvando}</span>
          ) : (
            <span className="flex items-center gap-2">{esqueci_senha.btnSalvar} <ArrowRight size={16} /></span>
          )}
        </Button>
        <button type="button" onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mx-auto">
          <ArrowLeft size={14} /> {esqueci_senha.btnVoltar}
        </button>
      </form>
    </motion.div>
  );
}

// ─── Etapa 4 — Sucesso ────────────────────────────────────────────────────────

function EtapaSucesso({ onLogin }: { onLogin: () => void }) {
  return (
    <motion.div key="sucesso" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }} className="text-center py-4">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 15 }}
        className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
        <CheckCircle2 size={40} className="text-green-600" />
      </motion.div>
      <h2 className="text-2xl font-bold text-foreground mb-2">{esqueci_senha.step4Title}</h2>
      <p className="text-muted-foreground text-sm mb-8 leading-relaxed">
        Sua senha foi alterada com sucesso.<br />Agora você pode entrar com a nova senha.
      </p>
      <Button onClick={onLogin} className="w-full h-12 rounded-xl text-sm font-semibold">
        <span className="flex items-center gap-2">{esqueci_senha.btnEntrar} <ArrowRight size={16} /></span>
      </Button>
    </motion.div>
  );
}

// ─── Indicador de progresso ───────────────────────────────────────────────────

function ProgressoEtapas({ etapa }: { etapa: Etapa }) {
  const etapas: Etapa[] = ['identificacao', 'codigo', 'nova-senha', 'sucesso'];
  const atual = etapas.indexOf(etapa);
  const labels = ['Identificação', 'Verificação', 'Nova senha', 'Concluído'];
  return (
    <div className="flex items-center gap-0 mb-8">
      {etapas.map((e, i) => (
        <div key={e} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < atual ? 'bg-green-500 text-white' : i === atual ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
              {i < atual ? <CheckCircle2 size={16} /> : i + 1}
            </div>
            <span className={`text-[10px] font-medium whitespace-nowrap ${i === atual ? 'text-primary' : 'text-muted-foreground'}`}>{labels[i]}</span>
          </div>
          {i < etapas.length - 1 && (
            <div className={`flex-1 h-0.5 mx-1 mb-4 transition-all ${i < atual ? 'bg-green-500' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EsqueciSenhaPage() {
  const navigate = useNavigate();
  const [etapa, setEtapa] = useState<Etapa>('identificacao');
  const [metodoSelecionado, setMetodoSelecionado] = useState<MetodoRecuperacao>('email');
  const [valorInformado, setValorInformado] = useState('');

  function handleIdentificacao(metodo: MetodoRecuperacao, valor: string) {
    setMetodoSelecionado(metodo);
    setValorInformado(valor);
    setEtapa('codigo');
  }

  return (
    <>
      <Helmet>
        <title>{esqueci_senha.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={esqueci_senha.pageDescription} />
      </Helmet>
      <div className="min-h-screen flex flex-col lg:flex-row">
        {/* Left panel */}
        <div className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, hsl(var(--login-gradient-start)) 0%, hsl(var(--login-gradient-mid)) 55%, hsl(var(--login-gradient-end)) 100%)' }}>
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/5" />
          <div className="absolute bottom-20 -left-16 w-64 h-64 rounded-full bg-white/5" />
          <div className="relative z-10">
            <img src="/airo-assets/images/logo/horizontal" alt="Bem-estar Guareí" className="h-12 w-auto object-contain brightness-0 invert drop-shadow-sm" />
          </div>
          <div className="relative z-10 space-y-4">
            <div className="bg-white/10 rounded-2xl p-5">
              <Lock size={28} className="text-white mb-3" />
              <h3 className="text-xl font-bold text-white">{esqueci_senha.leftTitle}</h3>
              <p className="text-white/70 text-sm mt-2 leading-relaxed">
                Verificamos sua identidade em 3 etapas simples para garantir a segurança da sua conta e dos dados da sua família.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {['1. Identifique-se', '2. Confirme o código', '3. Nova senha'].map((s, i) => (
                <div key={i} className="bg-white/10 rounded-xl p-3 text-center">
                  <p className="text-white text-xs font-semibold leading-snug">{s}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="relative z-10 text-white/40 text-xs">{esqueci_senha.copyright}</p>
        </div>

        {/* Right panel */}
        <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
          <div className="lg:hidden flex items-center justify-center py-8 px-6"
            style={{ background: 'linear-gradient(135deg, hsl(var(--login-gradient-start)) 0%, hsl(var(--login-gradient-mid)) 100%)' }}>
            <img src="/airo-assets/images/logo/horizontal" alt="Bem-estar Guareí" className="h-10 w-auto object-contain brightness-0 invert" />
          </div>
          <div className="flex-1 flex items-center justify-center px-6 py-10" style={{ background: 'hsl(var(--login-bg))' }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' as const }} className="w-full max-w-md">
              <div className="bg-white rounded-3xl shadow-xl border border-border p-8">
                <h1 className="sr-only">{esqueci_senha.pageTitle}</h1>
                {etapa !== 'sucesso' && <ProgressoEtapas etapa={etapa} />}
                <AnimatePresence mode="wait">
                  {etapa === 'identificacao' && <EtapaIdentificacao onNext={handleIdentificacao} />}
                  {etapa === 'codigo' && (
                    <EtapaCodigo metodo={metodoSelecionado} valor={valorInformado}
                      onNext={() => setEtapa('nova-senha')} onBack={() => setEtapa('identificacao')} />
                  )}
                  {etapa === 'nova-senha' && (
                    <EtapaNovaSenha onNext={() => setEtapa('sucesso')} onBack={() => setEtapa('codigo')} />
                  )}
                  {etapa === 'sucesso' && <EtapaSucesso onLogin={() => navigate('/login')} />}
                </AnimatePresence>
                {etapa === 'identificacao' && (
                  <div className="mt-5 text-center">
                    <button type="button" onClick={() => navigate('/login')}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 mx-auto">
                      <ArrowLeft size={14} />{esqueci_senha.btnVoltarLogin}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </>
  );
}
