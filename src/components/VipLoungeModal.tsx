import React, { useState } from 'react';
import {
  X,
  Crown,
  CheckCircle,
  ShieldCheck,
  Mail,
  KeyRound,
  Sparkles,
  Send,
  ArrowRight,
  Flame,
  Clock,
  RotateCcw,
  Zap
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PixQrCode } from './PixQrCode';
import { OwnerConfig, VipPassword, VipAccessRequest } from '../types';
import { generatePixPayload } from '../utils/pix';
import { useFlashSale } from '../hooks/useFlashSale';

interface VipLoungeModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerConfig: OwnerConfig;
  vipPasswords: VipPassword[];
  isUserVip: boolean;
  onUnlockSuccess: () => void;
  onSubmitRequest: (req: Omit<VipAccessRequest, 'id' | 'requestedAt' | 'status'>) => void;
}

export const VipLoungeModal: React.FC<VipLoungeModalProps> = ({
  isOpen,
  onClose,
  ownerConfig,
  vipPasswords,
  isUserVip,
  onUnlockSuccess,
  onSubmitRequest,
}) => {
  const [activeTab, setActiveTab] = useState<'pix' | 'password' | 'register'>('pix');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  // Dynamic 20-minute flash sale hook (R$ 70 to R$ 100)
  const flashSale = useFlashSale();

  // Registration form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  if (!isOpen) return null;

  // Generate PIX payload with the active 20-minute flash sale price
  const pixPayload = generatePixPayload({
    pixKey: ownerConfig.pixKey,
    merchantName: ownerConfig.pixName,
    merchantCity: ownerConfig.pixCity,
    amount: flashSale.currentPrice,
    txId: 'SALAVIP' + Math.floor(1000 + Math.random() * 9000),
    info: 'Acesso Sala VIP Portal News AP',
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passwordInput.trim().toUpperCase();

    // Check against active VIP passwords or master admin password
    const valid = vipPasswords.some((p) => p.active && p.code.toUpperCase() === clean);
    const isAdmin = clean === ownerConfig.adminPassword.toUpperCase();

    if (valid || isAdmin) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
      onUnlockSuccess();
      setPasswordError('');
      onClose();
    } else {
      setPasswordError('Senha VIP inválida ou expirada. Verifique com o suporte ou realize o pagamento PIX.');
    }
  };

  const [lastSubmittedWhatsappUrl, setLastSubmittedWhatsappUrl] = useState('');

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    onSubmitRequest({
      name: name.trim(),
      email: email.trim(),
      whatsapp: whatsapp.trim(),
      packageRequested: `Acesso Sala VIP (Promoção Relâmpago ${flashSale.formatCurrency(flashSale.currentPrice)})`,
      pixTxId: 'PIX-' + Date.now().toString().slice(-6),
    });

    const ownerCleanPhone = (ownerConfig.ownerWhatsapp || '5596981153517').replace(/\D/g, '');
    const message = `🔔 *NOVO PAGAMENTO PIX INFORMADO - SALA VIP PORTAL NEWS AP*

👤 *Nome:* ${name.trim()}
📱 *WhatsApp do Cliente:* ${whatsapp.trim() || 'Não informado'}
📧 *E-mail:* ${email.trim()}
📦 *Pacote:* Acesso Sala VIP + Catálogo 500 Filmes
💰 *Valor Pago:* ${flashSale.formatCurrency(flashSale.currentPrice)}
🔑 *Chave PIX Usada:* ${ownerConfig.pixKey} (CPF)
🕒 *Data:* ${new Date().toLocaleString('pt-BR')}

📎 *COMPROVANTE DE PAGAMENTO:*
Olá, segue anexo meu comprovante de pagamento do PIX. Aguardo o envio automático da minha senha VIP!`;

    const encodedMsg = encodeURIComponent(message);
    const targetUrl = `https://wa.me/${ownerCleanPhone}?text=${encodedMsg}`;
    setLastSubmittedWhatsappUrl(targetUrl);

    try {
      window.open(targetUrl, '_blank');
    } catch {
      // ignore
    }

    setRegisteredSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header Banner */}
        <div className="relative bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 p-6 text-black">
          <div className="absolute top-4 right-4">
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-black transition-colors"
              title="Fechar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-xl bg-black/20 backdrop-blur-sm">
              <Crown className="w-6 h-6 text-yellow-200" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-black/80">
                PORTAL NEWS AP • EXCLUSIVO
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-black">
                Sala VIP & Gerador Lotofácil
              </h2>
            </div>
          </div>

          <p className="text-sm font-medium text-black/90 max-w-xl">
            Tenha acesso completo aos mais de 500 filmes exclusivos, transmissões e ao poderoso sistema de desdobramentos inteligentes da Lotofácil com Inteligência Artificial.
          </p>
        </div>

        {/* ⚡ 20-MINUTE FLASH PROMO BANNER */}
        <div className="bg-gradient-to-r from-red-950 via-neutral-950 to-amber-950 p-4 border-b border-amber-500/30">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white font-black animate-pulse">
                <Flame className="w-5 h-5 text-yellow-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[9px] font-black uppercase tracking-wider">
                    ⚡ PROMOÇÃO RELÂMPAGO (20 MIN)
                  </span>
                  <span className="text-neutral-500 text-xs line-through">
                    De R$ 100,00
                  </span>
                  <span className="text-[10px] text-emerald-400 font-extrabold">
                    -{flashSale.discountPercent}% OFF
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-xs text-neutral-300">Por Apenas:</span>
                  <span className="text-xl sm:text-2xl font-black text-amber-400">
                    {flashSale.formatCurrency(flashSale.currentPrice)}
                  </span>
                </div>
              </div>
            </div>

            {/* Timer and Variation */}
            <div className="flex items-center gap-2">
              <div className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${
                flashSale.isExpiringSoon
                  ? 'bg-red-950/90 border-red-500 text-red-300 animate-pulse'
                  : 'bg-neutral-900 border-amber-500/30 text-amber-300'
              }`}>
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono font-black">{flashSale.formattedTime}</span>
              </div>
              <button
                onClick={flashSale.rollNewDiscount}
                className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs transition-colors"
                title="Variar oferta relâmpago (R$ 70 a R$ 100)"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-800 bg-neutral-950 px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('pix')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'pix'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Pagamento PIX ({flashSale.formatCurrency(flashSale.currentPrice)})
          </button>

          <button
            onClick={() => setActiveTab('password')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'password'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            Entrar com Senha VIP
          </button>

          <button
            onClick={() => setActiveTab('register')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'register'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Mail className="w-4 h-4" />
            Receber Senha por E-mail
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {isUserVip ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-white">Você já é um Membro VIP Ativo!</h3>
              <p className="text-neutral-300 text-sm max-w-md mx-auto">
                Todos os filmes do catálogo e o Gerador da Lotofácil com Inteligência Artificial estão 100% liberados para você.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl text-sm font-semibold"
              >
                Continuar Navegando
              </button>
            </div>
          ) : activeTab === 'pix' ? (
            <div className="space-y-6">
              {/* Features Pill */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-300 bg-neutral-950/60 p-3 rounded-xl border border-neutral-800">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Todos os Filmes da Sala VIP Liberados</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Gerador Lotofácil com IA e 18 Dezenas</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Chave PIX Oficial CPF: {ownerConfig.pixKey}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Valor Relâmpago: {flashSale.formatCurrency(flashSale.currentPrice)} (Base R$ 100)</span>
                </div>
              </div>

              {/* PIX QR Code & Copy Component */}
              <PixQrCode
                payload={pixPayload}
                pixKey={ownerConfig.pixKey}
                amount={flashSale.currentPrice}
              />

              {/* Quick Prompt to Register or enter password */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-neutral-950 rounded-xl border border-neutral-800 text-xs">
                <div className="text-neutral-300">
                  <span className="font-bold text-white block">Já realizou a transferência PIX?</span>
                  Informe seus dados para receber a senha no seu e-mail ou WhatsApp.
                </div>
                <button
                  onClick={() => setActiveTab('register')}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-amber-400 font-semibold rounded-lg shrink-0 flex items-center gap-1 transition-colors"
                >
                  Informar Pagamento <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : activeTab === 'password' ? (
            /* Enter Password Form */
            <div className="max-w-md mx-auto py-6 space-y-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
                <KeyRound className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">Insira sua Senha VIP</h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Digite a senha recebida após confirmação do seu pagamento PIX de {flashSale.formatCurrency(flashSale.currentPrice)}.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <input
                    type="password"
                    placeholder="Digite a senha VIP (ex: VIPPORTAL2025)"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    autoFocus
                    className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-white font-mono uppercase tracking-widest text-center text-lg focus:outline-none placeholder-neutral-600"
                  />
                  {passwordError && (
                    <p className="text-red-400 text-xs mt-2">{passwordError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-sm rounded-xl shadow-lg transition-all"
                >
                  Desbloquear Acesso Imediato
                </button>
              </form>
            </div>
          ) : (
            /* Registration / Request Form */
            <div className="max-w-md mx-auto py-4 space-y-4">
              <div className="text-center space-y-1">
                <h3 className="text-lg font-bold text-white">Solicitar Senha VIP</h3>
                <p className="text-xs text-neutral-400">
                  Após realizar o PIX de {flashSale.formatCurrency(flashSale.currentPrice)} para a chave CPF <strong>{ownerConfig.pixKey}</strong>, envie suas informações:
                </p>
              </div>

              {registeredSuccess ? (
                <div className="p-6 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                    <CheckCircle className="w-8 h-8" />
                  </div>

                  <div>
                    <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-black uppercase tracking-wider border border-emerald-500/30">
                      PIX ENVIADO AO WHATSAPP (96) 98115-3517
                    </span>
                    <h4 className="text-lg font-black text-white mt-2">Pagamento Registrado com Sucesso!</h4>
                    <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                      Seus dados foram enviados diretamente para o WhatsApp da administração: <strong className="text-emerald-400">(96) 98115-3517</strong>.
                    </p>
                  </div>

                  <div className="p-3 bg-neutral-900/90 rounded-xl border border-neutral-800 text-left space-y-1 text-xs">
                    <p className="text-emerald-300 font-bold flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
                      Envio Automático da Senha:
                    </p>
                    <p className="text-neutral-400 text-[11px] leading-relaxed">
                      Assim que o comprovante for conferido, nós iremos te chamar <strong className="text-white">automaticamente pelo seu WhatsApp {whatsapp ? `(${whatsapp})` : ''}</strong> com a senha de liberação imediata da Sala VIP!
                    </p>
                  </div>

                  {lastSubmittedWhatsappUrl && (
                    <a
                      href={lastSubmittedWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102"
                    >
                      <Send className="w-4 h-4" />
                      Abrir WhatsApp (96) 98115-3517 para Enviar Comprovante
                    </a>
                  )}

                  <button
                    onClick={() => setActiveTab('password')}
                    className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl transition-colors"
                  >
                    🔑 Já recebi a senha / Digitar Senha VIP
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Seu Nome Completo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: João da Silva"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2 text-white text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Seu E-mail (Onde você receberá a senha) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="seuemail@exemplo.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2 text-white text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      WhatsApp com DDD (Para envio automático)
                    </label>
                    <input
                      type="tel"
                      placeholder="(96) 99999-9999"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2 text-white text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-sm rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center justify-center gap-2 mt-4"
                  >
                    <Send className="w-4 h-4" />
                    Enviar Notificação de Pagamento
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
