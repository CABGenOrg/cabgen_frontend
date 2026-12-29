export const legal = {
  FAQ: {
    title: "FAQ",
    subtitle: "Perguntas Frequentes",
    searchPlaceholder: "Buscar pergunta ou assunto...",
    noResults: "Nenhuma pergunta encontrada.",
    resultsCount: "{count} perguntas encontradas",
    resultsCountSg: "{count} pergunta encontrada",
    sections: [
      {
        heading: "Sobre a plataforma",
        items: [
          {
            question: "O que é o CABGen?",
            answer:
              "O CABGen (Clinical Applied Bacterial Genomics Analysis System) é uma aplicação web para armazenar, organizar, analisar e interpretar dados de sequenciamento de genomas bacterianos. Foi desenvolvido na Fiocruz com ferramentas de código aberto de forma simples mesmo para quem tem pouca experiência em bioinformática.",
          },
          {
            question: "Que tipo de dado posso analisar?",
            answer:
              "Isolados bacterianos de diferentes espécies e origens. Você pode enviar:\n- Reads pareadas (R1 e R2) em formato .fastq.gz, geradas em plataformas Illumina;\n- Contigs já montados em formato .fasta.",
          },
          {
            question: "Quais análises o CABGen realiza?",
            answer:
              "Qualidade das reads, estimativa de profundidade de cobertura do genoma, identificação de espécie, montagem de novo do genoma, avaliação da qualidade da montagem, anotação do genoma, tipagem MLST, busca de genes de resistência a antimicrobianos, de virulência e de plasmídeos, e detecção de mutações pontuais em genes específicos de resistência.",
          },
          {
            question: "Em quais espécies o MLST é realizado?",
            answer:
              "O MLST é realizado para todas as espécies que possuem esquema de tipagem cadastrado na base de dados do PubMLST. Quando o perfil de alelos ainda não estiver registrado na base, o resultado aparece como “Novo ST”.",
          },
          {
            question:
              "Como é organizada a informação sobre genes de resistência adquirida?",
            answer:
              "A classe de antimicrobianos à qual o gene confere resistência é determinada utilizando o banco de dados curado “Catálogo de Genes de Referência do NCBI”. A porcentagem apresentada corresponde à identidade nucleotídica entre a sequência identificada na amostra e a sequência de referência do alelo. Por exemplo, uma identidade de 100% com blaKPC-2, indica que a sequência identificada corresponde ao alelo blaKPC-2.",
          },
          {
            question:
              "Para quais espécies o CABGen detecta mutações pontuais?",
            answer:
              "Para K. pneumoniae, P. aeruginosa, A. baumannii e E. cloacae subsp. cloacae. Os resultados são divididos entre genes relacionados à resistência à polimixina e a outras classes de antimicrobianos.",
          },
          {
            question: "Como citar o CABGen em publicações científicas?",
            answer:
              "Ao utilizar o CABGen em artigos, relatórios ou trabalhos científicos, cite a publicação oficial da plataforma por meio do DOI:\nhttps://doi.org/10.3389/fmicb.2022.893474 (Frontiers in Microbiology, 2022).",
          },
        ],
      },
      {
        heading: "Cadastro e acesso",
        items: [
          {
            question: "Como obtenho acesso ao CABGen?",
            answer:
              "Solicite o cadastro pelo site. A solicitação é enviada à equipe administradora, que ativa seu cadastro e responde por e-mail.",
          },
          {
            question: "Os dados dos pacientes ficam expostos?",
            answer:
              "Não. O CABGen preza pela integridade, privacidade e confidencialidade dos dados e garante a confidencialidade das informações fornecidas por cada usuário. A plataforma não solicita dados de identificação direta do paciente, como nome. As amostras são identificadas por códigos únicos (número de sequência, “ID”), usados nas análises e na apresentação dos resultados. Os únicos dados do paciente que podem ser informados são sexo e data de nascimento, ambos opcionais. Quando preenchidos, ficam salvos no banco de dados e só podem ser vistos e editados pelo usuário que cadastrou a amostra e pelos administradores da plataforma.",
          },
          {
            question: "Esqueci minha senha. Como recupero o acesso?",
            answer:
              "Na tela de login, clique em “Esqueceu sua senha?”, abaixo do botão Continuar.\n1. Digite o e-mail associado à sua conta.\n2. Clique em Enviar Link de Redefinição.\n3. Abra o e-mail recebido e use o link para criar uma nova senha.\nSe o e-mail não chegar, verifique a caixa de spam e confirme que o endereço digitado é o mesmo do cadastro. Se o problema continuar, entre em contato com a equipe pelo ícone de e-mail no topo do site.",
          },
          {
            question:
              "Como altero meus dados, senha, e-mail ou idioma padrão?",
            answer:
              "No menu lateral da sua conta:\n- Minha Conta: atualize seus dados cadastrais (nome, usuário, país, instituição, cargo, interesse) e o idioma preferido para receber os e-mails da plataforma.\n- Segurança: altere sua senha (mínimo de 8 caracteres) ou solicite a troca do endereço de e-mail — a alteração de e-mail só é efetivada após confirmar o link enviado para o novo endereço.",
          },
          {
            question: "Posso excluir minha conta?",
            answer:
              "Sim. Em Segurança, utilize a opção Excluir Conta. Caso você faça parte da Rede Genômica, será necessário entrar em contato com a equipe administradora antes da exclusão para garantir a preservação dos dados de vigilância.",
          },
          {
            question:
              "Como entro em contato com o suporte ou acompanho uma solicitação?",
            answer:
              "Clique no ícone de e-mail no topo do site para acessar o formulário de Contato e envie sua dúvida ou relato. Após o envio, você receberá por e-mail um link exclusivo para acompanhar o ticket e responder diretamente à equipe.",
          },
        ],
      },
      {
        heading: "Cadastro de amostras",
        items: [
          {
            question: "Como cadastrar uma amostra individualmente?",
            answer:
              "No menu lateral, clique em Amostras.\n1. Clique em + Nova Amostra.\n2. Preencha os metadados na janela que abrir. Os campos com asterisco (*) são obrigatórios.\n3. Clique em Salvar.\nA amostra aparecerá na lista de Amostras.",
          },
          {
            question: "Quais metadados preciso informar?",
            answer:
              "Os campos do formulário são:\n- Obrigatórios: Código de Origem, Data de Coleta, Data da Corrida, Origem, Fonte da Amostra, Microrganismo, Sequenciador, Laboratório, Serviço de Saúde, Cidade, País, Número da Corrida e a pergunta sobre a rede genômica.\n- Opcionais: Gênero (Paciente) e Data de Nascimento (Paciente).",
          },
          {
            question:
              "O que significa a pergunta “Deseja incluir essa amostra na rede genômica?”",
            answer:
              "Marque Sim se:\n- a amostra faz parte da Rede Nacional de Vigilância Genômica de Bactérias Multirresistentes no Brasil; e/ou\n- você deseja que a amostra apareça no dashboard do site.\nAs amostras incluídas na rede contribuem para o monitoramento da resistência antimicrobiana no Brasil no dashboard de vigilância mensal, mas permanecem privadas: ninguém pode baixar seus arquivos de sequenciamento (FASTQ/FASTA) nem acessar seus dados completos. O código de origem e informações identificáveis (dados do paciente, usuário, laboratório e serviço de saúde) não aparecem — são exibidos apenas dados anonimizados de vigilância (ID interno, espécie, MLST, plasmídeos, genes de resistência, estado, material e ano). Marque Não se não quiser que a amostra seja incluída.",
          },
          {
            question: "Posso cadastrar várias amostras de uma vez?",
            answer:
              "Sim, usando a planilha modelo:\n1. Em Amostras, clique em Baixar template.\n2. Preencha a planilha com os metadados de cada amostra, uma por linha. As colunas com asterisco vermelho (*) são obrigatórias.\n3. Salve o arquivo.\n4. Volte a Amostras, clique em Enviar tabela e selecione a planilha.\nTodas as amostras da planilha aparecerão na seção Amostras. Depois, basta enviar as reads ou o arquivo FASTA das amostras.",
          },
          {
            question:
              "Algumas células da planilha têm uma lista suspensa. É normal?",
            answer:
              "Sim. Algumas colunas têm valores pré-definidos. Selecione uma opção da lista ou comece a digitar para filtrar. Caso não encontre a opção adequada, escolha “outros”.",
          },
          {
            question: "Posso editar ou excluir uma amostra cadastrada?",
            answer:
              "Sim. Na coluna Ações, use o ícone de lápis para editar e o de lixeira para excluir.",
          },
        ],
      },
      {
        heading: "Envio de sequências",
        items: [
          {
            question: "Como envio os arquivos de sequenciamento?",
            answer:
              "Em Amostras, localize a amostra.\n1. Na coluna Ações, clique no ícone de upload.\n2. Na janela Enviar Sequências, selecione:\n- FastQ1 e FastQ2 (R1 e R2), em .fastq.gz; ou\n- Fasta, em .fasta.\n3. Clique em Enviar Sequências.",
          },
          {
            question: "Preciso enviar R1 e R2 e também o FASTA?",
            answer:
              "Não. Envie ou as reads pareadas (R1 e R2) ou o FASTA com os contigs.",
          },
          {
            question:
              "Posso substituir arquivos de sequenciamento já enviados para uma amostra?",
            answer:
              "Sim. Localize a amostra em Amostras, clique novamente no ícone de upload na coluna Ações e envie os novos arquivos.",
          },
          {
            question: "Existe limite de tamanho para os arquivos FASTQ ou FASTA?",
            answer:
              "Sim. O limite total por requisição de envio é de 10 GB (10.240 MB). Na prática, isso corresponde a cerca de 5 GB por arquivo .fastq.gz ao enviar reads pareadas (R1 e R2 juntas), ou até 10 GB para um único arquivo .fasta.",
          },
        ],
      },
      {
        heading: "Análises",
        items: [
          {
            question: "Como realizo uma análise?",
            answer:
              "No menu lateral, clique em Análises.\n1. Clique em + Nova Análise.\n2. Na janela Criar Análise, escolha o Tipo de Análise.\n3. Em Amostra, selecione a amostra cadastrada e com as sequências já enviadas.\n4. Clique em Criar Análise.",
          },
          {
            question:
              "Qual a diferença entre os tipos de análise (Qualidade, Genômica e Completa)?",
            answer:
              "- Qualidade: controle de qualidade das reads com o FastQC, para avaliar se os dados têm problemas antes de seguir adiante. Só vai gerar arquivos FastQC.html como resultado.\n- Genômica: análise bioinformática do genoma (montagem, identificação de espécie, anotação, resistência, virulência, plasmídeos, MLST e mutações). Escolha essa opção caso tenha carregado arquivos no formato FASTA.\n- Completa: executa a análise de qualidade e a genômica juntas. Escolha essa opção caso tenha carregado arquivos no formato FASTQ.",
          },
          {
            question: "Posso analisar várias amostras ao mesmo tempo?",
            answer:
              "Sim. Em Análises, ao clicar em + Nova Análise, você pode criar análises individuais ou em lote (selecionando várias amostras de uma vez). Todas entram automaticamente na fila de processamento.",
          },
          {
            question: "Como acompanho o andamento?",
            answer:
              "Na seção Análises, a coluna Estado mostra o andamento. Quando a análise terminar, aparecerá Concluída. Após a conclusão das análises, enviaremos um e-mail avisando que a análise foi concluída. Os valores de status são: Pendente, Em execução, Falhou e Concluída.",
          },
          {
            question:
              "Como acompanho qual etapa da análise está rodando no momento?",
            answer:
              "Enquanto houver análises com status Em execução, a coluna Etapa aparece automaticamente na tabela de Análises indicando qual etapa do pipeline está sendo executada. A tabela também atualiza o status automaticamente, sem precisar recarregar a página.",
          },
          {
            question: "O que fazer se uma análise aparecer com status “Falhou”?",
            answer:
              "Abra os detalhes da análise para conferir a mensagem de erro exibida no topo. Verifique se os arquivos enviados estão íntegros e no formato correto (em caso de reads FASTQ, você pode executar primeiro uma análise do tipo Qualidade/FastQC). Se o erro persistir, entre em contato com o suporte pelo ícone de e-mail no topo do site informando o código da amostra.",
          },
          {
            question: "Como funciona a identificação de espécie?",
            answer:
              "O sistema usa o arquivo de contigs montados como entrada para o programa Kraken2 e, para os complexos A. baumannii-calcoaceticus, E. cloacae e K. pneumoniae, confirma a espécie e subespécie com o FastANI.",
          },
          {
            question: "Por que apareceram duas espécies no resultado?",
            answer:
              "Quando a contaminação estimada é maior que 5%, o CABGen mostra as duas espécies mais representativas, com o número de reads atribuído a cada uma. Isso indica uma possível amostra mista ou contaminada e deve ser avaliado com cuidado.",
          },
        ],
      },
      {
        heading: "Resultados e downloads",
        items: [
          {
            question: "Como visualizo os resultados?",
            answer:
              "Em Análises, quando o status estiver Concluída, clique no nome da amostra ou no ícone de olho na coluna Ações para abrir a página com todos os resultados. Dentro da página de resultados, clicar no nome da amostra no título abre uma janela com os metadados completos dela.",
          },
          {
            question: "O que aparece na página de resultados?",
            answer:
              "- FastQC: links para os relatórios de qualidade das reads (FastQC 1 e FastQC 2).\n- Genômica: completude, N50, tamanho do genoma, contigs, cobertura e contaminação.\n- Espécies: espécie identificada, espécie secundária e MLST.\n- Virulência e resistência: genes de resistência adquirida, mutações associadas à polimixina, outras mutações, plasmídeos e fatores de virulência.\n- Versões das Ferramentas: programas executados no pipeline e suas respectivas versões.\n- Versões dos Bancos de Dados: bancos utilizados naquela execução e suas respectivas versões.",
          },
          {
            question:
              "Onde vejo as versões dos programas e bancos de dados utilizados em uma análise?",
            answer:
              "Ao final da página de resultados de cada análise, ficam as seções Versões das Ferramentas e Versões dos Bancos de Dados, listando exatamente as versões usadas naquela execução — essencial para garantir a rastreabilidade e a reprodutibilidade dos resultados.",
          },
          {
            question:
              "Como baixar os resultados completos de uma análise (ZIP)?",
            answer:
              "Na página de detalhes de uma análise com status Concluída, clique no botão Descarregar Resultados (no topo direito) para baixar o arquivo .zip com todos os arquivos gerados.",
          },
          {
            question:
              "Como exportar resultados de várias análises em tabela (TSV)?",
            answer:
              "Na tabela de Análises, marque as caixas de seleção das análises com status Concluída (até 50 por vez) e clique em Baixar TSV. Análises do tipo Qualidade (FastQC) geram apenas relatórios HTML/ZIP e não podem ser selecionadas para exportação em TSV.",
          },
          {
            question:
              "Como usar os filtros e alertas de resistência adquirida (Carbapenemase, ESBL e confiança de alelo)?",
            answer:
              "No card de Resistência Adquirida, a plataforma destaca automaticamente alertas clínicos (como Carbapenemase e ESBL), exibe o resumo de genes e classes afetadas e permite alternar entre as visualizações Por Classe e Tabela. Você também pode buscar por gene ou antimicrobiano e filtrar pela confiança do alelo (Todas, 100% ou < 100%).",
          },
        ],
      },
    ],
  },
  TermsOfUse: {
    title: "Termos de Uso",
    subtitle: "CABGen – Fiocruz",
    sections: [
      {
        heading: "1. Apresentação e Aceitação",
        paragraphs: [
          "O CABGen é uma plataforma digital desenvolvida no âmbito da Fundação Oswaldo Cruz (Fiocruz) para apoio à pesquisa científica e à vigilância em saúde. Ao acessar, cadastrar-se ou utilizar o CABGen, o usuário declara concordar expressamente com os presentes Termos de Uso e com a Política de Privacidade da plataforma. Caso não concorde com qualquer condição, o uso do sistema deve ser interrompido imediatamente.",
        ],
      },
      {
        heading: "2. Natureza da Ferramenta e Uso Científico",
        paragraphs: [
          "O CABGen é disponibilizado como uma ferramenta computacional de suporte analítico e técnico para pesquisadores, profissionais de saúde e instituições autorizadas.",
          "Os resultados gerados pelas análises automatizadas têm caráter de suporte à pesquisa e à vigilância, cabendo aos usuários a validação técnico-científica final das informações obtidas.",
          "O usuário mantém a titularidade dos dados enviados e concede ao CABGen autorização para processamento analítico.",
        ],
      },
      {
        heading: "3. Propriedade Intelectual e Créditos",
        paragraphs: [
          "Todo o código-fonte próprio, design, logotipos, marcas institucionais e estruturas de dados desenvolvidos para o CABGen pertencem à Fiocruz, sendo protegidos pelas leis de propriedade intelectual aplicáveis.",
          "Créditos de mídia: Fotografias, ilustrações e demais recursos visuais utilizados na plataforma contam com autorização de uso concedida por seus respectivos titulares. A imagem da personagem Teri, da obra Confissões de uma bactéria, é utilizada mediante autorização concedida pela Dra. Ana Paula D’Alincourt Carvalho Assef. Os direitos autorais das imagens permanecem pertencentes aos seus respectivos titulares, sendo vedada a reutilização ou reprodução desses elementos gráficos fora do contexto da plataforma CABGen sem prévia autorização dos titulares dos direitos.",
        ],
      },
      {
        heading: "4. Conduta do Usuário e Segurança da Informação",
        paragraphs: ["O usuário se compromete a:"],
        items: [
          "Utilizar a plataforma exclusivamente para fins lícitos, acadêmicos, científicos ou institucionais.",
          "Manter a confidencialidade de suas credenciais de acesso (login e senha), não as compartilhando com terceiros.",
          "Abster-se de tentar burlar mecanismos de segurança, sobrecarregar a infraestrutura da plataforma ou utilizar scripts automatizados não autorizados (como web scraping malicioso).",
        ],
      },
      {
        heading: "5. Limitação de Responsabilidade",
        paragraphs: [
          "A Fiocruz empenha-se para manter o CABGen funcional e seguro, mas não garante que o sistema operará sem interrupções, falhas ou erros pontuais.",
          "A instituição não se responsabiliza por danos diretos ou indiretos decorrentes do uso inadequado da ferramenta, de falhas de conectividade do usuário ou de interpretações incorretas dos resultados analíticos gerados.",
        ],
      },
      {
        heading: "6. Alterações nos Termos",
        paragraphs: [
          "Estes Termos de Uso poderão ser atualizados periodicamente para refletir melhorias no sistema ou exigências legais. A continuidade do uso após as alterações implica aceitação da nova versão.",
        ],
      },
      {
        heading: "7. Legislação Aplicável e Foro",
        paragraphs: [
          "Estes termos são regidos pelas leis da República Federativa do Brasil. Quaisquer litígios decorrentes de sua aplicação serão submetidos ao Foro da Justiça Federal – Seção Judiciária do Rio de Janeiro.",
        ],
      },
    ],
    privacyHint: "Conheça também a Política de Privacidade:",
    privacyLink: "Política de Privacidade",
  },
  PrivacyPolicy: {
    title: "Política de Privacidade",
    subtitle: "CABGen – Fiocruz",
    sections: [
      {
        heading: "1. Compromisso com a Privacidade",
        paragraphs: [
          "A Fiocruz valoriza a privacidade e a proteção dos dados pessoais de seus usuários, em conformidade com a Lei Geral de Proteção de Dados (LGPD – Lei nº 13.709/2018). Esta Política de Privacidade descreve quais informações são coletadas no CABGen, como são tratadas e quais são os direitos dos usuários.",
        ],
      },
      {
        heading: "2. Dados Coletados",
        paragraphs: ["Para o funcionamento e controle de acesso do CABGen, podemos coletar:"],
        items: [
          "Dados Cadastrais: Nome, e-mail institucional, instituição de vínculo e credenciais de acesso fornecidas no momento do cadastro ou autenticação.",
          "Dados de Navegação e Logs: Endereço IP, registros de acesso (data e hora), tipo de navegador e páginas visitadas, utilizados estritamente para fins de segurança da informação e auditoria técnica.",
          "Dados de Pesquisa: Sequências genômicas, metadados ou arquivos submetidos pelo usuário para processamento analítico (quando aplicável ao escopo da ferramenta).",
          "Cookies técnicos: AccessCookie e RefreshCookie (autenticação) e NEXT_LOCALE (preferência de idioma).",
        ],
      },
      {
        heading: "3. Finalidade do Tratamento dos Dados",
        paragraphs: ["Os dados coletados são utilizados exclusivamente para:"],
        items: [
          "Autenticar o acesso do usuário e gerenciar permissões na plataforma.",
          "Prestar suporte técnico e viabilizar a comunicação institucional com os pesquisadores.",
          "Garantir a segurança da infraestrutura de tecnologia da informação.",
          "Realizar análises agregadas de uso, quando aplicável, para melhoria contínua dos serviços.",
        ],
      },
      {
        heading: "4. Compartilhamento de Informações",
        paragraphs: [
          "Os dados pessoais dos usuários não são comercializados, cedidos ou compartilhados com terceiros para fins comerciais ou publicitários. O compartilhamento poderá ocorrer apenas:",
        ],
        items: [
          "Entre a equipe técnica autorizada da Fiocruz responsável pela manutenção do projeto.",
          "Por determinação legal, ordem judicial ou requisição de autoridades competentes.",
        ],
      },
      {
        heading: "5. Segurança da Informação",
        paragraphs: [
          "A Fiocruz adota salvaguardas técnicas, administrativas e de segurança da informação compatíveis com os padrões da administração pública federal para proteger os dados contra acessos não autorizados, perda, alteração ou vazamento.",
        ],
      },
      {
        heading: "6. Direitos dos Titulares (LGPD)",
        paragraphs: ["Conforme a LGPD, o usuário tem direito a solicitar a qualquer momento:"],
        items: [
          "A confirmação da existência de tratamento de seus dados.",
          "O acesso aos dados cadastrados.",
          "A correção de dados incompletos, inexatos ou desatualizados.",
          "A exclusão de dados pessoais (observadas as obrigações legais de guarda documental da instituição).",
        ],
      },
      {
        heading: "7. Contato",
        paragraphs: [
          "Para dúvidas, solicitações ou exercício de direitos relacionados a esta Política de Privacidade, entre em contato com a equipe gestora do CABGen através do formulário de contato da plataforma.",
        ],
      },
    ],
    contactHint: "Tem dúvidas ou quer exercer algum direito?",
    contactLink: "Contato",
  },
};
