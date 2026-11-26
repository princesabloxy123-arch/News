import React, { useState, useEffect } from 'react';
import {
  X,
  Crown,
  CheckCircle,
  Sparkles,
  Bot,
  Rocket,
  KeyRound,
  ShieldCheck,
  Send,
  Check,
  Flame,
  Zap,
  RotateCcw,
  Clock,
  Copy,
  Lock,
  User,
  Phone,
  Mail,
  QrCode,
  ExternalLink,
  Film
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SalesPackage, OwnerConfig, VipPassword, VipAccessRequest, MoviePackage10 } from '../types';
import { salesPackagesList } from '../data/salesPackages';
import { initialMoviePackages10 } from '../data/moviePackages10';
import { generatePixPayload } from '../utils/pix';
import { useFlashSale } from '../hooks/useFlashSale';

export interface UnifiedCheckoutPackage {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  price: number;
  originalPrice?: number;
  badge: string;
  packagePassword: string;
  features: string[];
  is10MoviesPackage?: boolean;
}

function resolveCheckoutPackage(packageId?: string | null): UnifiedCheckoutPackage {
  if (packageId) {
    // 1. Search in 100 movie packages (pkg_10m_1 to pkg_10m_100)
    const m10 = initialMoviePackages10.find((p) => p.id === packageId);
    if (m10) {
      return {
        id: m10.id,
        title: m10.title,
        subtitle: `10 Filmes Completos de Longa-Metragem + ${m10.robotComboName}`,
        description: m10.description,
        price: m10.price,
        originalPrice: m10.originalPrice,
        badge: m10.badge,
        packagePassword: m10.packagePassword,
        features: [
          '10 Filmes Completos de Longa-Metragem Dublados no YouTube',
          'Acesso sem cortes com legendas e tradutor em português',
          `Inteligência Artificial do ${m10.robotComboName}`,
          'Senha individual enviada no seu WhatsApp pelo proprietário',
          'Liberação imediata após envio do comprovante',
        ],
        is10MoviesPackage: true,
      };
    }

    // 2. Search in commercial salesPackagesList
    const sp = salesPackagesList.find((p) => p.id === packageId);
    if (sp) {
      return {
        id: sp.id,
        title: sp.title,
        subtitle: sp.subtitle,
        description: sp.description,
        price: sp.price,
        originalPrice: sp.originalPrice || 120.0,
        badge: sp.badge,
        packagePassword: sp.packagePassword,
        features: sp.features,
        is10MoviesPackage: false,
      };
    }
  }

  // Fallback to first 10-movie package (Pacote #1)
  const defaultPkg = initialMoviePackages10[0];
  return {
    id: defaultPkg.id,
    title: defaultPkg.title,
    subtitle: `10 Filmes Completos de Longa-Metragem + ${defaultPkg.robotComboName}`,
    description: defaultPkg.description,
    price: defaultPkg.price,
    originalPrice: defaultPkg.originalPrice,
    badge: defaultPkg.badge,
    packagePassword: defaultPkg.packagePassword,
    features: [
      '10 Filmes Completos de Longa-Metragem Dublados no YouTube',
      'Acesso sem cortes com legendas e tradutor em português',
      `Inteligência Artificial do ${defaultPkg.robotComboName}`,
      'Senha individual enviada no seu WhatsApp pelo proprietário',
      'Liberação imediata após envio do comprovante',
    ],
    is10MoviesPackage: true,
  };
}

interface SalesPackagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerConfig: OwnerConfig;
  vipPasswords: VipPassword[];
  unlockedPackages: string[];
  onUnlockPackage: (pkgId: string) => void;
  onSubmitRequest: (req: Omit<VipAccessRequest, 'id' | 'requestedAt' | 'status'>) => void;
  selectedPackageId?: string | null;
}

export const SalesPackagesModal: React.FC<SalesPackagesModalProps> = ({
  isOpen,
  onClose,
  ownerConfig,
  vipPasswords,
  unlockedPackages,
  onUnlockPackage,
  onSubmitRequest,
  selectedPackageId,
}) => {
  const [activePkg, setActivePkg] = useState<UnifiedCheckoutPackage>(() =>
    resolveCheckoutPackage(selectedPackageId)
  );

  // Directly open to the PIX & WhatsApp checkout view
  const [modalView, setModalView] = useState<'pix' | 'password' | 'packages'>('pix');

  // Customer registration form state
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [requestSubmitted, setRequestSubmitted] = useState(false);
  const [lastSubmittedWhatsappUrl, setLastSubmittedWhatsappUrl] = useState('');

  // Password unlock state
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Copy feedback
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  // Flash Sale Engine Hook
  const flashSale = useFlashSale();

  // Reset or update package whenever modal opens or packageId changes
  useEffect(() => {
    if (isOpen) {
      const resolved = resolveCheckoutPackage(selectedPackageId);
      setActivePkg(resolved);
      setModalView('pix');
      setRequestSubmitted(false);
      setFormError('');
      setPasswordError('');
      setPasswordSuccess(false);
    }
  }, [isOpen, selectedPackageId]);

  if (!isOpen) return null;

  const currentPrice = activePkg.price;
  const originalPrice = activePkg.originalPrice || currentPrice * 1.8;
  const isUnlocked = unlockedPackages.includes(activePkg.id);

  // Generate valid PIX QR Code & payload
  const pixPayload = generatePixPayload({
    pixKey: ownerConfig.pixKey,
    merchantName: ownerConfig.pixName || 'PORTAL NEWS AP',
    merchantCity: ownerConfig.pixCity || 'MACAPA',
    amount: currentPrice,
    txId: 'PKG' + Math.floor(1000 + Math.random() * 9000),
    info: `Pacote: ${activePkg.title.slice(0, 25)}`,
  });

  const qrImageUrl = `https://quickchart.io/qr?text=${encodeURIComponent(pixPayload)}&size=260&margin=1`;

  const handleCopyKey = () => {
    navigator.clipboard.writeText(ownerConfig.pixKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2500);
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(pixPayload);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2500);
  };

  // Submit Registration & Dispatch directly to Owner's WhatsApp
  const handleFinalizeAndSendWhatsapp = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Por favor, informe seu nome completo.');
      return;
    }
    if (!whatsapp.trim()) {
      setFormError('Por favor, informe seu número de WhatsApp com DDD para o envio da senha.');
      return;
    }
    if (!email.trim()) {
      setFormError('Por favor, informe seu e-mail para confirmação.');
      return;
    }

    // 1. Register request in database/state for Admin Panel
    onSubmitRequest({
      name: name.trim(),
      email: email.trim(),
      whatsapp: whatsapp.trim(),
      packageRequested: `${activePkg.title} (Valor R$ ${currentPrice.toFixed(2).replace('.', ',')})`,
      pixTxId: `PIX-${activePkg.id.toUpperCase()}-${Date.now().toString().slice(-5)}`,
    });

    // 2. Build WhatsApp message for the Owner (96 98115-3517)
    const rawOwnerPhone = (ownerConfig.ownerWhatsapp || '5596981153517').replace(/\D/g, '');
    const ownerPhone = rawOwnerPhone.startsWith('55') ? rawOwnerPhone : `55${rawOwnerPhone}`;

    const message = `🔔 *NOVO PEDIDO DE PACOTE VIA PIX - PORTAL NEWS AP*

👤 *Nome do Cliente:* ${name.trim()}
📱 *WhatsApp do Cliente:* ${whatsapp.trim()}
📧 *E-mail do Cliente:* ${email.trim()}
📦 *Pacote Escolhido:* ${activePkg.title}
💰 *Valor Pago no PIX:* R$ ${currentPrice.toFixed(2).replace('.', ',')}
🔑 *Chave PIX do Dono:* ${ownerConfig.pixKey} (CPF)
🕒 *Data/Hora:* ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}

Olá! Acabei de realizar o pagamento PIX no valor de R$ ${currentPrice.toFixed(2).replace('.', ',')} para liberar o pacote acima.
Meus dados de cadastro estão aqui. Segue em anexo meu comprovante para que você me envie a senha individual de acesso aqui no meu WhatsApp!`;

    const targetUrl = `https://wa.me/${ownerPhone}?text=${encodeURIComponent(message)}`;
    setLastSubmittedWhatsappUrl(targetUrl);

    // Attempt to open WhatsApp window directly
    try {
      window.open(targetUrl, '_blank');
    } catch {
      // Ignored if browser popup blocked
    }

    setRequestSubmitted(true);
  };

  // Password Unlock verification
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passwordInput.trim().toUpperCase();

    const matchesPkg = activePkg.packagePassword.toUpperCase() === clean;
    const matchesGeneral = vipPasswords.some((p) => p.active && p.code.toUpperCase() === clean);
    const isMasterAdmin = clean === (ownerConfig.adminPassword || 'hismiler0228').toUpperCase();

    if (matchesPkg || matchesGeneral || isMasterAdmin) {
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      setPasswordSuccess(true);
      setPasswordError('');
      onUnlockPackage(activePkg.id);

      setTimeout(() => {
        setPasswordSuccess(false);
        setPasswordInput('');
        onClose();
      }, 1600);
    } else {
      setPasswordError(
        'Senha incorreta para este pacote! Caso já tenha pago o PIX, envie seus dados para o WhatsApp (96) 98115-3517.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-neutral-900 border-2 border-amber-500/50 rounded-3xl shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header Banner */}
        <div className="relative bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 p-5 sm:p-6 text-black">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-black transition-colors"
            title="Fechar Janela"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="max-w-xl space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/25 text-black text-[11px] font-black uppercase tracking-wider shadow-sm">
              <Crown className="w-3.5 h-3.5" />
              <span>FINALIZAÇÃO DE COMPRA VIA PIX • PORTAL NEWS AP</span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-black leading-tight">
              {activePkg.title}
            </h2>

            <p className="text-xs text-black/90 font-medium">
              Chave PIX Oficial: <strong>CPF {ownerConfig.pixKey}</strong> • Envio da senha no seu WhatsApp
            </p>
          </div>
        </div>

        {/* Dynamic Price & Discount Sub-bar */}
        <div className="bg-neutral-950 border-b border-neutral-800 p-3 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
              {activePkg.badge}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-neutral-500 line-through text-xs">
                De R$ {originalPrice.toFixed(2).replace('.', ',')}
              </span>
              <span className="text-xl font-black text-amber-400 font-mono">
                R$ {currentPrice.toFixed(2).replace('.', ',')}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase">
                50% OFF
              </span>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-1.5 bg-neutral-900 p-1 rounded-xl border border-neutral-800">
            <button
              onClick={() => {
                setModalView('pix');
                setRequestSubmitted(false);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                modalView === 'pix'
                  ? 'bg-emerald-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              💳 Pagar via PIX
            </button>

            <button
              onClick={() => {
                setModalView('password');
                setRequestSubmitted(false);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                modalView === 'password'
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              🔑 Digitar Senha
            </button>

            <button
              onClick={() => {
                setModalView('packages');
                setRequestSubmitted(false);
              }}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition-all ${
                modalView === 'packages'
                  ? 'bg-neutral-800 text-white shadow-md'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              📦 Outros Pacotes
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: PIX CHECKOUT & DIRECT WHATSAPP FINALIZATION (O QUE O USUÁRIO PEDIU) */}
        {/* ========================================================================= */}
        {modalView === 'pix' && (
          <div className="p-5 sm:p-7 space-y-6 max-h-[75vh] overflow-y-auto">
            {!requestSubmitted ? (
              <div className="space-y-6">
                
                {/* INSTRUCTIONS BANNER */}
                <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-2xl p-4 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-4 h-4" />
                  </span>
                  <div className="space-y-1">
                    <h4 className="text-sm font-black text-white">
                      Como Funciona o Desbloqueio do Pacote:
                    </h4>
                    <p className="text-xs text-neutral-300 leading-relaxed">
                      1. Pague o PIX de <strong>R$ {currentPrice.toFixed(2).replace('.', ',')}</strong> na chave CPF abaixo.<br />
                      2. Preencha seu nome, WhatsApp e e-mail no formulário.<br />
                      3. Clique no botão verde: os dados e o comprovante irão direto para o <strong>WhatsApp do proprietário (96) 98115-3517</strong>.<br />
                      4. O proprietário enviará a sua <strong>senha individual de acesso</strong> diretamente no seu WhatsApp para você assistir aos 10 filmes e usar os robôs!
                    </p>
                  </div>
                </div>

                {/* PIX QR CODE & CPF KEY CARD */}
                <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5 space-y-4">
                  <div className="text-center space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                      ETAPA 1: PAGAMENTO VIA PIX
                    </span>
                    <h3 className="text-lg font-black text-white">
                      Valor a Pagar: <span className="text-amber-400">R$ {currentPrice.toFixed(2).replace('.', ',')}</span>
                    </h3>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-2">
                    {/* QR Code Container */}
                    <div className="p-3 bg-white rounded-2xl shadow-xl shrink-0 text-center">
                      <img
                        src={qrImageUrl}
                        alt="QR Code PIX"
                        className="w-40 h-40 sm:w-44 sm:h-44 object-contain rounded-lg mx-auto"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <span className="text-[10px] text-neutral-700 font-mono block mt-1">
                        Aponte a câmera do seu banco
                      </span>
                    </div>

                    {/* PIX Copy Keys */}
                    <div className="space-y-3 w-full max-w-sm">
                      {/* Copy Key (CPF) */}
                      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 space-y-1 text-left">
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                          Chave PIX Oficial (CPF do Proprietário):
                        </span>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-base font-black text-amber-400">
                            {ownerConfig.pixKey}
                          </span>
                          <button
                            type="button"
                            onClick={handleCopyKey}
                            className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold rounded-lg border border-neutral-700 flex items-center gap-1.5 transition-all shrink-0"
                          >
                            {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-neutral-300" />}
                            <span>{copiedKey ? 'Copiado!' : 'Copiar CPF'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Copy PIX Payload */}
                      <button
                        type="button"
                        onClick={handleCopyPayload}
                        className="w-full py-2.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 text-xs font-bold rounded-xl border border-neutral-700 flex items-center justify-center gap-2 transition-all"
                      >
                        {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <QrCode className="w-3.5 h-3.5 text-amber-400" />}
                        <span>{copiedPayload ? 'Código Copiado com Sucesso!' : 'Copiar Código PIX Copia e Cola'}</span>
                      </button>

                      <div className="text-[11px] text-neutral-400 text-center font-mono">
                        Beneficiário: <strong>{ownerConfig.pixName || 'PORTAL NEWS AP'}</strong> • Macapá-AP
                      </div>
                    </div>
                  </div>
                </div>

                {/* CUSTOMER REGISTRATION FORM */}
                <form onSubmit={handleFinalizeAndSendWhatsapp} className="bg-neutral-950 border-2 border-emerald-500/60 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="space-y-1 border-b border-neutral-800 pb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                      ETAPA 2: CADASTRO DO CLIENTE
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      Informe seus dados para o Dono enviar sua Senha no WhatsApp:
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Ao clicar em finalizar, esses dados serão enviados diretamente para o WhatsApp do proprietário <strong>(96) 98115-3517</strong>.
                    </p>
                  </div>

                  {formError && (
                    <div className="p-3 bg-red-950/60 border border-red-500 text-red-300 text-xs font-bold rounded-xl">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Nome Completo */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-neutral-300 mb-1">
                        Seu Nome Completo *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Digite seu nome..."
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pl-9 pr-3 py-2.5 text-white text-xs sm:text-sm focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* WhatsApp */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-300 mb-1">
                        Seu WhatsApp com DDD *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3 top-3 text-emerald-400" />
                        <input
                          type="tel"
                          required
                          value={whatsapp}
                          onChange={(e) => setWhatsapp(e.target.value)}
                          placeholder="Ex: (96) 98115-3517"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pl-9 pr-3 py-2.5 text-white text-xs sm:text-sm focus:border-emerald-500 focus:outline-none font-mono"
                        />
                      </div>
                      <span className="text-[10px] text-neutral-400 block mt-0.5">
                        É neste número que o dono enviará sua senha de acesso!
                      </span>
                    </div>

                    {/* E-mail */}
                    <div>
                      <label className="block text-xs font-bold text-neutral-300 mb-1">
                        Seu E-mail *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="seuemail@exemplo.com"
                          className="w-full bg-neutral-900 border border-neutral-700 rounded-xl pl-9 pr-3 py-2.5 text-white text-xs sm:text-sm focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* BIG SUBMIT BUTTON */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-400 text-neutral-950 font-black text-sm sm:text-base rounded-2xl shadow-xl shadow-emerald-950/80 flex items-center justify-center gap-2 transition-transform hover:scale-102 active:scale-98"
                    >
                      <Send className="w-5 h-5 fill-current" />
                      <span>FINALIZAR COMPRA E ENVIAR PARA O WHATSAPP (96) 98115-3517</span>
                    </button>
                    <span className="text-[11px] text-neutral-400 text-center block mt-2">
                      🔒 Pagamento 100% seguro. O proprietário é notificado imediatamente no celular dele.
                    </span>
                  </div>
                </form>

              </div>
            ) : (
              /* ================================================================= */
              /* SUCCESS STATE APÓS FINALIZAR CADASTRO E ENVIAR PARA O WHATSAPP */
              /* ================================================================= */
              <div className="bg-neutral-950 border-2 border-emerald-500 rounded-3xl p-6 sm:p-8 text-center space-y-5 animate-in fade-in">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                  <CheckCircle className="w-10 h-10" />
                </div>

                <div className="space-y-1.5">
                  <span className="px-3 py-1 rounded-full bg-emerald-500 text-black text-xs font-black uppercase tracking-wider">
                    PEDIDO REGISTRADO COM SUCESSO!
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Dados Enviados para o WhatsApp do Dono!
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-300 max-w-lg mx-auto leading-relaxed">
                    Olá <strong>{name}</strong>! Seus dados de cadastro foram registrados no sistema. O proprietário já recebeu a notificação no WhatsApp <strong>(96) 98115-3517</strong>.
                  </p>
                </div>

                <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-2xl text-left space-y-2 text-xs">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Pacote Selecionado:</span>
                    <strong className="text-white">{activePkg.title}</strong>
                  </div>
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Valor do PIX:</span>
                    <strong className="text-emerald-400">R$ {currentPrice.toFixed(2).replace('.', ',')}</strong>
                  </div>
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Seu WhatsApp Cadastrado:</span>
                    <strong className="text-white">{whatsapp}</strong>
                  </div>
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Destino do Dono:</span>
                    <strong className="text-amber-400">(96) 98115-3517</strong>
                  </div>
                </div>

                {/* Direct button to open WhatsApp if not triggered */}
                <div className="space-y-3 pt-2">
                  {lastSubmittedWhatsappUrl && (
                    <a
                      href={lastSubmittedWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-6 bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 text-neutral-950 font-black text-sm rounded-xl shadow-xl flex items-center justify-center gap-2 transition-transform hover:scale-102"
                    >
                      <Send className="w-4 h-4" />
                      <span>Abrir Conversa no WhatsApp (96) 98115-3517</span>
                    </a>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModalView('password');
                        setRequestSubmitted(false);
                      }}
                      className="flex-1 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl transition-all"
                    >
                      🔑 Já Recebi a Senha / Digitar Senha do Pacote
                    </button>

                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold rounded-xl transition-all"
                    >
                      Fechar Janela
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: UNLOCK WITH PASSWORD */}
        {/* ========================================================================= */}
        {modalView === 'password' && (
          <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
            <div className="max-w-md mx-auto text-center space-y-5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/40">
                <KeyRound className="w-7 h-7" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">
                  Digitar Senha de Ativação do Pacote
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Insira o código enviado pelo proprietário no seu WhatsApp para liberar: <strong>{activePkg.title}</strong>
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider">
                    Senha do Pacote
                  </label>
                  <input
                    type="password"
                    placeholder="Digite a senha recebida..."
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    autoFocus
                    className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl px-4 py-3 text-white font-mono uppercase tracking-wider text-center text-lg focus:outline-none placeholder-neutral-600"
                  />
                </div>

                {passwordError && (
                  <p className="p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-red-300 text-xs text-center font-medium">
                    {passwordError}
                  </p>
                )}

                {passwordSuccess && (
                  <p className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs text-center font-bold flex items-center justify-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Pacote ativado com sucesso! Carregando...
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-sm rounded-xl shadow-lg transition-all"
                >
                  Confirmar e Liberar Pacote Agora
                </button>
              </form>

              <div className="pt-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setModalView('pix')}
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  ← Ainda não paguei no PIX / Voltar para Pagamento
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 3: BROWSE OTHER PACKAGES */}
        {/* ========================================================================= */}
        {modalView === 'packages' && (
          <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">
                Escolha Outro Pacote de Filmes + Robôs IA:
              </h3>
              <p className="text-xs text-neutral-400">
                Clique no pacote desejado para abrir a área de pagamento via PIX:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {salesPackagesList.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-neutral-950 border border-neutral-800 hover:border-amber-500/50 rounded-2xl p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                        {pkg.badge}
                      </span>
                      <span className="text-base font-black text-amber-400">
                        R$ {pkg.price.toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{pkg.title}</h4>
                    <p className="text-xs text-neutral-400 line-clamp-2">{pkg.description}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActivePkg(resolveCheckoutPackage(pkg.id));
                      setModalView('pix');
                    }}
                    className="w-full py-2 bg-gradient-to-r from-amber-500 to-yellow-400 text-black font-extrabold text-xs rounded-xl"
                  >
                    Comprar Este Pacote no PIX
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
