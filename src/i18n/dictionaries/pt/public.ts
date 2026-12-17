export const publicDict = {
  Home: {
    Banner: {
      bannerTitle: "CABGen: Genômica Bacteriana Aplicada à Clínica",
    },
    CabgenDescription: {
      description:
        "Plataforma digital que integra ferramentas para análise de dados de sequenciamento genômico de bactérias, capaz de organizar, armazenar e disponibilizar os resultados obtidos através de formas eficientes de visualização.",
      articleBtn: "Artigo",
    },
    Statistics: {
      sectionTitle: "CABGen em números:",
      sectionSubtitle: "Estatística e Impacto",
      sectionDescription:
        "Desde o seu lançamento, o CABGen tem atraído interesse crescente, com um número relevante de genomas submetidos, abordando uma variedade de espécies bacterianas. Diversos genes de resistência adquirida já foram identificados. O CABGen já recebeu contribuições de diferentes países, refletindo sua natureza colaborativa e global. Essas estatísticas preliminares destacam o potencial do CABGen para impulsionar avanços na pesquisa genômica e na saúde pública, fornecendo uma base sólida para futuras descobertas.",
      loginBtn: "Começar",
    },
    BoxInfo: {
      samplesInfoSg: "amostra submetida",
      samplesInfoPl: "amostras submetidas",
      speciesInfoSg: "espécie analisada",
      speciesInfoPl: "espécies analisadas",
      genesInfoSg: "gene de resistência detectado",
      genesInfoPl: "genes de resistência detectados",
      countriesInfoSg: "país submissor",
      countriesInfoPl: "países submissores",
    },
    GenomicSurveillance: {
      sectionTitle: "REDE NACIONAL DE VIGILÂNCIA GENÔMICA DE",
      sectionSubtitle: "BACTÉRIAS MULTIRRESISTENTES NO BRASIL",
      sectionDescription:
        "Rede que integra laboratórios brasileiros para realização de sequenciamento genômico de bactérias produtoras de carbapenemases para obtenção de informações relevantes para o controle da disseminação desses microrganismos.",
      learMoreBtn: "Saiba mais",
    },
    AntimicrobialResistance: {
      sectionTitle: "O que é",
      sectionSubtitle: "Resistência Antimicrobiana",
      sectionDescription:
        "A resistência antimicrobiana (RAM) representa uma ameaça global à eficácia dos tratamentos para infecções causadas por microrganismos como vírus, bactérias, fungos e parasitas. Essa resistência surge quando esses microrganismos sofrem mutações ou adquirem novos genes que os tornam resistentes ao tratamento. Patógenos bacterianos prevalentes em hospitais apresentam taxas preocupantes de resistência, prolongando as infecções, aumentando o risco de propagação e os custos hospitalares. Esse cenário exige ação conjunta de todos os setores da sociedade e do governo. A RAM não reconhece fronteiras e afeta não apenas a saúde humana, mas também a saúde animal, a produtividade agrícola e a segurança alimentar.",
      omsBtn: "OMS",
      nationalPlanBtn: "Plano Nacional",
      confessionsOfABacteriaBtn: "Série Didática",
    },
    Financiers: {
      sectionTitle: "Financiadores",
    },
  },
  Network: {
    title: "Rede",
    Description: {
      firstParagraph:
        "A rede reúne especialistas em resistência antimicrobiana (RAM) e bioinformática de diferentes unidades da Fiocruz, LACEN e CGLAB-MS, tendo como foco principal a estruturação, capacitação, análise e interpretação de dados de sequenciamento total de genomas de bactérias multirresistentes. Essa iniciativa permitirá a compreensão mais profunda sobre o cenário da RAM no Brasil, com a intenção de garantir agilidade para futuras ações no controle da disseminação desses microrganismos.",
      secondParagraph:
        "Cada laboratório participante da rede realiza o sequenciamento de forma independente, e as análises dos dados gerados são padronizadas e automatizadas através do CABGen. As informações geradas pelos integrantes da rede estão disponíveis de forma visual e interativa no CABGen, permitindo a comunicação dos resultados para a comunidade científica e profissionais da saúde.",
      thirdParagraphFirstPart:
        "O foco inicial da rede é o estudo das espécies de bacilos gram-negativos multirresistentes",
      thirdParagraphSecondPart:
        "Pseudomonas aeruginosa, Acinetobacter baumannni e Klebsiella pneumoniae",
      thirdParagraphThirdPart:
        ", produtores de carbapenemases. Essas amostras são incluídas na Coleção de Culturas de Bactérias de Origem Hospitalar (CCBH/IOC - WDCM 947), para preservação das culturas bacterianas. Além disso, os dados genômicos ficam protegidos em um servidor próprio hospedado na Fiocruz/RJ, em uma sala cofre certificada segundo a NBR 15247. A rede está aberta para formalização de novos parceiros. Caso tenho interesse entrar em contato.",
      contactBtn: "Contato",
      dashboardBtn: "Dashboard",
    },
    Map: {
      sectionTitle: "Integrantes Atuais",
    },
  },
  Dashboard: {
    sectionTitle: "Dados da Rede Genômica",
    subtitle:
      "Vigilância genômica da resistência antimicrobiana no Brasil: distribuição geográfica, perfil clonal e mecanismos de resistência.",
    sections: {
      geographic: "Distribuição Geográfica",
      taxonomic: "Panorama Taxonômico e Temporal",
      resistance: "Resistência Antimicrobiana (RAM)",
      clonesAndContext: "Clones de Alto Risco, Plasmídeos e Contexto Clínico",
      catalog: "Catálogo Completo dos Dados",
    },
    scope: {
      title: "Abrangência das amostras exibidas",
      allLabel: "Todas",
      allStatesLabel: "Todos os estados",
      byStateLabel: "Por estado",
      brazilLabel: "Brasil",
      outsideBrazilLabel: "Fora do Brasil (Outro)",
      brazilOnlyBadge: "Somente Brasil no mapa",
      allSamplesNote:
        "Os gráficos e a tabela consideram todas as amostras; apenas o mapa abaixo restringe-se aos estados brasileiros.",
    },
    totals: {
      samples: "Amostras",
      species: "Espécies",
      states: "Estados",
      genes: "Genes de resistência",
      sequenceTypes: "Tipos de sequência (ST)",
      plasmids: "Tipos de plasmídeo",
      carbapenemaseRate: "Positivas para carbapenemase",
      mdrRate: "Multirresistência (≥ 3 classes)",
      coProducers: "Coprodutoras de carbapenemases",
    },
    classes: {
      carbapenemases: "Carbapenemases",
      oxa51_like: "OXA-51-like",
      fluoroquinolones: "Fluoroquinolonas",
      sulfonamides: "Sulfonamidas",
      aminoglycosides: "Aminoglicosídeos",
      esbl: "ESBL",
    },
    map: {
      title: "Distribuição por Estado (UF)",
      description:
        "Bolhas proporcionais ao total de amostras por estado; selecione um estado para ver espécie e carbapenemase predominantes.",
      ariaLabel: "Mapa do Brasil com bolhas proporcionais de amostras por estado",
      rankingTitle: "Ranking por Estado",
      outsideBrazil: "Outros (fora do Brasil)",
      noStateSamples: "Sem amostras geolocalizadas por estado.",
      selectedTitle: "Detalhe do Estado",
      selectHint: "Selecione um estado no mapa ou na lista ao lado.",
      samplesLabel: "amostras",
      carbapenemaseRate: "Taxa de carbapenemase",
      topSpecies: "Espécie principal",
      topCarbapenemase: "Carbapenemase principal",
      none: "Nenhuma",
      legendLow: "Menor volume",
      legendHigh: "Maior volume",
    },
    count: "Amostras",
    others: "Outras",
    species: {
      title: "Espécies",
      description:
        "Espécies bacterianas identificadas, da mais para a menos frequente.",
    },
    year: {
      title: "Amostras por ano",
      description:
        "Número de amostras por ano de coleta, separadas pelas cinco espécies mais frequentes.",
    },
    resistanceByClass: {
      title: "Prevalência por Classe de Resistência",
      description:
        "Número de amostras positivas para pelo menos um gene em cada classe avaliada.",
    },
    topGenes: {
      title: "Genes de Resistência Mais Frequentes",
      description:
        "Top 15 genes detectados em amostras distintas, coloridos pela classe de antimicrobiano.",
    },
    heatmap: {
      title: "Matriz Espécie × Classe de Resistência",
      description:
        "Percentual de amostras positivas por espécie em cada classe para orientar terapia empírica e alertas.",
      speciesHeader: "Espécie",
      samplesShort: "amostras",
    },
    carbapenemaseTrend: {
      title: "Famílias de Carbapenemases por Ano",
      description:
        "Evolução temporal das principais famílias (KPC, NDM, OXA, VIM) detectadas na rede.",
    },
    coResistance: {
      title: "Acúmulo de Classes por Amostra",
      description:
        "Distribuição de amostras pelo número de classes de resistência acumuladas simultaneamente.",
      classUnitSg: "classe",
      classUnitPl: "classes",
    },
    mlst: {
      title: "Clones de Alto Risco (Espécie × ST)",
      description:
        "Principais Sequence Types identificados por espécie para rastrear expansão clonal.",
      newStBadge: "Novos perfis (New ST)",
    },
    plasmids: {
      title: "Replicons de Plasmídeos",
      description:
        "Replicons mais comuns associados à disseminação horizontal de genes de resistência.",
    },
    materials: {
      title: "Distribuição por Material Biológico",
      description:
        "Sítios anatômicos e materiais clínicos coletados para diferenciar infecção invasiva de colonização.",
      carbapenemasePct: "carbapenemase",
    },
    catalog: {
      title: "Consulta Completa por Categoria",
      description:
        "Busque e ordene todos os registros agregados, incluindo ocorrências raras fora do Top 15.",
      searchPlaceholder: "Buscar na aba atual...",
      samplesSearchPlaceholder: "Ex.: goias kpc-2 ou klebsiella st258...",
      clearSearch: "Limpar busca",
      noResults: "Nenhum registro encontrado para a busca informada.",
      tabs: {
        samples: "Amostras",
        species: "Espécies",
        genes: "Genes de Resistência",
        mlst: "MLST",
        plasmids: "Plasmídeos",
        speciesByState: "Espécie × Estado",
      },
      columns: {
        species: "Espécie",
        gene: "Gene",
        resistanceClass: "Classe",
        st: "ST",
        replicon: "Replicon",
        state: "Estado",
        samples: "Amostras",
        year: "Ano",
        material: "Material",
        carbapenemases: "Carbapenemases",
        otherResistance: "Outras Resistências",
        plasmids: "Plasmídeos",
        none: "—",
        percentage: "%",
      },
      pagination: {
        showing: "Exibindo",
        of: "de",
        previous: "Anterior",
        next: "Próxima",
        page: "Página",
      },
    },
    empty: {
      title: "Sem dados disponíveis",
      description: "Ainda não há amostras para exibir no dashboard.",
    },
  },
  About: {
    title: "Sobre",
    CabgenMission: {
      sectionTitle: "Entenda o ",
      sectionSubtitle: "Missão e Propósito",
      sectionDescriptionFirstParagraph:
        "O CABGen surge como uma solução para os desafios enfrentados diante do aumento exponencial de dados gerados pelo sequenciamento genômico de bactérias resistentes aos antimicrobianos (RAM). Em resposta à urgência em combater a RAM e preencher a lacuna entre a geração e análise de dados genômicos, o CABGen oferece funcionalidades essenciais, como identificação de espécie, detecção de genes e mutações relacionadas à resistências, atribuição de um perfil clonal e a verificação da existência de plasmídeos. Essas ferramentas simplificam e aprimoram a análise e interpretação de dados biológicos, fornecendo insights valiosos para aplicações clínicas.",
      sectionDescriptionSecondParagraph:
        "Ademais, o sistema está em constante evolução para atender às demandas crescentes, com planos para a instalação de um novo servidor que permitirá até 60 análises em paralelo, além de um armazenamento robusto capaz de suportar até 120 mil amostras. A segurança do CABGen é garantida tanto pelo firewall da rede do Programa de Computação Científica (PROCC) quanto pelas rigorosas políticas de segurança da FioCruz.",
      articleBtn: "Artigo",
    },
    CabgenPipeline: {
      sectionTitle: "Por dentro do ",
    },
    CabgenResults: {
      sectionTitle: "Resultados do ",
    },
    Team: {
      sectionTitle: "Conheça nossos profissionais",
      roleAnaPaula:
        "Responsável por coordenar o projeto, analisar os resultados fenotípicos, moleculares e de sequenciamento e enviar os resultados para o sistema Gerenciamento de Ambiente de Laboratório (GAL).",
      roleFabricio:
        "Responsável por gerenciar a utilização do servidor da Fiocruz para montagem de genomas e o desenvolvimento do banco de dados para disponibilização de genomas.",
      roleFelicita:
        "Responsável por atuar como pesquisadora, com experiência em biologia computacional e genômica, em cooperação internacional entre a Fundação Oswaldo Cruz e o Focem-Mercosul – Paraguai.",
      roleMelise:
        "Responsável por atuar no desenvolvimento técnico-científico da plataforma CABGen, com experiência em genômica bacteriana e computação científica.",
      roleNicolas:
        "Responsável pela nova versão do CABGen, incluindo arquitetura, desenvolvimento e manutenção contínua.",
      roleDaiana:
        "Responsável por contribuir no suporte técnico, na curadoria de dados e no aprimoramento da plataforma CABGen, atuando em bioinformática e genômica bacteriana.",
      roleRodolpho: "Responsável por atuar como pesquisador da UERJ.",
      roleClaudio:
        "Responsável por gerenciar as atividades laboratoriais do LAPIH, liofilização e armazenamento de amostras bacterianas.",
    },
    AboutContact: {
      sectionTitle: "Deseja saber mais? Fale conosco!",
      sectionDescription:
        "Se surgir alguma dúvida, estamos aqui para ajudar. Visite nossa página de contato para aprender a usar a nossa ferramenta. Preencha o formulário ou entre em contato por e-mail.",
      contactBtn: "Contato",
    },
  },
  Contact: {
    title: "Contato",
    formSubtitle: "Por favor, deixe sua mensagem, dúvida ou sugestão.",
    nameField: "Nome",
    nameFieldValidation: "O nome é obrigatório.",
    emailField: "E-mail",
    emailFieldValidationNull: "O e-mail é obrigatório",
    emailFieldValidationValid: "Insira um e-mail válido.",
    institutionField: "Instituição",
    institutionFieldValidation: "A instituição é obrigatória.",
    subjectField: "Assunto",
    subjectFieldValidation: "O assunto é obrigatório.",
    messageField: "Mensagem",
    messageFieldValidation: "A mensagem é obrigatória.",
    sendBtn: "Enviar",
    successMessage: "Mensagem enviada com sucesso.",
  },
  Login: {
    title: "Login",
    usernameField: "Nome de Usuário",
    usernameFieldValidation: "O nome de usuário é obrigatório.",
    passwordField: "Senha",
    passwordFieldValidation: "A senha é obrigatória.",
    loginBtn: "Continuar",
    formFooter1: "Não possui conta? ",
    formFooter2: "Cadastre-se.",
    forgotPassword: "Esqueceu sua senha?",
  },
  ForgotPassword: {
    title: "Esqueceu a Senha",
    description:
      "Digite o e-mail associado à sua conta e enviaremos um link para redefinir sua senha.",
    emailField: "E-mail",
    emailFieldValidation: "Insira um e-mail válido.",
    button: "Enviar Link de Redefinição",
    success:
      "Se existir uma conta com esse e-mail, um link de redefinição de senha foi enviado. Verifique sua caixa de entrada.",
    backToLogin: "Voltar ao Login",
  },
  ResetPassword: {
    title: "Redefinir Senha",
    description: "Digite sua nova senha abaixo.",
    newPasswordField: "Nova Senha",
    newPasswordFieldValidationMinimum:
      "A senha precisa de pelo menos 8 caracteres.",
    confirmPasswordField: "Confirme a Senha",
    confirmPasswordFieldValidation: "A confirmação de senha é obrigatória.",
    bothPasswordFieldsValidation: "As senhas não são iguais.",
    button: "Redefinir Senha",
    success: "Senha redefinida com sucesso. Agora você pode entrar.",
    invalidToken:
      "Link de redefinição inválido ou expirado. Solicite um novo.",
    backToLogin: "Voltar ao Login",
  },
  Register: {
    title: "Cadastro",
    nameField: "Nome",
    nameFieldValidation: "O nome é obrigatório.",
    countryField: "País",
    countryFieldLabel: "Selecione um País",
    countryFieldValidation: "O país é obrigatório.",
    usernameField: "Nome de Usuário",
    usernameFieldValidation: "O nome de usuário é obrigatório.",
    interestField: "Interesse",
    institutionField: "Instituição",
    roleField: "Cargo",
    networkField: "Faz parte da rede genômica?",
    networkYes: "Sim",
    networkNo: "Não",
    networkHint:
      "A rede reúne unidades da Fiocruz, LACEN e CGLAB-MS que sequenciam de forma independente, com análises padronizadas pelo CABGen.",
    networkFieldValidation: "Responda se faz parte da rede genômica.",
    emailField: "E-mail",
    emailFieldValidationNull: "O e-mail é obrigatório",
    emailFieldValidationValid: "Insira um e-mail válido.",
    confirmEmailField: "Confirme o e-mail",
    confirmEmailFieldValidationNull: "A confirmação de e-mail é obrigatória.",
    confirmEmailFieldValidationValid: "Insira um e-mail válido.",
    passwordField: "Senha",
    passwordFieldValidationNull: "A senha é obrigatória.",
    passwordFieldValidationMinimum:
      "A senha precisa de pelo menos 8 caracteres.",
    confirmPasswordField: "Confirme a senha",
    confirmPasswordFieldValidation: "A confirmação de senha é obrigatória.",
    bothEmailFieldsValidation: "Os e-mails não são iguais.",
    bothPasswordFieldsValidation: "As senhas não são iguais.",
    registerBtn: "Continuar",
    success: "Cadastro realizado com sucesso.",
    formFooter1: "Já possui conta? ",
    formFooter2: "Faça login.",
  },
  PublicTicket: {
    title: "Atendimento de Chamado",
    originalMessage: "Mensagem original",
    messages: "Mensagens",
    noMessages: "Nenhuma resposta até o momento.",
    replyLabel: "Nova resposta",
    replyPlaceholder: "Escreva sua mensagem para a equipe...",
    sendReply: "Enviar resposta",
    sending: "Enviando...",
    replySuccess: "Resposta enviada com sucesso.",
    resolvedNotice: "Este chamado foi resolvido e não aceita novas mensagens.",
    notFoundError: "Chamado não encontrado ou link inválido.",
    backToContact: "Ir para Contato",
    statusValues: {
      OPEN: "Aberto",
      IN_PROGRESS: "Em Andamento",
      RESOLVED: "Resolvido",
    },
    validation: {
      minLength: "A mensagem deve ter pelo menos 2 caracteres.",
      maxLength: "A mensagem deve ter no máximo 5.000 caracteres.",
    },
  },
};
