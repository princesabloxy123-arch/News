import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  Phone,
  PhoneCall,
  UserPlus,
  Users,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  Upload,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  HelpCircle,
  Play,
  Pause,
  Filter,
  FileSpreadsheet,
  Film,
  Bot,
  Zap,
} from 'lucide-react';
import { WhatsAppContact, OwnerConfig } from '../types';

interface WhatsAppCrmManagerProps {
  ownerConfig: OwnerConfig;
}

export function WhatsAppCrmManager({ ownerConfig }: WhatsAppCrmManagerProps) {
  const [contacts, setContacts] = useState<WhatsAppContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('todos');
  const [filterStatus, setFilterStatus] = useState<string>('todos');

  // New Contact Modal / Form
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCategory, setNewCategory] = useState<WhatsAppContact['category']>('cliente_vip');
  const [newNotes, setNewNotes] = useState('');

  // Bulk Import Modal / Form
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importCategory, setImportCategory] = useState<WhatsAppContact['category']>('lead_filmes');
  const [importResult, setImportResult] = useState<string | null>(null);

  // Campaign & Template selection
  const [selectedTemplate, setSelectedTemplate] = useState<'filmes' | 'robos' | 'pix50' | 'custom'>('filmes');
  const [customMessage, setCustomMessage] = useState(
    'Olá {nome}! Tudo bem? Passando para te avisar que liberamos novidades imperdíveis no Portal News AP: mais de 1.000 filmes completos dublados e robôs inteligentes. Dá uma olhada: {link_app}'
  );
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  // Automated Queue Dispatcher State
  const [isQueueRunning, setIsQueueRunning] = useState(false);
  const [currentQueueIndex, setCurrentQueueIndex] = useState<number>(-1);
  const [queueDelaySeconds, setQueueDelaySeconds] = useState(6);

  // Fetch contacts from server database on mount
  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/contacts');
      const data = await res.json();
      if (data.success && Array.isArray(data.contacts)) {
        setContacts(data.contacts);
      }
    } catch (err) {
      console.warn('Erro ao carregar contatos do servidor:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveContactsToServer = async (updated: WhatsAppContact[]) => {
    setContacts(updated);
    try {
      await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contacts: updated }),
      });
    } catch (err) {
      console.error('Erro ao salvar contatos no servidor:', err);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone.trim()) return;

    let cleanPhone = newPhone.replace(/\D/g, '');
    if (!cleanPhone.startsWith('55') && (cleanPhone.length === 10 || cleanPhone.length === 11)) {
      cleanPhone = '55' + cleanPhone;
    }

    const newContact: WhatsAppContact = {
      id: 'ct_' + Date.now(),
      name: newName.trim() || 'Contato WhatsApp',
      phone: cleanPhone,
      category: newCategory,
      status: 'pendente',
      notes: newNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    const updated = [newContact, ...contacts];
    await saveContactsToServer(updated);

    setNewName('');
    setNewPhone('');
    setNewNotes('');
    setShowAddModal(false);
  };

  const handleDeleteContact = async (id: string) => {
    if (confirm('Tem certeza que deseja remover este contato do banco de dados?')) {
      const updated = contacts.filter((c) => c.id !== id);
      await saveContactsToServer(updated);
    }
  };

  const handleUpdateContactStatus = async (id: string, status: WhatsAppContact['status']) => {
    const updated = contacts.map((c) =>
      c.id === id ? { ...c, status, lastMessageSent: new Date().toLocaleDateString('pt-BR') } : c
    );
    await saveContactsToServer(updated);
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importText.trim()) return;

    try {
      const res = await fetch('/api/contacts/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: importText,
          category: importCategory,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setImportResult(`Sucesso! ${data.addedCount} novos contatos foram adicionados ao banco de dados.`);
        setImportText('');
        fetchContacts();
        setTimeout(() => {
          setImportResult(null);
          setShowImportModal(false);
        }, 2500);
      }
    } catch (err: any) {
      setImportResult('Erro ao importar contatos: ' + err.message);
    }
  };

  // Pre-crafted high-converting message templates
  const getCompiledMessage = (contact: WhatsAppContact) => {
    const appUrl = ownerConfig.portalUrl || 'https://www.portalnews-ap.com.br';
    const ownerZap = ownerConfig.ownerWhatsapp || '(96) 98115-3517';

    let raw = '';
    if (selectedTemplate === 'filmes') {
      raw = `🎬 Olá {nome}! Tudo bem?\n\nPassando para te avisar que liberamos hoje o *Super Catálogo com mais de 1.000 Filmes Completos Dublados e Séries* no Portal News AP!\n\n🍿 Filmes em lançamento com áudio em português e legendas sem anúncios chatos.\n\nAcesse agora pelo seu celular ou computador:\n👉 {link_app}\n\nSe quiser ativar seu pacote de filmes exclusivo, me avisa por aqui que libero sua senha VIP!`;
    } else if (selectedTemplate === 'robos') {
      raw = `🤖 Fala {nome}, tudo bem?\n\nAcabamos de lançar no Portal News AP os novos *Robôs com Inteligência Artificial*:\n\n1️⃣ *Robô YouTube IA*: Divulgação com torpedos virais para atrair 5.000 inscritos em 3 dias!\n2️⃣ *Robô Disparador de Produtos*: Alcance de 20.000 pessoas em 1 hora.\n3️⃣ *Robô da Lotofácil Caixa*: Análise estatística com inteligência matemática.\n\nConfira os robôs ao vivo na tela principal:\n👉 {link_app}\n\nQuer testar ou garantir sua senha de acesso? Só me responder aqui!`;
    } else if (selectedTemplate === 'pix50') {
      raw = `⚡ Oi {nome}! Condição VIP exclusiva liberada hoje:\n\nLiberei um *Acesso Especial por apenas R$ 50,00 no PIX* com direito a Filmes Completos e Ferramentas de Alavancagem!\n\n🔑 Chave PIX CPF: ${ownerConfig.pixKey}\n\nAcesse o app e veja o que está disponível:\n👉 {link_app}\n\nMe envia o comprovante por aqui que te mando a senha na hora!`;
    } else {
      raw = customMessage;
    }

    return raw
      .replace(/{nome}/g, contact.name || 'Amigo(a)')
      .replace(/{telefone}/g, contact.phone)
      .replace(/{link_app}/g, appUrl);
  };

  // Open Direct WhatsApp Click-to-Chat
  const handleSendSingleWhatsApp = (contact: WhatsAppContact) => {
    const text = getCompiledMessage(contact);
    const cleanPhone = contact.phone.replace(/\D/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    handleUpdateContactStatus(contact.id, 'enviado');
  };

  // Direct Voice Call link via WhatsApp or Telephone
  const handleCallWhatsApp = (contact: WhatsAppContact) => {
    const cleanPhone = contact.phone.replace(/\D/g, '');
    // Open chat with quick prompt or tel protocol
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent('Olá! Estou te ligando para falar sobre as novidades do Portal News AP.')}`;
    window.open(url, '_blank');
    handleUpdateContactStatus(contact.id, 'ligado');
  };

  // Safe Automated Queue Dispatcher
  const handleStartQueue = () => {
    const pendingContacts = filteredContacts.filter((c) => c.status === 'pendente');
    if (pendingContacts.length === 0) {
      alert('Não há contatos com status "Pendente" nesta lista filtrada.');
      return;
    }
    setIsQueueRunning(true);
    setCurrentQueueIndex(0);
    // Send first
    handleSendSingleWhatsApp(pendingContacts[0]);
  };

  const handleNextInQueue = () => {
    const pendingContacts = filteredContacts.filter((c) => c.status === 'pendente');
    if (currentQueueIndex + 1 < pendingContacts.length) {
      const nextIdx = currentQueueIndex + 1;
      setCurrentQueueIndex(nextIdx);
      handleSendSingleWhatsApp(pendingContacts[nextIdx]);
    } else {
      setIsQueueRunning(false);
      setCurrentQueueIndex(-1);
      alert('Envio da fila concluído para todos os contatos pendentes!');
    }
  };

  // Filter contacts
  const filteredContacts = contacts.filter((c) => {
    const matchSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      (c.notes && c.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchCategory = filterCategory === 'todos' || c.category === filterCategory;
    const matchStatus = filterStatus === 'todos' || c.status === filterStatus;

    return matchSearch && matchCategory && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Strategy Explanation */}
      <div className="p-6 bg-gradient-to-br from-emerald-950/80 via-neutral-900 to-neutral-950 border-2 border-emerald-500/50 rounded-3xl shadow-2xl relative overflow-hidden space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  Banco de Contatos do WhatsApp & Disparador
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40">
                  {contacts.length} Salvos
                </span>
              </div>
              <p className="text-xs text-neutral-300">
                Armazene os números dos seus clientes e leads no servidor para enviar mensagens de filmes, novidades e robôs de acordo com sua ordem.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-transform hover:scale-105"
            >
              <UserPlus className="w-4 h-4" />
              <span>Adicionar Contato</span>
            </button>

            <button
              onClick={() => setShowImportModal(true)}
              className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-neutral-700 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Importar Lista em Lote</span>
            </button>
          </div>
        </div>

        {/* OPINIÃO E RECOMENDAÇÃO TÉCNICA DO ENGENHEIRO PARA EVITAR BLOQUEIOS */}
        <div className="p-4 bg-neutral-950/80 border border-emerald-500/30 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <span>Opinião Estratégica do Engenheiro para Fluxo de WhatsApp e Ligações:</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-neutral-300">
            <div className="p-3 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-1">
              <strong className="text-white block font-semibold">1. Disparo 100% Seguro (Sem Banimento)</strong>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Utilizamos o protocolo oficial <code>wa.me</code> direto no seu WhatsApp oficial. Como a mensagem é enviada através da sua própria conta com intervalo humano, seu número <strong>nunca toma bloqueio ou suspensão</strong> da Meta.
              </p>
            </div>
            <div className="p-3 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-1">
              <strong className="text-white block font-semibold">2. Ligações Rápidas de Fechamento</strong>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Para clientes interessados em filmes ou robôs, aperte o botão <strong>"Ligar via WhatsApp"</strong>. Uma chamada de 2 minutos explicando que o app tem 1.000 filmes e robô por R$ 50 converte 4x mais que mensagens frias.
              </p>
            </div>
            <div className="p-3 bg-neutral-900/80 border border-neutral-800 rounded-xl space-y-1">
              <strong className="text-white block font-semibold">3. Fila Ordenada com 1-Clique</strong>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Você pode filtrar por categoria (ex: Leads de Filmes ou Leads de Robôs), clicar em <strong>"Iniciar Fila de Envio"</strong> e ir despachando os contatos um a um com as mensagens já personalizadas com o nome da pessoa!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Message Templates & Campaign Selector */}
      <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
            <Send className="w-4 h-4 text-emerald-400" />
            Escolha o Modelo de Mensagem para o Disparo
          </h4>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSelectedTemplate('filmes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                selectedTemplate === 'filmes'
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              1.000 Filmes Completos VIP
            </button>

            <button
              onClick={() => setSelectedTemplate('robos')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                selectedTemplate === 'robos'
                  ? 'bg-amber-500 text-neutral-950 font-black shadow-md'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              Robôs IA (YouTube + Produtos)
            </button>

            <button
              onClick={() => setSelectedTemplate('pix50')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                selectedTemplate === 'pix50'
                  ? 'bg-emerald-500 text-neutral-950 font-black shadow-md'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Oferta Especial PIX R$ 50
            </button>

            <button
              onClick={() => setSelectedTemplate('custom')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedTemplate === 'custom'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'bg-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              Personalizada
            </button>
          </div>
        </div>

        {/* Message Preview Box */}
        <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-2">
          {selectedTemplate === 'custom' ? (
            <div>
              <label className="text-[11px] text-neutral-400 block mb-1">
                Escreva sua mensagem personalizada (Use <code>{'{nome}'}</code> e <code>{'{link_app}'}</code> como variáveis):
              </label>
              <textarea
                rows={4}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          ) : (
            <div className="text-xs text-neutral-200 whitespace-pre-line font-mono bg-neutral-900/70 p-3 rounded-xl border border-neutral-800/80">
              {getCompiledMessage({
                id: 'demo',
                name: '[Nome do Contato]',
                phone: '5596981153517',
                category: 'geral',
                status: 'pendente',
                createdAt: '',
              })}
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-1">
            <span>Variáveis substituídas automaticamente para cada contato.</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(
                  getCompiledMessage({
                    id: 'demo',
                    name: 'Amigo',
                    phone: '',
                    category: 'geral',
                    status: 'pendente',
                    createdAt: '',
                  })
                );
                setCopiedTemplate(true);
                setTimeout(() => setCopiedTemplate(false), 2000);
              }}
              className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
            >
              {copiedTemplate ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedTemplate ? 'Copiado!' : 'Copiar Texto da Mensagem'}
            </button>
          </div>
        </div>
      </div>

      {/* Contacts List & Dispatch Controls */}
      <div className="p-5 bg-neutral-900 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-black text-white uppercase tracking-wider">
              Lista Ordenada de Contatos ({filteredContacts.length})
            </h4>
          </div>

          {/* Queue action buttons */}
          <div className="flex items-center gap-2">
            {!isQueueRunning ? (
              <button
                onClick={handleStartQueue}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-green-500 hover:from-emerald-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all hover:scale-105"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Iniciar Fila de Envio (Pessoas Pendentes)</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1 animate-pulse">
                  <Clock className="w-3.5 h-3.5" /> Enviando contato {currentQueueIndex + 1}...
                </span>
                <button
                  onClick={handleNextInQueue}
                  className="px-3 py-1.5 bg-amber-500 text-neutral-950 rounded-xl text-xs font-black"
                >
                  Próximo da Lista →
                </button>
                <button
                  onClick={() => setIsQueueRunning(false)}
                  className="px-2.5 py-1.5 bg-neutral-800 text-neutral-300 rounded-xl text-xs font-bold"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, telefone ou nota..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-500 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 outline-none focus:border-emerald-500"
            >
              <option value="todos">Todas as Categorias</option>
              <option value="cliente_vip">Clientes VIP</option>
              <option value="lead_filmes">Interessados em Filmes</option>
              <option value="lead_robos">Interessados em Robôs</option>
              <option value="amigo_familia">Amigos e Família</option>
              <option value="geral">Geral</option>
            </select>
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-300 outline-none focus:border-emerald-500"
            >
              <option value="todos">Todos os Status</option>
              <option value="pendente">Aguardando Envio (Pendente)</option>
              <option value="enviado">Mensagem Enviada</option>
              <option value="ligado">Ligação Realizada</option>
              <option value="interessado">Interessado / Comprou</option>
              <option value="recusado">Recusado</option>
            </select>
          </div>
        </div>

        {/* Contacts Table / Cards */}
        {isLoading ? (
          <div className="py-12 text-center text-xs text-neutral-500 animate-pulse">
            Carregando contatos salvos no banco de dados...
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="py-12 text-center text-xs text-neutral-400 space-y-2 bg-neutral-950/60 rounded-2xl border border-neutral-800">
            <p>Nenhum contato encontrado com os filtros selecionados.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="text-emerald-400 font-bold hover:underline"
            >
              + Adicionar primeiro contato agora
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredContacts.map((contact, index) => (
              <div
                key={contact.id}
                className="p-3.5 bg-neutral-950/90 border border-neutral-800 hover:border-emerald-500/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-colors"
              >
                {/* Contact Info */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center font-bold text-xs text-emerald-400 shrink-0">
                    {index + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs sm:text-sm">{contact.name}</span>
                      <span className="text-[10px] px-2 py-0.2 bg-neutral-800 text-neutral-300 rounded-full border border-neutral-700">
                        {contact.category.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-emerald-400 flex items-center gap-2 mt-0.5">
                      <span>{contact.phone}</span>
                      {contact.notes && (
                        <span className="text-neutral-500 text-[11px] font-sans truncate max-w-xs">
                          • {contact.notes}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                  {/* Status Picker */}
                  <select
                    value={contact.status}
                    onChange={(e) => handleUpdateContactStatus(contact.id, e.target.value as any)}
                    className={`text-[10px] font-bold px-2 py-1 rounded-lg border outline-none cursor-pointer ${
                      contact.status === 'enviado'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                        : contact.status === 'ligado'
                        ? 'bg-purple-500/10 text-purple-400 border-purple-500/30'
                        : contact.status === 'interessado'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                    }`}
                  >
                    <option value="pendente">⏳ Pendente</option>
                    <option value="enviado">✉️ Enviado</option>
                    <option value="ligado">📞 Ligado</option>
                    <option value="interessado">⭐ Interessado</option>
                    <option value="recusado">❌ Recusado</option>
                  </select>

                  {/* Send Direct WhatsApp */}
                  <button
                    onClick={() => handleSendSingleWhatsApp(contact)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-md shadow-emerald-600/20 transition-all hover:scale-105"
                    title="Enviar mensagem agora pelo WhatsApp oficial"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar Zap</span>
                  </button>

                  {/* Call WhatsApp */}
                  <button
                    onClick={() => handleCallWhatsApp(contact)}
                    className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-emerald-400 rounded-xl transition-colors border border-neutral-700"
                    title="Ligar ou abrir chat de voz via WhatsApp"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => handleDeleteContact(contact.id)}
                    className="p-1.5 bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 rounded-xl transition-colors border border-neutral-700"
                    title="Excluir contato"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL: ADICIONAR NOVO CONTATO */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-400" />
                Adicionar Contato de WhatsApp
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-3">
              <div>
                <label className="text-xs text-neutral-300 block mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Eduardo"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-300 block mb-1">Número do WhatsApp (com DDD)</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: (96) 98115-3517 ou 5596981153517"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-300 block mb-1">Categoria do Contato</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                >
                  <option value="cliente_vip">Cliente VIP</option>
                  <option value="lead_filmes">Interessado em Filmes</option>
                  <option value="lead_robos">Interessado em Robôs</option>
                  <option value="amigo_familia">Amigo / Família</option>
                  <option value="geral">Geral</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-300 block mb-1">Anotações / Observações</label>
                <input
                  type="text"
                  placeholder="Ex: Quer assistir filmes dublados"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg"
                >
                  Salvar no Banco
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: IMPORTAR EM LOTE (COLE UMA LISTA) */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                Importar Lista de Contatos em Lote
              </h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-neutral-300 leading-relaxed">
              Cole sua lista de contatos do WhatsApp abaixo (um por linha). O sistema reconhece formatos como:
              <br />
              <code className="text-emerald-400 font-mono text-[11px]">Nome - (96) 98115-3517</code> ou{' '}
              <code className="text-emerald-400 font-mono text-[11px]">96981153517</code>
            </p>

            <form onSubmit={handleBulkImport} className="space-y-3">
              <div>
                <label className="text-xs text-neutral-300 block mb-1">Categoria Padrão para estes contatos:</label>
                <select
                  value={importCategory}
                  onChange={(e) => setImportCategory(e.target.value as any)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
                >
                  <option value="lead_filmes">Interessados em Filmes</option>
                  <option value="lead_robos">Interessados em Robôs</option>
                  <option value="cliente_vip">Clientes VIP</option>
                  <option value="geral">Geral</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-neutral-300 block mb-1">Cole a lista aqui:</label>
                <textarea
                  required
                  rows={6}
                  placeholder={`Carlos Mendes - 96981153517\nJuliana Silva - 96991423871\nMarcos - 96984210955`}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-xl p-3 text-xs text-white outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              {importResult && (
                <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-bold">
                  {importResult}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg"
                >
                  Importar para o Banco de Dados
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
