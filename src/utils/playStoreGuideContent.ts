// ========================================================================
// CONTEÚDO OFICIAL: GUIA PASSO A PASSO PARA PUBLICAR APP NA GOOGLE PLAY STORE
// ========================================================================

export interface PlayStoreGuideData {
  appName: string;
  packageName: string;
  portalUrl: string;
  adminName: string;
  adminPhone: string;
}

export function generatePlayStoreGuideText(data: PlayStoreGuideData): string {
  const { appName, packageName, portalUrl, adminName, adminPhone } = data;

  return `================================================================================
GUIA OFICIAL PASSO A PASSO: COMO PUBLICAR SEU APLICATIVO NA GOOGLE PLAY STORE
APLICATIVO: ${appName.toUpperCase()}
ADMINISTRADOR: ${adminName.toUpperCase()} ("CONTATO" ${adminPhone} ZAP)
URL DO PORTAL: ${portalUrl}
ID DO PACOTE (PACKAGE ID): ${packageName}
DATA DO MANUAL: ${new Date().toLocaleDateString('pt-BR')}
================================================================================

Este manual contém todas as instruções necessárias, passo a passo, do zero até a
aprovação final do seu aplicativo no Google Play Console para ficar disponível
para milhões de celulares Android em todo o mundo.

--------------------------------------------------------------------------------
SUMÁRIO DO PASSO A PASSO
--------------------------------------------------------------------------------
1. FASE 1: CRIAR E ATIVAR A CONTA GOOGLE PLAY CONSOLE
2. FASE 2: CRIAR O REGISTRO DO APLICATIVO NO PAINEL
3. FASE 3: PREENCHER A FICHA PRINCIPAL DA LOJA (TEXTOS, ÍCONES E PRINTS)
4. FASE 4: CONFIGURAR CONTEÚDO, PRIVACIDADE E SEGURANÇA DE DADOS
5. FASE 5: GERAR O ARQUIVO .AAB (ANDROID APP BUNDLE ASSINADO)
6. FASE 6: FAZER O UPLOAD DO .AAB NA FAIXA DE PRODUÇÃO
7. FASE 7: ETAPA DE TESTES (REGRAS RECENTES DO GOOGLE)
8. FASE 8: ENVIAR PARA ANÁLISE E PUBLICAÇÃO FINAL
9. DADOS TÉCNICOS E TEMPLATES DE TEXTO PRONTOS PARA COPIAR E COLAR

================================================================================
FASE 1: CRIAR E ATIVAR A CONTA GOOGLE PLAY CONSOLE
================================================================================
1. Acesse o site oficial do Google Play Console:
   👉 https://play.google.com/console/signup

2. Faça login com a sua conta Google (Gmail) principal ou profissional.

3. Escolha o tipo de conta:
   a) Conta Pessoal (Pessoa Física):
      - Ideal para desenvolvedores individuais ou autônomos.
      - Exige envio de documento de identidade com foto (RG ou CNH).
      - Requisito: novas contas pessoais criadas após novembro de 2023 passam
        por um teste fechado obrigatório de 14 dias com 20 testadores antes
        de ir para produção pública.
   b) Conta de Organização (Pessoa Jurídica / Empresa):
      - Ideal para empresas com CNPJ.
      - Requer número D-U-N-S (gratuito pelo site da Dun & Bradstreet).
      - Vantagem: NÃO exige o teste de 20 testadores, o app pode ser publicado
        diretamente na faixa de produção!

4. Pagamento da taxa única de registro:
   - Valor: US$ 25,00 (vinte e cinco dólares americanos - taxa única vitalícia).
   - O pagamento é feito via cartão de crédito internacional.
   - Você NUNCA mais pagará anuidade ou mensalidade para o Google.

5. Preencha seus dados de contato:
   - Nome do desenvolvedor visível na Play Store (ex: ${adminName} ou Portal News AP).
   - E-mail de suporte.
   - Número de telefone com DDD (+55 96 98115-3884).

6. Verifique sua identidade:
   - O Google solicitará foto do documento e comprovante de endereço.
   - A aprovação da conta ocorre geralmente em até 24 a 48 horas.

================================================================================
FASE 2: CRIAR O REGISTRO DO APLICATIVO NO PAINEL
================================================================================
Assim que sua conta for aprovada:

1. Acesse https://play.google.com/console
2. No canto superior direito, clique no botão azul: "+ Criar app".
3. Preencha os primeiros campos:
   - Nome do app: ${appName} (máximo 30 caracteres)
   - Idioma padrão: Português (Brasil) - pt-BR
   - Tipo de app: Aplicativo (selecione "Aplicativo", NÃO selecione "Jogo")
   - Gratuito ou Pago: Selecione "Gratuito"
     * DICA: Seu app deve ser marcado como Gratuito para qualquer pessoa
       poder instalar sem pagar na loja. Suas vendas de pacotes VIP, filmes
       e robôs são realizadas internamente via PIX ou liberação de senha.
4. Declarações:
   - Marque a caixa confirmando conformidade com as Políticas do Programa de
     Desenvolvedores do Google Play.
   - Marque a caixa aceitando as leis de exportação dos EUA.
5. Clique em "Criar app" no final da página.

================================================================================
FASE 3: PREENCHER A FICHA PRINCIPAL DA LOJA (TEXTOS E PRINTS)
================================================================================
No menu lateral esquerdo, vá em "Ficha principal da loja" (ou "Crescimento" ->
"Ficha da loja"):

1. Detalhes do Aplicativo:
   - Nome do app (até 30 caracteres):
     ${appName}

   - Breve descrição (até 80 caracteres):
     Filmes VIP em HD, Robô Trader IA, Robôs Inteligentes e Notícias de Macapá e AP.

   - Descrição completa (até 4.000 caracteres):
     (Veja o texto completo pronto para copiar na Seção 9 deste manual)

2. Recursos Gráficos Obrigatórios:
   a) Ícone do App:
      - Resolução: 512 x 512 pixels
      - Formato: PNG 32 bits com fundo transparente ou sólido
      - Tamanho máximo: 1 MB
   b) Imagem de Destaque (Feature Graphic / Banner):
      - Resolução: 1024 x 500 pixels
      - Formato: PNG ou JPEG
      - Tamanho máximo: 15 MB
      - Este banner aparece no topo da página do app na Play Store.
   c) Screenshots de Celular (Capturas de tela):
      - Mínimo de 2 capturas de tela (recomendado: 4 a 6 capturas).
      - Resolução recomendada: 1080 x 1920 pixels ou 1080 x 2400 pixels (9:16).
      - Formato: PNG ou JPEG.
      - Tire prints do app aberto mostrando:
        * Catálogo de filmes VIP em HD
        * Robô Trader IA operando com candles e Ferramenta R1
        * Robô Loteria Caixa IA com as probabilidades da Lotofácil
        * Painel interativo com Globo 3D e notícias
   d) Screenshots de Tablet de 7 e 10 polegadas (Opcional, mas recomendado).

================================================================================
FASE 4: CONFIGURAR CONTEÚDO, PRIVACIDADE E SEGURANÇA DE DADOS
================================================================================
No menu lateral esquerdo, desça até "Conteúdo do app" (App Content) e preencha
todos os itens obrigatórios:

1. Política de Privacidade:
   - Insira a URL: ${portalUrl}/politica-privacidade
   - Se o Google pedir um link direto, você pode hospedar o texto da política
     em uma página do seu domínio ou usar o link fornecido pelo Portal News AP.

2. Acesso ao App:
   - Selecione: "Algumas funcionalidades são restritas".
   - O Google exige que os revisores possam testar o app.
   - Forneça instruções para o revisor:
     * Usuário/E-mail de teste: google_review@portalnews-ap.com.br
     * Senha de liberação de teste: HISMILER (ou a senha cadastrada no seu painel)
     * Instruções: "Para testar, clique na opção de degustação ou digite a senha
       fornecida para liberar o catálogo completo de filmes e robôs."

3. Anúncios:
   - Selecione: "Não, meu app não contém anúncios" (a menos que você use AdMob).

4. Classificação de Conteúdo (Questionário IARC):
   - Clique em "Iniciar questionário".
   - Digite seu e-mail de desenvolvedor.
   - Categoria: "Notícias / Revista / Entretenimento / Utilitários".
   - Perguntas sobre violência, sexo, drogas: Responda "NÃO" para todas.
   - Perguntas sobre apostas com dinheiro real de azar: Responda "NÃO" (o app
     fornece análises matemáticas e estatísticas de loterias e gráficos).
   - O IARC gerará automaticamente a classificação "Livre" ou "12+".
   - Clique em "Salvar" e "Enviar classificação".

5. Público-Alvo:
   - Selecione: "18 anos ou mais".
   - Presença de crianças: "Não, o app não é voltado para crianças".

6. Apps de Notícias:
   - Selecione: "Sim, meu app é um aplicativo de notícias" (ou Não se focar em entretenimento).
   - Forneça as informações do Portal News AP como veículo de notícias local.

7. Segurança dos Dados (Data Safety Form):
   - Coleta de dados:
     * Nome, E-mail, Telefone/WhatsApp (fornecidos pelo usuário para cadastro
       e suporte).
     * Finalidade: "Funcionalidade do app", "Gerenciamento de contas".
     * Compartilhamento: Marque que NÃO compartilha dados com terceiros.
     * Criptografia: Marque "Sim, os dados são criptografados em trânsito (HTTPS)".
     * Exclusão de conta: Marque "Sim, o usuário pode solicitar a exclusão de seus dados".

================================================================================
FASE 5: GERAR O ARQUIVO .AAB (ANDROID APP BUNDLE ASSINADO)
================================================================================
O Google Play Store NÃO aceita mais o formato antigo .APK para novas publicações;
ele exige o formato moderno .AAB (Android App Bundle).

Você tem DUAS MANEIRAS extremamente simples de gerar o .AAB:

--------------------------------------------------------------------------------
MÉTODO A: USANDO O PWABUILDER (GRÁTIS • FEITO PELA MICROSOFT/GOOGLE • 3 MINUTOS)
--------------------------------------------------------------------------------
1. Acesse o site oficial:
   👉 https://www.pwabuilder.com

2. No campo de entrada, digite a URL do seu aplicativo:
   👉 ${portalUrl}

3. Clique no botão "Start".
   O PWABuilder analisará seu site e mostrará uma pontuação alta (PWA completo).

4. Clique no botão "Package For Stores" no canto superior direito.

5. Na opção "Google Play (Android)", clique em "Generate Package".

6. Preencha os campos técnicos:
   - Package ID: ${packageName}
   - App Name: ${appName}
   - Short Name: Portal News AP
   - Version Name: 1.0.0
   - Version Code: 1
   - Host: ${portalUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
   - Start URL: /
   - Theme Color: #0a0a0a
   - Background Color: #0a0a0a

7. Na seção "Signing Key" (Chave de Assinatura):
   - Se for a primeira vez, selecione: "Create a new signing key" (ou deixe o
     PWABuilder gerar automaticamente sua chave .keystore).
   - Guarde com segurança a senha da chave e o arquivo .zip gerado!

8. Clique no botão azul "Download Package".
   Ele baixará um arquivo compactado contendo exatamente o arquivo:
   👉 "app-release.aab" (ou "bundle.aab").

--------------------------------------------------------------------------------
MÉTODO B: USANDO O BUBBLEWRAP CLI DO GOOGLE (LINHA DE COMANDO)
--------------------------------------------------------------------------------
Se você ou um técnico preferir compilar via terminal:
1. Instale o NodeJS no computador.
2. No terminal (CMD ou PowerShell), instale o Bubblewrap:
   npm i -g @bubblewrap/cli
3. Baixe o pacote ZIP do projeto disponibilizado no menu do nosso app.
4. Extraia o ZIP em uma pasta e abra o terminal nela.
5. Digite:
   bubblewrap init --manifest=${portalUrl}/manifest.json
6. Digite:
   bubblewrap build
7. O arquivo assinado "app-release-signed.aab" será criado na pasta!

================================================================================
FASE 6: FAZER O UPLOAD DO .AAB NA FAIXA DE PRODUÇÃO
================================================================================
1. Volte ao Google Play Console (https://play.google.com/console).
2. Clique no seu aplicativo (${appName}).
3. No menu lateral esquerdo, role até a seção "Versão" e clique em "Produção".
4. No canto superior direito, clique em "Criar nova versão".
5. Na área "Pacotes de apps", clique em "Fazer upload" (ou arraste o arquivo).
6. Selecione o arquivo ".aab" que você baixou do PWABuilder.
7. O Google processará o arquivo e exibirá o código da versão (ex: 1 (1.0.0)).
8. No campo "Notas da versão", escreva:
   <pt-BR>
   Lançamento oficial do aplicativo Portal News AP Cine VIP.
   - Catálogo completo de Filmes VIP em alta definição
   - Robô Trader IA com análise gráfica em tempo real
   - Robô Loteria Caixa Inteligente
   - Notícias atualizadas de Macapá e região
   </pt-BR>
9. Clique em "Salvar como rascunho" ou "Avançar".
10. Revise eventuais alertas (avisos amarelos não impedem publicação, apenas
    erros vermelhos precisam ser corrigidos).

================================================================================
FASE 7: ETAPA DE TESTES (REQUISITO GOOGLE PLAY DE 2024 / 2026)
================================================================================
ATENÇÃO PARA CONTAS PESSOAIS (Pessoa Física):
Se a sua conta de desenvolvedor do Google foi criada como PESSOA FÍSICA após
novembro de 2023, o Google exige um teste fechado antes de liberar a produção:

1. Vá em "Teste fechado" no menu lateral.
2. Crie uma faixa de teste chamada "Alpha" ou "Fechado".
3. Adicione 20 e-mails de amigos, familiares ou clientes (contas @gmail.com).
4. Suba o arquivo .AAB nessa faixa de teste e clique em salvar.
5. Copie o link de teste e envie para essas 20 pessoas no WhatsApp.
6. Essas 20 pessoas precisam clicar no link, aceitar o teste e instalar o app
   no celular delas por 14 dias consecutivos.
7. Após os 14 dias, o Google Play Console liberará o botão:
   👉 "Solicitar acesso à Produção".

SE SUA CONTA FOR DE PESSOA JURÍDICA (EMPRESA / CNPJ):
Você PULA essa etapa! Pode publicar diretamente na faixa de "Produção" sem
precisar dos 20 testadores.

================================================================================
FASE 8: ENVIAR PARA ANÁLISE E PUBLICAÇÃO FINAL
================================================================================
1. Com todos os itens verdes no painel (Ficha da loja, Classificação, Segurança
   de Dados e Versão de Produção pronta):
2. Vá em "Visão geral da publicação" no menu lateral.
3. Clique no botão azul: "Enviar para análise".
4. O Google iniciará o processo de revisão humana e automatizada.
5. Tempo médio de análise:
   - Primeiro envio: de 24 a 72 horas (em feriados pode levar até 5 dias úteis).
6. Você receberá um e-mail do Google:
   🎉 "Seu app está aprovado e disponível no Google Play!"
7. Qualquer pessoa poderá pesquisar "${appName}" na barra de pesquisa da
   Play Store e instalar diretamente no celular!

================================================================================
FASE 9: TEXTOS PRONTOS PARA COPIAR E COLAR NA FICHA DA LOJA
================================================================================

--- COPIAR PARA: NOME DO APP (Máximo 30 caracteres) ---
${appName}

--- COPIAR PARA: BREVE DESCRIÇÃO (Máximo 80 caracteres) ---
Filmes VIP em HD, Robô Trader IA, Robôs Inteligentes e Notícias de Macapá e AP.

--- COPIAR PARA: DESCRIÇÃO COMPLETA (Até 4.000 caracteres) ---
Bem-vindo ao aplicativo oficial do Portal News AP Cine VIP!

O Portal News AP reúne em um único lugar o melhor do entretenimento digital, inteligência artificial, notícias e ferramentas exclusivas para você aproveitar no seu celular Android.

PRINCIPAIS RECURSOS DO APLICATIVO:

🎬 CATÁLOGO DE FILMES VIP EM ALTA DEFINIÇÃO:
- Mais de 500 títulos entre filmes de ação, aventura, drama, comédia, animação e clássicos do cinema.
- Player integrado com streaming de alta velocidade, sem travamentos.
- Pacotes especiais com lançamentos e produções exclusivas.

🤖 ROBÔS INTELIGENTES COM TECNOLOGIA AVANÇADA:
- Robô Trader IA: Análise gráfica de candlesticks em tempo real, confluência com Médias Móveis, Retração de Fibonacci e Ferramenta R1 Breakouts para acompanhar o mercado financeiro.
- Robô Loteria Caixa IA: Gerador de probabilidades matemáticas para a Lotofácil e Lotomania, baseando-se em números mais sorteados e estatísticas de frequência.
- Robô de Tráfego e Crescimento: Ferramentas de automação e engajamento para perfis sociais.

🌐 PORTAL NEWS AP - NOTÍCIAS EM TEMPO REAL:
- Cobertura completa dos acontecimentos de Macapá, Santana e de todo o estado do Amapá.
- Política, economia, polícia, cultura, esportes e utilidade pública.

🔒 SEGURANÇA E ACESSO PRIVADO:
- Sistema exclusivo de proteção com senha e cadastro de usuário.
- Atendimento direto e suporte humanizado via WhatsApp com o administrador.
- Conexão segura e criptografada para proteger seus dados.

Baixe agora mesmo e tenha em suas mãos o aplicativo completo do Portal News AP!

--------------------------------------------------------------------------------
SUPORTE E CONTATO DO ADMINISTRADOR:
Administrador: ${adminName}
WhatsApp: ${adminPhone}
E-mail: contato@portalnews-ap.com.br
Portal: ${portalUrl}
================================================================================
`;
}
