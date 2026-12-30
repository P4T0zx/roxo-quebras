// ============================================================
//  CONFIGURAÇÕES DO ROXO  —  edite aqui, salve e aperte Ctrl+F5
// ============================================================
window.ROXO_CONFIG = {
  // Nome que aparece na janela do app
  nomeApp: 'Roxo • Quebras e Perdas',

  // Categorias (setores) disponíveis ao cadastrar produtos e lançar quebras.
  // Para criar uma nova, é só acrescentar o nome na lista.
  setores: ['Hortifrúti', 'Padaria', 'Açougue', 'Manipulação', 'Atacado'],

  // Quantas linhas aparecem por página na planilha (o restante rola dentro da tabela)
  porPagina: 20,

  // Anos que aparecem no filtro "Filtrar por Ano" (a partir do ano atual)
  anosAtras: 4,
  anosFrente: 3,

  // Logo do mercado, exibido no centro da tela de login.
  // Coloque o arquivo (ex.: logo.png) na pasta "public" e escreva o nome aqui.
  logo: 'icon.png',
  nomeLoja: 'Roxo Centro de Compras',

  // Decoração festiva da tela de login. false = sempre o visual roxo padrão.
  festivos: true,
  // Para testar um tema: 'natal', 'anonovo', 'carnaval', 'pascoa', 'maes', 'namorados',
  // 'junina', 'pais', 'independencia', 'criancas', 'halloween'. Deixe null no uso normal.
  // (Também dá para testar abrindo http://localhost:3000/#tema=natal no navegador.)
  temaFixo: null,
  // Períodos de cada tema (MM-DD). Carnaval e Páscoa são calculados todo ano sozinhos
  // (dias antes/depois da Páscoa) e Dia das Mães/Pais usam "n-ésimo domingo do mês".
  periodos: {
    anonovo:       { de: '12-26', ate: '01-05' },
    carnaval:      { pascoa: [-58, -46] },
    pascoa:        { pascoa: [-21, 0] },
    maes:          { domingo: [5, 2], dias: 10 },
    namorados:     { de: '06-01', ate: '06-12' },
    junina:        { de: '06-13', ate: '07-05' },
    pais:          { domingo: [8, 2], dias: 10 },
    independencia: { de: '09-01', ate: '09-07' },
    criancas:      { de: '10-01', ate: '10-12' },
    halloween:     { de: '10-24', ate: '10-31' },
    natal:         { de: '12-01', ate: '12-25' }
  },

  // Cores principais (qualquer código hexadecimal)
  cores: {
    fundo: '#121214',
    card: '#1a1a1d',
    texto: '#ededf0',
    roxo: '#8b5cf6',
    vermelho: '#f05252',
    verde: '#22b58a'
  }
};
