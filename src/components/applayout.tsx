import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { signOut } from '@/lib/auth';
import {
  Users, Calendar, Pill, LayoutDashboard, FlaskConical,
  Heart, Baby, LogOut, Menu, X,
  Activity, Weight, TestTube, ClipboardList, ShieldCheck,
  Bell, Settings, Lock,
} from 'lucide-react';

// ─── Nav config ───────────────────────────────────────────────────────────────

const navGroups = [
  {
    label: 'Principal',
    items: [
      { icon: LayoutDashboard, label: 'Início',        path: '/' },
      { icon: Users,           label: 'Família',        path: '/membros' },
      { icon: Calendar,        label: 'Consultas',      path: '/consultas' },
      { icon: Pill,            label: 'Medicamentos',   path: '/medicamentos' },
      { icon: FlaskConical,    label: 'Exames',         path: '/exames' },
    ],
  },
  {
    label: 'Saúde',
    items: [
      { icon: Heart,         label: 'Saúde da Mulher', path: '/saude-feminina' },
      { icon: Baby,          label: 'Gestação',         path: '/gestacao' },
      { icon: Activity,      label: 'Sinais Vitais',    path: '/sinais-vitais' },
      { icon: Weight,        label: 'Peso',             path: '/peso' },
      { icon: TestTube,      label: 'Laboratório',      path: '/laboratorio' },
      { icon: ClipboardList, label: 'Histórico',        path: '/historico' },
    ],
  },
  {
    label: 'Gestão',
    items: [
      { icon: ShieldCheck, label: 'Cuidadores',    path: '/cuidadores' },
      { icon: Lock,        label: 'Permissões',    path: '/permissoes-membros' },
      { icon: Bell,        label: 'Notificações',  path: '/avisos' },
      { icon: Settings,    label: 'Configurações', path: '/configuracoes' },
    ],
  },
];

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  function go(path: string) {
    navigate(path);
    onClose();
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 w-72 flex flex-col
          transition-transform duration-300
          lg:translate-x-0 lg:static lg:z-auto
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          background: `linear-gradient(160deg,
            hsl(var(--sidebar-gradient-start)) 0%,
            hsl(var(--sidebar-gradient-mid)) 60%,
            hsl(var(--sidebar-gradient-end)) 100%)`
        }}
        aria-label="Menu principal"
      >
        {/* Logo */}
        <div className="flex items-center px-5 py-5 border-b border-white/10">
          <img
            src="/airo-assets/images/logo/horizontal"
            alt="Bem-estar Guareí"
            className="h-10 w-auto object-contain brightness-0 invert"
          />
          <button
            className="ml-auto lg:hidden text-white/70 hover:text-white p-2 rounded-xl"
            onClick={onClose}
            aria-label="Fechar menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Nav groups */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-5" aria-label="Navegação">
          {navGroups.map(group => (
            <div key={group.label}>
              <p className="px-4 mb-1.5 text-xs font-bold uppercase tracking-widest text-white/40">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map(item => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.path}
                      onClick={() => go(item.path)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all ${active ? 'bg-white/25 text-white shadow-sm' : 'text-white/75 hover:bg-white/15 hover:text-white'}`}
                    >
                      <item.icon size={20} aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="px-4 py-5 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/25 flex items-center justify-center text-white font-bold text-base shrink-0">
              FS
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-base font-semibold truncate">Família Silva</p>
              <p className="text-white/55 text-sm truncate">4 membros</p>
            </div>
            <button
              onClick={() => { signOut(); navigate('/login', { replace: true }); }}
              className="text-white/55 hover:text-white p-2 rounded-xl hover:bg-white/15 transition-colors"
              aria-label="Sair"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

// ─── Layout ───────────────────────────────────────────────────────────────────

export default function AppLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'hsl(var(--app-bg))' }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center px-4 py-4 bg-white border-b border-border shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Abrir menu"
          >
            <Menu size={26} />
          </button>
          <img
            src="/airo-assets/images/logo/horizontal"
            alt="Bem-estar Guareí"
            className="h-8 w-auto object-contain ml-3"
          />
        </div>

        {children}
      </main>
    </div>
  );
}
