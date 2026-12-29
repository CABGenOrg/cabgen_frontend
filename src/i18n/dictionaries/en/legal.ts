export const legal = {
  FAQ: {
    title: "FAQ",
    subtitle: "Frequently Asked Questions",
    searchPlaceholder: "Search question or topic...",
    noResults: "No matching questions found.",
    resultsCount: "{count} matching questions",
    resultsCountSg: "{count} matching question",
    sections: [
      {
        heading: "About the platform",
        items: [
          {
            question: "What is CABGen?",
            answer:
              "CABGen (Clinical Applied Bacterial Genomics Analysis System) is a web application for storing, organizing, analyzing and interpreting bacterial genome sequencing data. It was developed at Fiocruz using open-source tools in a simple way, even for those with little experience in bioinformatics.",
          },
          {
            question: "What kind of data can I analyze?",
            answer:
              "Bacterial isolates from different species and origins. You can send:\n- Paired reads (R1 and R2) in .fastq.gz format, generated on Illumina platforms; or\n- Already assembled contigs in .fasta format.",
          },
          {
            question: "What analyses does CABGen perform?",
            answer:
              "Read quality, genome coverage depth estimation, species identification, de novo genome assembly, assembly quality assessment, genome annotation, MLST typing, search for antimicrobial resistance genes, virulence and plasmid genes, and detection of point mutations in specific resistance genes.",
          },
          {
            question: "In which species is MLST performed?",
            answer:
              "MLST is performed for all species that have a typing scheme registered in the PubMLST database. When the allele profile is not yet registered in the database, the result appears as “New ST”.",
          },
          {
            question:
              "How is information about acquired resistance genes organized?",
            answer:
              "The class of antimicrobials to which the gene confers resistance is determined using the curated database “NCBI Reference Gene Catalog”. The percentage shown corresponds to the nucleotide identity between the sequence identified in the sample and the reference allele sequence. For example, 100% identity with blaKPC-2 indicates that the identified sequence corresponds to the blaKPC-2 allele.",
          },
          {
            question:
              "For which species does CABGen detect point mutations?",
            answer:
              "For K. pneumoniae, P. aeruginosa, A. baumannii and E. cloacae subsp. cloacae. Results are divided between genes related to polymyxin resistance and other classes of antimicrobials.",
          },
          {
            question: "How do I cite CABGen in scientific publications?",
            answer:
              "When using CABGen in articles, reports or scientific works, cite the official publication using the DOI:\nhttps://doi.org/10.3389/fmicb.2022.893474 (Frontiers in Microbiology, 2022).",
          },
        ],
      },
      {
        heading: "Registration and access",
        items: [
          {
            question: "How do I get access to CABGen?",
            answer:
              "Request registration through the website. The request is sent to the administrative team, who activates your account and responds by email.",
          },
          {
            question: "Are patient data exposed?",
            answer:
              "No. CABGen values data integrity, privacy and confidentiality and guarantees the confidentiality of the information provided by each user. The platform does not request direct patient identification data, such as name. Samples are identified by unique codes (sequence number, “ID”), used in analyses and in presenting results. The only patient data that can be provided are sex and date of birth, both optional. When filled in, they are saved in the database and can only be viewed and edited by the user who registered the sample and by platform administrators.",
          },
          {
            question: "I forgot my password. How do I recover access?",
            answer:
              "On the login screen, click “Forgot your password?”, below the Continue button.\n1. Enter the email associated with your account.\n2. Click Send Reset Link.\n3. Open the received email and use the link to create a new password.\nIf the email does not arrive, check your spam folder and confirm that the address entered is the same one registered. If the problem persists, contact the team using the email icon at the top of the site.",
          },
          {
            question:
              "How do I update my profile data, password, email or default language?",
            answer:
              "In the account sidebar:\n- My Account: update your registration details (name, username, country, institution, position, interest) and your preferred language for receiving emails from the platform.\n- Security: change your password (minimum of 8 characters) or request an email address update — the new email only takes effect after confirming the link sent to it.",
          },
          {
            question: "Can I delete my account?",
            answer:
              "Yes. Under Security, use the Delete Account option. If you belong to the Genomic Network, you must contact the administrative team before deletion to ensure surveillance data are preserved.",
          },
          {
            question: "How do I contact support or track a request?",
            answer:
              "Click the email icon at the top of the site to open the Contact form and send your question or report. After submitting, you will receive an email with a unique link to track the ticket and reply directly to the team.",
          },
        ],
      },
      {
        heading: "Registering samples",
        items: [
          {
            question: "How do I register a sample individually?",
            answer:
              "In the sidebar, click Samples.\n1. Click + New Sample.\n2. Fill in the metadata in the window that opens. Fields with an asterisk (*) are required.\n3. Click Save.\nThe sample will appear in the Samples list.",
          },
          {
            question: "Which metadata do I need to provide?",
            answer:
              "The form fields are:\n- Required: Origin Code, Collection Date, Run Date, Origin, Sample Source, Microorganism, Sequencer, Laboratory, Health Service, City, Country, Run Number and the question about the genomic network.\n- Optional: Gender (Patient) and Date of Birth (Patient).",
          },
          {
            question:
              "What does the question “Do you want to include this sample in the genomic network?” mean?",
            answer:
              "Select Yes if:\n- the sample is part of the National Network for Genomic Surveillance of Multidrug-Resistant Bacteria in Brazil; and/or\n- you want the sample to appear on the site dashboard.\nSamples included in the network contribute to monitoring antimicrobial resistance in Brazil on the monthly surveillance dashboard, but remain private: nobody can download your sequencing files (FASTQ/FASTA) or access your full sample data. The origin code and identifying information (patient data, user, laboratory and health service) are not shown — only anonymized surveillance data (internal ID, species, MLST, plasmids, resistance genes, state, sample source and year) are displayed. Select No if you do not want the sample to be included.",
          },
          {
            question: "Can I register several samples at once?",
            answer:
              "Yes, using the template spreadsheet:\n1. In Samples, click Download template.\n2. Fill in the spreadsheet with the metadata of each sample, one per row. Columns with a red asterisk (*) are required.\n3. Save the file.\n4. Return to Samples, click Upload table and select the spreadsheet.\nAll samples in the spreadsheet will appear in the Samples section. Then just upload the reads or fasta of the samples.",
          },
          {
            question:
              "Some cells in the spreadsheet have a dropdown list. Is this normal?",
            answer:
              "Yes. Some columns have predefined values. Select an option from the list or start typing to filter. If you cannot find the appropriate option, choose “other”.",
          },
          {
            question: "Can I edit or delete a registered sample?",
            answer:
              "Yes. In the Actions column, use the pencil icon to edit and the trash icon to delete.",
          },
        ],
      },
      {
        heading: "Uploading sequences",
        items: [
          {
            question: "How do I upload sequencing files?",
            answer:
              "In Samples, locate the sample.\n1. In the Actions column, click the upload icon.\n2. In the Upload Sequences window, select:\n- FastQ1 and FastQ2 (R1 and R2), in fastq.gz; or\n- Fasta, in .fasta.\n3. Click Upload Sequences.",
          },
          {
            question: "Do I need to send R1 and R2 as well as the FASTA?",
            answer:
              "No. Send either the paired reads (R1 and R2) or the FASTA with the contigs.",
          },
          {
            question:
              "Can I replace sequencing files already uploaded for a sample?",
            answer:
              "Yes. Locate the sample in Samples, click the upload icon in the Actions column again, and upload the new files.",
          },
          {
            question: "Is there a file size limit for FASTQ or FASTA uploads?",
            answer:
              "Yes. The total upload limit per request is 10 GB (10,240 MB). In practice, this allows roughly up to 5 GB per .fastq.gz file when uploading paired reads (R1 and R2 together), or up to 10 GB for a single .fasta file.",
          },
        ],
      },
      {
        heading: "Analyses",
        items: [
          {
            question: "How do I perform an analysis?",
            answer:
              "In the sidebar, click Analyses.\n1. Click + New Analysis.\n2. In the Create Analysis window, choose the Analysis Type.\n3. In Sample, select the registered sample with the sequences already uploaded.\n4. Click Create Analysis.",
          },
          {
            question:
              "What is the difference between the analysis types (Quality, Genomic and Complete)?",
            answer:
              "- Quality: read quality control with FastQC, to evaluate whether the data have problems before moving forward. It only generates FastQC.html files as a result.\n- Genomic: bioinformatics analysis of the genome (assembly, species identification, annotation, resistance, virulence, plasmids, MLST and mutations). Choose this option if you have uploaded files in FASTA format.\n- Complete: performs the quality and genomic analysis together. Choose this option if you have uploaded files in FASTQ format.",
          },
          {
            question: "Can I analyze several samples at the same time?",
            answer:
              "Yes. In Analyses, when clicking + New Analysis, you can create individual or batch analyses (selecting several samples at once). All of them enter the processing queue automatically.",
          },
          {
            question: "How do I track progress?",
            answer:
              "In the Analyses section, the Status column shows the progress. When the analysis is finished, it will show Done. After the analyses are completed, we will send an email informing that the analysis was completed. The status values are: Pending, Running, Failed and Done.",
          },
          {
            question:
              "How do I see which pipeline step is currently running?",
            answer:
              "Whenever at least one analysis has the Running status, the Step column automatically appears in the Analyses table showing the current pipeline step. The table also refreshes statuses automatically without needing to reload the page.",
          },
          {
            question: "What should I do if an analysis shows “Failed”?",
            answer:
              "Open the analysis details to check the error message shown at the top. Verify that the uploaded files are intact and in the expected format (for FASTQ reads, you can run a Quality/FastQC analysis first). If the error persists, contact support using the email icon at the top of the site and include the sample code.",
          },
          {
            question: "How does species identification work?",
            answer:
              "The system uses the assembled contigs file as input for Kraken2 and, for the A. baumannii-calcoaceticus, E. cloacae and K. pneumoniae complexes, confirms the species and subspecies with FastANI.",
          },
          {
            question: "Why did two species appear in the result?",
            answer:
              "When the estimated contamination is greater than 5%, CABGen shows the two most representative species, with the number of reads assigned to each one. This indicates a possible mixed or contaminated sample and should be evaluated carefully.",
          },
        ],
      },
      {
        heading: "Results and downloads",
        items: [
          {
            question: "How do I view the results?",
            answer:
              "In Analyses, when the status is Done, click the sample name or the eye icon in the Actions column to open the full results page. On the results page, clicking the sample name in the header opens a modal with its complete metadata.",
          },
          {
            question: "What appears on the results page?",
            answer:
              "- FastQC: links to the read quality reports (FastQC 1 and FastQC 2).\n- Genomic: completeness, N50, genome size, contigs, coverage and contamination.\n- Species: identified species, secondary species and MLST.\n- Virulence and resistance: acquired resistance genes, mutations associated with polymyxin, other mutations, plasmids and virulence factors.\n- Tool Versions: programs executed in the pipeline and their respective versions.\n- Database Versions: databases used in that run and their respective versions.",
          },
          {
            question:
              "Where can I see the tool and database versions used in an analysis?",
            answer:
              "At the bottom of each analysis results page, the Tool Versions and Database Versions sections list the exact versions used in that execution — essential to ensure traceability and reproducibility of results.",
          },
          {
            question: "How do I download the full analysis results (ZIP)?",
            answer:
              "On the details page of an analysis with status Done, click Download Results (top right) to download the .zip archive containing all generated files.",
          },
          {
            question:
              "How do I export results from multiple analyses as a table (TSV)?",
            answer:
              "In the Analyses table, check the boxes next to completed (Done) analyses (up to 50 at a time) and click Download TSV. Quality (FastQC) analyses only generate HTML/ZIP reports and cannot be selected for TSV export.",
          },
          {
            question:
              "How do I use the acquired resistance filters and alerts (Carbapenemase, ESBL and allele confidence)?",
            answer:
              "Inside the Acquired Resistance card, the platform automatically highlights clinical alerts (such as Carbapenemase and ESBL), summarizes detected genes and affected classes, and lets you switch between By Class and Table views. You can also search by gene or antimicrobial and filter by allele confidence (All, 100% or < 100%).",
          },
        ],
      },
    ],
  },
  TermsOfUse: {
    title: "Terms of Use",
    subtitle: "CABGen – Fiocruz",
    sections: [
      {
        heading: "1. Introduction and Acceptance",
        paragraphs: [
          "CABGen is a digital platform developed within the scope of Fundação Oswaldo Cruz (Fiocruz) to support scientific research and public health surveillance. By accessing, registering or using CABGen, the user expressly agrees with these Terms of Use and with the platform's Privacy Policy. If you do not agree with any condition, use of the system must be stopped immediately.",
        ],
      },
      {
        heading: "2. Nature of the Tool and Scientific Use",
        paragraphs: [
          "CABGen is made available as a computational tool for analytical and technical support to researchers, health professionals and authorized institutions.",
          "The results generated by the automated analyses are intended to support research and surveillance, and the users are responsible for the final scientific validation of the information obtained.",
          "The user retains ownership of the data submitted and grants CABGen authorization for analytical processing.",
        ],
      },
      {
        heading: "3. Intellectual Property and Credits",
        paragraphs: [
          "All source code developed for CABGen, as well as its design, logos, institutional trademarks and data structures, belong to Fiocruz and are protected by the applicable intellectual property laws.",
          "Media credits: Photographs, illustrations and other visual resources used on the platform are used with permission from their respective owners. The image of the character Teri, from the work Confissões de uma bactéria, is used with permission granted by Dr. Ana Paula D’Alincourt Carvalho Assef. The copyright of the images remains with their respective owners, and reuse or reproduction of these graphic elements outside the context of the CABGen platform without prior authorization from the rights holders is prohibited.",
        ],
      },
      {
        heading: "4. User Conduct and Information Security",
        paragraphs: ["The user agrees to:"],
        items: [
          "Use the platform exclusively for lawful, academic, scientific or institutional purposes.",
          "Keep access credentials (login and password) confidential and not share them with third parties.",
          "Refrain from attempting to bypass security mechanisms, overload the platform infrastructure or use unauthorized automated scripts (such as malicious web scraping).",
        ],
      },
      {
        heading: "5. Limitation of Liability",
        paragraphs: [
          "Fiocruz strives to keep CABGen functional and secure, but does not guarantee that the system will operate without interruptions, failures or occasional errors.",
          "The institution is not liable for direct or indirect damages resulting from improper use of the tool, user connectivity issues or incorrect interpretations of the generated analytical results.",
        ],
      },
      {
        heading: "6. Changes to the Terms",
        paragraphs: [
          "These Terms of Use may be updated periodically to reflect improvements to the system or legal requirements. Continued use after the changes implies acceptance of the new version.",
        ],
      },
      {
        heading: "7. Applicable Law and Jurisdiction",
        paragraphs: [
          "These terms are governed by the laws of the Federative Republic of Brazil. Any disputes arising from their application will be submitted to the Federal Justice Forum – Judicial Section of Rio de Janeiro.",
        ],
      },
    ],
    privacyHint: "Read also the Privacy Policy:",
    privacyLink: "Privacy Policy",
  },
  PrivacyPolicy: {
    title: "Privacy Policy",
    subtitle: "CABGen – Fiocruz",
    sections: [
      {
        heading: "1. Commitment to Privacy",
        paragraphs: [
          "Fiocruz values the privacy and protection of its users' personal data, in accordance with the Brazilian General Data Protection Law (LGPD – Law No. 13,709/2018). This Privacy Policy describes what information is collected in CABGen, how it is processed, and what rights users have.",
        ],
      },
      {
        heading: "2. Data Collected",
        paragraphs: [
          "For the operation and access control of CABGen, we may collect:",
        ],
        items: [
          "Registration data: Name, institutional email, affiliation institution and access credentials provided at registration or authentication.",
          "Browsing and log data: IP address, access records (date and time), browser type and visited pages, used strictly for information security and technical audit purposes.",
          "Research data: Genomic sequences, metadata or files submitted by the user for analytical processing (when applicable to the scope of the tool).",
          "Technical cookies: AccessCookie and RefreshCookie (authentication) and NEXT_LOCALE (language preference).",
        ],
      },
      {
        heading: "3. Purpose of Data Processing",
        paragraphs: ["The collected data are used exclusively to:"],
        items: [
          "Authenticate user access and manage permissions on the platform.",
          "Provide technical support and enable institutional communication with researchers.",
          "Ensure the security of the information technology infrastructure.",
          "Perform aggregated usage analyses, when applicable, for continuous service improvement.",
        ],
      },
      {
        heading: "4. Sharing of Information",
        paragraphs: [
          "Users' personal data are not sold, assigned or shared with third parties for commercial or advertising purposes. Sharing may occur only:",
        ],
        items: [
          "Between the authorized Fiocruz technical team responsible for project maintenance.",
          "By legal determination, court order or request from competent authorities.",
        ],
      },
      {
        heading: "5. Information Security",
        paragraphs: [
          "Fiocruz adopts technical, administrative and information security safeguards compatible with the standards of the federal public administration to protect data against unauthorized access, loss, alteration or leakage.",
        ],
      },
      {
        heading: "6. Data Subject Rights (LGPD)",
        paragraphs: [
          "In accordance with the LGPD, users have the right to request at any time:",
        ],
        items: [
          "Confirmation of the existence of processing of their data.",
          "Access to the registered data.",
          "Correction of incomplete, inaccurate or outdated data.",
          "Deletion of personal data (subject to the institution's legal record-keeping obligations).",
        ],
      },
      {
        heading: "7. Contact",
        paragraphs: [
          "For questions, requests or exercising rights related to this Privacy Policy, please contact the CABGen management team through the platform's contact form.",
        ],
      },
    ],
    contactHint: "Have questions or want to exercise your rights?",
    contactLink: "Contact",
  },
};
