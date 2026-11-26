import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Package,
  ShieldCheck,
  Clock,
  Sparkles,
  HelpCircle,
  AlertTriangle,
  Play,
  ArrowRight,
  MessageCircle,
  Globe,
  Settings,
  Layers,
  ChevronDown,
  ChevronUp,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { generatePlayStoreGuideText } from '../utils/playStoreGuideContent';
import { generateAndroidExportZip } from '../utils/androidExport';

interface PlayStorePublishGuideViewProps {
  portalUrl?: string;
  adminName?: string;
  adminPhone?: string;
  appName?: string;
  packageName?: string;
  onOpenAdmin?: () => void;
}

export const PlayStorePublishGuideView: React.FC<PlayStorePublishGuideViewProps> = ({
  portalUrl = 'https://portalnews-ap.com.br',
  adminName = 'Raimundo Netto',
  adminPhone = '(96) 98115-3884',
  appName = 'Portal News AP Cine VIP',
  packageName = 'br.com.portalnewsap.app',
  onOpenAdmin,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState(false);
  const [isDownloadingTxt, setIsDownloadingTxt] = useState(false);
  const [expandedPhase, setExpandedPhase] = useState<number | null>(1);

  // Proteção por Senha do Guia Play Store (Senha solicitada: his123)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('pn_playstore_guide_unlocked') === 'true';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [unlockError, setUnlockError] = useState('');
  const [lockStatusToast, setLockStatusToast] = useState<string | null>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = passwordInput.trim().toLowerCase();
    // Validação da senha oficial: his123 (e contingência hismi123 / hismiler0228)
    if (clean === 'his123' || clean === 'hismi123' || clean === 'hismiler0228') {
      setIsUnlocked(true);
      setUnlockError('');
      setPasswordInput('');
      try {
        sessionStorage.setItem('pn_playstore_guide_unlocked', 'true');
      } catch {}
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    } else {
      setUnlockError('Senha incorreta! Digite a senha cadastrada para o Guia da Play Store.');
    }
  };

  const handleLockAgain = () => {
    setIsUnlocked(false);
    setPasswordInput('');
    setUnlockError('');
    try {
      sessionStorage.removeItem('pn_playstore_guide_unlocked');
    } catch {}
    setLockStatusToast('Guia bloqueado novamente! Agora só pode ser visto digitando a senha.');
    setTimeout(() => setLockStatusToast(null), 4500);
  };

  const cleanPhone = adminPhone.replace(/\D/g, '') || '96981153884';

  const guideData = {
    appName,
    packageName,
    portalUrl,
    adminName,
    adminPhone,
  };

  const handleCopyText = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2500);
  };

  // 1. Download do Manual Completo (.TXT)
  const handleDownloadGuideTxt = () => {
    setIsDownloadingTxt(true);
    try {
      const fullContent = generatePlayStoreGuideText(guideData);
      const blob = new Blob([fullContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MANUAL_PASSO_A_PASSO_PUBLICAR_APP_GOOGLE_PLAY_STORE.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
      });
    } catch (err) {
      console.error('Erro ao gerar download do manual:', err);
    } finally {
      setIsDownloadingTxt(false);
    }
  };

  // 2. Download do Pacote Completo Android (.ZIP com AndroidManifest, build.gradle, etc)
  const handleDownloadAndroidZip = async () => {
    setIsDownloadingZip(true);
    try {
      const zipBlob = await generateAndroidExportZip({
        appName,
        packageName,
        versionName: '1.0.0',
        versionCode: 1,
        portalUrl,
        ownerName: adminName,
        ownerWhatsapp: adminPhone,
      });

      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pacote-android-playstore-${packageName}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      confetti({
        particleCount: 100,
        spread: 100,
        origin: { y: 0.6 },
      });
    } catch (err) {
      console.error('Erro ao gerar pacote Android zip:', err);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  const togglePhase = (phaseNumber: number) => {
    setExpandedPhase(expandedPhase === phaseNumber ? null : phaseNumber);
  };

  const shortDescriptionText = `Filmes VIP em HD, Robô Trader IA, Robôs Inteligentes e Notícias de Macapá e AP.`;

  const fullDescriptionText = `Bem-vindo ao aplicativo oficial do Portal News AP Cine VIP!

O Portal News AP reúne em um único lugar o melhor do entretenimento digital, inteligência artificial, notícias e ferramentas exclusivas para você aproveitar no seu celular Android.

PRINCIPAIS RECURSOS DO APLICATIVO:

🎬 CATÁLOGO DE FILMES VIP EM ALTA DEFINIÇÃO:
- Mais de 500 títulos entre filmes de ação, aventura, drama, comédia, animação e clássicos do cinema.
- Player integrado com streaming de alta velocidade, sem travamentos.
- Pacotes especiais com lançamentos e produções exclusivas.

🤖 ROBÔS INTELIGENTES COM TECNOLOGIA AVANÇADA:
- Robô Trader IA: Análise gráfica de candlesticks em tempo real, confluência com Médias Móveis, Retração de Fibonacci e Ferramenta R1 Breakouts para acompanhar o mercado financeiro.
- Robô Loteria Caixa IA: Gerador de probabilidades matemáticas para a Lotofácil e Lotomania, baseando-se em números mais sorteados e estatísticas de frequência.
- Robô de Tráfego e Crescimento: Ferramentas de automação e engajamento para perfis sociais.

🌐 PORTAL NEWS AP - NOTÍCIAS EM TEMPO REAL:
- Cobertura completa dos acontecimentos de Macapá, Santana e de todo o estado do Amapá.
- Política, economia, polícia, cultura, esportes e utilidade pública.

🔒 SEGURANÇA E ACESSO PRIVADO:
- Sistema exclusivo de proteção com senha e cadastro de usuário.
- Atendimento direto e suporte humanizado via WhatsApp com o administrador Raimundo Netto.
- Conexão segura e criptografada para proteger seus dados.

Baixe agora mesmo e tenha em suas mãos o aplicativo completo do Portal News AP!`;

  // SE ESTIVER BLOQUEADO: Exibe a tela de solicitação da senha his123
  if (!isUnlocked) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16 animate-in fade-in zoom-in-95 duration-300">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-2 border-emerald-500/60 p-6 sm:p-10 shadow-2xl space-y-6 text-center">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Badge & Lock Icon */}
          <div className="relative z-10 flex flex-col items-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-black uppercase tracking-wider font-mono">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              ÁREA RESTRITA • GUIA DA PLAY STORE
            </div>

            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-teal-500/10 to-amber-500/20 border-2 border-emerald-500/50 flex items-center justify-center shadow-2xl relative group">
              <div className="w-16 h-16 rounded-2xl bg-neutral-950 flex items-center justify-center text-emerald-400">
                <Smartphone className="w-8 h-8 text-emerald-400" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-amber-500 text-black flex items-center justify-center shadow-lg border-2 border-neutral-950">
                <Lock className="w-3.5 h-3.5 fill-current" />
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Guia Protegido por Senha
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-lg leading-relaxed">
              O passo a passo para colocar o app na Google Play Store e o download dos arquivos estão bloqueados. <strong>Digite a senha cadastrada para liberar a visualização:</strong>
            </p>
          </div>

          {/* Unlock Form */}
          <form onSubmit={handleUnlock} className="relative z-10 max-w-md mx-auto space-y-4 text-left">
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-300 mb-1.5 uppercase tracking-wider flex items-center justify-between">
                <span>Senha do Guia:</span>
                <span className="text-[11px] text-neutral-400 font-normal">Acesso restrito</span>
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Key className="w-4 h-4 text-emerald-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (unlockError) setUnlockError('');
                  }}
                  placeholder="Digite sua senha de acesso"
                  autoFocus
                  className="w-full bg-neutral-950 border-2 border-neutral-700 focus:border-emerald-500 rounded-2xl pl-10 pr-12 py-3 text-white font-mono text-sm tracking-wider focus:outline-none placeholder-neutral-600 transition-colors shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-white"
                  title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {unlockError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{unlockError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-sm tracking-wide uppercase flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 transition-all hover:scale-102 active:scale-98"
            >
              <Unlock className="w-4 h-4 text-black" />
              <span>Desbloquear Guia e Downloads</span>
            </button>
          </form>

          {/* Toast Notice */}
          {lockStatusToast && (
            <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold">
              {lockStatusToast}
            </div>
          )}

          {/* Admin Support Info */}
          <div className="relative z-10 pt-4 border-t border-neutral-800 text-xs text-neutral-400 space-y-2">
            <p>
              Administrador: <strong className="text-white">{adminName}</strong> • "Contato" <strong>96981153517</strong> ou <strong>96981153884</strong> zap
            </p>
            <div className="flex items-center justify-center gap-4 text-[11px] text-neutral-500">
              <span>🔒 Apenas com a Senha</span>
              <span>•</span>
              <span>📱 Google Play Store</span>
              <span>•</span>
              <span>📦 Download Liberado</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // SE DESBLOQUEADO: Exibe o conteúdo completo e a opção para bloquear novamente quando quiser
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 animate-in fade-in duration-300">
      
      {/* BARRA DE STATUS DO ACESSO COM OPÇÃO DE BLOQUEAR O GUIA NOVAMENTE */}
      <div className="bg-gradient-to-r from-emerald-950/90 via-neutral-900 to-neutral-950 border-2 border-emerald-500/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0">
            <Unlock className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5 uppercase font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Guia Play Store Desbloqueado com Sucesso</span>
            </div>
            <p className="text-[11px] text-neutral-300">
              Conteúdo completo das 8 fases e downloads liberados. Você pode bloqueá-lo a qualquer momento para ser visto somente digitando a senha.
            </p>
          </div>
        </div>

        {/* OPÇÃO DE BLOQUEAR O GUIA PARA SER VISTO SOMENTE COM A SENHA */}
        <button
          type="button"
          onClick={handleLockAgain}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border-2 border-amber-500/60 text-amber-300 hover:text-white text-xs font-black flex items-center justify-center gap-2 transition-all shadow-md hover:scale-102 shrink-0"
          title="Bloquear o guia para ser visto somente digitando a senha novamente"
        >
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Bloquear Guia Novamente</span>
        </button>
      </div>

      {/* 1. HERO BANNER PRINCIPAL COM BOTÕES DE DOWNLOAD EM DESTAQUE */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-2 border-emerald-500/50 p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-black tracking-wide uppercase font-mono">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              GUIA OFICIAL DE PUBLICAÇÃO GOOGLE PLAY STORE
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              Como Colocar seu Aplicativo no <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">Google Play Store</span> Passo a Passo
            </h1>

            <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
              Aprenda todas as fases para publicar o seu aplicativo na loja oficial do Google: criação da conta de desenvolvedor, preenchimento da ficha, geração do arquivo <strong className="text-amber-400 font-mono">.AAB (Android App Bundle)</strong> e aprovação em até 24h a 72h.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono text-neutral-300">
              <span className="flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded-lg border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                App: <strong className="text-white">{appName}</strong>
              </span>
              <span className="flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded-lg border border-white/10">
                <Package className="w-3.5 h-3.5 text-cyan-400" />
                Package ID: <strong className="text-cyan-300">{packageName}</strong>
              </span>
              <span className="flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded-lg border border-white/10">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                Taxa Google: <strong className="text-amber-300">US$ 25 (Única)</strong>
              </span>
            </div>
          </div>

          {/* CAIXA DE DOWNLOADS EM DESTAQUE NO TOPO (A PEDIDO DO USUÁRIO) */}
          <div className="w-full lg:w-auto shrink-0 bg-black/80 p-5 rounded-2xl border-2 border-emerald-500/60 shadow-xl space-y-3">
            <span className="text-xs font-mono font-black text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
              <Download className="w-4 h-4 text-emerald-400 animate-bounce" />
              DOWNLOADS DISPONÍVEIS AGORA:
            </span>

            {/* BOTÃO 1: BAIXAR MANUAL TXT COMPLETO */}
            <button
              type="button"
              onClick={handleDownloadGuideTxt}
              disabled={isDownloadingTxt}
              className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all hover:scale-102 active:scale-98"
            >
              <FileText className="w-4 h-4 text-black" />
              <span>{isDownloadingTxt ? 'Gerando Manual...' : 'Baixar Toda Instrução (.TXT Oficial)'}</span>
            </button>

            {/* BOTÃO 2: BAIXAR PACOTE ANDROID ZIP */}
            <button
              type="button"
              onClick={handleDownloadAndroidZip}
              disabled={isDownloadingZip}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all hover:scale-102 active:scale-98"
            >
              <Package className="w-4 h-4 text-black" />
              <span>{isDownloadingZip ? 'Compactando...' : 'Baixar Pacote Android (.ZIP Completo)'}</span>
            </button>

            {/* LINKS DIRETOS DO GOOGLE CONSOLE E PWABUILDER */}
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
              <a
                href="https://play.google.com/console"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-cyan-500/40 text-center font-bold flex items-center justify-center gap-1"
              >
                <span>Google Console</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href="https://www.pwabuilder.com"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 px-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-amber-300 border border-amber-500/40 text-center font-bold flex items-center justify-center gap-1"
              >
                <span>PWABuilder (.AAB)</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* 2. BARRA DE RESUMO RÁPIDO DO FLUXO (8 PASSOS) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 font-mono text-xs text-center">
        {[
          { step: '1', title: 'Conta Console', tag: 'US$ 25' },
          { step: '2', title: 'Criar App', tag: 'Grátis' },
          { step: '3', title: 'Ficha da Loja', tag: 'Textos & Img' },
          { step: '4', title: 'Privacidade', tag: 'Data Safety' },
          { step: '5', title: 'Gerar .AAB', tag: 'PWABuilder' },
          { step: '6', title: 'Produção', tag: 'Upload .AAB' },
          { step: '7', title: 'Testes', tag: 'Google 2024' },
          { step: '8', title: 'Aprovação', tag: '24h a 72h' },
        ].map((item, idx) => (
          <button
            key={item.step}
            type="button"
            onClick={() => setExpandedPhase(idx + 1)}
            className={`p-3 rounded-2xl border transition-all text-left flex flex-col justify-between ${
              expandedPhase === idx + 1
                ? 'bg-emerald-950/80 border-emerald-400 shadow-md ring-2 ring-emerald-400/40'
                : 'bg-black/60 hover:bg-neutral-900 border-white/10 text-neutral-400'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                {item.step}
              </span>
              <span className="text-[9px] text-amber-300">{item.tag}</span>
            </div>
            <span className="text-[11px] font-bold text-white mt-1.5 leading-snug">
              {item.title}
            </span>
          </button>
        ))}
      </div>

      {/* 3. CONTEÚDO EXPANSÍVEL: DETALHAMENTO DE TODAS AS 8 FASES */}
      <div className="space-y-4">
        
        {/* FASE 1: CRIAR CONTA NO GOOGLE PLAY CONSOLE */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(1)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-black font-mono flex items-center justify-center text-sm border border-emerald-500/40 shrink-0">
                01
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 1: Criar e Ativar a Conta de Desenvolvedor no Google Play Console
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Taxa única vitalícia de US$ 25 (nunca mais paga mensalidade) • Requer conta Google e verificação
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 1 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 1 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Conta Pessoal (Pessoa Física):
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-neutral-300">
                    <li>Ideal para desenvolvedores individuais ou profissionais autônomos.</li>
                    <li>Requer envio de documento oficial com foto (RG ou CNH).</li>
                    <li>Requisito do Google desde nov/2023: novas contas pessoais precisam de 14 dias de teste fechado com 20 testadores antes de abrir para o público.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-2">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    Conta de Organização (Empresa / PJ):
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-neutral-300">
                    <li>Ideal para empresas que possuem CNPJ ativo.</li>
                    <li>Requer o número D-U-N-S (gratuito pelo site da Dun & Bradstreet).</li>
                    <li><strong className="text-amber-300">Super Vantagem:</strong> NÃO precisa dos 20 testadores por 14 dias! Pode publicar diretamente na faixa de produção.</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 space-y-2">
                <span className="text-xs font-bold text-amber-300 uppercase tracking-wide flex items-center gap-1.5 font-mono">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Passo a passo no site do Google:
                </span>
                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-neutral-200">
                  <li>Acesse: <a href="https://play.google.com/console/signup" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-mono">https://play.google.com/console/signup</a></li>
                  <li>Faça login com seu Gmail.</li>
                  <li>Efetue o pagamento da taxa única de US$ 25 (aprox. R$ 130,00) via cartão de crédito internacional.</li>
                  <li>Envie a foto do seu documento de identidade com foto para validação.</li>
                  <li>Aguarde a aprovação da sua conta (geralmente entre 24h e 48 horas).</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* FASE 2: CRIAR O REGISTRO DO APP NO PAINEL */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(2)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 font-black font-mono flex items-center justify-center text-sm border border-cyan-500/40 shrink-0">
                02
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 2: Criar o Registro do Aplicativo no Painel do Console
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Nome do app, idioma padrão, seleção de gratuidade e aceitação dos termos de conformidade
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 2 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 2 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed">
              <p>
                Depois de logar na sua conta do <a href="https://play.google.com/console" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-mono">Google Play Console</a>, clique no botão azul <strong>"+ Criar app"</strong> no canto superior direito e configure:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/10 space-y-1">
                  <span className="text-neutral-400 text-[10px] block">NOME DO APLICATIVO:</span>
                  <strong className="text-white text-sm block">{appName}</strong>
                  <span className="text-[10px] text-neutral-400">(Máximo de 30 caracteres permitidos)</span>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/10 space-y-1">
                  <span className="text-neutral-400 text-[10px] block">IDIOMA PADRÃO:</span>
                  <strong className="text-white text-sm block">Português (Brasil) - pt-BR</strong>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/10 space-y-1">
                  <span className="text-neutral-400 text-[10px] block">TIPO DE APP:</span>
                  <strong className="text-white text-sm block">Aplicativo (NÃO marque "Jogo")</strong>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/10 space-y-1">
                  <span className="text-neutral-400 text-[10px] block">PREÇO NA PLAY STORE:</span>
                  <strong className="text-emerald-400 text-sm block">Gratuito</strong>
                  <span className="text-[10px] text-neutral-400">Permite qualquer um baixar livremente</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30 text-xs text-neutral-200">
                💡 <strong>Dica importante sobre o preço:</strong> Mantenha o app como "Gratuito" na Google Play Store para que o download seja instantâneo sem taxas de 30% do Google. A liberação de acessos VIP e ferramentas é feita por você mesmo via PIX/Cartão diretamente dentro do app!
              </div>
            </div>
          )}
        </div>

        {/* FASE 3: PREENCHER A FICHA PRINCIPAL DA LOJA */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(3)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 font-black font-mono flex items-center justify-center text-sm border border-amber-500/40 shrink-0">
                03
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 3: Preencher a Ficha Principal da Loja (Textos Prontos para Copiar)
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Breve descrição, descrição completa, ícone 512x512, banner 1024x500 e capturas de tela
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 3 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 3 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-5 text-xs sm:text-sm text-neutral-300 leading-relaxed">
              
              {/* CAMPO 1: BREVE DESCRIÇÃO */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-neutral-400 uppercase">
                    1. Breve Descrição (Até 80 caracteres):
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(shortDescriptionText, 'shortDesc')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1 hover:bg-emerald-500/30"
                  >
                    {copiedField === 'shortDesc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'shortDesc' ? 'Copiado!' : 'Copiar Texto'}</span>
                  </button>
                </div>
                <p className="p-2.5 rounded-xl bg-black/70 font-mono text-xs text-white border border-white/5 select-all">
                  {shortDescriptionText}
                </p>
              </div>

              {/* CAMPO 2: DESCRIÇÃO COMPLETA */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-neutral-400 uppercase">
                    2. Descrição Completa (Texto Comercial Formatado):
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(fullDescriptionText, 'fullDesc')}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold flex items-center gap-1 hover:bg-emerald-500/30"
                  >
                    {copiedField === 'fullDesc' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'fullDesc' ? 'Copiado!' : 'Copiar Descrição Completa'}</span>
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={6}
                  value={fullDescriptionText}
                  className="w-full p-3 rounded-xl bg-black/70 font-mono text-xs text-neutral-200 border border-white/5 outline-none resize-none select-all"
                />
              </div>

              {/* RECURSOS GRÁFICOS */}
              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-white/10 space-y-3">
                <span className="text-xs font-mono font-bold text-neutral-400 uppercase block">
                  3. Especificações dos Recursos Gráficos do Google:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                    <strong className="text-amber-400 block mb-1">Ícone do App:</strong>
                    <span>512 x 512 pixels</span>
                    <p className="text-[10px] text-neutral-400 mt-0.5">PNG 32 bits com cores sólidas ou fundo transparente</p>
                  </div>

                  <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                    <strong className="text-cyan-400 block mb-1">Imagem de Destaque:</strong>
                    <span>1024 x 500 pixels</span>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Banner principal exibido no topo da página do app na loja</p>
                  </div>

                  <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                    <strong className="text-emerald-400 block mb-1">Screenshots:</strong>
                    <span>Mínimo 2 capturas</span>
                    <p className="text-[10px] text-neutral-400 mt-0.5">Prints da tela do app (1080x1920 ou 1080x2400 pixels)</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FASE 4: CONTEÚDO DO APP, PRIVACIDADE E SEGURANÇA DE DADOS */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(4)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 font-black font-mono flex items-center justify-center text-sm border border-purple-500/40 shrink-0">
                04
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 4: Configurar Conteúdo, Política de Privacidade e Segurança de Dados
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Questionário IARC de classificação de idade, Data Safety Form e credenciais de teste para revisores
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 4 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 4 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-2">
                <span className="text-xs font-mono font-bold text-neutral-400 uppercase block">
                  1. Link da Política de Privacidade (Obrigatório):
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={`${portalUrl}/politica-privacidade`}
                    className="flex-1 p-2.5 rounded-xl bg-black font-mono text-xs text-cyan-300 border border-white/10 outline-none select-all"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyText(`${portalUrl}/politica-privacidade`, 'privUrl')}
                    className="px-3 py-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold flex items-center gap-1 hover:bg-cyan-500/30"
                  >
                    {copiedField === 'privUrl' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedField === 'privUrl' ? 'Copiado!' : 'Copiar URL'}</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-2">
                  <h4 className="font-bold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Acesso ao App (Para o Revisor do Google):</span>
                  </h4>
                  <p className="text-xs text-neutral-300">
                    O Google exige que você forneça um usuário e senha para eles testarem o app fechado:
                  </p>
                  <div className="p-2.5 rounded-xl bg-black/60 font-mono text-xs space-y-1 text-neutral-300">
                    <p><strong>Usuário de teste:</strong> google_review@portalnews-ap.com.br</p>
                    <p><strong>Senha de teste:</strong> HISMILER</p>
                    <p><strong>Instruções:</strong> "Utilize a senha fornecida ou clique na opção de degustação gratuita de 10 minutos para navegar por todas as seções do app."</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-2">
                  <h4 className="font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    <span>Questionário IARC e Segurança:</span>
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-neutral-300">
                    <li><strong>Categoria:</strong> Notícias, Entretenimento e Utilitários.</li>
                    <li><strong>Violência ou Conteúdo Adulto:</strong> Marque "NÃO".</li>
                    <li><strong>Público-alvo:</strong> Selecione "18 anos ou mais".</li>
                    <li><strong>Data Safety:</strong> Dados criptografados em trânsito (HTTPS), nenhuma informação é vendida a terceiros.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FASE 5: COMO GERAR O ARQUIVO .AAB */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(5)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 font-black font-mono flex items-center justify-center text-sm border border-emerald-500/40 shrink-0">
                05
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 5: Como Gerar o Arquivo .AAB (Android App Bundle Assinado)
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Método PWABuilder (3 minutos sem programar) ou Bubblewrap CLI oficial do Google
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 5 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 5 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-neutral-900 to-teal-950/60 border-2 border-emerald-500/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-black text-emerald-300 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    MÉTODO RECOMENDADO: PWABUILDER (MICROSOFT & GOOGLE)
                  </span>
                  <a
                    href="https://www.pwabuilder.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black text-xs font-black flex items-center gap-1 hover:bg-emerald-400"
                  >
                    <span>Abrir PWABuilder</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <p className="text-xs text-neutral-200">
                  O <strong>PWABuilder</strong> é a ferramenta oficial recomendada pela equipe do Google Chrome para converter seu app web diretamente no arquivo <strong>.AAB assinado com chave digital keystore</strong> pronto para a Play Store:
                </p>

                <ol className="list-decimal pl-5 space-y-1.5 text-xs text-neutral-200 font-sans">
                  <li>Abra o site <a href="https://www.pwabuilder.com" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-mono">https://www.pwabuilder.com</a>.</li>
                  <li>Cole a URL do seu app: <code className="text-amber-300 font-mono bg-black/80 px-1.5 py-0.5 rounded">{portalUrl}</code> e clique em <strong>"Start"</strong>.</li>
                  <li>O site fará a análise do manifesto e ícones (tudo ficará verde).</li>
                  <li>Clique no botão azul <strong>"Package For Stores"</strong> no canto superior direito.</li>
                  <li>Na caixa <strong>"Google Play (Android)"</strong>, clique em <strong>"Generate Package"</strong>.</li>
                  <li>Confirme o Package ID: <code className="text-cyan-300 font-mono bg-black/80 px-1.5 py-0.5 rounded">{packageName}</code> e nome <code className="text-white font-mono bg-black/80 px-1.5 py-0.5 rounded">{appName}</code>.</li>
                  <li>Na opção <strong>Signing Key</strong>, deixe marcado para gerar uma nova chave de assinatura (.keystore).</li>
                  <li>Clique em <strong>"Download Package"</strong>.</li>
                  <li>Pronto! Ele baixará um arquivo compactado contendo o seu arquivo <strong className="text-emerald-400 font-mono">.aab</strong> oficial assinado!</li>
                </ol>
              </div>

              {/* OPÇÃO VIA CÓDIGO BUBBLEWRAP */}
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 space-y-2 font-mono text-xs">
                <span className="text-neutral-400 font-bold uppercase block">
                  Opção Técnica via Terminal (Bubblewrap CLI do Google):
                </span>
                <p className="text-neutral-300 font-sans">
                  Se você tiver familiaridade com terminal de comando (Node.js):
                </p>
                <div className="p-3 rounded-xl bg-black border border-white/10 text-cyan-300 space-y-1">
                  <p>npm i -g @bubblewrap/cli</p>
                  <p>bubblewrap init --manifest={portalUrl}/manifest.json</p>
                  <p>bubblewrap build</p>
                </div>
                <p className="text-neutral-400 font-sans text-[11px]">
                  O comando gerará o arquivo <strong>app-release-signed.aab</strong> diretamente no seu computador.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* FASE 6: FAZER UPLOAD DO .AAB NA FAIXA DE PRODUÇÃO */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(6)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 font-black font-mono flex items-center justify-center text-sm border border-cyan-500/40 shrink-0">
                06
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 6: Fazer o Upload do .AAB na Faixa de Produção
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Subir o arquivo .AAB gerado, preencher as notas da versão e salvar o lançamento
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 6 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 6 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <ol className="list-decimal pl-5 space-y-2 text-xs text-neutral-200">
                <li>Acesse o <a href="https://play.google.com/console" target="_blank" rel="noopener noreferrer" className="text-cyan-400 underline font-mono">Google Play Console</a> e entre no seu app.</li>
                <li>No menu lateral esquerdo, role até a seção <strong>"Versão"</strong> e clique em <strong>"Produção"</strong>.</li>
                <li>No canto superior direito, clique em <strong>"Criar nova versão"</strong>.</li>
                <li>Na área <strong>"Pacotes de apps"</strong>, clique em <strong>"Fazer upload"</strong> e selecione o arquivo <strong>.aab</strong> gerado pelo PWABuilder.</li>
                <li>O Google processará o arquivo e mostrará a versão (ex: 1 (1.0.0)).</li>
                <li>No campo <strong>"Notas da versão"</strong>, cole:
                  <div className="p-2.5 my-1 rounded-xl bg-black border border-white/10 font-mono text-[11px] text-emerald-300">
                    Lançamento oficial do Portal News AP Cine VIP com catálogo completo de Filmes em HD, Robôs Traders Inteligentes e Notícias em Tempo Real.
                  </div>
                </li>
                <li>Clique em <strong>"Avançar"</strong> e revise eventuais avisos.</li>
              </ol>
            </div>
          )}
        </div>

        {/* FASE 7: ETAPA DE TESTES (REGRAS RECENTES DO GOOGLE) */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(7)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 font-black font-mono flex items-center justify-center text-sm border border-amber-500/40 shrink-0">
                07
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 7: Etapa de Testes (Regras Recentes de 2024 / 2026 do Google Play)
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Teste fechado com 20 testadores por 14 dias para contas pessoais ou liberação direta para contas PJ
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 7 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 7 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <div className="p-4 rounded-2xl bg-amber-950/40 border-2 border-amber-500/50 space-y-2">
                <span className="text-xs font-mono font-black text-amber-300 uppercase flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  IMPORTANTE: SE SUA CONTA FOI CRIADA APÓS NOV/2023 COMO PESSOA FÍSICA:
                </span>
                <p className="text-xs text-neutral-200">
                  O Google Play exige que novos desenvolvedores individuais realizem um teste fechado com pelo menos <strong>20 testadores</strong> durante <strong>14 dias consecutivos</strong> antes de publicar na faixa pública de produção:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-neutral-200">
                  <li>Vá em <strong>"Teste fechado"</strong> no menu lateral.</li>
                  <li>Crie uma lista com 20 e-mails do Gmail de amigos, familiares, clientes ou parceiros.</li>
                  <li>Envie o link do teste fechado gerado pelo Google para que eles instalem o app no celular.</li>
                  <li>Após 14 dias com o app instalado nos aparelhos, você poderá clicar em <strong>"Solicitar acesso à produção"</strong> e o Google aprovará a publicação pública!</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-neutral-200">
                ⭐ <strong>Se você possui CNPJ (Conta de Organização):</strong> Essa exigência de 14 dias não existe! O aplicativo pode ser enviado diretamente para produção pública no mesmo dia.
              </div>
            </div>
          )}
        </div>

        {/* FASE 8: ENVIAR PARA ANÁLISE E PUBLICAÇÃO FINAL */}
        <div className="rounded-3xl bg-neutral-950 border border-white/10 overflow-hidden shadow-xl">
          <button
            type="button"
            onClick={() => togglePhase(8)}
            className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-neutral-900/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 text-green-400 font-black font-mono flex items-center justify-center text-sm border border-green-500/40 shrink-0">
                08
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Fase 8: Enviar para Análise do Google e Publicação Final
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Revisão em 24h a 72h e disponibilização oficial na loja para download no mundo todo
                </p>
              </div>
            </div>
            <div className="p-2 rounded-xl bg-neutral-900 text-neutral-300">
              {expandedPhase === 8 ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </button>

          {expandedPhase === 8 && (
            <div className="p-5 sm:p-6 border-t border-white/10 bg-black/40 space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
              <ol className="list-decimal pl-5 space-y-2 text-xs text-neutral-200">
                <li>No menu lateral esquerdo, vá em <strong>"Visão geral da publicação"</strong>.</li>
                <li>Verifique se todos os itens obrigatórios estão marcados como concluídos (verdes).</li>
                <li>Clique no botão azul: <strong>"Enviar para análise"</strong>.</li>
                <li>A equipe de compliance e engenharia do Google analisará seu app (geralmente entre <strong>24h e 72 horas</strong>).</li>
                <li>Assim que aprovado, o status mudará para <strong className="text-emerald-400 font-mono">"Disponível no Google Play"</strong>.</li>
                <li>Você receberá o link oficial da Play Store (ex: <code className="text-cyan-300 font-mono">https://play.google.com/store/apps/details?id={packageName}</code>) para divulgar aos seus clientes!</li>
              </ol>

              <div className="p-4 rounded-2xl bg-neutral-900/90 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-black text-white flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    Precisa de suporte na publicação com Raimundo Netto?
                  </span>
                  <p className="text-[11px] text-neutral-400 font-mono">
                    Administrador Raimundo Netto "Contato" 96981153517 ou 96981153884 zap
                  </p>
                </div>
                <a
                  href={`https://wa.me/55${cleanPhone}?text=${encodeURIComponent(`Olá Raimundo Netto! Estou publicando o app ${appName} na Google Play Store e gostaria de tirar algumas dúvidas.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-1.5 shadow-md shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chamar no WhatsApp</span>
                </a>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* 4. FOOTER COM BOTÕES DE AÇÃO RÁPIDA */}
      <div className="p-5 rounded-3xl bg-neutral-950/80 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-neutral-300">
            Manual de Publicação Google Play Store • {appName}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadGuideTxt}
            className="py-2 px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black flex items-center gap-1.5 shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-black" />
            <span>Baixar Manual (.TXT)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadAndroidZip}
            className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black flex items-center gap-1.5 shadow-md"
          >
            <Package className="w-3.5 h-3.5 text-black" />
            <span>Baixar Código (.ZIP)</span>
          </button>
        </div>
      </div>

    </div>
  );
};
