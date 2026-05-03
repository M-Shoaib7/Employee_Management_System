'use client';
import React, { createContext, useContext, useState, useCallback } from 'react';
import { Toast, NotificationType } from '@/lib/types';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastContextType {
  toasts: Toast[];
  addToast: (type: NotificationType, title: string, message?: string, duration?: number) => void;
  removeToast: (id: string) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: NotificationType, title: string, message?: string, duration = 4000) => {
    const id = Math.random().toString(36).slice(2);
    const toast: Toast = { id, type, title, message, duration };
    setToasts(prev => [...prev, toast]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const success = useCallback((title: string, message?: string) => addToast('success', title, message), [addToast]);
  const error = useCallback((title: string, message?: string) => addToast('error', title, message), [addToast]);
  const warning = useCallback((title: string, message?: string) => addToast('warning', title, message), [addToast]);
  const info = useCallback((title: string, message?: string) => addToast('info', title, message), [addToast]);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}

const toastConfig = {
  success: { icon: CheckCircle, bg: 'bg-emerald-500/15 border-emerald-500/30', iconColor: 'text-emerald-500', titleColor: 'text-emerald-400' },
  error: { icon: XCircle, bg: 'bg-rose-500/15 border-rose-500/30', iconColor: 'text-rose-500', titleColor: 'text-rose-400' },
  warning: { icon: AlertTriangle, bg: 'bg-amber-500/15 border-amber-500/30', iconColor: 'text-amber-500', titleColor: 'text-amber-400' },
  info: { icon: Info, bg: 'bg-indigo-500/15 border-indigo-500/30', iconColor: 'text-indigo-500', titleColor: 'text-indigo-400' },
};

function ToastContainer({ toasts, removeToast }: { toasts: Toast[]; removeToast: (id: string) => void }) {
  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none" style={{ maxWidth: '360px', width: '100%' }}>
      {toasts.map(toast => {
        const config = toastConfig[toast.type];
        const Icon = config.icon;
        return (
          <div
            key={toast.id}
            className={cn(
              'toast-enter pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-xl shadow-2xl',
              'dark:bg-slate-900/90 bg-white/90',
              config.bg,
            )}
          >
            <Icon className={cn('h-5 w-5 mt-0.5 flex-shrink-0', config.iconColor)} />
            <div className="flex-1 min-w-0">
              <p className={cn('font-semibold text-sm', config.titleColor)}>{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{toast.message}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-slate-200 transition-colors flex-shrink-0 mt-0.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
