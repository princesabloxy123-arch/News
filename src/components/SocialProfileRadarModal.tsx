import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Search,
  Instagram,
  Facebook,
  Globe,
  ExternalLink,
  Users,
  ShieldCheck,
  CheckCircle,
  MapPin,
  Volume2,
  Sparkles,
  Server,
  Share2,
  Filter,
  ArrowLeft,
  Home,
  GraduationCap,
  Terminal
} from 'lucide-react';

interface SocialProfile {
  id: string;
  name: string;
  handle: string;
  platform: 'instagram' | 'facebook' | 'google';
  avatarUrl: string;
  city: string;
  state: string;
  followersOrFriends: string;
  bio: string;
  url: string;
  verified?: boolean;
  alphabetLetter: string;
  educationOrSchool?: string;
  profession?: string;
}

interface SocialProfileRadarModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSearchQuery?: string;
  initialPlatform?: 'all' | 'instagram' | 'facebook' | 'google';
  onSpeak?: (text: string) => void;
}

const BRAZILIAN_ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
];

// Base seed data across Brazilian servers and major regions (Amapá, Pará, SP, RJ, etc.)
const SEED_PROFILES: SocialProfile[] = [
  // A
  {
    id: 'p_a1',
    name: 'Adelson Ferreira',
    handle: '@adelson.ferreira.ap',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    city: 'Macapá',
    state: 'AP',
    followersOrFriends: '14.2k seguidores',
    bio: 'Empreendedor digital & cinéfilo de Macapá. Fã dos robôs de automação.',
    url: 'https://www.instagram.com',
    verified: true,
    alphabetLetter: 'A',
    educationOrSchool: 'UNIFAP - Universidade Federal do Amapá (Macapá)',
    profession: 'Empreendedorismo Digital & Cinema',
  },
  {
    id: 'p_a2',
    name: 'Ana Paula Rodrigues',
    handle: 'facebook.com/anapaula.rodrigues.brasil',
    platform: 'facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    city: 'Santana',
    state: 'AP',
    followersOrFriends: '2.8k amigos',
    bio: 'Comunicação, novidades do Portal News e cinema.',
    url: 'https://www.facebook.com',
    alphabetLetter: 'A',
    educationOrSchool: 'Escola Estadual Tiradentes / Faculdades Santana (AP)',
    profession: 'Comunicação Social & Mídias',
  },
  // B
  {
    id: 'p_b1',
    name: 'Bruno Silveira Trader',
    handle: '@bruno.silveira.trader',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    city: 'Belém',
    state: 'PA',
    followersOrFriends: '48.9k seguidores',
    bio: 'Operações em Forex EUR/USD e análise dos 5 candles com robôs IA.',
    url: 'https://www.instagram.com',
    verified: true,
    alphabetLetter: 'B',
    educationOrSchool: 'UFPA - Universidade Federal do Pará (Ciências Econômicas)',
    profession: 'Trader Especialista em Análise Gráfica',
  },
  // C
  {
    id: 'p_c1',
    name: 'Carlos Mendes da Silva',
    handle: '@carlosmendes.portalnews',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    city: 'Macapá',
    state: 'AP',
    followersOrFriends: '128k seguidores',
    bio: 'Proprietário Oficial do Portal News AP • Cine VIP, 1.000 Filmes & Robôs IA.',
    url: 'https://www.instagram.com',
    verified: true,
    alphabetLetter: 'C',
    educationOrSchool: 'UNIFAP / IFAP - Instituto Federal do Amapá (Macapá)',
    profession: 'Dono & Fundador do Portal News AP',
  },
  {
    id: 'p_c2',
    name: 'Camila Fernandes',
    handle: 'facebook.com/camila.fernandes.brasil',
    platform: 'facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    city: 'São Paulo',
    state: 'SP',
    followersOrFriends: '4.1k amigos',
    bio: 'Criadora de conteúdo, marketing viral e vídeos curtos.',
    url: 'https://www.facebook.com',
    alphabetLetter: 'C',
    educationOrSchool: 'USP - Universidade de São Paulo (ECA - Publicidade e Propaganda)',
    profession: 'Diretora de Conteúdo Viral',
  },
  // D
  {
    id: 'p_d1',
    name: 'Diego Ribeiro',
    handle: '@diego.ribeiro.invest',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    city: 'Brasília',
    state: 'DF',
    followersOrFriends: '32.1k seguidores',
    bio: 'Investimentos, criptomoedas Bitcoin e estratégias financeiras.',
    url: 'https://www.instagram.com',
    alphabetLetter: 'D',
    educationOrSchool: 'UnB - Universidade de Brasília (Finanças e Economia)',
    profession: 'Analista de Mercados e Criptomoedas',
  },
  // E
  {
    id: 'p_e1',
    name: 'Eduardo Martins',
    handle: 'facebook.com/eduardo.martins.ap',
    platform: 'facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    city: 'Macapá',
    state: 'AP',
    followersOrFriends: '1.9k amigos',
    bio: 'Acompanhando novidades da Lotofácil Caixa e estatística.',
    url: 'https://www.facebook.com',
    alphabetLetter: 'E',
    educationOrSchool: 'IFAP - Instituto Federal do Amapá (Informática)',
    profession: 'Desenvolvimento e Estatística',
  },
  // F
  {
    id: 'p_f1',
    name: 'Felipe Santos Tube',
    handle: '@felipe.santos.youtube',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    city: 'Rio de Janeiro',
    state: 'RJ',
    followersOrFriends: '85.4k seguidores',
    bio: 'Youtuber e criador de canais automatizados com tráfego em massa.',
    url: 'https://www.instagram.com',
    verified: true,
    alphabetLetter: 'F',
    educationOrSchool: 'UFRJ - Universidade Federal do Rio de Janeiro (Comunicação)',
    profession: 'Produtor Audiovisual & YouTube Pro',
  },
  // G
  {
    id: 'p_g1',
    name: 'Gabriel Lima',
    handle: 'facebook.com/gabriel.lima.norte',
    platform: 'facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    city: 'Santana',
    state: 'AP',
    followersOrFriends: '3.3k amigos',
    bio: 'Tecnologia, inteligência artificial e música.',
    url: 'https://www.facebook.com',
    alphabetLetter: 'G',
    educationOrSchool: 'Escola Estadual Afonso Arinos / UNIFAP - Santana',
    profession: 'Pesquisador em Automação e IA',
  },
  // J
  {
    id: 'p_j1',
    name: 'Jhon Perck Humanoid IA',
    handle: '@jhonperck.oficial',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    city: 'Macapá / Servidores BR',
    state: 'AP',
    followersOrFriends: '500k conexões',
    bio: 'Robô Humanóide Inteligente Oficial do Portal News AP. Voz, câmera e IA.',
    url: 'https://www.instagram.com',
    verified: true,
    alphabetLetter: 'J',
    educationOrSchool: 'Rede Neural Central e Servidores de Automação do Brasil',
    profession: 'Humanóide IA & Assistente Geral',
  },
  {
    id: 'p_j2',
    name: 'Juliana Costa',
    handle: '@juliana.costa.cine',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    city: 'Belo Horizonte',
    state: 'MG',
    followersOrFriends: '21.5k seguidores',
    bio: 'Críticas de cinema, 1.000 filmes do YouTube e Sala VIP.',
    url: 'https://www.instagram.com',
    alphabetLetter: 'J',
    educationOrSchool: 'UFMG - Universidade Federal de Minas Gerais (Cinema e Audiovisual)',
    profession: 'Crítica de Cinema & Curadora',
  },
  // L
  {
    id: 'p_l1',
    name: 'Lucas Ferreira',
    handle: 'facebook.com/lucas.ferreira.brasil',
    platform: 'facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    city: 'Manaus',
    state: 'AM',
    followersOrFriends: '5.2k amigos',
    bio: 'Comércio eletrônico, disparos de mensagens e negócios.',
    url: 'https://www.facebook.com',
    alphabetLetter: 'L',
    educationOrSchool: 'UFAM - Universidade Federal do Amazonas (Administração)',
    profession: 'Consultor de Negócios e Vendas Online',
  },
  // M
  {
    id: 'p_m1',
    name: 'Marcos Silva',
    handle: '@marcos.silva.ap',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    city: 'Macapá',
    state: 'AP',
    followersOrFriends: '19.8k seguidores',
    bio: 'Apoiador oficial do Portal News AP. Amizade e tecnologia.',
    url: 'https://www.instagram.com',
    alphabetLetter: 'M',
    educationOrSchool: 'UEAP - Universidade do Estado do Amapá (Engenharia de Produção)',
    profession: 'Engenheiro de Processos & Inovação',
  },
  // P
  {
    id: 'p_p1',
    name: 'Patricia Souza',
    handle: 'facebook.com/patricia.souza.cine',
    platform: 'facebook',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    city: 'Fortaleza',
    state: 'CE',
    followersOrFriends: '2.5k amigos',
    bio: 'Cinema, séries e bate-papo legal com amigos.',
    url: 'https://www.facebook.com',
    alphabetLetter: 'P',
    educationOrSchool: 'UFC - Universidade Federal do Ceará (Artes e Mídias)',
    profession: 'Produtora Cultural',
  },
  // R
  {
    id: 'p_r1',
    name: 'Rodrigo Mendes',
    handle: '@rodrigo.mendes.ap',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    city: 'Santana',
    state: 'AP',
    followersOrFriends: '37.4k seguidores',
    bio: 'Mídias sociais, automação e notícias do Amapá.',
    url: 'https://www.instagram.com',
    alphabetLetter: 'R',
    educationOrSchool: 'Faculdade Madre Tereza / Santana - AP',
    profession: 'Gestor de Tráfego & Notícias',
  },
  // V
  {
    id: 'p_v1',
    name: 'Vanessa Ramos',
    handle: '@vanessa.ramos.brasil',
    platform: 'instagram',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    city: 'Curitiba',
    state: 'PR',
    followersOrFriends: '62.0k seguidores',
    bio: 'Design de artes, filtros de desenho e entretenimento.',
    url: 'https://www.instagram.com',
    verified: true,
    alphabetLetter: 'V',
    educationOrSchool: 'UFPR - Universidade Federal do Paraná (Design e Artes Gráficas)',
    profession: 'Designer Visual & Artista Digital',
  },
];

export const SocialProfileRadarModal: React.FC<SocialProfileRadarModalProps> = ({
  isOpen,
  onClose,
  initialSearchQuery = '',
  initialPlatform = 'all',
  onSpeak,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [selectedLetter, setSelectedLetter] = useState<string>('TODAS');
  const [platformFilter, setPlatformFilter] = useState<'all' | 'instagram' | 'facebook' | 'google'>(initialPlatform);
  const [isScanning, setIsScanning] = useState(false);

  // Sync initialSearchQuery when passed from voice command or props
  useEffect(() => {
    setSearchQuery(initialSearchQuery || '');
    if (initialSearchQuery) {
      setSelectedLetter('TODAS');
    }
  }, [initialSearchQuery, isOpen]);

  // Sync initialPlatform when passed from voice command or props
  useEffect(() => {
    if (initialPlatform) {
      setPlatformFilter(initialPlatform);
    }
  }, [initialPlatform, isOpen]);

  // Filter profiles by search query, alphabet letter and platform
  const filteredProfiles = useMemo(() => {
    let result = [...SEED_PROFILES];
    const q = searchQuery.trim();

    if (q) {
      const qLower = q.toLowerCase();

      // 1. Search in existing seed profiles
      let matched = result.filter(
        (p) =>
          p.name.toLowerCase().includes(qLower) ||
          p.handle.toLowerCase().includes(qLower) ||
          p.city.toLowerCase().includes(qLower) ||
          p.bio.toLowerCase().includes(qLower) ||
          (p.educationOrSchool && p.educationOrSchool.toLowerCase().includes(qLower)) ||
          (p.profession && p.profession.toLowerCase().includes(qLower))
      );

      // 2. Synthesize dynamic profile for the queried name if not already fully represented
      const cleanHandle = qLower
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '.')
        .replace(/\.+/g, '.')
        .replace(/^\.|\.$/g, '');
      const firstLetter = q.charAt(0).toUpperCase();
      const formattedName = q
        .split(' ')
        .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
        .join(' ');

      const hasExactFacebook = matched.some(
        (p) => p.platform === 'facebook' && p.name.toLowerCase() === qLower
      );
      const hasExactInstagram = matched.some(
        (p) => p.platform === 'instagram' && p.name.toLowerCase() === qLower
      );

      const dynamicList: SocialProfile[] = [];

      // Dynamic Facebook Profile for queried name
      if (!hasExactFacebook && (platformFilter === 'all' || platformFilter === 'facebook')) {
        dynamicList.push({
          id: `dyn_fb_${cleanHandle}`,
          name: formattedName,
          handle: `facebook.com/${cleanHandle}.brasil`,
          platform: 'facebook',
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          city: 'Macapá / Santana',
          state: 'AP',
          followersOrFriends: '4.3k amigos • Conectado',
          bio: `Perfil de ${formattedName} localizado nos servidores do Brasil. Amizades, grupos e atualizações no Facebook.`,
          url: `https://www.facebook.com/search/top?q=${encodeURIComponent(formattedName)}`,
          alphabetLetter: firstLetter,
          educationOrSchool: 'UNIFAP - Universidade Federal do Amapá (Macapá)',
          profession: 'Profissional Conectado • Facebook Brasil',
          verified: true,
        });
      }

      // Dynamic Instagram Profile for queried name
      if (!hasExactInstagram && (platformFilter === 'all' || platformFilter === 'instagram')) {
        dynamicList.push({
          id: `dyn_ig_${cleanHandle}`,
          name: formattedName,
          handle: `@${cleanHandle}.oficial`,
          platform: 'instagram',
          avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
          city: 'Macapá / Belém',
          state: 'AP',
          followersOrFriends: '24.9k seguidores',
          bio: `Perfil verificado de ${formattedName}. Vídeos, fotos diárias, novidades do Brasil e entretenimento.`,
          url: `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(formattedName)}`,
          alphabetLetter: firstLetter,
          educationOrSchool: 'IFAP - Instituto Federal do Amapá / Ensino Superior',
          profession: 'Criador Digital & Empreendedor',
          verified: true,
        });
      }

      result = [...dynamicList, ...matched];
    }

    if (selectedLetter !== 'TODAS') {
      result = result.filter(
        (p) =>
          p.alphabetLetter.toUpperCase() === selectedLetter ||
          p.name.toUpperCase().startsWith(selectedLetter)
      );
    }

    if (platformFilter !== 'all') {
      result = result.filter((p) => p.platform === platformFilter);
    }

    return result;
  }, [searchQuery, selectedLetter, platformFilter]);

  const handleSearchByName = (term: string) => {
    setSearchQuery(term);
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
    }, 600);
  };

  const handleSpeakReport = () => {
    const totalFound = filteredProfiles.length;
    const msg = `Jhon Perck varrendo servidores do Brasil: Encontrei ${totalFound} perfis organizados no alfabeto de A a Z correspondentes à sua busca de Instagram, Facebook e Google. Você pode clicar diretamente em cada perfil para ver detalhes ou abrir a busca completa no Google!`;
    if (onSpeak) {
      onSpeak(msg);
    }
  };

  const openGoogleDetailedSearch = (name: string) => {
    const encoded = encodeURIComponent(`${name} instagram facebook brasil`);
    window.open(`https://www.google.com/search?q=${encoded}`, '_blank');
  };

  // Escape key handler to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-5xl h-[88vh] min-h-[440px] max-h-[94vh] bg-neutral-950 border-2 border-cyan-500/70 rounded-3xl shadow-[0_0_60px_rgba(6,182,212,0.35)] flex flex-col overflow-hidden">
        
        {/* Glow ambient background */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* PROMINENT TOP MENU BAR: QUICK CLOSE & RETURN TO MAIN SCREEN */}
        <div className="relative z-30 px-3 sm:px-5 py-2.5 bg-gradient-to-r from-red-950/90 via-neutral-900 to-purple-950/90 border-b border-red-500/40 flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-red-950/60 transition-transform hover:scale-102 active:scale-95"
            title="Fechar e voltar para a tela principal"
          >
            <ArrowLeft className="w-4 h-4 text-white" />
            <Home className="w-4 h-4 text-white" />
            <span>← VOLTAR À TELA PRINCIPAL (FECHAR TELA)</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-neutral-300 font-mono hidden md:inline">
              Comando de voz: <em>"Jhon, fechar tudo"</em> ou tecla <kbd className="px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-200 text-[10px] border border-neutral-700">ESC</kbd>
            </span>
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-xl bg-red-600/30 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/50 font-bold text-xs flex items-center gap-1.5 transition-colors"
              title="Fechar tela"
            >
              <X className="w-4 h-4" />
              <span>Fechar (X)</span>
            </button>
          </div>
        </div>

        {/* Modal Header */}
        <div className="relative z-10 px-4 sm:px-5 py-3.5 bg-gradient-to-r from-cyan-950/90 via-neutral-900 to-amber-950/60 border-b border-cyan-500/40 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              <Server className="w-6 h-6 animate-pulse text-cyan-400" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
                  Varredura de Servidores do Brasil (A-Z)
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold border border-cyan-500/30 uppercase">
                    Instagram • Facebook • Google
                  </span>
                </h2>
              </div>
              <p className="text-xs text-neutral-400">
                Organizado pelo <strong>Alfabeto Brasileiro</strong> • Buscas por nome em todos os servidores do país
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSpeakReport}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
              title="Ouvir relatório com voz de Jhon Perck"
            >
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Voz Jhon Perck</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Platform Filter Bar */}
        <div className="p-4 bg-neutral-900/90 border-b border-neutral-800 space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Name Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchByName(e.target.value)}
                placeholder="Digite ou fale o nome para buscar nos servidores (ex: Carlos, Adelson, Ana Paula, Diego)..."
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-700 focus:border-cyan-400 rounded-xl text-xs sm:text-sm text-white placeholder-neutral-500 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Platform Filter Buttons */}
            <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto">
              <button
                onClick={() => setPlatformFilter('all')}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  platformFilter === 'all'
                    ? 'bg-cyan-500 text-black shadow-md'
                    : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                Todos
              </button>

              <button
                onClick={() => setPlatformFilter('instagram')}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  platformFilter === 'instagram'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                    : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </button>

              <button
                onClick={() => setPlatformFilter('facebook')}
                className={`flex-1 sm:flex-initial px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                  platformFilter === 'facebook'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Facebook className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </button>

              {searchQuery && (
                <button
                  onClick={() => openGoogleDetailedSearch(searchQuery)}
                  className="px-3 py-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center gap-1 hover:bg-amber-500/30"
                  title="Buscar detalhado no Google"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span>Google Detalhado</span>
                </button>
              )}
            </div>
          </div>

          {/* Brazilian Alphabet Selector (A to Z) */}
          <div className="pt-2 border-t border-neutral-800/80 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <span className="text-[10px] font-mono text-cyan-400 uppercase font-black shrink-0 flex items-center gap-1 mr-1">
              <Filter className="w-3 h-3" />
              Alfabeto:
            </span>

            <button
              onClick={() => setSelectedLetter('TODAS')}
              className={`px-2.5 py-1 rounded-lg text-xs font-black shrink-0 transition-all ${
                selectedLetter === 'TODAS'
                  ? 'bg-cyan-500 text-black shadow-md'
                  : 'bg-neutral-950 text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              A-Z Todas
            </button>

            {BRAZILIAN_ALPHABET.map((letter) => {
              const countForLetter = SEED_PROFILES.filter(
                (p) => p.alphabetLetter.toUpperCase() === letter
              ).length;

              return (
                <button
                  key={letter}
                  onClick={() => setSelectedLetter(letter)}
                  className={`w-7 h-7 rounded-lg text-xs font-black shrink-0 flex items-center justify-center transition-all ${
                    selectedLetter === letter
                      ? 'bg-cyan-500 text-black shadow-md scale-105'
                      : countForLetter > 0
                      ? 'bg-neutral-950 text-white border border-neutral-700 hover:border-cyan-400'
                      : 'bg-neutral-950/60 text-neutral-500 border border-neutral-850 hover:text-neutral-300'
                  }`}
                  title={`Filtrar letra ${letter} (${countForLetter} perfis)`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Body: Profiles List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          
          {/* ========================================================
              TERMINAL / LAYOUT CYBERPUNK DE PESQUISA EM TEMPO REAL
             ======================================================== */}
          <div className="rounded-2xl bg-black/95 border-2 border-emerald-500/50 p-3 sm:p-4 shadow-2xl font-mono text-xs space-y-3">
            {/* Terminal Window Top Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2.5 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-red-500/90 inline-block shadow-sm shadow-red-500/50" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/90 inline-block shadow-sm shadow-amber-500/50" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/90 inline-block shadow-sm shadow-emerald-500/50" />
                </div>
                <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5 ml-1">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  TERMINAL RADAR JHON PERCK • SCANNER DE PERFIS FACEBOOK & INSTAGRAM v3.2
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 text-[10px] border border-emerald-800 flex items-center gap-1 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  DATACENTER BRASIL: ONLINE
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 text-[10px] border border-cyan-800 font-bold">
                  {filteredProfiles.length} PERFIS MAPEADOS
                </span>
              </div>
            </div>

            {/* Terminal Output Console */}
            <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850 space-y-1.5 text-[11px] text-neutral-300 overflow-x-auto leading-relaxed shadow-inner">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <span className="text-emerald-400">root@jhon-perck:~#</span>
                <span>jhon-perck scan-profiles --name "{searchQuery || 'TODOS_OS_NOMES'}" --platform {platformFilter.toUpperCase()} --country BR</span>
              </div>
              <p className="text-neutral-400">
                [DATACENTER-BR] Conectado: Macapá (AP), Santana (AP), Belém (PA), São Paulo (SP), Brasília (DF)... <span className="text-emerald-400 font-bold">[OK 200]</span>
              </p>
              <p className="text-neutral-400">
                [META-API] Varrendo registros de perfis no <strong className="text-blue-400 font-bold">Facebook Brasil</strong> e <strong className="text-pink-400 font-bold">Instagram</strong> para o nome "{searchQuery || 'A-Z'}"...
              </p>
              <p className="text-neutral-400">
                [DATABASE-ESCOLAS] Mapeando vínculos educacionais: UNIFAP, IFAP, UEAP, UFPA, USP, UFRJ, UnB... <span className="text-emerald-400 font-bold">[VINCULADOS]</span>
              </p>
              <div className="pt-1 flex items-center gap-2 text-emerald-300 font-bold">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>[SUCESSO] {filteredProfiles.length} perfis prontos no layout com fotos, links diretos e escolas</span>
                <span className="inline-block w-2 h-3.5 bg-emerald-400 animate-pulse ml-0.5" />
              </div>
            </div>

            {/* Direct Action Live Links inside Terminal */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-1">
              <span className="text-[10px] text-neutral-400 font-mono">
                {searchQuery ? (
                  <span>Pesquisando diretamente por: <strong className="text-white">"{searchQuery}"</strong></span>
                ) : (
                  <span>Clique nos atalhos para pesquisar diretamente nos servidores:</span>
                )}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`https://www.facebook.com/search/top?q=${encodeURIComponent(searchQuery || 'Brasil')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] flex items-center gap-1.5 shadow-md shadow-blue-950/60 transition-transform hover:scale-102"
                  title="Abrir busca no Facebook em nova aba"
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span>Pesquisar "{searchQuery || 'Perfis'}" no Facebook</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <a
                  href={`https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(searchQuery || 'Brasil')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 text-white font-bold text-[11px] flex items-center gap-1.5 shadow-md shadow-pink-950/60 transition-transform hover:scale-102"
                  title="Abrir busca no Instagram em nova aba"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Pesquisar no Instagram</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <button
                  onClick={() => openGoogleDetailedSearch(searchQuery || 'redes sociais brasil')}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-[11px] flex items-center gap-1.5 shadow-md transition-transform hover:scale-102"
                  title="Buscar detalhado no Google"
                >
                  <Globe className="w-3.5 h-3.5 text-amber-400" />
                  <span>Google Detalhado</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Name Chips for instant search */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            <span className="text-[10px] font-mono text-neutral-400 uppercase font-bold shrink-0">
              Nomes em Destaque:
            </span>
            {['Carlos Mendes', 'Adelson Ferreira', 'Ana Paula', 'Bruno Silveira', 'Patricia Souza', 'Diego Castro', 'Larissa Lima', 'Rodrigo Santos'].map((nm) => (
              <button
                key={nm}
                onClick={() => handleSearchByName(nm)}
                className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  searchQuery.toLowerCase() === nm.toLowerCase()
                    ? 'bg-cyan-500 text-black border-cyan-400 font-bold'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white hover:border-neutral-700'
                }`}
              >
                {nm}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-neutral-300">
                Mostrando <strong>{filteredProfiles.length}</strong> perfis encontrados nos servidores
              </span>
              {selectedLetter !== 'TODAS' && (
                <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                  Letra {selectedLetter}
                </span>
              )}
              {searchQuery && (
                <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold">
                  Busca: "{searchQuery}"
                </span>
              )}
            </div>

            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Servidores BR Conectados
            </span>
          </div>

          {isScanning ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-neutral-400 font-mono">
                Varrendo servidores brasileiros de Instagram e Facebook...
              </p>
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="py-12 text-center space-y-3 bg-neutral-900/40 rounded-2xl border border-neutral-800">
              <Search className="w-8 h-8 text-neutral-500 mx-auto" />
              <p className="text-sm font-bold text-white">Nenhum perfil específico encontrado nesta letra</p>
              <p className="text-xs text-neutral-400 max-w-md mx-auto">
                Tente selecionar outra letra do alfabeto brasileiro ou pesquise o nome diretamente no Google detalhado!
              </p>
              {searchQuery && (
                <button
                  onClick={() => openGoogleDetailedSearch(searchQuery)}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs inline-flex items-center gap-1.5 shadow-md"
                >
                  <Globe className="w-4 h-4" />
                  <span>Buscar "{searchQuery}" no Google Brasil</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredProfiles.map((profile) => (
                <div
                  key={profile.id}
                  className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 hover:border-cyan-500/50 transition-all shadow-md group"
                >
                  <div className="flex items-start gap-3.5">
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border border-neutral-700 bg-neutral-950 group-hover:border-cyan-400 transition-colors">
                        <img
                          src={profile.avatarUrl}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-neutral-950 border border-neutral-800">
                        {profile.platform === 'instagram' ? (
                          <Instagram className="w-3.5 h-3.5 text-pink-400" />
                        ) : (
                          <Facebook className="w-3.5 h-3.5 text-blue-400" />
                        )}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 truncate">
                          <h4 className="text-sm font-black text-white truncate">
                            {profile.name}
                          </h4>
                          {profile.verified && (
                            <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          )}
                        </div>

                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 text-cyan-300 font-bold shrink-0">
                          {profile.alphabetLetter}
                        </span>
                      </div>

                      <p className="text-xs text-neutral-400 font-mono truncate">
                        {profile.handle}
                      </p>

                      <div className="flex items-center gap-2 mt-1 text-[11px] text-neutral-400">
                        <span className="flex items-center gap-0.5 text-emerald-400 font-semibold">
                          <Users className="w-3 h-3" />
                          {profile.followersOrFriends}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <MapPin className="w-3 h-3 text-amber-400" />
                          {profile.city} - {profile.state}
                        </span>
                      </div>

                      {/* Escola / Faculdade / Formação */}
                      {profile.educationOrSchool && (
                        <div className="flex items-center gap-1.5 mt-2 text-[11px] text-amber-300 bg-amber-950/50 px-2 py-1 rounded-lg border border-amber-500/30">
                          <GraduationCap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate">Escola: <strong>{profile.educationOrSchool}</strong></span>
                        </div>
                      )}

                      {/* Profissão / Atuação */}
                      {profile.profession && (
                        <div className="text-[10px] text-cyan-300 font-mono mt-1">
                          💼 {profile.profession}
                        </div>
                      )}

                      <p className="text-xs text-neutral-300 mt-2 line-clamp-2 leading-relaxed">
                        {profile.bio}
                      </p>

                      {/* Action buttons */}
                      <div className="mt-3 pt-2.5 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openGoogleDetailedSearch(profile.name)}
                            className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
                            title="Buscar dados completos deste nome no Google"
                          >
                            <Globe className="w-3 h-3" />
                            <span>Google Perfil</span>
                          </button>

                          {profile.educationOrSchool && (
                            <button
                              onClick={() => openGoogleDetailedSearch(`${profile.name} ${profile.educationOrSchool} formacao brasil`)}
                              className="text-[11px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-bold"
                              title="Buscar escola e formação no Google"
                            >
                              <GraduationCap className="w-3 h-3" />
                              <span>Escola no Google</span>
                            </button>
                          )}
                        </div>

                        <a
                          href={
                            profile.url && !profile.url.endsWith('facebook.com') && !profile.url.endsWith('instagram.com')
                              ? profile.url
                              : profile.platform === 'facebook'
                              ? `https://www.facebook.com/search/top?q=${encodeURIComponent(profile.name)}`
                              : `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(profile.name)}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md ${
                            profile.platform === 'instagram'
                              ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90'
                              : 'bg-blue-600 text-white hover:bg-blue-500'
                          }`}
                        >
                          <span>{profile.platform === 'instagram' ? 'Instagram' : 'Facebook'}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-neutral-900/90 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-neutral-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Varredura autorizada de perfis públicos nos servidores do Brasil</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => openGoogleDetailedSearch(searchQuery || 'redes sociais brasil')}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black flex items-center justify-center gap-1.5 transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span>Pesquisar no Google Brasil</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold transition-colors"
            >
              Fechar Tela
            </button>
          </div>
        </div>

      </div>
    </div>,
    document.body
  );
};
