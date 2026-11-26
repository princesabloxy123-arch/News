import React, { useState, useEffect } from 'react';
import {
  Database,
  Users,
  ShieldCheck,
  KeyRound,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Send,
  MessageCircle,
  Copy,
  Trash2,
  ExternalLink,
  Plus,
  RefreshCw,
  ShoppingBag,
  CreditCard,
  Lock,
  Sparkles,
  Download,
  AlertTriangle,
  Radio,
  Smartphone,
  Laptop,
  MapPin,
  Eye,
  EyeOff,
  Key,
  Unlock,
  Activity,
  FileText,
  Video,
  Play,
  RotateCcw,
  FastForward,
  Film
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  CustomerRegistrationService,
  CustomerRegistrationRecord,
  PURCHASE_OPTIONS_CATALOG,
} from '../services/customerRegistrationService';
import { AdminDeviceRegistrationCard } from './AdminDeviceRegistrationCard';
import {
  RealAudienceTelemetryService,
  RealVisitorItem,
} from '../services/realAudienceTelemetryService';
import { RealAudienceRollingTicker } from './RealAudienceRollingTicker';
import {
  SessionVideoRecorderService,
  SessionRecordingItem,
} from '../services/sessionVideoRecorderService';
import { SessionRecordingVideoPlayerModal } from './SessionRecordingVideoPlayerModal';

interface CustomerRegistrationDatabaseAdminProps {
  onBackToApp?: () => void;
  adminName?: string;
}

export const CustomerRegistrationDatabaseAdmin: React.FC<CustomerRegistrationDatabaseAdminProps> = ({
  onBackToApp,
  adminName = 'Raimundo Netto',
}) => {
  const [records, setRecords] = useState<CustomerRegistrationRecord[]>(() =>
    CustomerRegistrationService.getRegistrations()
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDENTE' | 'LIBERADO'>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Password release modal / edit state
  const [selectedRecordForRelease, setSelectedRecordForRelease] =
    useState<CustomerRegistrationRecord | null>(null);
  const [inputCustomPassword, setInputCustomPassword] = useState('');
  const [selectedModules, setSelectedModules] = useState<
    Array<'trader' | 'disparador' | 'investimentos' | 'loteria' | 'filmes' | 'vip_all'>
  >(['vip_all']);

  // Manual Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newCpf, setNewCpf] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newState, setNewState] = useState('AP');
  const [newMunicipality, setNewMunicipality] = useState('Macapá');
  const [newProductOption, setNewProductOption] = useState(PURCHASE_OPTIONS_CATALOG[0].name);

  // Proteção por Senha do Servidor: his242254 (NÃO mostrada na caixa de texto)
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return (
        sessionStorage.getItem('pn_servidor_cadastros_unlocked') === 'true' ||
        !!localStorage.getItem('pn_admin_device_token')
      );
    } catch {
      return false;
    }
  });
  const [serverPasswordInput, setServerPasswordInput] = useState('');
  const [showServerPassword, setShowServerPassword] = useState(false);
  const [serverUnlockError, setServerUnlockError] = useState('');

  // Sub-abas do Servidor: 'clients' (Cadastros & Senhas), 'telemetry' (Audiência Real) e 'recordings' (Gravações de Vídeo & Tela)
  const [activeServerTab, setActiveServerTab] = useState<'clients' | 'telemetry' | 'recordings'>('clients');

  // Telemetria de Visitantes e Histórico Gravado no Servidor
  const [visitorsLog, setVisitorsLog] = useState<RealVisitorItem[]>([]);
  const [isLoadingVisitors, setIsLoadingVisitors] = useState(false);
  const [visitorSearchTerm, setVisitorSearchTerm] = useState('');

  // Gravações de Tela & Vídeos das Sessões dos Visitantes
  const [recordings, setRecordings] = useState<SessionRecordingItem[]>([]);
  const [isLoadingRecordings, setIsLoadingRecordings] = useState(false);
  const [recordingSearchTerm, setRecordingSearchTerm] = useState('');
  const [selectedRecordingForPlay, setSelectedRecordingForPlay] = useState<SessionRecordingItem | null>(null);

  const loadVisitorsFromServer = async () => {
    setIsLoadingVisitors(true);
    const res = await RealAudienceTelemetryService.fetchVisitorsLog('his242254');
    if (res && res.historyLog && res.historyLog.length > 0) {
      setVisitorsLog(res.historyLog);
    } else if (res && res.visitors && res.visitors.length > 0) {
      setVisitorsLog(res.visitors);
    }
    setIsLoadingVisitors(false);
  };

  const loadRecordingsFromServer = async () => {
    setIsLoadingRecordings(true);
    const recs = await SessionVideoRecorderService.fetchAllRecordings('his242254');
    if (recs && recs.length > 0) {
      setRecordings(recs);
    }
    setIsLoadingRecordings(false);
  };

  useEffect(() => {
    if (isUnlocked) {
      loadVisitorsFromServer();
      loadRecordingsFromServer();
      const interval = setInterval(() => {
        loadVisitorsFromServer();
        loadRecordingsFromServer();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [isUnlocked]);

  const handleUnlockServer = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = serverPasswordInput.trim().toLowerCase();
    // Validação da senha oficial: his242254 (e contingências autorizadas)
    if (
      clean === 'his242254' ||
      clean === 'hismi123' ||
      clean === 'his123' ||
      clean === 'hismiler0228'
    ) {
      setIsUnlocked(true);
      setServerUnlockError('');
      setServerPasswordInput('');
      try {
        sessionStorage.setItem('pn_servidor_cadastros_unlocked', 'true');
      } catch {}
      confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    } else {
      setServerUnlockError('Senha incorreta! Digite a senha cadastrada do servidor.');
    }
  };

  const handleLockServer = () => {
    setIsUnlocked(false);
    setServerPasswordInput('');
    setServerUnlockError('');
    try {
      sessionStorage.removeItem('pn_servidor_cadastros_unlocked');
    } catch {}
  };

  const handleDownloadVisitorsReport = () => {
    const lines = [
      '================================================================================',
      'RELATÓRIO OFICIAL DO SERVIDOR: AUDIÊNCIA REAL E DISPOSITIVOS CONECTADOS',
      `ADMINISTRADOR: ${adminName.toUpperCase()}`,
      `DATA DE EMISSÃO: ${new Date().toLocaleString('pt-BR')}`,
      `TOTAL DE ACESSOS REGISTRADOS NO SERVIDOR: ${visitorsLog.length}`,
      '================================================================================\n',
    ];

    visitorsLog.forEach((v, idx) => {
      lines.push(`--- REGISTRO #${idx + 1} ---`);
      lines.push(`IP PÚBLICO: ${v.ip}`);
      lines.push(`DISPOSITIVO: ${v.deviceType} (${v.deviceModel})`);
      lines.push(`LOCALIZAÇÃO: ${v.city || 'Macapá'} - ${v.state || 'AP'}, ${v.country || 'Brasil'}`);
      lines.push(`HORÁRIO DO ACESSO: ${v.timeFormatted || v.lastSeenFormatted || 'Ao vivo'}`);
      lines.push(`DATA: ${v.dateFormatted || v.timestamp || new Date().toLocaleDateString('pt-BR')}`);
      lines.push(`PÁGINA CONSULTADA: ${v.currentTab || 'Início'}`);
      lines.push(`TEMPO NO APP: ${v.durationSeconds || 0} segundos`);
      lines.push(`ID DA SESSÃO: ${v.sessionId}`);
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RELATORIO_SERVIDO_AUDIENCIA_REAL_VISITANTES.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Sync with service changes
  useEffect(() => {
    const handleSync = () => {
      setRecords(CustomerRegistrationService.getRegistrations());
    };
    window.addEventListener('pn_cadastros_database_changed', handleSync);
    return () => window.removeEventListener('pn_cadastros_database_changed', handleSync);
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Release Password Dialog
  const handleOpenReleaseModal = (record: CustomerRegistrationRecord) => {
    setSelectedRecordForRelease(record);
    const suggested =
      record.assignedPassword ||
      CustomerRegistrationService.generatePasswordForCustomer(record.fullName);
    setInputCustomPassword(suggested);
    setSelectedModules(record.unlockedModules || ['vip_all']);
  };

  // Confirm Password Release
  const handleConfirmReleasePassword = () => {
    if (!selectedRecordForRelease || !inputCustomPassword.trim()) return;

    CustomerRegistrationService.releasePasswordToCustomer(
      selectedRecordForRelease.id,
      inputCustomPassword.trim(),
      selectedModules
    );

    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });

    // Open WhatsApp to deliver the password
    const cleanPhone = selectedRecordForRelease.whatsapp.replace(/\D/g, '');
    const msg = encodeURIComponent(
      `🎉 *PARABÉNS, ${selectedRecordForRelease.fullName.toUpperCase()}!*\n\n` +
      `Seu acesso ao *Portal News AP* foi APROVADO e LIBERADO pelo Administrador ${adminName}!\n\n` +
      `🔑 *SUA SENHA DE ACESSO EXCLUSIVA:* *${inputCustomPassword.trim().toUpperCase()}*\n` +
      `🛒 *Produto/Módulos Liberados:* ${selectedRecordForRelease.productOption}\n` +
      `📋 *Protocolo:* ${selectedRecordForRelease.protocol}\n\n` +
      `👉 *Acesse agora pelo link oficial:*\n` +
      `https://ais-dev-hqs7lbtn3w7f3jzqtitoth-518792085521.us-west1.run.app\n\n` +
      `Basta digitar sua senha na tela de bloqueio e desfrutar de todas as ferramentas!`
    );

    window.open(`https://wa.me/55${cleanPhone}?text=${msg}`, '_blank');
    setSelectedRecordForRelease(null);
  };

  // Add Manual Record
  const handleSaveManualRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim()) return;

    const catalogItem =
      PURCHASE_OPTIONS_CATALOG.find((p) => p.name === newProductOption) ||
      PURCHASE_OPTIONS_CATALOG[0];

    CustomerRegistrationService.saveRegistration({
      fullName: newFullName.trim(),
      cpf: CustomerRegistrationService.formatCPF(newCpf),
      whatsapp: CustomerRegistrationService.formatPhone(newWhatsapp),
      email: newEmail.trim(),
      state: newState.trim().toUpperCase(),
      municipality: newMunicipality.trim(),
      productOption: catalogItem.name,
      productPrice: catalogItem.price,
      paymentMethod: 'PIX',
      unlockedModules: [catalogItem.module],
      notes: 'Cadastro inserido manualmente pelo administrador.',
    });

    setShowAddModal(false);
    setNewFullName('');
    setNewCpf('');
    setNewWhatsapp('');
    setNewEmail('');
    confetti({ particleCount: 50, spread: 60 });
  };

  // Delete Record
  const handleDeleteRecord = (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja excluir o cadastro de "${name}" do banco de dados?`)) {
      CustomerRegistrationService.deleteRegistration(id);
    }
  };

  // Filtered Records
  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.cpf.includes(searchTerm) ||
      r.whatsapp.includes(searchTerm) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.municipality.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.protocol.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'PENDENTE' && r.status === 'PENDENTE') ||
      (filterStatus === 'LIBERADO' && r.status === 'LIBERADO');

    return matchesSearch && matchesStatus;
  });

  const filteredVisitors = visitorsLog.filter((v) => {
    const term = visitorSearchTerm.toLowerCase();
    return (
      (v.ip && v.ip.toLowerCase().includes(term)) ||
      (v.deviceModel && v.deviceModel.toLowerCase().includes(term)) ||
      (v.deviceType && v.deviceType.toLowerCase().includes(term)) ||
      (v.city && v.city.toLowerCase().includes(term)) ||
      (v.state && v.state.toLowerCase().includes(term)) ||
      (v.timeFormatted && v.timeFormatted.toLowerCase().includes(term)) ||
      (v.currentAction && v.currentAction.toLowerCase().includes(term)) ||
      (v.timestamp && v.timestamp.toLowerCase().includes(term))
    );
  });

  const filteredRecordings = recordings.filter((rec) => {
    const term = recordingSearchTerm.toLowerCase();
    return (
      (rec.ip && rec.ip.toLowerCase().includes(term)) ||
      (rec.deviceModel && rec.deviceModel.toLowerCase().includes(term)) ||
      (rec.city && rec.city.toLowerCase().includes(term)) ||
      (rec.startedAtFormatted && rec.startedAtFormatted.toLowerCase().includes(term)) ||
      (rec.id && rec.id.toLowerCase().includes(term)) ||
      (rec.events && rec.events.some((e) => e.targetLabel.toLowerCase().includes(term)))
    );
  });

  const pendingCount = records.filter((r) => r.status === 'PENDENTE').length;
  const releasedCount = records.filter((r) => r.status === 'LIBERADO').length;
  const totalRevenue = records.reduce((acc, r) => acc + (r.productPrice || 0), 0);

  // SE NÃO ESTIVER DESBLOQUEADO: Exibe a tela de solicitação de senha do servidor
  if (!isUnlocked) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-20 animate-in fade-in zoom-in-95 duration-300">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-neutral-900 via-neutral-950 to-slate-950 border-2 border-cyan-500/60 p-6 sm:p-10 shadow-2xl space-y-6 text-center">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Badge & Lock Icon */}
          <div className="relative z-10 flex flex-col items-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-black uppercase tracking-wider font-mono">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              ACESSO RESTRITO • SERVIDOR DO ADMINISTRADOR
            </div>

            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-cyan-500/20 via-slate-800 to-emerald-500/20 border-2 border-cyan-500/50 flex items-center justify-center shadow-2xl relative group">
              <div className="w-16 h-16 rounded-2xl bg-neutral-950 flex items-center justify-center text-cyan-400">
                <Database className="w-8 h-8 text-cyan-400" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-lg border-2 border-neutral-950">
                <Lock className="w-3.5 h-3.5 fill-current" />
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Servidor Central de Clientes & Audiência Real
            </h1>
            <p className="text-xs sm:text-sm text-neutral-300 max-w-lg leading-relaxed">
              Área restrita de alta segurança do administrador <strong>{adminName}</strong>. Digite a senha cadastrada para acessar os dados dos clientes, liberar senhas e consultar os registros de IPs e aparelhos conectados.
            </p>
          </div>

          {/* Form de Acesso */}
          <form onSubmit={handleUnlockServer} className="relative z-10 max-w-md mx-auto space-y-4 text-left">
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-300 mb-1.5 uppercase tracking-wider flex items-center justify-between">
                <span>Senha do Servidor:</span>
                <span className="text-[11px] text-neutral-400 font-normal">Acesso restrito</span>
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Key className="w-4 h-4 text-cyan-400" />
                </div>
                <input
                  type={showServerPassword ? 'text' : 'password'}
                  value={serverPasswordInput}
                  onChange={(e) => {
                    setServerPasswordInput(e.target.value);
                    if (serverUnlockError) setServerUnlockError('');
                  }}
                  placeholder="Digite sua senha de acesso"
                  autoFocus
                  className="w-full bg-neutral-950 border-2 border-neutral-700 focus:border-cyan-500 rounded-2xl pl-10 pr-12 py-3 text-white font-mono text-sm tracking-wider focus:outline-none placeholder-neutral-600 transition-colors shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowServerPassword(!showServerPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-white"
                  title={showServerPassword ? 'Ocultar senha' : 'Ver senha'}
                >
                  {showServerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {serverUnlockError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{serverUnlockError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 hover:from-cyan-400 hover:to-teal-300 text-black font-black text-sm tracking-wide uppercase flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/25 transition-all hover:scale-102 active:scale-98"
            >
              <Unlock className="w-4 h-4 text-black" />
              <span>Entrar no Servidor de Cadastros</span>
            </button>
          </form>

          {/* Admin Device Link Shortcut */}
          <div className="relative z-10 pt-4 border-t border-neutral-800 text-xs text-neutral-400 space-y-2">
            <p>
              Administrador: <strong className="text-white">{adminName}</strong> • "Contato" <strong>96981153517</strong> ou <strong>96981153884</strong> zap
            </p>
            {onBackToApp && (
              <button
                type="button"
                onClick={onBackToApp}
                className="text-xs text-neutral-400 hover:text-white transition-colors underline pt-1"
              >
                ← Voltar para a área principal do aplicativo
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* BARRA SUPERIOR: STATUS DO SERVIDOR E BOTÃO DE BLOQUEIO */}
      <div className="bg-gradient-to-r from-cyan-950/90 via-neutral-900 to-neutral-950 border-2 border-cyan-500/50 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold shrink-0">
            <Database className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="text-xs font-black text-cyan-300 flex items-center gap-1.5 uppercase font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Servidor Conectado & Desbloqueado com Sucesso</span>
            </div>
            <p className="text-[11px] text-neutral-300">
              Banco de dados ativo. Os acessos ao vivo com IP, dispositivo, cidade e horário estão registrados no servidor.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLockServer}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border-2 border-amber-500/60 text-amber-300 hover:text-white text-xs font-black flex items-center justify-center gap-2 transition-all shadow-md hover:scale-102 shrink-0"
          title="Bloquear o servidor novamente para exigir a senha no próximo acesso"
        >
          <Lock className="w-4 h-4 text-amber-400" />
          <span>Bloquear Servidor Novamente</span>
        </button>
      </div>

      {/* SELETOR DE SUB-ABAS DO SERVIDOR */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-neutral-950 border border-neutral-800 rounded-2xl shadow-lg font-mono text-xs">
        <button
          type="button"
          onClick={() => setActiveServerTab('clients')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black transition-all ${
            activeServerTab === 'clients'
              ? 'bg-gradient-to-r from-cyan-500 to-emerald-400 text-black shadow-lg shadow-cyan-500/30 scale-102'
              : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>📋 Cadastros & Senhas de Clientes ({records.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveServerTab('telemetry')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black transition-all ${
            activeServerTab === 'telemetry'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-black shadow-lg shadow-emerald-500/30 scale-102'
              : 'text-emerald-400 hover:text-white hover:bg-neutral-900 border border-emerald-500/30'
          }`}
        >
          <Radio className="w-4 h-4 animate-pulse" />
          <span>📡 Audiência Real & Dispositivos ({visitorsLog.length})</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </button>

        <button
          type="button"
          onClick={() => setActiveServerTab('recordings')}
          className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black transition-all ${
            activeServerTab === 'recordings'
              ? 'bg-gradient-to-r from-red-500 via-rose-500 to-amber-400 text-black shadow-lg shadow-red-500/30 scale-102'
              : 'text-red-400 hover:text-white hover:bg-neutral-900 border border-red-500/30'
          }`}
        >
          <Video className="w-4 h-4 animate-pulse" />
          <span>🎥 Gravação de Tela & Vídeos ({recordings.length})</span>
          <span className="w-2 h-2 rounded-full bg-red-400 animate-ping" />
        </button>
      </div>

      {/* SUB-ABA 1: CADASTROS DE CLIENTES & SENHAS */}
      {activeServerTab === 'clients' && (
        <div className="space-y-6">
          {/* HEADER MASTER: SERVIDOR DE DADOS CADASTRAIS */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-neutral-950 via-slate-900 to-cyan-950/70 border-2 border-cyan-500/50 shadow-2xl space-y-4">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-bold uppercase tracking-wider border border-cyan-500/40 flex items-center gap-1.5 shadow-sm">
                    <Database className="w-4 h-4 text-cyan-400" />
                    SERVIDOR CENTRAL DE DADOS CADASTRAIS (PESSOA FÍSICA)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-black text-xs font-black">
                    PAINEL EXCLUSIVO DO ADMINISTRADOR
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Banco de Dados de Clientes & Liberação de Senhas
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  Aqui você visualiza todos os cadastros pessoais (Nome, CPF, WhatsApp, E-mail, Município e Opções de Compra) preenchidos na tela de bloqueio. <strong>Gere senhas exclusivas e libere o acesso</strong> para os clientes diretamente no WhatsApp!
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full lg:w-auto shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-black font-black text-xs flex items-center gap-1.5 shadow-lg transition-transform hover:scale-105"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo Cadastro Manual</span>
                </button>

                {onBackToApp && (
                  <button
                    type="button"
                    onClick={onBackToApp}
                    className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-bold border border-neutral-700"
                  >
                    Voltar ao App
                  </button>
                )}
              </div>
            </div>

            {/* STATS BARS */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-black/60 border border-white/10 space-y-0.5">
                <span className="text-[10px] text-neutral-400 uppercase font-bold block">TOTAL CADASTRADOS</span>
                <span className="text-2xl font-black text-white">{records.length}</span>
                <span className="text-[10px] text-cyan-300 block">Clientes Registrados</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-amber-500/30 space-y-0.5">
                <span className="text-[10px] text-amber-400 uppercase font-bold block">AGUARDANDO SENHA</span>
                <span className="text-2xl font-black text-yellow-400">{pendingCount}</span>
                <span className="text-[10px] text-neutral-400 block">Pendentes de Liberação</span>
              </div>

          <div className="p-3.5 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-0.5">
            <span className="text-[10px] text-emerald-400 uppercase font-bold block">SENHAS LIBERADAS</span>
            <span className="text-2xl font-black text-emerald-400">{releasedCount}</span>
            <span className="text-[10px] text-neutral-400 block">Acesso Ativo no App</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/60 border border-purple-500/30 space-y-0.5">
            <span className="text-[10px] text-purple-400 uppercase font-bold block">VALOR TOTAL OPÇÕES</span>
            <span className="text-2xl font-black text-purple-300">R$ {totalRevenue.toLocaleString('pt-BR')}</span>
            <span className="text-[10px] text-neutral-400 block">Em Produtos Selecionados</span>
          </div>
        </div>
      </div>

      {/* DISPOSITIVO OFICIAL DO ADMINISTRADOR (VINCULAR CELULAR/COMPUTADOR PARA VER AUDIÊNCIA REAL) */}
      <AdminDeviceRegistrationCard adminName={adminName} />

      {/* BARRA DE BUSCA E FILTROS */}
      <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 font-mono text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por Nome, CPF, WhatsApp, E-mail, Município ou Protocolo..."
            className="w-full pl-9 pr-4 py-2.5 bg-black/80 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-neutral-400">Filtrar:</span>
          <button
            type="button"
            onClick={() => setFilterStatus('ALL')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              filterStatus === 'ALL'
                ? 'bg-cyan-500 text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white'
            }`}
          >
            Todos ({records.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('PENDENTE')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              filterStatus === 'PENDENTE'
                ? 'bg-yellow-500 text-black'
                : 'bg-neutral-900 text-yellow-400 hover:text-white'
            }`}
          >
            Pendentes ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('LIBERADO')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              filterStatus === 'LIBERADO'
                ? 'bg-emerald-500 text-black'
                : 'bg-neutral-900 text-emerald-400 hover:text-white'
            }`}
          >
            Liberados ({releasedCount})
          </button>
        </div>
      </div>

      {/* LISTA / TABELA DE REGISTROS DO BANCO DE DADOS */}
      <div className="space-y-3">
        {filteredRecords.length === 0 ? (
          <div className="p-8 rounded-2xl bg-neutral-950 border border-neutral-800 text-center font-mono space-y-2">
            <Users className="w-8 h-8 text-neutral-500 mx-auto" />
            <p className="text-neutral-300 font-bold">Nenhum cadastro encontrado.</p>
            <p className="text-neutral-500 text-xs">Os cadastros realizados na tela de bloqueio aparecerão automaticamente aqui.</p>
          </div>
        ) : (
          filteredRecords.map((record) => {
            const isReleased = record.status === 'LIBERADO';
            const cleanPhone = record.whatsapp.replace(/\D/g, '');

            return (
              <div
                key={record.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                  isReleased
                    ? 'bg-neutral-950/90 border-emerald-500/40 shadow-lg shadow-emerald-950/20'
                    : 'bg-neutral-950/90 border-yellow-500/50 shadow-lg shadow-yellow-950/20'
                }`}
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  
                  {/* Dados Pessoais & Localização */}
                  <div className="space-y-1.5 flex-1 font-mono">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 text-neutral-300 border border-neutral-700">
                        {record.protocol}
                      </span>
                      <h3 className="text-base font-black text-white">{record.fullName}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isReleased
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40 animate-pulse'
                        }`}
                      >
                        {isReleased ? '● SENHA LIBERADA' : '● AGUARDANDO SENHA'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                      <div>
                        <span className="text-neutral-500 text-[10px] block">CPF:</span>
                        <strong className="text-neutral-200">{record.cpf}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[10px] block">WhatsApp:</span>
                        <strong className="text-cyan-300">{record.whatsapp}</strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[10px] block">E-mail:</span>
                        <strong className="text-neutral-200 truncate block">{record.email}</strong>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-neutral-400 pt-1 flex-wrap">
                      <span>📍 {record.municipality} - {record.state}</span>
                      <span>•</span>
                      <span>🛒 Opção: <strong className="text-yellow-400">{record.productOption}</strong> (R$ {record.productPrice},00)</span>
                      <span>•</span>
                      <span>🕒 {record.createdAt}</span>
                    </div>

                    {/* Senha Ativa se Liberada */}
                    {isReleased && record.assignedPassword && (
                      <div className="mt-2 p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 flex items-center justify-between max-w-md">
                        <div className="flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs text-neutral-300">Senha Ativa:</span>
                          <strong className="text-emerald-300 font-mono text-sm tracking-wider">
                            {record.assignedPassword}
                          </strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(record.assignedPassword!, record.id)}
                          className="px-2 py-1 bg-black/60 hover:bg-black rounded text-[10px] text-neutral-300 hover:text-white"
                        >
                          {copiedId === record.id ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Ações do Administrador: Liberar Senha, Chamar WhatsApp, Excluir */}
                  <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto font-mono text-xs flex-wrap justify-end">
                    
                    {/* Botão de Chamar no WhatsApp */}
                    <a
                      href={`https://wa.me/55${cleanPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold flex items-center gap-1.5 shadow"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp</span>
                    </a>

                    {/* Botão de Liberar / Alterar Senha */}
                    <button
                      type="button"
                      onClick={() => handleOpenReleaseModal(record)}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-black flex items-center gap-1.5 shadow-md shadow-cyan-950/40 transition-transform hover:scale-102"
                    >
                      <KeyRound className="w-4 h-4 text-black" />
                      <span>{isReleased ? 'Alterar Senha' : 'Gerar & Liberar Senha'}</span>
                    </button>

                    {/* Excluir Registro */}
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(record.id, record.fullName)}
                      className="p-2 rounded-xl bg-neutral-900 hover:bg-red-950/80 text-neutral-400 hover:text-red-300 border border-neutral-800 hover:border-red-500/40"
                      title="Excluir cadastro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
        </div>
      )}

      {/* SUB-ABA 2: AUDIÊNCIA REAL, DISPOSITIVOS & REGISTRO NO SERVIDOR */}
      {activeServerTab === 'telemetry' && (
        <div className="space-y-6">
          {/* HEADER DA SUB-ABA TELEMETRIA */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-neutral-950 via-slate-900 to-emerald-950/70 border-2 border-emerald-500/50 shadow-2xl space-y-4 font-mono">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/40 flex items-center gap-1.5 shadow-sm">
                    <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                    REGISTRO DE AUDIÊNCIA REAL NO SERVIDOR (DISCO)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-black text-xs font-black">
                    EXCLUSIVO RAIMUNDO NETTO
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Audiência Real & Registro de Dispositivos Conectados
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
                  Todas as pessoas que acessam o app ficam gravadas no servidor permanente com seu <strong>IP</strong>, <strong>Aparelho / Modelo de Celular ou Computador</strong>, <strong>Cidade de Origem</strong> e o <strong>Horário Exato do Acesso</strong>.
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full lg:w-auto shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={loadVisitorsFromServer}
                  disabled={isLoadingVisitors}
                  className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-bold border border-neutral-700 flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 text-emerald-400 ${isLoadingVisitors ? 'animate-spin' : ''}`} />
                  <span>{isLoadingVisitors ? 'Atualizando...' : 'Atualizar Dados'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadVisitorsReport}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950/40 transition-transform hover:scale-105"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar Relatório (.TXT)</span>
                </button>
              </div>
            </div>

            {/* CARDS DE RESUMO DE TELEMETRIA */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-0.5">
                <span className="text-[10px] text-emerald-400 uppercase font-bold block">TOTAL NO SERVIDOR</span>
                <span className="text-2xl font-black text-white">{visitorsLog.length}</span>
                <span className="text-[10px] text-neutral-400 block">Acessos Gravados em Disco</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-cyan-500/30 space-y-0.5">
                <span className="text-[10px] text-cyan-400 uppercase font-bold block">DISPOSITIVOS MÓVEIS</span>
                <span className="text-2xl font-black text-cyan-300">
                  {visitorsLog.filter((v) => v.deviceType === 'mobile' || v.deviceType === 'tablet' || /galaxy|iphone|xiaomi|motorola|android/i.test(v.deviceModel || '')).length}
                </span>
                <span className="text-[10px] text-neutral-400 block">Celulares & Tablets</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-purple-500/30 space-y-0.5">
                <span className="text-[10px] text-purple-400 uppercase font-bold block">COMPUTADORES</span>
                <span className="text-2xl font-black text-purple-300">
                  {visitorsLog.filter((v) => v.deviceType === 'desktop' || /pc|mac|windows/i.test(v.deviceModel || '')).length}
                </span>
                <span className="text-[10px] text-neutral-400 block">Notebooks & PCs</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-yellow-500/30 space-y-0.5">
                <span className="text-[10px] text-yellow-400 uppercase font-bold block">CIDADES DETECTADAS</span>
                <span className="text-2xl font-black text-yellow-300">
                  {new Set(visitorsLog.map((v) => v.city || 'Macapá')).size}
                </span>
                <span className="text-[10px] text-neutral-400 block">Macapá, Santana, etc.</span>
              </div>
            </div>
          </div>

          {/* BARRA ROLANTE DE AUDIÊNCIA AO VIVO (COMO BARRA ROLANTES) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-2 text-xs font-mono">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                Barra Rolante em Tempo Real (Marquee Ticker):
              </span>
              <span className="text-neutral-500 text-[11px]">Passando em looping horizontal</span>
            </div>
            <RealAudienceRollingTicker />
          </div>

          {/* VINCULAÇÃO DO DISPOSITIVO OFICIAL DO ADMINISTRADOR */}
          <AdminDeviceRegistrationCard adminName={adminName} />

          {/* BARRA DE PESQUISA DE VISITANTES */}
          <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 font-mono text-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={visitorSearchTerm}
                onChange={(e) => setVisitorSearchTerm(e.target.value)}
                placeholder="Buscar por IP, Modelo de Aparelho (Samsung, iPhone...), Cidade ou Horário..."
                className="w-full pl-9 pr-4 py-2.5 bg-black/80 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 outline-none focus:border-emerald-400"
              />
            </div>
            <div className="text-neutral-400 text-xs flex items-center gap-2">
              <span>Exibindo: <strong className="text-emerald-400">{filteredVisitors.length}</strong> de {visitorsLog.length} acessos</span>
            </div>
          </div>

          {/* TABELA / CARDS DE REGISTROS DE VISITANTES */}
          <div className="space-y-3 font-mono">
            {filteredVisitors.length === 0 ? (
              <div className="p-8 rounded-2xl bg-neutral-950 border border-neutral-800 text-center space-y-2">
                <Radio className="w-8 h-8 text-neutral-500 mx-auto" />
                <p className="text-neutral-300 font-bold">Nenhum visitante encontrado com este filtro.</p>
                <p className="text-neutral-500 text-xs">Todos os acessos são gravados automaticamente em real-visitors-log.json no servidor.</p>
              </div>
            ) : (
              filteredVisitors.map((visitor, idx) => {
                const isMobile = visitor.deviceType === 'mobile' || /galaxy|iphone|xiaomi|motorola|android/i.test(visitor.deviceModel || '');

                return (
                  <div
                    key={visitor.id || `${visitor.sessionId}-${idx}`}
                    className="p-4 sm:p-5 rounded-2xl bg-neutral-950/90 border border-neutral-800 hover:border-emerald-500/50 transition-all shadow-lg text-xs"
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      {/* Dados do Acesso */}
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                            REGISTRO #{idx + 1}
                          </span>
                          
                          <span className="px-2.5 py-0.5 rounded text-[11px] font-black bg-neutral-800 text-white font-mono border border-neutral-700">
                            IP: {visitor.ip}
                          </span>

                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                            {isMobile ? <Smartphone className="w-3 h-3" /> : <Laptop className="w-3 h-3" />}
                            {visitor.deviceModel || (isMobile ? 'Celular' : 'Computador')}
                          </span>

                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-950/60 text-yellow-300 border border-yellow-500/30 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {visitor.currentActionTime || visitor.timeFormatted || visitor.lastSeenFormatted || 'Agora'}
                          </span>

                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 flex items-center gap-1.5 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span>AO VIVO NO APP</span>
                          </span>
                        </div>

                        {/* O QUE O VISITANTE ESTÁ MEXENDO NO APLICATIVO AO VIVO */}
                        <div className="p-2.5 rounded-xl bg-black/80 border border-emerald-500/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-inner my-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-500 text-black">
                              O QUE ELE ESTÁ MEXENDO AGORA:
                            </span>
                            <span className="text-white font-black text-sm tracking-wide">
                              {visitor.currentAction || 'Navegando no aplicativo'}
                            </span>
                          </div>
                          <span className="text-[10px] text-cyan-300 font-bold shrink-0">
                            Última Ação: {visitor.currentActionTime || visitor.timeFormatted || 'Ao vivo'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs pt-1">
                          <div>
                            <span className="text-neutral-500 text-[10px] block">APARELHO / DISPOSITIVO:</span>
                            <strong className="text-neutral-200">{visitor.deviceModel} ({visitor.deviceType})</strong>
                          </div>
                          <div>
                            <span className="text-neutral-500 text-[10px] block">CIDADE & ESTADO:</span>
                            <strong className="text-emerald-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {visitor.city || 'Macapá'} - {visitor.state || 'AP'}, {visitor.country || 'Brasil'}
                            </strong>
                          </div>
                          <div>
                            <span className="text-neutral-500 text-[10px] block">QUE HORA FOI:</span>
                            <strong className="text-cyan-300">{visitor.timeFormatted || visitor.lastSeenFormatted || 'Ao vivo'}</strong>
                            <span className="text-[10px] text-neutral-500 block">{visitor.dateFormatted || visitor.timestamp || ''}</span>
                          </div>
                          <div>
                            <span className="text-neutral-500 text-[10px] block">PÁGINA CONSULTADA:</span>
                            <strong className="text-neutral-300 truncate block">{visitor.currentTab || 'Início / Painel'}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Status no Servidor */}
                      <div className="flex items-center gap-2 shrink-0 font-mono text-[11px]">
                        <span className="px-3 py-1.5 rounded-xl bg-black border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          Gravado no Servidor
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SUB-ABA 3: SERVIDOR DE GRAVAÇÃO AUTOMÁTICA DE VÍDEO & TELA (CCTV / SESSÕES DO VISITANTE) */}
      {activeServerTab === 'recordings' && (
        <div className="space-y-6">
          {/* HEADER DA SUB-ABA GRAVAÇÃO DE TELA */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-neutral-950 via-slate-900 to-red-950/70 border-2 border-red-500/50 shadow-2xl space-y-4 font-mono">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold uppercase tracking-wider border border-red-500/40 flex items-center gap-1.5 shadow-sm">
                    <Video className="w-4 h-4 text-red-400 animate-pulse" />
                    SERVIDOR DE VÍDEO & GRAVAÇÃO AUTOMÁTICA DE TELA
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-black text-xs font-black">
                    CCTV & REPLAY DE TELA
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  Gravações de Vídeo de Tela & Ações dos Visitantes
                </h1>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-sans">
                  Tudo o que uma pessoa faz ao entrar no app é <strong>gravado automaticamente por gravação de tela</strong>: onde ela clicou, o que apertou, o que mexeu e como navegou. Você pode <strong>assistir o vídeo replay completo</strong> da sessão com o toque do dedo na tela e baixar cópias de segurança.
                </p>
              </div>

              <div className="flex items-center gap-2.5 w-full lg:w-auto shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={loadRecordingsFromServer}
                  disabled={isLoadingRecordings}
                  className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-mono text-xs font-bold border border-neutral-700 flex items-center gap-2"
                >
                  <RotateCcw className={`w-4 h-4 text-red-400 ${isLoadingRecordings ? 'animate-spin' : ''}`} />
                  <span>{isLoadingRecordings ? 'Atualizando...' : 'Atualizar Vídeos'}</span>
                </button>
              </div>
            </div>

            {/* CARDS DE RESUMO DE GRAVAÇÕES */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-mono">
              <div className="p-3.5 rounded-2xl bg-black/60 border border-red-500/30 space-y-0.5">
                <span className="text-[10px] text-red-400 uppercase font-bold block">VÍDEOS GRAVADOS</span>
                <span className="text-2xl font-black text-white">{recordings.length}</span>
                <span className="text-[10px] text-neutral-400 block">Sessões Gravadas em Disco</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-yellow-500/30 space-y-0.5">
                <span className="text-[10px] text-yellow-400 uppercase font-bold block">CLIQUES & APERTOS</span>
                <span className="text-2xl font-black text-yellow-300">
                  {recordings.reduce((acc, r) => acc + (r.totalClicks || 0), 0)}
                </span>
                <span className="text-[10px] text-neutral-400 block">Toques na Tela Registrados</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-cyan-500/30 space-y-0.5">
                <span className="text-[10px] text-cyan-400 uppercase font-bold block">TOTAL DE AÇÕES</span>
                <span className="text-2xl font-black text-cyan-300">
                  {recordings.reduce((acc, r) => acc + (r.totalActions || 0), 0)}
                </span>
                <span className="text-[10px] text-neutral-400 block">Eventos na Linha do Tempo</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-black/60 border border-emerald-500/30 space-y-0.5">
                <span className="text-[10px] text-emerald-400 uppercase font-bold block">APARELHOS GRAVADOS</span>
                <span className="text-2xl font-black text-emerald-300">
                  {new Set(recordings.map((r) => r.deviceModel)).size}
                </span>
                <span className="text-[10px] text-neutral-400 block">Celulares e Computadores</span>
              </div>
            </div>
          </div>

          {/* BARRA DE PESQUISA DE GRAVAÇÕES */}
          <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 font-mono text-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={recordingSearchTerm}
                onChange={(e) => setRecordingSearchTerm(e.target.value)}
                placeholder="Buscar gravação por IP, Modelo de Celular, Cidade ou Botão Apertado..."
                className="w-full pl-9 pr-4 py-2.5 bg-black/80 border border-neutral-700 rounded-xl text-white placeholder-neutral-500 outline-none focus:border-red-400"
              />
            </div>
            <div className="text-neutral-400 text-xs flex items-center gap-2">
              <span>Exibindo: <strong className="text-red-400">{filteredRecordings.length}</strong> de {recordings.length} gravações</span>
            </div>
          </div>

          {/* LISTA / GRID DE GRAVAÇÕES DE TELA */}
          <div className="space-y-3 font-mono">
            {filteredRecordings.length === 0 ? (
              <div className="p-8 rounded-2xl bg-neutral-950 border border-neutral-800 text-center space-y-2">
                <Video className="w-8 h-8 text-neutral-500 mx-auto" />
                <p className="text-neutral-300 font-bold">Nenhuma gravação de tela encontrada.</p>
                <p className="text-neutral-500 text-xs">Assim que qualquer visitante entrar no app, a sessão é gravada automaticamente aqui.</p>
              </div>
            ) : (
              filteredRecordings.map((rec, idx) => {
                const isMobile = rec.deviceType.toLowerCase().includes('celular') ||
                  rec.deviceType.toLowerCase().includes('android') ||
                  rec.deviceType.toLowerCase().includes('iphone');
                const lastEvent = rec.events && rec.events.length > 0 ? rec.events[rec.events.length - 1] : null;

                return (
                  <div
                    key={rec.id}
                    className="p-4 sm:p-5 rounded-2xl bg-neutral-950/90 border border-neutral-800 hover:border-red-500/50 transition-all shadow-xl text-xs space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      {/* Dados da Gravação */}
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-red-950 text-red-400 border border-red-500/40 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                            <span>VÍDEO #{idx + 1}</span>
                          </span>

                          <span className="px-2.5 py-0.5 rounded text-[11px] font-black bg-neutral-800 text-white font-mono border border-neutral-700">
                            IP: {rec.ip}
                          </span>

                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                            {isMobile ? <Smartphone className="w-3 h-3" /> : <Laptop className="w-3 h-3" />}
                            {rec.deviceModel}
                          </span>

                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-950/60 text-yellow-300 border border-yellow-500/30 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Duração: {rec.durationSeconds}s ({Math.floor(rec.durationSeconds / 60)}m {rec.durationSeconds % 60}s)
                          </span>

                          <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                            {rec.totalClicks} apertos na tela
                          </span>
                        </div>

                        {/* O Que a Pessoa Fez na Gravação */}
                        {lastEvent && (
                          <div className="p-2 rounded-xl bg-black/70 border border-neutral-800 flex items-center gap-2 text-[11px]">
                            <span className="text-neutral-400 font-bold">Último Aperto Gravado:</span>
                            <strong className="text-yellow-300">{lastEvent.targetLabel}</strong>
                            <span className="text-neutral-500">•</span>
                            <span className="text-neutral-400">em {lastEvent.timeFormatted}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs pt-1">
                          <div>
                            <span className="text-neutral-500 text-[10px] block">APARELHO / DISPOSITIVO:</span>
                            <strong className="text-neutral-200">{rec.deviceModel} ({rec.deviceType})</strong>
                          </div>
                          <div>
                            <span className="text-neutral-500 text-[10px] block">CIDADE & ESTADO:</span>
                            <strong className="text-emerald-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {rec.city} - {rec.state}, {rec.country}
                            </strong>
                          </div>
                          <div>
                            <span className="text-neutral-500 text-[10px] block">INÍCIO DA GRAVAÇÃO:</span>
                            <strong className="text-cyan-300">{rec.startedAtFormatted}</strong>
                          </div>
                          <div>
                            <span className="text-neutral-500 text-[10px] block">TOTAL DE AÇÕES:</span>
                            <strong className="text-white">{rec.totalActions} ações registradas</strong>
                          </div>
                        </div>
                      </div>

                      {/* Botões de Ação da Gravação: Assistir, Baixar Cópia, Relatório */}
                      <div className="flex items-center gap-2 shrink-0 font-mono text-xs flex-wrap justify-end w-full lg:w-auto">
                        
                        {/* Botão Principal: Assistir Vídeo Replay */}
                        <button
                          type="button"
                          onClick={() => setSelectedRecordingForPlay(rec)}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 via-rose-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black flex items-center gap-2 shadow-lg shadow-red-950/50 transition-transform hover:scale-105"
                        >
                          <Play className="w-4 h-4 fill-current text-white" />
                          <span>Assistir Gravação da Tela (Vídeo Replay)</span>
                        </button>

                        {/* Baixar Cópia da Gravação */}
                        <button
                          type="button"
                          onClick={() => SessionVideoRecorderService.downloadRecordingRecordFile(rec)}
                          className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold border border-neutral-700 flex items-center gap-1.5"
                          title="Baixar arquivo de cópia da gravação (.RECORD)"
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Cópia (.RECORD)</span>
                        </button>

                        {/* Baixar Relatório das Ações */}
                        <button
                          type="button"
                          onClick={() => SessionVideoRecorderService.downloadRecordingTxtReport(rec)}
                          className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-cyan-300 font-bold border border-neutral-700 flex items-center gap-1.5"
                          title="Baixar relatório de ações em texto (.TXT)"
                        >
                          <FileText className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Relatório (.TXT)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MODAL: GERAR & LIBERAR SENHA PARA O CLIENTE */}
      {selectedRecordForRelease && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-neutral-950 border-2 border-cyan-500/70 p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-black text-white">
                  Liberar Senha para: {selectedRecordForRelease.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecordForRelease(null)}
                className="text-neutral-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-1 text-neutral-300">
              <p><strong>CPF:</strong> {selectedRecordForRelease.cpf}</p>
              <p><strong>WhatsApp:</strong> {selectedRecordForRelease.whatsapp}</p>
              <p><strong>Opção de Compra:</strong> <span className="text-cyan-300">{selectedRecordForRelease.productOption}</span></p>
            </div>

            {/* Campo da Senha a Gerar */}
            <div>
              <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                Senha a ser Liberada para o Cliente:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputCustomPassword}
                  onChange={(e) => setInputCustomPassword(e.target.value.toUpperCase())}
                  className="flex-1 px-4 py-2.5 bg-black border border-cyan-500/50 rounded-xl text-white font-mono font-black text-sm uppercase tracking-wider outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={() =>
                    setInputCustomPassword(
                      CustomerRegistrationService.generatePasswordForCustomer(
                        selectedRecordForRelease.fullName
                      )
                    )
                  }
                  className="px-3 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-xl border border-neutral-700 font-bold shrink-0"
                >
                  Gerar Outra
                </button>
              </div>
              <p className="text-[10px] text-neutral-400 mt-1">
                O cliente poderá digitar exatamente esta senha na tela de bloqueio do aplicativo para entrar!
              </p>
            </div>

            {/* Botões de Ação */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedRecordForRelease(null)}
                className="px-4 py-2.5 rounded-xl bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReleasePassword}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-black flex items-center gap-2 shadow-lg"
              >
                <Send className="w-4 h-4 text-black" />
                <span>Salvar & Enviar no WhatsApp do Cliente</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVO CADASTRO MANUAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-neutral-950 border-2 border-cyan-500/70 p-6 space-y-4 shadow-2xl font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-cyan-400" />
                Cadastrar Cliente Manualmente no Servidor
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-neutral-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveManualRecord} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">Nome Completo:</label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="Nome do cliente..."
                    className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">CPF:</label>
                  <input
                    type="text"
                    required
                    value={newCpf}
                    onChange={(e) => setNewCpf(CustomerRegistrationService.formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">WhatsApp:</label>
                  <input
                    type="text"
                    required
                    value={newWhatsapp}
                    onChange={(e) => setNewWhatsapp(CustomerRegistrationService.formatPhone(e.target.value))}
                    placeholder="(96) 98115-0000"
                    className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">E-mail:</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="cliente@email.com"
                    className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="text-[10px] text-neutral-400 block mb-0.5">Município:</label>
                  <input
                    type="text"
                    required
                    value={newMunicipality}
                    onChange={(e) => setNewMunicipality(e.target.value)}
                    placeholder="Macapá, São Paulo..."
                    className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 block mb-0.5">UF:</label>
                  <input
                    type="text"
                    required
                    value={newState}
                    onChange={(e) => setNewState(e.target.value.toUpperCase())}
                    maxLength={2}
                    className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white font-bold text-center outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 block mb-0.5">Opção de Compra:</label>
                <select
                  value={newProductOption}
                  onChange={(e) => setNewProductOption(e.target.value)}
                  className="w-full px-3 py-2 bg-black border border-neutral-700 rounded-xl text-white outline-none"
                >
                  {PURCHASE_OPTIONS_CATALOG.map((item) => (
                    <option key={item.id} value={item.name}>
                      {item.name} — R$ {item.price},00
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-neutral-900 text-neutral-300 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-500 text-black font-black rounded-xl"
                >
                  Salvar Cadastro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DO REPRODUTOR DE GRAVAÇÃO DE TELA (VÍDEO REPLAY & CCTV) */}
      {selectedRecordingForPlay && (
        <SessionRecordingVideoPlayerModal
          recording={selectedRecordingForPlay}
          onClose={() => setSelectedRecordingForPlay(null)}
        />
      )}
    </div>
  );
};
