// Serviço de Telemetria de Audiência Real e Registro Exclusivo do Dispositivo do Administrador
export interface RealVisitorItem {
  id?: string;
  sessionId: string;
  ip: string;
  deviceType: string;
  deviceModel: string;
  city?: string;
  state?: string;
  country?: string;
  currentTab: string;
  currentAction?: string; // O que ele está mexendo no app ao vivo!
  currentActionTime?: string;
  isLive?: boolean;
  durationSeconds: number;
  lastSeenFormatted?: string;
  timeFormatted?: string;
  timestamp?: string;
  dateFormatted?: string;
}

export interface RealAudienceData {
  realActiveCount: number;
  visitors: RealVisitorItem[];
  historyLog?: RealVisitorItem[];
  authorizedDeviceName?: string;
  timestamp: string;
}

const STORAGE_DEVICE_TOKEN = 'pn_admin_device_token';
const STORAGE_DEVICE_NAME = 'pn_admin_device_name';
const STORAGE_SESSION_ID = 'pn_real_visitor_session_id';

export class RealAudienceTelemetryService {
  private static heartbeatTimer: any = null;
  private static currentAction: string = 'Navegando no aplicativo';
  private static cachedGetTab: (() => string) | null = null;
  private static detectedLocation: { city: string; state: string; country: string } = {
    city: 'Macapá',
    state: 'AP',
    country: 'Brasil',
  };

  // Obter ou criar ID único da sessão atual
  public static getSessionId(): string {
    try {
      let id = sessionStorage.getItem(STORAGE_SESSION_ID);
      if (!id) {
        id = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
        sessionStorage.setItem(STORAGE_SESSION_ID, id);
      }
      return id;
    } catch {
      return 'sess_' + Date.now();
    }
  }

  // Detectar informações básicas do dispositivo
  public static getDeviceDetails(): { deviceType: string; deviceModel: string } {
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) {
      const match = ua.match(/Android\s([0-9.]+);?\s?([^;)]+)?/i);
      const model = match && match[2] ? match[2].trim() : 'Smartphone Android';
      return { deviceType: 'Celular Android', deviceModel: model };
    }
    if (/iPhone/i.test(ua)) return { deviceType: 'iPhone (iOS)', deviceModel: 'Apple iPhone' };
    if (/iPad/i.test(ua)) return { deviceType: 'iPad (iOS)', deviceModel: 'Apple iPad' };
    if (/Macintosh|Mac OS X/i.test(ua)) return { deviceType: 'Macbook / iMac', deviceModel: 'Apple Mac' };
    if (/Windows/i.test(ua)) return { deviceType: 'Computador Windows', deviceModel: 'PC Windows 10/11' };
    if (/Linux/i.test(ua)) return { deviceType: 'Linux', deviceModel: 'PC / Dispositivo Linux' };
    return { deviceType: 'Aparelho Web', deviceModel: 'Navegador Web' };
  }

  // Enviar batimento cardíaco com a ação exata que o usuário está fazendo
  public static async sendPing(customTab?: string) {
    try {
      const sessionId = this.getSessionId();
      const { deviceType, deviceModel } = this.getDeviceDetails();
      const currentTab = customTab || (this.cachedGetTab ? this.cachedGetTab() : 'movies');

      await fetch('/api/telemetry/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          currentTab,
          currentAction: this.currentAction,
          deviceType,
          deviceModel,
          city: this.detectedLocation.city,
          state: this.detectedLocation.state,
          country: this.detectedLocation.country,
        }),
      });
    } catch (e) {
      // Silencioso em caso de erro temporário de rede
    }
  }

  // Registrar em tempo real exatamente o que a pessoa está mexendo no app
  public static recordUserAction(actionDescription: string, tab?: string) {
    this.currentAction = actionDescription;
    // Envia imediatamente ao servidor
    this.sendPing(tab);
    // Notifica componentes locais
    window.dispatchEvent(
      new CustomEvent('pn_user_action_recorded', {
        detail: { action: actionDescription, tab },
      })
    );
  }

  // Iniciar batimento cardíaco (heartbeat) periódico para o servidor contar todas as pessoas reais
  public static startHeartbeat(getCurrentTab: () => string) {
    this.cachedGetTab = getCurrentTab;

    // Detectar cidade / localização real em background uma vez
    fetch('https://ipapi.co/json/')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.city) {
          this.detectedLocation = {
            city: data.city || 'Macapá',
            state: data.region_code || 'AP',
            country: data.country_name || 'Brasil',
          };
          this.sendPing();
        }
      })
      .catch(() => {});

    if (this.heartbeatTimer) return;

    this.sendPing();
    // Heartbeat ágil a cada 6 segundos para detecção ao vivo ultrarrápida
    this.heartbeatTimer = setInterval(() => this.sendPing(), 6000);
  }

  // Obter token do dispositivo registrado
  public static getStoredToken(): string | null {
    try {
      return localStorage.getItem(STORAGE_DEVICE_TOKEN);
    } catch {
      return null;
    }
  }

  public static getStoredDeviceName(): string | null {
    try {
      return localStorage.getItem(STORAGE_DEVICE_NAME);
    } catch {
      return null;
    }
  }

  // Verificar com o servidor se este aparelho está registrado e autorizado
  public static async checkDeviceAuthorization(): Promise<{ isAuthorized: boolean; deviceName: string }> {
    const token = this.getStoredToken();
    if (!token) return { isAuthorized: false, deviceName: '' };

    try {
      const res = await fetch(`/api/admin/check-device?token=${encodeURIComponent(token)}`);
      const data = await res.json();
      if (data && data.isAuthorized) {
        if (data.deviceName) {
          localStorage.setItem(STORAGE_DEVICE_NAME, data.deviceName);
        }
        return { isAuthorized: true, deviceName: data.deviceName || 'Aparelho Autorizado' };
      }
      // Se não for mais válido, limpa
      localStorage.removeItem(STORAGE_DEVICE_TOKEN);
      localStorage.removeItem(STORAGE_DEVICE_NAME);
      return { isAuthorized: false, deviceName: '' };
    } catch {
      // Se offline ou falha, assume o que está em cache se token existir
      return { isAuthorized: !!token, deviceName: this.getStoredDeviceName() || 'Dispositivo Raimundo Netto' };
    }
  }

  // Registrar este aparelho como Dispositivo Oficial de Raimundo Netto
  public static async registerThisDevice(
    password: string,
    customDeviceName?: string
  ): Promise<{ success: boolean; message: string; deviceName?: string }> {
    try {
      const details = this.getDeviceDetails();
      const defaultName = customDeviceName || `${details.deviceType} (${details.deviceModel})`;

      const res = await fetch('/api/admin/register-device', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          deviceName: defaultName,
          deviceModel: details.deviceModel,
        }),
      });

      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem(STORAGE_DEVICE_TOKEN, data.token);
        localStorage.setItem(STORAGE_DEVICE_NAME, data.deviceName || defaultName);
        window.dispatchEvent(new Event('pn_admin_device_registered_changed'));
        return {
          success: true,
          message: data.message || 'Aparelho registrado com sucesso!',
          deviceName: data.deviceName || defaultName,
        };
      }

      return {
        success: false,
        message: data.error || 'Senha incorreta ou falha ao registrar aparelho.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: 'Erro ao conectar ao servidor: ' + err.message,
      };
    }
  }

  // Desvincular este aparelho
  public static async unregisterThisDevice(): Promise<boolean> {
    const token = this.getStoredToken();
    try {
      if (token) {
        await fetch('/api/admin/unregister-device', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
      }
    } catch {}

    localStorage.removeItem(STORAGE_DEVICE_TOKEN);
    localStorage.removeItem(STORAGE_DEVICE_NAME);
    window.dispatchEvent(new Event('pn_admin_device_registered_changed'));
    return true;
  }

  // Buscar audiência real (SOMENTE PARA DISPOSITIVO REGISTRADO)
  public static async fetchRealAudience(): Promise<RealAudienceData | null> {
    const token = this.getStoredToken();
    if (!token) return null;

    try {
      const res = await fetch('/api/admin/real-audience', {
        headers: {
          'x-admin-device-token': token,
        },
      });

      if (!res.ok) {
        if (res.status === 403) {
          // Token revogado ou inválido
          this.unregisterThisDevice();
        }
        return null;
      }

      const data = await res.json();
      if (data && data.success) {
        return data as RealAudienceData;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Buscar log completo gravado no servidor (pode usar token ou senha his242254)
  public static async fetchVisitorsLog(password?: string): Promise<{ visitors: RealVisitorItem[]; historyLog: RealVisitorItem[] }> {
    const token = this.getStoredToken();
    try {
      const url = password 
        ? `/api/admin/visitors-log?password=${encodeURIComponent(password)}`
        : `/api/admin/visitors-log`;
      const res = await fetch(url, {
        headers: token ? { 'x-admin-device-token': token } : {},
      });
      const data = await res.json();
      if (data && data.success) {
        return {
          visitors: data.visitors || [],
          historyLog: data.historyLog || [],
        };
      }
    } catch (e) {
      console.warn('Erro ao carregar log de visitantes:', e);
    }
    return { visitors: [], historyLog: [] };
  }
}
