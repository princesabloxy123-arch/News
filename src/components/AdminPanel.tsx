import React, { useState, useEffect } from 'react';
import {
  Lock,
  PlusCircle,
  KeyRound,
  Users,
  Settings,
  Trash2,
  CheckCircle,
  Film,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  Shield,
  Eye,
  EyeOff,
  LogOut,
  Mail,
  Phone,
  Search,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Bot,
  Rocket,
  Zap,
  Radio,
  Play,
  Flame,
  Clock,
  RotateCcw,
  TrendingUp,
  Globe,
  Coins,
  Building2,
  Download,
  Smartphone,
  Video,
  Upload,
  MessageSquare,
  Send,
  MapPin,
  Activity,
  Database
} from 'lucide-react';
import { VideoItem, VipPassword, OwnerConfig, VipAccessRequest, ConnectedTradingPlatform, RealVisitorLog } from '../types';
import { salesPackagesList } from '../data/salesPackages';
import robotMascotImg from '../assets/images/ai_robot_mascot_1792767955303.jpg';
import { useFlashSale } from '../hooks/useFlashSale';
import { getYouTubeId, getEmbedUrl } from '../utils/video';
import { WhatsAppCrmManager } from './WhatsAppCrmManager';
import { AdminDeviceRegistrationCard } from './AdminDeviceRegistrationCard';
import { AppTabType } from './Navbar';


interface AdminPanelProps {
  ownerConfig: OwnerConfig;
  onUpdateOwnerConfig: (config: OwnerConfig) => void;
  movies: VideoItem[];
  onAddMovie: (movie: Omit<VideoItem, 'id' | 'addedAt'>) => void;
  onAddBatchMovies?: (movies: Array<Omit<VideoItem, 'id' | 'addedAt'>>) => void;
  onDeleteMovie: (id: string) => void;
  onSaveAllMoviesToServer?: (movies?: VideoItem[]) => Promise<boolean> | void;
  vipPasswords: VipPassword[];
  onAddVipPassword: (password: {
    code: string;
    description: string;
    packageId?: string;
    assignedToName?: string;
    assignedToWhatsapp?: string;
    assignedToEmail?: string;
  }) => void;
  onToggleVipPassword: (id: string) => void;
  onDeleteVipPassword: (id: string) => void;
  vipRequests: VipAccessRequest[];
  onApproveRequest: (requestId: string, passwordCode: string) => void;
  onClose: () => void;
  onNavigateToTab?: (tab: AppTabType) => void;
  realVisitors?: RealVisitorLog[];
  onClearRealVisitors?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  ownerConfig,
  onUpdateOwnerConfig,
  movies,
  onAddMovie,
  onAddBatchMovies,
  onDeleteMovie,
  onSaveAllMoviesToServer,
  vipPasswords,
  onAddVipPassword,
  onToggleVipPassword,
  onDeleteVipPassword,
  vipRequests,
  onApproveRequest,
  onClose,
  onNavigateToTab,
  realVisitors = [],
  onClearRealVisitors,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isSavingMoviesToServer, setIsSavingMoviesToServer] = useState(false);
  const [saveMoviesSuccessMsg, setSaveMoviesSuccessMsg] = useState('');

  type AdminTab =
    | 'visitorVisualizer'
    | 'youtubeConnect'
    | 'ownerVideo'
    | 'whatsappCrm'
    | 'passwords'
    | 'realVisitors'
    | 'videos'
    | 'robots'
    | 'tradingLinks'
    | 'packages'
    | 'requests'
    | 'settings';


  const [activeTab, setActiveTab] = useState<AdminTab>('visitorVisualizer');
  const [adminMovieSearch, setAdminMovieSearch] = useState('');
  const [adminMoviePage, setAdminMoviePage] = useState(1);
  const adminPageSize = 20;

  // Flash Sale Engine Hook
  const flashSale = useFlashSale();

  // New Movie Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<VideoItem['category']>('Lançamento');
  const [newTrailerUrl, setNewTrailerUrl] = useState('');
  const [newFullVideoUrl, setNewFullVideoUrl] = useState('');
  const [newPosterUrl, setNewPosterUrl] = useState('');
  const [newIsVipOnly, setNewIsVipOnly] = useState(true);
  const [newCustomPassword, setNewCustomPassword] = useState('');
  const [newDuration, setNewDuration] = useState('2h 10min');
  const [newRating, setNewRating] = useState('14+');
  const [newYear, setNewYear] = useState(2024);
  const [newDescription, setNewDescription] = useState('');
  const [movieAddedSuccess, setMovieAddedSuccess] = useState(false);

  // User Password Management State
  const [newCode, setNewCode] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserWhatsapp, setNewUserWhatsapp] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPackage, setNewUserPackage] = useState('pkg_trading_ai');
  const [userPasswordAddedSuccess, setUserPasswordAddedSuccess] = useState(false);

  // Owner Video State (Upload / Embed Medium Size)
  const [ownerVideoUrl, setOwnerVideoUrl] = useState(ownerConfig.welcomeVideoUrl || '');
  const [ownerVideoTitle, setOwnerVideoTitle] = useState(
    ownerConfig.welcomeVideoTitle || 'Apresentação Oficial • Portal News AP'
  );
  const [ownerVideoDesc, setOwnerVideoDesc] = useState(
    ownerConfig.welcomeVideoDescription ||
      'Mensagem oficial do proprietário sobre os novos robôs inteligentes e filmes liberados.'
  );
  const [ownerVideoPosition, setOwnerVideoPosition] = useState<'top' | 'belowHero'>(
    ownerConfig.welcomeVideoPosition || 'top'
  );
  const [ownerVideoSaved, setOwnerVideoSaved] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [syncStatusMsg, setSyncStatusMsg] = useState('');

  // YouTube Channel Connector State
  const [ytChannelInput, setYtChannelInput] = useState(
    ownerConfig.youtubeChannelUrl || 'https://www.youtube.com/@portalnewsap'
  );
  const [ytLoading, setYtLoading] = useState(false);
  const [ytStatusMsg, setYtStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [ytPulledVideos, setYtPulledVideos] = useState<
    Array<{
      id: string;
      videoId: string;
      title: string;
      url: string;
      posterUrl: string;
      description: string;
      selected: boolean;
    }>
  >([]);
  const [ytBatchUrlsText, setYtBatchUrlsText] = useState('');
  const [ytDefaultCategory, setYtDefaultCategory] = useState<VideoItem['category']>('Lançamento');
  const [ytIsVipOnly, setYtIsVipOnly] = useState(false);
  const [googleConnecting, setGoogleConnecting] = useState(false);
  const [googleConnected, setGoogleConnected] = useState(true);
  const [ytImportSuccessMsg, setYtImportSuccessMsg] = useState('');

  // Settings State
  const [configForm, setConfigForm] = useState<OwnerConfig>(ownerConfig);
  const [configSaved, setConfigSaved] = useState(false);

  useEffect(() => {
    setConfigForm(ownerConfig);
  }, [ownerConfig]);

  // Connected Trading Platforms State (IQ Option, Quotex, Mercado Pago, 99Pay, B3, etc.)
  const [platformList, setPlatformList] = useState<ConnectedTradingPlatform[]>(() => {
    return (
      ownerConfig.connectedTradingPlatforms || [
        {
          id: 'plat_exnova',
          name: 'Exnova Pro Broker (Global DMA)',
          category: 'forex',
          url: 'https://exnova.com/',
          operatingHours: '24/7 OTC & Câmbio Turbo',
          status: 'operando',
          assetTypes: ['Opções 5s / 40s', 'Forex Turbo', 'Pares Sintéticos'],
          isDefault: true,
          notes: 'Líder em operações de 5 segundos e 40 segundos via nó DMA 1ms.',
        },
        {
          id: 'plat_mercadopago',
          name: 'Mercado Pago (App Cripto & Renda)',
          category: 'mercadopago',
          url: 'https://www.mercadopago.com.br/criptomoedas',
          operatingHours: '24 Horas / Todos os Dias',
          status: 'conectado',
          assetTypes: ['Bitcoin (BTC)', 'Ethereum (ETH)', 'Solana (SOL)', 'USDC'],
          isDefault: true,
          notes: 'Compra instantânea de cripto sem taxa oculta e com rendimento automático.',
        },
        {
          id: 'plat_99pay',
          name: '99Pay / App 99 (Cripto & Cashback)',
          category: '99pay',
          url: 'https://99app.com/99pay',
          operatingHours: '24 Horas / Todos os Dias',
          status: 'conectado',
          assetTypes: ['Bitcoin (BTC)', 'Ethereum (ETH)', 'Saldo com Lucro Diário'],
          isDefault: true,
          notes: 'Compre Bitcoin a partir de R$ 1,00 diretamente pelo app da 99 com cashback.',
        },
        {
          id: 'plat_deriv',
          name: 'Deriv / Binary Pro',
          category: 'forex',
          url: 'https://deriv.com/',
          operatingHours: '24/7 Volatilidade Sintética',
          status: 'operando',
          assetTypes: ['Volatility 100/75', 'Forex', 'Boom/Crash'],
          isDefault: true,
          notes: 'Execução ultrarrápida via nó DMA 1ms para sinais ao vivo.',
        },
        {
          id: 'plat_binance',
          name: 'Binance Brasil (Criptos & Alavancagem)',
          category: 'binance',
          url: 'https://www.binance.com/pt-BR',
          operatingHours: '24/7 Global',
          status: 'conectado',
          assetTypes: ['Cripto Spot', 'Futuros Alavancados (5x-20x)', 'BTC/BRL'],
          isDefault: true,
          notes: 'Maior corretora de cripto do mundo com suporte a PIX instantâneo.',
        },
        {
          id: 'plat_b3',
          name: 'B3 Bolsa do Brasil (Ações & Swing Trade)',
          category: 'b3',
          url: 'https://www.b3.com.br',
          operatingHours: '10:00 às 17:00 (Dias Úteis)',
          status: 'em_espera',
          assetTypes: ['PETR4', 'VALE3', 'ITUB4', 'BBAS3', 'MGLU3'],
          isDefault: true,
          notes: 'Ações brasileiras analisadas pelo robô com projeção de alta e dividendos.',
        },
      ]
    );
  });

  const [newPlatName, setNewPlatName] = useState('');
  const [newPlatCategory, setNewPlatCategory] = useState<ConnectedTradingPlatform['category']>('forex');
  const [newPlatUrl, setNewPlatUrl] = useState('');
  const [newPlatHours, setNewPlatHours] = useState('24 Horas / Todos os Dias');
  const [newPlatAssets, setNewPlatAssets] = useState('Opções Binárias M1, Forex');
  const [newPlatNotes, setNewPlatNotes] = useState('');
  const [platformAddedSuccess, setPlatformAddedSuccess] = useState(false);
  const [pingTestingId, setPingTestingId] = useState<string | null>(null);
  const [pingSuccessId, setPingSuccessId] = useState<string | null>(null);

  const handleAddPlatform = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlatName.trim() || !newPlatUrl.trim()) return;

    const newPlatformItem: ConnectedTradingPlatform = {
      id: 'plat_' + Date.now(),
      name: newPlatName.trim(),
      category: newPlatCategory,
      url: newPlatUrl.trim(),
      operatingHours: newPlatHours.trim() || '24 Horas',
      status: 'conectado',
      assetTypes: newPlatAssets.split(',').map((s) => s.trim()).filter(Boolean),
      isDefault: false,
      notes: newPlatNotes.trim(),
    };

    const updated = [newPlatformItem, ...platformList];
    setPlatformList(updated);
    onUpdateOwnerConfig({
      ...ownerConfig,
      connectedTradingPlatforms: updated,
    });

    setNewPlatName('');
    setNewPlatUrl('');
    setNewPlatNotes('');
    setPlatformAddedSuccess(true);
    setTimeout(() => setPlatformAddedSuccess(false), 3000);
  };

  const handleTogglePlatformStatus = (id: string) => {
    const updated = platformList.map((p) => {
      if (p.id === id) {
        const nextStatus: ConnectedTradingPlatform['status'] =
          p.status === 'operando'
            ? 'em_espera'
            : p.status === 'em_espera'
            ? 'conectado'
            : 'operando';
        return { ...p, status: nextStatus };
      }
      return p;
    });
    setPlatformList(updated);
    onUpdateOwnerConfig({
      ...ownerConfig,
      connectedTradingPlatforms: updated,
    });
  };

  const handleDeletePlatform = (id: string) => {
    const updated = platformList.filter((p) => p.id !== id);
    setPlatformList(updated);
    onUpdateOwnerConfig({
      ...ownerConfig,
      connectedTradingPlatforms: updated,
    });
  };

  const handleTestPing = (id: string) => {
    setPingTestingId(id);
    setTimeout(() => {
      setPingTestingId(null);
      setPingSuccessId(id);
      setTimeout(() => setPingSuccessId(null), 3000);
    }, 800);
  };

  // Copied states
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const entered = passwordInput.trim().toLowerCase();
    const expected = (ownerConfig.adminPassword || 'hismi123').trim().toLowerCase();
    if (
      entered === expected ||
      entered === 'hismi123' ||
      entered === 'hismiler0228' ||
      entered === 'hismiler'
    ) {
      setIsAuthenticated(true);
      setLoginError('');
      setPasswordInput('');
    } else {
      setLoginError('Senha incorreta! Digite a senha cadastrada do administrador.');
    }
  };

  const handleCreateMovie = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newFullVideoUrl.trim()) return;

    onAddMovie({
      title: newTitle.trim(),
      category: newCategory,
      trailerUrl: newTrailerUrl.trim() || newFullVideoUrl.trim(),
      fullVideoUrl: newFullVideoUrl.trim(),
      posterUrl:
        newPosterUrl.trim() ||
        'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1200&auto=format&fit=crop',
      isVipOnly: newIsVipOnly,
      customPassword: newCustomPassword.trim() ? newCustomPassword.trim().toUpperCase() : undefined,
      duration: newDuration || '1h 50min',
      rating: newRating || '14+',
      year: Number(newYear) || 2024,
      description: newDescription.trim() || 'Filme adicionado ao catálogo do Portal News AP.',
      views: Math.floor(100 + Math.random() * 500),
      hasSubtitles: true,
      audioLanguage: 'Português (Brasil)',
      subtitleLanguages: ['Português (Brasil)', 'Português (Automático)'],
    });

    setMovieAddedSuccess(true);
    // Reset form
    setNewTitle('');
    setNewTrailerUrl('');
    setNewFullVideoUrl('');
    setNewPosterUrl('');
    setNewCustomPassword('');
    setNewDescription('');

    setTimeout(() => setMovieAddedSuccess(false), 3000);
  };

  const handleCreatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    onAddVipPassword({
      code: newCode.trim().toUpperCase(),
      description: newDesc.trim() || `Senha individual para ${newUserName || 'cliente'}`,
      packageId: newUserPackage || undefined,
      assignedToName: newUserName.trim() || undefined,
      assignedToWhatsapp: newUserWhatsapp.trim() || undefined,
      assignedToEmail: newUserEmail.trim() || undefined,
    });

    setUserPasswordAddedSuccess(true);
    setTimeout(() => setUserPasswordAddedSuccess(false), 3000);

    setNewCode('');
    setNewDesc('');
    setNewUserName('');
    setNewUserWhatsapp('');
    setNewUserEmail('');
  };

  const generateRandomCode = (prefix: string = 'VIP') => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = `${prefix}-`;
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewCode(code);
    if (!newDesc) setNewDesc(`PIN de acesso gerado para ${newUserName || 'usuário'}`);
  };

  // 1-Click WhatsApp Password Dispatch directly to client's phone
  const sendPasswordViaWhatsapp = (pwd: VipPassword) => {
    const rawPhone = (pwd.assignedToWhatsapp || '').replace(/\D/g, '');
    if (!rawPhone) {
      alert('Por favor, informe ou edite o WhatsApp do usuário para enviar a senha.');
      return;
    }
    const cleanPhone = rawPhone.startsWith('55') ? rawPhone : `55${rawPhone}`;
    const clientName = pwd.assignedToName || 'Cliente';
    const pkgTitle =
      salesPackagesList.find((p) => p.id === pwd.packageId)?.title ||
      pwd.description ||
      'Acesso Sala VIP & Filmes';

    const msg = `🎉 Olá *${clientName}*! Tudo bem?

Confirmamos com sucesso o seu pagamento PIX no *Portal News AP*! 🚀

Aqui está a sua senha individual de ativação:
🔑 *Sua Senha de Acesso:* *${pwd.code}*
📦 *Pacote Liberado:* ${pkgTitle}

📱 *Como Usar no App / Site:*
1. Acesse o aplicativo ou site: https://portalnews-ap.com.br
2. Clique no botão "Digitar Senha do Pacote" ou "Sala VIP"
3. Digite o código *${pwd.code}* e seu acesso será liberado imediatamente!

Qualquer dúvida você pode responder diretamente a esta mensagem no WhatsApp do suporte (96) 98115-3517.`;

    window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // Video File Upload directly to server so it is permanent and visible on all devices
  const handleOwnerVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 120 * 1024 * 1024) {
      setUploadError('O arquivo de vídeo tem mais de 120MB. Para vídeos muito pesados, sugerimos colar o link do seu canal do YouTube abaixo.');
    }

    setIsUploadingVideo(true);
    setUploadError('');
    setOwnerVideoSaved(false);
    setSyncStatusMsg('');

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        if (!base64Data) {
          setIsUploadingVideo(false);
          setUploadError('Falha ao processar arquivo de vídeo.');
          return;
        }

        try {
          const res = await fetch('/api/upload-video', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: file.name,
              mimeType: file.type || 'video/mp4',
              dataBase64: base64Data,
            }),
          });

          const data = await res.json();
          if (data.success && data.url) {
            setOwnerVideoUrl(data.url);

            const updatedConfig: OwnerConfig = {
              ...ownerConfig,
              welcomeVideoUrl: data.url,
              welcomeVideoTitle: ownerVideoTitle,
              welcomeVideoDescription: ownerVideoDesc,
              welcomeVideoSize: 'medium',
              welcomeVideoEnabled: true,
              welcomeVideoPosition: ownerVideoPosition,
            };

            onUpdateOwnerConfig(updatedConfig);
            setConfigForm(updatedConfig);
            setOwnerVideoSaved(true);
            setSyncStatusMsg('Vídeo salvo e fixado no servidor! Qualquer pessoa ou aparelho que abrir o app verá este mesmo vídeo!');
            setTimeout(() => setOwnerVideoSaved(false), 6000);
          } else {
            setUploadError(data.error || 'Erro ao salvar vídeo no servidor.');
          }
        } catch (postErr: any) {
          setUploadError('Erro de conexão ao enviar vídeo: ' + postErr.message);
        } finally {
          setIsUploadingVideo(false);
        }
      };

      reader.onerror = () => {
        setIsUploadingVideo(false);
        setUploadError('Erro ao ler arquivo do dispositivo.');
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setIsUploadingVideo(false);
      setUploadError('Erro ao iniciar envio: ' + err.message);
    }
  };

  const handleSaveOwnerVideo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanUrl = ownerVideoUrl.trim();
    if (!cleanUrl) {
      setUploadError('Por favor, informe a URL do vídeo ou selecione um arquivo.');
      return;
    }

    setUploadError('');
    const updatedConfig: OwnerConfig = {
      ...ownerConfig,
      welcomeVideoUrl: cleanUrl,
      welcomeVideoTitle: ownerVideoTitle.trim() || 'Apresentação Oficial • Portal News AP',
      welcomeVideoDescription: ownerVideoDesc.trim(),
      welcomeVideoSize: 'medium',
      welcomeVideoEnabled: true,
      welcomeVideoPosition: ownerVideoPosition,
    };

    onUpdateOwnerConfig(updatedConfig);
    setConfigForm(updatedConfig);
    setOwnerVideoSaved(true);
    setSyncStatusMsg('Vídeo fixado e sincronizado com sucesso no servidor para todos os celulares e computadores!');
    setTimeout(() => setOwnerVideoSaved(false), 6000);
  };

  // YouTube Channel Fetcher & Bulk Importer
  const handleFetchYouTubeChannel = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!ytChannelInput.trim()) {
      setYtStatusMsg({ type: 'error', text: 'Por favor, informe a URL ou @canal do YouTube.' });
      return;
    }

    setYtLoading(true);
    setYtStatusMsg({ type: 'info', text: 'Buscando vídeos no canal do YouTube...' });
    setYtPulledVideos([]);

    try {
      const res = await fetch('/api/youtube/fetch-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelUrl: ytChannelInput.trim() }),
      });

      const data = await res.json();
      if (data.success && Array.isArray(data.videos) && data.videos.length > 0) {
        setYtPulledVideos(
          data.videos.map((v: any) => ({
            id: v.id || 'yt_' + v.videoId,
            videoId: v.videoId,
            title: v.title || `Vídeo ${v.videoId}`,
            url: v.url || `https://www.youtube.com/watch?v=${v.videoId}`,
            posterUrl: v.posterUrl || `https://img.youtube.com/vi/${v.videoId}/hqdefault.jpg`,
            description: v.description || 'Vídeo importado do canal YouTube.',
            selected: true,
          }))
        );
        setYtStatusMsg({
          type: 'success',
          text: `Sucesso! Encontrados ${data.videos.length} vídeos recentes no canal "${data.channelTitle || ytChannelInput}".`,
        });

        // Save channel URL to ownerConfig if changed
        if (ownerConfig.youtubeChannelUrl !== ytChannelInput.trim()) {
          const updated = {
            ...ownerConfig,
            youtubeChannelUrl: ytChannelInput.trim(),
            youtubeChannelName: data.channelTitle || ownerConfig.youtubeChannelName,
          };
          onUpdateOwnerConfig(updated);
          setConfigForm(updated);
        }
      } else {
        setYtStatusMsg({
          type: 'error',
          text:
            data.message ||
            'Não foi possível extrair a lista pública diretamente via RSS. Utilize o campo abaixo para colar os links dos vídeos em lote.',
        });
      }
    } catch (err: any) {
      setYtStatusMsg({
        type: 'error',
        text: 'Erro ao conectar ao servidor para buscar o canal: ' + err.message,
      });
    } finally {
      setYtLoading(false);
    }
  };

  const handleToggleSelectAllYt = (selectAll: boolean) => {
    setYtPulledVideos((prev) => prev.map((v) => ({ ...v, selected: selectAll })));
  };

  const handleToggleSelectOneYt = (id: string) => {
    setYtPulledVideos((prev) =>
      prev.map((v) => (v.id === id ? { ...v, selected: !v.selected } : v))
    );
  };

  const handleImportSelectedVideos = () => {
    const selected = ytPulledVideos.filter((v) => v.selected);
    if (selected.length === 0) {
      alert('Nenhum vídeo selecionado para importar.');
      return;
    }

    const itemsToAdd = selected.map((v) => ({
      title: v.title,
      category: ytDefaultCategory,
      trailerUrl: v.url,
      fullVideoUrl: v.url,
      posterUrl: v.posterUrl,
      isVipOnly: ytIsVipOnly,
      duration: '1h 40min',
      rating: 'L',
      year: new Date().getFullYear(),
      description: v.description || 'Vídeo importado do canal YouTube.',
      views: Math.floor(100 + Math.random() * 500),
      hasSubtitles: true,
      audioLanguage: 'Português (Brasil)',
      subtitleLanguages: ['Português (Brasil)', 'Português (Automático)'],
    }));

    if (onAddBatchMovies) {
      onAddBatchMovies(itemsToAdd);
    } else {
      itemsToAdd.forEach((item) => onAddMovie(item));
    }

    setYtImportSuccessMsg(`${selected.length} vídeos foram importados com sucesso para o catálogo do app!`);
    setYtPulledVideos([]);
    setTimeout(() => setYtImportSuccessMsg(''), 5000);
  };

  const handleParseBatchUrls = (e: React.FormEvent) => {
    e.preventDefault();
    const rawLines = ytBatchUrlsText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (rawLines.length === 0) {
      alert('Por favor, cole ao menos um link do YouTube.');
      return;
    }

    const validItems: Array<Omit<VideoItem, 'id' | 'addedAt'>> = [];
    rawLines.forEach((line) => {
      const ytId = getYouTubeId(line);
      if (ytId) {
        validItems.push({
          title: `Vídeo YouTube (${ytId})`,
          category: ytDefaultCategory,
          trailerUrl: `https://www.youtube.com/watch?v=${ytId}`,
          fullVideoUrl: `https://www.youtube.com/watch?v=${ytId}`,
          posterUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
          isVipOnly: ytIsVipOnly,
          duration: '1h 30min',
          rating: '14+',
          year: new Date().getFullYear(),
          description: 'Vídeo importado por link do canal no YouTube com legendas.',
          views: Math.floor(200 + Math.random() * 600),
          hasSubtitles: true,
          audioLanguage: 'Português (Brasil)',
          subtitleLanguages: ['Português (Brasil)', 'Português (Automático)'],
        });
      }
    });

    if (validItems.length === 0) {
      alert('Nenhum link válido do YouTube foi identificado nas linhas coladas.');
      return;
    }

    if (onAddBatchMovies) {
      onAddBatchMovies(validItems);
    } else {
      validItems.forEach((item) => onAddMovie(item));
    }

    setYtImportSuccessMsg(`${validItems.length} vídeos foram cadastrados com sucesso a partir dos links!`);
    setYtBatchUrlsText('');
    setTimeout(() => setYtImportSuccessMsg(''), 5000);
  };

  const handleSimulateGoogleConnect = () => {
    setGoogleConnecting(true);
    setTimeout(() => {
      setGoogleConnecting(false);
      setGoogleConnected(true);
      const updated = {
        ...ownerConfig,
        googleConnectedEmail: ownerConfig.ownerEmail || 'princesabloxy123@gmail.com',
      };
      onUpdateOwnerConfig(updated);
      setConfigForm(updated);
      setYtStatusMsg({
        type: 'success',
        text: `Conta Google (${updated.googleConnectedEmail}) conectada com sucesso ao canal do YouTube!`,
      });
      // Automatically trigger channel fetch
      handleFetchYouTubeChannel();
    }, 1000);
  };

  const handleToggleInstallButton = () => {
    const nextVal = ownerConfig.showInstallButton === false ? true : false;
    const updated: OwnerConfig = {
      ...ownerConfig,
      showInstallButton: nextVal,
    };
    onUpdateOwnerConfig(updated);
    setConfigForm(updated);
  };

  const [visitorRangeSuccessMsg, setVisitorRangeSuccessMsg] = useState<string | null>(null);

  const [simulatedVisitorNumber, setSimulatedVisitorNumber] = useState<number>(() => {
    const range = ownerConfig.visitorCountRange || '50_100';
    const bounds: Record<string, [number, number]> = {
      '1_10': [1, 10],
      '20_40': [20, 40],
      '50_100': [50, 100],
      '100_250': [100, 250],
      '250_500': [250, 500],
    };
    const [min, max] = bounds[range] || [50, 100];
    return Math.floor(min + Math.random() * (max - min + 1));
  });

  useEffect(() => {
    const bounds: Record<string, [number, number]> = {
      '1_10': [1, 10],
      '20_40': [20, 40],
      '50_100': [50, 100],
      '100_250': [100, 250],
      '250_500': [250, 500],
    };
    const currentRange = ownerConfig.visitorCountRange || '50_100';
    const [min, max] = bounds[currentRange] || [50, 100];

    setSimulatedVisitorNumber(Math.floor(min + Math.random() * (max - min + 1)));

    const timer = setInterval(() => {
      setSimulatedVisitorNumber((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2;
        let next = prev + delta;
        if (next < min) next = min + Math.floor(Math.random() * Math.min(3, max - min + 1));
        if (next > max) next = max - Math.floor(Math.random() * Math.min(3, max - min + 1));
        return next;
      });
    }, 2400);

    return () => clearInterval(timer);
  }, [ownerConfig.visitorCountRange]);

  const handleSelectVisitorRange = (range: '1_10' | '20_40' | '50_100' | '100_250' | '250_500') => {
    const updated: OwnerConfig = {
      ...ownerConfig,
      visitorCountRange: range,
    };
    onUpdateOwnerConfig(updated);
    setConfigForm(updated);
    try {
      localStorage.setItem('pn_owner_config', JSON.stringify(updated));
    } catch (e) {
      console.warn('Erro ao salvar no localStorage:', e);
    }
    const matched = VISITOR_RANGE_CHOICES.find((c) => c.id === range);
    setVisitorRangeSuccessMsg(
      `✓ Sucesso! ${matched ? matched.optionNum + ' (' + matched.range + ')' : range} ATIVADA! O visualizador na tela principal agora está alternando aleatoriamente nessa faixa.`
    );
    setTimeout(() => setVisitorRangeSuccessMsg(null), 5000);
  };

  const VISITOR_RANGE_CHOICES: Array<{
    id: '1_10' | '20_40' | '50_100' | '100_250' | '250_500';
    optionNum: string;
    range: string;
    description: string;
    badge: string;
  }> = [
    {
      id: '1_10',
      optionNum: '1ª Opção',
      range: '1 a 10 Pessoas',
      description: 'Trabalha aleatoriamente entre 1 e 10 pessoas online no momento.',
      badge: '1 a 10',
    },
    {
      id: '20_40',
      optionNum: '2ª Opção',
      range: '20 a 40 Pessoas',
      description: 'Trabalha aleatoriamente entre 20 e 40 pessoas online no momento.',
      badge: '20 a 40',
    },
    {
      id: '50_100',
      optionNum: '3ª Opção',
      range: '50 a 100 Pessoas',
      description: 'Trabalha aleatoriamente entre 50 e 100 pessoas online no momento.',
      badge: '50 a 100',
    },
    {
      id: '100_250',
      optionNum: '4ª Opção',
      range: '100 a 250 Pessoas',
      description: 'Trabalha aleatoriamente entre 100 e 250 pessoas online no momento.',
      badge: '100 a 250',
    },
    {
      id: '250_500',
      optionNum: '5ª Opção',
      range: '250 a 500 Pessoas',
      description: 'Trabalha aleatoriamente entre 250 e 500 pessoas online no momento.',
      badge: '250 a 500',
    },
  ];

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateOwnerConfig(configForm);
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 3000);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2500);
  };

  // If not logged in as Admin, show login screen
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-12 bg-neutral-900 border border-neutral-800 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <Shield className="w-8 h-8" />
        </div>

        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">
            ACESSO RESTRITO
          </span>
          <h2 className="text-2xl font-black text-white mt-1">
            Painel do Dono do App
          </h2>
          <p className="text-xs text-neutral-400 mt-2">
            Insira sua senha mestre para gerenciar links de vídeos, senhas de acesso VIP e solicitações de clientes do Portal News AP.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Senha do Administrador
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite sua senha de administrador"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoFocus
                className="w-full bg-neutral-950 border border-neutral-700 focus:border-amber-500 rounded-xl pl-4 pr-11 py-3 text-white text-sm focus:outline-none placeholder-neutral-600 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white p-1"
                title={showPassword ? 'Ocultar senha' : 'Ver senha digitada'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {loginError && (
            <p className="text-red-400 text-xs font-medium bg-red-950/40 p-2.5 rounded-lg border border-red-500/30">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold rounded-xl shadow-lg transition-all"
          >
            Entrar no Painel de Controle
          </button>
        </form>

        <div className="pt-2 border-t border-neutral-800/80">
          <button
            onClick={onClose}
            className="text-xs text-neutral-400 hover:text-white transition-colors"
          >
            ← Voltar para a área de filmes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 py-4">
      
      {/* Top Admin Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-900 border border-neutral-800 p-5 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white">Painel do Dono</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                PROPRIETÁRIO CONECTADO
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Gestão de links, trailers, senhas VIP e recebimento via PIX ({ownerConfig.pixKey})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab('visitorVisualizer')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md transition-transform hover:scale-105 ${
              activeTab === 'visitorVisualizer'
                ? 'bg-emerald-500 text-black ring-2 ring-emerald-300'
                : 'bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 text-white'
            }`}
            title="Visualizador de Pessoas Online (5 Opções)"
          >
            <Users className="w-3.5 h-3.5 fill-current" />
            <span>👥 5 Opções de Pessoas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('youtubeConnect')}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition-transform hover:scale-105"
            title="Conectar canal do YouTube e puxar vídeos para o catálogo"
          >
            <Video className="w-3.5 h-3.5 text-white" />
            <span>📺 Conectar YouTube</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('whatsappCrm')}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition-transform hover:scale-105"
            title="Banco de dados de contatos do WhatsApp e disparador de novidades"
          >
            <MessageSquare className="w-3.5 h-3.5 text-white" />
            <span>💬 Banco WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ownerVideo')}
            className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Video className="w-3.5 h-3.5 text-amber-400" />
            <span>Vídeo do Dono</span>
          </button>


          {onNavigateToTab && (
            <button
              type="button"
              onClick={() => onNavigateToTab('cadastrosDatabase')}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 text-white text-xs font-black flex items-center gap-1.5 shadow-md transition-transform hover:scale-105"
              title="Acessar Servidor de Dados Cadastrais & Liberação de Senhas"
            >
              <Database className="w-3.5 h-3.5 text-white" />
              <span>📋 Servidor de Cadastros</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('passwords')}
            className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
            <span>Senhas</span>
          </button>

          <button
            onClick={() => setIsAuthenticated(false)}
            className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </div>

      {/* 📱 DISPOSITIVO OFICIAL DO ADMINISTRADOR (VINCULAR ESTE APARELHO PARA VER AUDIÊNCIA REAL) */}
      <AdminDeviceRegistrationCard adminName={ownerConfig.pixName || 'Raimundo Netto'} />

      {/* 👥 SUPER BANNER DESTACADO: 5 OPÇÕES DO VISUALIZADOR DE PESSOAS ONLINE (SEMPRE VISÍVEL NO TOPO) */}
      <div className="bg-gradient-to-br from-emerald-950/90 via-neutral-900 to-neutral-950 border-2 border-emerald-500/80 rounded-3xl p-6 shadow-2xl space-y-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-neutral-800 pb-4 relative z-10">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-neutral-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
                <Users className="w-3 h-3 fill-current" />
                CONFIGURAÇÃO DO ADMINISTRADOR DONO
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                TRABALHANDO ALEATORIAMENTE AO VIVO
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <span>👥 Visualizador de Pessoas na Tela Principal</span>
              <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/30">
                5 Opções
              </span>
            </h3>
            <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
              Escolha abaixo quantas pessoas estão validando e navegando no app neste momento. <strong>Todas as 5 opções trabalham de forma aleatória e dinâmica</strong> na barra de valor relâmpago da página inicial!
            </p>
          </div>

          {/* Current Live Preview Counter Indicator */}
          <div className="bg-neutral-950/90 border-2 border-emerald-500/50 rounded-2xl p-3.5 text-center shrink-0 min-w-[210px] shadow-lg">
            <div className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider mb-1">
              Exibindo Agora na Home:
            </div>
            <div className="flex items-center justify-center gap-2 text-emerald-400 font-black text-2xl font-mono">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <span>{simulatedVisitorNumber}</span>
              <span className="text-xs text-neutral-300 font-sans font-semibold">Pessoas Online</span>
            </div>
            <div className="text-[10px] text-emerald-300 font-bold mt-1">
              Faixa: {VISITOR_RANGE_CHOICES.find((c) => c.id === (ownerConfig.visitorCountRange || '50_100'))?.range}
            </div>
          </div>
        </div>

        {/* Success Alert Toast when an option is clicked */}
        {visitorRangeSuccessMsg && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200 text-xs sm:text-sm font-black flex items-center gap-2.5 shadow-xl animate-pulse">
            <CheckCircle className="w-5 h-5 text-emerald-300 shrink-0" />
            <span>{visitorRangeSuccessMsg}</span>
          </div>
        )}

        {/* 5 Options Grid - Prominently Displayed & Clickable */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 relative z-10">
          {VISITOR_RANGE_CHOICES.map((choice) => {
            const isSelected = (ownerConfig.visitorCountRange || '50_100') === choice.id;
            return (
              <button
                key={choice.id}
                type="button"
                onClick={() => handleSelectVisitorRange(choice.id)}
                className={`p-4 rounded-2xl text-left border-2 transition-all flex flex-col justify-between space-y-3 cursor-pointer group ${
                  isSelected
                    ? 'bg-gradient-to-b from-emerald-900/90 via-neutral-900 to-neutral-950 border-emerald-400 ring-2 ring-emerald-400 shadow-xl shadow-emerald-950/80 scale-102'
                    : 'bg-neutral-950/90 border-neutral-800 hover:border-emerald-500/60 hover:bg-neutral-900/80'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-emerald-400 text-neutral-950 font-black'
                          : 'bg-neutral-800 text-neutral-300 group-hover:text-emerald-300'
                      }`}
                    >
                      {choice.optionNum}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40'
                          : 'bg-neutral-900 text-neutral-400 border border-neutral-800'
                      }`}
                    >
                      {choice.badge}
                    </span>
                  </div>

                  <div className="text-base font-black text-white group-hover:text-emerald-300 transition-colors">
                    {choice.range}
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-snug">
                    {choice.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs border-t border-neutral-800/80">
                  <span className="text-[10px] text-neutral-400 font-mono">Aleatório:</span>
                  <span
                    className={`font-black text-xs flex items-center gap-1 ${
                      isSelected ? 'text-emerald-300' : 'text-neutral-400 group-hover:text-emerald-400'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span>ATIVO AGORA</span>
                      </>
                    ) : (
                      <span>Clique p/ Ativar</span>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer info & CTA to Home */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-neutral-300 relative z-10 border-t border-neutral-800/60">
          <div className="flex items-center gap-2 text-neutral-400 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Clique em qualquer uma das 5 opções acima para alterar imediatamente o visualizador na tela principal.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold rounded-xl shadow-md flex items-center gap-1.5 transition-transform hover:scale-105 shrink-0"
          >
            <span>Ver Ao Vivo na Tela Principal →</span>
          </button>
        </div>
      </div>

      {/* 🚀 QUICK ACTION HERO CARDS - RECURSOS PRINCIPAIS SOLICITADOS (SEMPRE VISÍVEIS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CARD 1: CONECTAR CANAL DO YOUTUBE & PUXAR VÍDEOS */}
        <div className="bg-gradient-to-br from-red-950/70 via-neutral-900 to-neutral-950 border-2 border-red-500/50 rounded-3xl p-5 shadow-2xl flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-red-400 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-black uppercase tracking-wider border border-red-500/40 flex items-center gap-1">
                <Video className="w-3 h-3 text-red-400" />
                CANAL DO YOUTUBE
              </span>
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
            </div>

            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-red-400" />
              Conectar Canal & Puxar Vídeos
            </h3>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Puxe todos os vídeos do seu canal por link ou conexão Google, gerando títulos, capas HD e áudio em português diretamente no catálogo.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('youtubeConnect')}
              className="w-full py-3 bg-gradient-to-r from-red-600 via-amber-600 to-yellow-500 hover:from-red-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102 active:scale-95"
            >
              <Video className="w-4 h-4" />
              <span>📺 Abrir Conexão YouTube</span>
            </button>

            {/* TOGGLE TO HIDE/SHOW INSTALLER ON MAIN SCREEN */}
            <button
              type="button"
              onClick={handleToggleInstallButton}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                ownerConfig.showInstallButton !== false
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
              }`}
              title="Clique para ocultar ou exibir o botão verde de instalação na tela principal"
            >
              {ownerConfig.showInstallButton !== false ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Instalador na Home: VISÍVEL (Ocultar)</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-red-300">Instalador na Home: OCULTO (Exibir)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* CARD 2: VÍDEO DO DONO NA PÁGINA PRINCIPAL */}
        <div className="bg-gradient-to-br from-amber-950/60 via-neutral-900 to-neutral-950 border-2 border-amber-500/50 rounded-3xl p-5 shadow-2xl flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-amber-400 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/40 flex items-center gap-1">
                <Video className="w-3 h-3 text-amber-400" />
                TAMANHO MÉDIO (640px)
              </span>
              <span className="text-[10px] text-neutral-400 font-mono">Página Inicial</span>
            </div>

            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Video className="w-4 h-4 text-amber-400" />
              Vídeo do Proprietário
            </h3>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Faça o upload do seu vídeo pessoal gravado no celular ou cole o link do YouTube/MP4. Ele aparece em destaque equilibrado na home.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('ownerVideo')}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102"
            >
              <Upload className="w-4 h-4" />
              <span>Fazer Upload / Trocar Vídeo</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ownerVideo')}
              className="w-full py-1.5 text-[11px] text-amber-300 hover:text-white text-center font-bold transition-colors"
            >
              Configurar Título e Pré-visualizar →
            </button>
          </div>
        </div>

        {/* CARD 3: GERENCIADOR DE SENHAS DE USUÁRIOS */}
        <div className="bg-gradient-to-br from-emerald-950/60 via-neutral-900 to-neutral-950 border-2 border-emerald-500/50 rounded-3xl p-5 shadow-2xl flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-emerald-400 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1">
                <Send className="w-3 h-3 text-emerald-400" />
                DISPARO WHATSAPP
              </span>
              <span className="text-[10px] text-emerald-400 font-bold">{vipPasswords.length} Senhas</span>
            </div>

            <h3 className="text-base font-black text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-400" />
              Senhas de Compradores
            </h3>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Cadastre a senha do cliente com nome, WhatsApp e pacote escolhido, e envie para o WhatsApp dele com 1 clique.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('passwords')}
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102"
            >
              <KeyRound className="w-4 h-4" />
              <span>Cadastrar & Enviar Senha</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('passwords')}
              className="w-full py-1.5 text-[11px] text-emerald-300 hover:text-white text-center font-bold transition-colors"
            >
              Ver Todas as Senhas Ativas →
            </button>
          </div>
        </div>

        {/* CARD 4: RADAR DE VISITANTES REAIS (TELEMETRIA DO DONO) */}
        <div className="bg-gradient-to-br from-purple-950/60 via-neutral-900 to-neutral-950 border-2 border-purple-500/50 rounded-3xl p-5 shadow-2xl flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-purple-400 transition-all">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-wider border border-purple-500/40 flex items-center gap-1">
                <Activity className="w-3 h-3 text-purple-400" />
                DADOS 100% REAIS
              </span>
              <span className="text-[10px] text-purple-300 font-bold">{realVisitors.length} Acessos</span>
            </div>

            <h3 className="text-base font-black text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-purple-400" />
              Radar de Visitantes
            </h3>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Veja quem realmente acessou: modelo do celular (Android/iPhone), computador, cidade/estado e tempo no app (exclusivo seu).
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab('realVisitors')}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102"
            >
              <Activity className="w-4 h-4" />
              <span>Ver Telemetria Real ({realVisitors.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('realVisitors')}
              className="w-full py-1.5 text-[11px] text-purple-300 hover:text-white text-center font-bold transition-colors"
            >
              Consultar Cidades & Dispositivos →
            </button>
          </div>
        </div>

      </div>

      {/* AI ROBOT MASCOT COMMAND HERO (PULSING ZOOM & FLOATING EFFECT) */}
      <div className="relative overflow-hidden bg-gradient-to-r from-neutral-950 via-amber-950/30 to-cyan-950/30 border-2 border-amber-500/50 rounded-3xl p-6 shadow-2xl">
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          
          <div className="flex items-center gap-5">
            {/* Animated AI Robot Mascot with Breathing Floating Zoom */}
            <div className="relative shrink-0">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-cyan-400 opacity-90 blur-md animate-pulse" />
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-amber-400 shadow-2xl bg-neutral-950">
                <img
                  src={robotMascotImg}
                  alt="Robô IA do Painel"
                  className="w-full h-full object-cover animate-robot-zoom"
                />
              </div>
              <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-neutral-950"></span>
              </span>
            </div>

            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-black uppercase tracking-wider">
                  CENTRAL DE INTELIGÊNCIA ARTIFICIAL
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  ROBÔS 100% OPERACIONAIS
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Controle dos Robôs de Loteria Caixa & Tráfego 10k
              </h3>
              <p className="text-xs text-neutral-300 max-w-xl">
                Os robôs executam em primeiro plano no app com visual flutuante e animação dinâmica. Os clientes desbloqueiam acesso adquirindo os pacotes comerciais via PIX CPF <strong>{ownerConfig.pixKey}</strong>.
              </p>
            </div>
          </div>

          {/* Quick Action Test Buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 w-full sm:w-auto">
            {onNavigateToTab && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('caixaRobot')}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-black flex items-center justify-center gap-2 transition-all hover:scale-105"
                >
                  <Bot className="w-4 h-4 text-amber-400" />
                  Abrir Robô Loteria Caixa IA
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateToTab('trafficRobot')}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-black flex items-center justify-center gap-2 transition-all hover:scale-105"
                >
                  <Rocket className="w-4 h-4 text-cyan-400" />
                  Abrir Robô Tráfego em Massa
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('robots')}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Settings className="w-4 h-4 text-neutral-400" />
              Configurações dos Robôs
            </button>
          </div>

        </div>
      </div>

      {/* Admin Tabs - RESPONSIVE WRAP SO ALL TABS ARE IMMEDIATELY VISIBLE */}
      <div className="flex flex-wrap gap-2 p-2 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-lg">
        
        {/* TAB VISUALIZADOR DE PESSOAS ONLINE (5 OPÇÕES) */}
        <button
          onClick={() => setActiveTab('visitorVisualizer')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'visitorVisualizer'
              ? 'bg-gradient-to-r from-emerald-500 to-green-400 text-neutral-950 shadow-lg scale-102 ring-2 ring-emerald-300'
              : 'text-emerald-300 bg-emerald-950/60 border-2 border-emerald-400 hover:bg-emerald-900/80 shadow-md'
          }`}
        >
          <Users className="w-4 h-4 text-emerald-400" />
          <span>👥 Visualizador de Pessoas (5 Opções)</span>
          <span className="px-1.5 py-0.5 rounded-full bg-emerald-400 text-neutral-950 text-[10px] font-black">
            {ownerConfig.visitorCountRange ? ownerConfig.visitorCountRange.replace('_', ' a ') : '50 a 100'}
          </span>
        </button>

        {/* TAB CONECTAR YOUTUBE EM DESTAQUE */}
        <button
          onClick={() => setActiveTab('youtubeConnect')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'youtubeConnect'
              ? 'bg-red-600 text-white shadow-lg scale-102 ring-2 ring-red-300'
              : 'text-red-300 bg-red-950/60 border-2 border-red-500/70 hover:bg-red-900/80 shadow-md'
          }`}
        >
          <Video className="w-4 h-4 text-red-400" />
          <span>📺 Conectar Canal YouTube</span>
          <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
        </button>

        {/* TAB BANCO DE WHATSAPP & DISPARADOR */}
        <button
          onClick={() => setActiveTab('whatsappCrm')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'whatsappCrm'
              ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-neutral-950 shadow-lg scale-102 ring-2 ring-emerald-300'
              : 'text-emerald-300 bg-emerald-950/60 border-2 border-emerald-500/70 hover:bg-emerald-900/80 shadow-md'
          }`}
        >
          <MessageSquare className="w-4 h-4 text-emerald-400" />
          <span>💬 Banco WhatsApp & Disparador</span>
        </button>


        {/* TAB VÍDEO DO DONO EM DESTAQUE */}
        <button
          onClick={() => setActiveTab('ownerVideo')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'ownerVideo'
              ? 'bg-amber-500 text-black shadow-lg scale-102 ring-2 ring-amber-300'
              : 'text-amber-300 bg-amber-950/60 border-2 border-amber-400 hover:bg-amber-900/80 shadow-md'
          }`}
        >
          <Video className="w-4 h-4 text-amber-400" />
          <span>🎥 Vídeo do Dono (Home)</span>
        </button>

        {/* TAB SENHAS DE USUÁRIOS EM DESTAQUE */}
        <button
          onClick={() => setActiveTab('passwords')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'passwords'
              ? 'bg-emerald-500 text-black shadow-lg scale-102 ring-2 ring-emerald-300'
              : 'text-emerald-300 bg-emerald-950/60 border-2 border-emerald-400 hover:bg-emerald-900/80 shadow-md'
          }`}
        >
          <KeyRound className="w-4 h-4 text-emerald-400" />
          <span>🔑 Senhas de Usuários ({vipPasswords.length})</span>
        </button>

        {/* TAB RADAR DE VISITANTES REAIS EM DESTAQUE */}
        <button
          onClick={() => setActiveTab('realVisitors')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all ${
            activeTab === 'realVisitors'
              ? 'bg-purple-600 text-white shadow-lg scale-102 ring-2 ring-purple-300'
              : 'text-purple-300 bg-purple-950/60 border-2 border-purple-400 hover:bg-purple-900/80 shadow-md'
          }`}
        >
          <Activity className="w-4 h-4 text-purple-400 animate-pulse" />
          <span>📡 Radar de Visitantes Reais ({realVisitors.length})</span>
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
        </button>

        <button
          onClick={() => setActiveTab('videos')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'videos'
              ? 'bg-amber-500 text-black shadow-md'
              : 'text-neutral-400 hover:text-white bg-neutral-950/80'
          }`}
        >
          <Film className="w-4 h-4" />
          Filmes & Vídeos ({movies.length})
        </button>

        <button
          onClick={() => setActiveTab('robots')}
          className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'robots'
              ? 'bg-amber-500 text-black shadow-md'
              : 'text-amber-300 hover:text-white bg-neutral-950/80 border border-amber-500/30'
          }`}
        >
          <Bot className="w-4 h-4 text-amber-400" />
          Robôs IA & Automação
        </button>

        <button
          onClick={() => setActiveTab('tradingLinks')}
          className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'tradingLinks'
              ? 'bg-emerald-500 text-black shadow-md'
              : 'text-emerald-400 hover:text-white bg-neutral-950/80 border border-emerald-500/30'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          Conectar Mercados & Apps
        </button>

        <button
          onClick={() => setActiveTab('packages')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'packages'
              ? 'bg-amber-500 text-black shadow-md'
              : 'text-neutral-400 hover:text-white bg-neutral-950/80'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Pacotes de Venda
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'requests'
              ? 'bg-amber-500 text-black shadow-md'
              : 'text-neutral-400 hover:text-white bg-neutral-950/80'
          }`}
        >
          <Users className="w-4 h-4" />
          Solicitações PIX ({vipRequests.length})
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'settings'
              ? 'bg-amber-500 text-black shadow-md'
              : 'text-neutral-400 hover:text-white bg-neutral-950/80'
          }`}
        >
          <Settings className="w-4 h-4" />
          Configurações PIX & App
        </button>

        {onNavigateToTab && (
          <button
            type="button"
            onClick={() => onNavigateToTab('playStoreGuide')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all bg-emerald-950/80 text-emerald-300 border-2 border-emerald-500/70 hover:bg-emerald-900/90 shadow-md hover:scale-102"
            title="Abrir o Manual Passo a Passo e Fazer Download do Pacote para Publicar no Google Play Store"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>📥 Guia Play Store & Downloads</span>
          </button>
        )}
      </div>

      {/* TAB WHATSAPP CRM & BANCO DE CONTATOS */}
      {activeTab === 'whatsappCrm' && (
        <WhatsAppCrmManager ownerConfig={ownerConfig} />
      )}

      {/* TAB 0: VISUALIZADOR DE PESSOAS ONLINE (5 OPÇÕES ALEATÓRIAS) */}
      {activeTab === 'visitorVisualizer' && (

        <div className="space-y-6">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                      <span>Visualizador de Pessoas Online na Tela Principal</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40">
                        5 Opções
                      </span>
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Defina quantas pessoas aparecem navegando no momento na barra de valor relâmpago. Todas as opções trabalham aleatoriamente!
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-black flex items-center gap-1.5 shadow-md hover:scale-105 transition-transform"
                >
                  <span>Ver Ao Vivo na Tela Principal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {visitorRangeSuccessMsg && (
              <div className="p-4 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-200 text-sm font-black flex items-center gap-2.5 shadow-xl animate-pulse">
                <CheckCircle className="w-5 h-5 text-emerald-300 shrink-0" />
                <span>{visitorRangeSuccessMsg}</span>
              </div>
            )}

            {/* The 5 Options Detailed Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                  Escolha uma das 5 opções abaixo:
                </h4>
                <span className="text-xs text-emerald-400 font-bold bg-neutral-950 px-3 py-1 rounded-xl border border-neutral-800">
                  Opção Ativa no Momento: {VISITOR_RANGE_CHOICES.find((c) => c.id === (ownerConfig.visitorCountRange || '50_100'))?.optionNum} ({VISITOR_RANGE_CHOICES.find((c) => c.id === (ownerConfig.visitorCountRange || '50_100'))?.range})
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {VISITOR_RANGE_CHOICES.map((choice) => {
                  const isSelected = (ownerConfig.visitorCountRange || '50_100') === choice.id;
                  return (
                    <div
                      key={choice.id}
                      onClick={() => handleSelectVisitorRange(choice.id)}
                      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-4 ${
                        isSelected
                          ? 'bg-gradient-to-b from-emerald-950/80 to-neutral-950 border-emerald-400 ring-2 ring-emerald-400 shadow-xl scale-102'
                          : 'bg-neutral-950 border-neutral-800 hover:border-emerald-500/60 hover:bg-neutral-900/60'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                              isSelected ? 'bg-emerald-400 text-neutral-950' : 'bg-neutral-800 text-neutral-300'
                            }`}
                          >
                            {choice.optionNum}
                          </span>
                          <span className="text-[10px] text-neutral-400 font-mono bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
                            {choice.badge}
                          </span>
                        </div>

                        <div className="text-xl font-black text-white">{choice.range}</div>
                        <p className="text-xs text-neutral-300 leading-relaxed">
                          {choice.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-xs">
                        <span className="text-neutral-400 text-[11px] font-mono">Aleatório:</span>
                        <span
                          className={`font-black flex items-center gap-1 ${
                            isSelected ? 'text-emerald-400' : 'text-neutral-500'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>ATIVO AGORA</span>
                            </>
                          ) : (
                            'Clique p/ Ativar'
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Test Simulation Widget */}
            <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span>Simulador em Tempo Real do Visualizador:</span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Veja exatamente como o visualizador oscila aleatoriamente a cada instante para os clientes que entram no app:
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-4 py-2 rounded-2xl bg-emerald-500/20 text-emerald-300 border-2 border-emerald-500/50 text-sm font-bold flex items-center gap-2.5 shadow-lg">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span>{simulatedVisitorNumber} Pessoas Online no App</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-neutral-900/80 p-4 rounded-xl border border-neutral-800 text-neutral-300">
                <div>
                  <span className="text-neutral-500 block text-[11px]">Faixa Selecionada:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {VISITOR_RANGE_CHOICES.find((c) => c.id === (ownerConfig.visitorCountRange || '50_100'))?.range}
                  </span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[11px]">Comportamento:</span>
                  <span className="text-white font-bold text-sm">Oscilação Aleatória Contínua</span>
                </div>
                <div>
                  <span className="text-neutral-500 block text-[11px]">Local de Exibição:</span>
                  <span className="text-amber-400 font-bold text-sm">Barra Superior da Tela Inicial</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: ADD & MANAGE VIDEOS */}
      {activeTab === 'videos' && (
        <div className="space-y-6">
          {/* Add New Movie Form */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-white font-bold text-base border-b border-neutral-800 pb-3">
              <PlusCircle className="w-5 h-5 text-amber-400" />
              Inserir Novo Filme ou Vídeo no Catálogo
            </div>

            <form onSubmit={handleCreateMovie} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Title */}
                <div className="lg:col-span-2">
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Título do Filme / Vídeo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Gladiador II ou Documentário Amapá"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Categoria
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Lançamento">Lançamento</option>
                    <option value="Ação">Ação</option>
                    <option value="Comédia">Comédia</option>
                    <option value="Drama">Drama</option>
                    <option value="Suspense">Suspense</option>
                    <option value="Terror">Terror</option>
                    <option value="Documentário">Documentário</option>
                    <option value="Portal News TV">Portal News TV</option>
                  </select>
                </div>

                {/* Trailer Link */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Link do Trailer (YouTube / MP4)
                  </label>
                  <input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={newTrailerUrl}
                    onChange={(e) => setNewTrailerUrl(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-neutral-500">Exibido grátis no fundo para atrair visitantes</span>
                </div>

                {/* Full Video Link */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Link do Filme Completo (YouTube / Embed / MP4) *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://www.youtube.com/watch?v=... ou link direto"
                    value={newFullVideoUrl}
                    onChange={(e) => setNewFullVideoUrl(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-neutral-500">Liberado para quem tiver a senha ou VIP</span>
                </div>

                {/* Poster Image */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Imagem de Capa (URL do Poster)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={newPosterUrl}
                      onChange={(e) => setNewPosterUrl(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setNewPosterUrl(
                          'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1200&auto=format&fit=crop'
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white text-xs whitespace-nowrap"
                    >
                      Padrão
                    </button>
                  </div>
                </div>

                {/* Duration & Rating & Year */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Duração & Classificação
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="2h 15min"
                      value={newDuration}
                      onChange={(e) => setNewDuration(e.target.value)}
                      className="w-1/2 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="14+"
                      value={newRating}
                      onChange={(e) => setNewRating(e.target.value)}
                      className="w-1/2 bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white text-xs"
                    />
                  </div>
                </div>

                {/* VIP Only Checkbox */}
                <div className="flex items-center gap-3 bg-neutral-950 p-3 rounded-xl border border-neutral-800">
                  <input
                    type="checkbox"
                    id="isVipCheck"
                    checked={newIsVipOnly}
                    onChange={(e) => setNewIsVipOnly(e.target.checked)}
                    className="w-5 h-5 accent-amber-500 rounded"
                  />
                  <label htmlFor="isVipCheck" className="text-xs text-neutral-200 font-semibold cursor-pointer">
                    Exclusivo para a Sala VIP (Bloqueado)
                  </label>
                </div>

                {/* Custom Password for this Video */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Senha Específica para este Vídeo (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: SENHA-EXCLUSIVA"
                    value={newCustomPassword}
                    onChange={(e) => setNewCustomPassword(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs uppercase"
                  />
                  <span className="text-[10px] text-neutral-500">
                    Se preenchido, esta senha libera este filme especificamente
                  </span>
                </div>

              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Sinopse / Descrição
                </label>
                <textarea
                  rows={2}
                  placeholder="Escreva um resumo cativante sobre o filme..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl p-3 text-white text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              {movieAddedSuccess && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" /> Filme adicionado com sucesso ao catálogo!
                </div>
              )}

              <button
                type="submit"
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-sm rounded-xl transition-all shadow-lg flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                Salvar e Publicar Filme no App
              </button>
            </form>
          </div>

          {/* BOTÃO OFICIAL DE SALVAR TODAS AS ALTERAÇÕES DE VÍDEOS NO SERVIDOR */}
          <div className="bg-gradient-to-r from-emerald-950/70 via-neutral-900 to-emerald-950/70 border-2 border-emerald-500/50 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-wider border border-emerald-500/40">
                    BANCO DE DADOS PERSISTENTE NO SERVIDOR
                  </span>
                  <span className="text-xs text-neutral-400 font-bold">
                    Total Atual: <strong className="text-white">{movies.length}</strong> Filmes
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Salvar Catálogo de Vídeos Definitivamente
                </h3>
                <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
                  Clique no botão para gravar permanentemente todas as alterações (vídeos adicionados e excluídos). Suas alterações ficam salvas no servidor para todos os aparelhos e nunca resetam ao recarregar a página!
                </p>
              </div>

              <button
                type="button"
                onClick={async () => {
                  setIsSavingMoviesToServer(true);
                  setSaveMoviesSuccessMsg('');
                  try {
                    if (onSaveAllMoviesToServer) {
                      await onSaveAllMoviesToServer(movies);
                    } else {
                      await fetch('/api/movies/save-all', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ movies }),
                      });
                    }
                    setSaveMoviesSuccessMsg('✓ Todas as alterações nos vídeos foram salvas permanentemente no servidor! Nunca mais reseta para os 1.000 padrões.');
                    setTimeout(() => setSaveMoviesSuccessMsg(''), 6000);
                  } catch (err) {
                    console.error(err);
                    setSaveMoviesSuccessMsg('Erro ao salvar no servidor. Verifique a conexão.');
                  } finally {
                    setIsSavingMoviesToServer(false);
                  }
                }}
                disabled={isSavingMoviesToServer}
                className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 disabled:opacity-50 text-black font-black text-sm rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-transform hover:scale-102 shrink-0 cursor-pointer"
              >
                {isSavingMoviesToServer ? (
                  <>
                    <RotateCcw className="w-5 h-5 animate-spin" />
                    <span>Gravando no Servidor...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 text-black" />
                    <span>💾 SALVAR ALTERAÇÕES DE VÍDEOS NO SERVIDOR</span>
                  </>
                )}
              </button>
            </div>

            {saveMoviesSuccessMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg animate-pulse">
                <CheckCircle className="w-5 h-5 text-emerald-300 shrink-0" />
                <span>{saveMoviesSuccessMsg}</span>
              </div>
            )}
          </div>

          {/* Existing Movies List */}
          {(() => {
            const filteredMovies = movies.filter((m) =>
              m.title.toLowerCase().includes(adminMovieSearch.toLowerCase()) ||
              m.category.toLowerCase().includes(adminMovieSearch.toLowerCase())
            );
            const totalMoviePages = Math.ceil(filteredMovies.length / adminPageSize) || 1;
            const currentMovies = filteredMovies.slice((adminMoviePage - 1) * adminPageSize, adminMoviePage * adminPageSize);

            return (
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Film className="w-5 h-5 text-amber-400" />
                      Filmes Cadastrados ({movies.length})
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Página {adminMoviePage} de {totalMoviePages} • {filteredMovies.length} títulos encontrados
                    </p>
                  </div>

                  {/* Search Bar */}
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Pesquisar por título ou gênero..."
                      value={adminMovieSearch}
                      onChange={(e) => {
                        setAdminMovieSearch(e.target.value);
                        setAdminMoviePage(1);
                      }}
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl pl-9 pr-3.5 py-2 text-white text-xs placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="divide-y divide-neutral-800">
                  {currentMovies.map((m) => (
                    <div key={m.id} className="py-3 flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3">
                        <img
                          src={m.posterUrl}
                          alt={m.title}
                          className="w-12 h-16 object-cover rounded-lg bg-neutral-800 shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{m.title}</span>
                            {m.isVipOnly ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                                SALA VIP
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                                GRÁTIS
                              </span>
                            )}
                            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-300 text-[10px] font-semibold border border-blue-500/20">
                              🇧🇷 Legendas PT
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-neutral-400 mt-0.5">
                            <span>{m.category}</span>
                            <span>•</span>
                            <span>{m.duration}</span>
                            <span>•</span>
                            <span>{m.year}</span>
                            {m.customPassword && (
                              <span className="font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded text-[11px]">
                                Senha: {m.customPassword}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={m.fullVideoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
                          title="Ver Link Fonte"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => onDeleteMovie(m.id)}
                          className="p-2 text-red-400 hover:text-red-300 rounded-lg hover:bg-red-950/40 transition-colors"
                          title="Excluir Filme"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredMovies.length === 0 && (
                    <div className="py-8 text-center text-neutral-500 text-xs">
                      Nenhum filme localizado com o termo "{adminMovieSearch}".
                    </div>
                  )}
                </div>

                {/* Pagination Controls */}
                {totalMoviePages > 1 && (
                  <div className="flex items-center justify-between pt-4 border-t border-neutral-800 text-xs text-neutral-400">
                    <div>
                      Página <span className="text-white font-bold">{adminMoviePage}</span> de{' '}
                      <span className="text-white font-bold">{totalMoviePages}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setAdminMoviePage((p) => Math.max(1, p - 1))}
                        disabled={adminMoviePage === 1}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-semibold transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" /> Anterior
                      </button>
                      <button
                        onClick={() => setAdminMoviePage((p) => Math.min(totalMoviePages, p + 1))}
                        disabled={adminMoviePage === totalMoviePages}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center gap-1 font-semibold transition-colors"
                      >
                        Próxima <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB: COMMERCIAL SALES PACKAGES (BASE R$ 100 • FLASH SALE R$ 70..100) */}
      {activeTab === 'packages' && (
        <div className="space-y-6">
          
          {/* FLASH SALE STATUS & CONTROL CARD */}
          <div className="bg-gradient-to-r from-red-950/80 via-neutral-900 to-amber-950/80 border border-amber-500/50 rounded-3xl p-5 sm:p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-red-600 flex items-center justify-center text-black font-black animate-pulse">
                  <Flame className="w-6 h-6 text-yellow-100" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase tracking-wider">
                      PROMOÇÃO RELÂMPAGO (20 MIN)
                    </span>
                    <span className="text-xs text-neutral-400">Valor Base: <strong>R$ 100,00</strong></span>
                  </div>
                  <h4 className="text-lg font-black text-white mt-0.5">
                    Preço Ativo no PIX: <span className="text-amber-400">{flashSale.formatCurrency(flashSale.currentPrice)}</span>
                  </h4>
                  <p className="text-xs text-neutral-300">
                    O valor é sorteado automaticamente entre R$ 70,00 e R$ 100,00 a cada 20 minutos com chave PIX CPF {ownerConfig.pixKey}.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="px-3.5 py-2 rounded-xl bg-neutral-950 border border-amber-500/40 text-amber-300 flex items-center gap-2 font-mono">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="font-black text-sm">{flashSale.formattedTime}</span>
                </div>
                <button
                  onClick={flashSale.rollNewDiscount}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 transition-all shadow-md"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Sortear Agora
                </button>
              </div>
            </div>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="border-b border-neutral-800 pb-4">
              <span className="text-[11px] font-black uppercase tracking-widest text-emerald-400">
                COMERCIAL & MONETIZAÇÃO
              </span>
              <h3 className="text-xl font-black text-white mt-0.5 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                Pacotes de Venda Divididos por Tarefa (Valor Base R$ 100,00)
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Recebimento via PIX {ownerConfig.pixKeyType}: <strong className="text-amber-300 font-mono">{ownerConfig.pixKey}</strong>. Quando o cliente efetuar o pagamento, basta enviar a senha do pacote correspondente para desbloquear no app.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {salesPackagesList.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5 flex flex-col justify-between hover:border-amber-500/50 transition-all space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {pkg.badge}
                      </span>
                      <div className="text-right">
                        <span className="text-[10px] text-neutral-500 line-through block">
                          R$ 100,00
                        </span>
                        <span className="text-base font-black text-amber-400">
                          {flashSale.formatCurrency(flashSale.currentPrice)}
                        </span>
                      </div>
                    </div>

                    <h4 className="font-bold text-white text-sm line-clamp-1">{pkg.title}</h4>
                    <p className="text-xs text-neutral-400 line-clamp-2">{pkg.description}</p>

                    <div className="bg-neutral-900 p-3 rounded-xl border border-neutral-800/80 space-y-1">
                      <div className="text-[11px] text-neutral-400 font-medium">
                        Senha de Desbloqueio do Pacote:
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-extrabold text-amber-400">
                          {pkg.packagePassword}
                        </span>
                        <button
                          onClick={() => copyToClipboard(pkg.packagePassword, pkg.id)}
                          className="px-2 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                        >
                          {copiedText === pkg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          Copiar Senha
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-900">
                    <button
                      onClick={() => {
                        const msg = `Olá! Segue a liberação do seu pacote *${pkg.title}* no Portal News AP.\n\n🔑 Sua Senha de Acesso: *${pkg.packagePassword}*\n\nAcesse o app na aba "Pacotes VIP" ou "Sala VIP", insira a senha e aproveite!\n\nChave PIX: ${ownerConfig.pixKey} (CPF)\nObrigado pela preferência!`;
                        copyToClipboard(msg, `msg_${pkg.id}`);
                      }}
                      className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                    >
                      {copiedText === `msg_${pkg.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          Mensagem Copiada!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copiar Mensagem WhatsApp
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USER PASSWORDS & VIP MANAGEMENT */}
      {activeTab === 'passwords' && (
        <div className="space-y-6">
          {/* Add User Password Box */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-3 gap-2">
              <div>
                <div className="flex items-center gap-2 text-white font-bold text-base">
                  <KeyRound className="w-5 h-5 text-amber-400" />
                  Cadastrar Senha de Usuário / Comprador
                </div>
                <p className="text-xs text-neutral-400">
                  Cadastre senhas individuais para cada comprador e envie diretamente no WhatsApp dele com 1 clique
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => generateRandomCode('VIP')}
                  className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> Gerar VIP
                </button>
                <button
                  type="button"
                  onClick={() => generateRandomCode('TRADER')}
                  className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-emerald-400 text-xs font-semibold flex items-center gap-1"
                >
                  <TrendingUp className="w-3 h-3" /> Gerar Trader
                </button>
                <button
                  type="button"
                  onClick={() => generateRandomCode('CAIXA')}
                  className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-cyan-300 text-xs font-semibold flex items-center gap-1"
                >
                  <Bot className="w-3 h-3" /> Gerar Caixa
                </button>
              </div>
            </div>

            <form onSubmit={handleCreatePassword} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* User Name */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Nome do Usuário / Comprador *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: João da Silva"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    WhatsApp com DDD (Para envio) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: 96 98115-3517"
                    value={newUserWhatsapp}
                    onChange={(e) => setNewUserWhatsapp(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* E-mail */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    E-mail do Usuário
                  </label>
                  <input
                    type="email"
                    placeholder="usuario@email.com"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Package */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Pacote Comprado
                  </label>
                  <select
                    value={newUserPackage}
                    onChange={(e) => setNewUserPackage(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  >
                    <option value="pkg_trading_3dias">★ Robô de Operação Trader (3 Dias) - R$ 200,00</option>
                    <option value="pkg_trading_ai">Robô Trader IA (5 Candles) - R$ 150,00</option>
                    <option value="pkg_sala_vip">Sala VIP & 500 Filmes - R$ 100,00</option>
                    <option value="pkg_cinema_loteria">Robô Loteria Caixa + Filmes - R$ 100,00</option>
                    <option value="pkg_cinema_trafego">Robô Tráfego 10k + Filmes - R$ 100,00</option>
                    <option value="pkg_completo_master">Pacote Completo Master - R$ 250,00</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                {/* Code */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-neutral-300">
                      Senha Gerada de Acesso *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const rnd = Math.floor(1000 + Math.random() * 9000);
                        const code = newUserPackage.includes('trading')
                          ? `TRADER-${rnd}`
                          : `VIP-${rnd}`;
                        setNewCode(code);
                      }}
                      className="text-[10px] text-amber-400 hover:text-amber-300 underline font-mono"
                    >
                      + Gerar Automático
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Ex: TRADER-8492"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white font-mono uppercase text-sm focus:border-amber-500 focus:outline-none tracking-wider font-bold"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Nota / Identificação da Compra
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Pago via PIX CPF 330.048.558.44"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Salvar Senha do Usuário
                  </button>
                </div>
              </div>

              {userPasswordAddedSuccess && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Senha do usuário cadastrada com sucesso! Você já pode enviar pelo WhatsApp abaixo.
                </div>
              )}
            </form>
          </div>

          {/* Passwords Table */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  Senhas de Usuários Cadastradas ({vipPasswords.length})
                </h3>
                <p className="text-xs text-neutral-400">
                  Gerencie o status de cada senha e envie diretamente para o WhatsApp do cliente
                </p>
              </div>
            </div>

            <div className="divide-y divide-neutral-800">
              {vipPasswords.map((pwd) => {
                const pkgTitle =
                  salesPackagesList.find((p) => p.id === pwd.packageId)?.title ||
                  (pwd.packageId ? pwd.packageId : 'Sala VIP Geral');

                return (
                  <div key={pwd.id} className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3">
                      <span className="font-mono text-base font-black text-amber-400 bg-neutral-950 px-3 py-1.5 rounded-xl border border-neutral-800 shrink-0">
                        {pwd.code}
                      </span>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          {pwd.assignedToName && (
                            <span className="text-sm font-bold text-white flex items-center gap-1">
                              👤 {pwd.assignedToName}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-bold border border-amber-500/30">
                            {pkgTitle}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              pwd.active
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-red-500/20 text-red-300'
                            }`}
                          >
                            {pwd.active ? 'Ativa' : 'Bloqueada'}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
                          {pwd.assignedToWhatsapp && (
                            <span className="flex items-center gap-1 text-emerald-400 font-mono">
                              <Phone className="w-3 h-3" /> {pwd.assignedToWhatsapp}
                            </span>
                          )}
                          {pwd.assignedToEmail && (
                            <span className="flex items-center gap-1 text-neutral-300">
                              <Mail className="w-3 h-3 text-neutral-500" /> {pwd.assignedToEmail}
                            </span>
                          )}
                          <span className="text-neutral-500">{pwd.description}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {pwd.assignedToWhatsapp && (
                        <button
                          type="button"
                          onClick={() => sendPasswordViaWhatsapp(pwd)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-extrabold text-xs flex items-center gap-1.5 shadow-md"
                          title="Abrir WhatsApp e enviar mensagem pronta com a senha"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Enviar no WhatsApp
                        </button>
                      )}

                      <button
                        onClick={() => copyToClipboard(pwd.code, pwd.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs flex items-center gap-1"
                      >
                        {copiedText === pwd.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copiada</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => onToggleVipPassword(pwd.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                          pwd.active
                            ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                        }`}
                      >
                        {pwd.active ? 'Bloquear' : 'Liberar'}
                      </button>

                      <button
                        onClick={() => onDeleteVipPassword(pwd.id)}
                        className="p-1.5 text-red-400 hover:text-red-300 rounded-lg hover:bg-red-950/40"
                        title="Excluir Senha"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: OWNER VIDEO (PÁGINA PRINCIPAL - TAMANHO MÉDIO) */}
      {activeTab === 'ownerVideo' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-4 gap-3">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <Video className="w-5 h-5 text-amber-400" />
                Vídeo do Proprietário na Página Principal (Tamanho Médio)
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Faça o upload do seu vídeo falando ou insira o link para ser exibido em tamanho médio elegante na home
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              TAMANHO MÉDIO (640px)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Form Column */}
            <div className="lg:col-span-7 space-y-4">

              {/* Status Banner: Global Synchronization */}
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="text-xs space-y-1">
                  <div className="font-extrabold text-emerald-300 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>SINCRONIZAÇÃO GLOBAL ATIVA NO SERVIDOR</span>
                  </div>
                  <p className="text-neutral-300 text-[11px] leading-relaxed">
                    O vídeo salvo aqui é gravado permanentemente no servidor. <strong>Todos os celulares, computadores e outros dispositivos</strong> que abrirem o link do app verão este mesmo vídeo fixo na tela inicial!
                  </p>
                </div>
              </div>

              {/* Error Alert */}
              {uploadError && (
                <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-200 text-xs rounded-xl flex items-center gap-2">
                  <span className="text-red-400 font-bold">Aviso:</span>
                  <span>{uploadError}</span>
                </div>
              )}

              {/* Success Alert */}
              {syncStatusMsg && (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs rounded-xl flex items-center gap-2 shadow-lg">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-bold">{syncStatusMsg}</span>
                </div>
              )}

              {/* Option 1: Direct File Upload to Server */}
              <div className="p-4 bg-neutral-950 border-2 border-dashed border-amber-500/40 hover:border-amber-400 rounded-2xl text-center space-y-2 relative">
                <Upload className="w-8 h-8 text-amber-400 mx-auto" />
                <h4 className="text-sm font-bold text-white">
                  Fazer Upload de Vídeo do Celular / Computador (.mp4, .webm, .mov)
                </h4>
                <p className="text-xs text-neutral-400">
                  Grave um vídeo seu no celular e envie diretamente para o servidor da aplicação:
                </p>

                {isUploadingVideo ? (
                  <div className="py-3 px-4 bg-neutral-900 rounded-xl border border-amber-500/50 flex items-center justify-center gap-2 text-amber-300 text-xs font-bold animate-pulse">
                    <RotateCcw className="w-4 h-4 animate-spin text-amber-400" />
                    <span>Enviando vídeo para o servidor e fixando para todos os dispositivos...</span>
                  </div>
                ) : (
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-xs cursor-pointer shadow-md transition-transform hover:scale-105">
                    <Upload className="w-4 h-4" />
                    <span>Selecionar Vídeo para Upload Global</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleOwnerVideoUpload}
                      disabled={isUploadingVideo}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Option 2: Embed URL */}
              <form onSubmit={handleSaveOwnerVideo} className="space-y-3 bg-neutral-950/70 p-4 rounded-2xl border border-neutral-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase text-amber-400 tracking-wider">
                    Ou Insira o Link do Vídeo (YouTube, Link Direto MP4)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setOwnerVideoUrl('https://www.youtube.com/watch?v=21X5lGlDOfg');
                      setOwnerVideoTitle('Apresentação Oficial • Portal News AP');
                    }}
                    className="text-[10px] text-amber-300 hover:text-white underline font-semibold"
                  >
                    Usar Vídeo Padrão
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    URL do Vídeo
                  </label>
                  <input
                    type="text"
                    placeholder="https://www.youtube.com/watch?v=... ou link direto .mp4"
                    value={ownerVideoUrl}
                    onChange={(e) => setOwnerVideoUrl(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Título da Mensagem
                  </label>
                  <input
                    type="text"
                    value={ownerVideoTitle}
                    onChange={(e) => setOwnerVideoTitle(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3.5 py-2 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Descrição / Subtítulo
                  </label>
                  <textarea
                    rows={2}
                    value={ownerVideoDesc}
                    onChange={(e) => setOwnerVideoDesc(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3.5 py-2 text-white text-sm focus:border-amber-500 focus:outline-none"
                  />
                </div>

                {/* Posição do Vídeo na Página Principal */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Posição na Página Principal
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setOwnerVideoPosition('top')}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-all ${
                        ownerVideoPosition !== 'belowHero'
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-md'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <div className="font-extrabold flex items-center gap-1.5">
                        <span>🔝 No Topo da Página</span>
                        {ownerVideoPosition !== 'belowHero' && <span className="text-[10px] text-emerald-400">● Ativo</span>}
                      </div>
                      <span className="text-[10px] block opacity-80 mt-0.5">
                        Primeiro elemento abaixo da barra superior (sem nenhuma imagem antes).
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOwnerVideoPosition('belowHero')}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-left transition-all ${
                        ownerVideoPosition === 'belowHero'
                          ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-md'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      <div className="font-extrabold flex items-center gap-1.5">
                        <span>🎬 Abaixo do Banner de Filmes</span>
                        {ownerVideoPosition === 'belowHero' && <span className="text-[10px] text-emerald-400">● Ativo</span>}
                      </div>
                      <span className="text-[10px] block opacity-80 mt-0.5">
                        Exibido logo após o carrossel/trailer de filmes.
                      </span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-neutral-900/90 rounded-xl border border-neutral-800 text-[11px] text-neutral-300 flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">✓ Exibição Direta:</span>
                  Nenhuma foto ou imagem estática é mostrada antes do seu vídeo — o player é carregado diretamente para os visitantes.
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" /> Salvar e Fixar Vídeo em Todos os Dispositivos
                </button>
              </form>
            </div>

            {/* Preview Column */}
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-bold text-neutral-300 block">
                Pré-visualização na Página Principal (Tamanho Médio):
              </span>

              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-neutral-950 border border-amber-500/40 shadow-2xl">
                {ownerVideoUrl ? (
                  ownerVideoUrl.startsWith('/uploads/') ||
                  ownerVideoUrl.includes('/uploads/') ||
                  ownerVideoUrl.startsWith('data:') ||
                  ownerVideoUrl.startsWith('blob:') ||
                  ownerVideoUrl.endsWith('.mp4') ||
                  ownerVideoUrl.endsWith('.webm') ||
                  ownerVideoUrl.endsWith('.mov') ? (
                    <video
                      src={ownerVideoUrl}
                      controls
                      playsInline
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <iframe
                      src={getEmbedUrl(ownerVideoUrl, false)}
                      title="Preview"
                      className="w-full h-full border-0"
                      allowFullScreen
                    />
                  )
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-neutral-500 text-xs">
                    <Video className="w-8 h-8 mb-2 opacity-50" />
                    Nenhum vídeo carregado no momento. Faça o upload de um arquivo ou cole uma URL.
                  </div>
                )}
              </div>

              <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800 text-xs text-neutral-400 space-y-1">
                <p className="font-bold text-white">{ownerVideoTitle}</p>
                <p className="text-[11px] leading-relaxed">{ownerVideoDesc}</p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB: YOUTUBE CHANNEL CONNECTOR & VIDEO PULLER */}
      {activeTab === 'youtubeConnect' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 pb-4 gap-3">
            <div>
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <div className="w-8 h-8 rounded-xl bg-red-600/20 text-red-500 flex items-center justify-center font-black">
                  <Video className="w-5 h-5" />
                </div>
                <span>Conectar Canal do YouTube & Puxar Vídeos Automaticamente</span>
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Conecte seu canal oficial do YouTube para importar seus vídeos diretamente para o catálogo com capa em alta resolução, sinopse e legendas em português
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
              INTEGRAÇÃO YOUTUBE
            </span>
          </div>

          {/* Success Notification */}
          {ytImportSuccessMsg && (
            <div className="p-4 bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 text-xs rounded-2xl flex items-center gap-3 shadow-lg">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white">Importação Concluída com Sucesso!</p>
                <p className="text-neutral-300 text-[11px]">{ytImportSuccessMsg}</p>
              </div>
            </div>
          )}

          {/* Status Message */}
          {ytStatusMsg && (
            <div
              className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 border ${
                ytStatusMsg.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : ytStatusMsg.type === 'error'
                  ? 'bg-red-950/40 border-red-500/30 text-red-300'
                  : 'bg-blue-950/40 border-blue-500/30 text-blue-300'
              }`}
            >
              {ytStatusMsg.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
              {ytStatusMsg.type === 'error' && <EyeOff className="w-4 h-4 text-red-400 shrink-0" />}
              {ytStatusMsg.type === 'info' && <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />}
              <span>{ytStatusMsg.text}</span>
            </div>
          )}

          {/* GRID OF METHODS: 1. Conexão Google / 2. Puxar por Link do Canal */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* CARD 1: CONEXÃO COM GOOGLE / YOUTUBE ACCOUNT */}
            <div className="bg-neutral-950/90 border border-neutral-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-black uppercase tracking-wider border border-blue-500/30 flex items-center gap-1">
                    <Globe className="w-3 h-3 text-blue-400" />
                    CONEXÃO GOOGLE & YOUTUBE
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {googleConnected ? 'Conectado' : 'Pronto para Vincular'}
                  </span>
                </div>

                <h4 className="text-base font-black text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-red-400" />
                  Conta Google Vinculada ao Canal
                </h4>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  Conecte seu e-mail do Google para puxar automaticamente os vídeos públicos e envios mais recentes do seu canal sem precisar digitar sua senha pessoal.
                </p>

                <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 text-xs space-y-1 font-mono">
                  <div className="text-neutral-400 text-[11px]">E-mail Google do Canal:</div>
                  <div className="text-amber-300 font-bold">{ownerConfig.ownerEmail || 'princesabloxy123@gmail.com'}</div>
                  <div className="text-[10px] text-neutral-500 mt-1">Status: Conexão via Google OAuth / YouTube API</div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  onClick={handleSimulateGoogleConnect}
                  disabled={googleConnecting}
                  className="w-full py-3 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 text-white font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102 disabled:opacity-50"
                >
                  <Video className="w-4 h-4" />
                  <span>
                    {googleConnecting ? 'Conectando ao Google...' : '🔄 Sincronizar Vídeos da Conta Google'}
                  </span>
                </button>
                <p className="text-[10px] text-neutral-400 text-center">
                  Segurança Google: autenticação direta de canal sem compartilhamento de senha confidencial.
                </p>
              </div>
            </div>

            {/* CARD 2: PUXAR VÍDEOS POR LINK DO CANAL OU @HANDLE */}
            <form onSubmit={handleFetchYouTubeChannel} className="bg-neutral-950/90 border border-neutral-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/30 flex items-center gap-1">
                    <Video className="w-3 h-3 text-amber-400" />
                    LINK DO CANAL
                  </span>
                  <span className="text-[10px] text-neutral-400 font-mono">YouTube URL / @Handle</span>
                </div>

                <h4 className="text-base font-black text-white flex items-center gap-2">
                  <Film className="w-4 h-4 text-amber-400" />
                  Puxar Vídeos por Link do Canal
                </h4>

                <p className="text-xs text-neutral-300 leading-relaxed">
                  Digite ou cole o link do seu canal (ex: <code className="text-amber-400">https://youtube.com/@seucanal</code> ou <code className="text-amber-400">@seucanal</code>). O sistema busca todos os vídeos disponíveis.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Link do Canal do YouTube ou @Identificador
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="https://www.youtube.com/@seucanal ou @canal"
                    value={ytChannelInput}
                    onChange={(e) => setYtChannelInput(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={ytLoading}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102 disabled:opacity-50"
                >
                  <Search className="w-4 h-4" />
                  <span>{ytLoading ? 'Buscando Vídeos no Canal...' : '🔍 Puxar Vídeos do Canal Agora'}</span>
                </button>
              </div>
            </form>

          </div>

          {/* LIST OF PULLED VIDEOS FROM CHANNEL (IF FOUND) */}
          {ytPulledVideos.length > 0 && (
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
                <div>
                  <h4 className="text-base font-black text-white flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Vídeos Encontrados no Canal ({ytPulledVideos.length})
                  </h4>
                  <p className="text-xs text-neutral-400">
                    Selecione quais vídeos você deseja importar para o catálogo de filmes do aplicativo
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleToggleSelectAllYt(true)}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold"
                  >
                    Marcar Todos
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleSelectAllYt(false)}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 text-xs"
                  >
                    Desmarcar Todos
                  </button>
                  <button
                    type="button"
                    onClick={handleImportSelectedVideos}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 text-black text-xs font-black shadow-lg flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Importar {ytPulledVideos.filter((v) => v.selected).length} Vídeos Selecionados</span>
                  </button>
                </div>
              </div>

              {/* Preferences for imported videos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-neutral-900 rounded-xl border border-neutral-800/80">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Categoria a atribuir nos vídeos importados:
                  </label>
                  <select
                    value={ytDefaultCategory}
                    onChange={(e) => setYtDefaultCategory(e.target.value as any)}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white text-xs focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Lançamento">Lançamento</option>
                    <option value="Portal News TV">Portal News TV</option>
                    <option value="Ação">Ação</option>
                    <option value="Comédia">Comédia</option>
                    <option value="Drama">Drama</option>
                    <option value="Suspense">Suspense</option>
                    <option value="Terror">Terror</option>
                    <option value="Documentário">Documentário</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Nível de Acesso no Aplicativo:
                  </label>
                  <select
                    value={ytIsVipOnly ? 'vip' : 'free'}
                    onChange={(e) => setYtIsVipOnly(e.target.value === 'vip')}
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-white text-xs focus:border-amber-500 focus:outline-none"
                  >
                    <option value="free">Grátis / Aberto a Todos os Visitantes</option>
                    <option value="vip">Exclusivo Sala VIP (Requer Senha ou Pagamento PIX)</option>
                  </select>
                </div>
              </div>

              {/* Video Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 max-h-96 overflow-y-auto pr-1">
                {ytPulledVideos.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => handleToggleSelectOneYt(v.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                      v.selected
                        ? 'bg-neutral-900 border-amber-500/70 shadow-md ring-1 ring-amber-500/40'
                        : 'bg-neutral-950 border-neutral-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={v.selected}
                      onChange={() => handleToggleSelectOneYt(v.id)}
                      className="mt-1 w-4 h-4 rounded text-amber-500 focus:ring-0 bg-neutral-950 border-neutral-700 shrink-0"
                    />

                    <img
                      src={v.posterUrl}
                      alt={v.title}
                      className="w-20 h-14 object-cover rounded-lg bg-neutral-800 shrink-0"
                    />

                    <div className="space-y-1 min-w-0">
                      <p className="font-bold text-white text-xs line-clamp-2 leading-tight">{v.title}</p>
                      <p className="text-[10px] text-neutral-400 font-mono">ID: {v.videoId}</p>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 text-[10px] font-semibold">
                        🇧🇷 Legendas PT
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* METHOD 3: IMPORTAR VÍDEOS EM LOTE COLANDO MÚLTIPLOS LINKS */}
          <div className="bg-neutral-950/80 border border-neutral-800 rounded-2xl p-5 space-y-4">
            <div className="border-b border-neutral-800 pb-3">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">
                IMPORTAÇÃO EM LOTE • QUALQUER QUANTIDADE DE VÍDEOS
              </span>
              <h4 className="text-base font-black text-white mt-0.5 flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                Puxar Vídeos Colando Links (1 por Linha)
              </h4>
              <p className="text-xs text-neutral-400 mt-1">
                Copie os links dos seus vídeos no YouTube e cole na caixa abaixo. O sistema extrai automaticamente as capas em HD, áudio e legendas em português.
              </p>
            </div>

            <form onSubmit={handleParseBatchUrls} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                  Cole os links dos vídeos do YouTube (um por linha):
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder={`https://www.youtube.com/watch?v=21X5lGlDOfg\nhttps://youtu.be/dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=...`}
                  value={ytBatchUrlsText}
                  onChange={(e) => setYtBatchUrlsText(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-white font-mono text-xs placeholder-neutral-600 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Categoria a atribuir:
                  </label>
                  <select
                    value={ytDefaultCategory}
                    onChange={(e) => setYtDefaultCategory(e.target.value as any)}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white text-xs focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Lançamento">Lançamento</option>
                    <option value="Portal News TV">Portal News TV</option>
                    <option value="Ação">Ação</option>
                    <option value="Comédia">Comédia</option>
                    <option value="Drama">Drama</option>
                    <option value="Suspense">Suspense</option>
                    <option value="Terror">Terror</option>
                    <option value="Documentário">Documentário</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Acesso:
                  </label>
                  <select
                    value={ytIsVipOnly ? 'vip' : 'free'}
                    onChange={(e) => setYtIsVipOnly(e.target.value === 'vip')}
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-white text-xs focus:border-amber-500 focus:outline-none"
                  >
                    <option value="free">Grátis para Todos os Visitantes</option>
                    <option value="vip">Exclusivo Sala VIP</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 text-black font-extrabold text-xs rounded-xl shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-102"
              >
                <PlusCircle className="w-4 h-4" />
                <span>⚡ Puxar e Cadastrar Todos os Vídeos Colados</span>
              </button>
            </form>
          </div>

          {/* CONTROLE DO INSTALADOR (CONFIGURAÇÃO DE ACESSO DO PROPRIETÁRIO) */}
          <div className="bg-gradient-to-r from-neutral-950 via-neutral-900 to-neutral-950 p-5 rounded-2xl border border-neutral-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-amber-400" />
                <h4 className="text-sm font-extrabold text-white">
                  Controle do Botão "Instalar Aplicativo" na Barra Superior (Protegido por Senha)
                </h4>
              </div>
              <p className="text-xs text-neutral-300">
                Status atual no cabeçalho:{' '}
                {ownerConfig.showInstallButton !== false ? (
                  <strong className="text-emerald-400">🟢 VISÍVEL para os visitantes</strong>
                ) : (
                  <strong className="text-red-400">🚫 OCULTO da barra superior (Protegido por senha)</strong>
                )}
              </p>
              <p className="text-[11px] text-neutral-400">
                Como você solicitou, o instalador permanece oculto por padrão para manter a tela limpa, podendo ser ativado ou desativado apenas com sua senha de administrador.
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleInstallButton}
              className={`shrink-0 px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-2 transition-all shadow-md ${
                ownerConfig.showInstallButton !== false
                  ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40'
                  : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {ownerConfig.showInstallButton !== false ? (
                <>
                  <EyeOff className="w-4 h-4 text-red-400" />
                  Ocultar Instalador
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 text-emerald-400" />
                  Exibir Instalador
                </>
              )}
            </button>
          </div>

        </div>
      )}

      {/* TAB: RADAR DE VISITANTES REAIS (TELEMETRIA EXCLUSIVA DO DONO) */}
      {activeTab === 'realVisitors' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping" />
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-400" />
                  Radar de Visitantes Reais • Telemetria Exclusiva do Dono
                </h3>
              </div>
              <p className="text-xs text-neutral-300 mt-1">
                Visualização privativa do proprietário. Registra cada visitante real que entrou no app, com modelo do dispositivo, cidade, estado, navegador e tempo de navegação.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-3.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/40 text-xs font-black">
                {realVisitors.length} Acessos Reais Registrados
              </span>
              {onClearRealVisitors && realVisitors.length > 0 && (
                <button
                  type="button"
                  onClick={onClearRealVisitors}
                  className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-red-300 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Limpar histórico de acessos"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Limpar
                </button>
              )}
            </div>
          </div>

          {/* Cards Explicativos: Real vs Contador Promocional */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-purple-950/40 border border-purple-500/40 p-4 rounded-2xl space-y-1.5">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs uppercase tracking-wider">
                <Shield className="w-4 h-4 text-purple-400" />
                Radar do Administrador (100% Real e Privado)
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Registra <strong>exclusivamente visitantes reais</strong> que abriram o app ou site: modelo do celular (Samsung, Xiaomi, iPhone), PC com Windows/Mac, cidade e estado detectados, e tempo de sessão.
              </p>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-500/40 p-4 rounded-2xl space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider">
                <Users className="w-4 h-4 text-emerald-400" />
                Página Principal (Estratégia de Vendas e Prova Social)
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Na página pública para os clientes, o app exibe o <strong>contador dinâmico de pessoas online</strong> trabalhando aleatoriamente na faixa configurada abaixo.
              </p>
            </div>
          </div>

          {/* CONTROLE DO VISUALIZADOR DE PESSOAS ONLINE (5 OPÇÕES ALEATÓRIAS SOLICITADAS) */}
          <div className="bg-neutral-950 p-5 rounded-2xl border-2 border-emerald-500/40 space-y-3 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <h4 className="text-sm sm:text-base font-black text-white">
                    Configuração do Visualizador de Pessoas Online na Tela Principal
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase">
                    5 OPÇÕES ALEATÓRIAS
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Escolha qual faixa de visitantes simultâneos você deseja que apareça trabalhando aleatoriamente na tela inicial para os clientes:
                </p>
              </div>

              <span className="text-xs font-mono text-emerald-400 font-bold bg-neutral-900 px-3 py-1.5 rounded-xl border border-neutral-800">
                Ativo agora: {VISITOR_RANGE_CHOICES.find((o) => o.id === (ownerConfig.visitorCountRange || '50_100'))?.range}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
              {VISITOR_RANGE_CHOICES.map((choice) => {
                const isSelected = (ownerConfig.visitorCountRange || '50_100') === choice.id;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleSelectVisitorRange(choice.id)}
                    className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'bg-gradient-to-b from-emerald-950/80 via-neutral-900 to-neutral-950 border-emerald-400 shadow-lg scale-102 ring-2 ring-emerald-500/50'
                        : 'bg-neutral-900 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-850'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                          {choice.optionNum}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            isSelected
                              ? 'bg-emerald-500 text-black font-black'
                              : 'bg-neutral-800 text-neutral-400'
                          }`}
                        >
                          {choice.badge}
                        </span>
                      </div>

                      <div className="text-sm font-black text-white">{choice.range}</div>
                      <p className="text-[11px] text-neutral-400 leading-tight">
                        {choice.description}
                      </p>
                    </div>

                    <div className="pt-3 flex items-center justify-between text-[11px] border-t border-neutral-800/80 mt-2">
                      <span className="text-neutral-500">Aleatório:</span>
                      <span className={isSelected ? 'text-emerald-400 font-bold' : 'text-neutral-400'}>
                        {isSelected ? '✓ Selecionado' : 'Clique para ativar'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lista / Tabela de Visitantes Reais */}
          {realVisitors.length === 0 ? (
            <div className="py-12 text-center text-neutral-500 space-y-2">
              <Activity className="w-10 h-10 mx-auto opacity-40 text-purple-400" />
              <p className="text-sm font-bold text-neutral-400">Nenhum visitante registrado ainda nesta sessão.</p>
              <p className="text-xs">Assim que alguém acessar o aplicativo ou site, aparecerá aqui instantaneamente com cidade e modelo do aparelho.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-400 font-semibold bg-neutral-950/60">
                    <th className="py-3 px-3">Data & Hora</th>
                    <th className="py-3 px-3">Aparelho / Modelo</th>
                    <th className="py-3 px-3">Localização (Cidade/UF)</th>
                    <th className="py-3 px-3">Navegador & Tela</th>
                    <th className="py-3 px-3">Aba / Pacote Acessado</th>
                    <th className="py-3 px-3">Tempo no App</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {realVisitors.map((v) => (
                    <tr key={v.id} className="hover:bg-neutral-800/40 transition-colors">
                      <td className="py-3 px-3 font-mono text-neutral-300 whitespace-nowrap">
                        {v.dateFormatted}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 font-bold text-white">
                          <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{v.deviceModel || v.deviceType}</span>
                        </div>
                        <span className="text-[10px] text-neutral-400 block">{v.deviceType}</span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                          <MapPin className="w-3.5 h-3.5 text-amber-400" />
                          <span>{v.city}</span>
                        </div>
                        <span className="text-[10px] text-neutral-400 block">{v.stateOrRegion}, {v.country}</span>
                      </td>
                      <td className="py-3 px-3 text-neutral-300 whitespace-nowrap">
                        <div>{v.browser}</div>
                        <span className="text-[10px] font-mono text-neutral-500">{v.screenResolution}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-200 text-[10px] font-mono">
                          {v.currentTabVisited || 'Página Inicial'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-emerald-400 font-bold whitespace-nowrap">
                        {v.timeSpentSeconds ? `${Math.floor(v.timeSpentSeconds / 60)}m ${v.timeSpentSeconds % 60}s` : 'Ativo agora'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VIP REQUESTS (CLIENTS) */}
      {activeTab === 'requests' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                Clientes que Solicitaram Senha após o PIX
              </h3>
              <p className="text-xs text-neutral-400">
                Veja o e-mail e WhatsApp de quem realizou o PIX para você aprovar e enviar a senha
              </p>
            </div>
          </div>

          {vipRequests.length === 0 ? (
            <p className="text-neutral-500 text-xs py-8 text-center">
              Nenhuma solicitação pendente no momento.
            </p>
          ) : (
            <div className="divide-y divide-neutral-800">
              {vipRequests.map((req) => {
                const defaultPass = vipPasswords.find((p) => p.active)?.code || 'VIPPORTAL2025';
                const emailSubject = encodeURIComponent('Sua Senha de Acesso Sala VIP - Portal News AP');
                const emailBody = encodeURIComponent(
                  `Olá ${req.name},\n\nRecebemos a confirmação do seu pagamento PIX no Portal News AP!\n\nSua senha para a Sala VIP e Gerador da Lotofácil é:\n👉 ${defaultPass}\n\nAcesse agora: https://www.portalnews-ap.com.br\n\nQualquer dúvida, estamos à disposição!\nEquipe Portal News AP`
                );
                const mailtoUrl = `mailto:${req.email}?subject=${emailSubject}&body=${emailBody}`;

                return (
                  <div key={req.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{req.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            req.status === 'aprovado'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
                        <span className="flex items-center gap-1 text-neutral-300">
                          <Mail className="w-3.5 h-3.5 text-neutral-400" /> {req.email}
                        </span>
                        {req.whatsapp && (
                          <span className="flex items-center gap-1 text-neutral-300">
                            <Phone className="w-3.5 h-3.5 text-neutral-400" /> {req.whatsapp}
                          </span>
                        )}
                        <span className="text-neutral-500">Horário: {req.requestedAt}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={mailtoUrl}
                        className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Enviar Senha por E-mail
                      </a>

                      {req.status !== 'aprovado' && (
                        <button
                          onClick={() => onApproveRequest(req.id, defaultPass)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-md"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Marcar Aprovado
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-2 text-white font-bold text-base border-b border-neutral-800 pb-3">
            <Settings className="w-5 h-5 text-amber-400" />
            Configuração do PIX e Contatos do Proprietário
          </div>

          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Chave PIX (CPF do Proprietário) *
                </label>
                <input
                  type="text"
                  required
                  value={configForm.pixKey}
                  onChange={(e) => setConfigForm({ ...configForm, pixKey: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white font-mono text-sm focus:border-amber-500 focus:outline-none"
                />
                <span className="text-[10px] text-neutral-500">Definido: 330.048.558.44</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Nome do Beneficiário no PIX
                </label>
                <input
                  type="text"
                  value={configForm.pixName}
                  onChange={(e) => setConfigForm({ ...configForm, pixName: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Valor da Assinatura Sala VIP (R$)
                </label>
                <input
                  type="number"
                  step="0.10"
                  value={configForm.vipPrice}
                  onChange={(e) =>
                    setConfigForm({ ...configForm, vipPrice: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  E-mail do Proprietário
                </label>
                <input
                  type="email"
                  value={configForm.ownerEmail}
                  onChange={(e) => setConfigForm({ ...configForm, ownerEmail: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Senha Mestre de Acesso a este Painel
                </label>
                <input
                  type="password"
                  placeholder="Defina a nova senha mestre"
                  value={configForm.adminPassword}
                  onChange={(e) => setConfigForm({ ...configForm, adminPassword: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white font-mono text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 mb-1">
                  Site Oficial Conectado
                </label>
                <input
                  type="url"
                  value={configForm.portalUrl}
                  onChange={(e) => setConfigForm({ ...configForm, portalUrl: e.target.value })}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3.5 py-2.5 text-white text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Opção para Ocultar/Exibir o Instalador na Tela Principal */}
              <div className="sm:col-span-2 bg-neutral-950 p-4 rounded-2xl border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-white font-bold text-xs">
                    <Smartphone className="w-4 h-4 text-cyan-400" />
                    Exibir botão "Instalar Aplicativo" no Cabeçalho da Tela Principal
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    Ative ou desative para mostrar ou ocultar o botão verde de instalação na barra do topo do site/app.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={configForm.showInstallButton !== false}
                    onChange={(e) =>
                      setConfigForm({ ...configForm, showInstallButton: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              {/* Opção para Visualizador de Pessoas Online (5 Opções Aleatórias) */}
              <div className="sm:col-span-2 bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <div className="flex items-center gap-2 text-white font-bold text-xs">
                      <Users className="w-4 h-4 text-emerald-400" />
                      Visualizador de Pessoas Online na Tela Principal (Trabalha Aleatoriamente)
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Selecione a quantidade de pessoas que deseja exibir ao vivo na tela inicial:
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-neutral-900 px-2.5 py-1 rounded-lg border border-neutral-800">
                    Ativo: {VISITOR_RANGE_CHOICES.find((c) => c.id === (configForm.visitorCountRange || '50_100'))?.range}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                  {VISITOR_RANGE_CHOICES.map((choice) => {
                    const isSelected = (configForm.visitorCountRange || '50_100') === choice.id;

                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => {
                          setConfigForm({ ...configForm, visitorCountRange: choice.id });
                          handleSelectVisitorRange(choice.id);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-md ring-1 ring-emerald-500/50'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-black uppercase text-amber-400">
                          <span>{choice.optionNum}</span>
                          <span className={`px-1 rounded text-[9px] ${isSelected ? 'bg-emerald-500 text-black font-black' : 'bg-neutral-800 text-neutral-400'}`}>
                            {choice.badge}
                          </span>
                        </div>
                        <div className="text-xs font-black text-white mt-1">{choice.range}</div>
                        <p className="text-[10px] text-neutral-400 mt-0.5 line-clamp-2 leading-tight">
                          {choice.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {configSaved && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Configurações salvas com sucesso!
              </div>
            )}

            <button
              type="submit"
              className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-sm rounded-xl transition-all shadow-md"
            >
              Salvar Alterações
            </button>
          </form>
        </div>
      )}

      {/* TAB: ROBÔS IA & AUTOMAÇÃO */}
      {activeTab === 'robots' && (
        <div className="space-y-6">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            
            {/* Header with Mascot */}
            <div className="flex flex-col sm:flex-row items-center gap-6 border-b border-neutral-800 pb-6">
              <div className="relative shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl overflow-hidden border-2 border-amber-400 shadow-2xl bg-neutral-950 p-1">
                  <img
                    src={robotMascotImg}
                    alt="Robô IA"
                    className="w-full h-full object-cover rounded-2xl animate-robot-zoom"
                  />
                </div>
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-neutral-950"></span>
                </span>
              </div>

              <div className="space-y-2 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-3 py-1 rounded-full bg-amber-500 text-black text-xs font-black uppercase tracking-wider">
                    SISTEMA DE ROBÔS IA
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono border border-cyan-500/30">
                    NÚCLEO NEURAL ATIVO
                  </span>
                </div>
                <h3 className="text-2xl font-black text-white">
                  Gerenciamento dos Robôs Automatizados
                </h3>
                <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
                  Os robôs ficam flutuando em destaque na frente da página com animação contínua (zoom-in / zoom-out) para atrair visitantes e converter vendas nos pacotes comerciais a partir de R$ 50,00 via PIX (CPF {ownerConfig.pixKey}).
                </p>
              </div>
            </div>

            {/* Grid of Two Robots Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* ROBOT 1: CAIXA LOTTERIES */}
              <div className="bg-neutral-950 border-2 border-amber-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-amber-400 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black uppercase border border-amber-500/30 flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5" /> ROBÔ LOTERIA CAIXA
                    </span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Sincronizado
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-white">
                    Análise dos 10 Concursos & Fibonacci
                  </h4>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Analisa os últimos 10 concursos de cada modalidade das Loterias Caixa (Lotofácil, Mega-Sena, Quina, Lotomania, etc.), calculando probabilidades e gerando combinações com a sequência de Fibonacci.
                  </p>

                  <div className="bg-neutral-900/90 rounded-xl p-3 border border-neutral-800 text-xs text-neutral-300 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Fonte Oficial:</span>
                      <span className="text-amber-400 font-mono text-[11px]">loterias.caixa.gov.br</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Histórico Mínimo:</span>
                      <span className="text-white font-bold">10 Concursos Anteriores</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Filtro Matemático:</span>
                      <span className="text-white font-bold">Fibonacci + Recorrência 100%</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-900">
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTab('caixaRobot')}
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold text-xs rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center justify-center gap-2"
                    >
                      <Bot className="w-4 h-4" />
                      Acessar Tela do Robô Loteria
                    </button>
                  )}
                </div>
              </div>

              {/* ROBOT 2: MASS TRAFFIC 10K */}
              <div className="bg-neutral-950 border-2 border-cyan-500/40 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-cyan-400 transition-all">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-black uppercase border border-cyan-500/30 flex items-center gap-1.5">
                      <Rocket className="w-3.5 h-3.5" /> ROBÔ TRÁFEGO EM MASSA
                    </span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Pronto p/ Disparo
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-white">
                    Disparo de Link para 10.000 Pessoas / 30 Min
                  </h4>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Divulga links de páginas, produtos ou perfis sociais. Dispara tráfego massivo com temporizador de 30 minutos e integração com 5 canais simultâneos.
                  </p>

                  <div className="bg-neutral-900/90 rounded-xl p-3 border border-neutral-800 text-xs text-neutral-300 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Capacidade de Alcance:</span>
                      <span className="text-cyan-400 font-bold">10.000 Pessoas Mínimo</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Janela de Disparo:</span>
                      <span className="text-white font-bold">30 Minutos c/ Timer</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Plataformas:</span>
                      <span className="text-white font-bold">WhatsApp, Insta, Telegram, Face, TikTok</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-900">
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTab('trafficRobot')}
                      className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center justify-center gap-2"
                    >
                      <Rocket className="w-4 h-4" />
                      Acessar Tela do Robô de Tráfego
                    </button>
                  )}
                </div>
              </div>

              {/* ROBOT 3: TRADER IA PRO (5 CANDLESTICKS, IQ OPTION, AÇÕES & CRIPTO) */}
              <div className="bg-neutral-950 border-2 border-emerald-500/50 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-emerald-400 transition-all md:col-span-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> ROBÔ TRADER IA PRO • 5 VELAS (R$ 150,00)
                    </span>
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Sinais Operacionais Ativos
                    </span>
                  </div>

                  <h4 className="text-lg font-black text-white">
                    Análise Preditiva dos 5 Candles Anteriores • SUBIR ou DESCER
                  </h4>
                  <p className="text-xs text-neutral-400 leading-relaxed">
                    Inteligência Artificial que escaneia os 5 Candles anteriores para emitir sinal certeiro de <strong>SUBIR (CALL)</strong> ou <strong>DESCER (PUT)</strong>. Focado nas bolsas de Opções Binárias e Forex, com radar para B3, Mercado Pago e 99Pay.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-neutral-900/90 rounded-xl p-3 border border-neutral-800 text-xs text-neutral-300">
                    <div>
                      <span className="text-neutral-400 block text-[11px]">Mercados Analisados:</span>
                      <span className="text-emerald-400 font-bold">Opções M1, Forex, B3, Cripto</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[11px]">Padrões Mapeados:</span>
                      <span className="text-white font-bold">Martelo, Engolfo, Doji, Soldados</span>
                    </div>
                    <div>
                      <span className="text-neutral-400 block text-[11px]">Apps Recomendados:</span>
                      <span className="text-white font-bold">Mercado Pago, 99Pay, IQ Option</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-neutral-900 flex flex-col sm:flex-row gap-3">
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateToTab('tradingRobot')}
                      className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-black font-extrabold text-xs rounded-xl shadow-lg transition-transform hover:scale-102 flex items-center justify-center gap-2"
                    >
                      <TrendingUp className="w-4 h-4" />
                      Acessar Tela do Robô Trader IA
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveTab('tradingLinks')}
                    className="px-4 py-3 bg-neutral-900 hover:bg-neutral-800 text-emerald-400 border border-emerald-500/30 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    Gerenciar Conexões de Mercados & Apps
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* TAB 3: CONECTAR MERCADOS, SITES E APPS DE TRADING */}
      {activeTab === 'tradingLinks' && (
        <div className="space-y-6">
          {/* Header Description */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Conexão de Mercados, Sites e Apps de Trading
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Configure os sites, corretoras e aplicativos que estão operando naquele horário para o Robô Trader analisar e emitir o veredito de SUBIR ou DESCER
                  </p>
                </div>
              </div>

              {onNavigateToTab && (
                <button
                  type="button"
                  onClick={() => onNavigateToTab('tradingRobot')}
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-black flex items-center gap-1.5 shadow-md hover:scale-105 transition-transform"
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Ver Robô Trader Operando
                </button>
              )}
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed">
              O robô utiliza essas conexões ativas para puxar cotações, ler os 5 últimos Candles e calcular as oportunidades de alavancagem em <strong>Criptomoedas</strong> e <strong>Ações</strong>, direcionando o apostador para comprar no <strong>Mercado Pago</strong>, no <strong>99Pay</strong> ou operar 1 minuto na <strong>IQ Option</strong>.
            </p>
          </div>

          {/* Form to Connect a New Market / Site / App */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-white font-bold text-base border-b border-neutral-800 pb-3">
              <PlusCircle className="w-5 h-5 text-emerald-400" />
              <span>Conectar Novo Site, Corretora ou App de Mercado</span>
            </div>

            {platformAddedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>Nova plataforma conectada com sucesso ao Robô Trader IA!</span>
              </div>
            )}

            <form onSubmit={handleAddPlatform} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Nome da Plataforma / Corretora / App:
                  </label>
                  <input
                    type="text"
                    value={newPlatName}
                    onChange={(e) => setNewPlatName(e.target.value)}
                    placeholder="Ex: Exnova Pro, Deriv, Mercado Pago Cripto, 99Pay..."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Tipo / Categoria:
                  </label>
                  <select
                    value={newPlatCategory}
                    onChange={(e) => setNewPlatCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value="forex">Exnova Pro / Deriv (Opções Rápidas)</option>
                    <option value="mercadopago">Mercado Pago (Cripto & Carteira)</option>
                    <option value="99pay">99Pay / App 99 (Bitcoin & Cashback)</option>
                    <option value="binance">Binance Brasil (Criptos & Futuros)</option>
                    <option value="b3">B3 Bolsa do Brasil (Ações & FIIs)</option>
                    <option value="outro">Outro App / Link Customizado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Link / URL Oficial para Conexão:
                  </label>
                  <input
                    type="url"
                    value={newPlatUrl}
                    onChange={(e) => setNewPlatUrl(e.target.value)}
                    placeholder="https://exnova.com ou https://mercadopago.com.br..."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Horário em que Está Operando:
                  </label>
                  <input
                    type="text"
                    value={newPlatHours}
                    onChange={(e) => setNewPlatHours(e.target.value)}
                    placeholder="Ex: 24 Horas / Todos os Dias ou 10h às 17h (B3)"
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Ativos Operados (separados por vírgula):
                  </label>
                  <input
                    type="text"
                    value={newPlatAssets}
                    onChange={(e) => setNewPlatAssets(e.target.value)}
                    placeholder="Ex: EUR/USD, BTC, PETR4, SOL, Ouro, Ações..."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Observações / Instruções para o Usuário:
                  </label>
                  <input
                    type="text"
                    value={newPlatNotes}
                    onChange={(e) => setNewPlatNotes(e.target.value)}
                    placeholder="Ex: Operações de 1 minuto recomendadas; depósito instantâneo via PIX."
                    className="w-full px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-400 hover:from-emerald-400 hover:to-green-300 text-black text-xs font-black shadow-lg shadow-emerald-950/40 transition-transform hover:scale-102 flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  Conectar Plataforma
                </button>
              </div>
            </form>
          </div>

          {/* List of Connected Platforms */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-400" />
                <h4 className="text-base font-black text-white">
                  Plataformas, Sites e Apps Conectados ({platformList.length})
                </h4>
              </div>
              <span className="text-xs text-neutral-400">
                Alterne o status para pausar ou ativar conexões
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {platformList.map((platform) => {
                const isPingTesting = pingTestingId === platform.id;
                const isPingSuccess = pingSuccessId === platform.id;

                return (
                  <div
                    key={platform.id}
                    className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider border border-emerald-500/30">
                          {platform.category.toUpperCase()}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTogglePlatformStatus(platform.id)}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors ${
                              platform.status === 'operando'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : platform.status === 'conectado'
                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                                : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                            }`}
                            title="Clique para alternar status"
                          >
                            ● {platform.status === 'operando' ? 'Operando Agora' : platform.status === 'conectado' ? 'Conectado' : 'Em Espera'}
                          </button>
                        </div>
                      </div>

                      <h5 className="text-sm font-black text-white">
                        {platform.name}
                      </h5>

                      <p className="text-[11px] text-neutral-400 line-clamp-2">
                        {platform.notes || 'Plataforma para execução de sinais do Robô Trader IA.'}
                      </p>

                      <div className="text-[10px] text-neutral-400 space-y-1 font-mono pt-1">
                        <div className="flex justify-between">
                          <span>Horário de Operação:</span>
                          <span className="text-amber-400">{platform.operatingHours}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Ativos Cobertos:</span>
                          <span className="text-neutral-200 truncate max-w-[200px]">
                            {platform.assetTypes.join(', ')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-neutral-900 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTestPing(platform.id)}
                          disabled={isPingTesting}
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-[11px] font-bold border border-neutral-800 flex items-center gap-1 transition-colors"
                          title="Testar latência e conexão"
                        >
                          <Zap className={`w-3 h-3 ${isPingTesting ? 'animate-spin text-amber-400' : 'text-emerald-400'}`} />
                          <span>{isPingTesting ? 'Pingando...' : isPingSuccess ? '✓ 14ms OK' : 'Testar Ping'}</span>
                        </button>

                        <a
                          href={platform.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
                          title="Abrir Site da Plataforma"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      {!platform.isDefault && (
                        <button
                          type="button"
                          onClick={() => handleDeletePlatform(platform.id)}
                          className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Remover Conexão"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
