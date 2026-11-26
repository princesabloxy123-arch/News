// Serviço de Gravação Automática de Tela e Ações do Visitante no Servidor
export interface RecordedSessionEvent {
  id: string;
  timeOffsetMs: number; // Milissegundos a partir do início da sessão
  timeFormatted: string; // ex: "00:15"
  type: 'click' | 'navigation' | 'scroll' | 'video_play' | 'robot_operation' | 'form_input' | 'trial_action';
  xPercent: number; // 0 a 100% (posição horizontal do toque/mouse na tela)
  yPercent: number; // 0 a 100% (posição vertical do toque/mouse na tela)
  targetLabel: string; // Elemento ou botão que o usuário apertou/mexeu
  currentTab: string;
  screenView: string; // Ex: 'movies', 'tradingRobot', 'caixaRobot', 'gatekeeper', etc.
  details?: string;
}

export interface SessionRecordingItem {
  id: string;
  sessionId: string;
  ip: string;
  deviceType: string;
  deviceModel: string;
  city: string;
  state: string;
  country: string;
  startedAt: string; // ISO string
  startedAtFormatted: string; // ex: "07/11/2026 às 03:05:12"
  durationSeconds: number;
  totalClicks: number;
  totalActions: number;
  finalTab: string;
  events: RecordedSessionEvent[];
  videoThumbnail?: string;
  status: 'gravando' | 'concluido';
}

const STORAGE_SESSION_RECORDING_ID = 'pn_session_recording_id';

export class SessionVideoRecorderService {
  private static isInitialized = false;
  private static recordingId: string = '';
  private static startTime: number = Date.now();
  private static events: RecordedSessionEvent[] = [];
  private static currentTab: string = 'movies';
  private static syncTimer: any = null;

  // Iniciar automaticamente a gravação de tela e cliques de quem entra no app
  public static initAutoRecorder(getCurrentTab: () => string) {
    if (this.isInitialized) return;
    this.isInitialized = true;
    this.startTime = Date.now();
    this.currentTab = getCurrentTab();

    // Obter ou criar ID da gravação
    let recId = sessionStorage.getItem(STORAGE_SESSION_RECORDING_ID);
    if (!recId) {
      recId = 'REC_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      sessionStorage.setItem(STORAGE_SESSION_RECORDING_ID, recId);
    }
    this.recordingId = recId;

    // Registrar primeiro evento: Entrada no app
    this.recordEvent({
      type: 'navigation',
      xPercent: 50,
      yPercent: 30,
      targetLabel: 'Entrou no Aplicativo (Tela Inicial)',
      currentTab: this.currentTab,
      screenView: this.currentTab,
      details: 'Sessão iniciada automaticamente',
    });

    // Escuta global de cliques / toques na tela (apertos e mexidas)
    window.addEventListener(
      'click',
      (e: MouseEvent) => {
        try {
          const width = window.innerWidth || 1;
          const height = window.innerHeight || 1;
          const xPercent = Math.round((e.clientX / width) * 100);
          const yPercent = Math.round((e.clientY / height) * 100);

          // Identificar elemento clicado
          const target = e.target as HTMLElement;
          let label = 'Toque na tela';
          if (target) {
            const btn = target.closest('button, a, input, select, [role="button"]');
            if (btn) {
              label = (btn.textContent || btn.getAttribute('aria-label') || btn.getAttribute('title') || btn.tagName).trim().slice(0, 50);
            } else {
              label = (target.textContent || target.tagName).trim().slice(0, 40) || 'Clique na tela';
            }
          }

          this.recordEvent({
            type: 'click',
            xPercent,
            yPercent,
            targetLabel: `Apertou: "${label}"`,
            currentTab: getCurrentTab(),
            screenView: getCurrentTab(),
            details: `Coordenadas: ${xPercent}% x ${yPercent}%`,
          });
        } catch {}
      },
      { passive: true }
    );

    // Salvar periodicamente no servidor (a cada 10 segundos)
    this.syncTimer = setInterval(() => {
      this.syncRecordingToServer(getCurrentTab());
    }, 10000);
  }

  // Registrar um evento explícito na linha do tempo da gravação
  public static recordEvent(params: Omit<RecordedSessionEvent, 'id' | 'timeOffsetMs' | 'timeFormatted'>) {
    const offsetMs = Date.now() - this.startTime;
    const totalSecs = Math.floor(offsetMs / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    const timeFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const newEvent: RecordedSessionEvent = {
      id: 'evt_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      timeOffsetMs: offsetMs,
      timeFormatted,
      type: params.type,
      xPercent: params.xPercent,
      yPercent: params.yPercent,
      targetLabel: params.targetLabel,
      currentTab: params.currentTab,
      screenView: params.screenView,
      details: params.details,
    };

    this.events.push(newEvent);

    // Notifica em caso de eventos de alta prioridade
    if (this.events.length % 5 === 0) {
      this.syncRecordingToServer(params.currentTab);
    }
  }

  // Enviar a gravação acumulada para o servidor
  public static async syncRecordingToServer(tab: string) {
    if (this.events.length === 0) return;

    try {
      const ua = navigator.userAgent || '';
      let deviceModel = 'Navegador Web';
      let deviceType = 'Computador';
      if (/android/i.test(ua)) {
        const match = ua.match(/Android\s([0-9.]+);?\s?([^;)]+)?/i);
        deviceModel = match && match[2] ? match[2].trim() : 'Smartphone Android';
        deviceType = 'Celular Android';
      } else if (/iPhone/i.test(ua)) {
        deviceModel = 'Apple iPhone';
        deviceType = 'iPhone (iOS)';
      } else if (/Windows/i.test(ua)) {
        deviceModel = 'PC Windows 10/11';
        deviceType = 'Computador Windows';
      }

      const totalSecs = Math.max(1, Math.floor((Date.now() - this.startTime) / 1000));
      const totalClicks = this.events.filter((e) => e.type === 'click').length;

      const payload = {
        id: this.recordingId,
        sessionId: sessionStorage.getItem('pn_real_visitor_session_id') || 'sess_' + this.recordingId,
        deviceType,
        deviceModel,
        city: 'Macapá',
        state: 'AP',
        country: 'Brasil',
        startedAt: new Date(this.startTime).toISOString(),
        startedAtFormatted: new Date(this.startTime).toLocaleString('pt-BR'),
        durationSeconds: totalSecs,
        totalClicks,
        totalActions: this.events.length,
        finalTab: tab || this.currentTab,
        events: this.events,
        status: 'gravando',
      };

      await fetch('/api/recordings/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch (e) {
      // Silencioso em caso de erro temporário
    }
  }

  // Buscar todas as gravações no servidor (para o administrador)
  public static async fetchAllRecordings(password?: string): Promise<SessionRecordingItem[]> {
    try {
      const token = localStorage.getItem('pn_admin_device_token');
      const url = password
        ? `/api/admin/session-recordings?password=${encodeURIComponent(password)}`
        : `/api/admin/session-recordings`;

      const res = await fetch(url, {
        headers: token ? { 'x-admin-device-token': token } : {},
      });
      const data = await res.json();
      if (data && data.success && Array.isArray(data.recordings)) {
        return data.recordings;
      }
    } catch (err) {
      console.warn('Erro ao carregar gravações do servidor:', err);
    }
    return [];
  }

  // Exportar cópia da gravação como arquivo de dados (.RECORD)
  public static downloadRecordingRecordFile(recording: SessionRecordingItem) {
    const jsonStr = JSON.stringify(recording, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GRAVACAO_TELA_${recording.deviceModel.replace(/\s+/g, '_')}_${recording.id}.record`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Exportar relatório completo das ações em texto (.TXT)
  public static downloadRecordingTxtReport(recording: SessionRecordingItem) {
    const lines = [
      '================================================================================',
      'RELATÓRIO OFICIAL DE GRAVAÇÃO DE TELA E AÇÕES DO VISITANTE',
      'SERVIDOR DE CADASTROS - PORTAL NEWS AP (ADMINISTRADOR RAIMUNDO NETTO)',
      '================================================================================',
      `ID DA GRAVAÇÃO: ${recording.id}`,
      `ID DA SESSÃO: ${recording.sessionId}`,
      `IP PÚBLICO: ${recording.ip}`,
      `DISPOSITIVO: ${recording.deviceType} (${recording.deviceModel})`,
      `LOCALIZAÇÃO: ${recording.city} - ${recording.state}, ${recording.country}`,
      `HORA DE INÍCIO: ${recording.startedAtFormatted}`,
      `DURAÇÃO TOTAL: ${recording.durationSeconds} segundos (${Math.floor(recording.durationSeconds / 60)}m ${recording.durationSeconds % 60}s)`,
      `TOTAL DE CLIQUES / APERTOS NA TELA: ${recording.totalClicks}`,
      `TOTAL DE AÇÕES REGISTRADAS: ${recording.totalActions}`,
      '================================================================================',
      'LINHA DO TEMPO PASSO A PASSO (TUDO O QUE A PESSOA FEZ, APERTOU E MEXEU NO APP):',
      '================================================================================\n',
    ];

    recording.events.forEach((ev, idx) => {
      lines.push(`[${ev.timeFormatted}] #${idx + 1} - ${ev.targetLabel}`);
      lines.push(`   Tipo de Ação: ${ev.type.toUpperCase()}`);
      lines.push(`   Aba / Seção: ${ev.screenView}`);
      if (ev.xPercent !== undefined && ev.yPercent !== undefined) {
        lines.push(`   Posição do Toque na Tela: x=${ev.xPercent}%, y=${ev.yPercent}%`);
      }
      if (ev.details) {
        lines.push(`   Detalhes: ${ev.details}`);
      }
      lines.push('');
    });

    lines.push('================================================================================');
    lines.push('FIM DO REGISTRO DE GRAVAÇÃO DO SERVIDOR');
    lines.push('================================================================================');

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RELATORIO_ACOES_GRAVACAO_${recording.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
