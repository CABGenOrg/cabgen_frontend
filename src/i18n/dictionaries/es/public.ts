export const publicDict = {
  Home: {
    Banner: {
      bannerTitle: "CABGen: Genómica Bacteriana Aplicada a la Clínica",
    },
    CabgenDescription: {
      description:
        "Plataforma digital que integra herramientas para el análisis de datos de secuenciación genómica bacteriana, capaz de organizar, almacenar y proporcionar resultados obtenidos a través de formas eficientes de visualización.",
      articleBtn: "Artículo",
    },
    Statistics: {
      sectionTitle: "CABGen en Números:",
      sectionSubtitle: "Estadística e Impacto",
      sectionDescription:
        "Desde su lanzamiento, CABGen ha atraído un interés creciente, con un número significativo de genomas enviados, abordando una variedad de especies bacterianas. Varios genes de resistencia adquiridos ya han sido identificados. CABGen ha recibido contribuciones de diferentes países, lo que refleja su naturaleza colaborativa y global. Estas estadísticas preliminares resaltan el potencial de CABGen para impulsar avances en la investigación genómica y la salud pública, proporcionando una base sólida para futuros descubrimientos.",
      loginBtn: "Comenzar",
    },
    BoxInfo: {
      samplesInfoSg: "muestra enviada",
      samplesInfoPl: "muestras enviadas",
      speciesInfoSg: "especie analizada",
      speciesInfoPl: "especies analizadas",
      genesInfoSg: "gen de resistencia detectado",
      genesInfoPl: "genes de resistencia detectados",
      countriesInfoSg: "país remitente",
      countriesInfoPl: "países remitentes",
    },
    GenomicSurveillance: {
      sectionTitle: "RED NACIONAL DE VIGILANCIA GENÓMICA DE",
      sectionSubtitle: "BACTERIAS MULTIRRESISTENTES EN BRASIL",
      sectionDescription:
        "Red que integra laboratorios brasileños para la secuenciación genómica de bacterias productoras de carbapenemasas para obtener información relevante para el control de la propagación de estos microorganismos.",
      learMoreBtn: "Saber más",
    },
    AntimicrobialResistance: {
      sectionTitle: "¿ Qué es",
      sectionSubtitle: "Resistencia Antimicrobiana ?",
      sectionDescription:
        "La resistencia antimicrobiana (RAM) representa una amenaza global para la eficacia de los tratamientos para infecciones causadas por microorganismos como virus, bacterias, hongos y parásitos. Esta resistencia surge cuando estos microorganismos sufren mutaciones o adquieren nuevos genes que los hacen resistentes al tratamiento. Los patógenos bacterianos prevalentes en hospitales tienen tasas alarmantes de resistencia, prolongando las infecciones, aumentando el riesgo de propagación y los costos hospitalarios. Este escenario requiere acción conjunta de todos los sectores de la sociedad y del gobierno. La RAM no reconoce fronteras y afecta no solo la salud humana, sino también la salud animal, la productividad agrícola y la seguridad alimentaria.",
      omsBtn: "OMS",
      nationalPlanBtn: "Plan Nacional",
      confessionsOfABacteriaBtn: "Serie Didáctica",
    },
    Financiers: {
      sectionTitle: "Financiadores",
    },
  },
  Network: {
    title: "Red",
    Description: {
      firstParagraph:
        "La red reúne expertos en resistencia antimicrobiana (RAM) y bioinformática de diferentes unidades de Fiocruz, LACEN y CGLAB-MS, con un enfoque principal en la estructuración, capacitación, análisis e interpretación de datos de secuenciación de genoma completo de bacterias multirresistentes. Esta iniciativa permitirá una comprensión más profunda del escenario de la RAM en Brasil, con la intención de garantizar agilidad para futuras acciones en el control de la propagación de estos microorganismos.",
      secondParagraph:
        "Cada laboratorio participante en la red realiza el secuenciamiento de forma independiente, y el análisis de los datos generados está estandarizado y automatizado a través de CABGen. La información generada por los miembros de la red está disponible de forma visual e interactiva en CABGen, lo que permite la comunicación de los resultados a la comunidad científica y a los profesionales de la salud.",
      thirdParagraphFirstPart:
        "El enfoque inicial de la red es el estudio de especies de bacilos gramnegativos multirresistentes",
      thirdParagraphSecondPart:
        "Pseudomonas aeruginosa, Acinetobacter baumannii y Klebsiella pneumoniae",
      thirdParagraphThirdPart:
        ", productores de carbapenemasas. Estas muestras se incluyen en la Colección de Cultivos Bacterianos de Origen Hospitalario (CCBH/IOC - WDCM 947), para la preservación de cultivos bacterianos. Además, los datos genómicos están protegidos en un servidor propio alojado en Fiocruz/RJ, en una sala de seguridad certificada según la NBR 15247. La red está abierta para formalización de nuevos socios. Si está interesado, por favor contáctenos.",
      contactBtn: "Contacto",
      dashboardBtn: "Panel",
    },
    Map: {
      sectionTitle: "Miembros Actuales",
    },
  },
  Dashboard: {
    sectionTitle: "Datos de la Red Genómica",
    subtitle:
      "Vigilancia genómica de la resistencia antimicrobiana en Brasil: distribución geográfica, perfil clonal y mecanismos de resistencia.",
    sections: {
      geographic: "Distribución Geográfica",
      taxonomic: "Panorama Taxonómico y Temporal",
      resistance: "Resistencia Antimicrobiana (RAM)",
      clonesAndContext: "Clones de Alto Riesgo, Plásmidos y Contexto Clínico",
      catalog: "Catálogo Completo de Datos",
    },
    scope: {
      title: "Cobertura geográfica de las muestras mostradas",
      allLabel: "Todas",
      allStatesLabel: "Todos los estados",
      byStateLabel: "Por estado",
      brazilLabel: "Brasil",
      outsideBrazilLabel: "Fuera de Brasil (Otro)",
      brazilOnlyBadge: "Solo Brasil en el mapa",
      allSamplesNote:
        "Los gráficos y la tabla consideran todas las muestras; solo el mapa siguiente se restringe a los estados brasileños.",
    },
    totals: {
      samples: "Muestras",
      species: "Especies",
      states: "Estados",
      genes: "Genes de resistencia",
      sequenceTypes: "Tipos de secuencia (ST)",
      plasmids: "Tipos de plásmido",
      carbapenemaseRate: "Positivas para carbapenemasa",
      mdrRate: "Multirresistencia (≥ 3 clases)",
      coProducers: "Coproductoras de carbapenemasas",
    },
    classes: {
      carbapenemases: "Carbapenemasas",
      oxa51_like: "OXA-51-like",
      fluoroquinolones: "Fluoroquinolonas",
      sulfonamides: "Sulfonamidas",
      aminoglycosides: "Aminoglucósidos",
      esbl: "ESBL",
    },
    map: {
      title: "Distribución por Estado (UF)",
      description:
        "Burbujas proporcionales al total de muestras por estado; seleccione un estado para ver la especie y carbapenemasa predominantes.",
      ariaLabel: "Mapa de Brasil con burbujas proporcionales de muestras por estado",
      rankingTitle: "Ranking por Estado",
      outsideBrazil: "Otros (fuera de Brasil)",
      noStateSamples: "Sin muestras geolocalizadas por estado.",
      selectedTitle: "Detalle del Estado",
      selectHint: "Seleccione un estado en el mapa o en la lista.",
      samplesLabel: "muestras",
      carbapenemaseRate: "Tasa de carbapenemasa",
      topSpecies: "Especie principal",
      topCarbapenemase: "Carbapenemasa principal",
      none: "Ninguna",
      legendLow: "Menor volumen",
      legendHigh: "Mayor volumen",
    },
    count: "Muestras",
    others: "Otras",
    species: {
      title: "Especies",
      description:
        "Especies bacterianas identificadas, de la más a la menos frecuente.",
    },
    year: {
      title: "Muestras por año",
      description:
        "Número de muestras por año de recolección, separadas por las cinco especies más frecuentes.",
    },
    resistanceByClass: {
      title: "Prevalencia por Clase de Resistencia",
      description:
        "Número de muestras positivas para al menos un gen en cada clase evaluada.",
    },
    topGenes: {
      title: "Genes de Resistencia Más Frecuentes",
      description:
        "Top 15 genes detectados en muestras distintas, coloreados por clase antimicrobiana.",
    },
    heatmap: {
      title: "Matriz Especie × Clase de Resistencia",
      description:
        "Porcentaje de muestras positivas por especie en cada clase para orientar terapia empírica y alertas.",
      speciesHeader: "Especie",
      samplesShort: "muestras",
    },
    carbapenemaseTrend: {
      title: "Familias de Carbapenemasas por Año",
      description:
        "Evolución temporal de las principales familias (KPC, NDM, OXA, VIM) detectadas en la red.",
    },
    coResistance: {
      title: "Acumulación de Clases por Muestra",
      description:
        "Distribución de muestras según el número de clases de resistencia acumuladas simultáneamente.",
      classUnitSg: "clase",
      classUnitPl: "clases",
    },
    mlst: {
      title: "Clones de Alto Riesgo (Especie × ST)",
      description:
        "Principales Sequence Types identificados por especie para rastrear expansión clonal.",
      newStBadge: "Perfiles nuevos (New ST)",
    },
    plasmids: {
      title: "Replicones de Plásmidos",
      description:
        "Replicones más comunes asociados a la diseminación horizontal de genes de resistencia.",
    },
    materials: {
      title: "Distribución por Material Biológico",
      description:
        "Sitios anatómicos y materiales clínicos recolectados para diferenciar infección invasiva de colonización.",
      carbapenemasePct: "carbapenemasa",
    },
    catalog: {
      title: "Consulta Completa por Categoría",
      description:
        "Busque y ordene todos los registros agregados, incluidos hallazgos raros fuera del Top 15.",
      searchPlaceholder: "Buscar en la pestaña actual...",
      samplesSearchPlaceholder: "Ej.: goias kpc-2 o klebsiella st258...",
      clearSearch: "Limpiar búsqueda",
      noResults: "No se encontraron registros para la búsqueda.",
      tabs: {
        samples: "Muestras",
        species: "Especies",
        genes: "Genes de Resistencia",
        mlst: "MLST",
        plasmids: "Plásmidos",
        speciesByState: "Especie × Estado",
      },
      columns: {
        species: "Especie",
        gene: "Gen",
        resistanceClass: "Clase",
        st: "ST",
        replicon: "Replicón",
        state: "Estado",
        samples: "Muestras",
        year: "Año",
        material: "Material",
        carbapenemases: "Carbapenemasas",
        otherResistance: "Otras Resistencias",
        plasmids: "Plásmidos",
        none: "—",
        percentage: "%",
      },
      pagination: {
        showing: "Mostrando",
        of: "de",
        previous: "Anterior",
        next: "Siguiente",
        page: "Página",
      },
    },
    empty: {
      title: "Sin datos disponibles",
      description: "Aún no hay muestras para mostrar en el dashboard.",
    },
  },
  About: {
    title: "Acerca de",
    CabgenMission: {
      sectionTitle: "Comprende ",
      sectionSubtitle: "Misión y Propósito",
      sectionDescriptionFirstParagraph:
        "CABGen surge como una solución a los desafíos enfrentados con el aumento exponencial de datos generados por la secuenciación genómica de bacterias resistentes a los antimicrobianos (RAM). En respuesta a la urgencia de combatir la RAM y cerrar la brecha entre la generación y el análisis de datos genómicos, CABGen ofrece funcionalidades esenciales como identificación de especies, detección de genes y mutaciones relacionadas con la resistencia, asignación de un perfil clonal y verificación de la existencia de plásmidos. Estas herramientas simplifican y mejoran el análisis e interpretación de datos biológicos, proporcionando conocimientos valiosos para aplicaciones clínicas.",
      sectionDescriptionSecondParagraph:
        "Además, el sistema está en constante evolución para satisfacer las crecientes demandas, con planes para la instalación de un nuevo servidor que permitirá hasta 60 análisis en paralelo, así como un almacenamiento robusto capaz de soportar hasta 120,000 muestras. La seguridad de CABGen está garantizada tanto por el firewall de la red del Programa de Computación Científica (PROCC) como por las rigurosas políticas de seguridad de Fiocruz.",
      articleBtn: "Artículo",
    },
    CabgenPipeline: {
      sectionTitle: "Dentro del ",
    },
    CabgenResults: {
      sectionTitle: "Resultados de ",
    },
    Team: {
      sectionTitle: "Conozca a nuestros profesionales",
      roleAnaPaula:
        "Responsable de coordinar el proyecto, analizar los resultados fenotípicos, moleculares y de secuenciación y enviarlos al Sistema de Gestión del Entorno de Laboratorio (GAL).",
      roleFabricio:
        "Responsable de gestionar el uso del servidor de Fiocruz para el ensamblaje de genomas y el desarrollo de la base de datos de disponibilidad de genomas.",
      roleFelicita:
        "Responsable de actuar como investigadora, con experiencia en biología computacional y genómica, mediante cooperación internacional entre la Fundação Oswaldo Cruz y el Focem-Mercosur – Paraguay.",
      roleMelise:
        "Responsable de trabajar en el desarrollo técnico-científico de la plataforma CABGen, con experiencia en genómica bacteriana y computación científica.",
      roleNicolas:
        "Responsable de la nueva versión del CABGen, incluyendo arquitectura, desarrollo y mantenimiento continuo.",
      roleDaiana:
        "Responsable de contribuir al soporte técnico, la curación de datos y la mejora de la plataforma CABGen, trabajando en bioinformática y genómica bacteriana.",
      roleRodolpho: "Responsable de actuar como investigador en UERJ.",
      roleClaudio:
        "Responsable de gestionar las actividades de laboratorio de LAPIH, la liofilización y el almacenamiento de muestras bacterianas.",
    },
    AboutContact: {
      sectionTitle: "¿Quieres saber más? ¡Contáctanos!",
      sectionDescription:
        "Si tienes alguna pregunta, estamos aquí para ayudarte. Visita nuestra página de contacto para aprender a usar nuestra herramienta. Completa el formulario o contáctanos por correo electrónico.",
      contactBtn: "Contacto",
    },
  },
  Contact: {
    title: "Contacto",
    formSubtitle: "Por favor, deja tu mensaje, pregunta o sugerencia.",
    nameField: "Nombre",
    nameFieldValidation: "El nombre es obligatorio.",
    emailField: "Correo electrónico",
    emailFieldValidationNull: "El correo electrónico es obligatorio.",
    emailFieldValidationValid:
      "Por favor, introduce un correo electrónico válido.",
    institutionField: "Institución",
    institutionFieldValidation: "La institución es obligatoria.",
    subjectField: "Asunto",
    subjectFieldValidation: "El asunto es obligatorio.",
    messageField: "Mensaje",
    messageFieldValidation: "El mensaje es obligatorio.",
    sendBtn: "Enviar",
    successMessage: "Mensaje enviado exitosamente.",
  },
  Login: {
    title: "Iniciar Sesión",
    usernameField: "Nombre de Usuario",
    usernameFieldValidation: "El nombre de usuario es obligatorio.",
    passwordField: "Contraseña",
    passwordFieldValidation: "La contraseña es obligatoria.",
    loginBtn: "Continuar",
    formFooter1: "¿No tienes una cuenta? ",
    formFooter2: "Regístrate.",
    forgotPassword: "¿Olvidaste tu contraseña?",
  },
  ForgotPassword: {
    title: "Olvidé mi Contraseña",
    description:
      "Introduce el correo electrónico asociado a tu cuenta y te enviaremos un enlace para restablecer tu contraseña.",
    emailField: "Correo Electrónico",
    emailFieldValidation: "Introduce un correo electrónico válido.",
    button: "Enviar Enlace de Restablecimiento",
    success:
      "Si existe una cuenta con ese correo, se ha enviado un enlace de restablecimiento. Revisa tu bandeja de entrada.",
    backToLogin: "Volver al Inicio de Sesión",
  },
  ResetPassword: {
    title: "Restablecer Contraseña",
    description: "Introduce tu nueva contraseña a continuación.",
    newPasswordField: "Nueva Contraseña",
    newPasswordFieldValidationMinimum:
      "La contraseña necesita al menos 8 caracteres.",
    confirmPasswordField: "Confirmar Contraseña",
    confirmPasswordFieldValidation:
      "La confirmación de contraseña es obligatoria.",
    bothPasswordFieldsValidation: "Las contraseñas no coinciden.",
    button: "Restablecer Contraseña",
    success:
      "Contraseña restablecida correctamente. Ya puedes iniciar sesión.",
    invalidToken:
      "Enlace de restablecimiento inválido o expirado. Solicita uno nuevo.",
    backToLogin: "Volver al Inicio de Sesión",
  },
  Register: {
    title: "Registro",
    nameField: "Nombre",
    nameFieldValidation: "El nombre es obligatorio.",
    countryField: "País",
    countryFieldLabel: "Seleccione un País",
    countryFieldValidation: "El país es obligatorio.",
    usernameField: "Nombre de Usuario",
    usernameFieldValidation: "El nombre de usuario es obligatorio.",
    interestField: "Interés",
    institutionField: "Institución",
    roleField: "Cargo",
    networkField: "¿Parte de la red genómica?",
    networkYes: "Sí",
    networkNo: "No",
    networkHint:
      "La red reúne unidades de Fiocruz, LACEN y CGLAB-MS que secuencian de forma independiente, con análisis estandarizados por CABGen.",
    networkFieldValidation: "Responda si eres parte de la red genómica.",
    emailField: "Correo Electrónico",
    emailFieldValidationNull: "El correo electrónico es obligatorio",
    emailFieldValidationValid:
      "Por favor, introduce un correo electrónico válido.",
    confirmEmailField: "Confirmar Correo Electrónico",
    confirmEmailFieldValidationNull:
      "La confirmación de correo electrónico es obligatoria.",
    confirmEmailFieldValidationValid:
      "Por favor, introduce un correo electrónico válido.",
    passwordField: "Contraseña",
    passwordFieldValidationNull: "La contraseña es obligatoria.",
    passwordFieldValidationMinimum:
      "La contraseña necesita al menos 8 caracteres.",
    confirmPasswordField: "Confirmar Contraseña",
    confirmPasswordFieldValidation:
      "La confirmación de contraseña es obligatoria.",
    bothEmailFieldsValidation: "Los correos electrónicos no coinciden.",
    bothPasswordFieldsValidation: "Las contraseñas no coinciden.",
    registerBtn: "Continuar",
    success: "Registro realizado con éxito.",
    formFooter1: "¿Ya tienes una cuenta? ",
    formFooter2: "Iniciar sesión.",
  },
  PublicTicket: {
    title: "Ticket de Soporte",
    originalMessage: "Mensaje original",
    messages: "Mensajes",
    noMessages: "No hay respuestas hasta el momento.",
    replyLabel: "Nueva respuesta",
    replyPlaceholder: "Escriba su mensaje para el equipo...",
    sendReply: "Enviar respuesta",
    sending: "Enviando...",
    replySuccess: "Respuesta enviada con éxito.",
    resolvedNotice: "Este ticket fue resuelto y no acepta nuevas respuestas.",
    notFoundError: "Ticket no encontrado o enlace inválido.",
    backToContact: "Ir a Contacto",
    statusValues: {
      OPEN: "Abierto",
      IN_PROGRESS: "En Progreso",
      RESOLVED: "Resuelto",
    },
    validation: {
      minLength: "El mensaje debe tener al menos 2 caracteres.",
      maxLength: "El mensaje debe tener como máximo 5.000 caracteres.",
    },
  },
};
