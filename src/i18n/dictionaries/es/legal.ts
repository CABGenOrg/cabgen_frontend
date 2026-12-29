export const legal = {
  FAQ: {
    title: "FAQ",
    subtitle: "Preguntas Frecuentes",
    searchPlaceholder: "Buscar pregunta o tema...",
    noResults: "No se encontraron preguntas.",
    resultsCount: "{count} preguntas encontradas",
    resultsCountSg: "{count} pregunta encontrada",
    sections: [
      {
        heading: "Sobre la plataforma",
        items: [
          {
            question: "¿Qué es el CABGen?",
            answer:
              "El CABGen (Clinical Applied Bacterial Genomics Analysis System) es una aplicación web para almacenar, organizar, analizar e interpretar datos de secuenciación de genomas bacterianos. Fue desarrollado en Fiocruz con herramientas de código abierto de forma sencilla, incluso para quienes tienen poca experiencia en bioinformática.",
          },
          {
            question: "¿Qué tipo de datos puedo analizar?",
            answer:
              "Aislados bacterianos de diferentes especies y orígenes. Puede enviar:\n- Lecturas pareadas (R1 y R2) en formato .fastq.gz, generadas en plataformas Illumina; o\n- Contigs ya ensamblados en formato .fasta.",
          },
          {
            question: "¿Qué análisis realiza el CABGen?",
            answer:
              "Calidad de las lecturas, estimación de la profundidad de cobertura del genoma, identificación de especie, ensamblaje de novo del genoma, evaluación de la calidad del ensamblaje, anotación del genoma, tipificación MLST, búsqueda de genes de resistencia a antimicrobianos, de virulencia y de plásmidos, y detección de mutaciones puntuales en genes específicos de resistencia.",
          },
          {
            question: "¿En qué especies se realiza el MLST?",
            answer:
              "El MLST se realiza para todas las especies que tienen un esquema de tipificación registrado en la base de datos PubMLST. Cuando el perfil de alelos aún no está registrado en la base, el resultado aparece como “Nuevo ST”.",
          },
          {
            question:
              "¿Cómo se organiza la información sobre genes de resistencia adquirida?",
            answer:
              "La clase de antimicrobianos a la que el gene confiere resistencia se determina utilizando la base de datos curada “Catálogo de Genes de Referencia del NCBI”. El porcentaje presentado corresponde a la identidad nucleotídica entre la secuencia identificada en la muestra y la secuencia de referencia del alelo. Por ejemplo, una identidad del 100% con blaKPC-2 indica que la secuencia identificada corresponde al alelo blaKPC-2.",
          },
          {
            question:
              "¿Para qué especies el CABGen detecta mutaciones puntuales?",
            answer:
              "Para K. pneumoniae, P. aeruginosa, A. baumannii y E. cloacae subsp. cloacae. Los resultados se dividen entre genes relacionados con la resistencia a polimixina y otras clases de antimicrobianos.",
          },
          {
            question: "¿Cómo citar el CABGen en publicaciones científicas?",
            answer:
              "Al utilizar el CABGen en artículos, informes o trabajos científicos, cite la publicación oficial mediante el DOI:\nhttps://doi.org/10.3389/fmicb.2022.893474 (Frontiers in Microbiology, 2022).",
          },
        ],
      },
      {
        heading: "Registro y acceso",
        items: [
          {
            question: "¿Cómo obtengo acceso al CABGen?",
            answer:
              "Solicite el registro por el sitio. La solicitud se envía al equipo administrador, que activa su cuenta y responde por correo electrónico.",
          },
          {
            question: "¿Los datos de los pacientes quedan expuestos?",
            answer:
              "No. El CABGen valora la integridad, la privacidad y la confidencialidad de los datos y garantiza la confidencialidad de la información proporcionada por cada usuario. La plataforma no solicita datos de identificación directa del paciente, como el nombre. Las muestras se identifican mediante códigos únicos (número de secuencia, “ID”), utilizados en los análisis y en la presentación de los resultados. Los únicos datos del paciente que se pueden informar son el sexo y la fecha de nacimiento, ambos opcionales. Cuando se completan, se guardan en la base de datos y solo pueden ser vistos y editados por el usuario que registró la muestra y por los administradores de la plataforma.",
          },
          {
            question: "Olvidé mi contraseña. ¿Cómo recupero el acceso?",
            answer:
              "En la pantalla de inicio de sesión, haga clic en “¿Olvidó su contraseña?”, debajo del botón Continuar.\n1. Escriba el correo electrónico asociado a su cuenta.\n2. Haga clic en Enviar enlace de restablecimiento.\n3. Abra el correo recibido y use el enlace para crear una nueva contraseña.\nSi el correo no llega, verifique la carpeta de spam y confirme que la dirección escrita es la misma del registro. Si el problema continúa, comuníquese con el equipo usando el ícono de correo electrónico en la parte superior del sitio.",
          },
          {
            question:
              "¿Cómo cambio mis datos, contraseña, correo electrónico o idioma predeterminado?",
            answer:
              "En el menú lateral de su cuenta:\n- Mi Cuenta: actualice sus datos de registro (nombre, usuario, país, institución, cargo, interés) y el idioma preferido para recibir los correos electrónicos de la plataforma.\n- Seguridad: cambie su contraseña (mínimo de 8 caracteres) o solicite el cambio de correo electrónico — el cambio solo se aplica tras confirmar el enlace enviado a la nueva dirección.",
          },
          {
            question: "¿Puedo eliminar mi cuenta?",
            answer:
              "Sí. En Seguridad, utilice la opción Eliminar Cuenta. Si forma parte de la Red Genómica, deberá ponerse en contacto con el equipo administrador antes de la eliminación para garantizar la preservación de los datos de vigilancia.",
          },
          {
            question:
              "¿Cómo contacto con soporte o hago seguimiento de una solicitud?",
            answer:
              "Haga clic en el ícono de correo electrónico en la parte superior del sitio para abrir el formulario de Contacto y enviar su consulta o reporte. Tras el envío, recibirá un correo electrónico con un enlace exclusivo para seguir el ticket y responder directamente al equipo.",
          },
        ],
      },
      {
        heading: "Registro de muestras",
        items: [
          {
            question: "¿Cómo registro una muestra individualmente?",
            answer:
              "En el menú lateral, haga clic en Muestras.\n1. Haga clic en + Nueva Muestra.\n2. Complete los metadatos en la ventana que se abre. Los campos con asterisco (*) son obligatorios.\n3. Haga clic en Guardar.\nLa muestra aparecerá en la lista de Muestras.",
          },
          {
            question: "¿Qué metadatos necesito informar?",
            answer:
              "Los campos del formulario son:\n- Obligatorios: Código de Origen, Fecha de Recolección, Fecha de Corrida, Origen, Fuente de la Muestra, Microorganismo, Secuenciador, Laboratorio, Servicio de Salud, Ciudad, País, Número de Corrida y la pregunta sobre la red genómica.\n- Opcionales: Género (Paciente) y Fecha de Nacimiento (Paciente).",
          },
          {
            question:
              "¿Qué significa la pregunta “¿Desea incluir esta muestra en la red genómica?”",
            answer:
              "Marque Sí si:\n- la muestra forma parte de la Red Nacional de Vigilancia Genómica de Bacterias Multirresistentes en Brasil; y/o\n- desea que la muestra aparezca en el dashboard del sitio.\nLas muestras incluidas en la red contribuyen al monitoreo de la resistencia antimicrobiana en Brasil en el dashboard de vigilancia mensual, pero permanecen privadas: nadie puede descargar sus archivos de secuenciación (FASTQ/FASTA) ni acceder a sus datos completos. El código de origen y la información identificable (datos del paciente, usuario, laboratorio y servicio de salud) no aparecen — solo se muestran datos anonimizados de vigilancia (ID interno, especie, MLST, plásmidos, genes de resistencia, estado, material y año). Marque No si no desea que la muestra sea incluida.",
          },
          {
            question: "¿Puedo registrar varias muestras a la vez?",
            answer:
              "Sí, usando la hoja de cálculo modelo:\n1. En Muestras, haga clic en Descargar plantilla.\n2. Complete la hoja de cálculo con los metadatos de cada muestra, una por línea. Las columnas con asterisco rojo (*) son obligatorias.\n3. Guarde el archivo.\n4. Vuelva a Muestras, haga clic en Subir tabla y seleccione la hoja de cálculo.\nTodas las muestras de la hoja aparecerán en la sección Muestras. Después, solo debe subir las lecturas o el fasta de las muestras.",
          },
          {
            question:
              "Algunas celdas de la hoja de cálculo tienen una lista desplegable. ¿Es normal?",
            answer:
              "Sí. Algunas columnas tienen valores predefinidos. Seleccione una opción de la lista o comience a escribir para filtrar. Si no encuentra la opción adecuada, elija “otros”.",
          },
          {
            question: "¿Puedo editar o eliminar una muestra registrada?",
            answer:
              "Sí. En la columna Acciones, use el ícono de lápiz para editar y el de basura para eliminar.",
          },
        ],
      },
      {
        heading: "Envío de secuencias",
        items: [
          {
            question: "¿Cómo envío los archivos de secuenciación?",
            answer:
              "En Muestras, localice la muestra.\n1. En la columna Acciones, haga clic en el ícono de subida.\n2. En la ventana Subir Secuencias, seleccione:\n- FastQ1 y FastQ2 (R1 y R2), en .fastq.gz; o\n- Fasta, en .fasta.\n3. Haga clic en Subir Secuencias.",
          },
          {
            question: "¿Necesito enviar R1 y R2 y también el FASTA?",
            answer:
              "No. Envíe ya sea las lecturas pareadas (R1 y R2) o el FASTA con los contigs.",
          },
          {
            question:
              "¿Puedo reemplazar archivos de secuenciación ya enviados para una muestra?",
            answer:
              "Sí. Localice la muestra en Muestras, haga clic nuevamente en el ícono de subida en la columna Acciones y envíe los nuevos archivos.",
          },
          {
            question:
              "¿Existe límite de tamaño para los archivos FASTQ o FASTA?",
            answer:
              "Sí. El límite total por solicitud de subida es de 10 GB (10.240 MB). En la práctica, esto corresponde a aproximadamente 5 GB por archivo .fastq.gz al enviar lecturas pareadas (R1 y R2 juntas), o hasta 10 GB para un único archivo .fasta.",
          },
        ],
      },
      {
        heading: "Análisis",
        items: [
          {
            question: "¿Cómo realizo un análisis?",
            answer:
              "En el menú lateral, haga clic en Análisis.\n1. Haga clic en + Nuevo Análisis.\n2. En la ventana Crear Análisis, elija el Tipo de Análisis.\n3. En Muestra, seleccione la muestra registrada y con las secuencias ya enviadas.\n4. Haga clic en Crear Análisis.",
          },
          {
            question:
              "¿Cuál es la diferencia entre los tipos de análisis (Calidad, Genómica y Completa)?",
            answer:
              "- Calidad: control de calidad de las lecturas con FastQC, para evaluar si los datos tienen problemas antes de seguir adelante. Solo genera archivos FastQC.html como resultado.\n- Genómica: análisis bioinformático del genoma (ensamblaje, identificación de especie, anotación, resistencia, virulencia, plásmidos, MLST y mutaciones). Elija esta opción si ha cargado archivos en formato FASTA.\n- Completa: ejecuta el análisis de calidad y el genómico juntos. Elija esta opción si ha cargado archivos en formato FASTQ.",
          },
          {
            question: "¿Puedo analizar varias muestras al mismo tiempo?",
            answer:
              "Sí. En Análisis, al hacer clic en + Nuevo Análisis, puede crear análisis individuales o en lote (seleccionando varias muestras a la vez). Todos entran automáticamente en la cola de procesamiento.",
          },
          {
            question: "¿Cómo acompaño el progreso?",
            answer:
              "En la sección Análisis, la columna Estado muestra el progreso. Cuando el análisis termine, aparecerá Completado. Después de concluir los análisis, enviaremos un correo avisando que el análisis fue completado. Los valores de estado son: Pendiente, En Ejecución, Fallido y Completado.",
          },
          {
            question:
              "¿Cómo veo qué paso del análisis se está ejecutando en este momento?",
            answer:
              "Mientras haya análisis con estado En Ejecución, la columna Paso aparece automáticamente en la tabla de Análisis indicando qué etapa del pipeline está en curso. La tabla también actualiza el estado automáticamente sin necesidad de recargar la página.",
          },
          {
            question: "¿Qué hacer si un análisis aparece con estado “Fallido”?",
            answer:
              "Abra los detalles del análisis para revisar el mensaje de error mostrado en la parte superior. Verifique que los archivos enviados estén íntegros y en el formato correcto (si son lecturas FASTQ, puede ejecutar primero un análisis de Calidad/FastQC). Si el error persiste, contacte con soporte desde el ícono de correo en la parte superior del sitio indicando el código de la muestra.",
          },
          {
            question: "¿Cómo funciona la identificación de especie?",
            answer:
              "El sistema usa el archivo de contigs ensamblados como entrada para el programa Kraken2 y, para los complejos A. baumannii-calcoaceticus, E. cloacae y K. pneumoniae, confirma la especie y subespecie con FastANI.",
          },
          {
            question: "¿Por qué aparecieron dos especies en el resultado?",
            answer:
              "Cuando la contaminación estimada es mayor que 5%, el CABGen muestra las dos especies más representativas, con el número de lecturas atribuido a cada una. Esto indica una posible muestra mixta o contaminada y debe evaluarse con cuidado.",
          },
        ],
      },
      {
        heading: "Resultados y descargas",
        items: [
          {
            question: "¿Cómo visualizo los resultados?",
            answer:
              "En Análisis, cuando el estado esté en Completado, haga clic en el nombre de la muestra o en el ícono de ojo en la columna Acciones para abrir la página con todos los resultados. Dentro de la página de resultados, hacer clic en el nombre de la muestra en el título abre una ventana con sus metadatos completos.",
          },
          {
            question: "¿Qué aparece en la página de resultados?",
            answer:
              "- FastQC: enlaces a los informes de calidad de las lecturas (FastQC 1 y FastQC 2).\n- Genómica: completitud, N50, tamaño del genoma, contigs, cobertura y contaminación.\n- Especies: especie identificada, especie secundaria y MLST.\n- Virulencia y resistencia: genes de resistencia adquirida, mutaciones asociadas a polimixina, otras mutaciones, plásmidos y factores de virulencia.\n- Versiones de Herramientas: programas ejecutados en el pipeline y sus respectivas versiones.\n- Versiones de las Bases de Datos: bases de datos utilizadas en esa ejecución y sus respectivas versiones.",
          },
          {
            question:
              "¿Dónde veo las versiones de los programas y bases de datos utilizados en un análisis?",
            answer:
              "Al final de la página de resultados de cada análisis se encuentran las secciones Versiones de Herramientas y Versiones de las Bases de Datos, con las versiones exactas empleadas en esa ejecución — esencial para garantizar la trazabilidad y la reproducibilidad de los resultados.",
          },
          {
            question:
              "¿Cómo descargar los resultados completos de un análisis (ZIP)?",
            answer:
              "En la página de detalles de un análisis con estado Completado, haga clic en Descargar Resultados (arriba a la derecha) para bajar el archivo .zip con todos los archivos generados.",
          },
          {
            question:
              "¿Cómo exportar los resultados de varios análisis en tabla (TSV)?",
            answer:
              "En la tabla de Análisis, marque las casillas de los análisis con estado Completado (hasta 50 por vez) y haga clic en Descargar TSV. Los análisis de tipo Calidad (FastQC) solo generan informes HTML/ZIP y no pueden seleccionarse para exportación en TSV.",
          },
          {
            question:
              "¿Cómo usar los filtros y alertas de resistencia adquirida (Carbapenemase, ESBL y confianza de alelo)?",
            answer:
              "En la tarjeta de Resistencia Adquirida, la plataforma destaca automáticamente alertas clínicas (como Carbapenemase y ESBL), resume los genes y clases afectadas, y permite alternar entre las vistas Por Clase y Tabla. También puede buscar por gen o antimicrobiano y filtrar por la confianza del alelo (Todas, 100% o < 100%).",
          },
        ],
      },
    ],
  },
  TermsOfUse: {
    title: "Términos de Uso",
    subtitle: "CABGen – Fiocruz",
    sections: [
      {
        heading: "1. Presentación y Aceptación",
        paragraphs: [
          "El CABGen es una plataforma digital desarrollada en el ámbito de la Fundação Oswaldo Cruz (Fiocruz) para apoyo a la investigación científica y a la vigilancia en salud. Al acceder, registrarse o utilizar el CABGen, el usuario declara estar de acuerdo expresamente con estos Términos de Uso y con la Política de Privacidad de la plataforma. Si no está de acuerdo con alguna condición, el uso del sistema debe interrumpirse inmediatamente.",
        ],
      },
      {
        heading: "2. Naturaleza de la Herramienta y Uso Científico",
        paragraphs: [
          "El CABGen se pone a disposición como una herramienta computacional de soporte analítico y técnico para investigadores, profesionales de salud e instituciones autorizadas.",
          "Los resultados generados por los análisis automatizados tienen carácter de soporte a la investigación y a la vigilancia, y corresponde a los usuarios la validación técnico-científica final de la información obtenida.",
          "El usuario mantiene la titularidad de los datos enviados y otorga al CABGen autorización para procesamiento analítico.",
        ],
      },
      {
        heading: "3. Propiedad Intelectual y Créditos",
        paragraphs: [
          "Todo el código fuente desarrollado para el CABGen, así como su diseño, logotipos, marcas institucionales y estructuras de datos, pertenecen a la Fiocruz y están protegidos por las leyes de propiedad intelectual aplicables.",
          "Créditos de medios: Las fotografías, ilustraciones y demás recursos visuales utilizados en la plataforma cuentan con autorización de uso concedida por sus respectivos titulares. La imagen de la personagem Teri, de la obra Confissões de uma bactéria, se utiliza mediante autorización concedida por la Dra. Ana Paula D’Alincourt Carvalho Assef. Los derechos de autor de las imágenes permanecen perteneciendo a sus respectivos titulares, y se prohíbe la reutilización o reproducción de estos elementos gráficos fuera del contexto de la plataforma CABGen sin autorización previa de los titulares de los derechos.",
        ],
      },
      {
        heading: "4. Conducta del Usuario y Seguridad de la Información",
        paragraphs: ["El usuario se compromete a:"],
        items: [
          "Utilizar la plataforma exclusivamente para fines lícitos, académicos, científicos o institucionales.",
          "Mantener la confidencialidad de sus credenciales de acceso (usuario y contraseña), no compartiéndolas con terceros.",
          "Abstenerse de intentar burlar mecanismos de seguridad, sobrecargar la infraestructura de la plataforma o utilizar scripts automatizados no autorizados (como web scraping malicioso).",
        ],
      },
      {
        heading: "5. Limitación de Responsabilidad",
        paragraphs: [
          "La Fiocruz se esfuerza por mantener el CABGen funcional y seguro, pero no garantiza que el sistema operará sin interrupciones, fallas o errores puntuales.",
          "La institución no se responsabiliza por daños directos o indirectos derivados del uso inadecuado de la herramienta, de fallas de conectividad del usuario o de interpretaciones incorrectas de los resultados analíticos generados.",
        ],
      },
      {
        heading: "6. Cambios en los Términos",
        paragraphs: [
          "Estos Términos de Uso podrán actualizarse periódicamente para reflejar mejoras en el sistema o exigencias legales. La continuidad del uso después de los cambios implica la aceptación de la nueva versión.",
        ],
      },
      {
        heading: "7. Legislación Aplicable y Foro",
        paragraphs: [
          "Estos términos están regidos por las leyes de la República Federativa del Brasil. Cualquier litigio derivado de su aplicación se someterá al Foro de la Justicia Federal – Sección Judicial del Río de Janeiro.",
        ],
      },
    ],
    privacyHint: "Conozca también la Política de Privacidad:",
    privacyLink: "Política de Privacidad",
  },
  PrivacyPolicy: {
    title: "Política de Privacidad",
    subtitle: "CABGen – Fiocruz",
    sections: [
      {
        heading: "1. Compromiso con la Privacidad",
        paragraphs: [
          "La Fiocruz valora la privacidad y la protección de los datos personales de sus usuarios, en conformidad con la Ley General de Protección de Datos (LGPD – Ley nº 13.709/2018). Esta Política de Privacidad describe qué información se recoge en el CABGen, cómo se trata y cuáles son los derechos de los usuarios.",
        ],
      },
      {
        heading: "2. Datos Recogidos",
        paragraphs: [
          "Para el funcionamiento y control de acceso del CABGen, podemos recoger:",
        ],
        items: [
          "Datos de registro: Nombre, correo institucional, institución de vinculación y credenciales de acceso proporcionados en el momento del registro o de la autenticación.",
          "Datos de navegación y registros: Dirección IP, registros de acceso (fecha y hora), tipo de navegador y páginas visitadas, utilizados estrictamente para fines de seguridad de la información y auditoría técnica.",
          "Datos de investigación: Secuencias genómicas, metadatos o archivos enviados por el usuario para procesamiento analítico (cuando sea aplicable al alcance de la herramienta).",
          "Cookies técnicas: AccessCookie y RefreshCookie (autenticación) y NEXT_LOCALE (preferencia de idioma).",
        ],
      },
      {
        heading: "3. Finalidad del Tratamiento de los Datos",
        paragraphs: [
          "Los datos recogidos se utilizan exclusivamente para:",
        ],
        items: [
          "Autenticar el acceso del usuario y gestionar permisos en la plataforma.",
          "Prestar soporte técnico y viabilizar la comunicación institucional con los investigadores.",
          "Garantizar la seguridad de la infraestructura de tecnología de la información.",
          "Realizar análisis agregados de uso, cuando corresponda, para la mejora continua de los servicios.",
        ],
      },
      {
        heading: "4. Compartición de Información",
        paragraphs: [
          "Los datos personales de los usuarios no se comercializan, ceden ni comparten con terceros para fines comerciales o publicitarios. La compartición podrá ocurrir solo:",
        ],
        items: [
          "Entre el equipo técnico autorizado de la Fiocruz responsable del mantenimiento del proyecto.",
          "Por determinación legal, orden judicial o solicitud de autoridades competentes.",
        ],
      },
      {
        heading: "5. Seguridad de la Información",
        paragraphs: [
          "La Fiocruz adopta salvaguardas técnicas, administrativas y de seguridad de la información compatibles con los estándares de la administración pública federal para proteger los datos contra accesos no autorizados, pérdida, alteración o fuga.",
        ],
      },
      {
        heading: "6. Derechos de los Titulares (LGPD)",
        paragraphs: [
          "De acuerdo con la LGPD, el usuario tiene derecho a solicitar en cualquier momento:",
        ],
        items: [
          "La confirmación de la existencia de tratamiento de sus datos.",
          "El acceso a los datos registrados.",
          "La corrección de datos incompletos, inexactos o desactualizados.",
          "La eliminación de datos personales (observadas las obligaciones legales de guarda documental de la institución).",
        ],
      },
      {
        heading: "7. Contacto",
        paragraphs: [
          "Para dudas, solicitudes o ejercicio de derechos relacionados con esta Política de Privacidad, comuníquese con el equipo gestor del CABGen a través del formulario de contacto de la plataforma.",
        ],
      },
    ],
    contactHint: "¿Tiene preguntas o desea ejercer alguno de sus derechos?",
    contactLink: "Contacto",
  },
};
