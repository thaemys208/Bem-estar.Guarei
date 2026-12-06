import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  FlaskConical, Plus, X, Check, FileText,
  Pencil, Trash2, Download, Search, Receipt, Calendar, User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/components/AppLayout';
import { exames as examesContent } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type DocType = 'exame' | 'receita';

interface Documento {
  id: number; type: DocType; title: string; member: string;
  memberColor: string; memberInitials: string; date: string;
  doctor: string; category: string; notes: string; fileName: string;
}

interface FormData {
  type: DocType; title: string; member: string; date: string;
  doctor: string; category: string; notes: string; fileName: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const initialDocs: Documento[] = [
  { id: 1, type: 'exame',   title: 'Hemograma Completo',   member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', date: '2026-06-10', doctor: 'Dr. Roberto Alves',  category: 'Sangue',        notes: 'Resultado dentro do esperado', fileName: 'hemograma_ana_jun26.pdf' },
  { id: 2, type: 'exame',   title: 'Ultrassom Obstétrico', member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', date: '2026-06-15', doctor: 'Dra. Beatriz Costa', category: 'Imagem',        notes: '28ª semana – bebê saudável',   fileName: 'ultrassom_28sem.pdf' },
  { id: 3, type: 'exame',   title: 'Raio-X Tórax',         member: 'Carlos Silva', memberColor: 'bg-blue-500',   memberInitials: 'CS', date: '2026-05-20', doctor: 'Dr. Carlos Mendes',  category: 'Imagem',        notes: '',                             fileName: 'raiox_carlos_mai26.pdf' },
  { id: 4, type: 'exame',   title: 'Glicemia em Jejum',    member: 'Carlos Silva', memberColor: 'bg-blue-500',   memberInitials: 'CS', date: '2026-06-01', doctor: 'Dr. Carlos Mendes',  category: 'Sangue',        notes: 'Resultado: 92 mg/dL',          fileName: 'glicemia_carlos.pdf' },
  { id: 5, type: 'exame',   title: 'Audiometria',          member: 'Sofia Silva',  memberColor: 'bg-purple-400', memberInitials: 'SS', date: '2026-05-10', doctor: 'Dra. Mariana Souza', category: 'Especializado', notes: 'Audição normal',               fileName: 'audiometria_sofia.pdf' },
  { id: 6, type: 'receita', title: 'Amoxicilina 500mg',    member: 'Pedro Silva',  memberColor: 'bg-green-400',  memberInitials: 'PS', date: '2026-06-18', doctor: 'Dra. Fernanda Lima', category: 'Antibiótico',   notes: '1 comprimido 3x ao dia por 7 dias', fileName: 'receita_amoxicilina.pdf' },
  { id: 7, type: 'receita', title: 'Losartana 50mg',       member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', date: '2026-06-10', doctor: 'Dr. Roberto Alves',  category: 'Cardiovascular',notes: '1 comprimido ao dia',          fileName: 'receita_losartana.pdf' },
  { id: 8, type: 'receita', title: 'Vitamina D3 2000UI',   member: 'Ana Silva',    memberColor: 'bg-pink-400',   memberInitials: 'AS', date: '2026-05-28', doctor: 'Dra. Beatriz Costa', category: 'Suplemento',    notes: '1 cápsula ao dia com refeição',fileName: 'receita_vitd3.pdf' },
];

const members = [
  { name: 'Ana Silva',    initials: 'AS', color: 'bg-pink-400' },
  { name: 'Carlos Silva', initials: 'CS', color: 'bg-blue-500' },
  { name: 'Sofia Silva',  initials: 'SS', color: 'bg-purple-400' },
  { name: 'Pedro Silva',  initials: 'PS', color: 'bg-green-400' },
];




const emptyForm: FormData = {
  type: 'exame', title: '', member: 'Ana Silva', date: '', doctor: '', category: 'Sangue', notes: '', fileName: '',
};

function formatDate(iso: string) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function categoryColor(cat: string) {
  const map: Record<string, string> = {
    Sangue: 'bg-red-100 text-red-600', Imagem: 'bg-blue-100 text-blue-600',
    Urina: 'bg-yellow-100 text-yellow-700', Especializado: 'bg-purple-100 text-purple-600',
    Antibiótico: 'bg-orange-100 text-orange-600', Cardiovascular: 'bg-pink-100 text-pink-600',
    Suplemento: 'bg-green-100 text-green-600', Analgésico: 'bg-amber-100 text-amber-700',
    'Anti-inflamatório': 'bg-teal-100 text-teal-600',
  };
  return map[cat] ?? 'bg-gray-100 text-gray-600';
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function DocModal({ doc, onSave, onClose }: { doc?: Documento; onSave: (d: FormData) => void; onClose: () => void }) {
  const [form, setForm] = useState<FormData>(
    doc
      ? { type: doc.type, title: doc.title, member: doc.member, date: doc.date, doctor: doc.doctor, category: doc.category, notes: doc.notes, fileName: doc.fileName }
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
          <h2 className="text-xl font-bold text-foreground">{doc ? 'Editar documento' : 'Adicionar documento'}</h2>
          <button onClick={onClose} aria-label="Fechar" className="p-2 rounded-xl text-muted-foreground hover:bg-muted transition-colors">
            <X size={22} />
          </button>
        </div>

        <form
          onSubmit={e => { e.preventDefault(); if (!form.title.trim()) return; onSave(form); }}
          className="px-6 py-6 space-y-5"
        >
          {/* Type toggle */}
          <div className="flex gap-2 p-1.5 bg-muted rounded-2xl">
            {(['exame', 'receita'] as DocType[]).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => { set('type', t); set('category', t === 'exame' ? 'Sangue' : 'Antibiótico'); }}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-base font-semibold transition-all ${form.type === t ? 'bg-white shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {t === 'exame' ? <FlaskConical size={18} aria-hidden="true" /> : <Receipt size={18} aria-hidden="true" />}
                {t === 'exame' ? 'Exame' : 'Receita'}
              </button>
            ))}
          </div>

          <div>
            <Label className="text-base font-semibold text-foreground mb-2 block">Título *</Label>
            <Input value={form.title} onChange={e => set('title', e.target.value)} placeholder={form.type === 'exame' ? 'Ex: Hemograma Completo' : 'Ex: Amoxicilina 500mg'} required className="h-12 text-base" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Membro</Label>
              <Select value={form.member} onValueChange={v => set('member', v)}>
                <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ana Silva">Ana Silva</SelectItem>
                  <SelectItem value="Carlos Silva">Carlos Silva</SelectItem>
                  <SelectItem value="Sofia Silva">Sofia Silva</SelectItem>
                  <SelectItem value="Pedro Silva">Pedro Silva</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Data</Label>
              <Input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="h-12 text-base" />
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Médico(a)</Label>
              <Input value={form.doctor} onChange={e => set('doctor', e.target.value)} placeholder="Ex: Dr. João Silva" className="h-12 text-base" />
            </div>
            <div>
              <Label className="text-base font-semibold text-foreground mb-2 block">Categoria</Label>
              <Select value={form.category} onValueChange={v => set('category', v)}>
                <SelectTrigger className="h-12 text-base"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {form.type === 'exame' ? (
                    <>
                      <SelectItem value="Sangue">Sangue</SelectItem>
                      <SelectItem value="Imagem">Imagem</SelectItem>
                      <SelectItem value="Urina">Urina</SelectItem>
                      <SelectItem value="Especializado">Especializado</SelectItem>
                      <SelectItem value="Outro">Outro</SelectItem>
                    </>
                  ) : (
                    <>
                      <SelectItem value="Antibiótico">Antibiótico</SelectItem>
                      <SelectItem value="Cardiovascular">Cardiovascular</SelectItem>
                      <SelectItem value="Suplemento">Suplemento</SelectItem>
                      <SelectItem value="Analgésico">Analgésico</SelectItem>
                      <SelectItem value="Anti-inflamatório">Anti-inflamatório</SelectItem>
                      <SelectItem value="Outro">Outro</SelectItem>
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-base font-semibold text-foreground mb-2 block">Observações</Label>
            <Input value={form.notes} onChange={e => set('notes', e.target.value)} placeholder={form.type === 'receita' ? 'Ex: 1 comprimido 3x ao dia' : 'Ex: Resultado normal'} className="h-12 text-base" />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1 h-14 text-base rounded-2xl" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1 h-14 text-base rounded-2xl">
              <Check size={18} className="mr-2" />
              {doc ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExamesPage() {
  const [docs, setDocs] = useState<Documento[]>(initialDocs);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Documento | undefined>(undefined);
  const [tab, setTab] = useState<'todos' | DocType>('todos');
  const [search, setSearch] = useState('');

  function getMemberMeta(name: string) {
    return members.find(m => m.name === name) ?? { initials: name.slice(0, 2).toUpperCase(), color: 'bg-gray-400' };
  }

  function handleSave(data: FormData) {
    const meta = getMemberMeta(data.member);
    if (editing) {
      setDocs(prev => prev.map(d => d.id === editing.id ? { ...d, ...data, memberInitials: meta.initials, memberColor: meta.color } : d));
    } else {
      setDocs(prev => [...prev, { id: Date.now(), ...data, memberInitials: meta.initials, memberColor: meta.color }]);
    }
    setShowModal(false);
    setEditing(undefined);
  }

  const filtered = docs
    .filter(d => tab === 'todos' || d.type === tab)
    .filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()) || d.doctor.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  const examesCount  = docs.filter(d => d.type === 'exame').length;
  const receitasCount = docs.filter(d => d.type === 'receita').length;

  return (
    <>
      <Helmet>
        <title>Exames e Receitas — Bem-estar Guareí</title>
        <meta name="description" content="Armazene e organize exames e receitas médicas da sua família." />
        <link rel="canonical" href="https://bemestargua.app/exames" />
      </Helmet>

      <AppLayout>
        <header className="bg-white border-b border-border px-6 py-5 flex items-center justify-between shrink-0">
          <h1 className="text-xl font-bold text-foreground flex items-center gap-3">
            <FlaskConical size={24} className="text-primary" aria-hidden="true" />
            Exames e Receitas
          </h1>
          <Button
            onClick={() => { setEditing(undefined); setShowModal(true); }}
            className="h-12 px-5 text-base rounded-2xl"
          >
            <Plus size={20} className="mr-2" aria-hidden="true" />
            Adicionar
          </Button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">

          {/* Summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total',    value: docs.length,    icon: FileText,    color: 'text-blue-600',   bg: 'bg-blue-50' },
              { label: 'Exames',   value: examesCount,    icon: FlaskConical,color: 'text-teal-600',   bg: 'bg-teal-50' },
              { label: 'Receitas', value: receitasCount,  icon: Receipt,     color: 'text-purple-600', bg: 'bg-purple-50' },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.07 }}
                className="bg-white rounded-3xl p-4 border border-border shadow-sm text-center"
              >
                <div className={`w-12 h-12 rounded-2xl ${card.bg} flex items-center justify-center mx-auto mb-2`}>
                  <card.icon size={22} className={card.color} aria-hidden="true" />
                </div>
                <p className="text-2xl font-bold text-foreground">{card.value}</p>
                <p className="text-sm text-muted-foreground">{card.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nome ou médico..."
              className="pl-12 h-12 text-base rounded-2xl"
              aria-label="Buscar documentos"
            />
          </div>

          {/* Tabs */}
          <div className="flex gap-2" role="tablist" aria-label="Tipo de documento">
            {(['todos', 'exame', 'receita'] as const).map(t => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`flex-1 h-12 flex items-center justify-center gap-2 text-sm font-semibold rounded-2xl transition-all ${tab === t ? 'bg-primary text-primary-foreground' : 'bg-white border-2 border-border text-muted-foreground hover:border-primary/40'}`}
              >
                {t === 'exame' && <FlaskConical size={16} aria-hidden="true" />}
                {t === 'receita' && <Receipt size={16} aria-hidden="true" />}
                {t === 'todos' ? 'Todos' : t === 'exame' ? 'Exames' : 'Receitas'}
              </button>
            ))}
          </div>

          {/* List */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-3xl border-2 border-dashed border-border p-12 text-center">
                <FlaskConical size={40} className="text-muted-foreground mx-auto mb-4" aria-hidden="true" />
                <p className="text-base font-semibold text-muted-foreground">{examesContent.emptyState.title}</p>
              </div>
            ) : (
              filtered.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="bg-white rounded-3xl border border-border shadow-sm p-5"
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${doc.type === 'exame' ? 'bg-blue-50' : 'bg-purple-50'}`}>
                      {doc.type === 'exame'
                        ? <FlaskConical size={24} className="text-blue-600" aria-hidden="true" />
                        : <Receipt size={24} className="text-purple-600" aria-hidden="true" />
                      }
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-base font-bold text-foreground truncate">{doc.title}</p>
                          <span className={`inline-block mt-1 text-xs font-semibold px-3 py-1 rounded-full ${categoryColor(doc.category)}`}>{doc.category}</span>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            onClick={() => { setEditing(doc); setShowModal(true); }}
                            aria-label={`Editar ${doc.title}`}
                            className="p-2.5 rounded-xl text-muted-foreground hover:text-primary hover:bg-blue-50 transition-colors"
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            onClick={() => setDocs(prev => prev.filter(d => d.id !== doc.id))}
                            aria-label={`Remover ${doc.title}`}
                            className="p-2.5 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 mt-2">
                        {doc.date && (
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Calendar size={14} aria-hidden="true" /> {formatDate(doc.date)}
                          </span>
                        )}
                        {doc.doctor && (
                          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <User size={14} aria-hidden="true" /> {doc.doctor}
                          </span>
                        )}
                      </div>

                      {doc.notes && <p className="text-sm text-muted-foreground mt-1.5">{doc.notes}</p>}

                      {doc.fileName && (
                        <button className="mt-2 flex items-center gap-1.5 text-sm text-primary hover:underline">
                          <Download size={14} aria-hidden="true" />
                          {doc.fileName}
                        </button>
                      )}
                    </div>

                    <div className={`w-12 h-12 rounded-full ${doc.memberColor} flex items-center justify-center text-white font-bold shrink-0`}>
                      {doc.memberInitials}
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </AppLayout>

      <AnimatePresence>
        {showModal && (
          <DocModal
            doc={editing}
            onSave={handleSave}
            onClose={() => { setShowModal(false); setEditing(undefined); }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
