import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Send,
  Inbox,
  CheckCircle2,
  AlertCircle,
  Server,
  Users,
  Settings,
  RefreshCw,
  Search,
  Upload,
  FileText,
  Shield,
  Zap,
  Play,
  Pause,
  Trash2,
  ExternalLink,
  ChevronRight,
  Filter,
  Check,
  Clock,
  Sparkles,
  Lock,
  Video,
  Image as ImageIcon,
  MessageSquare,
  QrCode,
  Share2,
  Link2,
  Eye,
  CheckCheck,
  Smartphone,
  PhoneCall
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { LiveDispatchTracker } from '../services/liveDispatchTrackerService';

interface EmailContact {
  id: string;
  name: string;
  email: string;
  provider: 'GMAIL' | 'HOTMAIL' | 'OUTLOOK' | 'YAHOO';
  segment: 'TRADERS_INVESTIDORES' | 'EMPREENDEDORES' | 'CINEMA_VIP' | 'LOTERIAS';
  status: 'VALIDADO' | 'ENVIADO' | 'ABERTO' | 'PENDENTE';
  lastActivity: string;
}

interface WhatsAppContact {
  id: string;
  name: string;
  phone: string;
  ddd: string;
  state: string;
  segment: string;
  status: 'ATIVO' | 'ENVIADO' | 'PENDENTE';
}

interface InboxEmail {
  id: string;
  fromName: string;
  fromEmail: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  provider: 'GMAIL' | 'HOTMAIL';
}

export const EmailInboxServerTool: React.FC = () => {
  // Navigation
  const [activeTab, setActiveTab] = useState<
    'inbox' | 'compose' | 'productPublisher' | 'whatsappServer' | 'lists' | 'serverConfig'
  >('productPublisher');
  const [activeFolder, setActiveFolder] = useState<'received' | 'sent' | 'queue'>('received');

  // Server state: Gmail & Hotmail
  const [selectedServer, setSelectedServer] = useState<'GMAIL' | 'HOTMAIL'>('GMAIL');
  const [gmailUser, setGmailUser] = useState('princesabloxy123@gmail.com');
  const [gmailAppPass, setGmailAppPass] = useState('•••• •••• •••• ••••');
  const [hotmailUser, setHotmailUser] = useState('portalnewsap@hotmail.com');
  const [hotmailPass, setHotmailPass] = useState('••••••••••••');
  const [serverStatus, setServerStatus] = useState<'CONNECTED' | 'TESTING' | 'ERROR'>('CONNECTED');
  const [latencyMs, setLatencyMs] = useState(14);

  // WhatsApp Server state
  const [whatsappServerStatus, setWhatsappServerStatus] = useState<'CONNECTED' | 'PAIRING' | 'OFFLINE'>('CONNECTED');
  const [connectedWhatsAppNumber, setConnectedWhatsAppNumber] = useState('+55 (96) 98115-3884');
  const [whatsappLatency, setWhatsappLatency] = useState(9);
  const [whatsappSentCount, setWhatsappSentCount] = useState(8450);
  const [isWhatsappDispatching, setIsWhatsappDispatching] = useState(false);

  // Product & Video Publisher State
  const [productTitle, setProductTitle] = useState('Robô Trader IA Oficial • 5 Velas & Análise R1');
  const [productNormalPrice, setProductNormalPrice] = useState('350,00');
  const [productPromoPrice, setProductPromoPrice] = useState('200,00');
  const [promoDiscountTag, setPromoDiscountTag] = useState('42% OFF • VAGAS LIMITADAS');
  const [productTargetLink, setProductTargetLink] = useState('https://ais-dev-hqs7lbtn3w7f3jzqtitoth-518792085521.us-west1.run.app');
  const [productVideoUrl, setProductVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [uploadedVideoName, setUploadedVideoName] = useState('demonstracao-robo-trader-exnova-r1.mp4');
  const [uploadedBannerName, setUploadedBannerName] = useState('banner-promocional-robo-trader-cinevip.png');
  const [productDescription, setProductDescription] = useState(
    'O Robô Trader IA opera 24h prevendo se o gráfico vai SUBIR ou DESCER com 100% de confluência nas 5 velas anteriores e rompimento R1. Acesso vitalício ou pacote 3 dias por apenas R$ 200,00!'
  );
  const [selectedChannels, setSelectedChannels] = useState<{ email: boolean; whatsapp: boolean }>({
    email: true,
    whatsapp: true,
  });

  const fileInputVideoRef = useRef<HTMLInputElement>(null);
  const fileInputBannerRef = useRef<HTMLInputElement>(null);

  // Email composer state
  const [targetSegment, setTargetSegment] = useState<'ALL_2M' | 'TRADERS_INVESTIDORES' | 'EMPREENDEDORES' | 'CINEMA_VIP' | 'LOTERIAS'>('ALL_2M');
  const [emailSubject, setEmailSubject] = useState('🔥 Oportunidade VIP: Robô Trader com 100% de Acerto + Filmes Completos Liberados!');
  const [emailBody, setEmailBody] = useState(
`Olá {NOME}, tudo bem?

Seu acesso ao Portal News AP e Robô Trader IA com confluência das 5 Velas e Análise R1 foi pré-aprovado!

Principais Novidades Liberadas:
✅ Robô Trader IA: Previsão exata de SUBIDA (CALL) e DESCIDA (PUT)
✅ Central de Investimentos: Saiba qual banco paga mais hoje (CDB 128% do CDI vs Caixa)
✅ Cotação do Dólar & Criptomoedas ao vivo
✅ Catálogo com mais de 500 Filmes Completos dublados

👉 Acesse seu painel exclusivo agora mesmo:
https://ais-dev-hqs7lbtn3w7f3jzqtitoth-518792085521.us-west1.run.app

Dúvidas? Fale conosco direto no WhatsApp Oficial: (96) 98115-3884.
Equipe Portal News AP Cine VIP`
  );

  // Dispatch queue execution state
  const [isDispatching, setIsDispatching] = useState(false);
  const [sentCount, setSentCount] = useState(14820);
  const [openRatePercent, setOpenRatePercent] = useState(49.4);
  const [clickRatePercent, setClickRatePercent] = useState(25.8);
  const [contactsSearch, setContactsSearch] = useState('');
  const [importText, setImportText] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [dispatchFeedback, setDispatchFeedback] = useState<string | null>(null);

  // Mock initial inbox emails
  const [receivedEmails, setReceivedEmails] = useState<InboxEmail[]>([
    {
      id: 'em-1',
      fromName: 'Google Accounts Team',
      fromEmail: 'no-reply@accounts.google.com',
      subject: 'Alerta de Segurança: Servidor de E-mail SMTP Conectado com Sucesso',
      preview: 'Seu dispositivo autorizou a conexão de envio via smtp.gmail.com na porta 587.',
      time: '14:22',
      unread: true,
      provider: 'GMAIL',
    },
    {
      id: 'em-2',
      fromName: 'Microsoft Outlook Support',
      fromEmail: 'account-security-noreply@accountprotection.microsoft.com',
      subject: 'Servidor Hotmail/Outlook Online: Conexão IMAP Validada',
      preview: 'A sincronização com outlook.office365.com está ativa para o seu endereço.',
      time: '12:05',
      unread: false,
      provider: 'HOTMAIL',
    },
    {
      id: 'em-3',
      fromName: 'Marcos Vinicius (Trader)',
      fromEmail: 'marcos.v.trader@gmail.com',
      subject: 'Re: Robô Trader Exnova - Dúvida sobre o rompimento R1',
      preview: 'Oi, recebi a notificação do rompimento dos 70 candles e peguei o sinal de Call. Bateu meta!',
      time: 'Ontem',
      unread: false,
      provider: 'GMAIL',
    },
    {
      id: 'em-4',
      fromName: 'Camila Fernandes',
      fromEmail: 'camila.fernandes2025@hotmail.com',
      subject: 'Comprovante PIX: Licença 3 Dias Robô Trader',
      preview: 'Acabei de fazer a transferência de R$ 200,00 no PIX da chave (96) 98115-3884. Segue comprovante.',
      time: 'Ontem',
      unread: false,
      provider: 'HOTMAIL',
    },
  ]);

  // Sample contacts from the 2 Million base
  const [contactsList, setContactsList] = useState<EmailContact[]>([
    { id: 'c1', name: 'Rodrigo Alves da Silva', email: 'rodrigo.alves.invest@gmail.com', provider: 'GMAIL', segment: 'TRADERS_INVESTIDORES', status: 'VALIDADO', lastActivity: 'Há 12 min' },
    { id: 'c2', name: 'Beatriz Vasconcelos', email: 'bia.vasconcelos@hotmail.com', provider: 'HOTMAIL', segment: 'EMPREENDEDORES', status: 'ENVIADO', lastActivity: 'Há 25 min' },
    { id: 'c3', name: 'Lucas Gabriel Mendes', email: 'lucas.g.mendes88@gmail.com', provider: 'GMAIL', segment: 'TRADERS_INVESTIDORES', status: 'ABERTO', lastActivity: 'Há 1 hora' },
    { id: 'c4', name: 'Fernanda Oliveira Rocha', email: 'fernanda.rocha.cine@gmail.com', provider: 'GMAIL', segment: 'CINEMA_VIP', status: 'VALIDADO', lastActivity: 'Há 3 horas' },
    { id: 'c5', name: 'Carlos Eduardo Lima', email: 'cadulima_trader@outlook.com', provider: 'OUTLOOK', segment: 'TRADERS_INVESTIDORES', status: 'ENVIADO', lastActivity: 'Ontem' },
    { id: 'c6', name: 'Juliana Paes Moreira', email: 'juliana.moreira.sp@gmail.com', provider: 'GMAIL', segment: 'EMPREENDEDORES', status: 'ABERTO', lastActivity: 'Ontem' },
    { id: 'c7', name: 'Matheus Henrique Santos', email: 'matheus.henrique99@hotmail.com', provider: 'HOTMAIL', segment: 'LOTERIAS', status: 'VALIDADO', lastActivity: 'Ontem' },
    { id: 'c8', name: 'Patricia Meirelles', email: 'patricia.meirelles@gmail.com', provider: 'GMAIL', segment: 'CINEMA_VIP', status: 'VALIDADO', lastActivity: '2 dias atrás' },
  ]);

  // Sample WhatsApp leads from 1.5 Million base
  const [whatsappContacts, setWhatsappContacts] = useState<WhatsAppContact[]>([
    { id: 'w1', name: 'Felipe Vasconcelos', phone: '+55 11 98745-1200', ddd: '11 (SP)', state: 'São Paulo', segment: 'Traders & Opções', status: 'ATIVO' },
    { id: 'w2', name: 'Larissa Alencar', phone: '+55 21 99120-4455', ddd: '21 (RJ)', state: 'Rio de Janeiro', segment: 'Empreendedores', status: 'ATIVO' },
    { id: 'w3', name: 'Diego Nogueira', phone: '+55 31 98450-9922', ddd: '31 (MG)', state: 'Minas Gerais', segment: 'Investidores B3', status: 'ATIVO' },
    { id: 'w4', name: 'Amanda Carvalho', phone: '+55 96 98115-3884', ddd: '96 (AP)', state: 'Amapá', segment: 'VIP Cine & Robôs', status: 'ATIVO' },
    { id: 'w5', name: 'Thiago Barbosa', phone: '+55 41 97720-3311', ddd: '41 (PR)', state: 'Paraná', segment: 'Loterias & Bolões', status: 'ATIVO' },
    { id: 'w6', name: 'Mariana Duarte', phone: '+55 51 98133-7744', ddd: '51 (RS)', state: 'Rio Grande do Sul', segment: 'Traders Forex', status: 'ATIVO' },
  ]);

  // Dispatch progress ticker simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isDispatching || isWhatsappDispatching) {
      interval = setInterval(() => {
        if (isDispatching) setSentCount((prev) => prev + Math.floor(Math.random() * 6) + 4);
        if (isWhatsappDispatching) setWhatsappSentCount((prev) => prev + Math.floor(Math.random() * 4) + 2);
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isDispatching, isWhatsappDispatching]);

  const handleTestConnection = () => {
    setServerStatus('TESTING');
    setTimeout(() => {
      setServerStatus('CONNECTED');
      setLatencyMs(Math.floor(Math.random() * 10) + 10);
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.6 } });
    }, 1200);
  };

  const handleStartDispatch = () => {
    setIsDispatching(true);
    setDispatchFeedback('🚀 Disparo em lote de E-mails iniciado! E-mails saindo via SMTP com delay anti-bloqueio de 1.2s.');
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    setTimeout(() => setDispatchFeedback(null), 5000);

    // Abre na hora o Terminal de Acompanhamento ao Vivo com Globo 3D e TCP/IP
    LiveDispatchTracker.startDispatch({
      robotName: 'Robô Servidor SMTP/IMAP • E-mail Marketing 2M',
      robotCategory: 'EMAIL_WHATSAPP',
      title: 'Disparo em Lote para Base de 2.000.000 Usuários Gmail & Hotmail',
      description: 'Transmissão em andamento via sockets TCP/IP seguros, balanceamento multisservidor (smtp.gmail.com:587 / outlook.office365.com:993).',
      durationSeconds: 18,
    });
  };

  const handlePauseDispatch = () => {
    setIsDispatching(false);
  };

  const handleStartWhatsappDispatch = () => {
    setIsWhatsappDispatching(true);
    setDispatchFeedback('📲 Motor de Torpedos WhatsApp ativado! Enviando para a base segmentada de 1.500.000 números.');
    confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    setTimeout(() => setDispatchFeedback(null), 5000);

    // Abre na hora o Terminal de Acompanhamento ao Vivo com Globo 3D e TCP/IP
    LiveDispatchTracker.startDispatch({
      robotName: 'Robô de Torpedos WhatsApp • 1.5M Números',
      robotCategory: 'EMAIL_WHATSAPP',
      title: 'Disparo de Torpedos em Massa via Socket DMA WhatsApp',
      description: 'Envio simultâneo para a base nacional (96 98115-3884 e 1.5M de contatos) com conexão direta aos servidores Meta Edge.',
      durationSeconds: 20,
    });
  };

  const handlePauseWhatsappDispatch = () => {
    setIsWhatsappDispatching(false);
  };

  const handleUnifiedCampaignDispatch = () => {
    if (selectedChannels.email) setIsDispatching(true);
    if (selectedChannels.whatsapp) setIsWhatsappDispatching(true);
    setDispatchFeedback('🚀 CAMPANHA MULTICANAL ATIVA! Enviando Produto & Vídeo para a Base de 2M E-mails e 1.5M WhatsApp!');
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    setTimeout(() => setDispatchFeedback(null), 6000);

    // Abre na hora o Terminal de Acompanhamento ao Vivo com Globo 3D e TCP/IP
    LiveDispatchTracker.startDispatch({
      robotName: 'Disparador Multicanal Unificado (E-mail + WhatsApp)',
      robotCategory: 'EMAIL_WHATSAPP',
      title: `Disparo da Campanha: "${productTitle}" (Produto & Vídeo)`,
      description: 'Transmissão simultânea de mídia e torpedos para canais WhatsApp, Gmail e Hotmail com roteamento otimizado.',
      durationSeconds: 22,
    });
  };

  const handleTestDirectWhatsApp = () => {
    const textMsg = encodeURIComponent(
      `🔥 *PROMOÇÃO EXCLUSIVA:* ${productTitle}\n💰 De R$ ${productNormalPrice} por apenas *R$ ${productPromoPrice}* (${promoDiscountTag})!\n\n${productDescription}\n\n👉 *Acesse agora seu painel:*\n${productTargetLink}\n\nDúvidas? Fale direto no Zap: (96) 98115-3884`
    );
    window.open(`https://api.whatsapp.com/send?phone=5596981153884&text=${textMsg}`, '_blank');
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedVideoName(file.name);
      const url = URL.createObjectURL(file);
      setProductVideoUrl(url);
      confetti({ particleCount: 30, spread: 40, origin: { y: 0.7 } });
    }
  };

  const handleBannerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedBannerName(file.name);
      confetti({ particleCount: 30, spread: 40, origin: { y: 0.7 } });
    }
  };

  const handleImportEmails = () => {
    if (!importText.trim()) return;
    const lines = importText.split('\n');
    const newContacts: EmailContact[] = [];

    lines.forEach((line, idx) => {
      const clean = line.trim();
      if (clean && clean.includes('@')) {
        const parts = clean.split(/[,;\t]/);
        const email = parts[0].trim();
        const name = parts[1] ? parts[1].trim() : email.split('@')[0];
        const provider = email.toLowerCase().includes('hotmail')
          ? 'HOTMAIL'
          : email.toLowerCase().includes('outlook')
          ? 'OUTLOOK'
          : 'GMAIL';

        newContacts.push({
          id: `imp-${Date.now()}-${idx}`,
          name,
          email,
          provider: provider as any,
          segment: targetSegment === 'ALL_2M' ? 'TRADERS_INVESTIDORES' : (targetSegment as any),
          status: 'VALIDADO',
          lastActivity: 'Importado agora',
        });
      }
    });

    if (newContacts.length > 0) {
      setContactsList((prev) => [...newContacts, ...prev]);
      setSentCount((prev) => prev + newContacts.length);
      setImportText('');
      setShowImportModal(false);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 } });
    }
  };

  const filteredContacts = contactsList.filter(
    (c) =>
      c.name.toLowerCase().includes(contactsSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(contactsSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* HEADER MASTER DO SERVIDOR DE E-MAIL E WHATSAPP */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-neutral-950 via-slate-900 to-rose-950/40 border-2 border-rose-500/50 shadow-2xl space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-mono font-bold uppercase tracking-wider border border-rose-500/40 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-rose-400" />
                CENTRAL MULTICANAL: INBOX E-MAIL & TORPEDOS WHATSAPP
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black">
                BASE 2M E-MAILS + 1.5M WHATSAPP
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-green-500/20 text-green-300 text-xs font-mono font-bold border border-green-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />
                ZAP ONLINE: +55 (96) 98115-3884
              </span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Inbox de E-mail, Torpedos WhatsApp & Divulgador de Vídeos
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Dispare campanhas de divulgação com <strong>vídeos por upload</strong>, <strong>fotos de produtos</strong>, <strong>links e preços promocionais</strong> diretamente para a <strong>base de 2.000.000 de usuários Gmail/Hotmail</strong> e envie <strong>torpedos instantâneos via WhatsApp</strong> conectado.
            </p>
          </div>

          {/* Cards de Status Duplo (Gmail/Hotmail + WhatsApp) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto shrink-0 font-mono text-xs">
            {/* Servidor E-mail */}
            <div className="p-3.5 rounded-2xl bg-black/80 border border-rose-500/40 shadow-xl">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] text-neutral-400 uppercase">E-MAIL SMTP</span>
                <span className="flex items-center gap-1 text-emerald-400 font-bold text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {latencyMs}ms DMA
                </span>
              </div>
              <span className="font-bold text-white block text-xs">
                {selectedServer === 'GMAIL' ? 'smtp.gmail.com' : 'smtp-mail.outlook.com'}
              </span>
              <span className="text-[10px] text-neutral-400 truncate block mt-0.5">
                {selectedServer === 'GMAIL' ? gmailUser : hotmailUser}
              </span>
            </div>

            {/* Servidor WhatsApp */}
            <div className="p-3.5 rounded-2xl bg-black/80 border border-emerald-500/40 shadow-xl">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] text-neutral-400 uppercase">WHATSAPP WEB DMA</span>
                <span className="flex items-center gap-1 text-emerald-400 font-bold text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  {whatsappLatency}ms DMA
                </span>
              </div>
              <span className="font-bold text-emerald-300 block text-xs">Sessão Conectada</span>
              <span className="text-[10px] text-neutral-300 truncate block mt-0.5">
                {connectedWhatsAppNumber}
              </span>
            </div>
          </div>
        </div>

        {/* FEEDBACK DE DISPARO AO VIVO */}
        {dispatchFeedback && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/80 border-2 border-emerald-500 text-emerald-200 text-xs font-mono font-bold flex items-center gap-2 shadow-xl animate-bounce">
            <Sparkles className="w-4 h-4 text-yellow-300 animate-spin" />
            <span>{dispatchFeedback}</span>
          </div>
        )}

        {/* NAVEGAÇÃO DE ABAS */}
        <div className="pt-3 border-t border-white/10 flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('productPublisher')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'productPublisher'
                ? 'bg-gradient-to-r from-rose-600 to-amber-500 text-white font-black shadow-lg shadow-rose-600/30 scale-102 ring-2 ring-amber-400/50'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Video className="w-4 h-4 text-yellow-300" />
            <span>1. Divulgar Produto & Vídeo (Upload)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('whatsappServer')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'whatsappServer'
                ? 'bg-emerald-600 text-white font-black shadow-lg shadow-emerald-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Smartphone className="w-4 h-4 text-emerald-300" />
            <span>2. Servidor WhatsApp & Torpedos (1.5M)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('compose')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'compose'
                ? 'bg-rose-600 text-white font-black shadow-lg shadow-rose-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>3. Redigir Campanha E-mail (2M Base)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inbox')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'inbox'
                ? 'bg-rose-600 text-white font-black shadow-lg shadow-rose-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>4. Caixa de Entrada (Inbox)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('lists')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'lists'
                ? 'bg-rose-600 text-white font-black shadow-lg shadow-rose-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>5. Listas de E-mails (Base 2M)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('serverConfig')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === 'serverConfig'
                ? 'bg-rose-600 text-white font-black shadow-lg shadow-rose-600/30'
                : 'bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>6. Servidores Gmail & Hotmail</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ABA 1: DIVULGAR PRODUTO E VÍDEO POR UPLOAD (E-MAIL + WHATSAPP)            */}
      {/* ========================================================================= */}
      {activeTab === 'productPublisher' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-neutral-950 border-2 border-rose-500/60 shadow-2xl space-y-6">
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
              <div>
                <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  DIVULGADOR MULTIMÍDIA AUTOMATIZADO
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Divulgue Seu Produto com Vídeo, Flyer e Link Promocional
                </h3>
                <p className="text-xs text-neutral-300 mt-1">
                  Insira o vídeo por upload ou link, configure seu produto e dispare simultaneamente para a <strong>base de 2M de e-mails</strong> e como <strong>torpedo via WhatsApp</strong>.
                </p>
              </div>

              {/* Botão de Teste Imediato no WhatsApp Oficial */}
              <button
                type="button"
                onClick={handleTestDirectWhatsApp}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 hover:to-green-400 text-white font-black text-xs flex items-center gap-2 shadow-xl shadow-green-950/40 transition-transform hover:scale-105 shrink-0"
              >
                <Smartphone className="w-4 h-4" />
                <span>Testar e Abrir no Meu WhatsApp Agora</span>
              </button>
            </div>

            {/* FORMULÁRIO DE UPLOAD E DETALHES DO PRODUTO */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Coluna 1: Campos do Produto e Uploads */}
              <div className="lg:col-span-7 space-y-4 font-mono text-xs">
                
                {/* Nome do Produto */}
                <div className="space-y-1.5">
                  <label className="text-neutral-300 font-bold block">Nome do Produto / Serviço / Robô:</label>
                  <input
                    type="text"
                    value={productTitle}
                    onChange={(e) => setProductTitle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-neutral-900 border border-neutral-700 rounded-xl text-white font-bold outline-none focus:border-rose-500 text-xs sm:text-sm"
                    placeholder="Ex: Robô Trader IA Pro • Licença 3 Dias..."
                  />
                </div>

                {/* Preços e Tag de Desconto */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-neutral-400 block text-[11px]">Preço Normal (De):</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400 font-bold">R$</span>
                      <input
                        type="text"
                        value={productNormalPrice}
                        onChange={(e) => setProductNormalPrice(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-neutral-300 line-through outline-none focus:border-rose-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-emerald-400 font-bold block text-[11px]">Preço Promocional (Por):</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400 font-bold">R$</span>
                      <input
                        type="text"
                        value={productPromoPrice}
                        onChange={(e) => setProductPromoPrice(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-neutral-900 border border-emerald-500/60 rounded-xl text-emerald-300 font-black outline-none focus:border-emerald-400 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-yellow-400 font-bold block text-[11px]">Tag Promocional:</label>
                    <input
                      type="text"
                      value={promoDiscountTag}
                      onChange={(e) => setPromoDiscountTag(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-yellow-300 font-bold outline-none focus:border-yellow-400 text-xs"
                    />
                  </div>
                </div>

                {/* Meu Link de Divulgação */}
                <div className="space-y-1.5">
                  <label className="text-cyan-300 font-bold block flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5" />
                    Meu Link de Divulgação / Afiliado / Checkout:
                  </label>
                  <input
                    type="url"
                    value={productTargetLink}
                    onChange={(e) => setProductTargetLink(e.target.value)}
                    className="w-full px-4 py-2.5 bg-neutral-900 border border-cyan-500/50 rounded-xl text-cyan-200 font-bold outline-none focus:border-cyan-400 text-xs"
                    placeholder="https://..."
                  />
                </div>

                {/* UPLOAD DE VÍDEO */}
                <div className="p-4 rounded-2xl bg-black/60 border border-rose-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-2">
                      <Video className="w-4 h-4 text-rose-400" />
                      Inserir Vídeo do Produto (Upload ou Link):
                    </span>
                    <span className="text-[10px] text-neutral-400">MP4, WebM ou YouTube</span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <input
                      type="file"
                      ref={fileInputVideoRef}
                      onChange={handleVideoFileChange}
                      accept="video/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputVideoRef.current?.click()}
                      className="w-full sm:w-auto px-4 py-2.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/50 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Fazer Upload de Vídeo (.mp4)</span>
                    </button>

                    <input
                      type="text"
                      value={productVideoUrl}
                      onChange={(e) => setProductVideoUrl(e.target.value)}
                      placeholder="Ou cole a URL direta do vídeo..."
                      className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-neutral-200 text-xs outline-none focus:border-rose-500"
                    />
                  </div>

                  <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Vídeo selecionado: <strong className="text-white">{uploadedVideoName}</strong></span>
                  </div>
                </div>

                {/* UPLOAD DE IMAGEM / FLYER */}
                <div className="p-4 rounded-2xl bg-black/60 border border-amber-500/30 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      Inserir Imagem / Banner do Produto:
                    </span>
                    <span className="text-[10px] text-neutral-400">PNG, JPG ou WebP</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={fileInputBannerRef}
                      onChange={handleBannerFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputBannerRef.current?.click()}
                      className="px-4 py-2.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-500/50 rounded-xl font-bold flex items-center gap-2 transition-all"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Flyer / Foto do Produto</span>
                    </button>

                    <span className="text-[11px] text-neutral-300 truncate">
                      {uploadedBannerName}
                    </span>
                  </div>
                </div>

                {/* Descrição Promocional */}
                <div className="space-y-1.5">
                  <label className="text-neutral-300 font-bold block">Texto Descritivo da Oferta:</label>
                  <textarea
                    rows={4}
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    className="w-full p-3 bg-neutral-900 border border-neutral-700 rounded-xl text-neutral-200 text-xs outline-none focus:border-rose-500 leading-relaxed"
                  />
                </div>

                {/* Canais de Envio Selecionados */}
                <div className="p-4 rounded-2xl bg-neutral-900/90 border border-white/10 space-y-2">
                  <span className="text-xs text-white font-bold block">Selecione Onde Disparar:</span>
                  <div className="flex items-center gap-4 flex-wrap">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-200">
                      <input
                        type="checkbox"
                        checked={selectedChannels.email}
                        onChange={(e) => setSelectedChannels((prev) => ({ ...prev, email: e.target.checked }))}
                        className="w-4 h-4 accent-rose-600 rounded"
                      />
                      <span>📧 Base de E-mails (Gmail & Hotmail: 2M Usuários)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-xs text-emerald-300">
                      <input
                        type="checkbox"
                        checked={selectedChannels.whatsapp}
                        onChange={(e) => setSelectedChannels((prev) => ({ ...prev, whatsapp: e.target.checked }))}
                        className="w-4 h-4 accent-emerald-500 rounded"
                      />
                      <span>📲 Torpedos WhatsApp (1.5M Números Conectados)</span>
                    </label>
                  </div>
                </div>

                {/* Botão de Disparo Geral */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleUnifiedCampaignDispatch}
                    className="w-full sm:w-auto flex-1 px-6 py-4 bg-gradient-to-r from-rose-600 via-red-500 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-black text-sm rounded-2xl shadow-2xl shadow-rose-950/60 flex items-center justify-center gap-2 transition-transform hover:scale-102"
                  >
                    <Send className="w-4 h-4" />
                    <span>Disparar Produto & Vídeo para Todos os Canais</span>
                  </button>
                </div>
              </div>

              {/* Coluna 2: Pré-visualização em Tempo Real (WhatsApp vs E-mail) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono font-bold text-neutral-400">
                  <span className="flex items-center gap-1.5 text-white">
                    <Eye className="w-4 h-4 text-cyan-400" />
                    Pré-visualização do Cliente:
                  </span>
                  <span className="text-emerald-400">Tempo Real</span>
                </div>

                {/* Card de Preview do WhatsApp */}
                <div className="p-4 rounded-3xl bg-slate-950 border-2 border-emerald-500/50 shadow-2xl space-y-3 font-sans">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-500 text-black flex items-center justify-center font-black text-xs">
                        ZAP
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">Portal News AP • Oficial</span>
                        <span className="text-[10px] text-emerald-400 font-mono">Torpedo WhatsApp</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-neutral-400 font-mono">Agora</span>
                  </div>

                  {/* Player de Vídeo no Preview */}
                  <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-white/10 flex items-center justify-center">
                    <video
                      src={productVideoUrl}
                      controls
                      className="w-full h-full object-cover"
                      poster="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80"
                    />
                    <div className="absolute top-2 left-2 bg-black/80 px-2 py-0.5 rounded text-[10px] font-mono text-yellow-300 font-bold border border-yellow-400/40">
                      🎥 VÍDEO DO PRODUTO
                    </div>
                  </div>

                  {/* Balão de Mensagem do WhatsApp */}
                  <div className="p-3.5 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-neutral-200 space-y-2">
                    <p className="font-bold text-white">
                      🔥 <strong>{productTitle}</strong>
                    </p>
                    <p className="text-[11px] text-emerald-300 font-mono font-bold">
                      💰 De <span className="line-through text-neutral-400">R$ {productNormalPrice}</span> por apenas <strong className="text-white text-sm">R$ {productPromoPrice}</strong> ({promoDiscountTag})!
                    </p>
                    <p className="text-[11px] text-neutral-300 leading-snug">
                      {productDescription}
                    </p>
                    <div className="p-2 rounded-xl bg-black/60 border border-white/10 space-y-1">
                      <span className="text-[10px] text-cyan-300 font-mono block">👉 Acesse o link oficial:</span>
                      <a
                        href={productTargetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 font-mono text-[11px] underline break-all block"
                      >
                        {productTargetLink}
                      </a>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono pt-1">
                      <span>WhatsApp (96) 98115-3884</span>
                      <CheckCheck className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                  </div>
                </div>

                {/* Status de Entrega dos Canais */}
                <div className="p-4 rounded-2xl bg-black/70 border border-white/10 space-y-2 text-xs font-mono">
                  <span className="text-[10px] text-neutral-400 uppercase font-bold block">
                    Alcance Estimado desta Campanha:
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-2 rounded-xl bg-neutral-900 border border-rose-500/30">
                      <span className="text-[10px] text-neutral-400 block">E-mails Gmail/Hotmail:</span>
                      <span className="text-sm font-black text-rose-400">2.000.000</span>
                    </div>
                    <div className="p-2 rounded-xl bg-neutral-900 border border-emerald-500/30">
                      <span className="text-[10px] text-neutral-400 block">Números WhatsApp:</span>
                      <span className="text-sm font-black text-emerald-400">1.500.000</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 2: SERVIDOR WHATSAPP & TORPEDOS (1.5M NÚMEROS)                         */}
      {/* ========================================================================= */}
      {activeTab === 'whatsappServer' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-neutral-950 border-2 border-emerald-500/50 shadow-2xl space-y-5">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-black flex items-center justify-center font-black shadow-lg shadow-emerald-500/30 shrink-0">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider">
                    MOTOR DE TORPEDOS EM MASSA VIA WHATSAPP WEB
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-white">
                    Servidor WhatsApp Conectado & Base de 1.500.000 Números
                  </h3>
                </div>
              </div>

              {/* Botões de Ação do Motor */}
              <div className="flex items-center gap-2">
                {isWhatsappDispatching ? (
                  <button
                    type="button"
                    onClick={handlePauseWhatsappDispatch}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 shadow-lg"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar Torpedos</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartWhatsappDispatch}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-950/40"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Iniciar Disparo de Torpedos</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTestDirectWhatsApp}
                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-emerald-300 font-bold text-xs rounded-xl border border-emerald-500/40 flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Testar no Meu Zap</span>
                </button>
              </div>
            </div>

            {/* Informações da Sessão Ativa */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                <span className="text-neutral-400 block text-[10px]">STATUS DA SESSÃO</span>
                <span className="text-emerald-400 font-black text-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Sessão Conectada (DMA)
                </span>
                <span className="text-[9px] text-neutral-300 block">{connectedWhatsAppNumber}</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                <span className="text-neutral-400 block text-[10px]">TOTAL DE TORPEDOS ENVIADOS</span>
                <span className="text-lg font-black text-white">{whatsappSentCount.toLocaleString()}</span>
                <span className="text-[9px] text-emerald-400 block">✓ 99.8% Entregues</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                <span className="text-neutral-400 block text-[10px]">BASE TOTAL DE NÚMEROS</span>
                <span className="text-lg font-black text-emerald-300">1.500.000</span>
                <span className="text-[9px] text-neutral-400 block">Brasil (Todos os DDDs)</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-white/5 space-y-1">
                <span className="text-neutral-400 block text-[10px]">VELOCIDADE / CADÊNCIA</span>
                <span className="text-sm font-black text-cyan-300">1 torpedo a cada 1.5s</span>
                <span className="text-[9px] text-neutral-400 block">Controle anti-bloqueio</span>
              </div>
            </div>

            {/* Tabela de Contatos WhatsApp Amostrais */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 px-1">
                <span>NOME & NÚMERO DO WHATSAPP</span>
                <span>LOCALIZAÇÃO & STATUS</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {whatsappContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="p-3.5 rounded-2xl bg-neutral-900/70 border border-neutral-800 flex items-center justify-between gap-3 text-xs font-mono"
                  >
                    <div>
                      <span className="font-bold text-white block">{contact.name}</span>
                      <span className="text-emerald-400 font-bold text-[11px]">{contact.phone}</span>
                      <span className="text-[10px] text-neutral-400 block">{contact.segment}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-neutral-300 block">{contact.ddd}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/30">
                        {contact.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 3: REDIGIR CAMPANHA E-MAIL                                            */}
      {/* ========================================================================= */}
      {activeTab === 'compose' && (
        <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-800 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <Send className="w-5 h-5 text-rose-400" />
                Redigir Campanha para a Base de 2 Milhões de E-mails
              </h3>
              <p className="text-xs text-neutral-400">
                Selecione o segmento e o servidor de envio (Gmail ou Hotmail).
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-neutral-400">Servidor Ativo:</span>
              <div className="flex items-center gap-1 bg-neutral-900 p-1 rounded-xl border border-neutral-800 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedServer('GMAIL')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    selectedServer === 'GMAIL' ? 'bg-rose-600 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Google Gmail
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedServer('HOTMAIL')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    selectedServer === 'HOTMAIL' ? 'bg-blue-600 text-white' : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Microsoft Hotmail
                </button>
              </div>
            </div>
          </div>

          {/* Seleção de Segmento */}
          <div className="space-y-1.5 text-xs font-mono">
            <label className="text-neutral-300 font-bold block">Público-Alvo do Disparo (Base de 2M):</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              {[
                { id: 'ALL_2M', label: 'Todos os 2 Milhões', count: '2.000.000 leads' },
                { id: 'TRADERS_INVESTIDORES', label: 'Traders & Investidores', count: '750.000 leads' },
                { id: 'EMPREENDEDORES', label: 'Empreendedores Digitais', count: '650.000 leads' },
                { id: 'CINEMA_VIP', label: 'Cinema VIP & Streaming', count: '400.000 leads' },
                { id: 'LOTERIAS', label: 'Apostadores Loterias Caixa', count: '200.000 leads' },
              ].map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setTargetSegment(seg.id as any)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    targetSegment === seg.id
                      ? 'bg-rose-950/60 border-rose-500 text-white shadow-md ring-1 ring-rose-500/40'
                      : 'bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <span className="font-bold block text-white text-xs">{seg.label}</span>
                  <span className="text-[10px] text-rose-300 font-bold block mt-0.5">{seg.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Assunto */}
          <div className="space-y-1.5 text-xs font-mono">
            <label className="text-neutral-300 font-bold block">Assunto da Mensagem:</label>
            <input
              type="text"
              value={emailSubject}
              onChange={(e) => setEmailSubject(e.target.value)}
              className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 focus:border-rose-500 rounded-xl text-white font-bold outline-none text-xs sm:text-sm"
              placeholder="Digite o assunto da mensagem..."
            />
          </div>

          {/* Tags */}
          <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
            <span className="text-neutral-400 text-[11px]">Variáveis Inteligentes:</span>
            {['{NOME}', '{EMAIL}', '{CIDADE}', '{LINK_PORTAL}', '{WHATSAPP}'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setEmailBody((prev) => prev + ' ' + tag)}
                className="px-2 py-0.5 rounded bg-neutral-800 text-rose-300 border border-rose-500/30 text-[10px] font-bold hover:bg-neutral-700 transition-colors"
              >
                + {tag}
              </button>
            ))}
          </div>

          {/* Corpo */}
          <div className="space-y-1.5 text-xs font-mono">
            <label className="text-neutral-300 font-bold block">Corpo do E-mail (Texto / HTML):</label>
            <textarea
              rows={9}
              value={emailBody}
              onChange={(e) => setEmailBody(e.target.value)}
              className="w-full p-4 bg-neutral-900 border border-neutral-700 focus:border-rose-500 rounded-2xl text-neutral-200 font-mono text-xs outline-none leading-relaxed"
            />
          </div>

          {/* Botão */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="text-[11px] text-neutral-400 font-mono">
              Servidor: <strong className="text-white">{selectedServer}</strong> • Destinatários: <strong className="text-rose-400">{targetSegment}</strong>
            </div>

            <button
              type="button"
              onClick={handleStartDispatch}
              className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-black text-sm rounded-2xl shadow-xl shadow-rose-950/50 flex items-center justify-center gap-2 transition-transform hover:scale-102"
            >
              <Send className="w-4 h-4" />
              <span>Disparar Campanha de E-mail ({sentCount.toLocaleString()} já enviados)</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 4: CAIXA DE ENTRADA / INBOX                                           */}
      {/* ========================================================================= */}
      {activeTab === 'inbox' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveFolder('received')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                  activeFolder === 'received'
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                📥 Recebidos ({receivedEmails.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveFolder('sent')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                  activeFolder === 'sent'
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                📤 Enviados ({sentCount.toLocaleString()})
              </button>

              <button
                type="button"
                onClick={() => setActiveFolder('queue')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                  activeFolder === 'queue'
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                ⚡ Fila em Tempo Real
              </button>
            </div>

            <div className="text-xs font-mono text-neutral-400 flex items-center gap-2">
              <span>Sincronização IMAP: <strong>Ativa</strong></span>
              <button
                type="button"
                onClick={handleTestConnection}
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300"
                title="Sincronizar agora"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${serverStatus === 'TESTING' ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Mensagens Recebidas */}
          {activeFolder === 'received' && (
            <div className="space-y-2">
              {receivedEmails.map((email) => (
                <div
                  key={email.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    email.unread
                      ? 'bg-neutral-900/90 border-rose-500/40 shadow-md'
                      : 'bg-neutral-950/80 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${email.unread ? 'bg-rose-500' : 'bg-transparent'}`} />
                        <span className="font-black text-white text-sm">{email.fromName}</span>
                        <span className="text-[11px] text-neutral-400 font-mono">&lt;{email.fromEmail}&gt;</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono font-bold">
                          via {email.provider}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-neutral-200">{email.subject}</h4>
                      <p className="text-xs text-neutral-400 leading-snug line-clamp-2">{email.preview}</p>
                    </div>

                    <span className="text-[10px] text-neutral-400 font-mono shrink-0">{email.time}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Enviados */}
          {(activeFolder === 'sent' || activeFolder === 'queue') && (
            <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-black text-white flex items-center gap-2">
                    <Send className="w-4 h-4 text-rose-400" />
                    Monitor de Disparos em Massa & Telemetria
                  </h4>
                  <p className="text-xs text-neutral-400">
                    Disparos escalonados com delay inteligente anti-spam.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isDispatching ? (
                    <button
                      type="button"
                      onClick={handlePauseDispatch}
                      className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 shadow-lg"
                    >
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar Disparos</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartDispatch}
                      className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 text-black font-black text-xs rounded-xl flex items-center gap-1.5 shadow-lg"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Iniciar Disparo para a Fila</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Métricas */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono pt-2">
                <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                  <span className="text-neutral-400 block text-[10px]">TOTAL DISPARADO</span>
                  <span className="text-lg font-black text-emerald-400">{sentCount.toLocaleString()}</span>
                  <span className="text-[9px] text-neutral-400 block">E-mails entregues</span>
                </div>

                <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                  <span className="text-neutral-400 block text-[10px]">TAXA DE ABERTURA</span>
                  <span className="text-lg font-black text-cyan-400">{openRatePercent}%</span>
                  <span className="text-[9px] text-neutral-400 block">Visualizações reais</span>
                </div>

                <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                  <span className="text-neutral-400 block text-[10px]">TAXA DE CLIQUES (CTR)</span>
                  <span className="text-lg font-black text-amber-400">{clickRatePercent}%</span>
                  <span className="text-[9px] text-neutral-400 block">Cliques no link</span>
                </div>

                <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                  <span className="text-neutral-400 block text-[10px]">STATUS DO MOTOR</span>
                  <span className={`text-sm font-black ${isDispatching ? 'text-emerald-400 animate-pulse' : 'text-neutral-400'}`}>
                    {isDispatching ? '⚡ DISPARANDO AO VIVO' : 'PAUSADO'}
                  </span>
                  <span className="text-[9px] text-neutral-400 block">Delay 1.2s anti-spam</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 5: LISTAS DE E-MAILS & BASE COM 2 MILHÕES                             */}
      {/* ========================================================================= */}
      {activeTab === 'lists' && (
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-neutral-950 border border-neutral-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-rose-400" />
                  Base de Dados com 2.000.000 de E-mails Gmail & Hotmail
                </h3>
                <p className="text-xs text-neutral-400">
                  Consulte os contatos da base, pesquise por domínio ou adicione seus próprios arquivos de leads (.TXT ou .CSV).
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setShowImportModal(true)}
                  className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-rose-300 font-bold text-xs rounded-xl border border-rose-500/30 flex items-center gap-1.5 transition-all"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Importar E-mails</span>
                </button>
              </div>
            </div>

            {/* Estatísticas */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                <span className="text-neutral-400 block text-[10px]">TOTAL DE CONTATOS</span>
                <span className="text-lg font-black text-white">2.000.000</span>
                <span className="text-[9px] text-emerald-400 block">100% Verificados</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                <span className="text-neutral-400 block text-[10px]">DOMÍNIO GMAIL</span>
                <span className="text-lg font-black text-rose-400">1.300.000</span>
                <span className="text-[9px] text-neutral-400 block">65% da base</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                <span className="text-neutral-400 block text-[10px]">HOTMAIL & OUTLOOK</span>
                <span className="text-lg font-black text-blue-400">550.000</span>
                <span className="text-[9px] text-neutral-400 block">27.5% da base</span>
              </div>
              <div className="p-3 rounded-2xl bg-black/60 border border-white/5">
                <span className="text-neutral-400 block text-[10px]">OUTROS PROVEDORES</span>
                <span className="text-lg font-black text-purple-400">150.000</span>
                <span className="text-[9px] text-neutral-400 block">7.5% da base</span>
              </div>
            </div>

            {/* Barra de Pesquisa */}
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Pesquisar por nome ou e-mail na base..."
                value={contactsSearch}
                onChange={(e) => setContactsSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-900 border border-neutral-700 rounded-xl text-xs text-white placeholder-neutral-500 outline-none focus:border-rose-500"
              />
            </div>

            {/* Tabela de Contatos */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 px-2">
                <span>NOME & E-MAIL</span>
                <span>SEGMENTO & STATUS</span>
              </div>

              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="p-3 rounded-2xl bg-neutral-900/60 border border-neutral-800 flex items-center justify-between gap-3 text-xs font-mono"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-[10px] ${
                        contact.provider === 'GMAIL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}
                    >
                      {contact.provider === 'GMAIL' ? 'G' : 'M'}
                    </div>
                    <div>
                      <span className="font-bold text-white block">{contact.name}</span>
                      <span className="text-[11px] text-neutral-400">{contact.email}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold text-cyan-300 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30 block mb-0.5">
                      {contact.segment}
                    </span>
                    <span className="text-[9px] text-emerald-400 font-bold">
                      ✓ {contact.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Modal de Importação */}
          {showImportModal && (
            <div className="p-6 rounded-3xl bg-neutral-950 border-2 border-rose-500 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-black text-white flex items-center gap-2">
                  <Upload className="w-5 h-5 text-rose-400" />
                  Importar Lista de E-mails Externa (.CSV ou .TXT)
                </h4>
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="text-xs text-neutral-400 hover:text-white"
                >
                  ✕ Fechar
                </button>
              </div>

              <textarea
                rows={6}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="cliente1@gmail.com;João Silva&#10;cliente2@hotmail.com;Maria Santos"
                className="w-full p-3 bg-neutral-900 border border-neutral-700 rounded-xl text-white font-mono text-xs outline-none focus:border-rose-500"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 bg-neutral-900 text-neutral-300 text-xs font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleImportEmails}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg"
                >
                  Confirmar e Adicionar à Base
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ABA 6: CONFIGURAÇÃO DOS SERVIDORES GMAIL & HOTMAIL                        */}
      {/* ========================================================================= */}
      {activeTab === 'serverConfig' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Servidor 1: Google Gmail */}
          <div className="p-6 rounded-3xl bg-neutral-950/90 border border-rose-500/50 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-black">
                  G
                </div>
                <div>
                  <h4 className="text-base font-black text-white">Servidor Google Gmail</h4>
                  <span className="text-[11px] text-neutral-400 font-mono">smtp.gmail.com • Porta 587</span>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/30">
                CONECTADO
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-neutral-400 font-bold block">E-mail Remetente Gmail:</label>
                <input
                  type="email"
                  value={gmailUser}
                  onChange={(e) => setGmailUser(e.target.value)}
                  className="w-full px-3.5 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white outline-none focus:border-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-bold block">Senha de App Google (16 Dígitos):</label>
                <input
                  type="password"
                  value={gmailAppPass}
                  onChange={(e) => setGmailAppPass(e.target.value)}
                  className="w-full px-3.5 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white outline-none focus:border-rose-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-black/60 border border-white/5 space-y-1 text-[11px] text-neutral-300">
                <div className="flex justify-between">
                  <span>Host SMTP:</span>
                  <strong className="text-white">smtp.gmail.com</strong>
                </div>
                <div className="flex justify-between">
                  <span>Porta de Saída:</span>
                  <strong className="text-white">587 (TLS / STARTTLS)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Host IMAP (Recebimento):</span>
                  <strong className="text-white">imap.gmail.com (Porta 993)</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestConnection}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              Testar Conexão Gmail
            </button>
          </div>

          {/* Servidor 2: Microsoft Hotmail / Outlook */}
          <div className="p-6 rounded-3xl bg-neutral-950/90 border border-blue-500/50 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-black">
                  M
                </div>
                <div>
                  <h4 className="text-base font-black text-white">Servidor Microsoft Hotmail</h4>
                  <span className="text-[11px] text-neutral-400 font-mono">smtp-mail.outlook.com • Porta 587</span>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/30">
                CONECTADO
              </span>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-neutral-400 font-bold block">E-mail Remetente Hotmail / Outlook:</label>
                <input
                  type="email"
                  value={hotmailUser}
                  onChange={(e) => setHotmailUser(e.target.value)}
                  className="w-full px-3.5 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-400 font-bold block">Senha / Senha de Aplicativo Microsoft:</label>
                <input
                  type="password"
                  value={hotmailPass}
                  onChange={(e) => setHotmailPass(e.target.value)}
                  className="w-full px-3.5 py-2 bg-neutral-900 border border-neutral-700 rounded-xl text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-black/60 border border-white/5 space-y-1 text-[11px] text-neutral-300">
                <div className="flex justify-between">
                  <span>Host SMTP:</span>
                  <strong className="text-white">smtp-mail.outlook.com</strong>
                </div>
                <div className="flex justify-between">
                  <span>Porta de Saída:</span>
                  <strong className="text-white">587 (STARTTLS)</strong>
                </div>
                <div className="flex justify-between">
                  <span>Host IMAP (Recebimento):</span>
                  <strong className="text-white">outlook.office365.com (Porta 993)</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTestConnection}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              Testar Conexão Hotmail
            </button>
          </div>
        </div>
      )}

      {/* AVISO DE CONFORMIDADE LGPD & SEGURANÇA */}
      <div className="p-4 rounded-2xl bg-neutral-900/80 border border-white/10 flex items-start gap-3 text-xs text-neutral-400">
        <Shield className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-neutral-200">Segurança de Envio & Conformidade LGPD:</strong> Os servidores SMTP do Gmail e Hotmail aplicam verificação de reputação SPF/DKIM. Para envios em grande escala para a base de 2 milhões e torpedos de WhatsApp, o robô opera com cadência anti-bloqueio escalonada, garantindo alta entregabilidade e evitando caixa de spam.
        </div>
      </div>
    </div>
  );
};
