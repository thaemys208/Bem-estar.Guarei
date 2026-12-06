import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Plus, X, Pencil, Trash2, Check, Lock, Unlock, UserCheck, Phone, Mail, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';
import { cuidadores } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type Role = 'admin' | 'cuidador' | 'familiar' | 'medico';
type ModuleKey = 'consultas' | 'medicamentos' | 'exames' | 'sinais_vitais' | 'laboratorio' | 'historico' | 'saude_feminina' | 'gestacao' | 'peso';

interface Permissions {
  consultas: boolean;
  medicamentos: boolean;
  exames: boolean;
  sinais_vitais: boolean;
  laboratorio: boolean;
  historico: boolean;
  saude_feminina: boolean;
  gestacao: boolean;
  peso: boolean;
}

interface Cuidador {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  notes: string;
  active: boolean;
  initials: string;
  color: string;
  permissions: Permissions;
}

interface FormData {
  name: string;
  email: string;
  phone: string;
  role: Role;
  notes: string;
  active: boolean;
  color: string;
}

// ─── Config ───────────────────────────────────────────────────────────────────

const ALL_MODULES: ModuleKey[] = [
  'consultas', 'medicamentos', 'exames', 'sinais_vitais',
  'laboratorio', 'historico', 'saude_feminina', 'gestacao', 'peso',
];

const ALL_PERMISSIONS: Permissions = {
  consultas: true, medicamentos: true, exames: true, sinais_vitais: true,
  laboratorio: true, historico: true, saude_feminina: true, gestacao: true, peso: true,
};

const NO_PERMISSIONS: Permissions = {
  consultas: false, medicamentos: false, exames: false, sinais_vitais: false,
  laboratorio: false, historico: false, saude_feminina: false, gestacao: false, peso: false,
};

const roleColors: Record<Role, { bg: string; color: string; border: string }> = {
  admin:    { bg: 'bg-purple-100', color: 'text-purple-700', border: 'border-purple-200' },
  cuidador: { bg: 'bg-blue-100',   color: 'text-blue-700',   border: 'border-blue-200' },
  familiar: { bg: 'bg-green-100',  color: 'text-green-700',  border: 'border-green-200' },
  medico:   { bg: 'bg-teal-100',   color: 'text-teal-700',   border: 'border-teal-200' },
};

const avatarColors = [
  'bg-blue-500', 'bg-purple-500', 'bg-teal-500',
  'bg-pink-500', 'bg-orange-500', 'bg-green-500',
];

function makeInitials(name: string) {
  return name.trim().split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

function countEnabled(p: Permissions) {
  return ALL_MODULES.filter(m => p[m]).length;
}

// ─── Initial data ─────────────────────────────────────────────────────────────

const initialCuidadores: Cuidador[] = [
  {
    id: 1, name: 'Dra. Beatriz Costa', email: 'beatriz@clinica.com', phone: '(14) 99812-3456',
    role: 'medico', notes: 'Médica de família responsável pelo acompanhamento', active: true,
    initials: 'BC', color: 'bg-teal-500',
    permissions: { ...ALL_PERMISSIONS },
  },
  {
    id: 2, name: 'Roberto Silva', email: 'roberto@email.com', phone: '(14) 99765-4321',
    role: 'familiar', notes: 'Irmão de Carlos, mora em São Paulo', active: true,
    initials: 'RS', color: 'bg-green-500',
    permissions: { consultas: true, medicamentos: true, exames: false, sinais_vitais: true, laboratorio: false, historico: false, saude_feminina: false, gestacao: false, peso: false },
  },
  {
    id: 3, name: 'Enfermeira Cláudia', email: 'claudia@ubs.gov.br', phone: '(14) 3301-5000',
    role: 'cuidador', notes: 'Enfermeira da UBS Guareí', active: false,
    initials: 'EC', color: 'bg-blue-500',
    permissions: { ...NO_PERMISSIONS },
  },
];

// ─── Permission Toggle ────────────────────────────────────────────────────────

function PermissionToggle({ moduleKey, enabled, onToggle }: {
  moduleKey: ModuleKey;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={enabled}
      className={`flex items-center justify-between w-full px-4 py-4 rounded-2xl border-2 transition-all ${
        enabled
          ? 'bg-primary/5 border-primary/30 text-foreground'
          : 'bg-muted/40 border-border text-muted-foreground'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${enabled ? 'bg-primary/10' : 'bg-muted'}`}>
          {enabled
            ? <Unlock size={18} className="text-primary" />
            : <Lock size={18} className="text-muted-foreground" />
          }
        </div>
        <span className="text-base font-semibold">{cuidadores.modules[moduleKey]}</span>
      </div>
      <div className={`w-14 h-8 rounded-full transition-colors relative ${enabled ? 'bg-primary' : 'bg-muted-foreground/30'}`}>
        <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-7' : 'translate-x-1'}`} />
      </div>
    </button>
  );
}

// ─── Permissions Modal ────────────────────────────────────────────────────────

function PermissionsModal({ cuidador, onSave, onClose }: {
  cuidador: Cuidador;
  onSave: (p: Permissions) => void;
  onClose: () => void;
}) {
  const [perms, setPerms] = useState<Permissions>({ ...cuidador.permissions });
  const enabled = countEnabled(perms);
  const allOn = enabled === ALL_MODULES.length;

  function toggle(m: ModuleKey) {
    setPerms(p => ({ ...p, [m]: !p[m] }));
  }

  function toggleAll() {
    setPerms(allOn ? { ...NO_PERMISSIONS } : { ...ALL_PERMISSIONS });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ duration: 0.25, ease: 'easeOut' as const }}
        className="relative bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border sticky top-0 bg-white z-10 rounded-t-3xl">
          <div>
            <h2 className="text-lg font-bold text-foreground">{cuidadores.permissionsTitle}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">{cuidador.name}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={cuidadores.cancelButton}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-muted-foreground">{cuidadores.permissionsHint}</p>

          {/* Toggle all */}
          <button
            onClick={toggleAll}
            aria-pressed={allOn}
            className={`flex items-center justify-between w-full px-4 py-4 rounded-2xl border-2 font-semibold transition-all ${
              allOn ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted border-border text-foreground'
            }`}
          >
            <span>{allOn ? cuidadores.allAccessLabel : cuidadores.noAccessLabel}</span>
            <span className="text-sm font-normal opacity-75">{enabled}/{ALL_MODULES.length} módulos</span>
          </button>

          {/* Individual toggles */}
          <div className="space-y-2">
            {([
              'consultas' as ModuleKey,
              'medicamentos' as ModuleKey,
              'exames' as ModuleKey,
              'sinais_vitais' as ModuleKey,
              'laboratorio' as ModuleKey,
              'historico' as ModuleKey,
              'saude_feminina' as ModuleKey,
              'gestacao' as ModuleKey,
              'peso' as ModuleKey,
            ]).map(m => (
              <PermissionToggle
                key={m}
                moduleKey={m}
                enabled={perms[m]}
                onToggle={() => toggle(m)}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1 h-14 rounded-xl text-base font-semibold">
              {cuidadores.cancelButton}
            </Button>
            <Button onClick={() => onSave(perms)} className="flex-1 h-14 rounded-xl text-base font-semibold">
              {cuidadores.savePermissionsButton}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Cuidador Form Modal ──────────────────────────────────────────────────────

function CuidadorModal({ cuidador, onSave, onClose }: {
  cuidador?: Cuidador;
  onSave: (d: FormData) => void;
  onClose: () => void;
}) {
  const [form, setForm] = useState<FormData>({
    name:   cuidador?.name   ?? '',
    email:  cuidador?.email  ?? '',
    phone:  cuidador?.phone  ?? '',
    role:   cuidador?.role   ?? 'cuidador',
    notes:  cuidador?.notes  ?? '',
    active: cuidador?.active ?? true,
    color:  cuidador?.color  ?? avatarColors[0],
  });

  const set = (k: keyof FormData, v: string | boolean) =>
    setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        transition={{ duration: 0.25, ease: 'easeOut' as const }}
        className="relative bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-border sticky top-0 bg-white z-10 rounded-t-3xl">
          <h2 className="text-lg font-bold text-foreground">
            {cuidador ? cuidadores.modalEditTitle : cuidadores.modalAddTitle}
          </h2>
          <button
            onClick={onClose}
            aria-label={cuidadores.cancelButton}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Avatar color */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">Cor do avatar</Label>
            <div className="flex gap-3">
              {avatarColors.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => set('color', c)}
                  aria-pressed={form.color === c}
                  className={`w-10 h-10 rounded-full ${c} flex items-center justify-center transition-transform ${form.color === c ? 'ring-4 ring-primary ring-offset-2 scale-110' : ''}`}
                >
                  {form.color === c && <Check size={16} className="text-white" />}
                </button>
              ))}
            </div>
          </div>

          {/* Nome */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{cuidadores.nameLabel}</Label>
            <Input
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Nome completo"
              className="h-14 rounded-xl text-base"
            />
          </div>

          {/* E-mail */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{cuidadores.emailLabel}</Label>
            <Input
              type="email"
              value={form.email}
              onChange={e => set('email', e.target.value)}
              placeholder="email@exemplo.com"
              className="h-14 rounded-xl text-base"
            />
          </div>

          {/* Telefone */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{cuidadores.phoneLabel}</Label>
            <Input
              type="tel"
              value={form.phone}
              onChange={e => set('phone', e.target.value)}
              placeholder="(11) 99999-9999"
              className="h-14 rounded-xl text-base"
            />
          </div>

          {/* Nível de acesso */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{cuidadores.roleLabel}</Label>
            <Select value={form.role} onValueChange={v => set('role', v)}>
              <SelectTrigger className="h-14 rounded-xl text-base">
                <SelectValue placeholder="Selecione o nível" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Administrador</SelectItem>
                <SelectItem value="cuidador">Cuidador</SelectItem>
                <SelectItem value="familiar">Familiar</SelectItem>
                <SelectItem value="medico">Médico/Enfermeiro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status ativo */}
          <div>
            <Label className="text-sm font-semibold mb-3 block">{cuidadores.statusLabel}</Label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => set('active', true)}
                aria-pressed={form.active}
                className={`flex-1 h-14 rounded-xl border-2 font-semibold text-base transition-all ${
                  form.active
                    ? 'bg-green-100 border-green-400 text-green-700'
                    : 'bg-white border-border text-muted-foreground'
                }`}
              >
                {cuidadores.activeLabel}
              </button>
              <button
                type="button"
                onClick={() => set('active', false)}
                aria-pressed={!form.active}
                className={`flex-1 h-14 rounded-xl border-2 font-semibold text-base transition-all ${
                  !form.active
                    ? 'bg-red-100 border-red-400 text-red-700'
                    : 'bg-white border-border text-muted-foreground'
                }`}
              >
                {cuidadores.inactiveLabel}
              </button>
            </div>
          </div>

          {/* Observações */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">{cuidadores.notesLabel}</Label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Ex: Enfermeira responsável, familiar, etc."
              rows={3}
              className="w-full rounded-xl border-2 border-border px-4 py-3 text-base resize-none focus:outline-none focus:border-primary transition-colors"
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={onClose} className="flex-1 h-14 rounded-xl text-base font-semibold">
              {cuidadores.cancelButton}
            </Button>
            <Button onClick={() => onSave(form)} className="flex-1 h-14 rounded-xl text-base font-semibold">
              {cuidadores.saveButton}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Cuidador Card ────────────────────────────────────────────────────────────

function CuidadorCard({ cuidador, onEdit, onDelete, onPermissions }: {
  cuidador: Cuidador;
  onEdit: () => void;
  onDelete: () => void;
  onPermissions: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const rc = roleColors[cuidador.role];
  const enabled = countEnabled(cuidador.permissions);
  const accessLabel =
    enabled === ALL_MODULES.length ? cuidadores.allAccessLabel
    : enabled === 0 ? cuidadores.noAccessLabel
    : cuidadores.partialAccessLabel;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`bg-white rounded-2xl border-2 overflow-hidden ${cuidador.active ? 'border-border' : 'border-dashed border-muted-foreground/30'}`}
    >
      <button
        onClick={() => setExpanded(p => !p)}
        className="w-full flex items-center gap-4 p-5 text-left"
        aria-expanded={expanded}
      >
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className={`w-16 h-16 rounded-2xl ${cuidador.color} flex items-center justify-center`}>
            <span className="text-white font-bold text-xl">{cuidador.initials}</span>
          </div>
          {!cuidador.active && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-muted-foreground/40 border-2 border-white" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-foreground text-base">{cuidador.name}</p>
            {!cuidador.active && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                {cuidadores.inactiveLabel}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${rc.bg} ${rc.color}`}>
              {cuidadores.roles[cuidador.role]}
            </span>
            <span className="text-xs text-muted-foreground">
              {enabled}/{ALL_MODULES.length} módulos · {accessLabel}
            </span>
          </div>
        </div>

        <ChevronDown
          size={20}
          className={`text-muted-foreground transition-transform shrink-0 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-border pt-4 space-y-4">
              {/* Contact info */}
              <div className="space-y-2">
                {cuidador.email && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Mail size={16} className="shrink-0" />
                    <span>{cuidador.email}</span>
                  </div>
                )}
                {cuidador.phone && (
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <Phone size={16} className="shrink-0" />
                    <span>{cuidador.phone}</span>
                  </div>
                )}
                {cuidador.notes && (
                  <p className="text-sm text-muted-foreground bg-muted rounded-xl px-4 py-3 mt-2">
                    {cuidador.notes}
                  </p>
                )}
              </div>

              {/* Modules summary */}
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">{cuidadores.modulesTitle}</p>
                <div className="flex flex-wrap gap-1.5">
                  {([
                    { key: 'consultas'      as ModuleKey, label: cuidadores.modules.consultas },
                    { key: 'medicamentos'   as ModuleKey, label: cuidadores.modules.medicamentos },
                    { key: 'exames'         as ModuleKey, label: cuidadores.modules.exames },
                    { key: 'sinais_vitais'  as ModuleKey, label: cuidadores.modules.sinais_vitais },
                    { key: 'laboratorio'    as ModuleKey, label: cuidadores.modules.laboratorio },
                    { key: 'historico'      as ModuleKey, label: cuidadores.modules.historico },
                    { key: 'saude_feminina' as ModuleKey, label: cuidadores.modules.saude_feminina },
                    { key: 'gestacao'       as ModuleKey, label: cuidadores.modules.gestacao },
                    { key: 'peso'           as ModuleKey, label: cuidadores.modules.peso },
                  ] as const).map(row => (
                    <span
                      key={row.key}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        cuidador.permissions[row.key]
                          ? 'bg-primary/10 text-primary'
                          : 'bg-muted text-muted-foreground line-through'
                      }`}
                    >
                      {row.label}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant="outline"
                  onClick={onPermissions}
                  className="h-12 rounded-xl gap-1.5 text-sm font-semibold col-span-1"
                >
                  <ShieldCheck size={16} />
                  <span className="hidden sm:inline">{cuidadores.permissionsButton}</span>
                  <span className="sm:hidden">Perm.</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={onEdit}
                  className="h-12 rounded-xl gap-1.5 text-sm font-semibold"
                >
                  <Pencil size={16} />
                  {cuidadores.editButton}
                </Button>
                <Button
                  variant="outline"
                  onClick={onDelete}
                  className="h-12 rounded-xl gap-1.5 text-sm font-semibold text-red-600 border-red-200 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  {cuidadores.deleteButton}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CuidadoresPage() {
  const [lista, setLista] = useState<Cuidador[]>(initialCuidadores);
  const [formModal, setFormModal] = useState<{ open: boolean; cuidador?: Cuidador }>({ open: false });
  const [permModal, setPermModal] = useState<{ open: boolean; cuidador?: Cuidador }>({ open: false });

  function handleSaveForm(form: FormData) {
    if (formModal.cuidador) {
      setLista(p => p.map(c => c.id === formModal.cuidador!.id
        ? { ...c, ...form, initials: makeInitials(form.name) }
        : c
      ));
    } else {
      const novo: Cuidador = {
        id: Date.now(),
        ...form,
        initials: makeInitials(form.name),
        permissions: { ...NO_PERMISSIONS },
      };
      setLista(p => [...p, novo]);
    }
    setFormModal({ open: false });
  }

  function handleSavePerms(perms: Permissions) {
    if (!permModal.cuidador) return;
    setLista(p => p.map(c => c.id === permModal.cuidador!.id ? { ...c, permissions: perms } : c));
    setPermModal({ open: false });
  }

  function handleDelete(id: number) {
    setLista(p => p.filter(c => c.id !== id));
  }

  const ativos   = lista.filter(c => c.active);
  const inativos = lista.filter(c => !c.active);

  return (
    <AppLayout>
      <Helmet>
        <title>{cuidadores.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={cuidadores.pageDescription} />
      </Helmet>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{cuidadores.pageTitle}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{cuidadores.pageDescription}</p>
          </div>
          <Button
            onClick={() => setFormModal({ open: true })}
            className="h-12 px-5 rounded-xl gap-2 font-semibold shrink-0"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">{cuidadores.addButton}</span>
          </Button>
        </div>

        {/* Stats */}
        {lista.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl border-2 border-border p-4 text-center">
              <p className="text-2xl font-bold text-foreground">{lista.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">Total</p>
            </div>
            <div className="bg-green-50 rounded-2xl border-2 border-green-200 p-4 text-center">
              <p className="text-2xl font-bold text-green-700">{ativos.length}</p>
              <p className="text-xs text-green-600 mt-0.5">{cuidadores.activeLabel}s</p>
            </div>
            <div className="bg-muted rounded-2xl border-2 border-border p-4 text-center">
              <p className="text-2xl font-bold text-muted-foreground">{inativos.length}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{cuidadores.inactiveLabel}s</p>
            </div>
          </div>
        )}

        {/* Lista */}
        <AnimatePresence mode="popLayout">
          {lista.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                <UserCheck size={36} className="text-muted-foreground" />
              </div>
              <p className="font-semibold text-foreground text-lg">{cuidadores.emptyTitle}</p>
              <p className="text-muted-foreground text-sm mt-1 max-w-xs">{cuidadores.emptyHint}</p>
              <Button
                onClick={() => setFormModal({ open: true })}
                className="mt-6 h-12 px-6 rounded-xl gap-2 font-semibold"
              >
                <Plus size={18} />
                {cuidadores.addButton}
              </Button>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {ativos.length > 0 && (
                <>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {cuidadores.activeLabel}s ({ativos.length})
                  </p>
                  {ativos.map(c => (
                    <CuidadorCard
                      key={c.id}
                      cuidador={c}
                      onEdit={() => setFormModal({ open: true, cuidador: c })}
                      onDelete={() => handleDelete(c.id)}
                      onPermissions={() => setPermModal({ open: true, cuidador: c })}
                    />
                  ))}
                </>
              )}
              {inativos.length > 0 && (
                <>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mt-4">
                    {cuidadores.inactiveLabel}s ({inativos.length})
                  </p>
                  {inativos.map(c => (
                    <CuidadorCard
                      key={c.id}
                      cuidador={c}
                      onEdit={() => setFormModal({ open: true, cuidador: c })}
                      onDelete={() => handleDelete(c.id)}
                      onPermissions={() => setPermModal({ open: true, cuidador: c })}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {formModal.open && (
          <CuidadorModal
            cuidador={formModal.cuidador}
            onSave={handleSaveForm}
            onClose={() => setFormModal({ open: false })}
          />
        )}
        {permModal.open && permModal.cuidador && (
          <PermissionsModal
            cuidador={permModal.cuidador}
            onSave={handleSavePerms}
            onClose={() => setPermModal({ open: false })}
          />
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
