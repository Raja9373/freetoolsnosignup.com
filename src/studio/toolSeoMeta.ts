import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';
import { getTranslatedToolName } from './toolNames';

export const TOOL_KEYWORDS_MAP: Record<string, [string, string, string, string, string]> = {
  'compress-pdf': ['compress pdf', 'reduce pdf size', 'pdf compressor online', 'shrink pdf free', 'compress pdf without signup'],
  'merge-pdf': ['merge pdf', 'combine pdf files', 'join pdf online free', 'pdf merger tool', 'merge pdf without signup'],
  'split-pdf': ['split pdf', 'separate pdf pages', 'extract pages from pdf', 'pdf splitter free', 'divide pdf online'],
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
  'ai-writer': ['ai writer', 'free essay generator', 'ai content writer', 'blog post writer', 'ai text generator no signup'],
  'grammar-checker': ['grammar checker', 'fix grammar mistakes', 'spelling check online', 'punctuation corrector', 'proofread text free'],
  'word-counter': ['word counter', 'character count online', 'count words free', 'reading time calculator', 'essay word count'],
  'ai-detector': ['ai detector', 'check ai generated text', 'ai content detector', 'human vs ai checker', 'detect chatgpt text'],
  'text-to-speech': ['text to speech', 'ai voice generator', 'read text aloud free', 'tts mp3 download', 'speech synthesizer online'],
  'seo-score-checker': ['seo score checker', 'on page seo audit', 'website seo analyzer', 'free seo test', 'check seo score'],
  'keyword-research-tool': ['keyword research tool', 'free keyword ideas', 'long tail keywords', 'seo keyword generator', 'search volume terms'],
  'meta-tag-generator': ['meta tag generator', 'seo meta description', 'html title tags', 'og meta creator', 'meta tags online free'],
  'qr-code-generator': ['qr code generator', 'create qr code free', 'url qr maker', 'download png qr', 'qr generator no signup'],
  'video-to-gif': ['video to gif', 'convert mp4 to gif', 'make gif from video', 'gif converter free', 'video to gif no watermark'],
  'gif-maker': ['gif maker', 'create animated gif', 'images to gif free', 'online gif creator', 'make gif without signup'],
  'gif-compress': ['compress gif', 'reduce gif size', 'optimize animated gif', 'shrink gif file', 'gif optimizer free'],
  'meme-generator': ['meme generator', 'make memes online', 'custom meme maker', 'add text to meme', 'meme creator no watermark'],
  'background-remover': ['background remover', 'remove bg free', 'transparent png maker', 'cutout image background', 'remove background no signup'],
  'image-upscaler': ['image upscaler', 'upscale photo 2x', 'enhance image quality', 'enlarge picture free', 'ai image sharper'],
  'video-compressor': ['video compressor', 'reduce video size', 'compress mp4 free', 'shrink video file', 'video optimizer online'],
  'video-trimmer': ['video trimmer', 'cut video online', 'trim mp4 clip', 'crop video length', 'free video cutter'],
  'passport-photo-maker': ['passport photo maker', '35x45mm photo crop', '2x2 passport picture', 'visa photo printable sheet', 'free id photo maker'],
  'notion-template-generator': ['notion template generator', 'free notion templates', 'export notion markdown', 'weekly hub template', 'notion creator free'],
  'resume-template-maker': ['resume template maker', 'free cv builder', 'markdown resume maker', 'modern resume generator', 'printable resume free'],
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
};

const LOCALE_FREE_WORDS: Record<LangCode, { free: string; online: string; noSignup: string; noWatermark: string }> = {
  en: { free: 'free', online: 'online', noSignup: 'without signup', noWatermark: 'no watermark' },
  hi: { free: 'मुफ़्त', online: 'ऑनलाइन', noSignup: 'बिना साइनअप', noWatermark: 'बिना वॉटरमार्क' },
  es: { free: 'gratis', online: 'online', noSignup: 'sin registro', noWatermark: 'sin marca de agua' },
  pt: { free: 'grátis', online: 'online', noSignup: 'sem cadastro', noWatermark: 'sem marca d’água' },
  fr: { free: 'gratuit', online: 'en ligne', noSignup: 'sans inscription', noWatermark: 'sans filigrane' },
  de: { free: 'kostenlos', online: 'online', noSignup: 'ohne Anmeldung', noWatermark: 'ohne Wasserzeichen' },
  ar: { free: 'مجاناً', online: 'أونلاين', noSignup: 'بدون تسجيل', noWatermark: 'بدون علامة مائية' },
  id: { free: 'gratis', online: 'online', noSignup: 'tanpa daftar', noWatermark: 'tanpa watermark' },
  ja: { free: '無料', online: 'オンライン', noSignup: '登録不要', noWatermark: '透かしなし' },
  ru: { free: 'бесплатно', online: 'онлайн', noSignup: 'без регистрации', noWatermark: 'без водяных знаков' },
  bn: { free: 'ফ্রি', online: 'অনলাইন', noSignup: 'সাইনআপ ছাড়া', noWatermark: 'ওয়াটারমার্ক ছাড়া' },
  ta: { free: 'இலவசம்', online: 'ஆன்லைன்', noSignup: 'பதிவு இல்லை', noWatermark: 'வாட்டர்மார்க் இல்லை' },
  te: { free: 'ఉచితం', online: 'ఆన్‌లైన్', noSignup: 'సైన్అప్ లేదు', noWatermark: 'వాటర్‌మార్క్ లేదు' },
  mr: { free: 'मोफत', online: 'ऑनलाइन', noSignup: 'साइनअपशिवाय', noWatermark: 'वॉटरमार्कशिवाय' },
  ur: { free: 'مفت', online: 'آن لائن', noSignup: 'بغیر سائن اپ', noWatermark: 'بغیر واٹر مارک' },
  pa: { free: 'ਮੁਫ਼ਤ', online: 'ਔਨਲਾਈਨ', noSignup: 'ਬਿਨਾਂ ਸਾਈਨਅਪ', noWatermark: 'ਬਿਨਾਂ ਵਾਟਰਮਾਰਕ' },
  vi: { free: 'miễn phí', online: 'trực tuyến', noSignup: 'không đăng ký', noWatermark: 'không logo mờ' },
  th: { free: 'ฟรี', online: 'ออนไลน์', noSignup: 'ไม่ต้องสมัคร', noWatermark: 'ไม่มีลายน้ำ' },
  ko: { free: '무료', online: '온라인', noSignup: '회원가입 없음', noWatermark: '워터마크 없음' },
  tr: { free: 'ücretsiz', online: 'online', noSignup: 'üyeliksiz', noWatermark: 'filigransız' },
  it: { free: 'gratis', online: 'online', noSignup: 'senza registrazione', noWatermark: 'senza filigrana' },
  nl: { free: 'gratis', online: 'online', noSignup: 'zonder registratie', noWatermark: 'zonder watermerk' },
  pl: { free: 'za darmo', online: 'online', noSignup: 'bez rejestracji', noWatermark: 'bez znaków wodnych' },
  uk: { free: 'безкоштовно', online: 'онлайн', noSignup: 'без реєстрації', noWatermark: 'без водяних знаків' },
  ro: { free: 'gratuit', online: 'online', noSignup: 'fără cont', noWatermark: 'fără filigran' },
  cs: { free: 'zdarma', online: 'online', noSignup: 'bez registrace', noWatermark: 'bez vodoznaku' },
  hu: { free: 'ingyen', online: 'online', noSignup: 'regisztráció nélkül', noWatermark: 'vízjel nélkül' },
  el: { free: 'δωρεάν', online: 'online', noSignup: 'χωρίς εγγραφή', noWatermark: 'χωρίς υδατογράφημα' },
  he: { free: 'חינם', online: 'אונליין', noSignup: 'ללא הרשמה', noWatermark: 'ללא סימן מים' },
  fa: { free: 'رایگان', online: 'آنلاین', noSignup: 'بدون ثبت‌نام', noWatermark: 'بدون واترمارک' },
  sw: { free: 'bure', online: 'mtandaoni', noSignup: 'bila usajili', noWatermark: 'bila alama' },
  ha: { free: 'kyauta', online: 'online', noSignup: 'ba rijista', noWatermark: 'ba alamar ruwa' },
  am: { free: 'ነጻ', online: 'በመስመር ላይ', noSignup: 'ያለ ምዝገባ', noWatermark: 'ያለ ውሃ ምልክት' },
  ne: { free: 'निःशुल्क', online: 'अनलाइन', noSignup: 'साइनअप बिना', noWatermark: 'वाटरमार्क बिना' },
  si: { free: 'නොමිලේ', online: 'ඔන්ලයින්', noSignup: 'ලියාපදිංචිය නැත', noWatermark: 'ජල සලකුණු නැත' },
  km: { free: 'ឥតគិតថ្លៃ', online: 'អនឡាញ', noSignup: 'មិនបាច់ចុះឈ្មោះ', noWatermark: 'គ្មានស្លាកទឹក' },
  lo: { free: 'ຟຣີ', online: 'ອອນລາຍ', noSignup: 'ບໍ່ຕ້ອງສະໝັກ', noWatermark: 'ບໍ່ມີລາຍນ້ຳ' },
  my: { free: 'အခမဲ့', online: 'အွန်လိုင်း', noSignup: 'အကောင့်မလို', noWatermark: 'ရေစာမပါ' },
  ms: { free: 'percuma', online: 'dalam talian', noSignup: 'tanpa daftar', noWatermark: 'tiada tera air' },
  tl: { free: 'libre', online: 'online', noSignup: 'walang signup', noWatermark: 'walang watermark' },
};

export function getToolKeywords(tool: StudioTool, lang: LangCode): string[] {
  const tokens = LOCALE_FREE_WORDS[lang] || LOCALE_FREE_WORDS.en;
  const localName = getTranslatedToolName(tool, lang);
  if (lang === 'en') {
    if (TOOL_KEYWORDS_MAP[tool.slug]) return TOOL_KEYWORDS_MAP[tool.slug];
    return [
      tool.name.toLowerCase(),
      `${tool.name.toLowerCase()} online`,
      `${tool.name.toLowerCase()} free`,
      `best ${tool.name.toLowerCase()} tool`,
      `${tool.name.toLowerCase()} without signup`,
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
): { title: string; description: string } {
  const localName = getTranslatedToolName(tool, lang);
  const tokens = LOCALE_FREE_WORDS[lang] || LOCALE_FREE_WORDS.en;
  const primaryKw = getToolKeywords(tool, lang)[0] || localName;

  if (tool.slug === 'compress-pdf') {
    if (lang === 'en') {
      return {
        title: 'Compress PDF Online Free - Reduce PDF Size Without Signup',
        description: 'Compress PDF online free without signup and no watermark. Reduce PDF file size in seconds directly in your browser. Files stay private.',
      };
    }
    if (lang === 'hi') {
      return {
        title: 'PDF Compress Karo Online Free - Bina Signup Ke | पीडीएफ छोटा करें',
        description: 'बिना साइनअप और बिना वॉटरमार्क के ऑनलाइन मुफ़्त पीडीएफ फ़ाइल का आकार कम करें। प्रोसेसिंग के बाद फ़ाइलें तुरंत हट जाती हैं।',
      };
    }
    if (lang === 'es') {
      return {
        title: 'Comprimir PDF Online Gratis - Reducir Tamaño Sin Registro',
        description: 'Comprimir PDF online gratis sin registro y sin marca de agua directamente en tu navegador. Rápido, privado y sin límites.',
      };
    }
  }

  return {
    title: `${localName} ${tokens.online} ${tokens.free} - ${primaryKw} | No Signup`.slice(0, 78),
    description: `${localName} ${tokens.online} ${tokens.free} (${tokens.noSignup}, ${tokens.noWatermark}). ${
      lang === 'hi' ? tool.hiShortDesc : tool.shortDesc
    } Safe browser-only processing.`,
  };
}
