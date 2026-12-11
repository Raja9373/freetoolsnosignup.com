import type { LangCode } from './i18n';
import type { ToolFaqItem } from './toolSeo';

export interface HighCtrToolEntry {
  title: string;
  h1: string;
  description: string;
}

export type PriorityLangCode =
  | 'en'
  | 'fr'
  | 'de'
  | 'es'
  | 'pt'
  | 'ru'
  | 'ja'
  | 'ar'
  | 'nl'
  | 'pl'
  | 'it'
  | 'tr'
  | 'vi'
  | 'uk'
  | 'cs'
  | 'ko'
  | 'hi'
  | 'id'
  | 'th';

// Exact English high-CTR Title, H1 & Meta Description overrides for our Top 21 GSC winning tools
export const HIGH_CTR_EN_OVERRIDES: Record<string, HighCtrToolEntry> = {
  // Cluster 1: SEO & SERP Tools
  'seo-score-checker': {
    title: 'Free Website SEO Score Checker & Instant Site Audit (No Signup)',
    h1: 'Free Website SEO Score Checker & Instant Site Audit',
    description:
      'Run a free website SEO score check and instant on-page site audit with no signup. Inspect title tags, headings, keyword usage, and technical SEO fixes in seconds.',
  },
  'google-serp-checker': {
    title: 'Free Google SERP Checker & Keyword Rank Tracker Online (No Signup)',
    h1: 'Free Google SERP Checker & Keyword Rank Tracker Online',
    description:
      'Preview Google search snippets, check title pixel width, and track keyword SERP visibility online for free with no signup or account required.',
  },
  'keyword-research-tool': {
    title: 'Free Keyword Research Tool & Search Volume Finder (No Signup)',
    h1: 'Free Keyword Research Tool & Search Volume Finder',
    description:
      'Discover high-intent long-tail keywords, search intent clusters, and low-competition SEO topics online free with no signup. Export your keyword list to CSV.',
  },
  'backlink-checker': {
    title: 'Free Backlink Checker & Referring Domains Analyzer (No Signup)',
    h1: 'Free Backlink Checker & Referring Domains Analyzer',
    description:
      'Analyze backlinks, referring domains, anchor text, and dofollow vs nofollow links online for free without signup. Fast browser-based SEO backlink audit.',
  },
  'website-speed-checker': {
    title: 'Free Website Speed Test & Core Web Vitals Checker Online',
    h1: 'Free Website Speed Test & Core Web Vitals Checker',
    description:
      'Test website load speed, response latency, and Core Web Vitals optimization hints online for free with no signup. Diagnose slow pages immediately.',
  },
  'domain-authority-checker': {
    title: 'Free Domain Authority (DA) & Domain Trust Checker Online',
    h1: 'Free Domain Authority (DA) & Domain Trust Checker',
    description:
      'Check Domain Authority (DA) signals, HTTPS trust hygiene, TLD credibility, and domain SEO strength online for free with no signup or limits.',
  },

  // Cluster 2: GIF & Video Tools
  'gif-maker': {
    title: 'Free Online GIF Maker from Video & Images (No Watermark, No Signup)',
    h1: 'Free Online GIF Maker from Video & Images',
    description:
      'Create smooth animated GIFs from images or video clips online free with no watermark and no signup. Customize FPS, dimensions, and loop speed in your browser.',
  },
  'gif-to-mp4': {
    title: 'Convert GIF to MP4 Online Free (High Quality, No Signup)',
    h1: 'Convert GIF to MP4 Online Free',
    description:
      'Convert animated GIFs to high-quality MP4 video online free with no signup and no watermark. Smaller file sizes ready for Instagram, X, and WhatsApp.',
  },
  'gif-compress': {
    title: 'Compress GIF Size Online Free Without Losing Quality',
    h1: 'Compress GIF Size Online Free Without Losing Quality',
    description:
      'Reduce animated GIF file size online free without losing clarity. Optimize GIFs for Discord, Slack, and WhatsApp directly in your browser with no signup.',
  },
  'screen-recorder': {
    title: 'Free Online Screen Recorder with Audio (No Download, No Signup)',
    h1: 'Free Online Screen Recorder with Audio',
    description:
      'Record your screen, browser tab, or window with audio online for free—no software download, no watermark, and no signup required. 100% browser-based.',
  },
  'video-to-mp3': {
    title: 'Convert MP4 to MP3 Online Free (Instant Audio Extractor)',
    h1: 'Convert MP4 to MP3 Online Free',
    description:
      'Extract crisp MP3 audio from MP4 and video files online free with no signup. Fast browser-only audio converter that keeps your files private.',
  },

  // Cluster 3: PDF Tools
  'delete-pages': {
    title: 'Remove & Delete Pages from PDF Online Free (No Signup)',
    h1: 'Remove & Delete Pages from PDF Online Free',
    description:
      'Delete unwanted pages from any PDF online free with no signup and no Adobe Acrobat needed. Select page numbers and download your clean PDF instantly.',
  },
  'sign-pdf': {
    title: 'Sign PDF Documents Online Free — Electronic Signature (No Signup)',
    h1: 'Sign PDF Documents Online Free',
    description:
      'Draw, type, or upload an electronic signature to sign PDF contracts and forms online free with no signup. 100% private browser-side PDF signing.',
  },
  'ocr-pdf': {
    title: 'Free Online OCR PDF to Text & Word Converter (No Signup)',
    h1: 'Free Online OCR PDF to Text & Word Converter',
    description:
      'Extract searchable, editable text from scanned PDFs and images using free online OCR with no signup. Copy text or download cleanly in your browser.',
  },
  'pdf-to-word': {
    title: 'Convert PDF to Word (DOCX) Online Free (No Signup)',
    h1: 'Convert PDF to Word (DOCX) Online Free',
    description:
      'Convert PDF files into editable Word (DOCX) documents online free with no signup and no watermark. Fast, private client-side PDF to Word conversion.',
  },
  'compare-2-pdfs': {
    title: 'Compare Two PDF Files Online Free — Side-by-Side Diff Checker',
    h1: 'Compare Two PDF Files Online Free',
    description:
      'Compare two PDF versions side by side online free with no signup. Instantly spot text changes, added lines, and removed clauses between PDF revisions.',
  },

  // Cluster 4: AI Writing & Planners
  'ai-detector': {
    title: 'Free AI Content Detector & Plagiarism Checker Online (No Signup)',
    h1: 'Free AI Content Detector & Plagiarism Checker Online',
    description:
      'Check essays, articles, and drafts for AI writing patterns and originality online free with no signup. Instant sentence-level burstiness and perplexity insights.',
  },
  'paraphrase-tool': {
    title: 'Free Online Paraphrasing Tool & Sentence Rewriter (No Signup)',
    h1: 'Free Online Paraphrasing Tool & Sentence Rewriter',
    description:
      'Paraphrase paragraphs, rewrite sentences clearly, and improve tone online free with no signup or word paywalls. Instant browser-based text rewriter.',
  },
  'essay-writer': {
    title: 'Free AI Essay Writer & Paragraph Generator Online (No Signup)',
    h1: 'Free AI Essay Writer & Paragraph Generator Online',
    description:
      'Draft structured essays with clear introductions, body paragraphs, and conclusions online free with no signup. Fast browser writing assistant for students.',
  },
  'resume-template-maker': {
    title: 'Free Online Resume & CV Maker (Download PDF, No Signup)',
    h1: 'Free Online Resume & CV Maker',
    description:
      'Create a clean, ATS-friendly resume or CV online free with no signup and download as PDF or Markdown instantly. Zero watermarks or hidden fees.',
  },
  'todo-list-maker': {
    title: 'Free Online To-Do List & Daily Schedule Planner (No Login)',
    h1: 'Free Online To-Do List & Daily Schedule Planner',
    description:
      'Organize daily tasks, priorities, and checklists online free with no login required. Export your to-do list to Notion Markdown or print as PDF.',
  },
};

// Localized high-CTR title/description building blocks for all 18 requested target languages (+ en)
interface LocaleCtrStrings {
  free: string;
  online: string;
  noSignup: string;
  noWatermark: string;
  noDownload: string;
  noLogin: string;
  descSuffix: string;
  paaHeading: string;
  paaSubheading: string;
}

export const PRIORITY_LOCALE_CTR: Record<PriorityLangCode, LocaleCtrStrings> = {
  en: {
    free: 'Free',
    online: 'Online',
    noSignup: 'No Signup',
    noWatermark: 'No Watermark',
    noDownload: 'No Download',
    noLogin: 'No Login',
    descSuffix: '100% free, private browser-based tool with no signup and no watermark.',
    paaHeading: 'People Also Ask',
    paaSubheading: 'Quick answers to common questions about {tool}.',
  },
  fr: {
    free: 'Gratuit',
    online: 'en Ligne',
    noSignup: 'Sans Inscription',
    noWatermark: 'Sans Filigrane',
    noDownload: 'Sans Téléchargement',
    noLogin: 'Sans Connexion',
    descSuffix: 'Outil 100 % gratuit dans le navigateur, sans inscription et sans filigrane.',
    paaHeading: 'Autres questions posées',
    paaSubheading: 'Réponses rapides aux questions fréquentes sur {tool}.',
  },
  de: {
    free: 'Kostenlos',
    online: 'Online',
    noSignup: 'Ohne Anmeldung',
    noWatermark: 'Ohne Wasserzeichen',
    noDownload: 'Ohne Download',
    noLogin: 'Ohne Login',
    descSuffix: '100 % kostenlos direkt im Browser, ohne Anmeldung und ohne Wasserzeichen.',
    paaHeading: 'Nutzer fragen auch',
    paaSubheading: 'Schnelle Antworten auf häufige Fragen zu {tool}.',
  },
  es: {
    free: 'Gratis',
    online: 'Online',
    noSignup: 'Sin Registro',
    noWatermark: 'Sin Marca de Agua',
    noDownload: 'Sin Descargar',
    noLogin: 'Sin Iniciar Sesión',
    descSuffix: 'Herramienta 100 % gratis en el navegador, sin registro y sin marca de agua.',
    paaHeading: 'Otras preguntas de los usuarios',
    paaSubheading: 'Respuestas rápidas sobre cómo usar {tool}.',
  },
  pt: {
    free: 'Grátis',
    online: 'Online',
    noSignup: 'Sem Cadastro',
    noWatermark: 'Sem Marca d’Água',
    noDownload: 'Sem Download',
    noLogin: 'Sem Login',
    descSuffix: 'Ferramenta 100% grátis no navegador, sem cadastro e sem marca d’água.',
    paaHeading: 'As pessoas também perguntam',
    paaSubheading: 'Respostas rápidas para dúvidas comuns sobre {tool}.',
  },
  ru: {
    free: 'Бесплатно',
    online: 'Онлайн',
    noSignup: 'Без Регистрации',
    noWatermark: 'Без Водяных Знаков',
    noDownload: 'Без Скачивания',
    noLogin: 'Без Входа',
    descSuffix: '100% бесплатный инструмент в браузере, без регистрации и без водяных знаков.',
    paaHeading: 'Похожие запросы',
    paaSubheading: 'Быстрые ответы на частые вопросы о {tool}.',
  },
  ja: {
    free: '無料',
    online: 'オンライン',
    noSignup: '登録不要',
    noWatermark: '透かしなし',
    noDownload: 'ダウンロード不要',
    noLogin: 'ログイン不要',
    descSuffix: '登録不要・透かしなしでブラウザ上で安全に使える完全無料ツールです。',
    paaHeading: '関連する質問',
    paaSubheading: '{tool}に関するよくある質問と回答。',
  },
  ar: {
    free: 'مجاني',
    online: 'أونلاين',
    noSignup: 'بدون تسجيل',
    noWatermark: 'بدون علامة مائية',
    noDownload: 'بدون تحميل',
    noLogin: 'بدون تسجيل دخول',
    descSuffix: 'أداة مجانية 100% تعمل مباشرة في المتصفح بدون تسجيل وبدون علامة مائية.',
    paaHeading: 'أسئلة يطرحها الآخرون',
    paaSubheading: 'إجابات سريعة على أكثر الأسئلة شيوعاً حول {tool}.',
  },
  nl: {
    free: 'Gratis',
    online: 'Online',
    noSignup: 'Zonder Registratie',
    noWatermark: 'Zonder Watermerk',
    noDownload: 'Zonder Download',
    noLogin: 'Zonder Inloggen',
    descSuffix: '100% gratis browsertool zonder registratie en zonder watermerk.',
    paaHeading: 'Mensen vragen ook',
    paaSubheading: 'Snelle antwoorden op veelgestelde vragen over {tool}.',
  },
  pl: {
    free: 'Darmowy',
    online: 'Online',
    noSignup: 'Bez Rejestracji',
    noWatermark: 'Bez Znaku Wodnego',
    noDownload: 'Bez Pobierania',
    noLogin: 'Bez Logowania',
    descSuffix: 'W 100% darmowe narzędzie w przeglądarce — bez rejestracji i bez znaku wodnego.',
    paaHeading: 'Podobne pytania',
    paaSubheading: 'Szybkie odpowiedzi na najczęstsze pytania o {tool}.',
  },
  it: {
    free: 'Gratis',
    online: 'Online',
    noSignup: 'Senza Registrazione',
    noWatermark: 'Senza Filigrana',
    noDownload: 'Senza Download',
    noLogin: 'Senza Accesso',
    descSuffix: 'Strumento 100% gratuito nel browser, senza registrazione e senza filigrana.',
    paaHeading: 'Le persone hanno chiesto anche',
    paaSubheading: 'Risposte rapide alle domande frequenti su {tool}.',
  },
  tr: {
    free: 'Ücretsiz',
    online: 'Online',
    noSignup: 'Üyeliksiz',
    noWatermark: 'Filigransız',
    noDownload: 'İndirmeden',
    noLogin: 'Girişsiz',
    descSuffix: 'Tarayıcıda çalışan %100 ücretsiz, üyeliksiz ve filigransız online araç.',
    paaHeading: 'Kullanıcılar bunları da sordu',
    paaSubheading: '{tool} hakkında sık sorulan soruların hızlı yanıtları.',
  },
  vi: {
    free: 'Miễn Phí',
    online: 'Trực Tuyến',
    noSignup: 'Không Cần Đăng Ký',
    noWatermark: 'Không Logo Mờ',
    noDownload: 'Không Cần Tải Về',
    noLogin: 'Không Đăng Nhập',
    descSuffix: 'Công cụ trình duyệt miễn phí 100%, không cần đăng ký và không đóng dấu mờ.',
    paaHeading: 'Mọi người cũng hỏi',
    paaSubheading: 'Giải đáp nhanh các câu hỏi phổ biến về {tool}.',
  },
  uk: {
    free: 'Безкоштовно',
    online: 'Онлайн',
    noSignup: 'Без Реєстрації',
    noWatermark: 'Без Водяних Знаків',
    noDownload: 'Без Завантаження',
    noLogin: 'Без Входу',
    descSuffix: '100% безкоштовний інструмент у браузері без реєстрації та без водяних знаків.',
    paaHeading: 'Люди також шукають',
    paaSubheading: 'Швидкі відповіді на часті запитання про {tool}.',
  },
  cs: {
    free: 'Zdarma',
    online: 'Online',
    noSignup: 'Bez Registrace',
    noWatermark: 'Bez Vodoznaku',
    noDownload: 'Bez Stahování',
    noLogin: 'Bez Přihlášení',
    descSuffix: '100% bezplatný nástroj v prohlížeči bez registrace a bez vodoznaku.',
    paaHeading: 'Lidé se také ptají',
    paaSubheading: 'Rychlé odpovědi na nejčastější otázky k {tool}.',
  },
  ko: {
    free: '무료',
    online: '온라인',
    noSignup: '회원가입 없음',
    noWatermark: '워터마크 없음',
    noDownload: '설치 불필요',
    noLogin: '로그인 없음',
    descSuffix: '회원가입과 워터마크 없이 브라우저에서 바로 사용하는 100% 무료 도구입니다.',
    paaHeading: '관련 질문',
    paaSubheading: '{tool} 사용법에 대해 자주 묻는 질문과 답변입니다.',
  },
  hi: {
    free: 'मुफ़्त',
    online: 'ऑनलाइन',
    noSignup: 'बिना साइनअप',
    noWatermark: 'बिना वॉटरमार्क',
    noDownload: 'बिना डाउनलोड',
    noLogin: 'बिना लॉगिन',
    descSuffix: '100% मुफ़्त ब्राउज़र टूल — बिना साइनअप, बिना वॉटरमार्क और पूरी प्राइवेसी के साथ।',
    paaHeading: 'लोग यह भी पूछते हैं',
    paaSubheading: '{tool} के बारे में सबसे अधिक पूछे जाने वाले सवालों के जवाब।',
  },
  id: {
    free: 'Gratis',
    online: 'Online',
    noSignup: 'Tanpa Daftar',
    noWatermark: 'Tanpa Watermark',
    noDownload: 'Tanpa Unduh',
    noLogin: 'Tanpa Login',
    descSuffix: 'Alat browser 100% gratis, tanpa daftar, tanpa watermark, dan aman di perangkat Anda.',
    paaHeading: 'Orang juga bertanya',
    paaSubheading: 'Jawaban cepat untuk pertanyaan umum tentang {tool}.',
  },
  th: {
    free: 'ฟรี',
    online: 'ออนไลน์',
    noSignup: 'ไม่ต้องสมัครสมาชิก',
    noWatermark: 'ไม่มีลายน้ำ',
    noDownload: 'ไม่ต้องดาวน์โหลด',
    noLogin: 'ไม่ต้องล็อกอิน',
    descSuffix: 'เครื่องมือออนไลน์ฟรี 100% ทำงานบนเบราว์เซอร์ ไม่ต้องสมัครสมาชิกและไม่มีลายน้ำ',
    paaHeading: 'คำถามที่ผู้คนมักถาม',
    paaSubheading: 'คำตอบสั้นๆ สำหรับคำถามที่พบบ่อยเกี่ยวกับ {tool}',
  },
};

// Exact localized high-CTR titles for all 21 winning tools across all 18 requested international languages
const LOCALIZED_TOP21_TITLES: Record<Exclude<PriorityLangCode, 'en'>, Record<string, string>> = {
  fr: {
    'seo-score-checker': 'Test Score SEO Gratuit & Audit de Site Instantané (Sans Inscription)',
    'google-serp-checker': 'Vérificateur Google SERP & Suivi de Position Gratuit (Sans Inscription)',
    'keyword-research-tool': 'Outil de Recherche de Mots-Clés Gratuit & Volume (Sans Inscription)',
    'backlink-checker': 'Vérificateur de Backlinks & Domaines Référents Gratuit (Sans Inscription)',
    'website-speed-checker': 'Test de Vitesse de Site Web & Core Web Vitals Gratuit en Ligne',
    'domain-authority-checker': 'Vérificateur d’Autorité de Domaine (DA) Gratuit en Ligne',
    'gif-maker': 'Créateur de GIF en Ligne Gratuit Vidéo & Images (Sans Filigrane)',
    'gif-to-mp4': 'Convertir GIF en MP4 en Ligne Gratuit (Haute Qualité, Sans Inscription)',
    'gif-compress': 'Compresser un GIF en Ligne Gratuit Sans Perte de Qualité',
    'screen-recorder': 'Enregistreur d’Écran en Ligne Gratuit avec Audio (Sans Téléchargement)',
    'video-to-mp3': 'Convertir MP4 en MP3 en Ligne Gratuit (Extracteur Audio Rapide)',
    'delete-pages': 'Supprimer des Pages d’un PDF en Ligne Gratuit (Sans Inscription)',
    'sign-pdf': 'Signer un PDF en Ligne Gratuit — Signature Électronique (Sans Inscription)',
    'ocr-pdf': 'OCR PDF en Texte et Word en Ligne Gratuit (Sans Inscription)',
    'pdf-to-word': 'Convertir PDF en Word (DOCX) en Ligne Gratuit (Sans Inscription)',
    'compare-2-pdfs': 'Comparer Deux Fichiers PDF en Ligne Gratuit — Diff Côte à Côte',
    'ai-detector': 'Détecteur de Contenu IA & Plagiat en Ligne Gratuit (Sans Inscription)',
    'paraphrase-tool': 'Outil de Paraphrase & Reformulation de Texte Gratuit (Sans Inscription)',
    'essay-writer': 'Rédacteur de Dissertation IA & Paragraphes Gratuit (Sans Inscription)',
    'resume-template-maker': 'Créateur de CV en Ligne Gratuit (Télécharger PDF, Sans Inscription)',
    'todo-list-maker': 'Liste de Tâches & Planificateur Quotidien Gratuit (Sans Connexion)',
  },
  de: {
    'seo-score-checker': 'Kostenloser SEO-Score-Checker & Sofort-Site-Audit (Ohne Anmeldung)',
    'google-serp-checker': 'Kostenloser Google SERP-Checker & Ranking-Tracker Online (Ohne Anmeldung)',
    'keyword-research-tool': 'Kostenloses Keyword-Recherche-Tool & Suchvolumen-Finder (Ohne Anmeldung)',
    'backlink-checker': 'Kostenloser Backlink-Checker & Verweisende Domains Analyse (Ohne Anmeldung)',
    'website-speed-checker': 'Kostenloser Website-Speed-Test & Core Web Vitals Checker Online',
    'domain-authority-checker': 'Kostenloser Domain Authority (DA) & Domain-Trust-Checker Online',
    'gif-maker': 'Kostenloser Online GIF-Maker aus Video & Bildern (Ohne Wasserzeichen)',
    'gif-to-mp4': 'GIF in MP4 Umwandeln Online Kostenlos (Hohe Qualität, Ohne Anmeldung)',
    'gif-compress': 'GIF Komprimieren Online Kostenlos Ohne Qualitätsverlust',
    'screen-recorder': 'Kostenloser Online Bildschirmrekorder mit Ton (Ohne Download)',
    'video-to-mp3': 'MP4 in MP3 Umwandeln Online Kostenlos (Sofort-Audio-Extraktor)',
    'delete-pages': 'Seiten aus PDF Entfernen & Löschen Online Kostenlos (Ohne Anmeldung)',
    'sign-pdf': 'PDF Online Kostenlos Unterschreiben — Elektronische Signatur (Ohne Anmeldung)',
    'ocr-pdf': 'Kostenloser Online OCR PDF zu Text & Word Konverter (Ohne Anmeldung)',
    'pdf-to-word': 'PDF in Word (DOCX) Umwandeln Online Kostenlos (Ohne Anmeldung)',
    'compare-2-pdfs': 'Zwei PDF-Dateien Online Kostenlos Vergleichen — Side-by-Side Diff',
    'ai-detector': 'Kostenloser KI-Text-Detektor & Plagiatsprüfer Online (Ohne Anmeldung)',
    'paraphrase-tool': 'Kostenloses Paraphrasierungs-Tool & Text-Umschreiber (Ohne Anmeldung)',
    'essay-writer': 'Kostenloser KI-Aufsatz-Schreiber & Absatz-Generator (Ohne Anmeldung)',
    'resume-template-maker': 'Kostenloser Online Lebenslauf-Generator (PDF Download, Ohne Anmeldung)',
    'todo-list-maker': 'Kostenlose Online To-Do-Liste & Tagesplaner (Ohne Login)',
  },
  es: {
    'seo-score-checker': 'Comprobador de Puntuación SEO Gratis y Auditoría Web (Sin Registro)',
    'google-serp-checker': 'Verificador Google SERP y Posición de Palabras Clave Gratis (Sin Registro)',
    'keyword-research-tool': 'Herramienta Gratis de Investigación de Palabras Clave (Sin Registro)',
    'backlink-checker': 'Verificador de Backlinks y Dominios de Referencia Gratis (Sin Registro)',
    'website-speed-checker': 'Test de Velocidad Web y Core Web Vitals Gratis Online',
    'domain-authority-checker': 'Verificador de Autoridad de Dominio (DA) Gratis Online',
    'gif-maker': 'Creador de GIF Online Gratis desde Video e Imágenes (Sin Marca de Agua)',
    'gif-to-mp4': 'Convertir GIF a MP4 Online Gratis (Alta Calidad, Sin Registro)',
    'gif-compress': 'Comprimir GIF Online Gratis Sin Perder Calidad',
    'screen-recorder': 'Grabador de Pantalla Online Gratis con Audio (Sin Descargar)',
    'video-to-mp3': 'Convertir MP4 a MP3 Online Gratis (Extractor de Audio al Instante)',
    'delete-pages': 'Eliminar y Borrar Páginas de un PDF Online Gratis (Sin Registro)',
    'sign-pdf': 'Firmar Documentos PDF Online Gratis — Firma Electrónica (Sin Registro)',
    'ocr-pdf': 'OCR PDF a Texto y Word Online Gratis (Sin Registro)',
    'pdf-to-word': 'Convertir PDF a Word (DOCX) Online Gratis (Sin Registro)',
    'compare-2-pdfs': 'Comparar Dos Archivos PDF Online Gratis — Diferencias Lado a Lado',
    'ai-detector': 'Detector de Contenido IA y Plagio Online Gratis (Sin Registro)',
    'paraphrase-tool': 'Herramienta de Parafraseo y Reescritor Online Gratis (Sin Registro)',
    'essay-writer': 'Escritor de Ensayos IA y Generador de Párrafos Gratis (Sin Registro)',
    'resume-template-maker': 'Creador de Currículum y CV Online Gratis (PDF, Sin Registro)',
    'todo-list-maker': 'Lista de Tareas y Planificador Diario Online Gratis (Sin Login)',
  },
  pt: {
    'seo-score-checker': 'Verificador de Pontuação SEO Grátis e Auditoria de Site (Sem Cadastro)',
    'google-serp-checker': 'Verificador Google SERP e Ranking de Palavras-Chave Grátis (Sem Cadastro)',
    'keyword-research-tool': 'Ferramenta Grátis de Pesquisa de Palavras-Chave (Sem Cadastro)',
    'backlink-checker': 'Verificador de Backlinks e Domínios de Referência Grátis (Sem Cadastro)',
    'website-speed-checker': 'Teste de Velocidade de Site e Core Web Vitals Grátis Online',
    'domain-authority-checker': 'Verificador de Autoridade de Domínio (DA) Grátis Online',
    'gif-maker': 'Criador de GIF Online Grátis de Vídeo e Imagens (Sem Marca d’Água)',
    'gif-to-mp4': 'Converter GIF para MP4 Online Grátis (Alta Qualidade, Sem Cadastro)',
    'gif-compress': 'Comprimir GIF Online Grátis Sem Perder Qualidade',
    'screen-recorder': 'Gravador de Tela Online Grátis com Áudio (Sem Download)',
    'video-to-mp3': 'Converter MP4 para MP3 Online Grátis (Extrator de Áudio Rápido)',
    'delete-pages': 'Remover e Excluir Páginas de PDF Online Grátis (Sem Cadastro)',
    'sign-pdf': 'Assinar Documentos PDF Online Grátis — Assinatura Digital (Sem Cadastro)',
    'ocr-pdf': 'OCR PDF para Texto e Word Online Grátis (Sem Cadastro)',
    'pdf-to-word': 'Converter PDF para Word (DOCX) Online Grátis (Sem Cadastro)',
    'compare-2-pdfs': 'Comparar Dois Arquivos PDF Online Grátis — Lado a Lado',
    'ai-detector': 'Detector de Conteúdo IA e Plágio Online Grátis (Sem Cadastro)',
    'paraphrase-tool': 'Ferramenta de Paráfrase e Reescritor de Texto Grátis (Sem Cadastro)',
    'essay-writer': 'Escritor de Redação IA e Gerador de Parágrafos Grátis (Sem Cadastro)',
    'resume-template-maker': 'Criador de Currículo Online Grátis (Baixar PDF, Sem Cadastro)',
    'todo-list-maker': 'Lista de Tarefas e Planejador Diário Online Grátis (Sem Login)',
  },
  ru: {
    'seo-score-checker': 'Бесплатная Проверка SEO Сайта и Мгновенный Аудит (Без Регистрации)',
    'google-serp-checker': 'Бесплатная Проверка Google SERP и Позиций Онлайн (Без Регистрации)',
    'keyword-research-tool': 'Бесплатный Подбор Ключевых Слов Онлайн (Без Регистрации)',
    'backlink-checker': 'Бесплатная Проверка Бэклинков и Ссылающихся Доменов (Без Регистрации)',
    'website-speed-checker': 'Бесплатный Тест Скорости Сайта и Core Web Vitals Онлайн',
    'domain-authority-checker': 'Бесплатная Проверка Авторитета Домена (DA) Онлайн',
    'gif-maker': 'Бесплатный GIF-Мейкер Онлайн из Видео и Фото (Без Водяных Знаков)',
    'gif-to-mp4': 'Конвертер GIF в MP4 Онлайн Бесплатно (Высокое Качество, Без Регистрации)',
    'gif-compress': 'Сжать GIF Онлайн Бесплатно Без Потери Качества',
    'screen-recorder': 'Бесплатная Запись Экрана Онлайн со Звуком (Без Скачивания)',
    'video-to-mp3': 'Конвертер MP4 в MP3 Онлайн Бесплатно (Извлечь Аудио)',
    'delete-pages': 'Удалить Страницы из PDF Онлайн Бесплатно (Без Регистрации)',
    'sign-pdf': 'Подписать PDF Онлайн Бесплатно — Электронная Подпись (Без Регистрации)',
    'ocr-pdf': 'Бесплатный OCR PDF в Текст и Word Онлайн (Без Регистрации)',
    'pdf-to-word': 'Конвертер PDF в Word (DOCX) Онлайн Бесплатно (Без Регистрации)',
    'compare-2-pdfs': 'Сравнить Два PDF Файла Онлайн Бесплатно — Построчно',
    'ai-detector': 'Бесплатный Детектор ИИ Текста и Антиплагиат Онлайн (Без Регистрации)',
    'paraphrase-tool': 'Бесплатный Перефразировщик и Рерайтер Текста Онлайн (Без Регистрации)',
    'essay-writer': 'Бесплатный ИИ Генератор Эссе и Абзацев Онлайн (Без Регистрации)',
    'resume-template-maker': 'Бесплатный Конструктор Резюме Онлайн (Скачать PDF, Без Регистрации)',
    'todo-list-maker': 'Бесплатный Список Дел и Ежедневник Онлайн (Без Входа)',
  },
  ja: {
    'seo-score-checker': '無料SEOスコア診断・サイト監査ツール（登録不要）',
    'google-serp-checker': '無料Google SERPチェッカー・検索順位プレビュー（登録不要）',
    'keyword-research-tool': '無料キーワード調査ツール・関連語検索（登録不要）',
    'backlink-checker': '無料被リンク（バックリンク）チェッカー・参照ドメイン分析（登録不要）',
    'website-speed-checker': '無料サイト表示速度テスト・Core Web Vitals診断オンライン',
    'domain-authority-checker': '無料ドメインオーソリティ（DA）・信頼性チェッカー',
    'gif-maker': '無料オンラインGIF作成ツール・動画と画像から変換（透かしなし・登録不要）',
    'gif-to-mp4': 'GIFをMP4に変換 無料オンライン（高画質・登録不要）',
    'gif-compress': 'GIF圧縮 オンライン無料・画質を保って軽量化',
    'screen-recorder': '無料オンライン画面録画・音声対応（ダウンロード不要・登録不要）',
    'video-to-mp3': 'MP4をMP3に変換 無料オンライン（高速音声抽出）',
    'delete-pages': 'PDFページ削除 オンライン無料（登録不要）',
    'sign-pdf': 'PDF電子署名 オンライン無料 — サイン追加（登録不要）',
    'ocr-pdf': '無料オンラインOCR PDFをテキスト・Wordに変換（登録不要）',
    'pdf-to-word': 'PDFをWord（DOCX）に変換 無料オンライン（登録不要）',
    'compare-2-pdfs': '2つのPDFを比較 無料オンライン — 差分チェック',
    'ai-detector': '無料AI文章チェッカー・剽窃チェックオンライン（登録不要）',
    'paraphrase-tool': '無料オンライン言い換え・リライトツール（登録不要）',
    'essay-writer': '無料AIエッセイ・段落作成ツール オンライン（登録不要）',
    'resume-template-maker': '無料オンライン履歴書・CV作成メーカー（PDF保存・登録不要）',
    'todo-list-maker': '無料オンラインToDoリスト・スケジュール作成（ログイン不要）',
  },
  ar: {
    'seo-score-checker': 'أداة فحص نقاط SEO المجانية وتدقيق الموقع فوراً (بدون تسجيل)',
    'google-serp-checker': 'أداة فحص نتائج Google SERP وترتيب الكلمات مجاناً (بدون تسجيل)',
    'keyword-research-tool': 'أداة البحث عن الكلمات المفتاحية مجاناً أونلاين (بدون تسجيل)',
    'backlink-checker': 'أداة فحص الباك لينك والروابط الخلفية مجاناً (بدون تسجيل)',
    'website-speed-checker': 'اختبار سرعة الموقع وفحص Core Web Vitals مجاناً أونلاين',
    'domain-authority-checker': 'فحص سلطة الدومين (DA) وموثوقية النطاق مجاناً أونلاين',
    'gif-maker': 'صانع GIF مجاني أونلاين من الفيديو والصور (بدون علامة مائية)',
    'gif-to-mp4': 'تحويل GIF إلى MP4 أونلاين مجاناً (جودة عالية، بدون تسجيل)',
    'gif-compress': 'ضغط حجم GIF أونلاين مجاناً بدون فقدان الجودة',
    'screen-recorder': 'مسجل شاشة أونلاين مجاني مع الصوت (بدون تحميل، بدون تسجيل)',
    'video-to-mp3': 'تحويل MP4 إلى MP3 أونلاين مجاناً (استخراج الصوت فوراً)',
    'delete-pages': 'حذف وإزالة صفحات من PDF أونلاين مجاناً (بدون تسجيل)',
    'sign-pdf': 'توقيع ملفات PDF أونلاين مجاناً — توقيع إلكتروني (بدون تسجيل)',
    'ocr-pdf': 'تحويل PDF المصور إلى نص و Word عبر OCR مجاناً (بدون تسجيل)',
    'pdf-to-word': 'تحويل PDF إلى Word (DOCX) أونلاين مجاناً (بدون تسجيل)',
    'compare-2-pdfs': 'مقارنة ملفي PDF أونلاين مجاناً — كشف الفروقات فوراً',
    'ai-detector': 'كاشف محتوى الذكاء الاصطناعي والانتحال مجاناً (بدون تسجيل)',
    'paraphrase-tool': 'أداة إعادة صياغة النصوص والجمل مجاناً أونلاين (بدون تسجيل)',
    'essay-writer': 'كاتب المقالات والفقرات بالذكاء الاصطناعي مجاناً (بدون تسجيل)',
    'resume-template-maker': 'صانع السيرة الذاتية CV أونلاين مجاناً (تحميل PDF، بدون تسجيل)',
    'todo-list-maker': 'قائمة مهام ومخطط يومي أونلاين مجاناً (بدون تسجيل دخول)',
  },
  nl: {
    'seo-score-checker': 'Gratis Website SEO-Score Checker & Directe Site-Audit (Zonder Registratie)',
    'google-serp-checker': 'Gratis Google SERP Checker & Zoekwoord Rank Tracker Online',
    'keyword-research-tool': 'Gratis Zoekwoordonderzoek Tool & Zoekvolume Vinder (Zonder Registratie)',
    'backlink-checker': 'Gratis Backlink Checker & Verwijzende Domeinen Analyse (Zonder Registratie)',
    'website-speed-checker': 'Gratis Website Snelheidstest & Core Web Vitals Checker Online',
    'domain-authority-checker': 'Gratis Domain Authority (DA) & Domein Trust Checker Online',
    'gif-maker': 'Gratis Online GIF Maker van Video & Foto’s (Zonder Watermerk)',
    'gif-to-mp4': 'GIF naar MP4 Converteren Online Gratis (Hoge Kwaliteit, Zonder Registratie)',
    'gif-compress': 'GIF Comprimeren Online Gratis Zonder Kwaliteitsverlies',
    'screen-recorder': 'Gratis Online Schermrecorder met Audio (Zonder Download)',
    'video-to-mp3': 'MP4 naar MP3 Converteren Online Gratis (Direct Audio Extraheren)',
    'delete-pages': 'Pagina’s uit PDF Verwijderen Online Gratis (Zonder Registratie)',
    'sign-pdf': 'PDF Online Gratis Ondertekenen — Digitale Handtekening (Zonder Registratie)',
    'ocr-pdf': 'Gratis Online OCR PDF naar Tekst & Word Converter (Zonder Registratie)',
    'pdf-to-word': 'PDF naar Word (DOCX) Converteren Online Gratis (Zonder Registratie)',
    'compare-2-pdfs': 'Twee PDF-Bestanden Online Gratis Vergelijken — Verschil Checker',
    'ai-detector': 'Gratis AI-Tekst Detector & Plagiaatchecker Online (Zonder Registratie)',
    'paraphrase-tool': 'Gratis Online Parafraseertool & Tekst Herschrijver (Zonder Registratie)',
    'essay-writer': 'Gratis AI Essay Schrijver & Alinea Generator Online (Zonder Registratie)',
    'resume-template-maker': 'Gratis Online CV Maker (Download PDF, Zonder Registratie)',
    'todo-list-maker': 'Gratis Online To-Do Lijst & Dagplanner (Zonder Inloggen)',
  },
  pl: {
    'seo-score-checker': 'Darmowy Test SEO Strony i Natychmiastowy Audyt (Bez Rejestracji)',
    'google-serp-checker': 'Darmowy Google SERP Checker i Podgląd Wyników Online (Bez Rejestracji)',
    'keyword-research-tool': 'Darmowe Narzędzie do Słów Kluczowych SEO Online (Bez Rejestracji)',
    'backlink-checker': 'Darmowy Backlink Checker i Analiza Linków Zwrotnych (Bez Rejestracji)',
    'website-speed-checker': 'Darmowy Test Szybkości Strony i Core Web Vitals Online',
    'domain-authority-checker': 'Darmowy Checker Domain Authority (DA) i Zaufania Domeny Online',
    'gif-maker': 'Darmowy Kreator GIF Online z Wideo i Zdjęć (Bez Znaku Wodnego)',
    'gif-to-mp4': 'Konwersja GIF do MP4 Online Za Darmo (Wysoka Jakość, Bez Rejestracji)',
    'gif-compress': 'Kompresja GIF Online Za Darmo Bez Utraty Jakości',
    'screen-recorder': 'Darmowy Rejestrator Ekranu Online z Dźwiękiem (Bez Pobierania)',
    'video-to-mp3': 'Konwerter MP4 na MP3 Online Za Darmo (Szybki Ekstraktor Audio)',
    'delete-pages': 'Usuwanie Stron z PDF Online Za Darmo (Bez Rejestracji)',
    'sign-pdf': 'Podpisz PDF Online Za Darmo — Podpis Elektroniczny (Bez Rejestracji)',
    'ocr-pdf': 'Darmowy OCR PDF na Tekst i Word Online (Bez Rejestracji)',
    'pdf-to-word': 'Konwerter PDF na Word (DOCX) Online Za Darmo (Bez Rejestracji)',
    'compare-2-pdfs': 'Porównaj Dwa Pliki PDF Online Za Darmo — Różnice Obok Siebie',
    'ai-detector': 'Darmowy Detektor Treści AI i Antyplagiat Online (Bez Rejestracji)',
    'paraphrase-tool': 'Darmowe Narzędzie do Parafrazy Tekstu Online (Bez Rejestracji)',
    'essay-writer': 'Darmowy Generator Esejów i Akapitów AI Online (Bez Rejestracji)',
    'resume-template-maker': 'Darmowy Kreator CV Online (Pobierz PDF, Bez Rejestracji)',
    'todo-list-maker': 'Darmowa Lista Zadań To-Do i Planer Dnia Online (Bez Logowania)',
  },
  it: {
    'seo-score-checker': 'Verifica Punteggio SEO Gratis & Audit Sito Istantaneo (Senza Registrazione)',
    'google-serp-checker': 'Google SERP Checker & Rank Tracker Gratis Online (Senza Registrazione)',
    'keyword-research-tool': 'Strumento Ricerca Parole Chiave Gratis Online (Senza Registrazione)',
    'backlink-checker': 'Backlink Checker & Analisi Domini Referenti Gratis (Senza Registrazione)',
    'website-speed-checker': 'Test Velocità Sito Web & Core Web Vitals Gratis Online',
    'domain-authority-checker': 'Verifica Domain Authority (DA) & Affidabilità Dominio Gratis',
    'gif-maker': 'Creatore GIF Online Gratis da Video e Immagini (Senza Filigrana)',
    'gif-to-mp4': 'Convertire GIF in MP4 Online Gratis (Alta Qualità, Senza Registrazione)',
    'gif-compress': 'Comprimere GIF Online Gratis Senza Perdere Qualità',
    'screen-recorder': 'Registratore Schermo Online Gratis con Audio (Senza Download)',
    'video-to-mp3': 'Convertire MP4 in MP3 Online Gratis (Estrattore Audio Rapido)',
    'delete-pages': 'Eliminare Pagine da PDF Online Gratis (Senza Registrazione)',
    'sign-pdf': 'Firmare PDF Online Gratis — Firma Elettronica (Senza Registrazione)',
    'ocr-pdf': 'OCR PDF in Testo e Word Online Gratis (Senza Registrazione)',
    'pdf-to-word': 'Convertire PDF in Word (DOCX) Online Gratis (Senza Registrazione)',
    'compare-2-pdfs': 'Confronta Due File PDF Online Gratis — Differenze Affiancate',
    'ai-detector': 'Rilevatore Testi IA & Antiplagio Online Gratis (Senza Registrazione)',
    'paraphrase-tool': 'Strumento di Parafrasi & Riscrittura Testi Gratis (Senza Registrazione)',
    'essay-writer': 'Scrittore di Saggi IA & Generatore Paragrafi Gratis (Senza Registrazione)',
    'resume-template-maker': 'Creatore Curriculum Vitae Online Gratis (PDF, Senza Registrazione)',
    'todo-list-maker': 'Lista Cose da Fare & Planner Giornaliero Gratis (Senza Accesso)',
  },
  tr: {
    'seo-score-checker': 'Ücretsiz Web Sitesi SEO Puanı ve Anlık Site Analizi (Üyeliksiz)',
    'google-serp-checker': 'Ücretsiz Google SERP Kontrol ve Sıralama Aracı Online (Üyeliksiz)',
    'keyword-research-tool': 'Ücretsiz Anahtar Kelime Araştırma Aracı Online (Üyeliksiz)',
    'backlink-checker': 'Ücretsiz Backlink Sorgulama ve Analiz Aracı Online (Üyeliksiz)',
    'website-speed-checker': 'Ücretsiz Web Sitesi Hız Testi ve Core Web Vitals Kontrolü',
    'domain-authority-checker': 'Ücretsiz Domain Authority (DA) Sorgulama Aracı Online',
    'gif-maker': 'Ücretsiz Online GIF Yapıcı — Video ve Fotoğraftan (Filigransız)',
    'gif-to-mp4': 'GIF MP4 Çevirme Online Ücretsiz (Yüksek Kalite, Üyeliksiz)',
    'gif-compress': 'GIF Sıkıştırma Online Ücretsiz Kalite Kaybetmeden',
    'screen-recorder': 'Ücretsiz Online Sesli Ekran Kaydedici (İndirmeden, Üyeliksiz)',
    'video-to-mp3': 'MP4 MP3 Dönüştürücü Online Ücretsiz (Anında Ses Çıkarıcı)',
    'delete-pages': 'PDF Sayfa Silme Online Ücretsiz (Üyeliksiz)',
    'sign-pdf': 'Online Ücretsiz PDF İmzalama — Elektronik İmza (Üyeliksiz)',
    'ocr-pdf': 'Ücretsiz Online OCR PDF Metin ve Word Dönüştürücü (Üyeliksiz)',
    'pdf-to-word': 'PDF Word (DOCX) Çevirme Online Ücretsiz (Üyeliksiz)',
    'compare-2-pdfs': 'İki PDF Dosyasını Online Ücretsiz Karşılaştır — Fark Bulucu',
    'ai-detector': 'Ücretsiz Yapay Zeka (AI) İçerik ve İntihal Kontrolü (Üyeliksiz)',
    'paraphrase-tool': 'Ücretsiz Online Parafraz ve Cümle Yeniden Yazma (Üyeliksiz)',
    'essay-writer': 'Ücretsiz Yapay Zeka Makale ve Paragraf Yazıcı (Üyeliksiz)',
    'resume-template-maker': 'Ücretsiz Online CV ve Özgeçmiş Hazırlama (PDF İndir, Üyeliksiz)',
    'todo-list-maker': 'Ücretsiz Online Yapılacaklar Listesi ve Günlük Planlayıcı (Girişsiz)',
  },
  vi: {
    'seo-score-checker': 'Kiểm Tra Điểm SEO Website Miễn Phí & Audit Nhanh (Không Đăng Ký)',
    'google-serp-checker': 'Kiểm Tra Google SERP & Thứ Hạng Từ Khóa Miễn Phí (Không Đăng Ký)',
    'keyword-research-tool': 'Công Cụ Nghiên Cứu Từ Khóa SEO Miễn Phí (Không Đăng Ký)',
    'backlink-checker': 'Kiểm Tra Backlink & Domain Trỏ Về Miễn Phí (Không Đăng Ký)',
    'website-speed-checker': 'Kiểm Tra Tốc Độ Website & Core Web Vitals Miễn Phí Trực Tuyến',
    'domain-authority-checker': 'Kiểm Tra Domain Authority (DA) Miễn Phí Trực Tuyến',
    'gif-maker': 'Tạo Ảnh GIF Trực Tuyến Miễn Phí Từ Video & Ảnh (Không Logo Mờ)',
    'gif-to-mp4': 'Chuyển GIF Sang MP4 Trực Tuyến Miễn Phí (Chất Lượng Cao)',
    'gif-compress': 'Nén Dung Lượng GIF Trực Tuyến Miễn Phí Không Giảm Chất Lượng',
    'screen-recorder': 'Quay Màn Hình Trực Tuyến Miễn Phí Có Âm Thanh (Không Cần Tải)',
    'video-to-mp3': 'Chuyển MP4 Sang MP3 Trực Tuyến Miễn Phí (Tách Âm Thanh Nhanh)',
    'delete-pages': 'Xóa Trang Khỏi File PDF Trực Tuyến Miễn Phí (Không Đăng Ký)',
    'sign-pdf': 'Ký Tài Liệu PDF Trực Tuyến Miễn Phí — Chữ Ký Điện Tử (Không Đăng Ký)',
    'ocr-pdf': 'OCR Chuyển PDF Scan Sang Văn Bản & Word Miễn Phí (Không Đăng Ký)',
    'pdf-to-word': 'Chuyển PDF Sang Word (DOCX) Trực Tuyến Miễn Phí (Không Đăng Ký)',
    'compare-2-pdfs': 'So Sánh Hai File PDF Trực Tuyến Miễn Phí — Tìm Điểm Khác Biệt',
    'ai-detector': 'Kiểm Tra Nội Dung AI & Đạo Văn Trực Tuyến Miễn Phí (Không Đăng Ký)',
    'paraphrase-tool': 'Công Cụ Paraphrase & Viết Lại Câu Miễn Phí (Không Đăng Ký)',
    'essay-writer': 'Trợ Lý Viết Bài Luận AI & Đoạn Văn Miễn Phí (Không Đăng Ký)',
    'resume-template-maker': 'Tạo CV & Sơ Yếu Lý Lịch Online Miễn Phí (Tải PDF, Không Đăng Ký)',
    'todo-list-maker': 'Tạo Danh Sách Việc Cần Làm & Lịch Trình Miễn Phí (Không Đăng Nhập)',
  },
  uk: {
    'seo-score-checker': 'Безкоштовна Перевірка SEO Сайту та Миттєвий Аудит (Без Реєстрації)',
    'google-serp-checker': 'Безкоштовна Перевірка Google SERP та Позицій Онлайн (Без Реєстрації)',
    'keyword-research-tool': 'Безкоштовний Підбір Ключових Слів SEO Онлайн (Без Реєстрації)',
    'backlink-checker': 'Безкоштовна Перевірка Беклінків та Доменів Онлайн (Без Реєстрації)',
    'website-speed-checker': 'Безкоштовний Тест Швидкості Сайту та Core Web Vitals Онлайн',
    'domain-authority-checker': 'Безкоштовна Перевірка Авторитету Домену (DA) Онлайн',
    'gif-maker': 'Безкоштовний GIF-Мейкер Онлайн з Відео та Фото (Без Водяних Знаків)',
    'gif-to-mp4': 'Конвертувати GIF у MP4 Онлайн Безкоштовно (Висока Якість)',
    'gif-compress': 'Стиснути GIF Онлайн Безкоштовно Без Втрати Якості',
    'screen-recorder': 'Безкоштовний Запис Екрана Онлайн зі Звуком (Без Завантаження)',
    'video-to-mp3': 'Конвертувати MP4 у MP3 Онлайн Безкоштовно (Швидкий Екстрактор)',
    'delete-pages': 'Видалити Сторінки з PDF Онлайн Безкоштовно (Без Реєстрації)',
    'sign-pdf': 'Підписати PDF Онлайн Безкоштовно — Електронний Підпис (Без Реєстрації)',
    'ocr-pdf': 'Безкоштовний OCR PDF у Текст і Word Онлайн (Без Реєстрації)',
    'pdf-to-word': 'Конвертувати PDF у Word (DOCX) Онлайн Безкоштовно (Без Реєстрації)',
    'compare-2-pdfs': 'Порівняти Два PDF Файли Онлайн Безкоштовно — Пошук Відмінностей',
    'ai-detector': 'Безкоштовний Детектор ШІ-Тексту та Антиплагіат Онлайн (Без Реєстрації)',
    'paraphrase-tool': 'Безкоштовний Перефразувальник Тексту Онлайн (Без Реєстрації)',
    'essay-writer': 'Безкоштовний ШІ Генератор Есе та Абзаців Онлайн (Без Реєстрації)',
    'resume-template-maker': 'Безкоштовний Конструктор Резюме Онлайн (Завантажити PDF)',
    'todo-list-maker': 'Безкоштовний Список Справ та Планувальник Дня Онлайн (Без Входу)',
  },
  cs: {
    'seo-score-checker': 'SEO Analýza Webu Zdarma & Okamžitý Audit (Bez Registrace)',
    'google-serp-checker': 'Google SERP Checker & Kontrola Pozic Zdarma Online (Bez Registrace)',
    'keyword-research-tool': 'Nástroj pro Výzkum Klíčových Slov Zdarma Online (Bez Registrace)',
    'backlink-checker': 'Kontrola Zpětných Odkazů (Backlink Checker) Zdarma (Bez Registrace)',
    'website-speed-checker': 'Test Rychlosti Webu & Core Web Vitals Zdarma Online',
    'domain-authority-checker': 'Kontrola Domain Authority (DA) & Důvěryhodnosti Domény Zdarma',
    'gif-maker': 'Online GIF Maker Zdarma z Videa a Obrázků (Bez Vodoznaku)',
    'gif-to-mp4': 'Převod GIF na MP4 Online Zdarma (Vysoká Kvalita, Bez Registrace)',
    'gif-compress': 'Komprese GIF Online Zdarma Bez Ztráty Kvality',
    'screen-recorder': 'Online Záznam Obrazovky se Zvukem Zdarma (Bez Stahování)',
    'video-to-mp3': 'Převod MP4 na MP3 Online Zdarma (Rychlý Extraktor Zvuku)',
    'delete-pages': 'Smazat a Odstranit Stránky z PDF Online Zdarma (Bez Registrace)',
    'sign-pdf': 'Podepsat PDF Online Zdarma — Elektronický Podpis (Bez Registrace)',
    'ocr-pdf': 'Online OCR PDF na Text a Word Zdarma (Bez Registrace)',
    'pdf-to-word': 'Převod PDF do Wordu (DOCX) Online Zdarma (Bez Registrace)',
    'compare-2-pdfs': 'Porovnat Dva PDF Soubory Online Zdarma — Přehled Rozdílů',
    'ai-detector': 'Detektor AI Textu & Plagiátorství Online Zdarma (Bez Registrace)',
    'paraphrase-tool': 'Parafrázování a Přepis Textu Online Zdarma (Bez Registrace)',
    'essay-writer': 'AI Generátor Esejí a Odstavců Online Zdarma (Bez Registrace)',
    'resume-template-maker': 'Tvorba Životopisu (CV) Online Zdarma (PDF, Bez Registrace)',
    'todo-list-maker': 'Online To-Do List a Denní Plánovač Zdarma (Bez Přihlášení)',
  },
  ko: {
    'seo-score-checker': '무료 웹사이트 SEO 점수 검사기 & 즉시 사이트 감사 (회원가입 없음)',
    'google-serp-checker': '무료 구글 SERP 미리보기 & 키워드 순위 체커 온라인 (회원가입 없음)',
    'keyword-research-tool': '무료 키워드 리서치 도구 & 검색 의도 찾기 (회원가입 없음)',
    'backlink-checker': '무료 백링크 검사기 & 참조 도메인 분석기 (회원가입 없음)',
    'website-speed-checker': '무료 웹사이트 속도 테스트 & Core Web Vitals 검사 온라인',
    'domain-authority-checker': '무료 도메인 권한(DA) & 신뢰도 검사기 온라인',
    'gif-maker': '무료 온라인 GIF 만들기 — 동영상 및 이미지 변환 (워터마크 없음)',
    'gif-to-mp4': 'GIF MP4 변환 온라인 무료 (고화질, 회원가입 없음)',
    'gif-compress': 'GIF 용량 줄이기 온라인 무료 — 화질 저하 없이 압축',
    'screen-recorder': '무료 온라인 화면 녹화 & 오디오 지원 (설치 불필요, 회원가입 없음)',
    'video-to-mp3': 'MP4 MP3 변환 온라인 무료 (빠른 오디오 추출기)',
    'delete-pages': 'PDF 페이지 삭제 온라인 무료 (회원가입 없음)',
    'sign-pdf': 'PDF 온라인 무료 서명 — 전자서명 추가 (회원가입 없음)',
    'ocr-pdf': '무료 온라인 OCR PDF 텍스트 및 워드 변환기 (회원가입 없음)',
    'pdf-to-word': 'PDF 워드(DOCX) 변환 온라인 무료 (회원가입 없음)',
    'compare-2-pdfs': 'PDF 파일 두 개 비교 온라인 무료 — 차이점 확인',
    'ai-detector': '무료 AI 글 검사기 & 표절 검사 온라인 (회원가입 없음)',
    'paraphrase-tool': '무료 온라인 패러프레이징 & 문장 다듬기 도구 (회원가입 없음)',
    'essay-writer': '무료 AI 에세이 작성기 & 문단 생성기 온라인 (회원가입 없음)',
    'resume-template-maker': '무료 온라인 이력서(CV) 만들기 (PDF 다운로드, 회원가입 없음)',
    'todo-list-maker': '무료 온라인 할 일 목록(To-Do) & 일정 플래너 (로그인 없음)',
  },
  hi: {
    'seo-score-checker': 'मुफ़्त वेबसाइट SEO स्कोर चेकर और तुरंत साइट ऑडिट (बिना साइनअप)',
    'google-serp-checker': 'मुफ़्त Google SERP चेकर और कीवर्ड रैंक ट्रैकर ऑनलाइन (बिना साइनअप)',
    'keyword-research-tool': 'मुफ़्त कीवर्ड रिसर्च टूल और सर्च कीवर्ड फाइंडर (बिना साइनअप)',
    'backlink-checker': 'मुफ़्त बैकलिंक चेकर और रेफरिंग डोमेन एनालाइज़र (बिना साइनअप)',
    'website-speed-checker': 'मुफ़्त वेबसाइट स्पीड टेस्ट और Core Web Vitals चेकर ऑनलाइन',
    'domain-authority-checker': 'मुफ़्त डोमेन अथॉरिटी (DA) और डोमेन ट्रस्ट चेकर ऑनलाइन',
    'gif-maker': 'वीडियो और फोटो से मुफ़्त ऑनलाइन GIF मेकर (बिना वॉटरमार्क, बिना साइनअप)',
    'gif-to-mp4': 'GIF से MP4 कन्वर्ट करें ऑनलाइन मुफ़्त (हाई क्वालिटी, बिना साइनअप)',
    'gif-compress': 'क्वालिटी खोए बिना GIF साइज़ कम करें ऑनलाइन मुफ़्त',
    'screen-recorder': 'ऑडियो के साथ मुफ़्त ऑनलाइन स्क्रीन रिकॉर्डर (बिना डाउनलोड, बिना साइनअप)',
    'video-to-mp3': 'MP4 से MP3 कन्वर्ट करें ऑनलाइन मुफ़्त (तुरंत ऑडियो निकालें)',
    'delete-pages': 'PDF से पेज हटाएँ ऑनलाइन मुफ़्त (बिना साइनअप)',
    'sign-pdf': 'PDF पर ऑनलाइन मुफ़्त हस्ताक्षर करें — इलेक्ट्रॉनिक साइन (बिना साइनअप)',
    'ocr-pdf': 'मुफ़्त ऑनलाइन OCR PDF से टेक्स्ट और Word कन्वर्टर (बिना साइनअप)',
    'pdf-to-word': 'PDF को Word (DOCX) में बदलें ऑनलाइन मुफ़्त (बिना साइनअप)',
    'compare-2-pdfs': 'दो PDF फ़ाइलों की तुलना करें ऑनलाइन मुफ़्त — साइड-बाई-साइड अंतर',
    'ai-detector': 'मुफ़्त AI कंटेंट डिटेक्टर और प्लेगरिज़्म चेकर ऑनलाइन (बिना साइनअप)',
    'paraphrase-tool': 'मुफ़्त ऑनलाइन पैराफ्रेज़िंग टूल और वाक्य रीराइटर (बिना साइनअप)',
    'essay-writer': 'मुफ़्त AI निबंध लेखक और पैराग्राफ जेनरेटर ऑनलाइन (बिना साइनअप)',
    'resume-template-maker': 'मुफ़्त ऑनलाइन रिज्यूमे और CV मेकर (PDF डाउनलोड, बिना साइनअप)',
    'todo-list-maker': 'मुफ़्त ऑनलाइन टू-डू लिस्ट और दैनिक शेड्यूल प्लानर (बिना लॉगिन)',
  },
  id: {
    'seo-score-checker': 'Cek Skor SEO Website Gratis & Audit Situs Instan (Tanpa Daftar)',
    'google-serp-checker': 'Cek Google SERP & Pelacak Peringkat Kata Kunci Gratis (Tanpa Daftar)',
    'keyword-research-tool': 'Alat Riset Kata Kunci Gratis & Ide Keyword SEO (Tanpa Daftar)',
    'backlink-checker': 'Cek Backlink Gratis & Analisis Domain Perujuk (Tanpa Daftar)',
    'website-speed-checker': 'Tes Kecepatan Website & Core Web Vitals Gratis Online',
    'domain-authority-checker': 'Cek Domain Authority (DA) & Skor Kepercayaan Domain Gratis',
    'gif-maker': 'Pembuat GIF Online Gratis dari Video & Gambar (Tanpa Watermark)',
    'gif-to-mp4': 'Konversi GIF ke MP4 Online Gratis (Kualitas Tinggi, Tanpa Daftar)',
    'gif-compress': 'Kompres Ukuran GIF Online Gratis Tanpa Mengurangi Kualitas',
    'screen-recorder': 'Perekam Layar Online Gratis dengan Audio (Tanpa Unduh)',
    'video-to-mp3': 'Konversi MP4 ke MP3 Online Gratis (Ekstraktor Audio Instan)',
    'delete-pages': 'Hapus Halaman dari PDF Online Gratis (Tanpa Daftar)',
    'sign-pdf': 'Tanda Tangan PDF Online Gratis — Tanda Tangan Elektronik (Tanpa Daftar)',
    'ocr-pdf': 'OCR PDF ke Teks & Word Online Gratis (Tanpa Daftar)',
    'pdf-to-word': 'Konversi PDF ke Word (DOCX) Online Gratis (Tanpa Daftar)',
    'compare-2-pdfs': 'Bandingkan Dua File PDF Online Gratis — Cek Perbedaan Instan',
    'ai-detector': 'Detektor Konten AI & Cek Plagiarisme Online Gratis (Tanpa Daftar)',
    'paraphrase-tool': 'Alat Parafrase & Penulis Ulang Kalimat Online Gratis (Tanpa Daftar)',
    'essay-writer': 'Penulis Esai AI & Generator Paragraf Online Gratis (Tanpa Daftar)',
    'resume-template-maker': 'Pembuat CV & Resume Online Gratis (Unduh PDF, Tanpa Daftar)',
    'todo-list-maker': 'Daftar Tugas To-Do & Perencana Harian Online Gratis (Tanpa Login)',
  },
  th: {
    'seo-score-checker': 'เช็กคะแนน SEO เว็บไซต์ฟรี & ตรวจสอบเว็บทันที (ไม่ต้องสมัครสมาชิก)',
    'google-serp-checker': 'เช็ก Google SERP และตัวอย่างผลค้นหาฟรีออนไลน์ (ไม่ต้องสมัครสมาชิก)',
    'keyword-research-tool': 'เครื่องมือค้นหาคีย์เวิร์ด SEO ฟรีออนไลน์ (ไม่ต้องสมัครสมาชิก)',
    'backlink-checker': 'ตรวจสอบ Backlink และโดเมนอ้างอิงฟรีออนไลน์ (ไม่ต้องสมัครสมาชิก)',
    'website-speed-checker': 'ทดสอบความเร็วเว็บไซต์ & Core Web Vitals ฟรีออนไลน์',
    'domain-authority-checker': 'เช็กค่า Domain Authority (DA) และความน่าเชื่อถือโดเมนฟรี',
    'gif-maker': 'สร้างไฟล์ GIF ออนไลน์ฟรีจากวิดีโอและรูปภาพ (ไม่มีลายน้ำ)',
    'gif-to-mp4': 'แปลงไฟล์ GIF เป็น MP4 ออนไลน์ฟรี (คุณภาพสูง ไม่ต้องสมัครสมาชิก)',
    'gif-compress': 'บีบอัดขนาดไฟล์ GIF ออนไลน์ฟรี ไม่เสียคุณภาพ',
    'screen-recorder': 'อัดหน้าจอออนไลน์ฟรีพร้อมเสียง (ไม่ต้องดาวน์โหลด ไม่ต้องสมัคร)',
    'video-to-mp3': 'แปลงไฟล์ MP4 เป็น MP3 ออนไลน์ฟรี (แยกเสียงทันที)',
    'delete-pages': 'ลบหน้าออกจากไฟล์ PDF ออนไลน์ฟรี (ไม่ต้องสมัครสมาชิก)',
    'sign-pdf': 'เซ็นเอกสาร PDF ออนไลน์ฟรี — ลายเซ็นอิเล็กทรอนิกส์ (ไม่ต้องสมัคร)',
    'ocr-pdf': 'แปลง PDF สแกนเป็นข้อความและ Word ด้วย OCR ฟรีออนไลน์',
    'pdf-to-word': 'แปลงไฟล์ PDF เป็น Word (DOCX) ออนไลน์ฟรี (ไม่ต้องสมัครสมาชิก)',
    'compare-2-pdfs': 'เปรียบเทียบไฟล์ PDF สองไฟล์ออนไลน์ฟรี — ตรวจหาความแตกต่าง',
    'ai-detector': 'ตรวจจับข้อความ AI และตรวจคัดลอกผลงานฟรีออนไลน์ (ไม่ต้องสมัคร)',
    'paraphrase-tool': 'เครื่องมือเรียบเรียงประโยคใหม่ (Paraphrase) ฟรีออนไลน์',
    'essay-writer': 'เครื่องมือช่วยเขียนเรียงความ AI และย่อหน้าฟรีออนไลน์',
    'resume-template-maker': 'สร้างเรซูเม่และ CV ออนไลน์ฟรี (ดาวน์โหลด PDF ไม่ต้องสมัคร)',
    'todo-list-maker': 'สร้างรายการสิ่งที่ต้องทำ (To-Do List) ออนไลน์ฟรี (ไม่ต้องล็อกอิน)',
  },
};

export function getHighCtrToolMeta(
  slug: string,
  lang: LangCode,
  fallbackName: string,
  fallbackDesc: string,
): HighCtrToolEntry | null {
  const enEntry = HIGH_CTR_EN_OVERRIDES[slug];
  if (!enEntry) return null;

  if (lang === 'en') {
    return enEntry;
  }

  const priorityLang = lang as Exclude<PriorityLangCode, 'en'>;
  const localizedTitle = LOCALIZED_TOP21_TITLES[priorityLang]?.[slug];
  const ctr = PRIORITY_LOCALE_CTR[priorityLang as PriorityLangCode];

  if (localizedTitle && ctr) {
    const cleanH1 = localizedTitle.replace(/\s*\([^)]*\)\s*$/, '').trim();
    return {
      title: localizedTitle,
      h1: cleanH1 || fallbackName,
      description: `${localizedTitle}. ${ctr.descSuffix}`.slice(0, 160),
    };
  }

  return null;
}

export function getPaaHeadingStrings(lang: LangCode, toolName: string): { heading: string; subheading: string } {
  const ctr = PRIORITY_LOCALE_CTR[lang as PriorityLangCode] || PRIORITY_LOCALE_CTR.en;
  return {
    heading: ctr.paaHeading,
    subheading: ctr.paaSubheading.replace('{tool}', toolName),
  };
}

// High-intent "People Also Ask" 4-question FAQ blocks tailored to our top 21 GSC winning tools
export const TOP_TOOL_PAA_EN: Record<string, ToolFaqItem[]> = {
  'seo-score-checker': [
    {
      question: 'How to check website SEO score for free?',
      answer: 'Paste your page title, meta description, target keyword, and body text into the SEO Score Checker above and run the audit. You immediately get an on-page SEO score out of 100 plus prioritized fixes with no signup.',
    },
    {
      question: 'What is a good SEO score for ranking on Google?',
      answer: 'A score of 80+ indicates clean title length (50–60 characters), compelling meta descriptions (120–155 characters), proper H1/H2 heading structure, and natural keyword balance.',
    },
    {
      question: 'Does this SEO audit check mobile and readability factors?',
      answer: 'Yes. It inspects content depth, keyword placement, heading hierarchy, and snippet truncation so your page performs well on both desktop and mobile search results.',
    },
    {
      question: 'Is this Website SEO Score Checker free with no signup?',
      answer: 'Yes, it is 100% free with zero signup, zero daily audit limits, and instant browser-only analysis.',
    },
  ],
  'google-serp-checker': [
    {
      question: 'How to preview how my page looks in Google search results?',
      answer: 'Enter your SEO title, URL, and meta description above. The Google SERP Checker calculates exact pixel widths and shows whether Google will truncate your snippet.',
    },
    {
      question: 'What is the ideal title and meta description length for Google SERP?',
      answer: 'Keep titles around 50–60 characters (under ~580px) and meta descriptions between 120–155 characters (under ~920px) to maximize organic click-through rate.',
    },
    {
      question: 'Can I test keyword placement in my SERP snippet?',
      answer: 'Yes. Place your primary search keyword near the start of both the title tag and meta description so Google bolds matching terms for higher CTR.',
    },
    {
      question: 'Is this Google SERP Checker free with no signup?',
      answer: 'Yes. You can test unlimited titles, URLs, and descriptions completely free without creating an account.',
    },
  ],
  'keyword-research-tool': [
    {
      question: 'How to do keyword research for free without paid SEO tools?',
      answer: 'Type any seed topic into the Keyword Research Tool above to generate intent-grouped long-tail, question, and buyer-intent keyword clusters and export them as CSV.',
    },
    {
      question: 'How do I find low-competition long-tail keywords?',
      answer: 'Target specific 3-to-5 word phrases labeled Low difficulty—such as "how to", "free online", and "without signup" modifiers that match clear user intent.',
    },
    {
      question: 'Can I download the keyword list for Excel or Google Sheets?',
      answer: 'Yes. Click Download after generating keywords to save a ready-to-import CSV spreadsheet with search intent and difficulty columns.',
    },
    {
      question: 'Is this Keyword Research Tool free with no signup?',
      answer: 'Yes, it is 100% free with unlimited keyword searches and zero account login required.',
    },
  ],
  'backlink-checker': [
    {
      question: 'How to check backlinks and referring domains for free?',
      answer: 'Paste your page HTML or outbound/inbound link list into the Backlink Checker above to classify referring domains, anchor text, and dofollow vs nofollow attributes immediately.',
    },
    {
      question: 'What is the difference between dofollow and nofollow backlinks?',
      answer: 'Dofollow links pass authority signals to search engines, while rel="nofollow", "sponsored", or "ugc" links tell crawlers not to pass ranking credit directly.',
    },
    {
      question: 'Why does anchor text diversity matter for SEO?',
      answer: 'Natural anchor text combining brand names, URLs, and descriptive phrases looks organic to Google and avoids over-optimization penalties.',
    },
    {
      question: 'Is this Backlink Checker free with no signup?',
      answer: 'Yes. Audit backlinks and export your TXT report completely free in your browser without signing up.',
    },
  ],
  'website-speed-checker': [
    {
      question: 'How to test website speed and latency online for free?',
      answer: 'Enter your website URL into the Website Speed Checker above to measure live response latency and inspect performance hints right inside your browser.',
    },
    {
      question: 'How do Core Web Vitals affect Google rankings?',
      answer: 'Faster Largest Contentful Paint (LCP), minimal layout shift (CLS), and quick interactivity (INP) improve user engagement and support stronger organic search rankings.',
    },
    {
      question: 'What are the fastest ways to speed up a slow website?',
      answer: 'Compress hero images to WebP, defer non-critical JavaScript, enable browser caching headers, and avoid render-blocking fonts.',
    },
    {
      question: 'Is this Website Speed Test free with no signup?',
      answer: 'Yes. Run unlimited speed checks with no login, no API keys, and zero fees.',
    },
  ],
  'domain-authority-checker': [
    {
      question: 'How to check Domain Authority (DA) and domain trust for free?',
      answer: 'Enter any domain URL above to evaluate HTTPS security hygiene, TLD credibility, URL cleanliness, and domain SEO trust signals instantly.',
    },
    {
      question: 'What factors improve Domain Authority over time?',
      answer: 'Consistent high-quality content, authoritative editorial backlinks, clean technical HTTPS/www canonicals, and fast mobile performance build lasting domain trust.',
    },
    {
      question: 'Does enforcing HTTPS and www canonicals help domain SEO?',
      answer: 'Yes. Consolidating http/https and apex/www versions prevents split link equity and duplicate indexing in Google Search Console.',
    },
    {
      question: 'Is this Domain Authority Checker free with no signup?',
      answer: 'Yes, it runs 100% free in your browser with no account or daily quota.',
    },
  ],
  'gif-maker': [
    {
      question: 'How to make a GIF from images or video without a watermark?',
      answer: 'Upload your photos or video clip above, choose frame speed and dimensions, and click create. Your looping animated GIF downloads cleanly with zero watermark.',
    },
    {
      question: 'Can I control GIF frame rate (FPS) and dimensions?',
      answer: 'Yes. Adjust width, height, and frame delay right inside the workspace to balance smooth animation against compact file size.',
    },
    {
      question: 'Do my photos or videos get uploaded to an external server?',
      answer: 'No. GIF encoding runs 100% locally in your browser using HTML5 Canvas so your personal media stays completely private.',
    },
    {
      question: 'Is this Online GIF Maker free with no signup?',
      answer: 'Yes—unlimited watermark-free GIFs with zero registration required.',
    },
  ],
  'gif-to-mp4': [
    {
      question: 'How to convert GIF to MP4 without losing quality?',
      answer: 'Upload your animated GIF above and run conversion directly in your browser. Modern MP4/WebM video encoding keeps crisp motion while shrinking file size dramatically.',
    },
    {
      question: 'Why convert an animated GIF into an MP4 video?',
      answer: 'MP4 files are typically 60–90% smaller than GIFs, load faster on mobile networks, and upload smoothly to Instagram Reels, TikTok, X, and WhatsApp.',
    },
    {
      question: 'Does GIF to MP4 add any logo or watermark?',
      answer: 'Never. Every exported video file is completely clean and watermark-free.',
    },
    {
      question: 'Is this GIF to MP4 converter free with no signup?',
      answer: 'Yes. Convert as many GIFs as you need completely free without logging in.',
    },
  ],
  'gif-compress': [
    {
      question: 'How to compress a GIF without losing visual quality?',
      answer: 'Drop your oversized GIF above, optimize frame cadence or width slightly, and download a much lighter animated GIF that stays crisp for Discord, Slack, or email.',
    },
    {
      question: 'How can I shrink a GIF under 8MB or 10MB for Discord?',
      answer: 'Reducing width to 480px–600px and optimizing frame delay cuts GIF size by up to 70% while keeping smooth looping playback.',
    },
    {
      question: 'Will compressing my GIF remove transparency or looping?',
      answer: 'Continuous loop playback is preserved automatically so your compressed GIF works cleanly across chat apps and websites.',
    },
    {
      question: 'Is this GIF Compressor free with no signup?',
      answer: 'Yes. Compress unlimited GIFs directly in your browser with no account and no watermark.',
    },
  ],
  'screen-recorder': [
    {
      question: 'How to record my screen with audio online without downloading software?',
      answer: 'Click Start Recording above, pick your screen, window, or browser tab (with tab/system audio), and click Stop Recording to download your video file directly.',
    },
    {
      question: 'Are my screen recordings uploaded to the cloud?',
      answer: 'No. Recording uses the browser MediaRecorder API locally in RAM, so your screen captures never touch any third-party server.',
    },
    {
      question: 'Is there a recording time limit or watermark?',
      answer: 'No watermarks and no artificial 5-minute paywalls—record tutorials, bug demos, or lessons cleanly in your browser.',
    },
    {
      question: 'Is this Online Screen Recorder free with no signup?',
      answer: 'Yes. Start recording in one click with zero download and zero signup.',
    },
  ],
  'video-to-mp3': [
    {
      question: 'How to convert MP4 video to MP3 audio online for free?',
      answer: 'Select your MP4 or video file above and extract the audio track right in your browser—then download your clean audio file immediately.',
    },
    {
      question: 'Does extracting audio from video reduce sound quality?',
      answer: 'No. The browser audio extractor decodes the original audio stream cleanly so voice, music, and podcasts remain crisp.',
    },
    {
      question: 'Can I convert MP4 to audio on iPhone or Android?',
      answer: 'Yes. It runs directly in mobile Safari and Chrome without installing any converter app.',
    },
    {
      question: 'Is this MP4 to MP3 converter free with no signup?',
      answer: 'Yes, 100% free, browser-only, and requires no registration.',
    },
  ],
  'delete-pages': [
    {
      question: 'How to remove pages from a PDF without Adobe Acrobat?',
      answer: 'Upload your PDF file above, enter the exact page numbers or ranges to remove (for example "2, 4-5"), and download your updated PDF immediately.',
    },
    {
      question: 'Will deleting PDF pages affect the remaining pages’ quality?',
      answer: 'No. Remaining pages retain their exact original fonts, vector graphics, links, and print resolution.',
    },
    {
      question: 'Is it safe to delete pages from confidential PDF contracts here?',
      answer: 'Yes. PDF page removal executes locally in your browser using pdf-lib so sensitive documents never leave your device.',
    },
    {
      question: 'Is this Delete PDF Pages tool free with no signup?',
      answer: 'Yes—100% free with zero watermarks, zero daily limits, and zero signup.',
    },
  ],
  'sign-pdf': [
    {
      question: 'How to sign a PDF document online for free?',
      answer: 'Upload your PDF above, draw or type your electronic signature, position it on the page, and download your signed PDF ready for email or submission.',
    },
    {
      question: 'Are electronically signed PDFs private and secure?',
      answer: 'Yes. Your contract and signature are combined locally in your browser memory—neither your document nor signature image is uploaded to a server.',
    },
    {
      question: 'Can I sign PDF forms on my phone touchscreen?',
      answer: 'Yes. Draw smoothly with your finger or stylus on Android and iPhone browsers with no app required.',
    },
    {
      question: 'Is this Sign PDF tool free with no signup?',
      answer: 'Yes. Sign unlimited PDF documents completely free without creating an account.',
    },
  ],
  'ocr-pdf': [
    {
      question: 'How to convert a scanned PDF into editable text using OCR?',
      answer: 'Upload your scanned PDF above and run browser OCR to recognize characters and copy or download the extracted text ready for Word or Google Docs.',
    },
    {
      question: 'What PDF quality works best for accurate OCR recognition?',
      answer: 'Clear, upright scans with strong contrast between text and background yield the highest text extraction accuracy.',
    },
    {
      question: 'Are my scanned IDs or documents sent to external servers?',
      answer: 'No. Text recognition runs locally in your browser session for maximum privacy.',
    },
    {
      question: 'Is this Online OCR PDF converter free with no signup?',
      answer: 'Yes—completely free with no page paywalls and no account signup.',
    },
  ],
  'pdf-to-word': [
    {
      question: 'How to convert PDF to editable Word (DOCX) online for free?',
      answer: 'Drop your PDF into the converter above and click process to extract structured text and paragraphs into an editable Word-compatible document.',
    },
    {
      question: 'Can I edit the converted document in Microsoft Word and Google Docs?',
      answer: 'Yes. The downloaded document opens cleanly in Microsoft Word, Google Docs, and LibreOffice Writer.',
    },
    {
      question: 'Are my PDFs kept private during conversion?',
      answer: 'Yes. Conversion happens locally in your browser so confidential resumes, reports, and letters stay on your device.',
    },
    {
      question: 'Is this PDF to Word converter free with no signup?',
      answer: 'Yes, 100% free with zero watermarks and no email signup required.',
    },
  ],
  'compare-2-pdfs': [
    {
      question: 'How to compare two PDF files side by side for free?',
      answer: 'Upload both the original PDF and the revised PDF above to instantly highlight added, removed, and modified text lines.',
    },
    {
      question: 'What changes can the PDF Diff Checker detect?',
      answer: 'It detects altered wording, changed numbers, inserted paragraphs, and deleted clauses across contract or manuscript revisions.',
    },
    {
      question: 'Can I compare legal contracts privately without cloud uploads?',
      answer: 'Yes. Both PDFs are parsed and diffed entirely inside your browser memory.',
    },
    {
      question: 'Is this Compare PDF tool free with no signup?',
      answer: 'Yes. Compare unlimited PDF revisions free with no login required.',
    },
  ],
  'ai-detector': [
    {
      question: 'How does this free AI Content Detector check text?',
      answer: 'Paste your essay or article above to measure sentence-length variation (burstiness), vocabulary predictability, repetition, and common AI phrasing patterns.',
    },
    {
      question: 'Are AI content detector scores 100% definitive?',
      answer: 'No automated detector is 100% infallible—treat the probability score as an estimate alongside human editorial review.',
    },
    {
      question: 'Does the AI Detector save or index my essay?',
      answer: 'Never. Analysis runs strictly inside your browser session so student papers and client drafts stay completely private.',
    },
    {
      question: 'Is this AI Content Detector free with no signup?',
      answer: 'Yes. Check unlimited passages completely free with no account registration.',
    },
  ],
  'paraphrase-tool': [
    {
      question: 'How to paraphrase sentences and paragraphs online for free?',
      answer: 'Paste your text above, choose your preferred clarity or tone mode, and generate fresh, natural rewrites ready to copy in one click.',
    },
    {
      question: 'Does paraphrasing preserve the original meaning of my text?',
      answer: 'Yes. It restructures phrasing and replaces repetitive wording while keeping your core facts and message intact.',
    },
    {
      question: 'Is there a strict word limit or login wall?',
      answer: 'No signup is needed, and you can reword paragraphs, emails, and essays smoothly right in your browser.',
    },
    {
      question: 'Is this Paraphrasing Tool free with no signup?',
      answer: 'Yes, 100% free to use with no account required.',
    },
  ],
  'essay-writer': [
    {
      question: 'How to draft a structured essay online for free?',
      answer: 'Enter your essay topic and preferred tone above to generate an organized multi-paragraph draft with an introduction, supporting points, and conclusion.',
    },
    {
      question: 'Can I customize the writing tone for school or blog drafts?',
      answer: 'Yes. Choose from Academic, Formal, Friendly, or Persuasive styles and edit the generated outline to add your own citations and voice.',
    },
    {
      question: 'Does the Essay Writer store my topics or drafts?',
      answer: 'No. Everything stays privately in your local browser tab.',
    },
    {
      question: 'Is this Essay Writer free with no signup?',
      answer: 'Yes—start drafting immediately with zero signup or subscription.',
    },
  ],
  'resume-template-maker': [
    {
      question: 'How to create a clean resume and download it as PDF for free?',
      answer: 'Fill in your name, experience, education, and skills above, preview your structured resume live, and click Print / Save PDF or copy Markdown.',
    },
    {
      question: 'Are these resume layouts ATS-friendly?',
      answer: 'Yes. Clean single-column typography, standard section headings, and selectable text make your CV easy for Applicant Tracking Systems to parse.',
    },
    {
      question: 'Will my resume have a watermark when downloaded?',
      answer: 'Never. Your exported resume PDF is completely clean and ready for job applications.',
    },
    {
      question: 'Is this Resume & CV Maker free with no signup?',
      answer: 'Yes. Build and download unlimited resumes free without creating an account.',
    },
  ],
  'todo-list-maker': [
    {
      question: 'How to make a daily to-do list and schedule online without logging in?',
      answer: 'Type your daily tasks, priorities, and schedule blocks above to build an interactive checklist that exports cleanly to Notion Markdown or printable PDF.',
    },
    {
      question: 'Can I print my to-do list or paste it into Notion?',
      answer: 'Yes. Copy the clean Markdown checkboxes directly into Notion or click Print / Save PDF for a neat paper checklist.',
    },
    {
      question: 'Is my personal schedule stored on any external server?',
      answer: 'No. Your tasks remain strictly in your local browser session for complete privacy.',
    },
    {
      question: 'Is this To-Do List Planner free with no login?',
      answer: 'Yes—100% free with zero login, zero ads blocking your checklist, and instant export.',
    },
  ],
};

// Localized 4-question People Also Ask generator for any tool across all 18 priority languages (+ en fallback)
export function getLocalizedPaaFaqs(
  slug: string,
  toolName: string,
  lang: LangCode,
  isFileTool: boolean,
): ToolFaqItem[] | null {
  if (lang === 'en') {
    return TOP_TOOL_PAA_EN[slug] || null;
  }

  const pLang = lang as Exclude<PriorityLangCode, 'en'>;
  if (!(pLang in PRIORITY_LOCALE_CTR)) return null;

  const templates: Record<Exclude<PriorityLangCode, 'en'>, () => ToolFaqItem[]> = {
    fr: () => [
      {
        question: `Comment utiliser ${toolName} gratuitement en ligne ?`,
        answer: `${isFileTool ? 'Importez votre fichier' : 'Saisissez votre texte ou vos données'} dans ${toolName} ci-dessus, ajustez les options si besoin, puis téléchargez ou copiez le résultat instantanément sans inscription.`,
      },
      {
        question: `${toolName} est-il vraiment gratuit et sans inscription ?`,
        answer: `Oui. ${toolName} est 100 % gratuit, sans création de compte, sans limite quotidienne et sans filigrane.`,
      },
      {
        question: `Mes fichiers et données sont-ils sécurisés avec ${toolName} ?`,
        answer: `Oui. Tout s’exécute directement dans votre navigateur : vos fichiers restent privés sur votre appareil.`,
      },
      {
        question: `${toolName} fonctionne-t-il sur mobile (Android et iPhone) ?`,
        answer: `Oui. Ouvrez simplement la page dans Chrome ou Safari sur mobile, tablette ou ordinateur sans rien télécharger.`,
      },
    ],
    de: () => [
      {
        question: `Wie nutze ich ${toolName} kostenlos online?`,
        answer: `${isFileTool ? 'Laden Sie Ihre Datei hoch' : 'Geben Sie Ihren Text oder Ihre Daten ein'}, wählen Sie bei Bedarf Optionen und speichern oder kopieren Sie das Ergebnis sofort ohne Anmeldung.`,
      },
      {
        question: `Ist ${toolName} wirklich kostenlos und ohne Anmeldung?`,
        answer: `Ja. ${toolName} ist 100 % kostenlos, ohne Registrierung, ohne Wasserzeichen und ohne Tageslimits.`,
      },
      {
        question: `Bleiben meine Dateien bei ${toolName} privat und sicher?`,
        answer: `Ja. Die Verarbeitung erfolgt direkt lokal in Ihrem Browser, sodass sensible Daten Ihr Gerät nicht verlassen.`,
      },
      {
        question: `Funktioniert ${toolName} auf Smartphone, Mac und Windows?`,
        answer: `Ja. Das Tool läuft direkt in Chrome, Safari, Firefox und Edge ohne Software-Download.`,
      },
    ],
    es: () => [
      {
        question: `¿Cómo usar ${toolName} gratis online?`,
        answer: `${isFileTool ? 'Sube tu archivo' : 'Introduce tu texto o datos'} en ${toolName} arriba, ajusta las opciones si lo deseas y descarga o copia el resultado al instante sin registro.`,
      },
      {
        question: `¿Es ${toolName} gratis y sin registro?`,
        answer: `Sí. ${toolName} es 100 % gratis, sin crear cuenta, sin marca de agua y sin límites diarios.`,
      },
      {
        question: `¿Es seguro procesar archivos privados con ${toolName}?`,
        answer: `Sí. Todo se procesa localmente en tu navegador para proteger tu privacidad en todo momento.`,
      },
      {
        question: `¿Funciona ${toolName} en móvil Android y iPhone?`,
        answer: `Sí. Funciona directamente en el navegador de cualquier teléfono, tableta o PC sin instalar aplicaciones.`,
      },
    ],
    pt: () => [
      {
        question: `Como usar ${toolName} grátis online?`,
        answer: `${isFileTool ? 'Envie seu arquivo' : 'Digite seu texto ou dados'} em ${toolName} acima, escolha as configurações desejadas e baixe ou copie o resultado na hora sem cadastro.`,
      },
      {
        question: `${toolName} é realmente grátis e sem cadastro?`,
        answer: `Sim. ${toolName} é 100% gratuito, sem login, sem marca d’água e sem limites diários.`,
      },
      {
        question: `Meus arquivos ficam seguros ao usar ${toolName}?`,
        answer: `Sim. O processamento acontece localmente no seu navegador, mantendo seus documentos totalmente privados.`,
      },
      {
        question: `Posso usar ${toolName} no celular Android ou iPhone?`,
        answer: `Sim. Funciona diretamente no Chrome ou Safari no celular e computador sem baixar nenhum aplicativo.`,
      },
    ],
    ru: () => [
      {
        question: `Как пользоваться ${toolName} бесплатно онлайн?`,
        answer: `${isFileTool ? 'Загрузите файл' : 'Введите текст или данные'} в ${toolName} выше, настройте параметры и сразу скачайте или скопируйте результат без регистрации.`,
      },
      {
        question: `${toolName} действительно бесплатный и без регистрации?`,
        answer: `Да. Инструмент полностью бесплатный, без создания аккаунта, без водяных знаков и без дневных лимитов.`,
      },
      {
        question: `Безопасно ли обрабатывать личные файлы в ${toolName}?`,
        answer: `Да. Вся обработка выполняется локально в вашем браузере, поэтому файлы остаются на вашем устройстве.`,
      },
      {
        question: `Работает ли ${toolName} на телефоне и компьютере?`,
        answer: `Да. Сервис работает прямо в браузере на Android, iPhone, Windows и Mac без установки программ.`,
      },
    ],
    ja: () => [
      {
        question: `${toolName}を無料でオンライン利用する方法は？`,
        answer: `上の${toolName}に${isFileTool ? 'ファイルをアップロード' : 'テキストや情報を入力'}し、必要に応じて設定を選んで実行するだけで、登録不要ですぐに結果を取得できます。`,
      },
      {
        question: `${toolName}は本当に無料・登録不要で使えますか？`,
        answer: `はい。アカウント登録や透かしなしで、何度でも完全無料でご利用いただけます。`,
      },
      {
        question: `${toolName}で扱うファイルやデータは安全ですか？`,
        answer: `はい。処理はブラウザ内でローカル実行されるため、機密ファイルも安全に保たれます。`,
      },
      {
        question: `スマホ（iPhone・Android）でも${toolName}を使えますか？`,
        answer: `はい。アプリのインストール不要で、スマホやPCのブラウザからそのまま利用できます。`,
      },
    ],
    ar: () => [
      {
        question: `كيف أستخدم ${toolName} مجاناً أونلاين؟`,
        answer: `قم ${isFileTool ? 'برفع ملفك' : 'بإدخال النص أو البيانات'} في أداة ${toolName} بالأعلى، ثم اضغط للبدء واحصل على النتيجة فوراً بدون تسجيل.`,
      },
      {
        question: `هل أداة ${toolName} مجانية بالكامل وبدون تسجيل؟`,
        answer: `نعم، الأداة مجانية 100% بدون إنشاء حساب، وبدون علامة مائية، وبدون حدود يومية.`,
      },
      {
        question: `هل ملفاتي وبياناتي آمنة عند استخدام ${toolName}؟`,
        answer: `نعم، تتم المعالجة محلياً داخل متصفحك مباشرة للحفاظ على خصوصية ملفاتك.`,
      },
      {
        question: `هل تعمل أداة ${toolName} على الهاتف والكمبيوتر؟`,
        answer: `نعم، تعمل بسلاسة على هواتف أندرويد وآيفون وأجهزة الكمبيوتر دون تحميل أي برامج.`,
      },
    ],
    nl: () => [
      {
        question: `Hoe gebruik ik ${toolName} gratis online?`,
        answer: `${isFileTool ? 'Upload je bestand' : 'Voer je tekst of gegevens in'} in ${toolName} hierboven en download of kopieer het resultaat direct zonder registratie.`,
      },
      {
        question: `Is ${toolName} helemaal gratis en zonder registratie?`,
        answer: `Ja. ${toolName} is 100% gratis, zonder account, zonder watermerk en zonder dagelijkse limieten.`,
      },
      {
        question: `Zijn mijn bestanden veilig bij ${toolName}?`,
        answer: `Ja. Alles wordt lokaal in je browser verwerkt zodat privébestanden op je eigen apparaat blijven.`,
      },
      {
        question: `Werkt ${toolName} op mobiel en desktop?`,
        answer: `Ja. De tool werkt direct in Chrome, Safari en Edge op Android, iPhone, Mac en Windows.`,
      },
    ],
    pl: () => [
      {
        question: `Jak korzystać z ${toolName} za darmo online?`,
        answer: `${isFileTool ? 'Prześlij plik' : 'Wpisz tekst lub dane'} w ${toolName} powyżej, wybierz ustawienia i od razu pobierz lub skopiuj wynik bez rejestracji.`,
      },
      {
        question: `Czy ${toolName} jest darmowy i bez rejestracji?`,
        answer: `Tak. Narzędzie jest w 100% darmowe, bez zakładania konta, bez znaku wodnego i bez limitów.`,
      },
      {
        question: `Czy moje pliki są bezpieczne w ${toolName}?`,
        answer: `Tak. Przetwarzanie odbywa się lokalnie w Twojej przeglądarce, dzięki czemu dokumenty pozostają prywatne.`,
      },
      {
        question: `Czy ${toolName} działa na telefonie i komputerze?`,
        answer: `Tak. Narzędzie działa bezpośrednio w przeglądarce na Androidzie, iPhone, Windows i Mac.`,
      },
    ],
    it: () => [
      {
        question: `Come usare ${toolName} gratis online?`,
        answer: `${isFileTool ? 'Carica il tuo file' : 'Inserisci il testo o i dati'} in ${toolName} qui sopra e scarica o copia subito il risultato senza registrazione.`,
      },
      {
        question: `${toolName} è davvero gratis e senza registrazione?`,
        answer: `Sì. ${toolName} è 100% gratuito, senza account, senza filigrana e senza limiti giornalieri.`,
      },
      {
        question: `I miei file sono al sicuro con ${toolName}?`,
        answer: `Sì. Tutto viene elaborato localmente nel browser così i tuoi file restano privati sul dispositivo.`,
      },
      {
        question: `${toolName} funziona su smartphone e PC?`,
        answer: `Sì. Funziona direttamente su Chrome e Safari da iPhone, Android, Mac e Windows senza scaricare app.`,
      },
    ],
    tr: () => [
      {
        question: `${toolName} online olarak ücretsiz nasıl kullanılır?`,
        answer: `Yukarıdaki ${toolName} aracına ${isFileTool ? 'dosyanızı yükleyin' : 'metninizi veya bilgilerinizi girin'}, ayarları seçin ve üyeliksiz anında sonucu indirin veya kopyalayın.`,
      },
      {
        question: `${toolName} gerçekten ücretsiz ve üyeliksiz mi?`,
        answer: `Evet. ${toolName} %100 ücretsizdir, hesap açma zorunluluğu ve filigran yoktur.`,
      },
      {
        question: `${toolName} kullanırken dosyalarım güvende mi?`,
        answer: `Evet. İşlemler tarayıcınızda yerel olarak gerçekleşir, böylece dosyalarınız cihazınızda gizli kalır.`,
      },
      {
        question: `${toolName} telefonda ve bilgisayarda çalışır mı?`,
        answer: `Evet. Uygulama indirmeden Android, iPhone, Mac ve Windows tarayıcılarında sorunsuz çalışır.`,
      },
    ],
    vi: () => [
      {
        question: `Làm thế nào để dùng ${toolName} miễn phí trực tuyến?`,
        answer: `Hãy ${isFileTool ? 'tải tệp lên' : 'nhập văn bản hoặc thông tin'} vào ${toolName} ở trên, chọn tùy chỉnh và tải xuống hoặc sao chép kết quả ngay mà không cần đăng ký.`,
      },
      {
        question: `${toolName} có thực sự miễn phí và không cần đăng ký không?`,
        answer: `Có. Công cụ hoàn toàn miễn phí 100%, không yêu cầu tài khoản, không đóng dấu mờ và không giới hạn lượt dùng.`,
      },
      {
        question: `Tệp và dữ liệu của tôi có an toàn khi dùng ${toolName} không?`,
        answer: `Có. Mọi xử lý diễn ra trực tiếp trên trình duyệt để đảm bảo quyền riêng tư tối đa cho bạn.`,
      },
      {
        question: `${toolName} có hoạt động trên điện thoại không?`,
        answer: `Có. Bạn có thể dùng ngay trên trình duyệt Android, iPhone, Windows và Mac mà không cần cài đặt.`,
      },
    ],
    uk: () => [
      {
        question: `Як безкоштовно користуватися ${toolName} онлайн?`,
        answer: `${isFileTool ? 'Завантажте файл' : 'Введіть текст або дані'} у ${toolName} вище, виберіть параметри та миттєво завантажте або скопіюйте результат без реєстрації.`,
      },
      {
        question: `Чи справді ${toolName} безкоштовний і без реєстрації?`,
        answer: `Так. Інструмент на 100% безкоштовний, без створення облікового запису та без водяних знаків.`,
      },
      {
        question: `Чи безпечно обробляти файли в ${toolName}?`,
        answer: `Так. Усі дії виконуються локально у вашому браузері, тому ваші файли залишаються конфіденційними.`,
      },
      {
        question: `Чи працює ${toolName} на телефоні та комп’ютері?`,
        answer: `Так. Інструмент працює напряму в браузері на Android, iPhone, Windows і Mac без завантаження програм.`,
      },
    ],
    cs: () => [
      {
        question: `Jak používat ${toolName} zdarma online?`,
        answer: `${isFileTool ? 'Nahrajte svůj soubor' : 'Zadejte text nebo údaje'} do ${toolName} výše a ihned si stáhněte nebo zkopírujte výsledek bez registrace.`,
      },
      {
        question: `Je ${toolName} opravdu zdarma a bez registrace?`,
        answer: `Ano. ${toolName} je 100% zdarma, bez přihlášení, bez vodoznaku a bez denních limitů.`,
      },
      {
        question: `Jsou moje soubory v ${toolName} v bezpečí?`,
        answer: `Ano. Zpracování probíhá lokálně přímo v prohlížeči, takže citlivá data neopouštějí vaše zařízení.`,
      },
      {
        question: `Funguje ${toolName} na mobilu i počítači?`,
        answer: `Ano. Funguje přímo v Chrome a Safari na Androidu, iPhonu, Macu i Windows bez stahování.`,
      },
    ],
    ko: () => [
      {
        question: `${toolName} 온라인에서 무료로 사용하는 방법은 무엇인가요?`,
        answer: `위의 ${toolName}에 ${isFileTool ? '파일을 업로드' : '텍스트나 정보를 입력'}하고 옵션을 선택한 뒤, 회원가입 없이 바로 결과를 다운로드하거나 복사하세요.`,
      },
      {
        question: `${toolName} 도구는 회원가입 없이 완전히 무료인가요?`,
        answer: `네. 계정 생성이나 워터마크, 일일 횟수 제한 없이 100% 무료로 사용할 수 있습니다.`,
      },
      {
        question: `${toolName} 사용 시 내 파일과 개인정보는 안전한가요?`,
        answer: `네. 모든 처리가 브라우저 내에서 로컬로 이루어져 개인 파일이 외부에 저장되지 않습니다.`,
      },
      {
        question: `모바일(안드로이드·아이폰)에서도 ${toolName}을 사용할 수 있나요?`,
        answer: `네. 별도 앱 설치 없이 스마트폰과 PC 브라우저에서 바로 실행됩니다.`,
      },
    ],
    hi: () => [
      {
        question: `${toolName} का ऑनलाइन मुफ़्त उपयोग कैसे करें?`,
        answer: `ऊपर दिए गए ${toolName} में ${isFileTool ? 'अपनी फ़ाइल अपलोड करें' : 'अपना टेक्स्ट या जानकारी दर्ज करें'}, विकल्प चुनें और बिना साइनअप के तुरंत परिणाम डाउनलोड या कॉपी करें।`,
      },
      {
        question: `क्या ${toolName} पूरी तरह मुफ़्त और बिना साइनअप के है?`,
        answer: `हाँ। यह टूल 100% मुफ़्त है—न कोई अकाउंट बनाना पड़ता है, न कोई वॉटरमार्क आता है।`,
      },
      {
        question: `क्या ${toolName} पर मेरी फ़ाइलें और डेटा सुरक्षित रहते हैं?`,
        answer: `हाँ। सारी प्रोसेसिंग सीधे आपके ब्राउज़र में होती है, जिससे आपकी निजी फ़ाइलें आपके डिवाइस पर सुरक्षित रहती हैं।`,
      },
      {
        question: `क्या ${toolName} मोबाइल फोन पर काम करता है?`,
        answer: `हाँ। आप Android, iPhone और कंप्यूटर के ब्राउज़र में बिना कोई ऐप डाउनलोड किए इसका उपयोग कर सकते हैं।`,
      },
    ],
    id: () => [
      {
        question: `Bagaimana cara menggunakan ${toolName} gratis online?`,
        answer: `${isFileTool ? 'Unggah file Anda' : 'Masukkan teks atau data Anda'} pada ${toolName} di atas, sesuaikan pengaturan bila perlu, lalu unduh atau salin hasilnya langsung tanpa daftar.`,
      },
      {
        question: `Apakah ${toolName} benar-benar gratis dan tanpa daftar?`,
        answer: `Ya. ${toolName} 100% gratis, tanpa login, tanpa watermark, dan tanpa batas harian.`,
      },
      {
        question: `Apakah file dan data saya aman di ${toolName}?`,
        answer: `Ya. Semua proses berjalan lokal di browser Anda sehingga dokumen pribadi tetap aman di perangkat Anda.`,
      },
      {
        question: `Bisakah ${toolName} digunakan di HP Android dan iPhone?`,
        answer: `Ya. Berjalan lancar langsung di Chrome atau Safari tanpa perlu mengunduh aplikasi tambahan.`,
      },
    ],
    th: () => [
      {
        question: `วิธีใช้งาน ${toolName} ออนไลน์ฟรีทำอย่างไร?`,
        answer: `${isFileTool ? 'อัปโหลดไฟล์ของคุณ' : 'กรอกข้อความหรือข้อมูล'} ใน ${toolName} ด้านบน ปรับตั้งค่าตามต้องการ แล้วดาวน์โหลดหรือคัดลอกผลลัพธ์ได้ทันทีโดยไม่ต้องสมัครสมาชิก`,
      },
      {
        question: `${toolName} ใช้งานฟรีและไม่ต้องสมัครสมาชิกจริงหรือไม่?`,
        answer: `ใช่ ใช้งานได้ฟรี 100% ไม่ต้องสร้างบัญชี ไม่มีลายน้ำ และไม่จำกัดจำนวนครั้งต่อวัน`,
      },
      {
        question: `ไฟล์และข้อมูลของฉันปลอดภัยเมื่อใช้ ${toolName} หรือไม่?`,
        answer: `ปลอดภัยอย่างแน่นอน เพราะการประมวลผลทั้งหมดทำงานบนเบราว์เซอร์ของคุณโดยตรง`,
      },
      {
        question: `${toolName} รองรับการใช้งานบนมือถือหรือไม่?`,
        answer: `รองรับทั้ง Android, iPhone, Windows และ Mac ผ่านเบราว์เซอร์ได้ทันทีโดยไม่ต้องติดตั้งแอป`,
      },
    ],
  };

  return templates[pLang]();
}
