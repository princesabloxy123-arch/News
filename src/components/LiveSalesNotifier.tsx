import React from 'react';
import { ShoppingBag, CheckCircle2, X } from 'lucide-react';
import { RecentPurchaseNotice } from '../types';

interface LiveSalesNotifierProps {
  onlineCount: number;
  recentPurchase: RecentPurchaseNotice | null;
  onOpenPackages: () => void;
  onDismiss?: () => void;
}

export const LiveSalesNotifier: React.FC<LiveSalesNotifierProps> = ({
  recentPurchase,
  onOpenPackages,
  onDismiss,
}) => {
  return (
    <>
      {/* Floating Recent Purchase Popup (Toast de Notificação ao Vivo de Compra Espaçada) */}
      {recentPurchase && (
        <div className="fixed bottom-5 left-4 sm:left-6 z-50 max-w-sm w-full bg-neutral-900/95 backdrop-blur-xl border border-emerald-500/50 rounded-2xl p-3.5 shadow-2xl transition-all animate-in slide-in-from-bottom-5 duration-300 group">
          <div className="flex items-start gap-3">
            <div
              onClick={onOpenPackages}
              className="relative shrink-0 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center font-black shadow-md hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            </div>

            <div
              onClick={onOpenPackages}
              className="space-y-0.5 flex-1 min-w-0 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  ACESSO LIBERADO VIA PIX
                </span>
                <span className="text-[10px] text-neutral-400 shrink-0">
                  {recentPurchase.timeAgoText}
                </span>
              </div>

              <p className="text-xs font-bold text-white truncate">
                {recentPurchase.clientName} ({recentPurchase.city}-{recentPurchase.state})
              </p>

              <p className="text-[11px] text-neutral-300 truncate">
                Comprou: <strong className="text-amber-400">{recentPurchase.packageName}</strong>
              </p>
            </div>

            {onDismiss && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss();
                }}
                className="text-neutral-500 hover:text-white p-1 rounded-lg transition-colors shrink-0"
                title="Fechar notificação"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};
