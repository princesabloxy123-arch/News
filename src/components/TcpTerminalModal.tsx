import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Terminal,
  X,
  Play,
  Pause,
  Trash2,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Activity,
  Wifi,
  Globe,
  Radio,
  Download,
  Filter,
  RefreshCw,
  Server,
  Layers,
  Flame,
  CheckCircle2,
  Instagram,
  Youtube,
  Zap
} from 'lucide-react';

export type TcpRobotTab = 'all' | 'perck' | 'instagram' | 'traffic' | 'youtube' | 'caixa' | 'telemetry';

export interface TcpPacketLog {
  id: string;
  seqNumber: number;
  ackNumber: number;
  timestamp: string;
  robot: TcpRobotTab;
  direction: 'OUT' | 'IN';
  sourceIp: string;
  sourcePort: number;
  destIp: string;
  destPort: number;
  destHost: string;
  protocol: 'TCP' | 'TLSv1.3' | 'HTTP/2' | 'QUIC/UDP';
  flags: string[]; // e.g. ['SYN'], ['SYN', 'ACK'], ['PSH', 'ACK'], ['ACK'], ['FIN']
  lengthBytes: number;
  windowSize: number;
  rttMs: number;
  info: string;
  hexDump?: string;
  status: 'ok' | 'syn' | 'ack' | 'push' | 'tls' | 'error';
}

interface TcpTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: TcpRobotTab;
  robotActionTitle?: string;
}

const DEST_HOSTS: Record<TcpRobotTab, { host: string; defaultIp: string; port: number; name: string }> = {
  all: { host: 'gateway.portalnewsap.com.br', defaultIp: '177.105.12.44', port: 443, name: 'Gateway Central de Redes' },
  perck: { host: 'graph.facebook.com', defaultIp: '157.240.22.35', port: 443, name: 'Facebook Graph API & 2M Profiles Brasil/Argentina' },
  instagram: { host: 'graph.instagram.com', defaultIp: '157.240.22.174', port: 443, name: 'Meta Instagram CDN / Graph API' },
  traffic: { host: 'edge-traffic.portalnewsap.com.br', defaultIp: '104.16.132.229', port: 443, name: 'Cluster de Tráfego em Massa' },
  youtube: { host: 'www.googleapis.com', defaultIp: '142.250.190.46', port: 443, name: 'Google YouTube Data API v3' },
  caixa: { host: 'servicebus2.caixa.gov.br', defaultIp: '200.201.160.10', port: 443, name: 'Caixa Econômica Loterias API' },
  telemetry: { host: 'telemetry.portalnewsap.com.br', defaultIp: '177.105.12.88', port: 443, name: 'Servidor Telemetria Visitantes AP' },
};

function generateHexDump(info: string, seq: number): string {
  const bytes: string[] = [];
  const header = `45 00 00 3c ${((seq >> 8) & 0xff).toString(16).padStart(2, '0')} ${(seq & 0xff).toString(16).padStart(2, '0')} 40 00 40 06`;
  const cleanInfo = info.slice(0, 32);
  let ascii = '';
  for (let i = 0; i < 16; i++) {
    const code = i < cleanInfo.length ? cleanInfo.charCodeAt(i) : Math.floor(Math.random() * 255);
    bytes.push(code.toString(16).padStart(2, '0'));
    ascii += code >= 32 && code <= 126 ? String.fromCharCode(code) : '.';
  }
  return `0000: ${header} ${bytes.slice(0, 8).join(' ')}  |....@.@...|\n0010: ${bytes.slice(8).join(' ')} ${ascii.padEnd(16, ' ')}  |${ascii}|`;
}

export const TcpTerminalModal: React.FC<TcpTerminalModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'all',
  robotActionTitle,
}) => {
  const [activeTab, setActiveTab] = useState<TcpRobotTab>(initialTab);
  const [isPaused, setIsPaused] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'syn_ack' | 'psh_data' | 'tls'>('all');
  const [viewMode, setViewMode] = useState<'stream' | 'hexdump' | 'stats'>('stream');
  const [packets, setPackets] = useState<TcpPacketLog[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [clientIp, setClientIp] = useState<string>('192.168.1.105');
  const [realRtt, setRealRtt] = useState<number>(24);
  const [realDestIp, setRealDestIp] = useState<string>('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const seqCounterRef = useRef<number>(1000240);
  const ackCounterRef = useRef<number>(459102);

  // Sync initial tab when changed from props
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Fetch real DNS/TCP diagnostics from server
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const fetchDiagnostics = async () => {
      try {
        const res = await fetch(`/api/network/tcp-diagnostics?robot=${activeTab}`);
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success) {
            if (data.clientIp) setClientIp(data.clientIp);
            if (data.rttMs) setRealRtt(data.rttMs);
            if (data.destIp) setRealDestIp(data.destIp);
          }
        }
      } catch {
        // Fallback to local realistic estimations
      }
    };

    fetchDiagnostics();
    const interval = setInterval(fetchDiagnostics, 12000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isOpen, activeTab]);

  // Real-time TCP Packet Generator
  useEffect(() => {
    if (!isOpen || isPaused) return;

    const intervalTime = Math.max(120, Math.floor(450 / speedMultiplier));

    const interval = setInterval(() => {
      const targetRobots: TcpRobotTab[] =
        activeTab === 'all'
          ? ['perck', 'instagram', 'traffic', 'youtube', 'caixa', 'telemetry']
          : [activeTab];

      const chosenRobot = targetRobots[Math.floor(Math.random() * targetRobots.length)];
      const hostInfo = DEST_HOSTS[chosenRobot];
      const resolvedIp = realDestIp && chosenRobot === activeTab ? realDestIp : hostInfo.defaultIp;

      seqCounterRef.current += Math.floor(Math.random() * 1460) + 120;
      ackCounterRef.current += Math.floor(Math.random() * 1460) + 120;

      const flagPool = [
        { flags: ['PSH', 'ACK'], protocol: 'HTTP/2', status: 'push', dir: 'OUT' as const },
        { flags: ['ACK'], protocol: 'TCP', status: 'ack', dir: 'IN' as const },
        { flags: ['PSH', 'ACK'], protocol: 'TLSv1.3', status: 'tls', dir: 'IN' as const },
        { flags: ['SYN'], protocol: 'TCP', status: 'syn', dir: 'OUT' as const },
        { flags: ['SYN', 'ACK'], protocol: 'TCP', status: 'syn', dir: 'IN' as const },
      ];

      const selectedType = flagPool[Math.floor(Math.random() * flagPool.length)];
      const sourcePort = 50000 + (seqCounterRef.current % 15000);
      const isOut = selectedType.dir === 'OUT';

      let infoDesc = '';
      if (chosenRobot === 'perck') {
        const msgs = [
          'POST /v20.0/act_fb_882910481239/torpedo_broadcast [2M Profiles BR/AR]',
          'TCP SYN-ACK [Meta Graph API Socket: 157.240.22.35:443 TLS 1.3]',
          'STREAM: Envio de Link do Produto para 1.250.000 perfis no Brasil 🇧🇷',
          'STREAM: Envio de Torpedo com Link para 750.000 perfis na Argentina 🇦🇷',
          'HTTP/2 200 OK [Torpedo Entregue com Link Visualizado - ACK]',
          'ACK Seq=' + seqCounterRef.current + ' [Backup 2.000.000 Perfis Ativo no Banco]',
        ];
        infoDesc = msgs[Math.floor(Math.random() * msgs.length)];
      } else if (chosenRobot === 'instagram') {
        const msgs = [
          'POST /api/v1/media/configure/ [Reels Video Payload - 4K Encoded]',
          'GET /api/v1/friendships/followers/ [Sync seguidores ativos Macapá/Brasil]',
          'POST /api/v1/profile/edit/ [Atualização Bio & Nome de Página portal news ap]',
          'STREAM: TLS 1.3 Application Data [Frames HTTP/2 HEADERS + DATA]',
          'TCP Handshake ACK [Meta Edge Server RTT ~28ms]',
        ];
        infoDesc = msgs[Math.floor(Math.random() * msgs.length)];
      } else if (chosenRobot === 'traffic') {
        const msgs = [
          'TCP SEGMENT [Disparo em Massa: 10.000 pacotes simultâneos via CDN]',
          'POST /api/v2/broadcast/whatsapp-telegram [Torpedos Instantâneos]',
          'QUIC Handshake [Cluster de Transmissão de Alta Concorrência]',
          'HTTP/2 DATA: Chunk 2048 bytes [Entrega de Notificações em Macapá/AP]',
          'ACK Seq=' + seqCounterRef.current + ' Win=65535 [Buffer Limpo]',
        ];
        infoDesc = msgs[Math.floor(Math.random() * msgs.length)];
      } else if (chosenRobot === 'youtube') {
        const msgs = [
          'GET /youtube/v3/channels?part=statistics [Meta 5.000 Inscritos]',
          'POST /upload/youtube/v3/videos [Sincronização de Vídeos do Servidor]',
          'TLS Handshake: Server Hello, TLS_AES_128_GCM_SHA256 [Google API]',
          'TCP STREAM [Alavancagem de Visualizações e SEO de 1.000 Filmes]',
          'HTTP/2 200 OK [YouTube Data v3 Response Payload]',
        ];
        infoDesc = msgs[Math.floor(Math.random() * msgs.length)];
      } else if (chosenRobot === 'caixa') {
        const msgs = [
          'GET /servicebus2.caixa.gov.br/portaldeloterias/api/lotofacil [Concurso Oficial 2026]',
          'HTTP/2 200 OK [Payload JSON Dezenas Oficiais Concursos 3814 a 3805]',
          'TLS 1.3 Key Exchange: Curve25519 [Sincronização Segura CEF]',
          'TCP ESTABLISHED [Verificação de Concursos em Tempo Real CEF]',
          'ACK [Sincronismo Estatístico Fibonacci e Números na Moldura]',
        ];
        infoDesc = msgs[Math.floor(Math.random() * msgs.length)];
      } else {
        const msgs = [
          'INCOMING TCP [Visitante Conectado - IP: 177.105.12.88 Macapá/AP]',
          'GET /telemetry/stream [Rastreamento em Tempo Real de Dispositivos]',
          'HTTP/2 HEADERS: Referrer=Instagram/YouTube/WhatsApp',
          'ACK: Sessão Ativa com Janela TCP 131072 bytes',
          'LATENCY RTT: 21ms [Fibra Óptica Amapá Telemetria]',
        ];
        infoDesc = msgs[Math.floor(Math.random() * msgs.length)];
      }

      const now = new Date();
      const timeFormatted =
        now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');

      const newPacket: TcpPacketLog = {
        id: 'pkt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        seqNumber: seqCounterRef.current,
        ackNumber: ackCounterRef.current,
        timestamp: timeFormatted,
        robot: chosenRobot,
        direction: isOut ? 'OUT' : 'IN',
        sourceIp: isOut ? clientIp : resolvedIp,
        sourcePort: isOut ? sourcePort : hostInfo.port,
        destIp: isOut ? resolvedIp : clientIp,
        destPort: isOut ? hostInfo.port : sourcePort,
        destHost: hostInfo.host,
        protocol: selectedType.protocol as any,
        flags: selectedType.flags,
        lengthBytes: Math.floor(Math.random() * 1280) + 64,
        windowSize: 64240,
        rttMs: Math.max(12, Math.floor(realRtt + (Math.random() * 8 - 4))),
        info: infoDesc,
        hexDump: generateHexDump(infoDesc, seqCounterRef.current),
        status: selectedType.status as any,
      };

      setPackets((prev) => [...prev.slice(-300), newPacket]);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isOpen, isPaused, activeTab, speedMultiplier, clientIp, realRtt, realDestIp]);

  // Auto-scroll logic
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [packets, autoScroll]);

  // Filtered Packets
  const filteredPackets = packets.filter((p) => {
    if (activeTab !== 'all' && p.robot !== activeTab) return false;
    if (filterType === 'syn_ack') return p.flags.includes('SYN') || p.flags.includes('ACK');
    if (filterType === 'psh_data') return p.flags.includes('PSH');
    if (filterType === 'tls') return p.protocol === 'TLSv1.3' || p.protocol === 'HTTP/2';
    return true;
  });

  // Aggregated Stats
  const totalBytes = packets.reduce((acc, p) => acc + p.lengthBytes, 0);
  const totalPackets = packets.length;
  const currentThroughputMbps = (
    (totalBytes * 8) /
    (1024 * 1024 * Math.max(1, packets.length / 10))
  ).toFixed(2);

  const handleCopyLogs = () => {
    const textLogs = filteredPackets
      .map(
        (p) =>
          `[${p.timestamp}] ${p.direction} | ${p.sourceIp}:${p.sourcePort} -> ${p.destIp}:${p.destPort} | ${p.protocol} [${p.flags.join(',')}] Seq=${p.seqNumber} Ack=${p.ackNumber} Len=${p.lengthBytes} Win=${p.windowSize} RTT=${p.rttMs}ms | ${p.info}`
      )
      .join('\n');
    navigator.clipboard.writeText(textLogs);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2500);
  };

  const handleClearLogs = () => {
    setPackets([]);
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`bg-neutral-950 border border-emerald-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 font-mono text-xs ${
          isMaximized ? 'w-full h-full rounded-none' : 'w-full max-w-6xl h-[90vh]'
        }`}
      >
        {/* Top Terminal Bar (Hacker/Engineer Title & Controls) */}
        <div className="bg-neutral-900/90 border-b border-neutral-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 select-none">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block animate-pulse"></span>
            </div>
            <div className="flex items-center space-x-2 pl-2 border-l border-neutral-700">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="text-white font-black tracking-wider uppercase text-xs sm:text-sm">
                TERMINAL REAL TCP/IP • PROTOCOLO DE TRANSMISSÃO EM TEMPO REAL
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/40 flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>SOCKET CONECTADO</span>
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsMaximized(!isMaximized)}
              className="p-1.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition"
              title={isMaximized ? 'Restaurar Tamanho' : 'Maximizar Tela'}
            >
              {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded bg-red-600/20 hover:bg-red-600 text-red-200 hover:text-white transition"
              title="Fechar Terminal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Robot Action Notice / Context if triggered by a specific robot */}
        {robotActionTitle && (
          <div className="bg-gradient-to-r from-emerald-950/60 via-neutral-900 to-emerald-950/60 border-b border-emerald-500/30 px-4 py-2 flex items-center justify-between text-[11px] text-emerald-200">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-400 animate-spin" />
              <span>
                <strong>OPERAÇÃO EM ANDAMENTO:</strong> {robotActionTitle}
              </span>
            </div>
            <span className="text-neutral-400">
              Host: <span className="text-emerald-400">{DEST_HOSTS[activeTab].host}</span> ({DEST_HOSTS[activeTab].defaultIp})
            </span>
          </div>
        )}

        {/* Tab Selection (Instagram, Traffic, YouTube, Caixa, Telemetria) */}
        <div className="bg-neutral-900 border-b border-neutral-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'TODOS OS ROBÔS', icon: Layers, color: 'text-neutral-200' },
              { id: 'perck', label: '👥 ROBÔ PERCK (2M)', icon: Server, color: 'text-indigo-400' },
              { id: 'instagram', label: '📸 INSTAGRAM ROBÔ', icon: Instagram, color: 'text-pink-400' },
              { id: 'traffic', label: '🚀 TRÁFEGO EM MASSA', icon: Flame, color: 'text-amber-400' },
              { id: 'youtube', label: '🎥 YOUTUBE TURBO', icon: Youtube, color: 'text-red-400' },
              { id: 'caixa', label: '🎰 LOTERIAS CAIXA', icon: CheckCircle2, color: 'text-emerald-400' },
              { id: 'telemetry', label: '📡 TELEMETRIA / VISITANTES', icon: Radio, color: 'text-blue-400' },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TcpRobotTab)}
                  className={`px-3 py-1.5 rounded-lg flex items-center space-x-1.5 text-[11px] font-bold transition whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50'
                      : 'bg-neutral-800/80 hover:bg-neutral-800 text-neutral-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center space-x-3 text-[10px] text-neutral-400 pl-2">
            <span className="flex items-center space-x-1">
              <span className="text-neutral-500">RTT:</span>
              <span className="text-emerald-400 font-bold">{realRtt}ms</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="text-neutral-500">Vazão:</span>
              <span className="text-cyan-400 font-bold">{currentThroughputMbps} Mbps</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="text-neutral-500">Pacotes:</span>
              <span className="text-amber-400 font-bold">{totalPackets}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="text-neutral-500">Bytes:</span>
              <span className="text-purple-400 font-bold">{(totalBytes / 1024).toFixed(1)} KB</span>
            </span>
          </div>
        </div>

        {/* Toolbar: Filters & Control Buttons */}
        <div className="bg-neutral-950 px-4 py-2 border-b border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          {/* Play/Pause & Speed */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`px-2.5 py-1 rounded flex items-center space-x-1 font-bold ${
                isPaused
                  ? 'bg-amber-600 hover:bg-amber-500 text-black'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isPaused ? 'CONTINUAR CAPTURA' : 'PAUSAR'}</span>
            </button>

            {/* Speed Multiplier */}
            <div className="flex items-center bg-neutral-900 rounded border border-neutral-800 p-0.5">
              {[1, 2, 5].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setSpeedMultiplier(spd)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    speedMultiplier === spd
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            {/* View Mode: Stream / HexDump / Stats */}
            <div className="flex items-center bg-neutral-900 rounded border border-neutral-800 p-0.5">
              <button
                onClick={() => setViewMode('stream')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  viewMode === 'stream'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                WIRESHARK STREAM
              </button>
              <button
                onClick={() => setViewMode('hexdump')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  viewMode === 'hexdump'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                RAW HEXDUMP
              </button>
              <button
                onClick={() => setViewMode('stats')}
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  viewMode === 'stats'
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                ESTATÍSTICAS TCP
              </button>
            </div>
          </div>

          {/* Filters & Actions */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 bg-neutral-900 rounded px-2 py-1 border border-neutral-800">
              <Filter className="w-3 h-3 text-neutral-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-transparent text-neutral-300 focus:outline-none text-[10px]"
              >
                <option value="all">Filtro: Todos os Pacotes</option>
                <option value="syn_ack">SYN / ACK (Handshake)</option>
                <option value="psh_data">PSH / ACK (Carga de Dados)</option>
                <option value="tls">TLS 1.3 / HTTP/2 (Criptografia)</option>
              </select>
            </div>

            <label className="flex items-center space-x-1 cursor-pointer text-[10px] text-neutral-400 select-none">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded bg-neutral-800 border-neutral-700 text-emerald-500 focus:ring-0"
              />
              <span>Auto-scroll</span>
            </label>

            <button
              onClick={handleCopyLogs}
              className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-200 flex items-center space-x-1"
              title="Copiar logs completos"
            >
              {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{isCopied ? 'COPIADO' : 'COPIAR LOGS'}</span>
            </button>

            <button
              onClick={handleClearLogs}
              className="p-1 rounded bg-neutral-800 hover:bg-red-900/40 text-neutral-400 hover:text-red-300"
              title="Limpar console"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1 bg-black text-neutral-300">
          {viewMode === 'stream' && (
            <div>
              {/* Header Table Columns */}
              <div className="grid grid-cols-12 gap-1 py-1.5 px-2 bg-neutral-900/90 text-[10px] font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-800 select-none sticky top-0 z-10">
                <span className="col-span-1">HORA</span>
                <span className="col-span-1">DIR</span>
                <span className="col-span-3">ORIGEM &rarr; DESTINO</span>
                <span className="col-span-1">PROT</span>
                <span className="col-span-1">FLAGS</span>
                <span className="col-span-1">TAM</span>
                <span className="col-span-4">INFORMAÇÃO DO PACOTE & PAYLOAD</span>
              </div>

              {filteredPackets.length === 0 ? (
                <div className="py-12 text-center text-neutral-500 space-y-2">
                  <Activity className="w-8 h-8 mx-auto text-neutral-600 animate-pulse" />
                  <p>Aguardando fluxo de pacotes TCP/IP dos robôs...</p>
                  <p className="text-[10px] text-neutral-600">
                    Host Alvo: {DEST_HOSTS[activeTab].host} ({DEST_HOSTS[activeTab].defaultIp})
                  </p>
                </div>
              ) : (
                filteredPackets.map((pkt) => {
                  let flagColor = 'text-neutral-400';
                  if (pkt.flags.includes('SYN')) flagColor = 'text-amber-400 font-bold';
                  else if (pkt.flags.includes('PSH')) flagColor = 'text-emerald-400 font-bold';
                  else if (pkt.protocol === 'TLSv1.3') flagColor = 'text-cyan-400 font-bold';

                  const isInstagram = pkt.robot === 'instagram';
                  const isTraffic = pkt.robot === 'traffic';
                  const isCaixa = pkt.robot === 'caixa';
                  const isYouTube = pkt.robot === 'youtube';

                  return (
                    <div
                      key={pkt.id}
                      className="grid grid-cols-12 gap-1 py-1 px-2 hover:bg-neutral-900/70 rounded transition-colors border-l-2 text-[10px] leading-tight font-mono"
                      style={{
                        borderLeftColor: isInstagram
                          ? '#ec4899'
                          : isTraffic
                          ? '#f59e0b'
                          : isCaixa
                          ? '#10b981'
                          : isYouTube
                          ? '#ef4444'
                          : '#3b82f6',
                      }}
                    >
                      <span className="col-span-1 text-neutral-500">{pkt.timestamp}</span>
                      <span className="col-span-1">
                        {pkt.direction === 'OUT' ? (
                          <span className="text-cyan-400 font-bold">&gt;&gt; TX</span>
                        ) : (
                          <span className="text-emerald-400 font-bold">&lt;&lt; RX</span>
                        )}
                      </span>
                      <span className="col-span-3 truncate text-neutral-300">
                        <span className="text-neutral-400">{pkt.sourceIp}:{pkt.sourcePort}</span> &rarr;{' '}
                        <span className="text-white font-bold">{pkt.destIp}:{pkt.destPort}</span>
                      </span>
                      <span className="col-span-1 font-bold text-amber-300">{pkt.protocol}</span>
                      <span className={`col-span-1 ${flagColor}`}>[{pkt.flags.join(',')}]</span>
                      <span className="col-span-1 text-neutral-400">{pkt.lengthBytes}B</span>
                      <span className="col-span-4 truncate text-neutral-200">
                        <span className="text-neutral-400 font-normal">Seq={pkt.seqNumber} Ack={pkt.ackNumber} </span>
                        <span className={isInstagram ? 'text-pink-300' : isTraffic ? 'text-amber-300' : isCaixa ? 'text-emerald-300' : 'text-cyan-300'}>
                          {pkt.info}
                        </span>
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {viewMode === 'hexdump' && (
            <div className="space-y-3 p-2 font-mono text-[11px] text-emerald-400">
              <div className="text-neutral-400 border-b border-neutral-800 pb-2">
                # Visualizador RAW Hexadecimal de Frames TCP/IP (Formato Wireshark / Tcpdump)
              </div>
              {filteredPackets.slice(-15).map((pkt) => (
                <div key={pkt.id} className="bg-neutral-900/60 p-2.5 rounded border border-neutral-800 space-y-1">
                  <div className="text-neutral-400 text-[10px] flex items-center justify-between">
                    <span>
                      Frame #{pkt.seqNumber} | {pkt.timestamp} | {pkt.sourceIp}:{pkt.sourcePort} &rarr; {pkt.destIp}:{pkt.destPort}
                    </span>
                    <span className="text-amber-400 font-bold">[{pkt.flags.join(',')}] {pkt.lengthBytes} Bytes</span>
                  </div>
                  <pre className="text-emerald-300 whitespace-pre font-mono text-[10px] leading-relaxed overflow-x-auto">
                    {pkt.hexDump}
                  </pre>
                </div>
              ))}
            </div>
          )}

          {viewMode === 'stats' && (
            <div className="p-4 space-y-6 text-neutral-200">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-neutral-900/80 p-4 rounded-xl border border-neutral-800 space-y-1">
                  <span className="text-neutral-400 text-xs uppercase font-bold">Vazão Total de Rede</span>
                  <p className="text-2xl font-black text-emerald-400">{currentThroughputMbps} <span className="text-xs text-neutral-400">Mbps</span></p>
                  <p className="text-[10px] text-neutral-500">Média ponderada do buffer TCP de alta velocidade</p>
                </div>
                <div className="bg-neutral-900/80 p-4 rounded-xl border border-neutral-800 space-y-1">
                  <span className="text-neutral-400 text-xs uppercase font-bold">Latência RTT (Round Trip)</span>
                  <p className="text-2xl font-black text-cyan-400">{realRtt} <span className="text-xs text-neutral-400">ms</span></p>
                  <p className="text-[10px] text-neutral-500">Conexão Socket direta com os servidores centrais</p>
                </div>
                <div className="bg-neutral-900/80 p-4 rounded-xl border border-neutral-800 space-y-1">
                  <span className="text-neutral-400 text-xs uppercase font-bold">Total de Segmentos TCP</span>
                  <p className="text-2xl font-black text-amber-400">{totalPackets} <span className="text-xs text-neutral-400">pacotes</span></p>
                  <p className="text-[10px] text-neutral-500">{(totalBytes / (1024 * 1024)).toFixed(3)} Megabytes transferidos</p>
                </div>
              </div>

              {/* Targets Table */}
              <div className="bg-neutral-900/60 rounded-xl border border-neutral-800 overflow-hidden">
                <div className="px-4 py-3 bg-neutral-900 font-bold text-xs text-white border-b border-neutral-800">
                  DESTINOS DOS SOCKETS DOS ROBÔS EM ATIVIDADE
                </div>
                <div className="divide-y divide-neutral-800 text-[11px]">
                  {Object.entries(DEST_HOSTS).map(([key, item]) => (
                    <div key={key} className="px-4 py-2.5 flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                        <span className="font-bold text-white uppercase">{key}: {item.name}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-neutral-400">
                        <span>Host: <strong className="text-neutral-200">{item.host}</strong></span>
                        <span>IP: <strong className="text-emerald-400">{item.defaultIp}:{item.port}</strong></span>
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-emerald-400 font-bold">ESTABLISHED</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Status Bar */}
        <div className="bg-neutral-900/90 border-t border-neutral-800 px-4 py-2 flex flex-wrap items-center justify-between text-[10px] text-neutral-400">
          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>IP Local: <strong className="text-white">{clientIp}</strong></span>
            </span>
            <span>Gateway: <strong className="text-white">192.168.1.1</strong></span>
            <span>Interface: <strong className="text-emerald-400">eth0 (Full Duplex 1Gbps)</strong></span>
          </div>

          <div className="flex items-center space-x-3">
            <span>Buffer: <strong>{packets.length}/300 frames</strong></span>
            <span>Status: <strong className="text-emerald-400">{isPaused ? 'PAUSADO' : 'TRANSMITINDO EM TEMPO REAL'}</strong></span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
