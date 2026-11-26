// Service to manage Customer Personal Registrations (Pessoa Física), Database and Password Releases

export interface CustomerRegistrationRecord {
  id: string;
  protocol: string;
  fullName: string;
  cpf: string;
  whatsapp: string;
  email: string;
  state: string; // UF (AP, SP, RJ, etc.)
  municipality: string; // Cidade / Município
  productOption: string; // Ex: Robô Trader IA, Disparador Multicanal, Acesso VIP Completo
  productPrice: number;
  paymentMethod: 'PIX' | 'CARTAO' | 'BOLETO';
  status: 'PENDENTE' | 'LIBERADO' | 'BLOQUEADO';
  assignedPassword?: string;
  unlockedModules: Array<'trader' | 'disparador' | 'investimentos' | 'loteria' | 'filmes' | 'vip_all'>;
  createdAt: string;
  releasedAt?: string;
  notes?: string;
}

export const PURCHASE_OPTIONS_CATALOG = [
  {
    id: 'opt_trader_ia',
    name: 'Robô Trader IA (5 Velas & R1 Breakout Exnova/IqOption)',
    description: 'Análise de 70 e 50 candles com somatória real e projeção de alta e baixa ao vivo.',
    price: 200,
    module: 'trader' as const,
    badge: 'MAIS VENDIDO 🔥',
  },
  {
    id: 'opt_disparador_multicanal',
    name: 'Robô Disparador Multicanal (2M E-mails & 1.5M Torpedos WhatsApp)',
    description: 'Servidor de disparo em massa com upload de produtos, fotos e vídeos.',
    price: 150,
    module: 'disparador' as const,
    badge: 'POPULAR 🚀',
  },
  {
    id: 'opt_investimentos_cambio',
    name: 'Central de Inteligência Bancária & Câmbio Mundial 3D',
    description: 'Comparativo de CDB/CDI/Selic, cotação do Dólar e todas as moedas no Globo 3D.',
    price: 100,
    module: 'investimentos' as const,
    badge: 'NOVO 🌐',
  },
  {
    id: 'opt_facebook_turbo',
    name: 'Robô Facebook Turbo 100.000 Perfis',
    description: 'Compartilhamento em massa via contas oficiais Meta.',
    price: 150,
    module: 'disparador' as const,
    badge: 'ALTO ALCANCE ⚡',
  },
  {
    id: 'opt_caixa_loteria',
    name: 'Robô Caixa Loteria (Lotomania dos 50 Segredos & Lotofácil)',
    description: 'Gerador neural de dezenas e fechamentos matemáticos.',
    price: 100,
    module: 'loteria' as const,
    badge: 'PREMIADO 🍀',
  },
  {
    id: 'opt_vip_vitalicio',
    name: 'Acesso VIP Completo Vitalício (Todos os Robôs e Filmes Liberados)',
    description: 'Acesso irrestrito a todas as ferramentas, robôs de trading, disparador e filmes.',
    price: 250,
    module: 'vip_all' as const,
    badge: 'PACOTE COMPLETO 👑',
  },
  {
    id: 'opt_filmes_cine',
    name: 'Catálogo de 1.000 Filmes Completos YouTube Cine VIP',
    description: 'Acesso sem anúncios a todos os filmes dublados e lançamentos.',
    price: 50,
    module: 'filmes' as const,
    badge: 'CINEMA 🎬',
  },
];

const STORAGE_KEY = 'pn_cadastros_clientes_database_v1';

// Seed initial registrations so the database starts rich and populated
const INITIAL_REGISTRATIONS_SEED: CustomerRegistrationRecord[] = [
  {
    id: 'reg-01',
    protocol: 'CAD-2026-84910',
    fullName: 'Marcos Vinicius de Souza',
    cpf: '458.912.304-22',
    whatsapp: '(96) 98115-3884',
    email: 'marcos.v.souza@gmail.com',
    state: 'AP',
    municipality: 'Macapá',
    productOption: 'Robô Trader IA (5 Velas & R1 Breakout Exnova/IqOption)',
    productPrice: 200,
    paymentMethod: 'PIX',
    status: 'LIBERADO',
    assignedPassword: 'TRADER-MARCOS84',
    unlockedModules: ['trader', 'investimentos'],
    createdAt: 'Hoje às 10:14',
    releasedAt: 'Hoje às 10:20',
    notes: 'Pagamento de R$ 200 confirmado no PIX do administrador. Senha entregue no WhatsApp.',
  },
  {
    id: 'reg-02',
    protocol: 'CAD-2026-84911',
    fullName: 'Camila Fernandes Ribeiro',
    cpf: '320.145.890-71',
    whatsapp: '(11) 98450-2210',
    email: 'camila.fernandes2026@hotmail.com',
    state: 'SP',
    municipality: 'São Paulo (Capital)',
    productOption: 'Robô Disparador Multicanal (2M E-mails & 1.5M Torpedos WhatsApp)',
    productPrice: 150,
    paymentMethod: 'PIX',
    status: 'LIBERADO',
    assignedPassword: 'ZAP-CAMILA91',
    unlockedModules: ['disparador', 'filmes'],
    createdAt: 'Hoje às 08:35',
    releasedAt: 'Hoje às 08:42',
    notes: 'Liberado disparo de torpedos e e-mails.',
  },
  {
    id: 'reg-03',
    protocol: 'CAD-2026-84912',
    fullName: 'Eduardo Henrique Alcantara',
    cpf: '614.882.910-04',
    whatsapp: '(21) 99120-7744',
    email: 'eduardo.alcantara@gmail.com',
    state: 'RJ',
    municipality: 'Rio de Janeiro',
    productOption: 'Acesso VIP Completo Vitalício (Todos os Robôs e Filmes Liberados)',
    productPrice: 250,
    paymentMethod: 'PIX',
    status: 'PENDENTE',
    unlockedModules: ['vip_all'],
    createdAt: 'Hoje às 11:22',
    notes: 'Aguardando confirmação do PIX para liberação de senha.',
  },
];

export const CustomerRegistrationService = {
  getRegistrations(): CustomerRegistrationRecord[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_REGISTRATIONS_SEED));
      return INITIAL_REGISTRATIONS_SEED;
    } catch {
      return INITIAL_REGISTRATIONS_SEED;
    }
  },

  saveRegistration(
    data: Omit<CustomerRegistrationRecord, 'id' | 'protocol' | 'createdAt' | 'status'>
  ): CustomerRegistrationRecord {
    const records = this.getRegistrations();
    const newId = 'reg-' + Date.now();
    const protocolNumber = Math.floor(10000 + Math.random() * 90000);
    const protocol = `CAD-2026-${protocolNumber}`;
    const nowStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const newRecord: CustomerRegistrationRecord = {
      ...data,
      id: newId,
      protocol,
      createdAt: `Hoje às ${nowStr}`,
      status: 'PENDENTE',
    };

    const updated = [newRecord, ...records];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('pn_cadastros_database_changed'));
    } catch {}

    return newRecord;
  },

  updateRegistration(id: string, updates: Partial<CustomerRegistrationRecord>): boolean {
    const records = this.getRegistrations();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return false;

    records[index] = { ...records[index], ...updates };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      window.dispatchEvent(new Event('pn_cadastros_database_changed'));
      return true;
    } catch {
      return false;
    }
  },

  deleteRegistration(id: string): boolean {
    const records = this.getRegistrations();
    const filtered = records.filter((r) => r.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      window.dispatchEvent(new Event('pn_cadastros_database_changed'));
      return true;
    } catch {
      return false;
    }
  },

  // Releases a password to a customer
  releasePasswordToCustomer(id: string, password: string, modules?: CustomerRegistrationRecord['unlockedModules']): boolean {
    const records = this.getRegistrations();
    const index = records.findIndex((r) => r.id === id);
    if (index === -1) return false;

    const nowStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    records[index].status = 'LIBERADO';
    records[index].assignedPassword = password.trim().toUpperCase();
    records[index].releasedAt = `Hoje às ${nowStr}`;
    if (modules && modules.length > 0) {
      records[index].unlockedModules = modules;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      window.dispatchEvent(new Event('pn_cadastros_database_changed'));
      return true;
    } catch {
      return false;
    }
  },

  // Generates a clean friendly VIP password for customer
  generatePasswordForCustomer(name: string): string {
    const cleanName = name
      .trim()
      .split(' ')[0]
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 6) || 'VIP';
    const randNum = Math.floor(100 + Math.random() * 900);
    return `${cleanName}-${randNum}`;
  },

  // Verifies if an input password matches ANY released password in database or master passwords
  verifyPassword(input: string): { isValid: boolean; matchedClient?: CustomerRegistrationRecord; isMaster?: boolean } {
    const clean = input.trim().toUpperCase();
    if (!clean) return { isValid: false };

    // 1. Check Master Admin Passwords
    const masterPasswords = ['HIS242254', 'HIS123', 'HISMI123', 'HISMILER', 'HISMILER0228', 'PRICIANE242', 'ADMIN123', 'POP'];
    if (masterPasswords.includes(clean)) {
      return { isValid: true, isMaster: true };
    }

    // 2. Check Database Generated Client Passwords
    const records = this.getRegistrations();
    const matched = records.find(
      (r) => r.status === 'LIBERADO' && r.assignedPassword && r.assignedPassword.trim().toUpperCase() === clean
    );

    if (matched) {
      return { isValid: true, matchedClient: matched, isMaster: false };
    }

    return { isValid: false };
  },

  // Formats CPF: 000.000.000-00
  formatCPF(val: string): string {
    const clean = val.replace(/\D/g, '').slice(0, 11);
    if (clean.length <= 3) return clean;
    if (clean.length <= 6) return `${clean.slice(0, 3)}.${clean.slice(3)}`;
    if (clean.length <= 9) return `${clean.slice(0, 3)}.${clean.slice(3, 6)}.${clean.slice(6)}`;
    return `${clean.slice(0, 3)}.${clean.slice(3, 6)}.${clean.slice(6, 9)}-${clean.slice(9, 11)}`;
  },

  // Formats Phone: (00) 00000-0000
  formatPhone(val: string): string {
    const clean = val.replace(/\D/g, '').slice(0, 11);
    if (clean.length <= 2) return clean ? `(${clean}` : '';
    if (clean.length <= 7) return `(${clean.slice(0, 2)}) ${clean.slice(2)}`;
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
  },
};
