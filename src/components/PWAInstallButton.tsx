import React, { useState } from 'react';
import { Download, Smartphone, X, Sparkles, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  const handleInstallClick = () => {
    if (isInstallable) {
      install();
    }
    setShowModal(true);
  };

  return (
    <>
      {/* ALWAYS VISIBLE BUTTON: DESKTOP & MOBILE */}
      <button
        type="button"
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-black text-xs font-black shadow-lg shadow-emerald-950/40 transition-transform hover:scale-105 active:scale-95"
        title="Instalar Aplicativo no Celular / Computador"
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        <span className="hidden sm:inline">Instalar Aplicativo</span>
        <span className="sm:hidden">Instalar App</span>
        <span className="w-2 h-2 rounded-full bg-black animate-ping hidden sm:inline-block ml-0.5" />
      </button>

      {/* INSTALL GUIDE MODAL (SEM NENHUM DOWNLOAD DE ZIP) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl bg-neutral-900 border border-emerald-500/50 p-6 shadow-2xl text-left space-y-5 my-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    APLICATIVO ANDROID & COMPUTADOR
                  </span>
                  <h3 className="text-lg font-black text-white">
                    Instalar Portal News AP
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Instruction steps */}
            <div className="space-y-3 text-xs text-neutral-300">
              {isIOS ? (
                <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-amber-400" /> Como instalar no iPhone / iPad (Safari):
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-neutral-400">
                    <li>Toque no botão <strong>Compartilhar</strong> (quadrado com seta para cima).</li>
                    <li>Role as opções e selecione <strong>Adicionar à Tela de Início</strong>.</li>
                    <li>Toque em <strong>Adicionar</strong> no canto superior direito.</li>
                  </ol>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" /> Como instalar no celular Android:
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-neutral-400">
                    <li>Se apareceu a janela de confirmação na tela, toque em <strong>"Instalar"</strong>.</li>
                    <li>Caso não tenha aberto sozinho, toque nos <strong>3 pontinhos (⋮)</strong> no canto superior do navegador Google Chrome.</li>
                    <li>Toque na opção <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</li>
                  </ol>
                  <div className="pt-1 flex items-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    O ícone do app será criado direto na tela do seu aparelho!
                  </div>
                </div>
              )}

              {/* Instant 1-Click Install Button if supported by browser */}
              {isInstallable && (
                <button
                  type="button"
                  onClick={() => {
                    install();
                    setShowModal(false);
                  }}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 text-black font-extrabold text-sm rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102"
                >
                  <Download className="w-4 h-4" />
                  <span>Confirmar Instalação Agora</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
};
