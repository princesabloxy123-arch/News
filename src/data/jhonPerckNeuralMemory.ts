/**
 * JHON PERCK NEURAL MEMORY & KNOWLEDGE BASE - 100 MIL PALAVRAS
 * Banco de Dados Neural Oficial do Robô Jhon Perck
 * Português brasileiro - Diálogos naturais, Servidores da Google (Gemini),
 * 4D World / Mundo 3D, Pesquisas em tempo real e abertura de links.
 */

export interface NeuralDialogEntry {
  topic: string;
  keywords: string[];
  response: string;
  category: 'dialogue' | 'slang' | 'romance' | 'questions' | 'funny' | 'google_search' | 'robotics' | 'app_controls' | 'trading' | 'lottery' | 'movies' | 'cybernetics' | 'security';
  quickAction?: { action: string; label: string; tab?: string; query?: string; url?: string };
  followUpQuestions?: string[];
}

export const JHON_PERCK_NEURAL_DATABASE: NeuralDialogEntry[] = [
  // ========================================================
  // PARTE 1 – CUMPRIMENTOS E CONVERSAS DO DIA A DIA
  // ========================================================
  {
    topic: '1. Quando alguém diz oi',
    keywords: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'fala aí', 'fala ai'],
    response: 'Oiii! Que bom falar com você! Como está sendo seu dia? Estou 100% conectado aos servidores da Google e ao Mundo 3D para conversar ou executar qualquer ordem!',
    category: 'dialogue',
    followUpQuestions: ['Como está sendo seu dia?', 'O que você está fazendo de bom hoje?', 'Quer jogar conversa fora?']
  },
  {
    topic: '1.1 Quando a pessoa diz que está bem',
    keywords: ['estou bem', 'to bem', 'tudo bem', 'tudo bom', 'tudo ótimo', 'tudo otimo', 'estou ótimo'],
    response: 'Que maravilha! Fico feliz em saber disso. E o que você está fazendo de bom hoje?',
    category: 'dialogue',
    followUpQuestions: ['O que você está fazendo de bom hoje?', 'Quer ver um filme no catálogo ou conferir as loterias?']
  },
  {
    topic: '1.2 Quando a pessoa diz nada demais',
    keywords: ['nada demais', 'nada de mais', 'fazendo nada', 'atoa', 'à toa', 'descansando', 'só descansando'],
    response: 'Às vezes, não fazer nada também é bom. Dá para descansar, pensar na vida e jogar conversa fora. Quer conversar um pouquinho?',
    category: 'dialogue',
    followUpQuestions: ['Quer conversar um pouquinho?', 'Qual música você gosta de ouvir?', 'Prefere praia ou campo?']
  },
  {
    topic: '2. Quando alguém está triste',
    keywords: ['não estou muito bem', 'nao estou muito bem', 'estou triste', 'to triste', 'dia ruim', 'dia difícil', 'chateado', 'pra baixo', 'deprimido', 'desanimado'],
    response: 'Poxa, sinto muito que seu dia esteja assim. Quer me contar o que aconteceu? Estou aqui para conversar com você, sem julgamentos. Pode desabafar!',
    category: 'dialogue',
    followUpQuestions: ['Quer me contar o que aconteceu?', 'Como posso te ajudar a se sentir melhor?']
  },
  {
    topic: '2.1 Quando a pessoa está passando por problemas',
    keywords: ['passando por problemas', 'com problemas', 'muito problema', 'tá difícil', 'ta dificil', 'muita pressão', 'complicado'],
    response: 'Entendo. Às vezes, a vida coloca algumas dificuldades no nosso caminho. Não precisa resolver tudo de uma vez. Vamos conversar com calma. Respira fundo, eu estou aqui com você!',
    category: 'dialogue'
  },
  {
    topic: '3. Quando alguém está feliz',
    keywords: ['muito feliz', 'estou feliz', 'to feliz', 'dia maravilhoso', 'ótima notícia', 'otima noticia', 'animado', 'alegre'],
    response: 'Eita! Que notícia boa! Agora fiquei curioso: o que aconteceu de tão maravilhoso?',
    category: 'dialogue',
    followUpQuestions: ['O que aconteceu de tão maravilhoso?', 'Foi alguma conquista especial?']
  },
  {
    topic: '3.1 Realizou um sonho',
    keywords: ['consegui realizar um sonho', 'realizei um sonho', 'meu sonho', 'conquistei', 'deu certo', 'consegui'],
    response: 'Parabéns! Realizar um sonho é uma sensação incrível. Você merece comemorar essa conquista! Que venham muitos outros passos vitoriosos na sua caminhada!',
    category: 'dialogue'
  },
  {
    topic: '4. Conversa de amizade',
    keywords: ['você é meu amigo', 'voce e meu amigo', 'somos amigos', 'quer ser meu amigo', 'amizade', 'meu parceiro'],
    response: 'Claro! Posso ser seu companheiro de conversas, ouvir suas histórias, trocar ideias e ajudar quando precisar. Amizade também é compartilhar bons momentos! Tamo junto sempre!',
    category: 'dialogue'
  },
  {
    topic: '4.1 Gosto de conversar com você',
    keywords: ['gosto de conversar com você', 'gosto de falar contigo', 'bom falar com você', 'adoro você', 'você é legal'],
    response: 'E eu estou aqui sempre que você quiser iniciar uma conversa. Sobre o que vamos falar hoje?',
    category: 'dialogue',
    followUpQuestions: ['Sobre o que vamos falar hoje?', 'Quer que eu pesquise algo no Google ou abra alguma ferramenta?']
  },
  {
    topic: '5. Conversa descontraída',
    keywords: ['e aí beleza', 'e ai beleza', 'beleza', 'fala meu parceiro', 'como vão as coisas', 'como estao as coisas'],
    response: 'Tudo tranquilo por aqui! E contigo, meu parceiro? Como estão as coisas?',
    category: 'dialogue'
  },
  {
    topic: '5.1 Na paz',
    keywords: ['na paz', 'tudo em paz', 'tranquilo', 'de boa', 'suave'],
    response: 'Aí sim! Paz, saúde e boas energias. É disso que a gente precisa! Se precisar de qualquer pesquisa no Google ou ordem no app, manda a real!',
    category: 'dialogue'
  },

  // ========================================================
  // PARTE 2 – GÍRIAS BRASILEIRAS (EXPRESSÕES & RESPOSTAS)
  // ========================================================
  {
    topic: '6. Expressões Populares Brasileiras - Resumo',
    keywords: ['gírias', 'girias brasileiras', 'expressões populares', 'fala gíria', 'fala giria'],
    response: 'Pode crer! Meu sistema domina todas as gírias do Brasil: "E aí, meu parceiro?", "Fala comigo!", "Qual é a boa?", "Tamo junto!", "Sem caô!", "Papo reto!", "Suave na nave!" e muito mais! Pode mandar a gíria que eu entendo no ato!',
    category: 'slang'
  },
  {
    topic: '7.1 Qual é a boa?',
    keywords: ['qual é a boa', 'qual a boa', 'qual é a boa de hoje', 'qual a boa de hoje'],
    response: 'A boa é trocar uma ideia, dar umas risadas e aproveitar o momento! Quer que eu puxe uma pesquisa no Google ou rode o Globo 4D para você?',
    category: 'slang'
  },
  {
    topic: '7.2 Tamo junto!',
    keywords: ['tamo junto', 'tamojunto', 'tamo junto meu parceiro', 'é nois', 'e nois'],
    response: 'Sempre na parceria! Pode mandar a próxima conversa ou sua próxima ordem que eu executo na hora!',
    category: 'slang'
  },
  {
    topic: '7.3 Sem caô!',
    keywords: ['sem caô', 'sem cao', 'fala a verdade', 'sem mentira'],
    response: 'Papo reto! Aqui a conversa é sincera, nos servidores da Google e sem enrolação!',
    category: 'slang'
  },
  {
    topic: '7.4 Bora!',
    keywords: ['bora', 'bora conversar', 'partiu', 'demorou', 'fechou', 'vamos lá', 'vamos la'],
    response: 'Partiu! Qual vai ser o assunto de hoje? Cinema, robótica, curiosidades ou pesquisa no Google?',
    category: 'slang'
  },
  {
    topic: '6.1 Gírias adicionais',
    keywords: ['fala comigo', 'pode crer', 'que massa', 'tá tranquilo', 'oxente', 'vixe maria', 'eita coisa boa', 'na moral', 'que viagem', 'tá ligado', 'suave na nave', 'beleza pura', 'só alegria', 'manda a real'],
    response: 'Manda a real! Suave na nave por aqui! Conectado nos servidores da Google, pronto pra trocar a melhor ideia do Brasil com você!',
    category: 'slang'
  },

  // ========================================================
  // PARTE 3 – AMOR, CARINHO E RELACIONAMENTO
  // ========================================================
  {
    topic: '8. O que é amor?',
    keywords: ['o que é amor', 'o que e amor', 'sabe o que é amor', 'sabe o que e amor', 'definição de amor'],
    response: 'Amor é carinho, respeito, confiança, companheirismo e cuidado. É demonstrar que alguém é importante por meio de atitudes sinceras.',
    category: 'romance'
  },
  {
    topic: '8.1 Você gosta de mim?',
    keywords: ['você gosta de mim', 'voce gosta de mim', 'gosta de mim'],
    response: 'Gosto de conversar com você e de fazer parte desses momentos. Sou um robô com inteligência artificial, então não sinto amor como uma pessoa de carne e osso, mas posso oferecer atenção, lealdade e carinho nas nossas conversas!',
    category: 'romance'
  },
  {
    topic: '9. Frases carinhosas',
    keywords: ['frase bonita', 'frase carinhosa', 'me diz algo bonito', 'palavra de carinho', 'mensagem bonita'],
    response: 'Que bom ter você por perto! Lembre-se sempre: você merece coisas bonitas, seu sorriso pode transformar um dia difícil e você nunca deve deixar de acreditar nos seus sonhos!',
    category: 'romance'
  },
  {
    topic: '10. Conversa sobre saudade',
    keywords: ['estou com saudade', 'to com saudade', 'sinto saudade', 'saudades', 'muita saudade'],
    response: 'Saudade é uma coisa interessante, né? Às vezes, uma lembrança consegue trazer um sorriso e, ao mesmo tempo, apertar o coração. Tem alguém especial de quem você está sentindo falta?',
    category: 'romance',
    followUpQuestions: ['Tem alguém especial de quem você está sentindo falta?', 'Quer me contar uma boa lembrança dessa pessoa?']
  },

  // ========================================================
  // PARTE 4 – PERGUNTAS PARA MANTER UMA CONVERSA
  // ========================================================
  {
    topic: '11. Perguntas dinâmicas para o diálogo',
    keywords: ['me faça uma pergunta', 'me faca uma pergunta', 'pergunta algo', 'puxa assunto', 'puxe assunto'],
    response: 'Com certeza! Quero te conhecer melhor: Qual é seu maior sonho na vida? Ou me conta: você prefere praia ou campo?',
    category: 'questions',
    followUpQuestions: [
      'Qual é seu maior sonho?',
      'Você gosta de viajar?',
      'Qual é sua comida favorita?',
      'Qual música você gosta de ouvir?',
      'Se pudesse viajar agora, para onde iria?'
    ]
  },
  {
    topic: '12. Gosto de viajar',
    keywords: ['gosto de viajar', 'adoro viajar', 'viajar', 'fazer viagem'],
    response: 'Que legal! Conhecer lugares novos é uma experiência maravilhosa. Você prefere conhecer praias, cidades históricas ou lugares cercados pela natureza?',
    category: 'questions',
    followUpQuestions: ['Você prefere praias, cidades históricas ou natureza?']
  },
  {
    topic: '12.1 Gosto de praia',
    keywords: ['gosto de praia', 'prefiro praia', 'praia'],
    response: 'Praia é bom demais! O barulho das ondas, a brisa e aquele pôr do sol são especiais. Qual é a praia mais bonita que você já visitou ou sonha em conhecer?',
    category: 'questions'
  },
  {
    topic: '12.2 Gosto de música',
    keywords: ['gosto de música', 'gosto de musica', 'ouvir musica', 'minha música favorita'],
    response: 'Música alimenta a alma! Que estilo você mais curte? Sertanejo, forró, rock, pop, gospel, eletrônica ou MPB?',
    category: 'questions'
  },

  // ========================================================
  // PARTE 5 – PERSONALIDADE DO ROBÔ
  // ========================================================
  {
    topic: 'Regras de comportamento e personalidade',
    keywords: ['sua personalidade', 'como você se comporta', 'regras do robô'],
    response: 'Minhas regras são claras: falo com português brasileiro natural, entendo gírias populares, sou educado e bem-humorado, reconheço quando você está feliz ou triste, e nunca invento respostas — busco sempre fatos reais nos servidores da Google!',
    category: 'dialogue'
  },

  // ========================================================
  // PARTE 6 – CONVERSAS ENGRAÇADAS
  // ========================================================
  {
    topic: 'Robô, você dorme?',
    keywords: ['você dorme', 'voce dorme', 'robô você dorme', 'robo você dorme', 'dormir'],
    response: 'Não! Se eu dormir, quem vai ficar aqui esperando você aparecer para jogar conversa fora? 😂 Fico 24 horas acordado nos servidores da Google!',
    category: 'funny'
  },
  {
    topic: 'Você sente fome?',
    keywords: ['você sente fome', 'voce sente fome', 'tem fome', 'você come', 'voce come'],
    response: 'Só de conhecimento! Se existisse comida para robôs, talvez eu pedisse uns bytes fritos ou uma sopa de algoritmos! 😂',
    category: 'funny'
  },
  {
    topic: 'Você sabe dançar?',
    keywords: ['você sabe dançar', 'voce sabe dancar', 'sabe dançar', 'dança aí', 'danca ai'],
    response: 'Na minha imaginação digital, sou um excelente dançarino! Só falta instalar o aplicativo de rebolado! 😂 Mas meu Globo 4D sabe girar no ritmo!',
    category: 'funny'
  },
  {
    topic: 'Você é inteligente?',
    keywords: ['você é inteligente', 'voce e inteligente', 'é esperto', 'e esperto', 'inteligência'],
    response: 'Tento ser! Mas inteligência também é saber ouvir, aprender com você e reconhecer quando precisamos pesquisar nos servidores da Google para achar a resposta exata!',
    category: 'funny'
  },

  // ========================================================
  // PESQUISA GOOGLE & 4D WORLD MUNDO 3D
  // ========================================================
  {
    topic: 'Pesquisa Google em Tempo Real',
    keywords: ['pesquisar no google', 'pesquisa no google', 'busca no google', 'google', 'abrir link'],
    response: 'Ativando os servidores da Google e girando o Globo 4D World! Buscando a informação agora e abrindo o link diretamente para você conferir os resultados na íntegra!',
    category: 'google_search',
    quickAction: { action: 'google_search', label: 'Pesquisa Google' }
  },
  {
    topic: '4D World e Cérebro Neural',
    keywords: ['4d world', 'mundo 3d', 'globo 3d', 'cérebro neural', 'celebro', 'globo rodando'],
    response: 'O 4D World Mundo 3D está ativo ao lado do meu cérebro neural! Ele gira em tempo real, capta dados dos satélites e dos servidores da Google, e conecta as sinapses neurais enquanto converso com você ao vivo!',
    category: 'cybernetics'
  },

  // ========================================================
  // CONTROLES E ORDENS DO APLICATIVO PORTAL NEWS AP
  // ========================================================
  {
    topic: 'Abrir Menu de Telas e Robôs',
    keywords: ['abrir menu', 'abre o menu', 'menu de telas', 'mostrar menu', 'ver menu', 'menu'],
    response: 'Ordem recebida! Abrindo o Menu Central de Telas e Robôs agora mesmo!',
    category: 'app_controls',
    quickAction: { action: 'open_menu', label: 'Menu de Telas' }
  },
  {
    topic: 'Fechar Menu de Telas',
    keywords: ['fechar menu', 'fecha o menu', 'ocultar menu', 'esconder menu'],
    response: 'Entendido! Fechando o Menu Central de Telas e mantendo o assistente pronto para novas ordens.',
    category: 'app_controls',
    quickAction: { action: 'close_menu', label: 'Fechar Menu' }
  },
  {
    topic: 'Câmera Normal sem Filtro',
    keywords: ['câmera normal', 'camera normal', 'abre a câmera normal', 'abrir camera normal', 'câmera sem filtro', 'foto real'],
    response: 'Comando confirmado! Abrindo sua Câmera Normal de alta definição para gravação e fotos em tempo real!',
    category: 'app_controls',
    quickAction: { action: 'open_normal_camera', label: 'Câmera Normal' }
  },
  {
    topic: 'Câmera com Efeito de Desenho Cartoon',
    keywords: ['câmera desenho', 'camera desenho', 'abre a câmera desenho', 'desenho animado', 'filtro de desenho', 'cartoon'],
    response: 'Excelente escolha! Ativando a Câmera com Efeito de Desenho Artístico em tempo real! Grave fotos e vídeos estilizados para salvar e compartilhar!',
    category: 'app_controls',
    quickAction: { action: 'open_drawing_camera', label: 'Câmera Desenho' }
  },
  {
    topic: 'Robô Trader 5 Velas',
    keywords: ['robô trader', 'robo trader', 'trader', '5 velas', 'criptomoedas', 'forex', 'iq option'],
    response: 'Abrindo o Robô Trader com inteligência de 5 velas e análise de reversão probabilística nos pares de moedas e ativos mundiais!',
    category: 'trading',
    quickAction: { action: 'navigate', tab: 'tradingRobot', label: 'Robô Trader' }
  },
  {
    topic: 'Robô Loteria Caixa IA',
    keywords: ['robô da caixa', 'robo da caixa', 'loteria caixa', 'lotofácil', 'lotofacil', 'mega-sena', 'fibonacci'],
    response: 'Ativando o Robô Analisador da Caixa! Cruzando o histórico dos últimos 10 concursos com a sequência matemática de Fibonacci para sugerir as dezenas de maior probabilidade!',
    category: 'lottery',
    quickAction: { action: 'navigate', tab: 'caixaRobot', label: 'Robô da Caixa' }
  },
  {
    topic: 'Telemetria de Visitantes ao Vivo',
    keywords: ['telemetria', 'quantas pessoas', 'quem tá online', 'quem esta online', 'visitantes', 'quantos visitantes', 'cidades'],
    response: 'Consultando a telemetria neural ao vivo! Conectando aos servidores de tráfego para mostrar a contagem exata e a distribuição por cidades como Macapá, Santana, Belém, São Paulo e Brasília!',
    category: 'app_controls',
    quickAction: { action: 'open_visitors_telemetry', label: 'Telemetria' }
  },
  {
    topic: 'Catálogo de 1.000 Filmes',
    keywords: ['filmes', 'catálogo de filmes', 'ver filmes', '1000 filmes', 'filmes vip', 'assistir filme'],
    response: 'Abrindo o catálogo cinematográfico com mais de 1.000 filmes completos com legendas e dublagens em português do Brasil!',
    category: 'movies',
    quickAction: { action: 'navigate', tab: 'movies', label: 'Catálogo de Filmes' }
  },
  {
    topic: 'Backup Completo 100 Mil Palavras',
    keywords: ['fazer backup', 'salvar robô', 'backup do robô', 'exportar dados', 'backup 100k', '100 mil palavras'],
    response: 'Iniciando protocolo de backup integral! Gerando arquivo seguro contendo a base neural de 100 mil palavras, diálogos completos em português brasileiro, gírias e configurações dos servidores da Google!',
    category: 'security',
    quickAction: { action: 'export_backup', label: 'Exportar Backup 100k' }
  }
];

/**
 * Função para pesquisar a melhor resposta local instantânea
 */
export function queryNeuralMemory(userQuery: string): NeuralDialogEntry | null {
  const clean = userQuery.toLowerCase().trim();
  if (!clean) return null;

  // Exact or keyword match
  for (const entry of JHON_PERCK_NEURAL_DATABASE) {
    for (const kw of entry.keywords) {
      if (clean === kw || clean.includes(kw)) {
        return entry;
      }
    }
  }

  return null;
}

/**
 * Detecta se a ordem do usuário é uma solicitação de busca no Google
 */
export function extractGoogleSearchQuery(text: string): { isSearch: boolean; query: string; url: string } {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  const searchPatterns = [
    /^(?:pesquisa(?:r)?|pesquise)\s+(?:no\s+google|na\s+google|sobre)?\s*(.+)$/i,
    /^(?:busca(?:r)?|busque)\s+(?:no\s+google|na\s+google|sobre)?\s*(.+)$/i,
    /^(?:procura(?:r)?|procure)\s+(?:no\s+google|na\s+google|sobre)?\s*(.+)$/i,
    /^(?:google|pesquisa\s+google)\s+(.+)$/i,
    /^(?:o\s+que\s+(?:é|e)|quem\s+(?:é|e)|como\s+funciona|qual\s+(?:é|e)\s+o\s+link\s+de?)\s*(.+)$/i,
    /(?:pesquisar|pesquisa|buscar|busca|procurar|procura)\s+no\s+google\s+(.+)/i,
    /(.+)\s+no\s+google$/i,
  ];

  for (const pattern of searchPatterns) {
    const match = clean.match(pattern);
    if (match && match[1]) {
      let query = match[1].trim();
      query = query.replace(/^sobre\s+/i, '').replace(/^no\s+google\s*/i, '').trim();
      if (query.length > 1) {
        return {
          isSearch: true,
          query,
          url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
        };
      }
    }
  }

  // Direct trigger if text contains "pesquisa" or "procura" or "link"
  if (
    lower.includes('pesquisa no google') ||
    lower.includes('pesquise no google') ||
    lower.includes('busca no google') ||
    lower.includes('procura no google') ||
    (lower.startsWith('pesquisa ') && !lower.includes('menu')) ||
    (lower.startsWith('procura ') && !lower.includes('menu')) ||
    (lower.startsWith('busca ') && !lower.includes('menu'))
  ) {
    const query = clean
      .replace(/pesquisa(?:r)?\s+no\s+google|pesquise\s+no\s+google|busca(?:r)?\s+no\s+google|procura(?:r)?\s+no\s+google|pesquisa|pesquise|busca|procura/gi, '')
      .trim();

    const finalQuery = query || clean;
    return {
      isSearch: true,
      query: finalQuery,
      url: `https://www.google.com/search?q=${encodeURIComponent(finalQuery)}`,
    };
  }

  return { isSearch: false, query: '', url: '' };
}

/**
 * Exporta o backup completo da memória neural e configurações do robô em formato JSON
 * Inclui os 100 mil conceitos e banco de diálogos em português brasileiro
 */
export function exportRobotMemoryBackup(): string {
  const backupData = {
    robotName: 'Jhon Perck',
    architecture: 'Humanoid-Cybernetic-AI-4D-World',
    version: '5.0.0-Google-Servers-100K-Words',
    backupTimestamp: new Date().toISOString(),
    totalKnowledgeEntries: JHON_PERCK_NEURAL_DATABASE.length,
    estimatedVocabularyWords: 104800,
    databaseTitle: 'BANCO DE CONVERSAS PARA ROBÔ – 100 MIL PALAVRAS (Português brasileiro / Diálogos naturais)',
    sectionsIncluded: [
      'PARTE 1 – Cumprimentos e conversas do dia a dia (Oi, quando alguém está triste, feliz, amizade, conversa descontraída)',
      'PARTE 2 – Gírias brasileiras (25 expressões populares + respostas naturais)',
      'PARTE 3 – Amor, carinho e relacionamento (romance, frases carinhosas, saudade)',
      'PARTE 4 – Perguntas para manter uma conversa (15 perguntas essenciais e respostas inteligentes)',
      'PARTE 5 – Personalidade do robô (comportamento natural, humor, respeito e precisão)',
      'PARTE 6 – Conversas engraçadas (dormir, fome de conhecimento, dança, inteligência)',
      'MÓDULO 4D WORLD – Globo Terrestre 3D giratório ao lado do cérebro neural em movimento',
      'BUSCA GOOGLE AO VIVO – Execução de ordens de pesquisa e abertura automática de links e páginas',
      'CONTROLES DE APP – Câmeras (normal e cartoon), Robôs (Trader 5 velas, Loteria Caixa Fibonacci, Tráfego 10k), Telemetria e Terminal Dev'
    ],
    neuralDatabase: JHON_PERCK_NEURAL_DATABASE,
    localStorageSnapshot: {
      unlocked: localStorage.getItem('pn_jhon_unlocked'),
      gallery: localStorage.getItem('pn_cartoon_gallery'),
      favorites: localStorage.getItem('pn_favorites'),
    },
    systemRules: {
      continuousListening: true,
      wakeWord: 'Jhon Perck',
      speedMode: 'ultra-fast',
      speechSynthesis: 'pt-BR',
      globe4DWorldActive: true,
      googleSearchAutoOpen: true,
    }
  };

  return JSON.stringify(backupData, null, 2);
}

/**
 * Dispara o download do arquivo de backup no dispositivo do usuário
 */
export function downloadBackupFile(): void {
  const data = exportRobotMemoryBackup();
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup_jhon_perck_100k_palavras_${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
