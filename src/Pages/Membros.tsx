import { membros } from 'virtual:content';
import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  UserPlus, Pencil, Trash2, X, Check,
  Users, AlertCircle, Heart, Calendar, Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Member {
  id: number;
  name: string;
  role: string;
  age: number;
  birthdate: string;
  phone: string;
  email: string;
  bloodType: string;
  allergies: string;
  conditions: string;
  status: 'Saudável' | 'Atenção' | 'Consulta agendada';
  initials: string;
  color: string;
}

interface FormData {
  name: string; role: string; birthdate: string; phone: string; email: string;
  bloodType: string; allergies: string; conditions: string;
  status: Member['status']; color: string;
  inviteEmail: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const initialMembers: Member[] = [
  { id: 1, name: 'Ana Silva',    role: 'Mãe',   age: 34, birthdate: '1990-03-15', phone: '(14) 99812-3456', email: 'ana.silva@email.com',    bloodType: 'A+', allergies: 'Dipirona',  conditions: 'Hipertensão leve', status: 'Saudável',          initials: 'AS', color: 'bg-pink-400' },
  { id: 2, name: 'Carlos Silva', role: 'Pai',   age: 37, birthdate: '1987-07-22', phone: '(14) 99823-4567', email: 'carlos.silva@email.com', bloodType: 'O+', allergies: 'Nenhuma',   conditions: 'Nenhuma',          status: 'Consulta agendada', initials: 'CS', color: 'bg-blue-500' },
  { id: 3, name: 'Sofia Silva',  role: 'Filha', age: 8,  birthdate: '2016-11-05', phone: '',                email: '',                       bloodType: 'A+', allergies: 'Amendoim',  conditions: 'Nenhuma',          status: 'Saudável',          initials: 'SS', color: 'bg-purple-400' },
  { id: 4, name: 'Pedro Silva',  role: 'Filho', age: 5,  birthdate: '2019-02-18', phone: '',                email: '',                       bloodType: 'O+', allergies: 'Nenhuma',   conditions: 'Asma leve',        status: 'Atenção',           initials: 'PS', color: 'bg-green-400' },
];

const statusStyle: Record<string, string> = {
  'Saudável':           'bg-green-100 text-green-700',
  'Atenção':            'bg-amber-100 text-amber-700',
  'Consulta agendada':  'bg-blue-100  text-blue-700',
};

const emptyForm: FormData = {
  name: '', role: 'Filho', birthdate: '', phone: '', email: '',
  bloodType: 'O+', allergies: 'Nenhuma', conditions: 'Nenhuma',
  status: 'Saudável', color: 'bg-blue-500', inviteEmail: '',
};

function getInitials(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

function calcAge(birthdate: string) {
  if (!birthdate) return 0;
  return Math.floor((Date.now() - new Date(birthdate).getTime()) / (1000 * 60 * 60 * 24 * 365.25));
}

// ─── Member Form Modal ────────────────────────────────────────────────────────

function MemberModal({ member, onSave, onClose }: { member?: Member; onSave: (d: FormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<FormData>(
    member
      ? { name: member.name, role: member.role, birthdate: member.birthdate, phone: member.phone, email: member.email, bloodType: member.bloodType, allergies: member.allergies, conditions: member.conditions, status: member.status, color: member.color, inviteEmail: '' }
      : emptyForm
  );

  const set = (field: keyof FormData, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 30 }}
        transition={{ duration: 0.25, ease: 'easeOut' as const }}
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h2 className="text-xl font-bold text-foreground">
            {member ? 'Editar Membro' : 'Adicionar Membro'}
          </h2>
          <button onClick={onClose} aria-label="Fechar" className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={e => { e.preventDefault(); if (!form.name.trim()) return; onSave(form); }}
          className="px-6 py-6 space-y-5"
        >
          {/* Avatar + color */}
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full ${form.color} flex items-center justify-center text-white font-bold text-xl shrink-0`}>
              {getInitials(form.name) || '?'}
            </div>
            <div className="flex gap-2 flex-wrap">
              {membros.colorOptions.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => set('color', opt.value)}
                  aria-label={opt.label}
                  className={`w-8 h-8 rounded-full ${opt.value} transition-all ${form.color === opt.value ? 'ring-2 ring-offset-2 ring-primary scale-110' : 'hover:scale-105'}`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Nome completo *</Label>
              <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Ex: Maria Silva" required className="h-13 text-base" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-base font-semibold text-foreground mb-2 block">Parentesco</Label>
                <Select value={form.role} onValueChange={v => set('role', v)}>
                  <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mãe">Mãe</SelectItem>
                    <SelectItem value="Pai">Pai</SelectItem>
                    <SelectItem value="Filho">Filho</SelectItem>
                    <SelectItem value="Filha">Filha</SelectItem>
                    <SelectItem value="Avó">Avó</SelectItem>
                    <SelectItem value="Avô">Avô</SelectItem>
                    <SelectItem value="Outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-base font-semibold text-foreground mb-2 block">Nascimento</Label>
                <Input type="date" value={form.birthdate} onChange={e => set('birthdate', e.target.value)} className="h-12 text-base" />
              </div>
              <div>
                <Label className="text-base font-semibold text-foreground mb-2 block">Tipo sanguíneo</Label>
                <Select value={form.bloodType} onValueChange={v => set('bloodType', v)}>
                  <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-base font-semibold text-foreground mb-2 block">Status de saúde</Label>
                <Select value={form.status} onValueChange={v => set('status', v as Member['status'])}>
                  <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Saudável">Saudável</SelectItem>
                    <SelectItem value="Atenção">Atenção</SelectItem>
                    <SelectItem value="Consulta agendada">Consulta agendada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Telefone</Label>
              <Input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="(14) 99999-9999" className="h-12 text-base" />
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Alergias</Label>
              <Input value={form.allergies} onChange={e => set('allergies', e.target.value)} placeholder="Ex: Dipirona, amendoim" className="h-12 text-base" />
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Condições de saúde</Label>
              <Input value={form.conditions} onChange={e => set('conditions', e.target.value)} placeholder="Ex: Hipertensão, asma" className="h-12 text-base" />
            </div>
          </div>

          {/* Convite por e-mail — só para novos membros */}
          {!member && (
            <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail size={16} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">Convidar para a família</p>
                  <p className="text-xs text-muted-foreground">Envie um convite por e-mail para esta pessoa acessar o app</p>
                </div>
              </div>
              <Input
                type="email"
                value={form.inviteEmail}
                onChange={e => set('inviteEmail', e.target.value)}
                placeholder="email@exemplo.com (opcional)"
                className="h-12 text-base"
              />
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1 h-14 text-base rounded-2xl" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1 h-14 text-base rounded-2xl">
              <Check size={18} className="mr-2" />
              {member ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function MembrosPage() {
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | undefined>(undefined);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [selected, setSelected] = useState<Member | null>(null);

  function handleSave(data: FormData) {
    if (editingMember) {
      const updated = { ...editingMember, ...data, initials: getInitials(data.name), age: calcAge(data.birthdate) };
      setMembers(prev => prev.map(m => m.id === editingMember.id ? updated : m));
      if (selected?.id === editingMember.id) setSelected(updated);
    } else {
      setMembers(prev => [...prev, { id: Date.now(), ...data, initials: getInitials(data.name), age: calcAge(data.birthdate) }]);
    }
    setShowModal(false);
    setEditingMember(undefined);
  }

  function handleDelete(id: number) {
    setMembers(prev => prev.filter(m => m.id !== id));
    if (selected?.id === id) setSelected(null);
    setDeleteConfirm(null);
  }

  return (
    <>
      <Helmet>
        <title>Família — Bem-estar Guareí</title>
        <meta name="description" content="Gerencie os perfis dos membros da sua família." />
        <link rel="canonical" href="https://bemestargua.app/membros" />
      </Helmet>

      <AppLayout>
        <header className="bg-white border-b border-border px-6 py-5 flex items-center justify-between shrink-0">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-3">
            <Users size={24} className="text-primary" aria-hidden="true" />
            Membros da Família
          </h1>
          <Button
            onClick={() => { setEditingMember(undefined); setShowModal(true); }}
            className="h-12 px-5 text-base rounded-2xl"
          >
            <UserPlus size={20} className="mr-2" aria-hidden="true" />
            Adicionar
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((member, i) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.06, ease: 'easeOut' as const }}
                className={`bg-white rounded-3xl border-2 shadow-sm overflow-hidden transition-all cursor-pointer ${selected?.id === member.id ? 'border-primary' : 'border-border hover:border-primary/40'}`}
                onClick={() => setSelected(prev => prev?.id === member.id ? null : member)}
              >
                {/* Card top */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-16 h-16 rounded-full ${member.color} flex items-center justify-center text-white font-bold text-xl`}>
                      {member.initials}
                    </div>
                    <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => { setEditingMember(member); setShowModal(true); }}
                        aria-label={`Editar ${member.name}`}
                        className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"
                      >
                        <Pencil size={18} />
                      </button>
                      {deleteConfirm === member.id ? (
                        <div className="flex gap-1">
                          <button onClick={() => handleDelete(member.id)} aria-label="Confirmar exclusão" className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors">
                            <Check size={18} />
                          </button>
                          <button onClick={() => setDeleteConfirm(null)} aria-label="Cancelar exclusão" className="p-2.5 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
                            <X size={18} />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(member.id)}
                          aria-label={`Remover ${member.name}`}
                          className="p-2.5 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-foreground">{member.name}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{member.role} · {member.age} anos</p>

                  <span className={`text-sm font-semibold px-3 py-1.5 rounded-full ${statusStyle[member.status] ?? 'bg-gray-100 text-gray-600'}`}>
                    {member.status}
                  </span>

                  {member.allergies !== 'Nenhuma' && (
                    <div className="mt-3 flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
                      <AlertCircle size={15} aria-hidden="true" />
                      <span>Alergia: {member.allergies}</span>
                    </div>
                  )}
                </div>

                {/* Expanded detail */}
                <AnimatePresence>
                  {selected?.id === member.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden border-t border-border"
                    >
                      <div className="px-5 py-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-muted rounded-2xl p-3">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Calendar size={14} className="text-primary" aria-hidden="true" />
                              <span className="text-xs text-muted-foreground font-medium">Nascimento</span>
                            </div>
                            <p className="text-sm font-bold text-foreground">
                              {member.birthdate ? new Date(member.birthdate + 'T12:00:00').toLocaleDateString('pt-BR') : '—'}
                            </p>
                          </div>
                          <div className="bg-muted rounded-2xl p-3">
                            <div className="flex items-center gap-1.5 mb-1">
                              <Heart size={14} className="text-primary" aria-hidden="true" />
                              <span className="text-xs text-muted-foreground font-medium">Tipo sanguíneo</span>
                            </div>
                            <p className="text-sm font-bold text-foreground">{member.bloodType}</p>
                          </div>
                        </div>
                        {member.conditions !== 'Nenhuma' && (
                          <div className="bg-amber-50 rounded-2xl px-3 py-2 text-sm text-amber-700">
                            <span className="font-semibold">Condição: </span>{member.conditions}
                          </div>
                        )}
                        <Button
                          className="w-full h-12 text-base rounded-2xl"
                          onClick={e => { e.stopPropagation(); setEditingMember(member); setShowModal(true); }}
                        >
                          <Pencil size={16} className="mr-2" /> Editar perfil
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}

            {/* Add card */}
            <motion.button
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: members.length * 0.06 }}
              onClick={() => { setEditingMember(undefined); setShowModal(true); }}
              className="bg-white rounded-3xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-blue-50/30 transition-all flex flex-col items-center justify-center gap-3 p-8 text-muted-foreground hover:text-primary min-h-[180px]"
              aria-label="Adicionar novo membro"
            >
              <UserPlus size={32} aria-hidden="true" />
              <span className="text-base font-semibold">Adicionar membro</span>
            </motion.button>
          </div>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showModal && (
          <MemberModal
            member={editingMember}
            onSave={handleSave}
            onClose={() => { setShowModal(false); setEditingMember(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
