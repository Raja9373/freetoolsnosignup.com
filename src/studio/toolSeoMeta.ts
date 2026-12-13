import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';
import { getTranslatedToolName } from './toolNames';
import {
  getHighCtrToolMeta,
  PRIORITY_LOCALE_CTR,
  type PriorityLangCode,
} from './highCtrSeo';
import { getNativeHighRpmToolOverride } from './regionalHubs';
import { getTier1ToolSeoOverride } from './tier1FinanceSeo';

const LEAKED_KEYWORD_RE = /\bkeyword-(?!research\b|density\b|planner\b|generator\b|finder\b|tracker\b|checker\b|tool\b)[a-z0-9]{8}\b(?!-)/gi;

export function sanitizeSeoKeyword(value: string): string {
  return value.replace(LEAKED_KEYWORD_RE, '').replace(/\s{2,}/g, ' ').trim();
}

export const TOOL_KEYWORDS_MAP: Record<string, [string, string, string, string, string]> = {
  'compress-pdf': ['compress pdf', 'reduce pdf size', 'pdf compressor online', 'shrink pdf free', 'compress pdf without signup'],
  'merge-pdf': ['merge pdf', 'combine pdf files', 'join pdf online free', 'pdf merger tool', 'merge pdf without signup'],
  'split-pdf': ['split pdf', 'separate pdf pages', 'extract pages from pdf', 'pdf splitter free', 'divide pdf online'],
  'delete-pages': ['delete pages from pdf', 'remove pdf pages free', 'delete pdf pages online', 'remove blank pages pdf', 'delete pages pdf no signup'],
  'compare-2-pdfs': ['compare two pdfs', 'pdf diff checker online', 'compare pdf files free', 'side by side pdf compare', 'pdf comparison no signup'],
  'pdf-to-word': ['pdf to word', 'convert pdf to docx', 'pdf to editable word', 'pdf converter free', 'pdf to word no signup'],
  'word-to-pdf': ['word to pdf', 'convert docx to pdf', 'doc to pdf free', 'word pdf converter', 'make pdf from word'],
  'jpg-to-pdf': ['jpg to pdf', 'convert image to pdf', 'photo to pdf free', 'combine jpg into pdf', 'picture to pdf online'],
  'pdf-to-jpg': ['pdf to jpg', 'convert pdf to image', 'pdf pages to jpeg', 'extract images pdf', 'save pdf as jpg free'],
  'sign-pdf': ['sign pdf', 'esign pdf free', 'add signature to pdf', 'electronic signature pdf', 'sign pdf without signup'],
  'protect-pdf': ['protect pdf', 'password protect pdf', 'lock pdf file', 'encrypt pdf online', 'secure pdf free'],
  'unlock-pdf': ['unlock pdf', 'remove pdf password', 'decrypt pdf free', 'pdf unlocker online', 'open locked pdf'],
  'edit-pdf': ['edit pdf', 'annotate pdf free', 'add text to pdf', 'pdf editor online', 'modify pdf no signup'],
  'ocr-pdf': ['ocr pdf', 'extract text from scanned pdf', 'searchable pdf ocr', 'free pdf ocr', 'pdf text recognition'],
  'plagiarism-checker': ['plagiarism checker', 'check plagiarism free', 'duplicate content checker', 'essay plagiarism test', 'originality checker online'],
  'paraphrase-tool': ['paraphrase tool', 'reword text free', 'sentence rewriter online', 'article paraphraser', 'rewrite text without signup'],
  'essay-writer': ['ai essay writer', 'free essay generator', 'paragraph generator online', 'student essay writer', 'essay writer no signup'],
  'ai-writer': ['ai writer', 'free essay generator', 'ai content writer', 'blog post writer', 'ai text generator no signup'],
  'grammar-checker': ['grammar checker', 'fix grammar mistakes', 'spelling check online', 'punctuation corrector', 'proofread text free'],
  'word-counter': ['word counter', 'character count online', 'count words free', 'reading time calculator', 'essay word count'],
  'ai-detector': ['ai detector', 'check ai generated text', 'ai content detector', 'human vs ai checker', 'detect chatgpt text'],
  'text-to-speech': ['text to speech', 'ai voice generator', 'read text aloud free', 'tts mp3 download', 'speech synthesizer online'],
  'seo-score-checker': ['seo score checker', 'on page seo audit', 'website seo analyzer', 'free seo test', 'check seo score'],
  'google-serp-checker': ['google serp checker', 'keyword rank tracker', 'serp snippet preview', 'google title width checker', 'serp checker no signup'],
  'keyword-research-tool': ['keyword research tool', 'free keyword ideas', 'long tail keywords', 'seo keyword generator', 'search volume terms'],
  'backlink-checker': ['backlink checker', 'referring domains analyzer', 'check website backlinks free', 'dofollow nofollow checker', 'backlink audit no signup'],
  'website-speed-checker': ['website speed test', 'core web vitals checker', 'page load speed checker', 'site latency test free', 'speed checker no signup'],
  'domain-authority-checker': ['domain authority checker', 'check da score free', 'domain trust checker', 'website da analyzer', 'domain authority no signup'],
  'meta-tag-generator': ['meta tag generator', 'seo meta description', 'html title tags', 'og meta creator', 'meta tags online free'],
  'qr-code-generator': ['qr code generator', 'create qr code free', 'url qr maker', 'download png qr', 'qr generator no signup'],
  'video-to-gif': ['video to gif', 'convert mp4 to gif', 'make gif from video', 'gif converter free', 'video to gif no watermark'],
  'gif-maker': ['gif maker', 'create animated gif', 'images to gif free', 'online gif creator', 'make gif without signup'],
  'gif-to-mp4': ['gif to mp4', 'convert gif to mp4 free', 'animated gif to video', 'gif to mp4 high quality', 'gif to mp4 no signup'],
  'gif-compress': ['compress gif', 'reduce gif size', 'optimize animated gif', 'shrink gif file', 'gif optimizer free'],
  'screen-recorder': ['online screen recorder', 'record screen with audio free', 'browser screen capture', 'screen recorder no download', 'screen recorder no signup'],
  'video-to-mp3': ['mp4 to mp3', 'video to mp3 converter', 'extract audio from video free', 'mp4 audio extractor', 'video to mp3 no signup'],
  'meme-generator': ['meme generator', 'make memes online', 'custom meme maker', 'add text to meme', 'meme creator no watermark'],
  'background-remover': ['background remover', 'remove bg free', 'transparent png maker', 'cutout image background', 'remove background no signup'],
  'image-upscaler': ['image upscaler', 'upscale photo 2x', 'enhance image quality', 'enlarge picture free', 'ai image sharper'],
  'video-compressor': ['video compressor', 'reduce video size', 'compress mp4 free', 'shrink video file', 'video optimizer online'],
  'video-trimmer': ['video trimmer', 'cut video online', 'trim mp4 clip', 'crop video length', 'free video cutter'],
  'passport-photo-maker': ['passport photo maker', '35x45mm photo crop', '2x2 passport picture', 'visa photo printable sheet', 'free id photo maker'],
  'notion-template-generator': ['notion template generator', 'free notion templates', 'export notion markdown', 'weekly hub template', 'notion creator free'],
  'resume-template-maker': ['resume template maker', 'free cv builder', 'markdown resume maker', 'modern resume generator', 'printable resume free'],
  'todo-list-maker': ['online to-do list maker', 'daily schedule planner free', 'task checklist builder', 'printable todo list', 'to-do list no login'],
  'pdf-editor-online': ['pdf editor online', 'edit pdf free', 'add text signature pdf', 'highlight delete rotate pdf pages', 'pdf editor no signup'],
  'ai-content-detector': ['ai content detector', 'ai text checker free', 'check chatgpt essay', 'perplexity burstiness scanner', 'ai detector no signup'],
  'ai-humanizer': ['ai humanizer', 'humanize ai text free', 'make ai sound human', 'rewrite ai draft', 'ai humanizer no signup'],
  'resume-builder-pro': ['resume builder pro', 'free resume maker pdf', '3 resume templates', '1 page cv builder', 'resume builder no signup'],
  'invoice-generator-pro-gst': ['gst invoice generator pro', 'free gst bill maker', 'cgst sgst igst invoice pdf', 'tax invoice template', 'invoice generator no signup'],
  'ai-image-generator': ['ai image generator', 'free ai art maker', 'text to image online', 'realistic anime 3d art', 'ai generator no signup'],
  'image-upscaler-pro': ['image upscaler pro', 'upscale photo 2x 4x', 'before after slider upscaler', 'sharpen blurry image', 'upscale jpg no signup'],
  'thumbnail-maker-pro': ['thumbnail maker pro', '1280x720 thumbnail maker', 'add shapes emoji text thumbnail', 'youtube thumbnail design', 'thumbnail maker no signup'],
  'hashtag-generator-pro': ['hashtag generator pro', 'instagram youtube tiktok hashtags', '20 niche hashtag categories', 'viral hashtags free', 'hashtag generator no signup'],
  'youtube-thumbnail-maker-pro': ['youtube thumbnail maker pro', '5 youtube thumbnail templates', 'gaming tech vlog thumbnails', '1280x720 jpg export', 'youtube thumbnail no signup'],
  'instagram-bio-generator-pro': ['instagram bio generator pro', 'instagram bio ideas emojis', 'fitness creator business bio', '150 char bio generator', 'instagram bio no signup'],
  'password-strength-pro': ['password strength pro', 'password crack time checker', 'password meter 0 to 100', 'strong password generator', 'password checker no signup'],
  'ip-lookup': ['ip lookup', 'what is my ip address', 'ip geolocation isp timezone', 'ipv4 ipv6 lookup tool', 'ip lookup no signup'],
  'internet-speed-test': ['internet speed test', 'wifi download upload speed', 'ping latency speedometer', 'browser bandwidth test free', 'speed test no signup'],
  'business-name-pro': ['business name pro', '20 brandable company names', 'startup name generator domain', 'food tech fashion finance names', 'business name no signup'],
  'ai-chat-assistant': ['ai chat assistant', 'free ai bot online', 'ask ai anything browser', 'chatgpt alternative free', 'ai chat no signup'],
  'study-helper-pro': ['study helper pro', 'step by step homework tutor', 'maths science english history ai', 'student study explainer free', 'study helper no signup'],
  'business-idea-generator-pro': ['business idea generator pro', 'low medium high budget ideas', 'startup ideas profit investment', 'country business ideas', 'business ideas no signup'],
  'youtube-video-ideas-pro': ['youtube video ideas pro', 'youtube title generator niche', 'viral video thumbnail ideas', 'vidiq alternative free', 'youtube ideas no signup'],
  'instagram-caption-generator-pro': ['instagram caption generator pro', 'selfie food travel gym captions', 'funny aesthetic ig captions', 'instagram hashtags caption maker', 'ig caption no signup'],
  'image-compressor': ['image compressor', 'compress jpg png online', 'reduce image file size 70%', 'tinypng alternative free', 'compress image no signup'],
  'image-resizer': ['image resizer', 'resize image dimensions px', 'aspect ratio lock photo resizer', 'iloveimg resize alternative', 'resize photo no signup'],
  'image-converter': ['image converter', 'convert jpg png webp', 'cloudconvert image alternative', 'change image format online', 'image converter no signup'],
  'image-cropper': ['image cropper', 'crop photo interactive online', 'crop 1:1 16:9 4:3 image', 'photopea cropper alternative', 'crop image no signup'],
  'photo-editor': ['photo editor online', 'brightness contrast saturation filter', 'photopea light editor free', 'adjust photo blur grayscale', 'photo editor no signup'],
  'photo-enhancer': ['photo enhancer', 'online photo editor sliders', 'brightness contrast saturation filter', 'blur grayscale photo adjust', 'photo enhancer no signup'],
  'watermark-remover': ['watermark remover', 'remove watermark from photo brush', 'inpaint object remover free', 'watermarkremover alternative', 'remove watermark no signup'],
  'object-eraser': ['object eraser', 'watermark remover brush', 'clean unwanted text logo photo', 'browser image inpainting free', 'object eraser no signup'],
};

const LOCALE_FREE_WORDS: Record<LangCode, { free: string; online: string; noSignup: string; noWatermark: string }> = {
  en: { free: 'Free', online: 'Online', noSignup: 'No Signup', noWatermark: 'No Watermark' },
  hi: { free: 'मुफ़्त', online: 'ऑनलाइन', noSignup: 'बिना साइनअप', noWatermark: 'बिना वॉटरमार्क' },
  es: { free: 'Gratis', online: 'Online', noSignup: 'Sin Registro', noWatermark: 'Sin Marca de Agua' },
  pt: { free: 'Grátis', online: 'Online', noSignup: 'Sem Cadastro', noWatermark: 'Sem Marca d’Água' },
  fr: { free: 'Gratuit', online: 'en Ligne', noSignup: 'Sans Inscription', noWatermark: 'Sans Filigrane' },
  de: { free: 'Kostenlos', online: 'Online', noSignup: 'Ohne Anmeldung', noWatermark: 'Ohne Wasserzeichen' },
  ar: { free: 'مجاني', online: 'أونلاين', noSignup: 'بدون تسجيل', noWatermark: 'بدون علامة مائية' },
  id: { free: 'Gratis', online: 'Online', noSignup: 'Tanpa Daftar', noWatermark: 'Tanpa Watermark' },
  ja: { free: '無料', online: 'オンライン', noSignup: '登録不要', noWatermark: '透かしなし' },
  ru: { free: 'Бесплатно', online: 'Онлайн', noSignup: 'Без Регистрации', noWatermark: 'Без Водяных Знаков' },
  bn: { free: 'ফ্রি', online: 'অনলাইন', noSignup: 'সাইনআপ ছাড়া', noWatermark: 'ওয়াটারমার্ক ছাড়া' },
  ta: { free: 'இலவசம்', online: 'ஆன்லைன்', noSignup: 'பதிவு இல்லை', noWatermark: 'வாட்டர்மார்க் இல்லை' },
  te: { free: 'ఉచితం', online: 'ఆన్‌లైన్', noSignup: 'సైన్అప్ లేదు', noWatermark: 'వాటర్‌మార్క్ లేదు' },
  mr: { free: 'मोफत', online: 'ऑनलाइन', noSignup: 'साइनअपशिवाय', noWatermark: 'वॉटरमार्कशिवाय' },
  ur: { free: 'مفت', online: 'آن لائن', noSignup: 'بغیر سائن اپ', noWatermark: 'بغیر واٹر مارک' },
  pa: { free: 'ਮੁਫ਼ਤ', online: 'ਔਨਲਾਈਨ', noSignup: 'ਬਿਨਾਂ ਸਾਈਨਅਪ', noWatermark: 'ਬਿਨਾਂ ਵਾਟਰਮਾਰਕ' },
  vi: { free: 'Miễn Phí', online: 'Trực Tuyến', noSignup: 'Không Cần Đăng Ký', noWatermark: 'Không Logo Mờ' },
  th: { free: 'ฟรี', online: 'ออนไลน์', noSignup: 'ไม่ต้องสมัครสมาชิก', noWatermark: 'ไม่มีลายน้ำ' },
  ko: { free: '무료', online: '온라인', noSignup: '회원가입 없음', noWatermark: '워터마크 없음' },
  tr: { free: 'Ücretsiz', online: 'Online', noSignup: 'Üyeliksiz', noWatermark: 'Filigransız' },
  it: { free: 'Gratis', online: 'Online', noSignup: 'Senza Registrazione', noWatermark: 'Senza Filigrana' },
  nl: { free: 'Gratis', online: 'Online', noSignup: 'Zonder Registratie', noWatermark: 'Zonder Watermerk' },
  pl: { free: 'Darmowy', online: 'Online', noSignup: 'Bez Rejestracji', noWatermark: 'Bez Znaku Wodnego' },
  uk: { free: 'Безкоштовно', online: 'Онлайн', noSignup: 'Без Реєстрації', noWatermark: 'Без Водяних Знаків' },
  ro: { free: 'Gratuit', online: 'Online', noSignup: 'Fără Cont', noWatermark: 'Fără Filigran' },
  cs: { free: 'Zdarma', online: 'Online', noSignup: 'Bez Registrace', noWatermark: 'Bez Vodoznaku' },
  hu: { free: 'Ingyen', online: 'Online', noSignup: 'Regisztráció Nélkül', noWatermark: 'Vízjel Nélkül' },
  el: { free: 'Δωρεάν', online: 'Online', noSignup: 'Χωρίς Εγγραφή', noWatermark: 'Χωρίς Υδατογράφημα' },
  he: { free: 'חינם', online: 'אונליין', noSignup: 'ללא הרשמה', noWatermark: 'ללא סימן מים' },
  fa: { free: 'رایگان', online: 'آنلاین', noSignup: 'بدون ثبت‌نام', noWatermark: 'بدون واترمارک' },
  sw: { free: 'Bure', online: 'Mtandaoni', noSignup: 'Bila Usajili', noWatermark: 'Bila Alama' },
  ha: { free: 'Kyauta', online: 'Online', noSignup: 'Ba Rijista', noWatermark: 'Ba Alamar Ruwa' },
  am: { free: 'ነጻ', online: 'በመስመር ላይ', noSignup: 'ያለ ምዝገባ', noWatermark: 'ያለ ውሃ ምልክት' },
  ne: { free: 'निःशुल्क', online: 'अनलाइन', noSignup: 'साइनअप बिना', noWatermark: 'वाटरमार्क बिना' },
  si: { free: 'නොමිලේ', online: 'ඔන්ලයින්', noSignup: 'ලියාපදිංචිය නැත', noWatermark: 'ජල සලකුණු නැත' },
  km: { free: 'ឥតគិតថ្លៃ', online: 'អនឡាញ', noSignup: 'មិនបាច់ចុះឈ្មោះ', noWatermark: 'គ្មានស្លាកទឹក' },
  lo: { free: 'ຟຣີ', online: 'ອອນລາຍ', noSignup: 'ບໍ່ຕ້ອງສະໝັກ', noWatermark: 'ບໍ່ມີລາຍນ້ຳ' },
  my: { free: 'အခမဲ့', online: 'အွန်လိုင်း', noSignup: 'အကောင့်မလို', noWatermark: 'ရေစာမပါ' },
  ms: { free: 'Percuma', online: 'Dalam Talian', noSignup: 'Tanpa Daftar', noWatermark: 'Tiada Tera Air' },
  tl: { free: 'Libre', online: 'Online', noSignup: 'Walang Signup', noWatermark: 'Walang Watermark' },
};

export function getToolKeywords(tool: StudioTool, lang: LangCode): string[] {
  const tokens = LOCALE_FREE_WORDS[lang] || LOCALE_FREE_WORDS.en;
  const localName = sanitizeSeoKeyword(getTranslatedToolName(tool, lang));
  if (lang === 'en') {
    if (TOOL_KEYWORDS_MAP[tool.slug]) {
      return TOOL_KEYWORDS_MAP[tool.slug].map(sanitizeSeoKeyword);
    }
    const base = sanitizeSeoKeyword(tool.name.toLowerCase());
    return [
      base,
      `${base} online`,
      `${base} free`,
      `best ${base} tool`,
      `${base} without signup`,
    ];
  }
  return [
    localName,
    `${localName} ${tokens.online}`,
    `${localName} ${tokens.free}`,
    `${localName} ${tokens.noSignup}`,
    `${localName} ${tokens.noWatermark}`,
  ];
}

export function getToolSeoMeta(
  tool: StudioTool,
  lang: LangCode,
): { title: string; h1: string; description: string } {
  const localName = sanitizeSeoKeyword(getTranslatedToolName(tool, lang));
  const shortDesc = sanitizeSeoKeyword(lang === 'hi' ? tool.hiShortDesc : tool.shortDesc);

  // 0a. Tier-1 Finance & Business localized SEO overrides (US/EN, UK, DE, FR, JA)
  const tier1Override = getTier1ToolSeoOverride(tool.slug, lang);
  if (tier1Override) {
    return {
      title: tier1Override.title,
      h1: tier1Override.h1,
      description: tier1Override.description,
    };
  }

  // 0b. Exact native-speaker high-RPM overrides for Top 6 international markets (FR, DE, ES, JA, RU, PT)
  const nativeMarketOverride = getNativeHighRpmToolOverride(tool.slug, lang);
  if (nativeMarketOverride) {
    return {
      title: nativeMarketOverride.title,
      h1: nativeMarketOverride.h1,
      description: nativeMarketOverride.description,
    };
  }

  // 1. High-CTR hand-crafted overrides for all Top 21 GSC winning tools (English + 18 priority languages)
  const highCtr = getHighCtrToolMeta(tool.slug, lang, localName, shortDesc);
  if (highCtr) {
    return highCtr;
  }

  // 2. Specialized compress-pdf overrides
  if (tool.slug === 'compress-pdf') {
    if (lang === 'en') {
      return {
        title: 'Compress PDF Online Free — Reduce PDF Size (No Signup)',
        h1: 'Compress PDF Online Free — Reduce PDF Size',
        description:
          'Compress PDF online free with no signup and no watermark. Reduce PDF file size in seconds directly in your browser while keeping files 100% private.',
      };
    }
    if (lang === 'hi') {
      return {
        title: 'PDF Compress Online Free — बिना साइनअप पीडीएफ छोटा करें',
        h1: 'ऑनलाइन मुफ़्त पीडीएफ कंप्रेस करें',
        description:
          'बिना साइनअप और बिना वॉटरमार्क के ऑनलाइन मुफ़्त पीडीएफ फ़ाइल का आकार कम करें। 100% प्राइवेट ब्राउज़र प्रोसेसिंग।',
      };
    }
    if (lang === 'es') {
      return {
        title: 'Comprimir PDF Online Gratis — Reducir Tamaño (Sin Registro)',
        h1: 'Comprimir PDF Online Gratis',
        description:
          'Comprimir PDF online gratis sin registro y sin marca de agua directamente en tu navegador. Rápido, privado y sin límites.',
      };
    }
  }

  // 3. Clean high-CTR localized template for all remaining 454 tools across all 40 languages
  const tokens = LOCALE_FREE_WORDS[lang] || LOCALE_FREE_WORDS.en;
  const priorityCtr = PRIORITY_LOCALE_CTR[lang as PriorityLangCode];

  if (lang === 'en') {
    const cleanH1 = `Free ${localName} Online`;
    const cleanTitle = `Free ${localName} Online (${tokens.noSignup})`;
    return {
      title: cleanTitle.slice(0, 74),
      h1: cleanH1,
      description: `Use ${localName} online free with no signup or watermarks. ${shortDesc} Fast, private 100% browser-based tool.`.slice(0, 160),
    };
  }

  const localizedTitle = `${localName} ${tokens.online} ${tokens.free} (${tokens.noSignup})`;
  const localizedH1 = `${localName} ${tokens.online} ${tokens.free}`;
  const localizedDesc = priorityCtr
    ? `${localizedTitle}. ${priorityCtr.descSuffix}`
    : `${localName} ${tokens.online} ${tokens.free} (${tokens.noSignup}, ${tokens.noWatermark}). ${shortDesc}`;

  return {
    title: localizedTitle.slice(0, 76),
    h1: localizedH1,
    description: localizedDesc.slice(0, 160),
  };
}

