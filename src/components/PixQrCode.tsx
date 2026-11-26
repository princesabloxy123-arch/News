import React, { useState } from 'react';
import { Copy, Check, QrCode } from 'lucide-react';

interface PixQrCodeProps {
  payload: string;
  pixKey: string;
  amount: number;
}

export const PixQrCode: React.FC<PixQrCodeProps> = ({ payload, pixKey, amount }) => {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const handleCopyKey = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2500);
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(payload);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2500);
  };

  // Safe QR code image generator using standard QuickChart API
  const qrImageUrl = `https://quickchart.io/qr?text=${encodeURIComponent(payload)}&size=260&margin=1`;

  return (
    <div className="flex flex-col items-center bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-center max-w-md mx-auto shadow-2xl">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-3">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        PAGAMENTO INSTANTÂNEO VIA PIX
      </div>

      <h4 className="text-xl font-bold text-white mb-1">
        Acesso Total Sala VIP + Lotofácil
      </h4>
      <p className="text-sm text-neutral-400 mb-4">
        Pague apenas <span className="text-emerald-400 font-extrabold text-lg">R$ {amount.toFixed(2)}</span> e tenha acesso imediato
      </p>

      {/* QR Code Container */}
      <div className="relative p-3 bg-white rounded-xl shadow-lg mb-4 group">
        <img
          src={qrImageUrl}
          alt="QR Code PIX Portal News AP"
          className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-lg"
          onError={(e) => {
            // Fallback if network blocked
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="mt-2 text-[11px] text-neutral-700 font-mono text-center">
          Abra o app do seu banco e aponte a câmera
        </div>
      </div>

      {/* Quick Action: Copy Pix Key (CPF) */}
      <div className="w-full bg-neutral-950/80 border border-neutral-800 rounded-xl p-3 mb-3 text-left">
        <div className="text-[11px] text-neutral-400 font-medium uppercase tracking-wider mb-1">
          Chave PIX (CPF do Proprietário):
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-amber-400 font-bold text-base sm:text-lg">
            {pixKey}
          </span>
          <button
            onClick={handleCopyKey}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 active:scale-95 text-white text-xs font-semibold rounded-lg transition-all border border-neutral-700 shrink-0"
          >
            {copiedKey ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-neutral-300" />
                <span>Copiar CPF</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Copy-Paste PIX BR Code */}
      <div className="w-full">
        <button
          onClick={handleCopyPayload}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-98 text-white font-bold rounded-xl shadow-lg shadow-emerald-950/50 transition-all text-sm"
        >
          {copiedPayload ? (
            <>
              <Check className="w-4 h-4 text-white" />
              <span>Código PIX Copiado com Sucesso!</span>
            </>
          ) : (
            <>
              <QrCode className="w-4 h-4" />
              <span>Copiar Código Pix Copia e Cola</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
