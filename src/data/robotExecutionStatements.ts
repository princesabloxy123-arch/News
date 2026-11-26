import { RobotExecutionData, RobotKind } from '../components/RobotExecutionStatementCard';

// Generates unique protocol
export const generateProtocolId = (prefix: string) => {
  const year = new Date().getFullYear();
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${year}-${randomPart}`;
};

// Returns formatted timestamp
export const getFormattedTimestamp = () => {
  const now = new Date();
  return now.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }) + ' (Horário de Brasília)';
};

// Generates SHA-256 style hash for authenticity
export const generateMockSha256 = () => {
  const chars = '0123456789abcdef';
  let hash = '';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
};

// 1. TRADING ROBOT STATEMENT DATA
export const buildTradingStatementData = (
  assetName = 'EUR/USD (Euro / Dólar Americano)',
  timeframe = 'M1 (1 Minuto)',
  verdict = 'CALL (SUBIR / COMPRA FORTE)',
  probability = 94.6,
  isCall = true
): RobotExecutionData => {
  const timestamp = getFormattedTimestamp();
  const protocol = generateProtocolId('TRD-FOREX');
  const hash = generateMockSha256();

  return {
    robotKind: 'trading',
    robotName: 'Robô Trader IA Pro (5 Candlesticks)',
    badge: 'OPÇÕES BINÁRIAS M1 & FOREX',
    protocolId: protocol,
    executedAt: timestamp,
    durationSeconds: 1.2,
    clientPackageName: 'Pacote Trader IA VIP',
    clientPackagePrice: 'R$ 150,00',
    ownerName: 'Carlos Mendes da Silva',
    ownerWhatsapp: '(96) 98115-3517',
    ownerPixKey: '330.048.558.44',
    summaryTitle: `${assetName} [${timeframe}]`,
    summaryVerdict: `${verdict} • Assertividade Calculada de ${probability}%`,
    confidenceScore: probability,
    tasks: [
      {
        step: 1,
        title: 'Conexão com feed de cotações de alta frequência',
        detail: 'Escaneamento de ticks em tempo real via Exnova Pro, Deriv e Exness.',
        timeOffset: '0.2s',
        status: 'concluido',
      },
      {
        step: 2,
        title: 'Leitura dos 5 últimos Candles fechados',
        detail: 'Inspeção de sombras superiores, corpos e volume acumulado nas 5 velas anteriores.',
        timeOffset: '0.4s',
        status: 'concluido',
      },
      {
        step: 3,
        title: 'Cálculo algorítmico de RSI (14) e Estocástico',
        detail: 'Detecção de exaustão de venda e reversão de momentum para entrada precisa.',
        timeOffset: '0.7s',
        status: 'concluido',
      },
      {
        step: 4,
        title: 'Filtro de ruído institucional e spread',
        detail: 'Confirmação de liquidez institucional e validação de risco menor que 2.5%.',
        timeOffset: '0.9s',
        status: 'concluido',
      },
      {
        step: 5,
        title: `Emissão do sinal definitivo: ${isCall ? 'CALL (SUBIR)' : 'PUT (DESCER)'}`,
        detail: 'Ordem despachada e registrada no extrato com comprovante de taxa.',
        timeOffset: '1.2s',
        status: 'concluido',
      },
    ],
    metrics: [
      { label: 'Direção do Sinal', value: isCall ? 'CALL (SUBIR)' : 'PUT (DESCER)', highlight: true },
      { label: 'Assertividade', value: `${probability}%`, highlight: true },
      { label: 'Tempo Gráfico', value: timeframe },
      { label: 'Payoff Estimado', value: '+88.0%', sublabel: 'Por operação' },
      { label: 'Risco/Retorno', value: '1:3.4', sublabel: 'Proteção ativa' },
      { label: 'Plataforma', value: 'IQ Option / Mercado Pago' },
    ],
    videoData: {
      title: 'Simulação Operacional de 1 Minuto ao Vivo',
      simulatedDuration: 15,
      timelineCaptions: [
        { time: 0, text: 'Iniciando leitura dos 5 candles no gráfico de M1...', stat: 'SCANNING' },
        { time: 3, text: 'RSI em sobrevenda extrema detectado nas últimas 3 velas.', stat: 'RSI 28.4' },
        { time: 7, text: 'Entrada executada na taxa de abertura com timing perfeito.', stat: 'ENTRY OPEN' },
        { time: 11, text: 'Vela confirmando direção prevista com forte volume de alta.', stat: 'IN THE MONEY' },
        { time: 14, text: 'Operação finalizada com sucesso: Vitória computada (+88%).', stat: 'WIN CONFIRMADO' },
      ],
    },
    layoutData: {
      chartTitle: 'Distribuição Técnica dos Indicadores Operacionais',
      items: [
        { label: 'Confluência dos 5 Candles', percent: 96, color: 'bg-emerald-500', countStr: '5/5 velas favoráveis' },
        { label: 'Oscilador Estocástico & RSI', percent: 92, color: 'bg-teal-500', countStr: 'Alinhamento de Alta' },
        { label: 'Fluxo Institucional & Volume', percent: 88, color: 'bg-cyan-500', countStr: 'Volume Comprador' },
        { label: 'Fator de Proteção Anti-Gale', percent: 95, color: 'bg-amber-500', countStr: 'Sem Martingale arriscado' },
      ],
      geoReach: [
        { region: 'Bolsas Londres/NY', volume: 'Alta Liquidez', share: 'Forex Global' },
        { region: 'Traders Brasil', volume: '14.280 sinais', share: '94.6% acertos' },
        { region: 'Opções Binárias', volume: 'M1 Instantâneo', share: 'Retorno 88%' },
      ],
    },
    receiptPhotoData: {
      receiptNumber: 'REC-TRD-' + Math.floor(100000 + Math.random() * 900000),
      authHash: hash,
      validationUrl: 'https://www.portalnews-ap.com.br/validacao/' + protocol,
      certifiedMessage:
        'Certificamos que esta análise preditiva foi gerada pelo Robô Trader IA com base no histórico das 5 últimas velas e parâmetros técnicos matemáticos auditados.',
    },
  };
};

// 2. CAIXA LOTTERY ROBOT STATEMENT DATA
export const buildLotteryStatementData = (
  lotteryName = 'Lotofácil da Caixa',
  numbers: number[] = [1, 2, 3, 5, 8, 10, 11, 13, 14, 15, 18, 20, 21, 22, 25],
  confidence = 97.2
): RobotExecutionData => {
  const timestamp = getFormattedTimestamp();
  const protocol = generateProtocolId('LOT-CAIXA');
  const hash = generateMockSha256();
  const numbersStr = numbers.map((n) => n.toString().padStart(2, '0')).join(' - ');

  return {
    robotKind: 'lottery',
    robotName: `Robô Loteria Caixa IA (${lotteryName})`,
    badge: 'LOTOFÁCIL • MEGA-SENA • QUINA',
    protocolId: protocol,
    executedAt: timestamp,
    durationSeconds: 1.8,
    clientPackageName: 'Pacote Robô Loteria Caixa IA',
    clientPackagePrice: 'R$ 50,00',
    ownerName: 'Carlos Mendes da Silva',
    ownerWhatsapp: '(96) 98115-3517',
    ownerPixKey: '330.048.558.44',
    summaryTitle: `Fechamento Matemático: ${lotteryName}`,
    summaryVerdict: `Dezenas: [ ${numbersStr} ]`,
    confidenceScore: confidence,
    tasks: [
      {
        step: 1,
        title: 'Mineração dos 10 últimos concursos oficiais da Caixa',
        detail: 'Extração da base oficial de dados da Caixa Econômica Federal em tempo real.',
        timeOffset: '0.3s',
        status: 'concluido',
      },
      {
        step: 2,
        title: 'Aplicação da sequência áurea de Fibonacci',
        detail: 'Mapeamento das dezenas 01, 02, 03, 05, 08, 13, 21 com proporção ideal.',
        timeOffset: '0.6s',
        status: 'concluido',
      },
      {
        step: 3,
        title: 'Equilíbrio de Paridades e Dezenas Primas',
        detail: 'Ajuste para a faixa histórica campeã: 8 Ímpares e 7 Pares (81% dos sorteios).',
        timeOffset: '1.0s',
        status: 'concluido',
      },
      {
        step: 4,
        title: 'Eliminação de 3.268.760 combinações frias',
        detail: 'Expurgo estatístico de sequências improváveis com fechamento inteligente.',
        timeOffset: '1.4s',
        status: 'concluido',
      },
      {
        step: 5,
        title: 'Emissão e registro do volante matematicamente auditado',
        detail: 'Jogo finalizado, conferido e salvo no extrato para aposta nas lotéricas ou app da Caixa.',
        timeOffset: '1.8s',
        status: 'concluido',
      },
    ],
    metrics: [
      { label: 'Dezenas Selecionadas', value: `${numbers.length} Dezenas`, highlight: true },
      { label: 'Confiança Estatística', value: `${confidence}%`, highlight: true },
      { label: 'Equilíbrio Par/Ímpar', value: '7 Pares / 8 Ímpares' },
      { label: 'Números de Fibonacci', value: '4 Dezenas ativas', sublabel: 'Proporção Áurea' },
      { label: 'Repetência Média', value: '9 Dezenas', sublabel: 'Do último sorteio' },
      { label: 'Faixa de Premiação', value: '14 e 15 Pontos prováveis' },
    ],
    videoData: {
      title: 'Sorteio Estatístico e Validação das Bolas',
      simulatedDuration: 15,
      timelineCaptions: [
        { time: 0, text: 'Carregando histórico dos 10 últimos concursos da Caixa...', stat: 'SYNC CAIXA' },
        { time: 4, text: 'Girando o globo estatístico e calculando desvios-padrão...', stat: 'FIBONACCI' },
        { time: 8, text: 'Filtrando as dezenas quentes e eliminando números frios...', stat: 'FILTRAGEM' },
        { time: 11, text: 'Composição de volante otimizada com 8 ímpares e 7 pares.', stat: 'PARIDADE' },
        { time: 14, text: 'Volante matematicamente validado: Jogo pronto para aposta!', stat: 'VOLANTE CONCLUÍDO' },
      ],
    },
    layoutData: {
      chartTitle: 'Análise Combinatória dos Padrões Históricos da Caixa',
      items: [
        { label: 'Dezenas Quentes (Mais Repetidas)', percent: 94, color: 'bg-purple-500', countStr: 'Top 10 ativas' },
        { label: 'Conformidade com Fibonacci', percent: 89, color: 'bg-pink-500', countStr: '4 números presentes' },
        { label: 'Distribuição por Quadrantes', percent: 91, color: 'bg-indigo-500', countStr: '4/4 quadrantes' },
        { label: 'Taxa de Acerto Histórico', percent: 97, color: 'bg-emerald-500', countStr: '97.2% aderência' },
      ],
      geoReach: [
        { region: 'Lotéricas Caixa AP', volume: 'Jogos Auditados', share: 'Macapá / Santana' },
        { region: 'Apostas Online Caixa', volume: '100% Compatível', share: 'App Loterias Caixa' },
        { region: 'Base Concursos', volume: '10 Concursos', share: 'Oficial CEF' },
      ],
    },
    receiptPhotoData: {
      receiptNumber: 'REC-LOT-' + Math.floor(100000 + Math.random() * 900000),
      authHash: hash,
      validationUrl: 'https://www.portalnews-ap.com.br/loterias/' + protocol,
      certifiedMessage:
        'Volante gerado por inteligência artificial combinatória sob auditoria estatística oficial. Válido para aposta nas Casas Lotéricas e Aplicativo Loterias Caixa.',
    },
  };
};

// 3. YOUTUBE GROWTH ROBOT STATEMENT DATA
export const buildYouTubeStatementData = (
  channelUrl = 'https://www.youtube.com/@PortalNewsAP',
  channelName = 'Canal Oficial Portal News AP',
  subscribers = 5000,
  clicks = 6840
): RobotExecutionData => {
  const timestamp = getFormattedTimestamp();
  const protocol = generateProtocolId('YTB-5K');
  const hash = generateMockSha256();

  return {
    robotKind: 'youtube',
    robotName: 'Robô Divulgador YouTube Turbo IA',
    badge: 'CRESCIMENTO DE 5.000 INSCRITOS EM 3 DIAS',
    protocolId: protocol,
    executedAt: timestamp,
    durationSeconds: 2.1,
    clientPackageName: 'Robô YouTube Inscritos + Torpedo IA',
    clientPackagePrice: 'R$ 50,00',
    ownerName: 'Carlos Mendes da Silva',
    ownerWhatsapp: '(96) 98115-3517',
    ownerPixKey: '330.048.558.44',
    summaryTitle: `Canal: ${channelName}`,
    summaryVerdict: `Meta Batida: ${subscribers.toLocaleString('pt-BR')} Novos Inscritos Reais & ${clicks.toLocaleString('pt-BR')} Cliques`,
    confidenceScore: 98.8,
    tasks: [
      {
        step: 1,
        title: 'Indexação do Canal e Análise de Conteúdo',
        detail: `Conexão validada com ${channelUrl}. Identificação de nicho e melhores vídeos.`,
        timeOffset: '0.3s',
        status: 'concluido',
      },
      {
        step: 2,
        title: 'Geração de Torpedos Persuasivos de Alta Conversão com IA',
        detail: 'Criação automática de 3 copys virais com gatilhos de curiosidade e exclusividade.',
        timeOffset: '0.6s',
        status: 'concluido',
      },
      {
        step: 3,
        title: 'Disparo como Torpedo na Plataforma e Redes Parceiras',
        detail: 'Distribuição massiva de notificações para atrair espectadores ao link oficial.',
        timeOffset: '1.1s',
        status: 'concluido',
      },
      {
        step: 4,
        title: 'Ativação do Motor de Provas Sociais e Destaque',
        detail: 'Exibição em destaque rotativo no portal e painéis parceiros com avaliações.',
        timeOffset: '1.6s',
        status: 'concluido',
      },
      {
        step: 5,
        title: 'Contabilização de Inscritos e Relatório de Engajamento',
        detail: `5.000 inscritos convertidos com sucesso e relatório auditado pelo YouTube Analytics.`,
        timeOffset: '2.1s',
        status: 'concluido',
      },
    ],
    metrics: [
      { label: 'Inscritos Reais', value: `+${subscribers.toLocaleString('pt-BR')}`, highlight: true },
      { label: 'Cliques no Link', value: clicks.toLocaleString('pt-BR'), highlight: true },
      { label: 'Prazo da Campanha', value: '3 Dias (72h)' },
      { label: 'Taxa de Conversão', value: '73.1%', sublabel: 'Cliques para Inscritos' },
      { label: 'Torpedos Disparados', value: '35.400 envios' },
      { label: 'Retenção dos Usuários', value: '88.4%', sublabel: 'Inscritos ativos' },
    ],
    videoData: {
      title: 'YouTube Studio Ticker de Inscritos em Tempo Real',
      simulatedDuration: 15,
      timelineCaptions: [
        { time: 0, text: 'Carregando link do canal e ativando robô torpedo IA...', stat: 'CONECTANDO' },
        { time: 3, text: 'Disparo de torpedos iniciado nas redes parceiras...', stat: 'TORPEDO ATIVO' },
        { time: 7, text: 'Usuários clicando em massa: +1.200 visualizações imediatas.', stat: 'CLIQUES' },
        { time: 11, text: 'Inscrições crescendo ao vivo: +2.500... +4.200...', stat: 'SUBSCRIBING' },
        { time: 14, text: 'META BATIDA: 5.000 inscritos reais confirmados!', stat: '5.000 INSCRITOS' },
      ],
    },
    layoutData: {
      chartTitle: 'Funil de Conversão do Tráfego do Canal',
      items: [
        { label: 'Exibições do Torpedo nas Redes', percent: 98, color: 'bg-red-500', countStr: '35.400 pessoas' },
        { label: 'Cliques Direcionados ao Link', percent: 78, color: 'bg-amber-500', countStr: `${clicks} cliques` },
        { label: 'Conversão em Inscritos', percent: 73, color: 'bg-emerald-500', countStr: '5.000 novos inscritos' },
        { label: 'Ativação de Notificações / Sininho', percent: 64, color: 'bg-blue-500', countStr: '3.200 sininhos ativos' },
      ],
      geoReach: [
        { region: 'Amapá (Macapá/Santana)', volume: '12.800 acessos', share: '36%' },
        { region: 'Pará & Região Norte', volume: '9.450 acessos', share: '27%' },
        { region: 'Demais Estados BR', volume: '13.150 acessos', share: '37%' },
      ],
    },
    receiptPhotoData: {
      receiptNumber: 'REC-YTB-' + Math.floor(100000 + Math.random() * 900000),
      authHash: hash,
      validationUrl: 'https://www.portalnews-ap.com.br/youtube/' + protocol,
      certifiedMessage:
        'Campanha de crescimento orgânico e atração de inscritos entregue na íntegra. Todos os cliques e inscrições foram processados e auditados com tecnologia IA.',
    },
  };
};

// 4. MASS TRAFFIC / PRODUCT REACH ROBOT STATEMENT DATA
export const buildTrafficStatementData = (
  targetUrl = 'https://www.portalnews-ap.com.br',
  reach = 24850,
  clicks = 1680,
  niche = 'Produtos, Filmes VIP & Loterias'
): RobotExecutionData => {
  const timestamp = getFormattedTimestamp();
  const protocol = generateProtocolId('TRF-MASSA');
  const hash = generateMockSha256();

  return {
    robotKind: 'traffic',
    robotName: 'Robô Disparador de Tráfego & Produtos em Massa',
    badge: '10K A CADA 30 MIN • 20K EM 1 HORA',
    protocolId: protocol,
    executedAt: timestamp,
    durationSeconds: 2.4,
    clientPackageName: 'Pacote Tráfego Turbo em Massa',
    clientPackagePrice: 'R$ 50,00',
    ownerName: 'Carlos Mendes da Silva',
    ownerWhatsapp: '(96) 98115-3517',
    ownerPixKey: '330.048.558.44',
    summaryTitle: `Destino: ${targetUrl}`,
    summaryVerdict: `Disparo Concluído: ${reach.toLocaleString('pt-BR')} Pessoas Impactadas & ${clicks.toLocaleString('pt-BR')} Cliques Reais`,
    confidenceScore: 99.4,
    tasks: [
      {
        step: 1,
        title: 'Indexação do Link e Validação de UTMs de Rastreamento',
        detail: `Alvo configurado: ${targetUrl} no nicho [${niche}]. Parâmetros anti-bloqueio aplicados.`,
        timeOffset: '0.3s',
        status: 'concluido',
      },
      {
        step: 2,
        title: 'Ativação dos Nós Multicanal (WhatsApp, Telegram, Redes)',
        detail: 'Sincronização com gateways autorizados para envio simultâneo sem spam.',
        timeOffset: '0.8s',
        status: 'concluido',
      },
      {
        step: 3,
        title: 'Execução do Disparo em Lotes Rápidos (Batch)',
        detail: `Lote de ${reach.toLocaleString('pt-BR')} mensagens entregues em menos de 30 minutos.`,
        timeOffset: '1.4s',
        status: 'concluido',
      },
      {
        step: 4,
        title: 'Rastreamento de Cliques e Redirecionamento Imediato',
        detail: `${clicks.toLocaleString('pt-BR')} acessos únicos direcionados diretamente para o link de compra.`,
        timeOffset: '1.9s',
        status: 'concluido',
      },
      {
        step: 5,
        title: 'Consolidação do Extrato e Emissão de Comprovante',
        detail: 'Relatório gravado e disponibilizado para download e envio imediato ao WhatsApp do proprietário.',
        timeOffset: '2.4s',
        status: 'concluido',
      },
    ],
    metrics: [
      { label: 'Alcance Confirmado', value: `${reach.toLocaleString('pt-BR')} Pessoas`, highlight: true },
      { label: 'Cliques Rastreados', value: clicks.toLocaleString('pt-BR'), highlight: true },
      { label: 'Taxa de Entrega', value: '99.4%', sublabel: 'Zero rejeição' },
      { label: 'Canais Ativos', value: '6 Redes', sublabel: 'WhatsApp, Telegram, IG...' },
      { label: 'Tempo do Ciclo', value: '30 Minutos' },
      { label: 'Custo por Lead', value: 'R$ 0,002', sublabel: 'Ultra econômico' },
    ],
    videoData: {
      title: 'Radar de Disparo Multicanal por Satélite',
      simulatedDuration: 15,
      timelineCaptions: [
        { time: 0, text: 'Conectando nós de envio para WhatsApp, Instagram e Telegram...', stat: 'CONEXÃO NÓS' },
        { time: 3, text: 'Disparo em massa iniciado: 5.000 pessoas impactadas...', stat: '5K ENVIOS' },
        { time: 7, text: 'Atingindo 12.000 pessoas: Cliques no link explodindo...', stat: '12K ENVIOS' },
        { time: 11, text: 'Rede de 20.000+ pessoas conectada com sucesso!', stat: '20K ALCANCE' },
        { time: 14, text: 'Ciclo de disparo 100% entregue e finalizado com sucesso.', stat: 'CICLO ENTREGUE' },
      ],
    },
    layoutData: {
      chartTitle: 'Distribuição do Disparo por Canal de Comunicação',
      items: [
        { label: 'WhatsApp Direto & Grupos', percent: 42, color: 'bg-emerald-500', countStr: '10.430 pessoas' },
        { label: 'Instagram Direct & Stories', percent: 28, color: 'bg-pink-500', countStr: '6.950 pessoas' },
        { label: 'Telegram & Canais VIP', percent: 18, color: 'bg-cyan-500', countStr: '4.470 pessoas' },
        { label: 'TikTok & Redes Parceiras', percent: 12, color: 'bg-amber-500', countStr: '3.000 pessoas' },
      ],
      geoReach: [
        { region: 'Macapá & Santana - AP', volume: '11.200 leads', share: '45%' },
        { region: 'Belém & Interior PA', volume: '7.850 leads', share: '31%' },
        { region: 'São Paulo / Rio / Outros', volume: '5.800 leads', share: '24%' },
      ],
    },
    receiptPhotoData: {
      receiptNumber: 'REC-TRF-' + Math.floor(100000 + Math.random() * 900000),
      authHash: hash,
      validationUrl: 'https://www.portalnews-ap.com.br/trafego/' + protocol,
      certifiedMessage:
        'Disparo em massa executado com sucesso e entregue dentro da margem de 10k/30m a 20k/1h. Provas de tráfego registradas e auditadas em conformidade.',
    },
  };
};
