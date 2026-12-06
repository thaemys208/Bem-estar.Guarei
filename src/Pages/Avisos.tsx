import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pill, Calendar, FlaskConical, Weight, Baby,
  Syringe, TestTube, Bell, CheckCheck, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/components/AppLayout';
import { avisos } from 'virtual:content';

// ─── Types ────────────────────────────────────────────────────────────────────

type NotifType = 'medicamento' | 'consulta' | 'exame' | 'peso' | 'vacina' | 'laboratorio' | string;
type Filter = 'all' | 'unread';

interface Notif {
  id: string;
  type: NotifType;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function iconFor(type: NotifType) {
  if (type === 'medicamento') return { Icon: Pill,        bg: 'bg-amber-100',  color: 'text-amber-600' };
  if (type === 'consulta')    return { Icon: Calendar,    bg: 'bg-indigo-100', color: 'text-indigo-600' };
  if (type === 'exame')       return { Icon: FlaskConical,bg: 'bg-teal-100',   color: 'text-teal-600' };
  if (type === 'peso')        return { Icon: Weight,      bg: 'bg-orange-100', color: 'text-orange-600' };
  if (type === 'vacina')      return { Icon: Syringe,     bg: 'bg-green-100',  color: 'text-green-600' };
  if (type === 'laboratorio') return { Icon: TestTube,    bg: 'bg-violet-100', color: 'text-violet-600' };
  if (type === 'gestacao')    return { Icon: Baby,        bg: 'bg-rose-100',   color: 'text-rose-600' };
  return { Icon: Bell, bg: 'bg-muted', color: 'text-muted-foreground' };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AvisosPage() {
  const [items, setItems] = useState<Notif[]>(
    avisos.notifications.map(n => ({ ...n }))
  );
  const [filter, setFilter] = useState<Filter>('all');

  const unreadCount = items.filter(n => !n.read).length;

  function markRead(id: string) {
    setItems(p => p.map(n => n.id === id ? { ...n, read: true } : n));
  }

  function dismiss(id: string) {
    setItems(p => p.filter(n => n.id !== id));
  }

  function markAllRead() {
    setItems(p => p.map(n => ({ ...n, read: true })));
  }

  const visible = filter === 'unread' ? items.filter(n => !n.read) : items;

  return (
    <AppLayout>
      <Helmet>
        <title>{avisos.pageTitle} — Bem-estar Guareí</title>
        <meta name="description" content={avisos.pageDescription} />
      </Helmet>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              {avisos.pageTitle}
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  {unreadCount}
                </span>
              )}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">{avisos.pageDescription}</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" onClick={markAllRead}
              className="h-10 px-3 text-sm font-semibold text-primary gap-1.5 rounded-xl">
              <CheckCheck size={16} />
              {avisos.markAllRead}
            </Button>
          )}
        </div>

        {/* Filter chips */}
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            className={`h-10 px-4 rounded-xl text-sm font-semibold border-2 transition-all ${filter === 'all' ? 'bg-primary text-primary-foreground border-primary' : 'bg-white text-foreground border-border'}`}
          >
            {avisos.filterAll}
          </button>
          <button
            onClick={() => setFilter('unread')}
            aria-pressed={filter === 'unread'}
            className={`h-10 px-4 rounded-xl text-sm font-semibold border-2 transition-all ${filter === 'unread' ? 'bg-primary text-primary-foreground border-primary' : 'bg-white text-foreground border-border'}`}
          >
            {avisos.filterUnread}
            {unreadCount > 0 && (
              <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {/* List */}
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <Bell size={36} className="text-muted-foreground" />
            </div>
            <p className="text-lg font-bold text-foreground">{avisos.emptyTitle}</p>
            <p className="text-sm text-muted-foreground">{avisos.emptySubtitle}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {visible.map(notif => {
                const { Icon, bg, color } = iconFor(notif.type);
                return (
                  <motion.div
                    key={notif.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.22 }}
                    onClick={() => markRead(notif.id)}
                    className={`relative flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${notif.read ? 'bg-white border-border' : 'bg-primary/5 border-primary/25'}`}
                  >
                    {/* Unread dot */}
                    {!notif.read && (
                      <span className="absolute top-4 right-12 w-2.5 h-2.5 rounded-full bg-primary" aria-label="Não lida" />
                    )}

                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center shrink-0`}>
                      <Icon size={22} className={color} aria-hidden="true" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-base font-bold ${notif.read ? 'text-foreground' : 'text-foreground'}`}>
                        {notif.title}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5 leading-snug">{notif.body}</p>
                      <p className="text-xs text-muted-foreground/70 mt-1.5 font-medium">{notif.time}</p>
                    </div>

                    {/* Dismiss */}
                    <button
                      onClick={e => { e.stopPropagation(); dismiss(notif.id); }}
                      aria-label="Dispensar notificação"
                      className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
