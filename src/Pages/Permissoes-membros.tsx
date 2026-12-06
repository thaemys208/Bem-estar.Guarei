import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ChevronDown, Lock, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/components/AppLayout';
import { permissoes_membros } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type ModuleKey = 'consultas' | 'medicamentos' | 'exames' | 'sinais_vitais' | 'laboratorio' | 'historico' | 'saude_feminina' | 'gestacao' | 'peso';

interface MemberPermission {
  canView: boolean;
  modules: Record<ModuleKey, boolean>;
}

// viewerId → targetId → permission
type PermMatrix = Record<string, Record<string, MemberPermission>>;

interface Member {
  id: string;
  name: string;
  initials: string;
  color: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const members: Member[] = [
  { id: 'carlos', name: 'Carlos Silva',  initials: 'CS', color: 'bg-blue-500' },
  { id: 'ana',    name: 'Ana Silva',     initials: 'AS', color: 'bg-pink-500' },
  { id: 'maria',  name: 'Dona Maria',    initials: 'DM', color: 'bg-purple-500' },
  { id: 'lucas',  name: 'Lucas Silva',   initials: 'LS', color: 'bg-green-500' },
];

const ALL_MODULES: ModuleKey[] = [
  'consultas', 'medicamentos', 'exames', 'sinais_vitais',
  'laboratorio', 'historico', 'saude_feminina', 'gestacao', 'peso',
];

const ALL_MODULES_ON: Record<ModuleKey, boolean> = {
  consultas: true, medicamentos: true, exames: true, sinais_vitais: true,
  laboratorio: true, historico: true, saude_feminina: true, gestacao: true, peso: true,
};

const ALL_MODULES_OFF: Record<ModuleKey, boolean> = {
  consultas: false, medicamentos: false, exames: false, sinais_vitais: false,
  laboratorio: false, historico: false, saude_feminina: false, gestacao: false, peso: false,
};

function buildDefaultMatrix(): PermMatrix {
  const matrix: PermMatrix = {};
  for (const viewer of members) {
    matrix[viewer.id] = {};
    for (const target of members) {
      if (viewer.id === target.id) continue;
      matrix[viewer.id][target.id] = { canView: false, modules: { ...ALL_MODULES_OFF } };
    }
  }
  return matrix;
}

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button onClick={onToggle} aria-pressed={enabled}
      className={`w-14 h-8 rounded-full transition-colors relative shrink-0 ${enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
      <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
    </button>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function PermissoesMembrosPage() {
  const [matrix, setMatrix] = useState<PermMatrix>(buildDefaultMatrix);
  const [selectedViewer, setSelectedViewer] = useState<string>(members[0].id);
  const [expandedTarget, setExpandedTarget] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const targets = members.filter(m => m.id !== selectedViewer);

  function toggleCanView(targetId: string) {
    setMatrix(p => {
      const prev = p[selectedViewer][targetId];
      const canView = !prev.canView;
      return {
        ...p,
        [selectedViewer]: {
          ...p[selectedViewer],
          [targetId]: { canView, modules: canView ? { ...ALL_MODULES_ON } : { ...ALL_MODULES_OFF } },
        },
      };
    });
  }

  function toggleModule(targetId: string, mod: ModuleKey) {
    setMatrix(p => {
      const prev = p[selectedViewer][targetId];
      const modules = { ...prev.modules, [mod]: !prev.modules[mod] };
      const anyOn = ALL_MODULES.some(m => modules[m]);
      return {
        ...p,
        [selectedViewer]: {
          ...p[selectedViewer],
          [targetId]: { canView: anyOn, modules },
        },
      };
    });
  }

  function handleSave() { setSaved(true); setTimeout(() => setSaved(false), 2500); }

  return (
    <AppLayout>
      <Helmet>
        <title>{permissoes_membros.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={permissoes_membros.pageDescription} />
      </Helmet>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{permissoes_membros.pageTitle}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{permissoes_membros.pageDescription}</p>
        </div>

        {/* Selecionar quem acessa */}
        <div className="bg-white rounded-2xl border-2 border-border overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="font-bold text-foreground text-base">{permissoes_membros.viewerLabel}</p>
          </div>
          <div className="p-4 grid grid-cols-2 gap-2">
            {members.map(m => (
              <button
                key={m.id}
                onClick={() => { setSelectedViewer(m.id); setExpandedTarget(null); }}
                aria-pressed={selectedViewer === m.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border-2 transition-all ${selectedViewer === m.id ? 'border-primary bg-primary/5' : 'border-border bg-white'}`}
              >
                <div className={`w-10 h-10 rounded-xl ${m.color} flex items-center justify-center shrink-0`}>
                  <span className="text-white font-bold text-sm">{m.initials}</span>
                </div>
                <span className={`text-sm font-semibold ${selectedViewer === m.id ? 'text-primary' : 'text-foreground'}`}>{m.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Nota sobre si mesmo */}
        <p className="text-xs text-muted-foreground text-center px-4">{permissoes_membros.selfNote}</p>

        {/* Permissões por alvo */}
        <div>
          <p className="font-bold text-foreground text-base mb-3">{permissoes_membros.targetLabel}</p>
          <div className="space-y-3">
            {targets.map(target => {
              const perm = matrix[selectedViewer]?.[target.id];
              if (!perm) return null;
              const enabledCount = ALL_MODULES.filter(m => perm.modules[m]).length;
              const isExpanded = expandedTarget === target.id;

              return (
                <motion.div key={target.id} layout className={`bg-white rounded-2xl border-2 overflow-hidden ${perm.canView ? 'border-primary/20' : 'border-border'}`}>
                  {/* Header row */}
                  <div className="flex items-center gap-4 px-4 py-4">
                    <div className={`w-12 h-12 rounded-2xl ${target.color} flex items-center justify-center shrink-0`}>
                      <span className="text-white font-bold">{target.initials}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-base">{target.name}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {perm.canView
                          ? `${enabledCount}/${ALL_MODULES.length} módulos`
                          : permissoes_membros.noneLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {perm.canView && (
                        <button
                          onClick={() => setExpandedTarget(isExpanded ? null : target.id)}
                          aria-expanded={isExpanded}
                          className="h-9 w-9 flex items-center justify-center rounded-xl border-2 border-border hover:border-primary/40 transition-colors"
                        >
                          <ChevronDown size={16} className={`text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                      <Toggle enabled={perm.canView} onToggle={() => toggleCanView(target.id)} />
                    </div>
                  </div>

                  {/* Module toggles */}
                  <AnimatePresence>
                    {isExpanded && perm.canView && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 border-t border-border pt-3 space-y-2">
                          <p className="text-xs font-semibold text-muted-foreground mb-3">{permissoes_membros.modulesTitle}</p>

                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.consultas ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.consultas ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.consultas ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.consultas}</span></div>
                            <Toggle enabled={perm.modules.consultas} onToggle={() => toggleModule(target.id, 'consultas')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.medicamentos ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.medicamentos ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.medicamentos ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.medicamentos}</span></div>
                            <Toggle enabled={perm.modules.medicamentos} onToggle={() => toggleModule(target.id, 'medicamentos')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.exames ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.exames ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.exames ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.exames}</span></div>
                            <Toggle enabled={perm.modules.exames} onToggle={() => toggleModule(target.id, 'exames')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.sinais_vitais ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.sinais_vitais ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.sinais_vitais ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.sinais_vitais}</span></div>
                            <Toggle enabled={perm.modules.sinais_vitais} onToggle={() => toggleModule(target.id, 'sinais_vitais')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.laboratorio ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.laboratorio ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.laboratorio ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.laboratorio}</span></div>
                            <Toggle enabled={perm.modules.laboratorio} onToggle={() => toggleModule(target.id, 'laboratorio')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.historico ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.historico ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.historico ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.historico}</span></div>
                            <Toggle enabled={perm.modules.historico} onToggle={() => toggleModule(target.id, 'historico')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.saude_feminina ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.saude_feminina ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.saude_feminina ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.saude_feminina}</span></div>
                            <Toggle enabled={perm.modules.saude_feminina} onToggle={() => toggleModule(target.id, 'saude_feminina')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.gestacao ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.gestacao ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.gestacao ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.gestacao}</span></div>
                            <Toggle enabled={perm.modules.gestacao} onToggle={() => toggleModule(target.id, 'gestacao')} />
                          </div>
                          <div className={`flex items-center justify-between px-4 py-3 rounded-xl ${perm.modules.peso ? 'bg-primary/5 border border-primary/20' : 'bg-muted/40 border border-transparent'}`}>
                            <div className="flex items-center gap-2">{perm.modules.peso ? <Unlock size={14} className="text-primary" /> : <Lock size={14} className="text-muted-foreground" />}<span className={`text-sm font-semibold ${perm.modules.peso ? 'text-foreground' : 'text-muted-foreground'}`}>{permissoes_membros.modules.peso}</span></div>
                            <Toggle enabled={perm.modules.peso} onToggle={() => toggleModule(target.id, 'peso')} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="pb-6">
          <Button onClick={handleSave} className="w-full h-14 rounded-xl text-base font-semibold gap-2">
            {saved ? <><Check size={20} /><span>{permissoes_membros.savedMessage}</span></> : <span>{permissoes_membros.saveButton}</span>}
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
