// Service to manage Live Robot Dispatches, TCP/IP tracking, and 3D Globe trajectory lines

export interface DispatchTargetNode {
  id: string;
  name: string;
  city: string;
  state: string;
  municipality: string;
  country: string;
  flag: string;
  ip: string;
  port: number;
  protocol: 'TCP/IP' | 'TLS 1.3' | 'WSS' | 'DMA SOCKET' | 'SMTP';
  lat: number;
  lon: number;
  latencyMs: number;
  packetsSent: number;
  inboxCount: number;
  zapCount: number;
  phoneNumbersActive: string;
  status: 'CONECTANDO' | 'TRANSMITINDO' | 'ENTREGUE' | 'CONFIRMADO';
  colorHex: string;
}

export interface LiveDispatchSession {
  id: string;
  robotName: string;
  robotCategory: 'EMAIL_WHATSAPP' | 'TRADING_DMA' | 'TRAFFIC_META' | 'INSTAGRAM' | 'LOTTERY_NEURAL' | 'DEMO';
  title: string;
  description: string;
  originName: string;
  originState: string;
  originMunicipality: string;
  originIp: string;
  originCoords: { lat: number; lon: number };
  targets: DispatchTargetNode[];
  progressPercent: number; // 0 - 100
  status: 'RUNNING' | 'FINISHED' | 'CLOSED';
  startedAt: number;
  durationSeconds: number;
  autoCloseSecondsRemaining?: number;
  isDemo?: boolean;
}

export interface TerminalLogLine {
  id: string;
  time: string;
  type: 'INFO' | 'TCP' | 'SUCCESS' | 'WARN';
  message: string;
}

// Global nodes around the world for trajectory lines with Country, State, Municipality, IP, Inbox and Zap numbers
export const DEFAULT_DISPATCH_TARGETS: DispatchTargetNode[] = [
  {
    id: 'node-br-sp',
    name: 'Ponto de Troca IX.br & B3 Núcleo',
    city: 'São Paulo',
    state: 'São Paulo',
    municipality: 'São Paulo (Capital)',
    country: 'Brasil',
    flag: '🇧🇷',
    ip: '200.147.67.142',
    port: 443,
    protocol: 'TCP/IP',
    lat: -23.5505,
    lon: -46.6333,
    latencyMs: 24,
    packetsSent: 94000,
    inboxCount: 84200,
    zapCount: 125400,
    phoneNumbersActive: '(11) 98450-xxxx & Base SP',
    status: 'CONFIRMADO',
    colorHex: '#06b6d4',
  },
  {
    id: 'node-br-rj',
    name: 'CDN Embratel Rio Hub',
    city: 'Rio de Janeiro',
    state: 'Rio de Janeiro',
    municipality: 'Rio de Janeiro (Capital)',
    country: 'Brasil',
    flag: '🇧🇷',
    ip: '189.40.112.85',
    port: 443,
    protocol: 'TCP/IP',
    lat: -22.9068,
    lon: -43.1729,
    latencyMs: 28,
    packetsSent: 68500,
    inboxCount: 42100,
    zapCount: 78900,
    phoneNumbersActive: '(21) 99120-xxxx & Base RJ',
    status: 'TRANSMITINDO',
    colorHex: '#10b981',
  },
  {
    id: 'node-br-df',
    name: 'Gateway Federal Central',
    city: 'Brasília',
    state: 'Distrito Federal',
    municipality: 'Brasília',
    country: 'Brasil',
    flag: '🇧🇷',
    ip: '177.105.44.18',
    port: 443,
    protocol: 'TLS 1.3',
    lat: -15.7975,
    lon: -47.8919,
    latencyMs: 32,
    packetsSent: 51200,
    inboxCount: 29400,
    zapCount: 45600,
    phoneNumbersActive: '(61) 98210-xxxx & Base DF',
    status: 'TRANSMITINDO',
    colorHex: '#f59e0b',
  },
  {
    id: 'node-us-meta',
    name: 'WhatsApp Meta Edge Relay',
    city: 'Ashburn',
    state: 'Virgínia',
    municipality: 'Ashburn (VA)',
    country: 'Estados Unidos',
    flag: '🇺🇸',
    ip: '157.240.22.35',
    port: 443,
    protocol: 'WSS',
    lat: 39.0438,
    lon: -77.4874,
    latencyMs: 94,
    packetsSent: 112500,
    inboxCount: 154000,
    zapCount: 280000,
    phoneNumbersActive: '(96) 98115-3884 & Servidor DMA Meta',
    status: 'TRANSMITINDO',
    colorHex: '#10b981',
  },
  {
    id: 'node-us-google',
    name: 'Google Gmail Cloud Core',
    city: 'Mountain View',
    state: 'Califórnia',
    municipality: 'Mountain View (CA)',
    country: 'Estados Unidos',
    flag: '🇺🇸',
    ip: '142.250.190.106',
    port: 587,
    protocol: 'SMTP',
    lat: 37.3861,
    lon: -122.0839,
    latencyMs: 118,
    packetsSent: 88200,
    inboxCount: 310000,
    zapCount: 95000,
    phoneNumbersActive: 'Base Google Workspace & Gmail 2M',
    status: 'TRANSMITINDO',
    colorHex: '#38bdf8',
  },
  {
    id: 'node-eu-microsoft',
    name: 'Microsoft Outlook Office365 Hub',
    city: 'Dublin',
    state: 'Leinster',
    municipality: 'Dublin',
    country: 'Irlanda',
    flag: '🇮🇪',
    ip: '52.96.223.162',
    port: 993,
    protocol: 'TLS 1.3',
    lat: 53.3498,
    lon: -6.2603,
    latencyMs: 142,
    packetsSent: 44100,
    inboxCount: 185000,
    zapCount: 42000,
    phoneNumbersActive: 'Outlook / Hotmail Sync Server',
    status: 'TRANSMITINDO',
    colorHex: '#eab308',
  },
  {
    id: 'node-uk-exnova',
    name: 'Exnova DMA Liquidity Gateway',
    city: 'Londres',
    state: 'Inglaterra',
    municipality: 'Londres',
    country: 'Reino Unido',
    flag: '🇬🇧',
    ip: '185.199.108.153',
    port: 8443,
    protocol: 'DMA SOCKET',
    lat: 51.5074,
    lon: -0.1278,
    latencyMs: 135,
    packetsSent: 66900,
    inboxCount: 22000,
    zapCount: 68000,
    phoneNumbersActive: 'DMA Exnova R1 Socket Broker',
    status: 'TRANSMITINDO',
    colorHex: '#a855f7',
  },
  {
    id: 'node-jp-tokyo',
    name: 'Asia Pacific Edge Cluster',
    city: 'Tóquio',
    state: 'Kanto',
    municipality: 'Tóquio',
    country: 'Japão',
    flag: '🇯🇵',
    ip: '103.235.46.39',
    port: 443,
    protocol: 'TCP/IP',
    lat: 35.6762,
    lon: 139.6503,
    latencyMs: 220,
    packetsSent: 28400,
    inboxCount: 35000,
    zapCount: 54000,
    phoneNumbersActive: 'Asia Pacific Fast Relay',
    status: 'TRANSMITINDO',
    colorHex: '#ec4899',
  },
];

// Origin: Macapá / AP, Brazil
export const DEFAULT_ORIGIN = {
  name: 'Terminal Master Portal News (Macapá-AP / Brasil)',
  state: 'Amapá',
  municipality: 'Macapá (AP)',
  ip: '187.54.120.45',
  coords: { lat: 0.0389, lon: -51.0664 },
};

type Listener = (session: LiveDispatchSession | null) => void;
const listeners: Set<Listener> = new Set();
let currentSession: LiveDispatchSession | null = null;
let sessionTimer: any = null;
let autoCloseTimer: any = null;

export const LiveDispatchTracker = {
  getCurrentSession(): LiveDispatchSession | null {
    return currentSession;
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    listener(currentSession);
    return () => {
      listeners.delete(listener);
    };
  },

  notify() {
    listeners.forEach((fn) => fn(currentSession));
  },

  // Start a new dispatch tracking session
  startDispatch(config: {
    robotName: string;
    robotCategory: LiveDispatchSession['robotCategory'];
    title: string;
    description: string;
    durationSeconds?: number;
    isDemo?: boolean;
    customTargets?: DispatchTargetNode[];
  }) {
    if (sessionTimer) clearInterval(sessionTimer);
    if (autoCloseTimer) clearInterval(autoCloseTimer);

    const duration = config.durationSeconds || (config.isDemo ? 8 : 20);
    const targets = config.customTargets || DEFAULT_DISPATCH_TARGETS;

    currentSession = {
      id: 'disp-' + Date.now(),
      robotName: config.robotName,
      robotCategory: config.robotCategory,
      title: config.title,
      description: config.description,
      originName: DEFAULT_ORIGIN.name,
      originState: DEFAULT_ORIGIN.state,
      originMunicipality: DEFAULT_ORIGIN.municipality,
      originIp: DEFAULT_ORIGIN.ip,
      originCoords: DEFAULT_ORIGIN.coords,
      targets: targets.map((t) => ({ ...t, status: 'CONECTANDO' })),
      progressPercent: 5,
      status: 'RUNNING',
      startedAt: Date.now(),
      durationSeconds: duration,
      autoCloseSecondsRemaining: config.isDemo ? (config.durationSeconds || 8) : undefined,
      isDemo: !!config.isDemo,
    };

    this.notify();

    // Fallback timer to guarantee auto-close after exactly 8 seconds (or custom duration)
    if (config.isDemo || duration <= 8) {
      autoCloseTimer = setTimeout(() => {
        this.closeSession();
      }, duration * 1000);
    }

    // Progress interval
    const stepMs = 500;
    const totalSteps = (duration * 1000) / stepMs;
    let stepCount = 0;

    sessionTimer = setInterval(() => {
      if (!currentSession || currentSession.status !== 'RUNNING') {
        clearInterval(sessionTimer);
        return;
      }

      stepCount++;
      const progress = Math.min(100, Math.round((stepCount / totalSteps) * 100));

      // Update targets status and packets
      const updatedTargets = currentSession.targets.map((t, idx) => {
        const packetsDelta = Math.floor(Math.random() * 450) + 150;
        let st: DispatchTargetNode['status'] = 'TRANSMITINDO';
        if (progress > 85) st = 'CONFIRMADO';
        else if (progress > 30) st = 'TRANSMITINDO';

        return {
          ...t,
          packetsSent: t.packetsSent + packetsDelta,
          status: st,
        };
      });

      let autoCloseRemaining = currentSession.autoCloseSecondsRemaining;
      if (currentSession.isDemo && autoCloseRemaining !== undefined) {
        autoCloseRemaining = Math.max(0, duration - Math.floor((stepCount * stepMs) / 1000));
      }

      currentSession = {
        ...currentSession,
        progressPercent: progress,
        targets: updatedTargets,
        autoCloseSecondsRemaining: autoCloseRemaining,
      };

      if (progress >= 100) {
        clearInterval(sessionTimer);
        currentSession = {
          ...currentSession,
          status: 'FINISHED',
          targets: currentSession.targets.map((t) => ({ ...t, status: 'CONFIRMADO' })),
        };
        this.notify();

        // If Demo or finished, automatically close after a countdown if requested
        if (config.isDemo || duration <= 8) {
          setTimeout(() => {
            this.closeSession();
          }, 300);
        }
      } else {
        this.notify();
      }
    }, stepMs);
  },

  // Close the active terminal session
  closeSession() {
    if (sessionTimer) clearInterval(sessionTimer);
    if (autoCloseTimer) clearInterval(autoCloseTimer);
    currentSession = null;
    this.notify();
  },

  // Trigger home demonstration (lasting 8 seconds and then closing)
  triggerHomeDemo() {
    this.startDispatch({
      robotName: 'Terminal Global de Disparos TCP/IP • Acompanhamento da Telemetria',
      robotCategory: 'DEMO',
      title: 'Acompanhamento da Telemetria & Sinais Globais (Fechando em 8s)',
      description:
        'Acompanhamento em tempo real da telemetria de pacotes TCP/IP, conexões de sockets DMA e linhas de sinalização no Globo 3D ligando o Brasil aos servidores globais.',
      durationSeconds: 8,
      isDemo: true,
    });
  },
};
