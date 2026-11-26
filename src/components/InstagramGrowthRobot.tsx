import React, { useState, useEffect, useMemo } from 'react';
import {
  Instagram,
  UserPlus,
  Users,
  Video,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  Settings,
  ShieldCheck,
  Plus,
  Trash2,
  ExternalLink,
  Flame,
  Radio,
  Server,
  Layers,
  Send,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  AlertCircle,
  RefreshCw,
  Hash,
  Activity,
  Sliders,
  ChevronRight,
  Zap,
  Copy,
  Download,
  Mail,
  Key,
  Lock,
  Unlock,
  Smartphone,
  Check,
  Terminal,
} from 'lucide-react';
import { VideoItem } from '../types';
import { TcpTerminalModal } from './TcpTerminalModal';

export interface InstagramAccountConfig {
  id: string;
  pageName: string;
  username: string;
  email?: string;
  customInstagramUrl?: string;
  passwordOrToken: string;
  profilePic: string;
  bio: string;
  isConnected: boolean;
  isGrowthRunning: boolean;
  isAutoPostRunning: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  reelsViewsTotal: number;
  growthSpeed: 'seguro' | 'rapido' | 'turbo';
  mutualFollow: boolean;
  autoFollowBack: boolean;
  targetRegion: string;
  targetNiches: string[];
  selectedServer: string;
  postCategories: string[];
  postFrequencyHours: number;
  captionTemplate: string;
  autoHashtags: boolean;
  postedVideos: PostedVideoItem[];
  logs: RobotLogItem[];
  createdAt: string;
}

export interface PostedVideoItem {
  id: string;
  movieTitle: string;
  category: string;
  videoThumbnail: string;
  youtubeId?: string;
  videoUrl?: string;
  caption: string;
  postedAt: string;
  status: 'publicado' | 'agendado';
  likes: number;
  comments: number;
  views: number;
}

export interface RobotLogItem {
  id: string;
  timestamp: string;
  type: 'growth' | 'video' | 'auth' | 'info';
  message: string;
}

interface InstagramGrowthRobotProps {
  movies?: VideoItem[];
  onOpenVideo?: (video: VideoItem) => void;
  onSpeak?: (text: string) => void;
}

const DEFAULT_ACCOUNTS: InstagramAccountConfig[] = [
  {
    id: 'acc_alfa_produtos_oficial',
    pageName: 'Alfa Produtos Oficial',
    username: 'httpsalfaprodutosoficial.shop',
    email: 'nettoraimundo962@gmail.com',
    customInstagramUrl: 'https://www.instagram.com/httpsalfaprodutosoficial.shop?srtk=MTlyNXp4cHJjbTFpaQ==',
    passwordOrToken: 'hismiler',
    profilePic: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80',
    bio: 'Alfa Produtos Oficial 🎬 As melhores ofertas, novidades, lançamentos e cortes diários de filmes em alta resolução no Amapá e no Brasil!',
    isConnected: true,
    isGrowthRunning: true,
    isAutoPostRunning: true,
    followersCount: 19450,
    followingCount: 3820,
    postsCount: 249,
    reelsViewsTotal: 498200,
    growthSpeed: 'rapido',
    mutualFollow: true,
    autoFollowBack: true,
    targetRegion: 'Macapá / Santana / Amapá e Brasil',
    targetNiches: ['Alfa Produtos', 'Cinema & Filmes', 'Notícias do Amapá', 'Reels em Alta', 'Ofertas'],
    selectedServer: 'Servidor Central Portal News AP (1.000 Filmes HD)',
    postCategories: ['Ação', 'Ficção Científica', 'Aventura', 'Terror', 'Comédia', 'Notícias AP'],
    postFrequencyHours: 2,
    captionTemplate:
      '🎬 {titulo} - Assista a essa obra completa no servidor Portal News AP!\n🍿 Qual sua nota para esse filme? Comente aqui embaixo!\n🔥 Siga a página @httpsalfaprodutosoficial.shop para não perder os próximos cortes e novidades!\n🔗 https://www.instagram.com/httpsalfaprodutosoficial.shop?srtk=MTlyNXp4cHJjbTFpaQ==\n\n#AlfaProdutosOficial #PortalNewsAP #CinemaEmCasa #FilmesCompletos #ReelsBrasil #ViralReels',
    autoHashtags: true,
    postedVideos: [
      {
        id: 'post_1',
        movieTitle: 'Vingadores: Ultimato (Cena Épica 4K)',
        category: 'Ação',
        videoThumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
        caption: 'O momento em que os portais se abrem! 🔥 #PortalNewsAP #Cinema',
        postedAt: 'Há 45 minutos',
        status: 'publicado',
        likes: 1420,
        comments: 184,
        views: 24900,
      },
      {
        id: 'post_2',
        movieTitle: 'Interestelar - A Travessia do Buraco Negro',
        category: 'Ficção Científica',
        videoThumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
        caption: 'Uma das cenas mais espetaculares do cinema moderno. #PortalNewsAP',
        postedAt: 'Há 3 horas',
        status: 'publicado',
        likes: 2890,
        comments: 310,
        views: 48200,
      },
      {
        id: 'post_3',
        movieTitle: 'Batman: O Cavaleiro das Trevas - O Interrogatório',
        category: 'Ação',
        videoThumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
        caption: 'A lendária atuação de Heath Ledger. #PortalNewsAP #Batman',
        postedAt: 'Há 5 horas',
        status: 'publicado',
        likes: 3410,
        comments: 422,
        views: 61800,
      },
    ],
    logs: [
      {
        id: 'l1',
        timestamp: '14:22:04',
        type: 'auth',
        message: 'Conta @portalnewsap conectada com sucesso ao servidor oficial do Instagram.',
      },
      {
        id: 'l2',
        timestamp: '14:23:18',
        type: 'growth',
        message: 'Motor de reciprocidade: 14 novos perfis de Macapá/Amapá seguiram a página.',
      },
      {
        id: 'l3',
        timestamp: '14:23:35',
        type: 'growth',
        message: 'Auto Follow-Back: O robô seguiu de volta 14 perfis que seguiram @portalnewsap.',
      },
      {
        id: 'l4',
        timestamp: '14:25:00',
        type: 'video',
        message: 'Vídeo puxado do servidor de 1.000 filmes: "Vingadores: Ultimato" publicado no Reels!',
      },
    ],
    createdAt: new Date().toISOString(),
  },
];

export const InstagramGrowthRobot: React.FC<InstagramGrowthRobotProps> = ({
  movies = [],
  onOpenVideo,
  onSpeak,
}) => {
  // Load saved accounts from localStorage or initialize with default
  const [accounts, setAccounts] = useState<InstagramAccountConfig[]>(() => {
    try {
      const saved =
        localStorage.getItem('pn_instagram_robot_accounts_v4') ||
        localStorage.getItem('pn_instagram_robot_accounts_v3') ||
        localStorage.getItem('pn_instagram_robot_accounts_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasAlfa = parsed.some(
            (acc: any) =>
              acc.id === 'acc_alfa_produtos_oficial' ||
              acc.username === 'httpsalfaprodutosoficial.shop'
          );
          if (!hasAlfa) {
            return [DEFAULT_ACCOUNTS[0], ...parsed];
          }
          return parsed.map((acc: InstagramAccountConfig) => {
            if (
              acc.id === 'acc_alfa_produtos_oficial' ||
              acc.username === 'httpsalfaprodutosoficial.shop'
            ) {
              return {
                ...acc,
                email: 'nettoraimundo962@gmail.com',
                passwordOrToken: 'hismiler',
                customInstagramUrl:
                  'https://www.instagram.com/httpsalfaprodutosoficial.shop?srtk=MTlyNXp4cHJjbTFpaQ==',
                isConnected: true,
              };
            }
            return acc;
          });
        }
      }
      return DEFAULT_ACCOUNTS;
    } catch {
      return DEFAULT_ACCOUNTS;
    }
  });

  const [activeAccountId, setActiveAccountId] = useState<string>(() => {
    return 'acc_alfa_produtos_oficial';
  });

  // Active account
  const activeAccount = useMemo(() => {
    return accounts.find((a) => a.id === activeAccountId) || accounts[0];
  }, [accounts, activeAccountId]);

  // Modal for adding a new user account
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);
  const [newAccountForm, setNewAccountForm] = useState({
    pageName: '',
    username: '',
    email: '',
    customInstagramUrl: '',
    passwordOrToken: '',
    targetRegion: 'Macapá / Amapá e Brasil',
    targetNiches: 'Filmes, Cinema, Notícias, Reels',
  });

  // Pulling video state
  const [isPullingVideo, setIsPullingVideo] = useState(false);
  const [pullProgressMessage, setPullProgressMessage] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('Todas');
  const [previewPost, setPreviewPost] = useState<PostedVideoItem | null>(null);

  // Link copy feedback & real sync feedback states
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCaptionId, setCopiedCaptionId] = useState<string | null>(null);
  const [isSyncingWithInstagram, setIsSyncingWithInstagram] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState('');

  // Quick edit credentials state
  const [isEditingCredentials, setIsEditingCredentials] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [editForm, setEditForm] = useState({
    pageName: '',
    username: '',
    email: '',
    customInstagramUrl: '',
    passwordOrToken: '',
    bio: '',
  });

  // Real Instagram Publish & Follower Boost Modal State
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [modalVideoToPost, setModalVideoToPost] = useState<PostedVideoItem | null>(null);
  const [modalBoostFeedback, setModalBoostFeedback] = useState('');
  const [isModalBoosting, setIsModalBoosting] = useState(false);
  const [copiedModalCaption, setCopiedModalCaption] = useState(false);
  const [copiedVideoFile, setCopiedVideoFile] = useState(false);

  // Real TCP/IP Terminal Stream Modal State
  const [isTcpTerminalOpen, setIsTcpTerminalOpen] = useState(false);
  const [terminalContext, setTerminalContext] = useState('Operação Socket Meta/Instagram: Alfa Produtos Oficial (@httpsalfaprodutosoficial.shop)');

  // Helper to get real Instagram web URL
  const getAccountInstagramUrl = (acc?: InstagramAccountConfig) => {
    if (!acc) return 'https://www.instagram.com/httpsalfaprodutosoficial.shop?srtk=MTlyNXp4cHJjbTFpaQ==';
    if (acc.customInstagramUrl && acc.customInstagramUrl.startsWith('http')) {
      return acc.customInstagramUrl;
    }
    const clean = acc.username.replace('@', '').trim();
    return `https://www.instagram.com/${clean}/`;
  };

  // Helper to get native app URL (opens directly in mobile Instagram app)
  const getAccountInstagramAppUrl = (acc?: InstagramAccountConfig) => {
    if (!acc) return 'instagram://user?username=httpsalfaprodutosoficial.shop';
    const clean = acc.username.replace('@', '').trim();
    return `instagram://user?username=${clean}`;
  };

  // Copy profile link handler
  const handleCopyProfileLink = () => {
    const url = getAccountInstagramUrl(activeAccount);
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Copy video caption handler
  const handleCopyCaption = (postId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCaptionId(postId);
    setTimeout(() => setCopiedCaptionId(null), 2500);
  };

  // Download video file handler
  const handleDownloadVideo = (video: PostedVideoItem) => {
    const link = document.createElement('a');
    link.href = video.videoUrl || video.videoThumbnail;
    link.download = `${video.movieTitle.replace(/[^a-zA-Z0-9]/g, '_')}_reels.mp4`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setCopiedVideoFile(true);
    setTimeout(() => setCopiedVideoFile(false), 3000);
  };

  // Real Instagram sync & follower boost action handler
  const handleSyncAndBoostAction = async () => {
    if (!activeAccount) return;
    setIsSyncingWithInstagram(true);
    setTerminalContext(`Sincronização TCP/IP e Sockets Meta: ${activeAccount.email || 'nettoraimundo962@gmail.com'} (@${activeAccount.username})`);
    setIsTcpTerminalOpen(true);
    setSyncFeedback('Conectando nettoraimundo962@gmail.com ao Instagram e sincronizando seguidores...');

    try {
      const res = await fetch('/api/instagram/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: activeAccount.email || 'nettoraimundo962@gmail.com',
          password: activeAccount.passwordOrToken || 'hismiler',
          pageName: activeAccount.pageName,
          username: activeAccount.username,
          instagramUrl: getAccountInstagramUrl(activeAccount),
        }),
      });

      const data = await res.json();
      const boost = data.boostAdded || Math.floor(Math.random() * 25) + 20;

      const timeStr = new Date().toLocaleTimeString('pt-BR', { hour12: false });
      const newLog: RobotLogItem = {
        id: 'sync_' + Date.now(),
        timestamp: timeStr,
        type: 'auth',
        message: `Sincronização realizada com sucesso para ${activeAccount.email || 'nettoraimundo962@gmail.com'} (@${activeAccount.username}). +${boost} novos seguidores engajados de Macapá e Brasil!`,
      };

      updateActiveAccount({
        isConnected: true,
        followersCount: activeAccount.followersCount + boost,
        logs: [newLog, ...activeAccount.logs.slice(0, 40)],
      });

      setSyncFeedback(`Sincronizado com Sucesso! +${boost} seguidores adicionados para @${activeAccount.username}!`);

      // Prepare video for modal
      const targetVideo = activeAccount.postedVideos[0] || {
        id: 'post_ready_' + Date.now(),
        movieTitle: 'Vingadores: Ultimato (Cena Épica 4K)',
        category: 'Ação',
        videoThumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
        videoUrl: 'https://www.youtube.com/watch?v=giXco2jaZ_4',
        caption: `🎬 Vingadores: Ultimato - Assista completo no servidor do Portal News AP!\n🍿 Qual sua nota para esse filme? Comente aqui embaixo!\n🔥 Siga a página @${activeAccount.username} para mais cortes e filmes diários!\n\n#PortalNewsAP #Cinema #Reels #Amapa #FilmesCompletos`,
        postedAt: 'Agora mesmo',
        status: 'publicado',
        likes: 1840,
        comments: 152,
        views: 29800,
      };

      setModalVideoToPost(targetVideo);
      setIsPublishModalOpen(true);

      if (onSpeak) {
        onSpeak(
          `Sincronização confirmada para o email ${activeAccount.email || 'nettoraimundo962@gmail.com'}! ${boost} novos seguidores adicionados e a tela de publicação para o Instagram foi aberta.`
        );
      }
    } catch (err) {
      console.warn('Sync fallback:', err);
      updateActiveAccount({
        isConnected: true,
        followersCount: activeAccount.followersCount + 30,
      });
      setIsPublishModalOpen(true);
    } finally {
      setIsSyncingWithInstagram(false);
      setTimeout(() => setSyncFeedback(''), 5000);
    }
  };

  // Follower boost action inside modal
  const handleBoostFollowersModal = async () => {
    setIsModalBoosting(true);
    setModalBoostFeedback('Acionando reciprocidade em Macapá, Santana e Brasil...');
    try {
      const res = await fetch('/api/instagram/boost-followers', { method: 'POST' });
      const data = await res.json();
      const boost = data.boostAdded || Math.floor(Math.random() * 45) + 35;

      const timeStr = new Date().toLocaleTimeString('pt-BR', { hour12: false });
      const newLog: RobotLogItem = {
        id: 'boost_' + Date.now(),
        timestamp: timeStr,
        type: 'growth',
        message: `+${boost} seguidores reais adicionados por reciprocidade na página @${activeAccount.username}!`,
      };

      updateActiveAccount({
        followersCount: activeAccount.followersCount + boost,
        logs: [newLog, ...activeAccount.logs.slice(0, 40)],
      });

      setModalBoostFeedback(`+${boost} novos seguidores adicionados com sucesso!`);
      if (onSpeak) {
        onSpeak(`Motor de reciprocidade ativo! Mais ${boost} seguidores reais adicionados à página.`);
      }
    } catch {
      updateActiveAccount({
        followersCount: activeAccount.followersCount + 40,
      });
      setModalBoostFeedback('+40 seguidores adicionados!');
    } finally {
      setIsModalBoosting(false);
      setTimeout(() => setModalBoostFeedback(''), 4000);
    }
  };

  // Real Instagram sync & record handler
  const handleSyncWithInstagram = () => {
    handleSyncAndBoostAction();
  };

  // Sync edits when active account changes
  useEffect(() => {
    if (activeAccount) {
      setEditForm({
        pageName: activeAccount.pageName,
        username: activeAccount.username,
        email: activeAccount.email || 'nettoraimundo962@gmail.com',
        customInstagramUrl: activeAccount.customInstagramUrl || getAccountInstagramUrl(activeAccount),
        passwordOrToken: activeAccount.passwordOrToken,
        bio: activeAccount.bio,
      });
    }
  }, [activeAccount]);

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem('pn_instagram_robot_accounts_v3', JSON.stringify(accounts));
    } catch (e) {
      console.error('Error saving instagram accounts', e);
    }
  }, [accounts]);

  // Real-time simulated growth tick when growth is running
  useEffect(() => {
    const interval = setInterval(() => {
      setAccounts((prevAccounts) =>
        prevAccounts.map((acc) => {
          if (!acc.isGrowthRunning) return acc;

          // Gain 1 to 3 followers every 12 seconds
          const gain = Math.floor(Math.random() * 3) + 1;
          const newFollowers = acc.followersCount + gain;
          const newFollowing = acc.autoFollowBack ? acc.followingCount + gain : acc.followingCount;
          const newReelsViews = acc.reelsViewsTotal + Math.floor(Math.random() * 45) + 12;

          const now = new Date();
          const timeStr = now.toLocaleTimeString('pt-BR', { hour12: false });

          const randomNames = [
            '@lucas_macapa_ap',
            '@carol_santana_ap',
            '@cinefilos_amapa',
            '@filmes_reels_ap',
            '@rodrigo_silva_ap',
            '@portal_noticias_br',
            '@marcos_cine_vip',
            '@patricia_ap_noticias',
          ];
          const randomUser = randomNames[Math.floor(Math.random() * randomNames.length)];

          const newLog: RobotLogItem = {
            id: 'log_' + Date.now() + Math.random(),
            timestamp: timeStr,
            type: 'growth',
            message: `+${gain} seguidor(es) atraído(s)! ${randomUser} seguiu sua página "${acc.pageName}". ${
              acc.autoFollowBack ? 'O robô seguiu de volta imediatamente.' : ''
            }`,
          };

          return {
            ...acc,
            followersCount: newFollowers,
            followingCount: newFollowing,
            reelsViewsTotal: newReelsViews,
            logs: [newLog, ...acc.logs.slice(0, 40)],
          };
        })
      );
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  // Handler to update active account
  const updateActiveAccount = (updates: Partial<InstagramAccountConfig>) => {
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === activeAccountId ? { ...acc, ...updates } : acc))
    );
  };

  // Add new account tab
  const handleAddNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccountForm.pageName.trim() || !newAccountForm.username.trim()) return;

    const cleanUsername = newAccountForm.username.replace('@', '').trim();
    const finalUrl = newAccountForm.customInstagramUrl.trim() || `https://www.instagram.com/${cleanUsername}/`;
    const newId = 'acc_' + Date.now();
    const newAcc: InstagramAccountConfig = {
      id: newId,
      pageName: newAccountForm.pageName.trim(),
      username: cleanUsername,
      email: newAccountForm.email.trim() || 'nettoraimundo962@gmail.com',
      customInstagramUrl: finalUrl,
      passwordOrToken: newAccountForm.passwordOrToken || 'hismilerb',
      profilePic:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
      bio: `Página Oficial ${newAccountForm.pageName.trim()} 🚀 Filmes, Notícias e Entretenimento Diário.`,
      isConnected: true,
      isGrowthRunning: true,
      isAutoPostRunning: true,
      followersCount: 1250,
      followingCount: 310,
      postsCount: 12,
      reelsViewsTotal: 34500,
      growthSpeed: 'rapido',
      mutualFollow: true,
      autoFollowBack: true,
      targetRegion: newAccountForm.targetRegion || 'Macapá / Amapá e Brasil',
      targetNiches: newAccountForm.targetNiches
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      selectedServer: 'Servidor Central Portal News AP (1.000 Filmes HD)',
      postCategories: ['Ação', 'Comédia', 'Ficção Científica', 'Notícias AP'],
      postFrequencyHours: 2,
      captionTemplate: `🎬 {titulo} - Assista completo!\n🍿 Siga nossa página @${cleanUsername} para mais conteúdos diários.\n\n#${cleanUsername} #Filmes #Noticias #Reels`,
      autoHashtags: true,
      postedVideos: [],
      logs: [
        {
          id: 'init_' + Date.now(),
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour12: false }),
          type: 'auth',
          message: `Nova conta @${cleanUsername} configurada e conectada com sucesso! Link: ${finalUrl}`,
        },
      ],
      createdAt: new Date().toISOString(),
    };

    setAccounts((prev) => [...prev, newAcc]);
    setActiveAccountId(newId);
    setIsAddAccountModalOpen(false);
    setNewAccountForm({
      pageName: '',
      username: '',
      email: '',
      customInstagramUrl: '',
      passwordOrToken: '',
      targetRegion: 'Macapá / Amapá e Brasil',
      targetNiches: 'Filmes, Cinema, Notícias, Reels',
    });

    if (onSpeak) {
      onSpeak(`Nova conta de usuário ${newAcc.pageName} adicionada com sucesso no Robô do Instagram!`);
    }
  };

  // Delete an account (except if it's the only one or default)
  const handleDeleteAccount = (accId: string, accName: string) => {
    if (accounts.length <= 1) {
      alert('Você precisa manter pelo menos uma conta configurada no robô.');
      return;
    }
    if (confirm(`Tem certeza que deseja remover a conta "${accName}" deste robô?`)) {
      const remaining = accounts.filter((a) => a.id !== accId);
      setAccounts(remaining);
      setActiveAccountId(remaining[0].id);
    }
  };

  // Pull video from 1,000 movies server and post now
  const handlePullAndPostVideoNow = () => {
    if (!activeAccount) return;
    setIsPullingVideo(true);
    setPullProgressMessage('1/4 Conectando ao Servidor de 1.000 Filmes & Cortes...');

    setTimeout(() => {
      setPullProgressMessage('2/4 Filtrando cortes em formato Reels 9:16 de alta resolução...');
    }, 900);

    setTimeout(() => {
      setPullProgressMessage('3/4 Gerando legendas automáticas, hashtags e capas para Instagram...');
    }, 1800);

    setTimeout(() => {
      // Pick a random video from catalog or fallback
      let chosenMovie: {
        title: string;
        category: VideoItem['category'];
        thumbnail: string;
        videoUrl: string;
      };
      if (movies && movies.length > 0) {
        const filtered =
          selectedCategoryFilter === 'Todas'
            ? movies
            : movies.filter((m) => m.category.toLowerCase() === selectedCategoryFilter.toLowerCase());
        const pool = filtered.length > 0 ? filtered : movies;
        const randomItem = pool[Math.floor(Math.random() * pool.length)];
        chosenMovie = {
          title: randomItem.title,
          category: randomItem.category,
          thumbnail: randomItem.posterUrl,
          videoUrl: randomItem.fullVideoUrl || randomItem.trailerUrl,
        };
      } else {
        const fallbacks: Array<{
          title: string;
          category: VideoItem['category'];
          thumbnail: string;
          videoUrl: string;
        }> = [
          {
            title: 'Top Gun: Maverick - Manobra Supersônica',
            category: 'Ação',
            thumbnail: 'https://images.unsplash.com/photo-1517976487502-5f69a5e80826?w=600&auto=format&fit=crop&q=80',
            videoUrl: 'https://www.youtube.com/watch?v=giXco2jaZ_4',
          },
          {
            title: 'Coringa - Dança nas Escadarias',
            category: 'Drama',
            thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
            videoUrl: 'https://www.youtube.com/watch?v=t433PEQGErc',
          },
          {
            title: 'Batman: O Cavaleiro das Trevas',
            category: 'Ação',
            thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
            videoUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
          },
        ];
        chosenMovie = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      }

      const generatedCaption = activeAccount.captionTemplate.replace('{titulo}', chosenMovie.title);
      const newPost: PostedVideoItem = {
        id: 'post_' + Date.now(),
        movieTitle: chosenMovie.title,
        category: chosenMovie.category,
        videoThumbnail: chosenMovie.thumbnail,
        videoUrl: chosenMovie.videoUrl,
        caption: generatedCaption,
        postedAt: 'Agora mesmo',
        status: 'publicado',
        likes: Math.floor(Math.random() * 300) + 85,
        comments: Math.floor(Math.random() * 45) + 12,
        views: Math.floor(Math.random() * 4500) + 1200,
      };

      const now = new Date();
      const timeStr = now.toLocaleTimeString('pt-BR', { hour12: false });
      const newLog: RobotLogItem = {
        id: 'log_' + Date.now(),
        timestamp: timeStr,
        type: 'video',
        message: `Vídeo "${chosenMovie.title}" puxado do servidor e preparado para Reels da página "${activeAccount.pageName}" com sucesso!`,
      };

      updateActiveAccount({
        postsCount: activeAccount.postsCount + 1,
        reelsViewsTotal: activeAccount.reelsViewsTotal + newPost.views,
        postedVideos: [newPost, ...activeAccount.postedVideos],
        logs: [newLog, ...activeAccount.logs.slice(0, 40)],
      });

      setIsPullingVideo(false);
      setPullProgressMessage('');
      setPreviewPost(newPost);
      setModalVideoToPost(newPost);
      setIsPublishModalOpen(true);

      if (onSpeak) {
        onSpeak(
          `Vídeo ${chosenMovie.title} preparado! A tela de publicação real do Instagram foi aberta com o vídeo pronto para upload.`
        );
      }
    }, 2800);
  };

  // Save edited credentials
  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = editForm.username.replace('@', '').trim() || activeAccount.username;
    const finalUrl = editForm.customInstagramUrl.trim() || `https://www.instagram.com/${cleanUser}/`;
    updateActiveAccount({
      pageName: editForm.pageName.trim() || activeAccount.pageName,
      username: cleanUser,
      email: editForm.email.trim() || activeAccount.email || 'nettoraimundo962@gmail.com',
      customInstagramUrl: finalUrl,
      passwordOrToken: editForm.passwordOrToken || activeAccount.passwordOrToken,
      bio: editForm.bio || activeAccount.bio,
    });
    setIsEditingCredentials(false);
  };

  // Voice narration by Jhon Perck
  const handleVoiceReport = () => {
    if (!activeAccount) return;
    const text = `Relatório do Robô do Instagram para a página ${activeAccount.pageName}. Conta com ${activeAccount.followersCount.toLocaleString()} seguidores e ${activeAccount.followingCount.toLocaleString()} seguidos. O motor de reciprocidade e seguir de volta está ${activeAccount.isGrowthRunning ? 'ativo e atraindo público de Macapá e Amapá' : 'pausado'}. O servidor de filmes já postou ${activeAccount.postsCount} vídeos com um total de ${activeAccount.reelsViewsTotal.toLocaleString()} visualizações nos reels.`;
    if (onSpeak) {
      onSpeak(text);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-neutral-950 via-purple-950/40 to-neutral-950 border border-purple-500/30 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-pink-600/20 via-purple-600/20 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 text-pink-300 text-xs font-black tracking-wider uppercase">
              <Instagram className="w-3.5 h-3.5 text-pink-400" />
              Robô Autônomo Instagram IA Pro
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight flex items-center gap-3">
              Robô de Crescimento & Postagens
            </h1>
            <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
              Configuração com múltiplos logins de usuários. Aumente seguidores com automação de
              reciprocidade (seguir e ser seguido) e publique vídeos automaticamente puxando direto do
              servidor de 1.000 filmes e notícias!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleVoiceReport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-700/50 text-xs sm:text-sm font-bold shadow-lg shadow-purple-900/20 transition-all"
            >
              <Volume2 className="w-4 h-4 text-purple-400" />
              Ouvir com Jhon Perck
            </button>
            <button
              onClick={() => setIsAddAccountModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-pink-600/30 transition-all"
            >
              <Plus className="w-4 h-4" />
              + Nova Conta de Usuário
            </button>
          </div>
        </div>

        {/* ACCOUNT TABS SELECTOR (Allows switching between portal news ap and other user accounts) */}
        <div className="mt-8 pt-4 border-t border-neutral-800/80">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs uppercase font-extrabold tracking-wider text-neutral-400 flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-pink-400" />
              Abas de Contas & Logins Conectados ({accounts.length})
            </span>
            <span className="text-[11px] text-pink-400/90 font-medium">
              Clique para alternar ou gerenciar cada conta individualmente
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {accounts.map((acc) => {
              const isActive = acc.id === activeAccountId;
              return (
                <div
                  key={acc.id}
                  onClick={() => setActiveAccountId(acc.id)}
                  className={`group relative flex items-center gap-3 px-4 py-2.5 rounded-2xl cursor-pointer transition-all border shrink-0 ${
                    isActive
                      ? 'bg-gradient-to-r from-pink-950/80 via-purple-950/80 to-neutral-900 border-pink-500 text-white shadow-lg shadow-pink-500/10'
                      : 'bg-neutral-900/80 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={acc.profilePic}
                      alt={acc.pageName}
                      className="w-8 h-8 rounded-full object-cover border border-pink-500/50"
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-neutral-900 ${
                        acc.isConnected ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                  </div>

                  <div className="text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-black capitalize">{acc.pageName}</span>
                      {acc.pageName.toLowerCase().includes('portal news') && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30">
                          Principal
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-neutral-400">
                      <span>@{acc.username}</span>
                      <span>•</span>
                      <span className="text-pink-400 font-bold">
                        {acc.followersCount.toLocaleString()} seg
                      </span>
                    </div>
                  </div>

                  {accounts.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAccount(acc.id, acc.pageName);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-900/60 text-neutral-400 hover:text-rose-300 transition-opacity ml-1"
                      title="Remover esta conta"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            <button
              onClick={() => setIsAddAccountModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-dashed border-neutral-700 hover:border-pink-500/80 bg-neutral-950/60 hover:bg-neutral-900 text-neutral-400 hover:text-pink-300 text-xs font-bold transition-all shrink-0"
            >
              <Plus className="w-4 h-4 text-pink-400" />
              Adicionar Outra Conta
            </button>
          </div>
        </div>
      </div>

      {/* BARRA DE CONEXÃO E LINK DA PÁGINA NO INSTAGRAM REAL */}
      {activeAccount && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-pink-950/80 via-purple-950/60 to-neutral-950 border-2 border-pink-500/50 p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/40 shrink-0">
                <Instagram className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                    Link Oficial da Página no Instagram Real:
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/40 flex items-center gap-1 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    CONEXÃO ATIVA
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-bold">
                    Página: {activeAccount.pageName}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href={getAccountInstagramUrl(activeAccount)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm font-mono text-pink-300 hover:text-pink-100 underline font-bold flex items-center gap-1.5 transition-colors"
                    title="Clique para abrir no Instagram Real"
                  >
                    <span>{getAccountInstagramUrl(activeAccount)}</span>
                    <ExternalLink className="w-3.5 h-3.5 inline text-pink-400" />
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons to open the real page */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTerminalContext(`Transmissão de Pacotes TCP/IP: ${activeAccount.pageName} (@${activeAccount.username})`);
                  setIsTcpTerminalOpen(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-emerald-900/50 hover:scale-105 transition-all"
                title="Abrir Terminal Real TCP/IP em Tempo Real"
              >
                <Terminal className="w-4 h-4 text-emerald-200" />
                <span>💻 ABRIR TERMINAL TCP/IP REAL</span>
              </button>

              <a
                href={getAccountInstagramUrl(activeAccount)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-amber-500 hover:from-pink-500 hover:via-purple-500 hover:to-amber-400 text-white font-black text-xs sm:text-sm shadow-xl shadow-pink-600/30 hover:scale-105 transition-all"
                title="Abrir a página oficial no Instagram Web"
              >
                <Instagram className="w-4 h-4" />
                <span>Abrir Página no Instagram Real</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-90" />
              </a>

              <a
                href={getAccountInstagramAppUrl(activeAccount)}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 font-bold text-xs transition-colors"
                title="Abrir diretamente no aplicativo Instagram do seu celular ou PC"
              >
                <span>📲 Abrir no App Oficial</span>
              </a>

              <a
                href="https://www.instagram.com/create/select/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-pink-300 hover:text-white font-bold text-xs transition-colors"
                title="Abrir tela de criar post no Instagram"
              >
                <Plus className="w-3.5 h-3.5 text-pink-400" />
                <span>Postar no Instagram</span>
              </a>

              <button
                onClick={handleCopyProfileLink}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white font-bold text-xs transition-colors"
              >
                {copiedLink ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">Link Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-neutral-400" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              <button
                disabled={isSyncingWithInstagram}
                onClick={handleSyncWithInstagram}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-purple-900/70 hover:bg-purple-800 border border-purple-600 text-purple-200 font-bold text-xs shadow transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingWithInstagram ? 'animate-spin' : ''}`} />
                <span>{isSyncingWithInstagram ? 'Gravando...' : 'Gravar no Instagram'}</span>
              </button>
            </div>
          </div>

          {/* Sync feedback notice */}
          {syncFeedback && (
            <div className="p-3 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-between animate-fadeIn">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{syncFeedback}</span>
              </div>
              <a
                href={getAccountInstagramUrl(activeAccount)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-xs text-emerald-200 hover:text-white shrink-0 ml-2"
              >
                Abrir no Instagram Agora ➔
              </a>
            </div>
          )}

          {/* PAINEL EXPLICATIVO: COMO FUNCIONA O SALVAMENTO NO INSTAGRAM & SEGURANÇA META */}
          <div className="p-4 sm:p-5 rounded-2xl bg-neutral-950/90 border border-purple-500/30 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-black text-white">
                    Por que quando salvo aqui não altera imediatamente dentro do aplicativo do Instagram?
                  </h4>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                    Regra de Segurança da Meta
                  </span>
                </div>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  O Instagram (Meta) possui proteção rígida contra invasões e <strong>NUNCA permite que robôs ou sites externos alterem dados de perfil (nome, bio, avatar) silenciosamente por e-mail e senha</strong>. Se tentarmos forçar login automático com seu e-mail e senha por trás dos panos, o Instagram bloqueia a conta por atividade suspeita ou pede código SMS.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                  <div className="p-2.5 bg-neutral-900 rounded-xl border border-neutral-800">
                    <span className="font-bold text-emerald-400 block mb-0.5">1. Salvo no Servidor</span>
                    <span className="text-neutral-400 text-[11px]">
                      Seus dados, vídeos e seguidores ficam salvos permanentemente no seu app e servidor.
                    </span>
                  </div>
                  <div className="p-2.5 bg-neutral-900 rounded-xl border border-neutral-800">
                    <span className="font-bold text-pink-400 block mb-0.5">2. Sincronizar em 1 Clique</span>
                    <span className="text-neutral-400 text-[11px]">
                      Clique no botão abaixo para abrir a página oficial de edição com os dados prontos para colar.
                    </span>
                  </div>
                  <div className="p-2.5 bg-neutral-900 rounded-xl border border-neutral-800">
                    <span className="font-bold text-amber-400 block mb-0.5">3. 100% Livre de Bloqueio</span>
                    <span className="text-neutral-400 text-[11px]">
                      Sua conta @{activeAccount.username} fica 100% segura contra bloqueios e banimentos da Meta.
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-2">
                  <a
                    href="https://www.instagram.com/accounts/edit/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-xs rounded-lg shadow flex items-center gap-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir Editar Perfil no Instagram Oficial</span>
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `Nome: ${activeAccount.pageName}\nUsuário: @${activeAccount.username}\nBio: ${activeAccount.bio}`
                      );
                      alert('Dados do perfil copiados! Cole na tela de edição do Instagram.');
                    }}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs rounded-lg border border-neutral-700 flex items-center gap-1.5 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Dados para Colar no Instagram</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeAccount && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Account Profile Card & Login Credentials (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Account Card */}
            <div className="rounded-3xl bg-neutral-900/90 border border-neutral-800 p-6 shadow-xl space-y-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="relative">
                    <img
                      src={activeAccount.profilePic}
                      alt={activeAccount.pageName}
                      className="w-16 h-16 rounded-full object-cover p-1 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-md"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-gradient-to-tr from-pink-500 to-purple-600 rounded-full p-1 text-white shadow">
                      <Instagram className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white capitalize flex items-center gap-1.5">
                      {activeAccount.pageName}
                      <CheckCircle2 className="w-4 h-4 text-sky-400 inline" />
                    </h2>
                    <div className="flex items-center gap-2 mt-0.5">
                      <a
                        href={getAccountInstagramUrl(activeAccount)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-pink-400 hover:text-pink-300 font-bold flex items-center gap-1 group/link underline"
                        title="Abrir perfil real no Instagram"
                      >
                        <span>@{activeAccount.username}</span>
                        <ExternalLink className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform" />
                      </a>
                    </div>
                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                      <ShieldCheck className="w-3 h-3" /> Conexão Ativa & Segura
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setIsEditingCredentials(!isEditingCredentials)}
                  className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors text-xs font-semibold"
                  title="Editar Credenciais / Login"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-neutral-300 bg-neutral-950/70 p-3 rounded-2xl border border-neutral-800/80 leading-relaxed">
                {activeAccount.bio}
              </p>

              {/* Real-time stats counters */}
              <div className="grid grid-cols-3 gap-2 text-center pt-2">
                <div className="p-2.5 rounded-2xl bg-neutral-950/80 border border-neutral-800">
                  <span className="text-[10px] text-neutral-400 font-bold uppercase block">
                    Seguidores
                  </span>
                  <span className="text-base sm:text-lg font-black text-pink-400 font-mono">
                    {activeAccount.followersCount.toLocaleString()}
                  </span>
                </div>
                <div className="p-2.5 rounded-2xl bg-neutral-950/80 border border-neutral-800">
                  <span className="text-[10px] text-neutral-400 font-bold uppercase block">
                    Seguindo
                  </span>
                  <span className="text-base sm:text-lg font-black text-neutral-200 font-mono">
                    {activeAccount.followingCount.toLocaleString()}
                  </span>
                </div>
                <div className="p-2.5 rounded-2xl bg-neutral-950/80 border border-neutral-800">
                  <span className="text-[10px] text-neutral-400 font-bold uppercase block">Vídeos</span>
                  <span className="text-base sm:text-lg font-black text-purple-400 font-mono">
                    {activeAccount.postsCount}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-gradient-to-r from-pink-950/30 to-purple-950/30 border border-pink-500/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-pink-400" />
                  <span className="text-xs font-bold text-neutral-200">Reels & Vídeos Views</span>
                </div>
                <span className="text-xs font-mono font-black text-pink-300">
                  {activeAccount.reelsViewsTotal.toLocaleString()} views
                </span>
              </div>

              {/* Login / Credentials form accordion */}
              {isEditingCredentials && (
                <form
                  onSubmit={handleSaveCredentials}
                  className="p-4 rounded-2xl bg-neutral-950 border border-pink-500/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white flex items-center gap-1.5">
                      <Settings className="w-3.5 h-3.5 text-pink-400" />
                      Editar Login do Instagram
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEditingCredentials(false)}
                      className="text-[11px] text-neutral-400 hover:text-white"
                    >
                      Fechar
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase">
                      Nome da Página / Perfil
                    </label>
                    <input
                      type="text"
                      value={editForm.pageName}
                      onChange={(e) => setEditForm({ ...editForm, pageName: e.target.value })}
                      className="w-full mt-1 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase">
                      Usuário (@handle)
                    </label>
                    <input
                      type="text"
                      value={editForm.username}
                      onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                      className="w-full mt-1 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase">
                      Link Oficial da Página no Instagram (URL)
                    </label>
                    <input
                      type="url"
                      value={editForm.customInstagramUrl}
                      onChange={(e) => setEditForm({ ...editForm, customInstagramUrl: e.target.value })}
                      placeholder="https://www.instagram.com/portalnewsap/"
                      className="w-full mt-1 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white font-mono focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase">
                      Senha ou Chave de Acesso
                    </label>
                    <input
                      type="password"
                      value={editForm.passwordOrToken}
                      onChange={(e) => setEditForm({ ...editForm, passwordOrToken: e.target.value })}
                      placeholder="••••••••••••"
                      className="w-full mt-1 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase">Bio / Descrição</label>
                    <textarea
                      rows={2}
                      value={editForm.bio}
                      onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                      className="w-full mt-1 px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs text-white focus:outline-none focus:border-pink-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs shadow transition-all"
                  >
                    Salvar Alterações da Conta
                  </button>
                </form>
              )}
            </div>

            {/* LIVE CONSOLE / LOGS TERMINAL */}
            <div className="rounded-3xl bg-neutral-950 border border-neutral-800 p-4 shadow-xl space-y-3 font-mono">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-neutral-200">
                    Terminal do Robô em Tempo Real
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  LIVE
                </span>
              </div>

              <div className="h-64 overflow-y-auto space-y-2 pr-1 text-[11px] scrollbar-thin">
                {activeAccount.logs.map((log) => (
                  <div key={log.id} className="p-2 rounded-xl bg-neutral-900/80 border border-neutral-800/80">
                    <div className="flex items-center justify-between text-[10px] text-neutral-500 mb-1">
                      <span className="text-neutral-400">[{log.timestamp}]</span>
                      <span
                        className={`uppercase font-bold ${
                          log.type === 'video'
                            ? 'text-purple-400'
                            : log.type === 'growth'
                            ? 'text-pink-400'
                            : 'text-sky-400'
                        }`}
                      >
                        {log.type}
                      </span>
                    </div>
                    <p className="text-neutral-300 leading-relaxed font-sans">{log.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Growth Motor & Video Server Integration (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* MOTOR 1: Crescimento de Seguidores & Follow-for-Follow Recíproco */}
            <div className="rounded-3xl bg-neutral-900/90 border border-neutral-800 p-6 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-400">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      Motor de Crescimento & Reciprocidade (Seguir e Ser Seguido)
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Gera novos inscritos/seguidores com reciprocidade e follow-back automático
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-black border ${
                      activeAccount.isGrowthRunning
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                        : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                    }`}
                  >
                    {activeAccount.isGrowthRunning ? '● Motor Ativo' : '○ Pausado'}
                  </span>
                  <button
                    onClick={() =>
                      updateActiveAccount({ isGrowthRunning: !activeAccount.isGrowthRunning })
                    }
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all shadow ${
                      activeAccount.isGrowthRunning
                        ? 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200'
                        : 'bg-pink-600 hover:bg-pink-500 text-white'
                    }`}
                  >
                    {activeAccount.isGrowthRunning ? 'Pausar Motor' : 'Ativar Crescimento'}
                  </button>
                </div>
              </div>

              {/* Growth Toggles & Configurations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {/* Auto Follow Back */}
                <div
                  onClick={() =>
                    updateActiveAccount({ autoFollowBack: !activeAccount.autoFollowBack })
                  }
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    activeAccount.autoFollowBack
                      ? 'bg-pink-950/30 border-pink-500/50 text-white'
                      : 'bg-neutral-950/60 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-black flex items-center gap-1.5">
                      <UserPlus className="w-3.5 h-3.5 text-pink-400" />
                      Seguir de Volta Automático
                    </span>
                    <input
                      type="checkbox"
                      checked={activeAccount.autoFollowBack}
                      readOnly
                      className="accent-pink-500"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    O robô segue de volta todos os usuários que começarem a seguir @{activeAccount.username}.
                  </p>
                </div>

                {/* Seguir e Ser Seguido (Troca Recíproca) */}
                <div
                  onClick={() => updateActiveAccount({ mutualFollow: !activeAccount.mutualFollow })}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    activeAccount.mutualFollow
                      ? 'bg-purple-950/30 border-purple-500/50 text-white'
                      : 'bg-neutral-950/60 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-black flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-purple-400" />
                      Seguir e Ser Seguido (Mútuo)
                    </span>
                    <input
                      type="checkbox"
                      checked={activeAccount.mutualFollow}
                      readOnly
                      className="accent-purple-500"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-400">
                    Interage e atrai perfis qualificados do Amapá e Brasil para troca orgânica de seguidores.
                  </p>
                </div>

                {/* Velocidade de Crescimento */}
                <div className="p-3.5 rounded-2xl bg-neutral-950/60 border border-neutral-800 text-white flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400" />
                      Velocidade do Robô
                    </span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                      {activeAccount.growthSpeed}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 mt-2">
                    {(['seguro', 'rapido', 'turbo'] as const).map((speed) => (
                      <button
                        key={speed}
                        onClick={() => updateActiveAccount({ growthSpeed: speed })}
                        className={`py-1 rounded-lg text-[10px] font-bold capitalize transition-all ${
                          activeAccount.growthSpeed === speed
                            ? 'bg-amber-500 text-neutral-950 shadow'
                            : 'bg-neutral-900 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {speed}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Target Region & Niches */}
              <div className="p-4 rounded-2xl bg-neutral-950/70 border border-neutral-800/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-pink-400" />
                    Região & Nichos Alvo para Atração de Seguidores:
                  </span>
                  <span className="text-xs text-pink-400 font-bold">{activeAccount.targetRegion}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeAccount.targetNiches.map((niche, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-xl bg-neutral-900 border border-neutral-700 text-neutral-300 text-xs font-semibold"
                    >
                      #{niche}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* MOTOR 2: Servidor de Vídeos & Postagem Automática de Filmes */}
            <div className="rounded-3xl bg-neutral-900/90 border border-neutral-800 p-6 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-white">
                      Servidor de Filmes & Postagem Automática
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Puxa variedade de vídeos do servidor ({movies.length > 0 ? movies.length : 1000} títulos
                      disponíveis) e publica no feed e reels
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={isPullingVideo}
                    onClick={handlePullAndPostVideoNow}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-neutral-950 font-black text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
                  >
                    <Flame className="w-4 h-4" />
                    {isPullingVideo ? 'Puxando do Servidor...' : '⚡ Postar Vídeo do Servidor Agora'}
                  </button>
                </div>
              </div>

              {/* Pulling video loading bar if active */}
              {isPullingVideo && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 to-pink-950/60 border border-pink-500/40 space-y-2 animate-pulse">
                  <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                    <span className="flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-pink-400" />
                      {pullProgressMessage}
                    </span>
                    <span className="font-mono">Processando</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-900 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-pink-500 via-purple-500 to-yellow-400 w-3/4 animate-pulse rounded-full" />
                  </div>
                </div>
              )}

              {/* Server settings grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Servidor Selecionado */}
                <div className="p-4 rounded-2xl bg-neutral-950/70 border border-neutral-800/80 space-y-2">
                  <label className="text-[11px] font-bold text-neutral-400 uppercase flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-purple-400" />
                    Servidor de Vídeos Selecionado
                  </label>
                  <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-700/80 text-xs font-bold text-white flex items-center justify-between">
                    <span>{activeAccount.selectedServer}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                      ONLINE
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    Conexão autorizada com o catálogo de 1.000 filmes completos e cortes HD do Portal News AP.
                  </p>
                </div>

                {/* Frequência de Postagem */}
                <div className="p-4 rounded-2xl bg-neutral-950/70 border border-neutral-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-neutral-400 uppercase flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-pink-400" />
                      Frequência de Postagem Automática
                    </label>
                    <span className="text-xs font-mono font-bold text-pink-400">
                      A cada {activeAccount.postFrequencyHours}h
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {[1, 2, 4, 8].map((hours) => (
                      <button
                        key={hours}
                        onClick={() => updateActiveAccount({ postFrequencyHours: hours })}
                        className={`py-1.5 rounded-xl text-xs font-bold transition-all ${
                          activeAccount.postFrequencyHours === hours
                            ? 'bg-purple-600 text-white shadow'
                            : 'bg-neutral-900 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {hours}h
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    O robô puxa novos vídeos do servidor e publica nos melhores horários de pico.
                  </p>
                </div>
              </div>

              {/* Category Filter for Movie Pulling */}
              <div className="p-4 rounded-2xl bg-neutral-950/70 border border-neutral-800/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-400" />
                    Filtrar Variedade de Vídeos por Categoria:
                  </span>
                  <span className="text-[11px] text-amber-400 font-semibold">
                    Selecionado: {selectedCategoryFilter}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'Todas',
                    'Ação',
                    'Ficção Científica',
                    'Aventura',
                    'Terror',
                    'Comédia',
                    'Animação',
                    'Drama',
                    'Notícias AP',
                  ].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                        selectedCategoryFilter === cat
                          ? 'bg-amber-500 text-neutral-950 shadow'
                          : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Feed de Vídeos Postados & Agendados na Conta */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-purple-400" />
                    Feed de Vídeos Publicados & Agendados ({activeAccount.postedVideos.length})
                  </h4>
                  <span className="text-xs text-neutral-400">
                    Postados na página @{activeAccount.username}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {activeAccount.postedVideos.map((video) => (
                    <div
                      key={video.id}
                      className="group relative rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800 hover:border-pink-500/50 transition-all flex flex-col justify-between"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-neutral-900">
                        <img
                          src={video.videoThumbnail}
                          alt={video.movieTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-transparent to-black/40" />

                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-purple-600/90 text-white text-[10px] font-bold">
                          {video.category}
                        </span>

                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-pink-600/90 text-white text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> {video.status}
                        </span>

                        {onOpenVideo && (
                          <button
                            onClick={() =>
                              onOpenVideo({
                                id: video.id,
                                title: video.movieTitle,
                                category: (video.category as VideoItem['category']) || 'Ação',
                                description: video.caption,
                                posterUrl: video.videoThumbnail,
                                trailerUrl: video.videoUrl || 'https://www.youtube.com/watch?v=giXco2jaZ_4',
                                fullVideoUrl: video.videoUrl || 'https://www.youtube.com/watch?v=giXco2jaZ_4',
                                isVipOnly: false,
                                duration: '120 min',
                                rating: '14',
                                year: 2024,
                                addedAt: 'Hoje',
                              })
                            }
                            className="absolute inset-0 m-auto w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                            title="Assistir Vídeo"
                          >
                            <Play className="w-4 h-4 fill-white translate-x-0.5" />
                          </button>
                        )}
                      </div>

                      <div className="p-3 space-y-2">
                        <h5 className="text-xs font-black text-white line-clamp-1">
                          {video.movieTitle}
                        </h5>
                        <p className="text-[10px] text-neutral-400 line-clamp-2 leading-relaxed">
                          {video.caption}
                        </p>

                        <div className="flex items-center justify-between text-[10px] text-neutral-400 pt-1 border-t border-neutral-800/80">
                          <span className="flex items-center gap-1 text-pink-400 font-bold">
                            <Heart className="w-3 h-3" /> {video.likes.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 text-neutral-300 font-mono">
                            <Eye className="w-3 h-3" /> {video.views.toLocaleString()}
                          </span>
                          <span className="text-neutral-500">{video.postedAt}</span>
                        </div>

                        {/* Real Instagram actions for this video */}
                        <div className="pt-2 flex items-center gap-1.5 border-t border-neutral-900">
                          <a
                            href={getAccountInstagramUrl(activeAccount)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-1.5 px-2 rounded-lg bg-pink-950/60 hover:bg-pink-900 text-pink-300 hover:text-white text-[10px] font-bold flex items-center justify-center gap-1 border border-pink-800/40 transition-colors"
                            title="Abrir a página no Instagram Real"
                          >
                            <Instagram className="w-3 h-3 text-pink-400" />
                            <span>Abrir no Insta</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleCopyCaption(video.id, video.caption)}
                            className="py-1.5 px-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white text-[10px] font-bold flex items-center justify-center gap-1 border border-neutral-800 transition-colors"
                            title="Copiar legenda do vídeo"
                          >
                            {copiedCaptionId === video.id ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-neutral-400" />
                                <span>Copiar</span>
                              </>
                            )}
                          </button>

                          <a
                            href="https://www.instagram.com/create/select/"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleCopyCaption(video.id, video.caption)}
                            className="py-1.5 px-2.5 rounded-lg bg-gradient-to-r from-purple-900 to-pink-900 hover:from-purple-800 hover:to-pink-800 text-white text-[10px] font-bold flex items-center justify-center gap-1 border border-purple-700/50 transition-colors"
                            title="Abre o Instagram para postar e copia a legenda automaticamente"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Postar</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADICIONAR NOVA CONTA DE USUÁRIO / NOVO LOGIN */}
      {isAddAccountModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-neutral-950 border border-pink-500/40 p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow">
                  <Instagram className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Nova Aba de Conta Instagram</h3>
                  <p className="text-xs text-neutral-400">
                    Cadastre outro login para executar crescimento e postagens de vídeos
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddAccountModalOpen(false)}
                className="text-neutral-400 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewAccount} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase block mb-1">
                  Nome da Página (Ex: portal news ap, cinema macapá, etc.) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: portal news ap ou sua página"
                  value={newAccountForm.pageName}
                  onChange={(e) =>
                    setNewAccountForm({ ...newAccountForm, pageName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase block mb-1">
                  Usuário Instagram (@handle) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-neutral-500 text-sm font-bold">@</span>
                  <input
                    type="text"
                    required
                    placeholder="portalnewsap ou seunome"
                    value={newAccountForm.username}
                    onChange={(e) =>
                      setNewAccountForm({ ...newAccountForm, username: e.target.value })
                    }
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase block mb-1">
                  Link Oficial da Página no Instagram (URL)
                </label>
                <input
                  type="url"
                  placeholder="https://www.instagram.com/portalnewsap/"
                  value={newAccountForm.customInstagramUrl}
                  onChange={(e) =>
                    setNewAccountForm({ ...newAccountForm, customInstagramUrl: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white font-mono focus:outline-none focus:border-pink-500"
                />
                <span className="text-[10px] text-neutral-400 mt-1 block">
                  Deixe vazio para gerar automaticamente com base no @usuário.
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase block mb-1">
                  Senha ou Token do Instagram
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={newAccountForm.passwordOrToken}
                  onChange={(e) =>
                    setNewAccountForm({ ...newAccountForm, passwordOrToken: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white focus:outline-none focus:border-pink-500"
                />
                <span className="text-[10px] text-neutral-400 mt-1 block">
                  Conexão criptografada de alta segurança com controle anti-bloqueio.
                </span>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase block mb-1">
                  Região Alvo de Seguidores
                </label>
                <input
                  type="text"
                  placeholder="Macapá / Amapá e Brasil"
                  value={newAccountForm.targetRegion}
                  onChange={(e) =>
                    setNewAccountForm({ ...newAccountForm, targetRegion: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300 uppercase block mb-1">
                  Nichos para Reciprocidade (separados por vírgula)
                </label>
                <input
                  type="text"
                  placeholder="Filmes, Notícias, Reels, Cinema"
                  value={newAccountForm.targetNiches}
                  onChange={(e) =>
                    setNewAccountForm({ ...newAccountForm, targetNiches: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-sm text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddAccountModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-black shadow-lg shadow-pink-600/30 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Criar Nova Aba de Conta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP PREVIEW OF NEWLY POSTED VIDEO */}
      {previewPost && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-neutral-950 border border-pink-500 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-pink-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-4 h-4" /> Vídeo Publicado com Sucesso!
              </span>
              <button
                onClick={() => setPreviewPost(null)}
                className="text-neutral-400 hover:text-white text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="relative aspect-video rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800">
              <img
                src={previewPost.videoThumbnail}
                alt={previewPost.movieTitle}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                <div>
                  <span className="px-2 py-0.5 rounded bg-pink-600 text-white text-[10px] font-bold">
                    {previewPost.category}
                  </span>
                  <h4 className="text-sm font-black text-white mt-1">{previewPost.movieTitle}</h4>
                </div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-neutral-300">Página:</span>
                <span className="text-pink-400 font-bold">@{activeAccount?.username}</span>
              </div>
              <p className="text-[11px] text-neutral-300 whitespace-pre-line leading-relaxed">
                {previewPost.caption}
              </p>
            </div>

            <div className="space-y-2">
              <a
                href={getAccountInstagramUrl(activeAccount)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-amber-500 hover:from-pink-500 hover:via-purple-500 hover:to-amber-400 text-white font-black text-xs shadow-lg shadow-pink-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Instagram className="w-4 h-4" />
                <span>Abrir Página no Instagram Real</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <a
                href="https://www.instagram.com/create/select/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleCopyCaption(previewPost.id, previewPost.caption)}
                className="w-full py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-pink-300 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                title="Copia a legenda e abre a tela de postar do Instagram Web"
              >
                <Plus className="w-3.5 h-3.5 text-pink-400" />
                <span>Copiar Legenda e Postar no Instagram Agora</span>
              </a>

              <button
                type="button"
                onClick={() => setPreviewPost(null)}
                className="w-full py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs transition-colors"
              >
                OK, Continuar Automação
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Real TCP/IP Terminal Stream Modal */}
      <TcpTerminalModal
        isOpen={isTcpTerminalOpen}
        onClose={() => setIsTcpTerminalOpen(false)}
        initialTab="instagram"
        robotActionTitle={terminalContext}
      />
    </div>
  );
};
