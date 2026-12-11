import type { LangCode } from './i18n';
import type { ToolFaqItem } from './toolSeo';

export type RegionalHubLang = 'fr' | 'de' | 'es' | 'ja' | 'ru' | 'pt';

export interface RegionalToolSuite {
  id: 'seo' | 'pdf-business' | 'writing-productivity';
  badge: string;
  title: string;
  subtitle: string;
  accentRule: string;
  accentBg: string;
  toolSlugs: string[];
}

export interface RegionalHubConfig {
  lang: RegionalHubLang;
  countryCode: 'fr' | 'de' | 'es' | 'jp' | 'ru' | 'br';
  path: string;
  hreflangs: string[];
  marketLabel: string;
  footerLabel: string;
  seoTitle: string;
  h1: string;
  metaDescription: string;
  heroBadge: string;
  heroIntro: string;
  ctaBannerTitle: string;
  ctaBannerDesc: string;
  ctaBannerBtn: string;
  trustPoints: [string, string, string];
  suites: [RegionalToolSuite, RegionalToolSuite, RegionalToolSuite];
  howItWorksHeading: string;
  howItWorksSteps: [
    { title: string; desc: string },
    { title: string; desc: string },
    { title: string; desc: string },
  ];
  privacyHeading: string;
  privacyBody: string;
  faqHeading: string;
  faqs: [ToolFaqItem, ToolFaqItem, ToolFaqItem, ToolFaqItem];
  otherHubsHeading: string;
  openToolLabel: string;
  backToLangHomeLabel: string;
}

export const REGIONAL_HUBS: RegionalHubConfig[] = [
  {
    lang: 'fr',
    countryCode: 'fr',
    path: '/fr/outils-gratuits-sans-inscription',
    hreflangs: ['fr', 'fr-FR'],
    marketLabel: 'France (FR)',
    footerLabel: 'France — Outils SEO & PDF Gratuits',
    seoTitle: 'Outils Gratuits en Ligne Sans Inscription — SEO, PDF & IA | France',
    h1: 'Outils Gratuits en Ligne Sans Inscription pour SEO, PDF et Productivité',
    metaDescription:
      'Accédez gratuitement aux meilleurs outils en ligne sans inscription en France : analyse SEO, générateur de mots clés, backlinks, signature PDF, OCR et rédaction IA 100 % navigateur.',
    heroBadge: 'Édition France · 100 % Gratuit · Sans Inscription',
    heroIntro:
      'Suite professionnelle d’outils SEO, PDF, bureautique et rédaction IA exécutés directement dans votre navigateur. Zéro compte requis, zéro filigrane et confidentialité totale de vos documents.',
    ctaBannerTitle: 'Hub France — Outils Pro SEO, PDF & IA Sans Inscription',
    ctaBannerDesc:
      'Retrouvez nos outils les plus demandés en France : générateur de mots clés, analyse SEO, vérificateur de backlinks et signature PDF gratuite.',
    ctaBannerBtn: 'Ouvrir le Hub France',
    trustPoints: [
      '100 % Gratuit & Sans Inscription',
      'Traitement Local Confidentiel (RGPD-Friendly)',
      'Zéro Filigrane sur Vos PDF & Exports',
    ],
    suites: [
      {
        id: 'seo',
        badge: 'SEO & Marketing Digital',
        title: 'Suite SEO & Référencement Naturel',
        subtitle: 'Auditez vos pages, trouvez des mots clés rentables et analysez vos liens retours sans abonnement payant.',
        accentRule: 'bg-[#C9A227]',
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        toolSlugs: [
          'seo-score-checker',
          'keyword-research-tool',
          'backlink-checker',
          'google-serp-checker',
          'rank-checker',
          'website-speed-checker',
          'domain-authority-checker',
        ],
      },
      {
        id: 'pdf-business',
        badge: 'Business & Juridique',
        title: 'Suite PDF Professionnelle, Factures & CV',
        subtitle: 'Signez des contrats PDF, convertissez en Word, extrayez le texte OCR et créez vos factures ou CV en un clic.',
        accentRule: 'bg-[#1D4ED8]',
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        toolSlugs: [
          'sign-pdf',
          'pdf-to-word',
          'ocr-pdf',
          'merge-pdf',
          'split-pdf',
          'compare-2-pdfs',
          'invoice-generator-global',
          'resume-builder-pro',
        ],
      },
      {
        id: 'writing-productivity',
        badge: 'Rédaction IA & Productivité',
        title: 'Suite Rédaction IA, Plagiat & Organisation',
        subtitle: 'Vérifiez l’originalité de vos textes, reformulez clairement et organisez votre journée ou budget sans créer de compte.',
        accentRule: 'bg-[#7C3AED]',
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        toolSlugs: [
          'ai-detector',
          'plagiarism-checker',
          'paraphrase-tool',
          'essay-writer',
          'daily-planner-maker',
          'budget-planner-maker',
        ],
      },
    ],
    howItWorksHeading: 'Comment utiliser nos outils gratuits en 3 étapes',
    howItWorksSteps: [
      {
        title: '1. Choisissez votre outil SEO, PDF ou IA',
        desc: 'Cliquez directement sur l’outil souhaité ci-dessus sans créer de compte ni saisir votre carte bancaire.',
      },
      {
        title: '2. Importez votre fichier ou saisissez vos données',
        desc: 'Le calcul s’exécute instantanément dans la mémoire de votre navigateur (Chrome, Safari, Firefox ou Edge).',
      },
      {
        title: '3. Téléchargez ou copiez un résultat propre',
        desc: 'Récupérez votre PDF signé, votre audit SEO ou votre export CSV immédiatement, sans filigrane.',
      },
    ],
    privacyHeading: 'Confidentialité & Traitement 100 % Navigateur',
    privacyBody:
      'Contrairement aux plateformes cloud classiques, nos utilitaires PDF, SEO et rédaction fonctionnent localement sur votre appareil. Vos contrats, factures et textes confidentiels ne sont jamais stockés ni revendus sur un serveur externe.',
    faqHeading: 'Questions fréquentes — Outils Gratuits France',
    faqs: [
      {
        question: 'Les outils SEO et PDF sont-ils vraiment gratuits sans inscription ?',
        answer: 'Oui. Chaque outil du hub France est accessible gratuitement sans création de compte, sans essai limité et sans filigrane sur les exports.',
      },
      {
        question: 'Mes documents PDF signés ou convertis sont-ils sécurisés ?',
        answer: 'Oui. Les opérations PDF s’effectuent directement dans votre navigateur afin que vos contrats et pièces administratives restent strictement privés.',
      },
      {
        question: 'Puis-je réaliser un audit SEO complet et une recherche de mots clés ?',
        answer: 'Oui. Combinez Analyse SEO, Générateur de Mots Clés, Vérificateur de Backlinks et Test de Vitesse pour optimiser vos pages pour Google France.',
      },
      {
        question: 'Ces outils fonctionnent-ils sur smartphone et ordinateur ?',
        answer: 'Oui. L’interface s’adapte automatiquement sur Windows, Mac, iPhone et Android sans aucune application à installer.',
      },
    ],
    otherHubsHeading: 'Autres Hubs Régionaux Populaires',
    openToolLabel: 'Ouvrir l’outil',
    backToLangHomeLabel: 'Accueil France (/fr/)',
  },
  {
    lang: 'de',
    countryCode: 'de',
    path: '/de/kostenlose-online-tools-ohne-anmeldung',
    hreflangs: ['de', 'de-DE'],
    marketLabel: 'Deutschland (DE)',
    footerLabel: 'Deutschland — Kostenlose SEO & PDF Tools',
    seoTitle: 'Kostenlose Online Tools Ohne Anmeldung — SEO, PDF & Business | DE',
    h1: 'Kostenlose Online-Tools Ohne Anmeldung für SEO, PDF & Business',
    metaDescription:
      'Nutzen Sie professionelle Online-Tools kostenlos ohne Anmeldung: SERP Checker, Keyword Recherche, Website SEO Check, PDF unterschreiben, OCR und KI-Texttools direkt im Browser.',
    heroBadge: 'Edition Deutschland · 100 % Kostenlos · Ohne Anmeldung',
    heroIntro:
      'Unsere leistungsstärksten Business-, SEO-, PDF- und Produktivitäts-Tools direkt im Browser. DSGVO-freundliche lokale Verarbeitung ohne Konto, ohne Abo und ohne Wasserzeichen.',
    ctaBannerTitle: 'Deutschland Hub — Top SEO, PDF & Business Tools Ohne Anmeldung',
    ctaBannerDesc:
      'Direktzugriff auf unsere meistgenutzten Tools im DACH-Raum: SERP Checker, Keyword Recherche, SEO Check und kostenloses PDF-Unterschreiben.',
    ctaBannerBtn: 'Deutschland-Hub öffnen',
    trustPoints: [
      '100 % Kostenlos & Ohne Anmeldung',
      'Lokale Browser-Verarbeitung (DSGVO-freundlich)',
      'Ohne Wasserzeichen & Ohne Tageslimit',
    ],
    suites: [
      {
        id: 'seo',
        badge: 'SEO & Online-Marketing',
        title: 'SEO & Google Ranking Suite',
        subtitle: 'Prüfen Sie Google SERP-Snippets, recherchieren Sie Keywords und analysieren Sie Backlinks & Domain Authority kostenlos.',
        accentRule: 'bg-[#C9A227]',
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        toolSlugs: [
          'seo-score-checker',
          'keyword-research-tool',
          'backlink-checker',
          'google-serp-checker',
          'rank-checker',
          'website-speed-checker',
          'domain-authority-checker',
        ],
      },
      {
        id: 'pdf-business',
        badge: 'Business & Recht',
        title: 'Business-PDF, Rechnungen & Lebenslauf Suite',
        subtitle: 'PDFs rechtssicher unterschreiben, in Word umwandeln, per OCR auslesen, vergleichen sowie Rechnungen und Lebensläufe erstellen.',
        accentRule: 'bg-[#1D4ED8]',
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        toolSlugs: [
          'sign-pdf',
          'pdf-to-word',
          'ocr-pdf',
          'merge-pdf',
          'split-pdf',
          'compare-2-pdfs',
          'invoice-generator-global',
          'resume-builder-pro',
        ],
      },
      {
        id: 'writing-productivity',
        badge: 'KI-Texte & Planung',
        title: 'KI-Textprüfung, Plagiat & Tagesplaner Suite',
        subtitle: 'KI-Texte erkennen, Plagiate prüfen, Sätze professionell umschreiben und Tages- oder Budgetpläne sofort exportieren.',
        accentRule: 'bg-[#7C3AED]',
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        toolSlugs: [
          'ai-detector',
          'plagiarism-checker',
          'paraphrase-tool',
          'essay-writer',
          'daily-planner-maker',
          'budget-planner-maker',
        ],
      },
    ],
    howItWorksHeading: 'So funktionieren unsere kostenlosen Online-Tools in 3 Schritten',
    howItWorksSteps: [
      {
        title: '1. Gewünschtes SEO-, PDF- oder Text-Tool wählen',
        desc: 'Starten Sie jedes Werkzeug sofort per Klick — ohne Registrierung, ohne E-Mail-Zwang und ohne Software-Download.',
      },
      {
        title: '2. Datei hochladen oder URL bzw. Text eingeben',
        desc: 'Alle Analysen und PDF-Bearbeitungen laufen schnell und lokal direkt in Ihrem Webbrowser.',
      },
      {
        title: '3. Ergebnis sauber herunterladen oder kopieren',
        desc: 'Exportieren Sie Ihr fertiges PDF, Ihren SEO-Bericht oder Ihre Keyword-CSV ohne Wasserzeichen.',
      },
    ],
    privacyHeading: 'Datenschutz & 100 % Browser-Verarbeitung',
    privacyBody:
      'Ihre sensiblen Verträge, Rechnungen und Textentwürfe bleiben auf Ihrem eigenen Gerät. Da unsere Tools clientseitig im Browser arbeiten, werden Dokumente nicht dauerhaft auf fremden Servern gespeichert.',
    faqHeading: 'Häufige Fragen — Kostenlose Online-Tools Deutschland',
    faqs: [
      {
        question: 'Sind alle SEO- und PDF-Tools wirklich kostenlos ohne Anmeldung?',
        answer: 'Ja. Alle Werkzeuge auf diesem Hub sind zu 100 % kostenfrei ohne Login, ohne Abo-Falle und ohne Wasserzeichen nutzbar.',
      },
      {
        question: 'Wie sicher ist das Unterschreiben und Umwandeln von PDFs im Browser?',
        answer: 'Sehr sicher: Die Verarbeitung erfolgt lokal in Ihrem Browser-Speicher, sodass vertrauliche Dokumente Ihr Gerät nicht verlassen.',
      },
      {
        question: 'Welche SEO-Tools helfen für bessere Google.de-Rankings?',
        answer: 'Nutzen Sie SERP Checker, Keyword Recherche, Website SEO Check und Domain Authority Prüfen, um Titel, Keywords und Technik gezielt zu optimieren.',
      },
      {
        question: 'Funktionieren die Tools auf Smartphone, Mac und Windows?',
        answer: 'Ja. Alle Tools laufen direkt in Chrome, Safari, Edge und Firefox auf Desktop-PCs, Laptops, Tablets und Smartphones.',
      },
    ],
    otherHubsHeading: 'Weitere Beliebte Regionale Hubs',
    openToolLabel: 'Tool öffnen',
    backToLangHomeLabel: 'Startseite Deutschland (/de/)',
  },
  {
    lang: 'es',
    countryCode: 'es',
    path: '/es/herramientas-gratis-sin-registro',
    hreflangs: ['es', 'es-ES', 'es-MX'],
    marketLabel: 'España y LATAM (ES)',
    footerLabel: 'España / LATAM — Herramientas SEO y PDF Gratis',
    seoTitle: 'Herramientas Online Gratis Sin Registro — SEO, PDF e IA | Español',
    h1: 'Herramientas Online Gratis Sin Registro de SEO, PDF y Productividad',
    metaDescription:
      'Usa las mejores herramientas gratis online sin registro en español: verificador de backlinks, comprobar SEO web, detector de IA, firmar PDF y convertir PDF a Word directo en tu navegador.',
    heroBadge: 'Edición Español · 100 % Gratis · Sin Registro',
    heroIntro:
      'Suite profesional de herramientas de SEO, documentos PDF, facturación y redacción con IA que funcionan 100 % en tu navegador. Sin cuentas, sin límites ocultos y sin marcas de agua.',
    ctaBannerTitle: 'Hub Español — Herramientas Pro de SEO, PDF e IA Sin Registro',
    ctaBannerDesc:
      'Accede al instante a nuestras herramientas más buscadas en España y Latinoamérica: backlinks, auditoría SEO, detector de IA y firma de PDF.',
    ctaBannerBtn: 'Abrir Hub en Español',
    trustPoints: [
      '100 % Gratis y Sin Registro',
      'Privacidad Total en tu Navegador',
      'Sin Marcas de Agua ni Límites Diarios',
    ],
    suites: [
      {
        id: 'seo',
        badge: 'SEO y Marketing Digital',
        title: 'Suite SEO y Posicionamiento Web',
        subtitle: 'Comprueba backlinks, analiza el score SEO de tu web, busca palabras clave y mide la velocidad de carga gratis.',
        accentRule: 'bg-[#C9A227]',
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        toolSlugs: [
          'seo-score-checker',
          'keyword-research-tool',
          'backlink-checker',
          'google-serp-checker',
          'rank-checker',
          'website-speed-checker',
          'domain-authority-checker',
        ],
      },
      {
        id: 'pdf-business',
        badge: 'Empresas y Documentos',
        title: 'Suite PDF Profesional, Facturas y Currículum',
        subtitle: 'Firma contratos PDF electrónicamente, convierte PDF a Word editable, aplica OCR, une/divide páginas y crea facturas o CV.',
        accentRule: 'bg-[#1D4ED8]',
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        toolSlugs: [
          'sign-pdf',
          'pdf-to-word',
          'ocr-pdf',
          'merge-pdf',
          'split-pdf',
          'compare-2-pdfs',
          'invoice-generator-global',
          'resume-builder-pro',
        ],
      },
      {
        id: 'writing-productivity',
        badge: 'Redacción IA y Productividad',
        title: 'Suite Detector de IA, Plagio y Planificación',
        subtitle: 'Detecta texto generado por IA, verifica plagio, parafrasea ensayos y organiza tu agenda diaria o presupuesto gratis.',
        accentRule: 'bg-[#7C3AED]',
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        toolSlugs: [
          'ai-detector',
          'plagiarism-checker',
          'paraphrase-tool',
          'essay-writer',
          'daily-planner-maker',
          'budget-planner-maker',
        ],
      },
    ],
    howItWorksHeading: 'Cómo usar nuestras herramientas gratis en 3 pasos',
    howItWorksSteps: [
      {
        title: '1. Elige la herramienta SEO, PDF o IA',
        desc: 'Abre cualquier utilidad con un clic sin crear cuenta ni descargar programas pesados.',
      },
      {
        title: '2. Sube tu archivo o pega tu texto o URL',
        desc: 'El procesamiento ocurre en segundos directamente dentro de tu navegador web.',
      },
      {
        title: '3. Descarga o copia tu resultado limpio',
        desc: 'Guarda tus PDFs firmados, informes SEO o listas de palabras clave sin marcas de agua.',
      },
    ],
    privacyHeading: 'Privacidad y Procesamiento 100 % en el Navegador',
    privacyBody:
      'Todos los archivos PDF, borradores y documentos se procesan de forma local en la memoria de tu dispositivo. Tus datos confidenciales nunca se suben ni se guardan en servidores externos.',
    faqHeading: 'Preguntas Frecuentes — Herramientas Gratis en Español',
    faqs: [
      {
        question: '¿Estas herramientas de SEO y PDF son realmente gratis y sin registro?',
        answer: 'Sí. Todas funcionan 100 % gratis sin pedir correo electrónico, tarjeta de crédito ni cuenta de usuario.',
      },
      {
        question: '¿Es seguro firmar documentos PDF o convertir PDF a Word aquí?',
        answer: 'Sí. El procesamiento se realiza de forma local en tu navegador, manteniendo tus contratos y facturas completamente privados.',
      },
      {
        question: '¿Sirven las herramientas SEO para posicionar webs en España y México?',
        answer: 'Sí. Puedes auditar el SEO on-page, verificar backlinks, investigar palabras clave y comprobar la velocidad web para cualquier mercado hispanohablante.',
      },
      {
        question: '¿Puedo usar estas utilidades desde el móvil Android o iPhone?',
        answer: 'Sí. Toda la plataforma está optimizada para Chrome y Safari móvil sin instalar aplicaciones.',
      },
    ],
    otherHubsHeading: 'Otros Hubs Regionales Populares',
    openToolLabel: 'Abrir herramienta',
    backToLangHomeLabel: 'Inicio Español (/es/)',
  },
  {
    lang: 'ja',
    countryCode: 'jp',
    path: '/ja/muryou-online-tools-touroku-fuyou',
    hreflangs: ['ja', 'ja-JP'],
    marketLabel: '日本 (JP)',
    footerLabel: '日本 — 無料オンラインSEO・PDFツール',
    seoTitle: '無料オンラインツール 登録不要 — SEO診断・PDF署名・ビジネスツール | 日本',
    h1: '登録不要の無料オンラインツール集（SEO診断・PDF・ビジネス業務）',
    metaDescription:
      '会員登録なし・完全無料で使える日本語オンラインツール集。SEOスコアチェック、検索順位確認、サイト表示速度測定、PDF電子署名・分割・Word変換までブラウザ完結で安全に処理。',
    heroBadge: '日本版ハブ · 完全無料 · 登録不要',
    heroIntro:
      'Web担当者・ビジネス実務・学生向けに厳選した高機能SEO・PDF・AIライティングツールをブラウザ上で即時利用できます。アカウント登録不要・透かしなし・ローカル処理で安心です。',
    ctaBannerTitle: '日本版ハブ — 登録不要の無料SEO・PDF・ビジネスツール集',
    ctaBannerDesc:
      'SEOスコア診断、検索順位チェック、表示速度測定、PDF署名・分割など日本で人気の高い無料ツールをまとめました。',
    ctaBannerBtn: '日本版ハブを開く',
    trustPoints: [
      '完全無料・会員登録不要',
      'ブラウザ完結の安全なローカル処理',
      '透かしなし・回数制限なし',
    ],
    suites: [
      {
        id: 'seo',
        badge: 'SEO・Webマーケティング',
        title: 'SEO診断・検索順位チェックツール群',
        subtitle: 'サイトのSEOスコア診断、キーワード調査、被リンク確認、表示速度測定を無料・登録不要で実行できます。',
        accentRule: 'bg-[#C9A227]',
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        toolSlugs: [
          'seo-score-checker',
          'keyword-research-tool',
          'backlink-checker',
          'google-serp-checker',
          'rank-checker',
          'website-speed-checker',
          'domain-authority-checker',
        ],
      },
      {
        id: 'pdf-business',
        badge: 'ビジネス・法務PDF',
        title: 'PDF電子署名・分割・Word変換・請求書ツール群',
        subtitle: '契約書のPDF署名、ページ分割・結合、OCRテキスト抽出、請求書・履歴書作成までブラウザで完結します。',
        accentRule: 'bg-[#1D4ED8]',
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        toolSlugs: [
          'sign-pdf',
          'pdf-to-word',
          'ocr-pdf',
          'merge-pdf',
          'split-pdf',
          'compare-2-pdfs',
          'invoice-generator-global',
          'resume-builder-pro',
        ],
      },
      {
        id: 'writing-productivity',
        badge: 'AI文章・業務効率化',
        title: 'AI文章チェック・剽窃確認・スケジュールツール群',
        subtitle: 'AI文章判定、コピペ・重複チェック、言い換えリライト、日々のスケジュール・予算管理をすぐに活用できます。',
        accentRule: 'bg-[#7C3AED]',
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        toolSlugs: [
          'ai-detector',
          'plagiarism-checker',
          'paraphrase-tool',
          'essay-writer',
          'daily-planner-maker',
          'budget-planner-maker',
        ],
      },
    ],
    howItWorksHeading: '無料オンラインツールの使い方（3ステップ）',
    howItWorksSteps: [
      {
        title: '1. 使いたいSEO・PDF・業務ツールを選択',
        desc: 'ログインやソフトのインストールは一切不要。目的のツールをクリックするだけですぐに起動します。',
      },
      {
        title: '2. ファイルを選択またはURL・文章を入力',
        desc: '処理はご利用のブラウザ内で高速に実行されるため、待ち時間がほとんどありません。',
      },
      {
        title: '3. 結果をそのままダウンロード・コピー',
        desc: '透かしなしのPDFやSEO診断レポート、CSVデータをワンクリックで保存できます。',
      },
    ],
    privacyHeading: 'プライバシー保護とブラウザ完結処理',
    privacyBody:
      'すべてのPDFファイルや業務ドキュメントはお使いの端末のブラウザメモリ上で直接処理されます。社外秘の契約書や請求書が外部サーバーに保存される心配はありません。',
    faqHeading: 'よくある質問 — 日本版無料オンラインツール',
    faqs: [
      {
        question: '本当に登録不要・完全無料で利用できますか？',
        answer: 'はい。メールアドレスの登録やクレジットカード入力は不要で、透かしや1日の回数制限もなく無料で使えます。',
      },
      {
        question: '機密性の高いPDF契約書を署名・分割しても安全ですか？',
        answer: '安全です。処理はブラウザ内でローカル完結するため、ファイルが第三者のサーバーへ保管されることはありません。',
      },
      {
        question: 'SEOスコア診断や検索順位チェックは日本語サイトに対応していますか？',
        answer: 'はい。日本語のタイトル・メタディスクリプション・本文・URLのSEOチェックやSERPプレビューに完全対応しています。',
      },
      {
        question: 'スマホ（iPhone・Android）からも使えますか？',
        answer: 'はい。SafariやChromeのモバイルブラウザからアプリ不要でそのまま操作・保存できます。',
      },
    ],
    otherHubsHeading: 'その他の人気地域ハブ',
    openToolLabel: 'ツールを開く',
    backToLangHomeLabel: '日本語トップ (/ja/)',
  },
  {
    lang: 'ru',
    countryCode: 'ru',
    path: '/ru/besplatnye-onlayn-instrumenty-bez-registracii',
    hreflangs: ['ru', 'ru-RU'],
    marketLabel: 'Россия и СНГ (RU)',
    footerLabel: 'Россия — Бесплатные SEO и PDF Инструменты',
    seoTitle: 'Бесплатные Онлайн Инструменты Без Регистрации — SEO, PDF и ИИ | RU',
    h1: 'Бесплатные Онлайн-Инструменты Без Регистрации: SEO, PDF и Текст',
    metaDescription:
      'Профессиональные бесплатные онлайн-инструменты без регистрации: проверка обратных ссылок, SEO аудит сайта, антиплагиат, конвертер PDF в Word и электронная подпись прямо в браузере.',
    heroBadge: 'Русскоязычный Хаб · 100% Бесплатно · Без Регистрации',
    heroIntro:
      'Подборка самых востребованных инструментов для SEO-анализа, работы с PDF-документами, проверки уникальности и бизнес-задач. Всё работает локально в браузере без входа и водяных знаков.',
    ctaBannerTitle: 'Хаб Россия и СНГ — Лучшие SEO, PDF и ИИ Инструменты Без Регистрации',
    ctaBannerDesc:
      'Быстрый доступ к проверке бэклинков, SEO-аудиту сайта, антиплагиату и конвертации PDF в Word без подписок.',
    ctaBannerBtn: 'Открыть Русский Хаб',
    trustPoints: [
      '100% Бесплатно и Без Регистрации',
      'Локальная Обработка в Браузере',
      'Без Водяных Знаков и Скрытых Лимитов',
    ],
    suites: [
      {
        id: 'seo',
        badge: 'SEO и Маркетинг',
        title: 'Инструменты SEO-Анализа и Позиций',
        subtitle: 'Проверяйте обратные ссылки, SEO-оценку страниц, ключевые слова, скорость загрузки и авторитет домена бесплатно.',
        accentRule: 'bg-[#C9A227]',
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        toolSlugs: [
          'seo-score-checker',
          'keyword-research-tool',
          'backlink-checker',
          'google-serp-checker',
          'rank-checker',
          'website-speed-checker',
          'domain-authority-checker',
        ],
      },
      {
        id: 'pdf-business',
        badge: 'Бизнес и PDF',
        title: 'PDF-Инструменты, Счета и Резюме',
        subtitle: 'Конвертируйте PDF в Word, ставьте электронную подпись, распознавайте сканы OCR, объединяйте и сравнивайте PDF.',
        accentRule: 'bg-[#1D4ED8]',
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        toolSlugs: [
          'sign-pdf',
          'pdf-to-word',
          'ocr-pdf',
          'merge-pdf',
          'split-pdf',
          'compare-2-pdfs',
          'invoice-generator-global',
          'resume-builder-pro',
        ],
      },
      {
        id: 'writing-productivity',
        badge: 'Текст, Антиплагиат и Планы',
        title: 'Проверка Текста, ИИ-Детектор и Планировщики',
        subtitle: 'Проверяйте тексты на плагиат и ИИ-генерацию, перефразируйте статьи и составляйте расписание или бюджет онлайн.',
        accentRule: 'bg-[#7C3AED]',
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        toolSlugs: [
          'ai-detector',
          'plagiarism-checker',
          'paraphrase-tool',
          'essay-writer',
          'daily-planner-maker',
          'budget-planner-maker',
        ],
      },
    ],
    howItWorksHeading: 'Как пользоваться бесплатными инструментами за 3 шага',
    howItWorksSteps: [
      {
        title: '1. Выберите нужный SEO, PDF или текстовый инструмент',
        desc: 'Нажмите на карточку сервиса — регистрация, SMS и привязка карты не требуются.',
      },
      {
        title: '2. Загрузите файл или вставьте URL / текст',
        desc: 'Обработка выполняется мгновенно прямо в вашем браузере без установки программ.',
      },
      {
        title: '3. Скачайте или скопируйте готовый результат',
        desc: 'Получите чистый документ, CSV-таблицу или отчёт без водяных знаков.',
      },
    ],
    privacyHeading: 'Конфиденциальность и 100% Локальная Обработка',
    privacyBody:
      'Все документы PDF, тексты и таблицы обрабатываются непосредственно в памяти вашего браузера. Личные файлы и коммерческие договоры остаются строго на вашем устройстве.',
    faqHeading: 'Частые вопросы — Бесплатные Инструменты Онлайн',
    faqs: [
      {
        question: 'Действительно ли все SEO и PDF инструменты бесплатны без регистрации?',
        answer: 'Да. Каждый сервис доступен бесплатно, без создания аккаунта, без подписок и без водяных знаков.',
      },
      {
        question: 'Безопасно ли конвертировать PDF в Word и проверять тексты на плагиат?',
        answer: 'Да. Обработка проходит локально на стороне браузера, поэтому ваши файлы и тексты не попадают в публичные базы.',
      },
      {
        question: 'Подходит ли SEO-аудит и проверка бэклинков для русскоязычных сайтов?',
        answer: 'Да. Все SEO-инструменты корректно работают с кириллицей, мета-тегами, анкорами и доменами .ru, .рф и .com.',
      },
      {
        question: 'Работают ли инструменты на телефоне и компьютере?',
        answer: 'Да. Сервис адаптирован под Android, iPhone, Windows и Mac без скачивания приложений.',
      },
    ],
    otherHubsHeading: 'Другие Популярные Региональные Хабы',
    openToolLabel: 'Открыть инструмент',
    backToLangHomeLabel: 'Главная страница (/ru/)',
  },
  {
    lang: 'pt',
    countryCode: 'br',
    path: '/pt/ferramentas-gratis-sem-cadastro',
    hreflangs: ['pt', 'pt-BR'],
    marketLabel: 'Brasil (PT-BR)',
    footerLabel: 'Brasil — Ferramentas SEO e PDF Grátis',
    seoTitle: 'Ferramentas Online Grátis Sem Cadastro — SEO, PDF e IA | Brasil',
    h1: 'Ferramentas Online Grátis Sem Cadastro para SEO, PDF e Produtividade',
    metaDescription:
      'Use as melhores ferramentas online grátis sem cadastro no Brasil: verificador de backlinks, análise SEO, pesquisa de palavras-chave, assinar PDF digitalmente e redação IA no navegador.',
    heroBadge: 'Edição Brasil · 100% Grátis · Sem Cadastro',
    heroIntro:
      'Suíte completa de ferramentas profissionais de SEO, PDF, faturas e produtividade com IA direto no seu navegador. Zero cadastro, zero marca d’água e privacidade total para seus arquivos.',
    ctaBannerTitle: 'Hub Brasil — Ferramentas Pro de SEO, PDF e IA Sem Cadastro',
    ctaBannerDesc:
      'Acesse direto nossas ferramentas mais usadas no Brasil: backlinks, análise SEO, palavras-chave e assinatura digital em PDF grátis.',
    ctaBannerBtn: 'Abrir Hub Brasil',
    trustPoints: [
      '100% Grátis e Sem Cadastro',
      'Processamento Privado no Navegador (LGPD-Friendly)',
      'Zero Marca d’Água em PDFs e Relatórios',
    ],
    suites: [
      {
        id: 'seo',
        badge: 'SEO e Marketing Digital',
        title: 'Suíte de SEO e Tráfego Orgânico',
        subtitle: 'Analise backlinks, verifique a pontuação SEO do site, pesquise palavras-chave e teste a velocidade de carregamento grátis.',
        accentRule: 'bg-[#C9A227]',
        accentBg: 'bg-[#C9A227]/15 text-[#9A7812]',
        toolSlugs: [
          'seo-score-checker',
          'keyword-research-tool',
          'backlink-checker',
          'google-serp-checker',
          'rank-checker',
          'website-speed-checker',
          'domain-authority-checker',
        ],
      },
      {
        id: 'pdf-business',
        badge: 'Negócios e Jurídico',
        title: 'Suíte PDF Profissional, Faturas e Currículo',
        subtitle: 'Assine contratos PDF online, converta PDF para Word, extraia texto com OCR, junte/divida páginas e crie faturas ou currículos.',
        accentRule: 'bg-[#1D4ED8]',
        accentBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
        toolSlugs: [
          'sign-pdf',
          'pdf-to-word',
          'ocr-pdf',
          'merge-pdf',
          'split-pdf',
          'compare-2-pdfs',
          'invoice-generator-global',
          'resume-builder-pro',
        ],
      },
      {
        id: 'writing-productivity',
        badge: 'Redação IA e Produtividade',
        title: 'Suíte Detector de IA, Plágio e Planejamento',
        subtitle: 'Detecte texto de IA, verifique plágio, reescreva parágrafos com clareza e organize sua rotina diária ou orçamento grátis.',
        accentRule: 'bg-[#7C3AED]',
        accentBg: 'bg-[#7C3AED]/10 text-[#7C3AED]',
        toolSlugs: [
          'ai-detector',
          'plagiarism-checker',
          'paraphrase-tool',
          'essay-writer',
          'daily-planner-maker',
          'budget-planner-maker',
        ],
      },
    ],
    howItWorksHeading: 'Como usar nossas ferramentas grátis em 3 passos',
    howItWorksSteps: [
      {
        title: '1. Escolha sua ferramenta de SEO, PDF ou IA',
        desc: 'Clique em qualquer ferramenta acima e comece na hora — sem criar conta e sem cartão de crédito.',
      },
      {
        title: '2. Envie o arquivo ou cole seu texto / URL',
        desc: 'O processamento roda em segundos direto na memória do seu navegador, sem baixar programas.',
      },
      {
        title: '3. Baixe ou copie o resultado limpo',
        desc: 'Salve seu PDF assinado, relatório SEO ou planilha CSV instantaneamente e sem marca d’água.',
      },
    ],
    privacyHeading: 'Privacidade e Processamento 100% no Navegador',
    privacyBody:
      'Seus contratos PDF, faturas e textos são processados localmente no seu próprio dispositivo. Nenhum documento confidencial fica armazenado em servidores de terceiros.',
    faqHeading: 'Perguntas Frequentes — Ferramentas Grátis Brasil',
    faqs: [
      {
        question: 'As ferramentas de SEO e PDF são realmente gratuitas e sem cadastro?',
        answer: 'Sim. Todos os recursos do Hub Brasil funcionam 100% grátis, sem login obrigatório, sem limites diários artificiais e sem marca d’água.',
      },
      {
        question: 'É seguro assinar PDF e converter documentos aqui?',
        answer: 'Sim. Tudo roda localmente no seu navegador para proteger contratos, boletos e documentos pessoais.',
      },
      {
        question: 'Posso usar as ferramentas SEO para ranquear sites no Google Brasil?',
        answer: 'Sim. Combine Análise SEO, Verificador de Backlinks, Pesquisa de Palavras-Chave e Teste de Velocidade para otimizar páginas em português.',
      },
      {
        question: 'Funciona no celular Android e iPhone sem instalar aplicativo?',
        answer: 'Sim. A interface responsiva funciona perfeitamente no Chrome e Safari de celulares, tablets e computadores.',
      },
    ],
    otherHubsHeading: 'Outros Hubs Regionais Populares',
    openToolLabel: 'Abrir ferramenta',
    backToLangHomeLabel: 'Início Brasil (/pt/)',
  },
];

export const REGIONAL_HUB_BY_PATH: Record<string, RegionalHubConfig> = Object.fromEntries(
  REGIONAL_HUBS.map((hub) => [hub.path, hub]),
);

export const REGIONAL_HUB_BY_LANG: Partial<Record<LangCode, RegionalHubConfig>> = Object.fromEntries(
  REGIONAL_HUBS.map((hub) => [hub.lang, hub]),
);

export const REGIONAL_HUB_BY_COUNTRY: Record<string, RegionalHubConfig> = Object.fromEntries(
  REGIONAL_HUBS.map((hub) => [hub.countryCode, hub]),
);

export function getRegionalHubByPath(pathname: string): RegionalHubConfig | undefined {
  const clean = (pathname.split('?')[0].split('#')[0] || '/').toLowerCase().replace(/\/+$/, '');
  return REGIONAL_HUB_BY_PATH[clean];
}

export function getRegionalHubByLang(lang: LangCode): RegionalHubConfig | undefined {
  return REGIONAL_HUB_BY_LANG[lang];
}

export function getRegionalHubByCountry(code: string): RegionalHubConfig | undefined {
  return REGIONAL_HUB_BY_COUNTRY[code.toLowerCase()];
}

export interface NativeHighRpmToolOverride {
  title: string;
  h1: string;
  description: string;
  editorialIntro: string;
  faqs: [ToolFaqItem, ToolFaqItem, ToolFaqItem, ToolFaqItem];
}

// Exact native-speaker high-RPM overrides for our Top 6 International Markets (28 exact tool x market targets)
export const NATIVE_HIGH_RPM_TOOL_OVERRIDES: Partial<
  Record<RegionalHubLang, Record<string, NativeHighRpmToolOverride>>
> = {
  fr: {
    'keyword-research-tool': {
      title: 'Générateur de Mots Clés Gratuit en Ligne (Sans Inscription)',
      h1: 'Générateur de Mots Clés Gratuit en Ligne',
      description:
        'Trouvez des idées de mots clés longue traîne, intentions de recherche et opportunités SEO en français gratuitement et sans inscription. Export CSV instantané.',
      editorialIntro:
        'Notre générateur de mots clés gratuit en ligne aide les éditeurs, agences SEO et e-commerçants francophones à identifier rapidement des requêtes à forte intention sur Google. Saisissez un thème principal pour obtenir des clusters informationnels, commerciaux et longue traîne prêts à exporter en CSV — sans compte ni limite quotidienne.',
      faqs: [
        {
          question: 'Comment utiliser ce générateur de mots clés gratuit sans inscription ?',
          answer: 'Entrez simplement votre mot clé principal ci-dessus puis lancez l’analyse. Vous obtenez des dizaines d’idées classées par intention de recherche, prêtes à être copiées ou téléchargées en CSV.',
        },
        {
          question: 'Comment trouver des mots clés longue traîne peu concurrentiels pour Google France ?',
          answer: 'Ciblez les expressions de 3 à 5 mots orientées action (« gratuit », « sans inscription », « comment ») qui convertissent mieux et se positionnent plus vite dans les SERP françaises.',
        },
        {
          question: 'Puis-je exporter ma liste de mots clés vers Excel ou Google Sheets ?',
          answer: 'Oui. Cliquez sur Télécharger après la génération pour obtenir un fichier CSV propre compatible avec Excel, Google Sheets et vos outils de suivi SEO.',
        },
        {
          question: 'Ce générateur de mots clés est-il vraiment gratuit et illimité ?',
          answer: 'Oui, il fonctionne à 100 % gratuitement dans votre navigateur sans inscription, sans carte bancaire et sans plafond de recherches.',
        },
      ],
    },
    'seo-score-checker': {
      title: 'Analyse SEO en Ligne & Score SEO Site Gratuit (Sans Inscription)',
      h1: 'Analyse SEO en Ligne & Score SEO Site Gratuit',
      description:
        'Évaluez le score SEO de votre site gratuitement en ligne sans inscription. Vérifiez balises title, méta descriptions, structure H1/H2 et optimisations on-page immédiates.',
      editorialIntro:
        'Lancez une analyse SEO en ligne complète pour diagnostiquer en quelques secondes les freins au référencement naturel de vos pages web. Notre outil calcule un score SEO sur 100 et vérifie la longueur des balises title, la densité lexicale, la hiérarchie des titres et la lisibilité directement dans votre navigateur.',
      faqs: [
        {
          question: 'Comment obtenir un bon score SEO pour se classer dans le Top 5 Google ?',
          answer: 'Visez un score supérieur à 80/100 avec une balise title entre 50 et 60 caractères, une méta description engageante (120–155 caractères), un H1 unique et un champ sémantique naturel.',
        },
        {
          question: 'Que vérifie cette analyse SEO en ligne gratuite ?',
          answer: 'Elle contrôle les balises SEO essentielles, la présence de vos mots clés cibles, la richesse du contenu, les titres Hn et les signaux de qualité éditoriale.',
        },
        {
          question: 'Dois-je créer un compte pour auditer plusieurs pages de mon site ?',
          answer: 'Non. Vous pouvez auditer autant de pages, articles de blog et fiches produits que nécessaire sans inscription ni abonnement.',
        },
        {
          question: 'Mes contenus analysés restent-ils confidentiels ?',
          answer: 'Oui. L’analyse s’exécute localement dans votre navigateur afin que vos brouillons et pages stratégiques ne soient jamais enregistrés ailleurs.',
        },
      ],
    },
    'backlink-checker': {
      title: 'Vérifier Backlinks Gratuit — Analyseur de Liens Retours en Ligne',
      h1: 'Vérifier Backlinks Gratuit — Analyseur de Liens Retours',
      description:
        'Vérifiez les backlinks, domaines référents, textes d’ancre et attributs dofollow/nofollow gratuitement en ligne sans inscription. Audit rapide de netlinking dans le navigateur.',
      editorialIntro:
        'L’analyse des liens retours (backlinks) est indispensable pour comprendre la popularité d’un site et affiner votre stratégie de netlinking. Collez votre code HTML ou votre liste de liens pour classer instantanément les domaines référents, repérer les ancres sur-optimisées et distinguer les liens dofollow des liens nofollow.',
      faqs: [
        {
          question: 'Comment vérifier les backlinks d’un site gratuitement en ligne ?',
          answer: 'Collez l’extrait HTML ou la liste de liens dans l’analyseur ci-dessus : l’outil extrait automatiquement les domaines référents, les textes d’ancre et les balises rel.',
        },
        {
          question: 'Quelle est la différence entre un backlink dofollow et nofollow ?',
          answer: 'Un lien dofollow transmet du jus SEO (autorité) vers la page cible, tandis qu’un lien rel="nofollow", "sponsored" ou "ugc" indique aux moteurs de ne pas transférer directement d’autorité.',
        },
        {
          question: 'Pourquoi surveiller la diversité des textes d’ancre ?',
          answer: 'Un profil d’ancres naturel mêlant nom de marque, URL nue et expressions descriptives protège votre site contre les filtres anti-spam de Google.',
        },
        {
          question: 'Cet analyseur de backlinks nécessite-t-il une inscription ?',
          answer: 'Non. Il est 100 % gratuit, sans compte obligatoire et permet d’exporter votre rapport en un clic.',
        },
      ],
    },
    'website-speed-checker': {
      title: 'Test de Vitesse Site Internet Gratuit (Core Web Vitals)',
      h1: 'Test de Vitesse Site Internet Gratuit (Core Web Vitals)',
      description:
        'Mesurez le temps de réponse de votre site web et obtenez des recommandations Core Web Vitals (LCP, CLS, INP) gratuitement en ligne sans inscription.',
      editorialIntro:
        'Un site lent pénalise à la fois votre taux de conversion et votre classement SEO mobile. Notre test de vitesse site internet gratuit mesure la latence de réponse en direct et identifie les optimisations prioritaires sur les Core Web Vitals (compression WebP, mise en cache, scripts différés) directement depuis votre navigateur.',
      faqs: [
        {
          question: 'Comment tester la vitesse de chargement de mon site internet gratuitement ?',
          answer: 'Saisissez l’URL complète de votre site ci-dessus et lancez le diagnostic pour mesurer le temps de réponse et recevoir une liste d’actions techniques.',
        },
        {
          question: 'Pourquoi les Core Web Vitals influencent-ils le référencement Google ?',
          answer: 'Google valorise les pages rapides et stables (LCP < 2,5 s, CLS < 0,1, INP < 200 ms) car elles offrent une meilleure expérience utilisateur sur mobile et ordinateur.',
        },
        {
          question: 'Quelles actions accélèrent le plus rapidement un site lent ?',
          answer: 'Convertissez vos images en WebP, activez le cache navigateur, différez les scripts JavaScript non critiques et évitez les polices bloquantes.',
        },
        {
          question: 'Y a-t-il une limite de tests de vitesse par jour ?',
          answer: 'Aucune limite. Vous pouvez tester vos pages avant et après chaque optimisation gratuitement et sans inscription.',
        },
      ],
    },
    'sign-pdf': {
      title: 'Signer un PDF en Ligne Gratuitement (Signature Électronique Sans Inscription)',
      h1: 'Signer un PDF en Ligne Gratuitement',
      description:
        'Ajoutez votre signature électronique sur vos contrats, devis et formulaires PDF en ligne gratuitement et sans inscription. Traitement 100 % privé dans votre navigateur.',
      editorialIntro:
        'Besoin de signer un contrat, un bail ou une attestation sans imprimante ni scanner ? Notre outil pour signer un PDF en ligne gratuitement vous permet de dessiner ou saisir votre signature électronique et de télécharger instantanément votre document propre, sans filigrane et sans jamais envoyer votre fichier sur un serveur externe.',
      faqs: [
        {
          question: 'Comment signer un PDF en ligne gratuitement sans imprimante ?',
          answer: 'Importez votre fichier PDF ci-dessus, indiquez ou tracez votre signature électronique, puis cliquez sur traiter pour télécharger le PDF signé prêt à envoyer par e-mail.',
        },
        {
          question: 'Mes contrats et documents PDF restent-ils confidentiels ?',
          answer: 'Oui. La signature s’applique localement dans la mémoire de votre navigateur : aucun contrat n’est téléversé ni conservé sur nos serveurs.',
        },
        {
          question: 'L’outil ajoute-t-il un filigrane sur mon PDF signé ?',
          answer: 'Jamais. Votre document PDF signé est 100 % propre et professionnel, sans logo ni mention publicitaire.',
        },
        {
          question: 'Puis-je signer un PDF depuis mon iPhone ou smartphone Android ?',
          answer: 'Oui. L’outil fonctionne directement sur Safari et Chrome mobile sans installer d’application.',
        },
      ],
    },
  },
  de: {
    'google-serp-checker': {
      title: 'Kostenlos SERP Checker & Google Ranking Check Online (Ohne Anmeldung)',
      h1: 'Kostenlos SERP Checker & Google Ranking Check Online',
      description:
        'Prüfen Sie Google SERP-Snippets, Pixelbreite von Title-Tags und Meta-Descriptions sowie Keyword-Sichtbarkeit kostenlos online ohne Anmeldung.',
      editorialIntro:
        'Mit unserem kostenlosen Google SERP Checker optimieren Sie Ihre Suchergebnis-Darstellung gezielt für maximale Klickraten (CTR) bei Google.de. Testen Sie Title-Pixelbreite, Meta-Description-Länge und Keyword-Platzierung in Echtzeit — komplett ohne Anmeldung und ohne Tageslimit.',
      faqs: [
        {
          question: 'Wie prüfe ich mein Google-Snippet mit dem SERP Checker kostenlos?',
          answer: 'Geben Sie SEO-Title, URL und Meta-Description oben ein. Der SERP Checker berechnet sofort die exakte Pixelbreite und zeigt, ob Google Ihren Text abschneidet.',
        },
        {
          question: 'Welche Länge ist ideal für Google Title und Meta-Description?',
          answer: 'Optimale Titles liegen bei 50–60 Zeichen (unter ca. 580 px) und Meta-Descriptions bei 120–155 Zeichen (unter ca. 920 px), um maximale Klicks zu erzielen.',
        },
        {
          question: 'Verbessert eine gute SERP-Vorschau meine organische Klickrate (CTR)?',
          answer: 'Ja. Klare Nutzenversprechen wie „Kostenlos“ und „Ohne Anmeldung“ sowie das Haupt-Keyword am Anfang des Titles erhöhen die CTR messbar.',
        },
        {
          question: 'Ist der Google SERP & Ranking Check wirklich ohne Anmeldung nutzbar?',
          answer: 'Ja. Sie können unbegrenzt viele Snippets und URLs kostenlos direkt im Browser prüfen.',
        },
      ],
    },
    'keyword-research-tool': {
      title: 'Keyword Recherche Kostenlos — Online Keyword Tool Ohne Anmeldung',
      h1: 'Keyword Recherche Kostenlos — Online Keyword Tool',
      description:
        'Finden Sie lukrative Long-Tail-Keywords, Suchintentionen und SEO-Themen für Google.de kostenlos ohne Anmeldung. Direkt als CSV exportierbar.',
      editorialIntro:
        'Eine präzise Keyword Recherche bildet das Fundament jeder erfolgreichen SEO-Strategie im DACH-Markt. Unser kostenloses Online Keyword Tool liefert sofort strukturierte Keyword-Cluster, W-Fragen und kaufstarke Long-Tail-Begriffe mit CSV-Export — ohne Registrierung und ohne monatliche Gebühren.',
      faqs: [
        {
          question: 'Wie führe ich eine kostenlose Keyword Recherche ohne teure SEO-Suiten durch?',
          answer: 'Geben Sie Ihr Hauptthema oben ein und starten Sie das Tool. Sie erhalten sofort gruppierte Long-Tail-Keywords, Fragen und Transaktions-Keywords zum Kopieren oder Herunterladen.',
        },
        {
          question: 'Warum sind Long-Tail-Keywords für schnelle Rankings so effektiv?',
          answer: 'Spezifische Suchphrasen mit 3 bis 5 Wörtern haben geringeren Wettbewerb und treffen exakt die Suchintention kaufbereiter Nutzer.',
        },
        {
          question: 'Kann ich die gefundenen Keywords als CSV für Excel speichern?',
          answer: 'Ja. Mit einem Klick auf Herunterladen exportieren Sie eine saubere CSV-Tabelle inklusive Suchintention und Schwierigkeitsgrad.',
        },
        {
          question: 'Gibt es ein tägliches Limit bei diesem Keyword Tool?',
          answer: 'Nein. Alle Abfragen laufen kostenlos, unbegrenzt und ohne Anmeldung direkt im Browser.',
        },
      ],
    },
    'seo-score-checker': {
      title: 'Website SEO Check & SEO Test Online Kostenlos (Sofort-Analyse)',
      h1: 'Website SEO Check & SEO Test Online Kostenlos',
      description:
        'Starten Sie einen kostenlosen Website SEO Check mit Sofort-Analyse ohne Anmeldung. Prüfen Sie Title, Meta-Tags, Überschriften, Keywords und OnPage-Faktoren.',
      editorialIntro:
        'Unser kostenloser Website SEO Check bewertet Ihre Seite anhand zentraler OnPage-Qualitätskriterien und zeigt sofort konkrete Optimierungspotenziale. Prüfen Sie Ihren SEO-Score von 0 bis 100 für Landingpages, Blogartikel und Online-Shops direkt im Browser — ohne E-Mail-Zwang.',
      faqs: [
        {
          question: 'Welcher SEO-Score gilt beim Website SEO Test als sehr gut?',
          answer: 'Ab 80 von 100 Punkten sind Title-Länge, Meta-Description, H1/H2-Struktur, Textlänge und Keyword-Verteilung solide für Top-Rankings aufgestellt.',
        },
        {
          question: 'Welche Faktoren überprüft der kostenlose SEO Check?',
          answer: 'Analysiert werden Title-Tag, Meta-Description, Keyword-Fokus, Überschriftenhierarchie, Textstruktur und Lesbarkeit für Desktop- und Mobilnutzer.',
        },
        {
          question: 'Kann ich mehrere Unterseiten kostenlos testen?',
          answer: 'Ja. Es gibt keine Beschränkung der geprüften URLs oder Texte und keine Anmeldung erforderlich.',
        },
        {
          question: 'Werden meine geprüften Texte gespeichert?',
          answer: 'Nein. Der gesamte SEO-Test läuft lokal im Browser, sodass Entwürfe und Unternehmensdaten privat bleiben.',
        },
      ],
    },
    'domain-authority-checker': {
      title: 'Domain Authority Prüfen & Backlinks Testen Kostenlos',
      h1: 'Domain Authority Prüfen & Backlinks Testen Kostenlos',
      description:
        'Prüfen Sie Domain Authority (DA), Vertrauenssignale, HTTPS-Hygiene und Domain-Stärke kostenlos online ohne Anmeldung.',
      editorialIntro:
        'Bewerten Sie die technische Vertrauenswürdigkeit und Autorität einer Domain in wenigen Sekunden. Unser kostenloser Domain Authority Checker analysiert HTTPS-Konfiguration, TLD-Vertrauen, URL-Struktur und zentrale SEO-Trust-Signale für Wettbewerbsanalysen und Linkaufbau.',
      faqs: [
        {
          question: 'Wie kann ich die Domain Authority (DA) einer Website kostenlos prüfen?',
          answer: 'Tragen Sie die gewünschte Domain oben ein und starten Sie die Analyse. Sie erhalten sofort eine Übersicht der Trust- und Autoritätssignale.',
        },
        {
          question: 'Wie steigere ich meine Domain Authority nachhaltig?',
          answer: 'Durch hochwertige redaktionelle Backlinks, saubere HTTPS/www-Canonicals, schnelle Ladezeiten und hilfreiche Fachinhalte.',
        },
        {
          question: 'Warum sind einheitliche www-Canonicals wichtig für Domain-Trust?',
          answer: 'Klare Weiterleitungen von non-www auf www verhindern Duplicate Content und bündeln alle Backlink-Signale auf einer einzigen kanonischen Domain.',
        },
        {
          question: 'Ist der Domain Authority Checker ohne Login nutzbar?',
          answer: 'Ja, zu 100 % kostenlos, ohne Konto und ohne Abfrage-Limit direkt im Browser.',
        },
      ],
    },
    'sign-pdf': {
      title: 'PDF Online Unterschreiben Kostenlos (Ohne Registrierung)',
      h1: 'PDF Online Unterschreiben Kostenlos',
      description:
        'Unterschreiben Sie PDF-Verträge, Anträge und Formulare kostenlos online ohne Registrierung. DSGVO-freundliche elektronische Signatur direkt im Browser.',
      editorialIntro:
        'Sparen Sie Papier und Drucker: Mit unserem Tool zum kostenlosen PDF Online Unterschreiben fügen Sie Ihre elektronische Unterschrift in Sekunden direkt auf Verträge, Vollmachten oder Rechnungen ein. Die Verarbeitung erfolgt lokal in Ihrem Browser ohne Upload auf fremde Server.',
      faqs: [
        {
          question: 'Wie kann ich ein PDF kostenlos online unterschreiben ohne Drucker?',
          answer: 'Laden Sie Ihr PDF oben hoch, geben Sie Ihre Signatur ein oder zeichnen Sie sie, und laden Sie das unterschriebene PDF sofort sauber herunter.',
        },
        {
          question: 'Ist das PDF-Unterschreiben DSGVO-freundlich und sicher?',
          answer: 'Ja. Ihr Dokument wird ausschließlich clientseitig in Ihrem Browser bearbeitet und nicht auf externen Servern gespeichert.',
        },
        {
          question: 'Wird ein Wasserzeichen auf das unterschriebene PDF gedruckt?',
          answer: 'Nein. Ihr Dokument bleibt komplett frei von Wasserzeichen oder Werbung.',
        },
        {
          question: 'Kann ich PDFs auch am Smartphone oder Tablet unterschreiben?',
          answer: 'Ja. Das Tool funktioniert auf iPhone, iPad, Android, Windows und Mac direkt im Browser.',
        },
      ],
    },
  },
  es: {
    'backlink-checker': {
      title: 'Verificador de Backlinks Gratis — Comprobar Backlinks de una Web',
      h1: 'Verificador de Backlinks Gratis Online',
      description:
        'Comprueba backlinks, dominios de referencia, textos ancla y enlaces dofollow o nofollow gratis online sin registro. Auditoría rápida de enlaces en tu navegador.',
      editorialIntro:
        'Analiza el perfil de enlaces entrantes y salientes de cualquier página con nuestro verificador de backlinks gratis. Pega tu código HTML o listado de URLs para identificar dominios de referencia, proporción dofollow/nofollow y variedad de anchor text al instante, sin crear cuentas ni pagar suscripciones.',
      faqs: [
        {
          question: '¿Cómo comprobar los backlinks de una web gratis online?',
          answer: 'Pega el código HTML de la página o tu lista de enlaces en el verificador de arriba para clasificar dominios de referencia, textos ancla y atributos rel al instante.',
        },
        {
          question: '¿Qué diferencia hay entre enlaces dofollow y nofollow?',
          answer: 'Los enlaces dofollow transmiten autoridad SEO a la web enlazada, mientras que los enlaces con rel="nofollow", "sponsored" o "ugc" indican a Google que no transfiera autoridad directa.',
        },
        {
          question: '¿Por qué importa diversificar el texto ancla (anchor text)?',
          answer: 'Combinar marca, URL limpia y términos descriptivos crea un perfil de enlaces natural y evita penalizaciones algorítmicas por sobreoptimización.',
        },
        {
          question: '¿Necesito registrarme para usar este verificador de backlinks?',
          answer: 'No. Es 100 % gratuito, sin registro y te permite descargar el informe completo desde tu navegador.',
        },
      ],
    },
    'seo-score-checker': {
      title: 'Comprobar SEO Web Online Gratis — Analizador y Score SEO',
      h1: 'Comprobar SEO Web Online Gratis — Analizador SEO',
      description:
        'Comprueba el SEO de tu web gratis online sin registro. Obtén tu puntuación SEO sobre 100, revisión de títulos, meta descripciones, encabezados y mejoras inmediatas.',
      editorialIntro:
        'Descubre qué impide que tu página alcance el Top 5 en Google. Nuestro analizador para comprobar el SEO web online evalúa títulos, meta descripciones, estructura H1/H2, densidad de palabras clave y legibilidad en segundos — 100 % gratis y sin registro.',
      faqs: [
        {
          question: '¿Qué puntuación SEO es recomendable para posicionar en Google?',
          answer: 'Una puntuación superior a 80/100 indica que tus títulos (50–60 caracteres), meta descripciones (120–155 caracteres), encabezados y palabras clave están bien optimizados.',
        },
        {
          question: '¿Qué analiza este comprobador de SEO online gratis?',
          answer: 'Revisa metadatos críticos, distribución de palabras clave, jerarquía de encabezados, extensión del contenido y consejos prácticos de SEO on-page.',
        },
        {
          question: '¿Puedo auditar varias páginas de mi tienda o blog sin pagar?',
          answer: 'Sí. No hay límites diarios ni muros de pago; analiza tantas páginas como necesites sin registrarte.',
        },
        {
          question: '¿Se guardan mis textos o datos privados en un servidor?',
          answer: 'No. Todo el análisis se ejecuta localmente en tu navegador para máxima privacidad.',
        },
      ],
    },
    'ai-detector': {
      title: 'Detector de IA Gratis Online — Comprobar Texto Generado por IA',
      h1: 'Detector de IA Gratis Online',
      description:
        'Comprueba si un texto fue escrito por IA (ChatGPT, Claude, Gemini) o por un humano gratis online sin registro. Análisis de perplejidad y variación por frases.',
      editorialIntro:
        'Verifica ensayos, artículos académicos y textos SEO antes de publicar con nuestro detector de IA gratis online. Evalúa la variación en longitud de oraciones, repetición léxica y patrones típicos de modelos de lenguaje directamente en tu navegador — sin registro y sin guardar tus textos.',
      faqs: [
        {
          question: '¿Cómo comprobar si un texto está hecho con inteligencia artificial gratis?',
          answer: 'Pega tu redacción o ensayo en el recuadro superior y ejecuta el análisis. Verás el porcentaje estimado de probabilidad de IA junto con métricas de variedad sintáctica.',
        },
        {
          question: '¿Es 100 % infalible cualquier detector de texto IA?',
          answer: 'Ningún detector automático garantiza 100 % de precisión absoluta; usa el resultado como una estimación orientativa combinada con revisión humana.',
        },
        {
          question: '¿Puedo analizar textos largos en español sin crear cuenta?',
          answer: 'Sí. El detector soporta español y otros 39 idiomas sin registro obligatorio ni límites restrictivos.',
        },
        {
          question: '¿Mi ensayo o trabajo universitario queda almacenado en internet?',
          answer: 'Nunca. El análisis ocurre dentro de tu navegador y tus textos no se indexan ni se guardan en bases externas.',
        },
      ],
    },
    'sign-pdf': {
      title: 'Firmar PDF Online Gratis — Firma Electrónica Sin Registro',
      h1: 'Firmar PDF Online Gratis — Firma Electrónica',
      description:
        'Firma contratos, nóminas y formularios PDF online gratis con firma electrónica sin registro y sin marcas de agua. 100 % privado en tu navegador.',
      editorialIntro:
        'Firma cualquier contrato, autorización o presupuesto en segundos sin imprimir una sola hoja. Con nuestra herramienta para firmar PDF online gratis puedes añadir tu firma electrónica directamente desde tu ordenador o móvil con privacidad total en tu navegador.',
      faqs: [
        {
          question: '¿Cómo firmar un archivo PDF online gratis sin imprimir?',
          answer: 'Sube tu documento PDF arriba, escribe o dibuja tu firma electrónica y descarga el PDF firmado en cuestión de segundos.',
        },
        {
          question: '¿Es seguro firmar contratos y documentos personales aquí?',
          answer: 'Sí. El firmado se procesa localmente en la memoria de tu navegador, por lo que tus documentos nunca salen de tu dispositivo.',
        },
        {
          question: '¿Aparecerá alguna marca de agua en el PDF firmado?',
          answer: 'No. Tu archivo PDF descargado queda completamente limpio y listo para compartir.',
        },
        {
          question: '¿Funciona para firmar PDF desde el móvil (Android o iPhone)?',
          answer: 'Sí. Puedes abrir y firmar documentos PDF desde Safari o Chrome móvil sin instalar apps.',
        },
      ],
    },
    'pdf-to-word': {
      title: 'Convertir de PDF a Word Gratis Online (Sin Registro)',
      h1: 'Convertir de PDF a Word Gratis Online',
      description:
        'Convierte archivos PDF a documentos Word (DOCX) editables gratis online sin registro y sin marca de agua. Conversión rápida y privada en tu navegador.',
      editorialIntro:
        'Transforma documentos PDF estáticos en archivos Word editables sin volver a escribir un solo párrafo. Nuestra herramienta para convertir de PDF a Word gratis online trabaja directamente en tu navegador para conservar texto claro y proteger tus archivos confidenciales.',
      faqs: [
        {
          question: '¿Cómo convertir un archivo PDF a Word editable gratis sin registro?',
          answer: 'Arrastra o selecciona tu archivo PDF arriba, haz clic en procesar y descarga tu documento Word (.docx) al instante.',
        },
        {
          question: '¿Qué hago si mi PDF es una imagen escaneada?',
          answer: 'Para documentos escaneados sin capa de texto seleccionable, utiliza primero nuestra herramienta gratuita OCR PDF para extraer el texto.',
        },
        {
          question: '¿Mis archivos PDF se suben a servidores externos?',
          answer: 'No. La conversión ocurre localmente en tu navegador para garantizar la confidencialidad de tus documentos.',
        },
        {
          question: '¿Hay límite de tamaño o número de conversiones al día?',
          answer: 'No hay límites diarios ni cuentas obligatorias; convierte tus documentos PDF a Word gratis siempre que lo necesites.',
        },
      ],
    },
  },
  ja: {
    'seo-score-checker': {
      title: 'SEOスコア チェック無料 — サイトSEO診断ツール（登録不要）',
      h1: 'SEOスコア チェック無料 — サイトSEO診断ツール',
      description:
        '登録不要・完全無料でサイトのSEOスコアを即時診断。タイトル文字数、メタディスクリプション、見出し構造、キーワード最適化をブラウザでチェックできます。',
      editorialIntro:
        'WebページがGoogle検索で上位表示されるために必要な内部SEO項目を100点満点でスコア化します。タイトル・説明文の文字数、主要キーワードの配置、見出しバランスまでブラウザ内で即時診断できる無料SEOチェックツールです。',
      faqs: [
        {
          question: '無料でサイトのSEOスコアをチェックするにはどうすればよいですか？',
          answer: '上のフォームにページタイトル・メタディスクリプション・対象キーワード・本文を入力して実行するだけで、100点満点のスコアと改善提案が表示されます。',
        },
        {
          question: 'Google上位表示の目安となるSEOスコアは何点ですか？',
          answer: '80点以上が目安です。日本語タイトルは30〜35文字前後、メタディスクリプションは70〜120文字程度でキーワードを自然に含めるとクリック率が向上します。',
        },
        {
          question: '会員登録やツール利用回数に制限はありますか？',
          answer: '登録不要・回数無制限で何ページでも無料でSEO診断を行えます。',
        },
        {
          question: '入力した記事下書きやサイト情報は外部に保存されますか？',
          answer: 'いいえ。診断はすべてお使いのブラウザ上でローカル実行されるため、未公開記事でも安心です。',
        },
      ],
    },
    'rank-checker': {
      title: '検索順位チェックツール 無料 — Google SERP順位確認（登録不要）',
      h1: '検索順位チェックツール 無料 — Google SERP順位確認',
      description:
        '登録不要・無料で使える検索順位チェック＆Google SERP可視性確認ツール。対象キーワードとドメインの検索最適化状況をブラウザですぐに分析できます。',
      editorialIntro:
        '狙ったキーワードに対する自サイト・競合サイトの検索可視性やSERP最適化ポイントをすばやく点検できる無料ツールです。専用ソフトのインストールやアカウント登録なしで、SEO施策の優先順位付けに役立ちます。',
      faqs: [
        {
          question: '検索順位チェックツールは登録不要・無料で使えますか？',
          answer: 'はい。会員登録やAPIキーの設定なしで、ブラウザからすぐにキーワードとドメインの検索最適化状況を確認できます。',
        },
        {
          question: 'Google検索順位を上げるためにまず確認すべき点は？',
          answer: '検索意図に合ったタイトルタグ、明確なH1見出し、ページ表示速度、被リンクおよび内部リンク構造の改善が効果的です。',
        },
        {
          question: 'スマホ（iPhone・Android）からも順位チェックできますか？',
          answer: 'はい。モバイルブラウザでもPCと同様に快適に動作します。',
        },
        {
          question: '他のSEOツールと組み合わせて使えますか？',
          answer: 'はい。SEOスコア診断、キーワード調査、表示速度測定と併用することで効率よく検索上位を目指せます。',
        },
      ],
    },
    'website-speed-checker': {
      title: 'サイト 表示速度 測定 無料 — Webページ速度テスト',
      h1: 'サイト 表示速度 測定 無料 — Webページ速度テスト',
      description:
        '登録不要・無料でWebサイトの表示速度と応答レイテンシを測定。Core Web Vitals（LCP・CLS・INP）の改善ヒントも確認できる高速ページ速度テストです。',
      editorialIntro:
        'Webページの読み込み速度は直帰率・コンバージョン率・Google検索順位に直結します。URLを入力するだけでサーバー応答速度を測定し、画像WebP化やキャッシュ設定などCore Web Vitals改善の要点をすぐ確認できます。',
      faqs: [
        {
          question: 'サイトの表示速度を無料で測定する方法は？',
          answer: '測定したいサイトのURLを入力して実行ボタンを押すだけで、応答時間とスピード改善のヒントが即座に表示されます。',
        },
        {
          question: 'Core Web Vitalsの改善はSEOに効果がありますか？',
          answer: 'はい。LCP（読み込み速度）、CLS（レイアウトのずれ）、INP（操作応答性）を改善することでモバイル体験と検索評価の両方が向上します。',
        },
        {
          question: '重いWebサイトを最速で軽量化する方法は？',
          answer: '画像のWebP圧縮、不要JavaScriptの遅延読み込み、ブラウザキャッシュヘッダーの設定が最も効果的です。',
        },
        {
          question: '1日に何回まで表示速度テストを実行できますか？',
          answer: '回数制限はありません。改善前後の比較テストを登録不要で何度でも行えます。',
        },
      ],
    },
    'sign-pdf': {
      title: 'PDF 署名 オンライン 無料 — 電子サイン・押印ツール（登録不要）',
      h1: 'PDF 署名 オンライン 無料 — 電子サイン・押印ツール',
      description:
        '登録不要・無料でPDF契約書や申請書に電子サインを追加。透かしなし・100%ブラウザ内処理で機密文書も安心して署名できます。',
      editorialIntro:
        '印刷やスキャンの手間を省き、契約書・見積書・申込書PDFへブラウザ上から素早く電子サインを追加できます。ファイルは外部サーバーへアップロードされず端末内で完結するため、ビジネス文書にも安心してご利用いただけます。',
      faqs: [
        {
          question: 'PDFにオンラインで無料署名するにはどうすればよいですか？',
          answer: '上のエリアにPDFファイルをアップロードし、署名テキストまたは手書きサインを設定して処理を実行すると、署名済みPDFをすぐに保存できます。',
        },
        {
          question: '署名したPDFに透かしやロゴは入りますか？',
          answer: '一切入りません。ビジネス提出用としてそのまま使えるきれいなPDFが出力されます。',
        },
        {
          question: '社外秘のPDF契約書をアップロードしても安全ですか？',
          answer: 'はい。すべてのPDF処理はお使いのブラウザメモリ内で完結し、サーバー上にファイルが保存されることはありません。',
        },
        {
          question: 'スマートフォンからPDF署名できますか？',
          answer: 'はい。iPhoneのSafariやAndroidのChromeからアプリ不要で署名・保存が可能です。',
        },
      ],
    },
    'split-pdf': {
      title: 'PDF 分割 オンライン 無料 — ページ抽出・結合ツール（登録不要）',
      h1: 'PDF 分割 オンライン 無料 — ページ抽出ツール',
      description:
        '登録不要・無料でPDFファイルを1ページ単位や指定範囲に分割・抽出。透かしなし、100%ブラウザ完結で安全にPDFを分けられます。',
      editorialIntro:
        '複数ページのPDF資料から必要なページだけを取り出したり、ファイルごとに分割したいときに便利な無料オンラインPDF分割ツールです。Adobe Acrobat不要・登録不要で、元の画質とフォントを保ったままブラウザ上で高速分割します。',
      faqs: [
        {
          question: 'PDFをオンラインで無料分割する方法は？',
          answer: 'PDFファイルを選択して処理を実行するだけで、各ページまたは指定範囲をきれいなPDFファイルとしてダウンロードできます。',
        },
        {
          question: 'PDFを分割すると文字や画像の画質は落ちますか？',
          answer: 'いいえ。元のフォント・ベクター文字・解像度をそのまま維持した状態で分割されます。',
        },
        {
          question: '分割後に特定のページだけ結合することもできますか？',
          answer: 'はい。関連ツールの「PDF結合」や「ページ削除」と組み合わせれば自在にページ構成を編集できます。',
        },
        {
          question: '機密PDFを分割しても外部サーバーに残りませんか？',
          answer: '残りません。処理はブラウザ内でローカル実行されるため、ファイルは端末外へ保存されません。',
        },
      ],
    },
  },
  ru: {
    'backlink-checker': {
      title: 'Проверка Обратных Ссылок Онлайн Бесплатно — Анализ Бэклинков',
      h1: 'Проверка Обратных Ссылок Онлайн Бесплатно',
      description:
        'Проверьте обратные ссылки (бэклинки), ссылающиеся домены, анкоры и атрибуты dofollow/nofollow онлайн бесплатно без регистрации.',
      editorialIntro:
        'Оцените ссылочный профиль сайта быстро и без платных тарифов. Наш инструмент для проверки обратных ссылок онлайн извлекает ссылающиеся домены, распределение анкоров и соотношение dofollow/nofollow прямо в браузере.',
      faqs: [
        {
          question: 'Как проверить обратные ссылки сайта онлайн бесплатно?',
          answer: 'Вставьте HTML-код страницы или список ссылок в форму выше — инструмент автоматически определит ссылающиеся домены, анкоры и типы ссылок.',
        },
        {
          question: 'Чем отличаются ссылки dofollow и nofollow для SEO?',
          answer: 'Dofollow-ссылки передают ссылочный вес поисковым системам, а ссылки с атрибутом rel="nofollow", "sponsored" или "ugc" не передают прямой вес.',
        },
        {
          question: 'Почему важно анализировать анкор-лист сайта?',
          answer: 'Естественный анкор-лист с брендовыми и безанкорными ссылками повышает доверие Google и Яндекса и снижает риск санкций.',
        },
        {
          question: 'Нужна ли регистрация для анализа бэклинков?',
          answer: 'Нет. Сервис полностью бесплатный, работает без регистрации и позволяет скачать отчёт в один клик.',
        },
      ],
    },
    'seo-score-checker': {
      title: 'Проверить SEO Сайта Онлайн Бесплатно — Полный SEO Аудит',
      h1: 'Проверить SEO Сайта Онлайн Бесплатно — SEO Аудит',
      description:
        'Проведите бесплатный SEO аудит сайта онлайн без регистрации. Оценка SEO от 0 до 100, проверка Title, Description, заголовков H1/H2 и ключевых слов.',
      editorialIntro:
        'Выявите технические и текстовые ошибки, мешающие росту трафика в Google и Яндексе. Бесплатная проверка SEO сайта онлайн рассчитывает общий балл оптимизации и даёт понятный чек-лист исправлений без регистрации.',
      faqs: [
        {
          question: 'Какой балл SEO считается хорошим для выхода в Топ-5?',
          answer: 'Результат выше 80 из 100 означает оптимальную длину Title (50–60 символов) и Description (120–155 символов), грамотную структуру заголовков и баланс ключевых слов.',
        },
        {
          question: 'Что именно проверяет бесплатный SEO аудит онлайн?',
          answer: 'Инструмент проверяет мета-теги, плотность ключевых слов, объём и читабельность текста, структуру заголовков и обрезку сниппета в поиске.',
        },
        {
          question: 'Есть ли ограничение на количество проверок в день?',
          answer: 'Ограничений нет — проверяйте любые лендинги, статьи и карточки товаров бесплатно и без входа.',
        },
        {
          question: 'Остаются ли мои тексты и данные сайта конфиденциальными?',
          answer: 'Да. Весь анализ выполняется локально в вашем браузере и не сохраняется на сторонних серверах.',
        },
      ],
    },
    'plagiarism-checker': {
      title: 'Проверка Текста на Плагиат Онлайн Бесплатно — Антиплагиат',
      h1: 'Проверка Текста на Плагиат Онлайн Бесплатно',
      description:
        'Проверьте эссе, статьи и курсовые на уникальность и повторы фраз онлайн бесплатно без регистрации. Быстрый антиплагиат прямо в браузере.',
      editorialIntro:
        'Убедитесь в оригинальности статьи, диплома или коммерческого текста перед публикацией. Наш бесплатный онлайн-антиплагиат анализирует повторяющиеся шинглы, шаблонные обороты и процент уникальности прямо в браузере без сохранения ваших текстов в сторонние базы.',
      faqs: [
        {
          question: 'Как проверить текст на плагиат онлайн бесплатно без регистрации?',
          answer: 'Вставьте ваш текст в поле выше и нажмите кнопку проверки — инструмент рассчитает процент оригинальности и выделит повторяющиеся фрагменты.',
        },
        {
          question: 'Сохраняются ли проверенные курсовые и статьи в базе антиплагиата?',
          answer: 'Никогда. Проверка выполняется локально в браузере, поэтому ваш текст остаётся на 100% приватным и не попадает в индекс.',
        },
        {
          question: 'Подходит ли антиплагиат для текстов на русском языке?',
          answer: 'Да. Поддерживается кириллица, латиница и ещё 38 языков без ограничений по регистрации.',
        },
        {
          question: 'Как быстро повысить уникальность текста после проверки?',
          answer: 'Воспользуйтесь нашим бесплатным инструментом перефразирования в блоке ниже, чтобы переработать повторяющиеся предложения.',
        },
      ],
    },
    'pdf-to-word': {
      title: 'Конвертировать PDF в Word Онлайн Бесплатно (Без Регистрации)',
      h1: 'Конвертировать PDF в Word Онлайн Бесплатно',
      description:
        'Переведите PDF в редактируемый документ Word (DOCX) онлайн бесплатно без регистрации и без водяных знаков. Быстрая приватная конвертация в браузере.',
      editorialIntro:
        'Преобразуйте любой PDF-файл в удобный для редактирования документ Word (DOCX) за пару секунд. Конвертация выполняется прямо в вашем браузере — без установки программ, без водяных знаков и без загрузки личных файлов на чужие серверы.',
      faqs: [
        {
          question: 'Как перевести PDF в Word онлайн бесплатно без регистрации?',
          answer: 'Загрузите файл PDF в форму выше и нажмите запуск обработки — готовый документ DOCX скачается сразу без регистрации.',
        },
        {
          question: 'Что делать, если PDF представляет собой отсканированное изображение?',
          answer: 'Для сканов без текстового слоя используйте наш бесплатный инструмент OCR PDF для распознавания текста.',
        },
        {
          question: 'Безопасно ли конвертировать договоры и паспорта в этом сервисе?',
          answer: 'Да. Вся обработка проходит локально на вашем устройстве внутри браузера.',
        },
        {
          question: 'Добавляются ли водяные знаки или ограничения по числу файлов?',
          answer: 'Нет. Вы получаете чистый файл Word без водяных знаков и без дневных лимитов.',
        },
      ],
    },
  },
  pt: {
    'backlink-checker': {
      title: 'Verificador de Backlinks Grátis — Analisar Backlinks de um Site',
      h1: 'Verificador de Backlinks Grátis Online',
      description:
        'Analise backlinks, domínios de referência, textos âncora e links dofollow ou nofollow grátis online sem cadastro. Auditoria rápida direto no navegador.',
      editorialIntro:
        'Acompanhe a qualidade dos links que apontam para seu site ou concorrentes com nosso verificador de backlinks grátis. Cole o HTML da página ou sua lista de links para classificar domínios de referência, atributos dofollow/nofollow e variedade de texto âncora sem criar conta.',
      faqs: [
        {
          question: 'Como verificar os backlinks de um site grátis online?',
          answer: 'Cole o HTML ou a lista de links no verificador acima para identificar instantaneamente domínios de referência, textos âncora e atributos rel.',
        },
        {
          question: 'Qual a diferença entre backlink dofollow e nofollow?',
          answer: 'Links dofollow transferem autoridade SEO para o site de destino, enquanto links nofollow, sponsored ou ugc sinalizam ao Google para não passar autoridade direta.',
        },
        {
          question: 'Por que a diversidade de texto âncora é importante para SEO?',
          answer: 'Misturar marca, URL limpa e termos descritivos mantém um perfil de links natural e evita punições por excesso de otimização.',
        },
        {
          question: 'Este verificador de backlinks exige cadastro ou assinatura?',
          answer: 'Não. É 100% gratuito, sem login e permite baixar o relatório completo no navegador.',
        },
      ],
    },
    'seo-score-checker': {
      title: 'Análise SEO Online Grátis — Verificar Score SEO do Site',
      h1: 'Análise SEO Online Grátis — Score SEO do Site',
      description:
        'Faça uma análise SEO online grátis sem cadastro e descubra o score SEO do seu site de 0 a 100. Revise title, meta description, headings e palavras-chave na hora.',
      editorialIntro:
        'Descubra rapidamente o que melhorar nas suas páginas para conquistar o Top 5 no Google Brasil. Nossa análise SEO online grátis calcula sua pontuação de 0 a 100 e verifica tamanho do título, meta descrição, hierarquia de títulos H1/H2 e uso natural de palavras-chave direto no navegador.',
      faqs: [
        {
          question: 'Qual é uma boa pontuação na análise SEO do site?',
          answer: 'Um score acima de 80/100 mostra títulos entre 50–60 caracteres, meta descrições entre 120–155 caracteres, boa estrutura de títulos e foco claro na palavra-chave.',
        },
        {
          question: 'O que esta ferramenta gratuita de análise SEO avalia?',
          answer: 'Ela audita tags de título, meta descrição, densidade de palavras-chave, estrutura de conteúdo e dicas práticas de SEO on-page.',
        },
        {
          question: 'Posso analisar várias páginas do meu blog ou loja virtual grátis?',
          answer: 'Sim. Não existe limite diário de auditorias nem exigência de cadastro.',
        },
        {
          question: 'Os textos e dados do meu site ficam salvos em algum servidor?',
          answer: 'Não. Toda a análise roda localmente no seu navegador com privacidade total.',
        },
      ],
    },
    'keyword-research-tool': {
      title: 'Pesquisar Palavras-Chave Grátis — Gerador de Keywords Online',
      h1: 'Pesquisar Palavras-Chave Grátis — Gerador de Keywords',
      description:
        'Pesquise palavras-chave grátis online sem cadastro. Descubra termos de cauda longa, intenção de busca e ideias de conteúdo SEO com exportação em CSV.',
      editorialIntro:
        'Encontre termos com alta intenção de busca no Google Brasil sem pagar por suítes caras de SEO. Digite um tópico principal no gerador de keywords online para receber clusters de palavras-chave de cauda longa, perguntas frequentes e termos comerciais prontos para baixar em CSV.',
      faqs: [
        {
          question: 'Como pesquisar palavras-chave grátis para SEO sem ferramentas pagas?',
          answer: 'Digite seu tema principal acima e clique para gerar. Você verá grupos organizados por intenção de busca e dificuldade, prontos para copiar ou exportar em CSV.',
        },
        {
          question: 'Por que palavras-chave de cauda longa ranqueiam mais rápido?',
          answer: 'Expressões específicas de 3 a 5 palavras têm menos concorrência e atraem visitantes com intenção clara de ação ou compra.',
        },
        {
          question: 'Posso exportar a lista de keywords para Excel ou Google Planilhas?',
          answer: 'Sim. Clique em Baixar após a geração para salvar um arquivo CSV pronto para importação.',
        },
        {
          question: 'Este gerador de palavras-chave é realmente gratuito e sem cadastro?',
          answer: 'Sim, 100% grátis, ilimitado e funciona direto no navegador sem criar conta.',
        },
      ],
    },
    'sign-pdf': {
      title: 'Assinar PDF Online Grátis — Assinatura Digital Sem Cadastro',
      h1: 'Assinar PDF Online Grátis — Assinatura Digital',
      description:
        'Assine contratos, recibos e formulários PDF online grátis sem cadastro e sem marca d’água. Processamento 100% privado direto no seu navegador.',
      editorialIntro:
        'Assine documentos e contratos PDF em segundos pelo celular ou computador sem precisar imprimir. Nossa ferramenta para assinar PDF online grátis insere sua assinatura diretamente no navegador, mantendo seus arquivos confidenciais 100% privados no seu dispositivo.',
      faqs: [
        {
          question: 'Como assinar um PDF online grátis sem impressora?',
          answer: 'Envie seu arquivo PDF acima, digite ou desenhe sua assinatura e baixe o documento PDF assinado imediatamente.',
        },
        {
          question: 'É seguro assinar contratos e documentos pessoais neste site?',
          answer: 'Sim. Todo o processo ocorre localmente na memória do navegador — seus arquivos não são enviados para servidores externos.',
        },
        {
          question: 'O PDF assinado fica com alguma marca d’água?',
          answer: 'Nunca. O documento final é totalmente limpo e pronto para envio profissional.',
        },
        {
          question: 'Posso assinar arquivos PDF pelo celular Android ou iPhone?',
          answer: 'Sim. Funciona direto no Chrome e Safari mobile sem instalar aplicativos.',
        },
      ],
    },
  },
};

export function getNativeHighRpmToolOverride(
  slug: string,
  lang: LangCode,
): NativeHighRpmToolOverride | null {
  const byLang = NATIVE_HIGH_RPM_TOOL_OVERRIDES[lang as RegionalHubLang];
  if (!byLang) return null;
  return byLang[slug] || null;
}

export const REGIONAL_HREFLANG_MAP: Record<string, LangCode> = {
  'fr-FR': 'fr',
  'de-DE': 'de',
  'es-ES': 'es',
  'es-MX': 'es',
  'ja-JP': 'ja',
  'ru-RU': 'ru',
  'pt-BR': 'pt',
};
