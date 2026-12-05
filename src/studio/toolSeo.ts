import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';

type LangNameMap = Record<LangCode, string>;

// Localized names for all 60 tools in all 10 Day-1 languages
const TOOL_NAMES_MAP: Record<string, LangNameMap> = {
  // PDF Studio (20)
  'merge-pdf': {
    en: 'Merge PDF', hi: 'पीडीएफ जोड़ें', es: 'Unir PDF', pt: 'Juntar PDF', fr: 'Fusionner PDF',
    de: 'PDF zusammenfügen', ar: 'دمج PDF', id: 'Gabung PDF', ja: 'PDF結合', ru: 'Объединить PDF',
  },
  'split-pdf': {
    en: 'Split PDF', hi: 'पीडीएफ बाँटें', es: 'Dividir PDF', pt: 'Dividir PDF', fr: 'Diviser PDF',
    de: 'PDF teilen', ar: 'تقسيم PDF', id: 'Pisah PDF', ja: 'PDF分割', ru: 'Разделить PDF',
  },
  'compress-pdf': {
    en: 'Compress PDF', hi: 'पीडीएफ छोटा करें', es: 'Comprimir PDF', pt: 'Comprimir PDF', fr: 'Compresser PDF',
    de: 'PDF komprimieren', ar: 'ضغط PDF', id: 'Kompres PDF', ja: 'PDF圧縮', ru: 'Сжать PDF',
  },
  'edit-pdf': {
    en: 'Edit PDF', hi: 'पीडीएफ संपादित करें', es: 'Editar PDF', pt: 'Editar PDF', fr: 'Modifier PDF',
    de: 'PDF bearbeiten', ar: 'تعديل PDF', id: 'Edit PDF', ja: 'PDF編集', ru: 'Редактировать PDF',
  },
  'pdf-to-word': {
    en: 'PDF to Word', hi: 'पीडीएफ से वर्ड', es: 'PDF a Word', pt: 'PDF para Word', fr: 'PDF en Word',
    de: 'PDF in Word', ar: 'تحويل PDF إلى Word', id: 'PDF ke Word', ja: 'PDFをWordに変換', ru: 'PDF в Word',
  },
  'word-to-pdf': {
    en: 'Word to PDF', hi: 'वर्ड से पीडीएफ', es: 'Word a PDF', pt: 'Word para PDF', fr: 'Word en PDF',
    de: 'Word in PDF', ar: 'تحويل Word إلى PDF', id: 'Word ke PDF', ja: 'WordをPDFに変換', ru: 'Word в PDF',
  },
  'jpg-to-pdf': {
    en: 'JPG to PDF', hi: 'जेपीजी से पीडीएफ', es: 'JPG a PDF', pt: 'JPG para PDF', fr: 'JPG en PDF',
    de: 'JPG in PDF', ar: 'تحويل JPG إلى PDF', id: 'JPG ke PDF', ja: 'JPGをPDFに変換', ru: 'JPG в PDF',
  },
  'pdf-to-jpg': {
    en: 'PDF to JPG', hi: 'पीडीएफ से जेपीजी', es: 'PDF a JPG', pt: 'PDF para JPG', fr: 'PDF en JPG',
    de: 'PDF in JPG', ar: 'تحويل PDF إلى JPG', id: 'PDF ke JPG', ja: 'PDFをJPGに変換', ru: 'PDF в JPG',
  },
  'rotate-pdf': {
    en: 'Rotate PDF', hi: 'पीडीएफ घुमाएँ', es: 'Rotar PDF', pt: 'Girar PDF', fr: 'Pivoter PDF',
    de: 'PDF drehen', ar: 'تدوير PDF', id: 'Putar PDF', ja: 'PDF回転', ru: 'Повернуть PDF',
  },
  'delete-pages': {
    en: 'Delete Pages', hi: 'पेज हटाएँ', es: 'Eliminar Páginas', pt: 'Excluir Páginas', fr: 'Supprimer Pages',
    de: 'Seiten löschen', ar: 'حذف صفحات PDF', id: 'Hapus Halaman', ja: 'ページ削除', ru: 'Удалить страницы',
  },
  'extract-pages': {
    en: 'Extract Pages', hi: 'पेज निकालें', es: 'Extraer Páginas', pt: 'Extrair Páginas', fr: 'Extraire Pages',
    de: 'Seiten extrahieren', ar: 'استخراج صفحات PDF', id: 'Ekstrak Halaman', ja: 'ページ抽出', ru: 'Извлечь страницы',
  },
  'sign-pdf': {
    en: 'Sign PDF', hi: 'पीडीएफ पर हस्ताक्षर', es: 'Firmar PDF', pt: 'Assinar PDF', fr: 'Signer PDF',
    de: 'PDF unterschreiben', ar: 'توقيع PDF', id: 'Tanda Tangan PDF', ja: 'PDF署名', ru: 'Подписать PDF',
  },
  'protect-pdf': {
    en: 'Protect PDF', hi: 'पीडीएफ सुरक्षित करें', es: 'Proteger PDF', pt: 'Proteger PDF', fr: 'Protéger PDF',
    de: 'PDF schützen', ar: 'حماية PDF', id: 'Lindungi PDF', ja: 'PDF保護', ru: 'Защитить PDF',
  },
  'unlock-pdf': {
    en: 'Unlock PDF', hi: 'पीडीएफ अनलॉक करें', es: 'Desbloquear PDF', pt: 'Desbloquear PDF', fr: 'Déverrouiller PDF',
    de: 'PDF entsperren', ar: 'فك قفل PDF', id: 'Buka Kunci PDF', ja: 'PDFロック解除', ru: 'Разблокировать PDF',
  },
  'watermark-pdf': {
    en: 'Watermark PDF', hi: 'पीडीएफ वॉटरमार्क', es: 'Marca de Agua PDF', pt: 'Marca d’Água PDF', fr: 'Filigrane PDF',
    de: 'PDF Wasserzeichen', ar: 'علامة مائية PDF', id: 'Watermark PDF', ja: 'PDF透かし', ru: 'Водяной знак PDF',
  },
  'pdf-to-excel': {
    en: 'PDF to Excel', hi: 'पीडीएफ से एक्सेल', es: 'PDF a Excel', pt: 'PDF para Excel', fr: 'PDF en Excel',
    de: 'PDF in Excel', ar: 'تحويل PDF إلى Excel', id: 'PDF ke Excel', ja: 'PDFをExcelに変換', ru: 'PDF в Excel',
  },
  'pdf-to-ppt': {
    en: 'PDF to PPT', hi: 'पीडीएफ से पीपीटी', es: 'PDF a PPT', pt: 'PDF para PPT', fr: 'PDF en PPT',
    de: 'PDF in PPT', ar: 'تحويل PDF إلى PPT', id: 'PDF ke PPT', ja: 'PDFをPPTに変換', ru: 'PDF в PPT',
  },
  'pdf-to-text': {
    en: 'PDF to Text', hi: 'पीडीएफ से टेक्स्ट', es: 'PDF a Texto', pt: 'PDF para Texto', fr: 'PDF en Texte',
    de: 'PDF in Text', ar: 'تحويل PDF إلى نص', id: 'PDF ke Teks', ja: 'PDFをテキストに変換', ru: 'PDF в текст',
  },
  'add-page-numbers': {
    en: 'Add Page Numbers', hi: 'पेज नंबर जोड़ें', es: 'Numerar Páginas', pt: 'Numerar Páginas', fr: 'Numéroter Pages',
    de: 'Seitenzahlen einfügen', ar: 'إضافة أرقام الصفحات', id: 'Tambah Nomor Halaman', ja: 'ページ番号追加', ru: 'Добавить номера страниц',
  },
  'repair-pdf': {
    en: 'Repair PDF', hi: 'पीडीएफ ठीक करें', es: 'Reparar PDF', pt: 'Reparar PDF', fr: 'Réparer PDF',
    de: 'PDF reparieren', ar: 'إصلاح PDF', id: 'Perbaiki PDF', ja: 'PDF修復', ru: 'Восстановить PDF',
  },
  'ocr-pdf': {
    en: 'OCR PDF', hi: 'ओसीआर पीडीएफ', es: 'OCR PDF', pt: 'OCR PDF', fr: 'OCR PDF',
    de: 'OCR PDF', ar: 'التعرف الضوئي OCR PDF', id: 'OCR PDF', ja: 'PDF OCR文字認識', ru: 'OCR PDF',
  },
  'pdf-to-png': {
    en: 'PDF to PNG', hi: 'पीडीएफ से पीएनजी', es: 'PDF a PNG', pt: 'PDF para PNG', fr: 'PDF en PNG',
    de: 'PDF in PNG', ar: 'تحويل PDF إلى PNG', id: 'PDF ke PNG', ja: 'PDFをPNGに変換', ru: 'PDF в PNG',
  },
  'png-to-pdf': {
    en: 'PNG to PDF', hi: 'पीएनजी से पीडीएफ', es: 'PNG a PDF', pt: 'PNG para PDF', fr: 'PNG en PDF',
    de: 'PNG in PDF', ar: 'تحويل PNG إلى PDF', id: 'PNG ke PDF', ja: 'PNGをPDFに変換', ru: 'PNG в PDF',
  },
  'grayscale-pdf': {
    en: 'Grayscale PDF', hi: 'ब्लैक एंड व्हाइट पीडीएफ', es: 'PDF en Escala de Grises', pt: 'PDF em Tons de Cinza', fr: 'PDF Niveaux de Gris',
    de: 'PDF Graustufen', ar: 'تحويل PDF إلى رمادي', id: 'PDF Abu-abu', ja: 'PDFグレースケール化', ru: 'Чёрно-белый PDF',
  },
  'flatten-pdf': {
    en: 'Flatten PDF', hi: 'पीडीएफ फ़्लैटेन करें', es: 'Aplanar PDF', pt: 'Achatar PDF', fr: 'Aplatir PDF',
    de: 'PDF reduzieren', ar: 'تسطيح PDF', id: 'Ratakan PDF', ja: 'PDFフラット化', ru: 'Свести слои PDF',
  },
  'add-header-footer': {
    en: 'Add Header/Footer', hi: 'हेडर और फुटर जोड़ें', es: 'Añadir Encabezado y Pie', pt: 'Adicionar Cabeçalho e Rodapé', fr: 'Ajouter En-tête et Pied',
    de: 'Kopf-/Fußzeile hinzufügen', ar: 'إضافة رأس وتذييل PDF', id: 'Tambah Header/Footer', ja: 'ヘッダー・フッター追加', ru: 'Добавить колонтитулы',
  },
  'add-watermark-bulk': {
    en: 'Add Watermark in Bulk', hi: 'एक साथ वॉटरमार्क जोड़ें', es: 'Marca de Agua en Lote', pt: 'Marca d’Água em Lote', fr: 'Filigrane en Masse',
    de: 'Wasserzeichen Stapel', ar: 'علامة مائية جماعية', id: 'Watermark PDF Massal', ja: 'PDF一括透かし追加', ru: 'Массовый водяной знак',
  },
  'remove-images-pdf': {
    en: 'Remove Images from PDF', hi: 'पीडीएफ से तस्वीरें हटाएँ', es: 'Eliminar Imágenes de PDF', pt: 'Remover Imagens do PDF', fr: 'Supprimer Images du PDF',
    de: 'Bilder aus PDF entfernen', ar: 'إزالة الصور من PDF', id: 'Hapus Gambar dari PDF', ja: 'PDFから画像削除', ru: 'Удалить изображения из PDF',
  },
  'extract-images-pdf': {
    en: 'Extract Images from PDF', hi: 'पीडीएफ से तस्वीरें निकालें', es: 'Extraer Imágenes de PDF', pt: 'Extrair Imagens do PDF', fr: 'Extraire Images du PDF',
    de: 'Bilder aus PDF extrahieren', ar: 'استخراج الصور من PDF', id: 'Ekstrak Gambar dari PDF', ja: 'PDFから画像抽出', ru: 'Извлечь изображения из PDF',
  },
  'pdf-to-html': {
    en: 'PDF to HTML', hi: 'पीडीएफ से एचटीएमएल', es: 'PDF a HTML', pt: 'PDF para HTML', fr: 'PDF en HTML',
    de: 'PDF in HTML', ar: 'تحويل PDF إلى HTML', id: 'PDF ke HTML', ja: 'PDFをHTMLに変換', ru: 'PDF в HTML',
  },
  'html-to-pdf': {
    en: 'HTML to PDF', hi: 'एचटीएमएल से पीडीएफ', es: 'HTML a PDF', pt: 'HTML para PDF', fr: 'HTML en PDF',
    de: 'HTML in PDF', ar: 'تحويل HTML إلى PDF', id: 'HTML ke PDF', ja: 'HTMLをPDFに変換', ru: 'HTML в PDF',
  },
  'split-pdf-by-pages': {
    en: 'Split PDF by Pages', hi: 'पेज के अनुसार पीडीएफ बाँटें', es: 'Dividir PDF por Páginas', pt: 'Dividir PDF por Páginas', fr: 'Diviser PDF par Pages',
    de: 'PDF nach Seiten teilen', ar: 'تقسيم PDF حسب الصفحات', id: 'Pisah PDF per Halaman', ja: 'ページ数でPDF分割', ru: 'Разделить PDF по страницам',
  },
  'split-pdf-by-size': {
    en: 'Split PDF by Size', hi: 'आकार के अनुसार पीडीएफ बाँटें', es: 'Dividir PDF por Tamaño', pt: 'Dividir PDF por Tamanho', fr: 'Diviser PDF par Taille',
    de: 'PDF nach Größe teilen', ar: 'تقسيم PDF حسب الحجم', id: 'Pisah PDF per Ukuran', ja: 'ファイルサイズでPDF分割', ru: 'Разделить PDF по размеру',
  },
  'merge-pdf-images': {
    en: 'Merge PDF + Images', hi: 'पीडीएफ और तस्वीरें जोड़ें', es: 'Unir PDF + Imágenes', pt: 'Juntar PDF + Imagens', fr: 'Fusionner PDF + Images',
    de: 'PDF + Bilder verbinden', ar: 'دمج PDF مع الصور', id: 'Gabung PDF + Gambar', ja: 'PDFと画像を結合', ru: 'Объединить PDF + фото',
  },
  'compare-2-pdfs': {
    en: 'Compare 2 PDFs', hi: '2 पीडीएफ की तुलना करें', es: 'Comparar 2 PDFs', pt: 'Comparar 2 PDFs', fr: 'Comparer 2 PDF',
    de: '2 PDFs vergleichen', ar: 'مقارنة ملفي PDF', id: 'Bandingkan 2 PDF', ja: '2つのPDFを比較', ru: 'Сравнить 2 PDF',
  },

  // Writing & SEO Studio (20)
  'plagiarism-checker': {
    en: 'Plagiarism Checker', hi: 'नकल जांच टूल', es: 'Detector de Plagio', pt: 'Detector de Plágio', fr: 'Détecteur de Plagiat',
    de: 'Plagiatsprüfung', ar: 'فحص الانتحال', id: 'Cek Plagiarisme', ja: 'コピペチェック', ru: 'Проверка на плагиат',
  },
  'paraphrase-tool': {
    en: 'Paraphrase Tool', hi: 'वाक्य बदलाव टूल', es: 'Parafrasear Textos', pt: 'Parafrasear Texto', fr: 'Outil de Paraphrase',
    de: 'Text umschreiben', ar: 'إعادة صياغة النص', id: 'Alat Parafrase', ja: '言い換えツール', ru: 'Перефразировщик текста',
  },
  'ai-writer': {
    en: 'AI Writer', hi: 'स्मार्ट लेख लेखक', es: 'Redactor IA', pt: 'Escritor IA', fr: 'Rédacteur IA',
    de: 'KI-Texter', ar: 'كاتب المقالات الذكي', id: 'Penulis AI', ja: 'AI文章作成', ru: 'ИИ-автор текстов',
  },
  'grammar-checker': {
    en: 'Grammar Checker', hi: 'व्याकरण जांचक', es: 'Corrector Gramatical', pt: 'Corretor Gramatical', fr: 'Correcteur Grammatical',
    de: 'Grammatikprüfung', ar: 'مدقق القواعد', id: 'Pemeriksa Tata Bahasa', ja: '文法チェッカー', ru: 'Проверка грамматики',
  },
  'word-counter': {
    en: 'Word Counter', hi: 'शब्द गिनती टूल', es: 'Contador de Palabras', pt: 'Contador de Palavras', fr: 'Compteur de Mots',
    de: 'Wörterzähler', ar: 'عداد الكلمات', id: 'Penghitung Kata', ja: '文字数・単語数カウント', ru: 'Счётчик слов',
  },
  'article-rewriter': {
    en: 'Article Rewriter', hi: 'लेख पुनर्लेखक', es: 'Reescritor de Artículos', pt: 'Reescritor de Artigos', fr: 'Réécriture d’Articles',
    de: 'Artikel-Umschreiber', ar: 'إعادة كتابة المقالات', id: 'Penulis Ulang Artikel', ja: '記事リライト', ru: 'Рерайтер статей',
  },
  'text-to-speech': {
    en: 'AI Text to Speech', hi: 'एआई टेक्स्ट से आवाज़', es: 'Texto a Voz IA', pt: 'Texto em Fala IA', fr: 'Synthèse Vocale IA',
    de: 'KI Text zu Sprache', ar: 'تحويل النص إلى كلام بالذكاء', id: 'Teks ke Suara AI', ja: 'AIテキスト読み上げ', ru: 'ИИ Озвучка текста',
  },
  'ai-detector': {
    en: 'AI Detector', hi: 'एआई टेक्स्ट जांचक', es: 'Detector de IA', pt: 'Detector de IA', fr: 'Détecteur IA',
    de: 'KI-Detektor', ar: 'كاشف النصوص الذكية', id: 'Detektor AI', ja: 'AI文章チェッカー', ru: 'Детектор ИИ-текста',
  },
  'backlink-checker': {
    en: 'Backlink Checker', hi: 'बैकलिंक जांचक', es: 'Verificador de Backlinks', pt: 'Verificador de Backlinks', fr: 'Vérificateur de Backlinks',
    de: 'Backlink-Checker', ar: 'فحص الباك لينك', id: 'Cek Backlink', ja: '被リンクチェッカー', ru: 'Проверка обратных ссылок',
  },
  'keyword-density-checker': {
    en: 'Keyword Density Checker', hi: 'कीवर्ड घनत्व जांचक', es: 'Densidad de Palabras Clave', pt: 'Densidade de Palavras-Chave', fr: 'Densité de Mots-Clés',
    de: 'Keyword-Dichte-Checker', ar: 'فحص كثافة الكلمات المفتاحية', id: 'Cek Kepadatan Kata Kunci', ja: 'キーワード出現率チェック', ru: 'Плотность ключевых слов',
  },
  'meta-tag-generator': {
    en: 'Meta Tag Generator', hi: 'मेटा टैग निर्माता', es: 'Generador de Meta Etiquetas', pt: 'Gerador de Meta Tags', fr: 'Générateur de Balises Meta',
    de: 'Meta-Tag-Generator', ar: 'منشئ وسوم الميتا', id: 'Generator Meta Tag', ja: 'メタタグ生成', ru: 'Генератор мета-тегов',
  },
  'sitemap-generator': {
    en: 'Sitemap Generator', hi: 'साइटमैप निर्माता', es: 'Generador de Sitemap', pt: 'Gerador de Sitemap', fr: 'Générateur de Sitemap',
    de: 'Sitemap-Generator', ar: 'منشئ خريطة الموقع', id: 'Generator Sitemap', ja: 'サイトマップ作成', ru: 'Генератор Sitemap',
  },
  'robots-txt-generator': {
    en: 'Robots.txt Generator', hi: 'रोबोट्स फ़ाइल निर्माता', es: 'Generador de Robots.txt', pt: 'Gerador de Robots.txt', fr: 'Générateur Robots.txt',
    de: 'Robots.txt-Generator', ar: 'منشئ ملف Robots.txt', id: 'Generator Robots.txt', ja: 'Robots.txt生成', ru: 'Генератор Robots.txt',
  },
  'seo-score-checker': {
    en: 'SEO Score Checker', hi: 'एसईओ स्कोर जांचक', es: 'Analizador de SEO', pt: 'Verificador de SEO', fr: 'Analyseur de Score SEO',
    de: 'SEO-Score-Checker', ar: 'فحص نقاط SEO', id: 'Cek Skor SEO', ja: 'SEOスコア診断', ru: 'Проверка SEO-оценки',
  },
  'domain-authority-checker': {
    en: 'Domain Authority Checker', hi: 'डोमेन गुणवत्ता जांचक', es: 'Autoridad de Dominio', pt: 'Autoridade de Domínio', fr: 'Autorité de Domaine',
    de: 'Domain-Authority-Checker', ar: 'فحص قوة النطاق', id: 'Cek Otoritas Domain', ja: 'ドメイン評価チェック', ru: 'Проверка траста домена',
  },
  'youtube-title-generator': {
    en: 'YouTube Title Generator', hi: 'यूट्यूब शीर्षक निर्माता', es: 'Generador de Títulos YouTube', pt: 'Gerador de Títulos YouTube', fr: 'Générateur de Titres YouTube',
    de: 'YouTube-Titel-Generator', ar: 'منشئ عناوين يوتيوب', id: 'Generator Judul YouTube', ja: 'YouTubeタイトル作成', ru: 'Генератор заголовков YouTube',
  },
  'hashtag-generator': {
    en: 'Hashtag Generator', hi: 'हैशटैग निर्माता', es: 'Generador de Hashtags', pt: 'Gerador de Hashtags', fr: 'Générateur de Hashtags',
    de: 'Hashtag-Generator', ar: 'مولد الهاشتاجات', id: 'Generator Hashtag', ja: 'ハッシュタグ生成', ru: 'Генератор хэштегов',
  },
  'case-converter': {
    en: 'Case Converter', hi: 'अक्षर रूप बदलें', es: 'Convertidor de Mayúsculas', pt: 'Conversor de Maiúsculas', fr: 'Convertisseur de Casse',
    de: 'Groß-/Kleinschreibung', ar: 'محول حالة الأحرف', id: 'Pengubah Huruf Besar/Kecil', ja: '大文字・小文字変換', ru: 'Конвертер регистра',
  },
  'lorem-ipsum-generator': {
    en: 'Lorem Ipsum Generator', hi: 'नमूना टेक्स्ट निर्माता', es: 'Generador Lorem Ipsum', pt: 'Gerador Lorem Ipsum', fr: 'Générateur Lorem Ipsum',
    de: 'Lorem-Ipsum-Generator', ar: 'مولد نص لوريم إيبسوم', id: 'Generator Lorem Ipsum', ja: 'ダミーテキスト生成', ru: 'Генератор Lorem Ipsum',
  },
  'password-generator': {
    en: 'Password Generator', hi: 'पासवर्ड निर्माता', es: 'Generador de Contraseñas', pt: 'Gerador de Senhas', fr: 'Générateur de Mots de Passe',
    de: 'Passwort-Generator', ar: 'مولد كلمات المرور', id: 'Generator Kata Sandi', ja: 'パスワード生成', ru: 'Генератор паролей',
  },
  'text-summarizer': {
    en: 'Text Summarizer', hi: 'टेक्स्ट सारांश टूल', es: 'Resumidor de Textos', pt: 'Resumidor de Texto', fr: 'Résumé de Texte',
    de: 'Text-Zusammenfasser', ar: 'ملخص النصوص', id: 'Peringkas Teks', ja: 'テキスト要約', ru: 'Суммаризатор текста',
  },
  'essay-writer': {
    en: 'Essay Writer', hi: 'निबंध लेखक', es: 'Escritor de Ensayos', pt: 'Redator de Redação', fr: 'Rédacteur d’Essais',
    de: 'Aufsatz-Schreiber', ar: 'كاتب المقالات', id: 'Penulis Esai', ja: 'エッセイ作成', ru: 'Генератор эссе',
  },
  'email-writer': {
    en: 'Email Writer', hi: 'ईमेल लेखक', es: 'Redactor de Correos', pt: 'Escritor de E-mails', fr: 'Rédacteur d’E-mails',
    de: 'E-Mail-Schreiber', ar: 'كاتب البريد الإلكتروني', id: 'Penulis Email', ja: 'メール作成', ru: 'Генератор писем',
  },
  'caption-generator': {
    en: 'Caption Generator', hi: 'कैप्शन निर्माता', es: 'Generador de Subtítulos', pt: 'Gerador de Legendas', fr: 'Générateur de Légendes',
    de: 'Bildunterschrift-Generator', ar: 'مولد التعليقات', id: 'Generator Caption', ja: 'キャプション作成', ru: 'Генератор подписей',
  },
  'story-generator': {
    en: 'Story Generator', hi: 'कहानी निर्माता', es: 'Generador de Historias', pt: 'Gerador de Histórias', fr: 'Générateur d’Histoires',
    de: 'Geschichten-Generator', ar: 'مولد القصص', id: 'Generator Cerita', ja: 'ストーリー作成', ru: 'Генератор историй',
  },
  'blog-ideas-generator': {
    en: 'Blog Ideas Generator', hi: 'ब्लॉग विचार निर्माता', es: 'Ideas de Artículos de Blog', pt: 'Ideias para Blog', fr: 'Idées d’Articles de Blog',
    de: 'Blog-Ideen-Generator', ar: 'مولد أفكار المدونة', id: 'Generator Ide Blog', ja: 'ブログネタ提案', ru: 'Генератор идей для блога',
  },
  'sentence-rewriter': {
    en: 'Sentence Rewriter', hi: 'वाक्य पुनर्लेखक', es: 'Reescritor de Frases', pt: 'Reescritor de Frases', fr: 'Réécrivain de Phrases',
    de: 'Satz-Umschreiber', ar: 'إعادة صياغة الجمل', id: 'Penulis Ulang Kalimat', ja: '文章リライト', ru: 'Перефразировщик фраз',
  },
  'paragraph-rewriter': {
    en: 'Paragraph Rewriter', hi: 'पैराग्राफ पुनर्लेखक', es: 'Reescritor de Párrafos', pt: 'Reescritor de Parágrafos', fr: 'Réécrivain de Paragraphes',
    de: 'Absatz-Umschreiber', ar: 'إعادة صياغة الفقرات', id: 'Penulis Ulang Paragraf', ja: '段落リライト', ru: 'Рерайтер абзацев',
  },
  'readability-checker': {
    en: 'Readability Checker', hi: 'पठनीयता जांचक', es: 'Medidor de Legibilidad', pt: 'Teste de Legibilidade', fr: 'Score de Lisibilité',
    de: 'Lesbarkeitstest', ar: 'فحص سهولة القراءة', id: 'Cek Keterbacaan', ja: '読みやすさ診断', ru: 'Проверка читабельности',
  },
  'tone-checker': {
    en: 'Tone Checker', hi: 'भाषा शैली जांचक', es: 'Detector de Tono', pt: 'Analisador de Tom', fr: 'Analyseur de Ton',
    de: 'Tonfall-Analyse', ar: 'فحص نبرة النص', id: 'Cek Nada Tulisan', ja: 'トーン分析', ru: 'Анализатор тона',
  },
  'keyword-research-tool': {
    en: 'Keyword Research Tool', hi: 'कीवर्ड खोज टूल', es: 'Investigación de Palabras Clave', pt: 'Pesquisa de Palavras-Chave', fr: 'Recherche de Mots-Clés',
    de: 'Keyword-Recherche', ar: 'أداة البحث عن الكلمات المفتاحية', id: 'Riset Kata Kunci', ja: 'キーワード調査', ru: 'Подбор ключевых слов',
  },
  'rank-checker': {
    en: 'Rank Checker', hi: 'रैंक जांचक', es: 'Verificador de Ranking', pt: 'Verificador de Posição SEO', fr: 'Vérificateur de Classement',
    de: 'Ranking-Checker', ar: 'فحص ترتيب الموقع', id: 'Cek Peringkat SEO', ja: '検索順位チェック', ru: 'Проверка позиций',
  },
  'website-speed-checker': {
    en: 'Website Speed Checker', hi: 'वेबसाइट गति जांचक', es: 'Test de Velocidad Web', pt: 'Teste de Velocidade do Site', fr: 'Test de Vitesse Site Web',
    de: 'Website-Speed-Test', ar: 'فحص سرعة الموقع', id: 'Cek Kecepatan Website', ja: 'サイト速度測定', ru: 'Проверка скорости сайта',
  },
  'broken-link-checker': {
    en: 'Broken Link Checker', hi: 'टूटे लिंक जांचक', es: 'Detector de Enlaces Rotos', pt: 'Verificador de Links Quebrados', fr: 'Détecteur de Liens Morts',
    de: 'Broken-Link-Checker', ar: 'فحص الروابط المعطلة', id: 'Cek Link Rusak', ja: 'リンク切れチェック', ru: 'Поиск битых ссылок',
  },
  'xml-sitemap-checker': {
    en: 'XML Sitemap Checker', hi: 'एक्सएमएल साइटमैप जांचक', es: 'Validador de Sitemap XML', pt: 'Validador de Sitemap XML', fr: 'Validateur Sitemap XML',
    de: 'XML-Sitemap-Prüfer', ar: 'فحص خريطة الموقع XML', id: 'Cek Sitemap XML', ja: 'XMLサイトマップ検証', ru: 'Проверка XML Sitemap',
  },
  'google-serp-checker': {
    en: 'Google SERP Checker', hi: 'गूगल खोज झलक जांचक', es: 'Simulador SERP de Google', pt: 'Simulador SERP Google', fr: 'Aperçu SERP Google',
    de: 'Google SERP Vorschau', ar: 'معاينة نتائج جوجل', id: 'Cek Tampilan SERP Google', ja: 'Google検索結果プレビュー', ru: 'Проверка сниппета Google',
  },
  'page-speed-insights': {
    en: 'Page Speed Insights', hi: 'पेज स्पीड विश्लेषण', es: 'Análisis de Rendimiento Web', pt: 'Análise de Desempenho Web', fr: 'Audit Performance Page',
    de: 'PageSpeed-Analyse', ar: 'تحليل سرعة الصفحة', id: 'Analisis Kecepatan Halaman', ja: 'ページ速度分析', ru: 'Анализ скорости страницы',
  },
  'mobile-friendly-test': {
    en: 'Mobile Friendly Test', hi: 'मोबाइल अनुकूलता जांच', es: 'Prueba de Compatibilidad Móvil', pt: 'Teste de Site Responsivo', fr: 'Test d’Ergonomie Mobile',
    de: 'Mobile-Friendly-Test', ar: 'اختبار التوافق مع الجوال', id: 'Uji Ramah Seluler', ja: 'モバイル対応テスト', ru: 'Проверка мобильной версии',
  },
  'schema-generator': {
    en: 'Schema Generator', hi: 'स्कीमा मार्कअप निर्माता', es: 'Generador de Schema JSON-LD', pt: 'Gerador de Schema JSON-LD', fr: 'Générateur Schema JSON-LD',
    de: 'Schema-Markup-Generator', ar: 'منشئ بيانات Schema', id: 'Generator Schema Markup', ja: '構造化データ生成', ru: 'Генератор Schema JSON-LD',
  },
  'open-graph-generator': {
    en: 'Open Graph Generator', hi: 'ओपन ग्राफ टैग निर्माता', es: 'Generador Open Graph', pt: 'Gerador Open Graph', fr: 'Générateur Open Graph',
    de: 'Open-Graph-Generator', ar: 'منشئ وسوم Open Graph', id: 'Generator Open Graph', ja: 'OGPタグ生成', ru: 'Генератор Open Graph',
  },
  'remove-duplicate-lines': {
    en: 'Remove Duplicate Lines', hi: 'दोहरी पंक्तियाँ हटाएँ', es: 'Eliminar Líneas Duplicadas', pt: 'Remover Linhas Duplicadas', fr: 'Supprimer Doublons de Lignes',
    de: 'Doppelte Zeilen Entfernen', ar: 'إزالة الأسطر المكررة', id: 'Hapus Baris Duplikat', ja: '重複行を削除', ru: 'Удалить дубликаты строк',
  },
  'sort-text-lines': {
    en: 'Sort Text Lines', hi: 'टेक्स्ट पंक्तियाँ क्रमबद्ध करें', es: 'Ordenar Líneas de Texto', pt: 'Ordenar Linhas de Texto', fr: 'Trier les Lignes de Texte',
    de: 'Textzeilen Sortieren', ar: 'فرز أسطر النص', id: 'Urutkan Baris Teks', ja: 'テキスト行の並び替え', ru: 'Сортировка строк текста',
  },
  'reverse-text': {
    en: 'Reverse Text', hi: 'टेक्स्ट उल्टा करें', es: 'Invertir Texto', pt: 'Inverter Texto', fr: 'Inverser le Texte',
    de: 'Text Umkehren', ar: 'عكس النص', id: 'Balikkan Teks', ja: 'テキスト反転', ru: 'Перевернуть текст',
  },
  'random-word-generator': {
    en: 'Random Word Generator', hi: 'यादृच्छिक शब्द निर्माता', es: 'Generador de Palabras Aleatorias', pt: 'Gerador de Palavras Aleatórias', fr: 'Générateur de Mots Aléatoires',
    de: 'Zufallswort-Generator', ar: 'مولد كلمات عشوائية', id: 'Generator Kata Acak', ja: 'ランダム単語生成', ru: 'Генератор случайных слов',
  },
  'fake-name-generator': {
    en: 'Fake Name Generator', hi: 'नमूना नाम निर्माता', es: 'Generador de Nombres', pt: 'Gerador de Nomes Fictícios', fr: 'Générateur de Noms Aléatoires',
    de: 'Zufallsnamen-Generator', ar: 'مولد أسماء وهمية للاختبار', id: 'Generator Nama Acak', ja: 'ダミー氏名生成', ru: 'Генератор тестовых имён',
  },
  'fake-address-generator': {
    en: 'Fake Address Generator', hi: 'नमूना पता निर्माता', es: 'Generador de Direcciones', pt: 'Gerador de Endereços', fr: 'Générateur d’Adresses Test',
    de: 'Testadressen-Generator', ar: 'مولد عناوين للاختبار', id: 'Generator Alamat Acak', ja: 'ダミー住所生成', ru: 'Генератор тестовых адресов',
  },
  'text-to-binary': {
    en: 'Text to Binary', hi: 'टेक्स्ट से बाइनरी', es: 'Texto a Binario', pt: 'Texto para Binário', fr: 'Texte en Binaire',
    de: 'Text in Binär', ar: 'تحويل النص إلى ثنائي', id: 'Teks ke Biner', ja: 'テキストを2進数に変換', ru: 'Текст в бинарный код',
  },
  'binary-to-text': {
    en: 'Binary to Text', hi: 'बाइनरी से टेक्स्ट', es: 'Binario a Texto', pt: 'Binário para Texto', fr: 'Binaire en Texte',
    de: 'Binär in Text', ar: 'تحويل الثنائي إلى نص', id: 'Biner ke Teks', ja: '2進数をテキストに変換', ru: 'Бинарный код в текст',
  },
  'url-encoder': {
    en: 'URL Encoder', hi: 'यूआरएल एनकोडर', es: 'Codificador de URL', pt: 'Codificador de URL', fr: 'Encodeur d’URL',
    de: 'URL-Encoder', ar: 'تشفير الروابط URL', id: 'Encoder URL', ja: 'URLエンコード', ru: 'URL кодировщик',
  },
  'url-decoder': {
    en: 'URL Decoder', hi: 'यूआरएल डिकोडर', es: 'Decodificador de URL', pt: 'Decodificador de URL', fr: 'Décodeur d’URL',
    de: 'URL-Decoder', ar: 'فك تشفير الروابط URL', id: 'Decoder URL', ja: 'URLデコード', ru: 'URL декодировщик',
  },
  'youtube-thumbnail-downloader': {
    en: 'YouTube Thumbnail Downloader', hi: 'यूट्यूब थंबनेल डाउनलोडर', es: 'Descargar Miniaturas YouTube', pt: 'Baixar Miniatura YouTube', fr: 'Télécharger Miniature YouTube',
    de: 'YouTube-Thumbnail-Downloader', ar: 'تحميل صور مصغرة يوتيوب', id: 'Download Thumbnail YouTube', ja: 'YouTubeサムネイル保存', ru: 'Скачать обложку YouTube',
  },
  'youtube-description-generator': {
    en: 'YouTube Description Generator', hi: 'यूट्यूब विवरण निर्माता', es: 'Generador Descripción YouTube', pt: 'Gerador Descrição YouTube', fr: 'Générateur Description YouTube',
    de: 'YouTube-Beschreibung-Generator', ar: 'منشئ وصف يوتيوب', id: 'Generator Deskripsi YouTube', ja: 'YouTube概要欄作成', ru: 'Генератор описания YouTube',
  },
  'youtube-tags-generator': {
    en: 'YouTube Tags Generator', hi: 'यूट्यूब टैग निर्माता', es: 'Generador de Etiquetas YouTube', pt: 'Gerador de Tags YouTube', fr: 'Générateur de Tags YouTube',
    de: 'YouTube-Tag-Generator', ar: 'منشئ وسوم يوتيوب', id: 'Generator Tag YouTube', ja: 'YouTubeタグ生成', ru: 'Генератор тегов YouTube',
  },
  'instagram-caption-generator': {
    en: 'Instagram Caption Generator', hi: 'इंस्टाग्राम कैप्शन निर्माता', es: 'Subtítulos para Instagram', pt: 'Legendas para Instagram', fr: 'Légendes pour Instagram',
    de: 'Instagram-Caption-Generator', ar: 'مولد تعليقات إنستغرام', id: 'Generator Caption Instagram', ja: 'Instagramキャプション作成', ru: 'Генератор постов Instagram',
  },
  'tiktok-hashtag-generator': {
    en: 'TikTok Hashtag Generator', hi: 'टिकटॉक हैशटैग निर्माता', es: 'Hashtags para TikTok', pt: 'Hashtags para TikTok', fr: 'Hashtags pour TikTok',
    de: 'TikTok-Hashtag-Generator', ar: 'مولد هاشتاج تيك توك', id: 'Generator Hashtag TikTok', ja: 'TikTokハッシュタグ生成', ru: 'Генератор хэштегов TikTok',
  },
  'twitter-character-counter': {
    en: 'Twitter Character Counter', hi: 'एक्स / ट्विटर अक्षर गिनती', es: 'Contador de Caracteres Twitter', pt: 'Contador de Caracteres X', fr: 'Compteur de Caractères X',
    de: 'Twitter Zeichenzähler', ar: 'عداد أحرف تويتر X', id: 'Penghitung Karakter Twitter', ja: 'X文字数カウンター', ru: 'Счётчик символов Twitter',
  },
  'facebook-post-generator': {
    en: 'Facebook Post Generator', hi: 'फेसबुक पोस्ट निर्माता', es: 'Generador de Posts Facebook', pt: 'Gerador de Posts Facebook', fr: 'Générateur de Posts Facebook',
    de: 'Facebook-Post-Generator', ar: 'منشئ منشورات فيسبوك', id: 'Generator Postingan Facebook', ja: 'Facebook投稿作成', ru: 'Генератор постов Facebook',
  },
  'linkedin-post-generator': {
    en: 'LinkedIn Post Generator', hi: 'लिंक्डइन पोस्ट निर्माता', es: 'Generador de Posts LinkedIn', pt: 'Gerador de Posts LinkedIn', fr: 'Générateur de Posts LinkedIn',
    de: 'LinkedIn-Post-Generator', ar: 'منشئ منشورات لينكدإن', id: 'Generator Postingan LinkedIn', ja: 'LinkedIn投稿作成', ru: 'Генератор постов LinkedIn',
  },
  'bio-generator': {
    en: 'Bio Generator', hi: 'बायो निर्माता', es: 'Generador de Biografías', pt: 'Gerador de Bio Social', fr: 'Générateur de Bio Social',
    de: 'Bio-Generator', ar: 'مولد السيرة الذاتية المختصرة', id: 'Generator Bio Profil', ja: 'プロフィール文作成', ru: 'Генератор био профиля',
  },
  'qr-code-generator': {
    en: 'QR Code Generator', hi: 'क्यूआर कोड निर्माता', es: 'Generador de Códigos QR', pt: 'Gerador de Código QR', fr: 'Générateur de Code QR',
    de: 'QR-Code-Generator', ar: 'منشئ رمز QR', id: 'Generator Kode QR', ja: 'QRコード生成', ru: 'Генератор QR-кодов',
  },

  // GIF & Video Studio (20)
  'video-to-gif': {
    en: 'Video to GIF', hi: 'वीडियो से जीआईएफ', es: 'Video a GIF', pt: 'Vídeo para GIF', fr: 'Vidéo en GIF',
    de: 'Video in GIF', ar: 'تحويل الفيديو إلى GIF', id: 'Video ke GIF', ja: '動画をGIFに変換', ru: 'Видео в GIF',
  },
  'gif-maker': {
    en: 'GIF Maker', hi: 'जीआईएफ निर्माता', es: 'Creador de GIF', pt: 'Criador de GIF', fr: 'Créateur de GIF',
    de: 'GIF-Ersteller', ar: 'صانع GIF', id: 'Pembuat GIF', ja: 'GIF作成', ru: 'Создать GIF',
  },
  'gif-editor': {
    en: 'GIF Editor', hi: 'जीआईएफ संपादक', es: 'Editor de GIF', pt: 'Editor de GIF', fr: 'Éditeur de GIF',
    de: 'GIF-Editor', ar: 'محرر GIF', id: 'Editor GIF', ja: 'GIF編集', ru: 'Редактор GIF',
  },
  'gif-crop': {
    en: 'GIF Crop', hi: 'जीआईएफ क्रॉप करें', es: 'Recortar GIF', pt: 'Cortar GIF', fr: 'Recadrer GIF',
    de: 'GIF zuschneiden', ar: 'قص GIF', id: 'Potong GIF', ja: 'GIF切り抜き', ru: 'Обрезать GIF',
  },
  'gif-resize': {
    en: 'GIF Resize', hi: 'जीआईएफ आकार बदलें', es: 'Redimensionar GIF', pt: 'Redimensionar GIF', fr: 'Redimensionner GIF',
    de: 'GIF-Größe ändern', ar: 'تغيير حجم GIF', id: 'Ubah Ukuran GIF', ja: 'GIFリサイズ', ru: 'Изменить размер GIF',
  },
  'gif-compress': {
    en: 'GIF Compress', hi: 'जीआईएफ छोटा करें', es: 'Comprimir GIF', pt: 'Comprimir GIF', fr: 'Compresser GIF',
    de: 'GIF komprimieren', ar: 'ضغط GIF', id: 'Kompres GIF', ja: 'GIF圧縮', ru: 'Сжать GIF',
  },
  'gif-to-mp4': {
    en: 'GIF to MP4', hi: 'जीआईएफ से वीडियो', es: 'GIF a MP4', pt: 'GIF para MP4', fr: 'GIF en MP4',
    de: 'GIF in MP4', ar: 'تحويل GIF إلى MP4', id: 'GIF ke MP4', ja: 'GIFをMP4に変換', ru: 'GIF в MP4',
  },
  'mp4-to-gif': {
    en: 'MP4 to GIF', hi: 'एमपी4 से जीआईएफ', es: 'MP4 a GIF', pt: 'MP4 para GIF', fr: 'MP4 en GIF',
    de: 'MP4 in GIF', ar: 'تحويل MP4 إلى GIF', id: 'MP4 ke GIF', ja: 'MP4をGIFに変換', ru: 'MP4 в GIF',
  },
  'video-trimmer': {
    en: 'Video Trimmer', hi: 'वीडियो काटें', es: 'Recortador de Video', pt: 'Cortador de Vídeo', fr: 'Découpeur Vidéo',
    de: 'Video-Trimmer', ar: 'قص الفيديو', id: 'Pemotong Video', ja: '動画トリミング', ru: 'Обрезка видео',
  },
  'video-compressor': {
    en: 'Video Compressor', hi: 'वीडियो छोटा करें', es: 'Compresor de Video', pt: 'Compressor de Vídeo', fr: 'Compresseur Vidéo',
    de: 'Video-Kompressor', ar: 'ضغط الفيديو', id: 'Kompresor Video', ja: '動画圧縮', ru: 'Сжатие видео',
  },
  'video-to-mp3': {
    en: 'Video to MP3', hi: 'वीडियो से ऑडियो', es: 'Video a MP3', pt: 'Vídeo para MP3', fr: 'Vidéo en MP3',
    de: 'Video in MP3', ar: 'تحويل الفيديو إلى MP3', id: 'Video ke MP3', ja: '動画から音声抽出', ru: 'Видео в MP3',
  },
  'meme-generator': {
    en: 'Meme Generator', hi: 'मीम निर्माता', es: 'Generador de Memes', pt: 'Gerador de Memes', fr: 'Générateur de Mèmes',
    de: 'Meme-Generator', ar: 'صانع الميمز', id: 'Pembuat Meme', ja: 'ミーム作成', ru: 'Генератор мемов',
  },
  'add-text-to-gif': {
    en: 'Add Text to GIF', hi: 'जीआईएफ पर टेक्स्ट जोड़ें', es: 'Añadir Texto a GIF', pt: 'Adicionar Texto ao GIF', fr: 'Ajouter Texte au GIF',
    de: 'Text zu GIF hinzufügen', ar: 'إضافة نص إلى GIF', id: 'Tambah Teks ke GIF', ja: 'GIFに文字入れ', ru: 'Добавить текст на GIF',
  },
  'gif-reverser': {
    en: 'GIF Reverser', hi: 'जीआईएफ उल्टा चलाएँ', es: 'Invertir GIF', pt: 'Reverter GIF', fr: 'Inverser GIF',
    de: 'GIF umkehren', ar: 'عكس GIF', id: 'Balikkan GIF', ja: 'GIF逆再生', ru: 'Реверс GIF',
  },
  'gif-speed-changer': {
    en: 'GIF Speed Changer', hi: 'जीआईएफ गति बदलें', es: 'Velocidad de GIF', pt: 'Velocidade do GIF', fr: 'Vitesse du GIF',
    de: 'GIF-Geschwindigkeit', ar: 'تغيير سرعة GIF', id: 'Ubah Kecepatan GIF', ja: 'GIF再生速度変更', ru: 'Скорость GIF',
  },
  'video-rotator': {
    en: 'Video Rotator', hi: 'वीडियो घुमाएँ', es: 'Rotar Video', pt: 'Girar Vídeo', fr: 'Pivoter Vidéo',
    de: 'Video drehen', ar: 'تدوير الفيديو', id: 'Putar Video', ja: '動画回転', ru: 'Повернуть видео',
  },
  'video-merger': {
    en: 'Video Merger', hi: 'वीडियो जोड़ें', es: 'Unir Videos', pt: 'Juntar Vídeos', fr: 'Fusionner Vidéos',
    de: 'Videos zusammenfügen', ar: 'دمج الفيديو', id: 'Gabung Video', ja: '動画結合', ru: 'Объединить видео',
  },
  'video-to-webp': {
    en: 'Video to WebP', hi: 'वीडियो से वेबपी', es: 'Video a WebP', pt: 'Vídeo para WebP', fr: 'Vidéo en WebP',
    de: 'Video in WebP', ar: 'تحويل الفيديو إلى WebP', id: 'Video ke WebP', ja: '動画をWebPに変換', ru: 'Видео в WebP',
  },
  'webp-to-gif': {
    en: 'WebP to GIF', hi: 'वेबपी से जीआईएफ', es: 'WebP a GIF', pt: 'WebP para GIF', fr: 'WebP en GIF',
    de: 'WebP in GIF', ar: 'تحويل WebP إلى GIF', id: 'WebP ke GIF', ja: 'WebPをGIFに変換', ru: 'WebP в GIF',
  },
  'screen-recorder': {
    en: 'Screen Recorder', hi: 'स्क्रीन रिकॉर्डर', es: 'Grabador de Pantalla', pt: 'Gravador de Tela', fr: 'Enregistreur d’Écran',
    de: 'Bildschirmrekorder', ar: 'مسجل الشاشة', id: 'Perekam Layar', ja: '画面録画', ru: 'Запись экрана',
  },

  // Notion Studio (10)
  'notion-template-generator': {
    en: 'Notion Template Generator', hi: 'नोशन टेम्पलेट निर्माता', es: 'Generador de Plantillas Notion', pt: 'Gerador de Templates Notion', fr: 'Générateur de Modèles Notion',
    de: 'Notion-Vorlagen-Generator', ar: 'منشئ قوالب Notion', id: 'Generator Template Notion', ja: 'Notionテンプレート生成', ru: 'Генератор шаблонов Notion',
  },
  'notion-page-maker': {
    en: 'Notion Page Maker', hi: 'नोशन पेज मेकर', es: 'Creador de Páginas Notion', pt: 'Criador de Páginas Notion', fr: 'Créateur de Pages Notion',
    de: 'Notion-Seiten-Ersteller', ar: 'صانع صفحات Notion', id: 'Pembuat Halaman Notion', ja: 'Notionページ作成', ru: 'Создатель страниц Notion',
  },
  'notion-cover-maker': {
    en: 'Notion Cover Maker', hi: 'नोशन कवर मेकर', es: 'Creador de Portadas Notion', pt: 'Criador de Capas Notion', fr: 'Créateur de Bannières Notion',
    de: 'Notion-Cover-Ersteller', ar: 'مصمم أغلفة Notion', id: 'Pembuat Sampul Notion', ja: 'Notionカバー作成', ru: 'Создатель обложек Notion',
  },
  'todo-list-maker': {
    en: 'To-Do List Maker', hi: 'टू-डू लिस्ट मेकर', es: 'Creador de Lista de Tareas', pt: 'Criador de Lista de Tarefas', fr: 'Créateur de Liste de Tâches',
    de: 'To-Do-Listen-Ersteller', ar: 'صانع قائمة المهام', id: 'Pembuat Daftar Tugas', ja: 'ToDoリスト作成', ru: 'Список дел и задач',
  },
  'habit-tracker-maker': {
    en: 'Habit Tracker Maker', hi: 'हैबिट ट्रैकर मेकर', es: 'Rastreador de Hábitos', pt: 'Rastreador de Hábitos', fr: 'Suivi des Habitudes',
    de: 'Gewohnheits-Tracker', ar: 'متتبع العادات اليومية', id: 'Pembuat Pelacak Kebiasaan', ja: '習慣トラッカー作成', ru: 'Трекер привычек 30 дней',
  },
  'daily-planner-maker': {
    en: 'Daily Planner Maker', hi: 'दैनिक प्लानर मेकर', es: 'Planificador Diario', pt: 'Planejador Diário', fr: 'Planificateur Quotidien',
    de: 'Tagesplaner-Ersteller', ar: 'مخطط اليومي الذكي', id: 'Pembuat Perencana Harian', ja: 'デイリープランナー作成', ru: 'Ежедневник и план дня',
  },
  'content-calendar-maker': {
    en: 'Content Calendar Maker', hi: 'कंटेंट कैलेंडर मेकर', es: 'Calendario de Contenido', pt: 'Calendário de Conteúdo', fr: 'Calendrier Éditorial',
    de: 'Content-Kalender-Ersteller', ar: 'صانع جدول المحتوى', id: 'Pembuat Kalender Konten', ja: 'コンテンツカレンダー作成', ru: 'Контент-календарь 30 дней',
  },
  'resume-template-maker': {
    en: 'Resume Template Maker', hi: 'रिज़्यूमे टेम्पलेट मेकर', es: 'Creador de Currículum', pt: 'Criador de Currículo', fr: 'Créateur de CV',
    de: 'Lebenslauf-Vorlagen', ar: 'مصمم السيرة الذاتية', id: 'Pembuat Template CV', ja: '履歴書テンプレート作成', ru: 'Шаблон резюме',
  },
  'study-planner-maker': {
    en: 'Study Planner Maker', hi: 'स्टडी प्लानर मेकर', es: 'Planificador de Estudio', pt: 'Plano de Estudos', fr: 'Planificateur d’Études',
    de: 'Lernplan-Ersteller', ar: 'منشئ جدول المذاكرة', id: 'Pembuat Jadwal Belajar', ja: '学習スケジュール作成', ru: 'План подготовки к экзамену',
  },
  'budget-planner-maker': {
    en: 'Budget Planner Maker', hi: 'बजट प्लानर मेकर', es: 'Planificador de Presupuesto', pt: 'Planilha de Orçamento', fr: 'Planificateur de Budget',
    de: 'Budgetplaner-Ersteller', ar: 'مخطط الميزانية الشهرية', id: 'Pembuat Anggaran Bulanan', ja: '家計簿・予算表作成', ru: 'Планировщик бюджета',
  },
  // 5 New Browser AI Tools
  'background-remover': {
    en: 'Background Remover', hi: 'बैकग्राउंड रिमूवर', es: 'Quitar Fondo de Imagen', pt: 'Remover Fundo de Imagem', fr: 'Supprimer Arrière-Plan',
    de: 'Hintergrund Entfernen', ar: 'إزالة خلفية الصورة', id: 'Hapus Latar Belakang', ja: '背景切り抜き・透過', ru: 'Удалить фон фото',
  },
  'image-upscaler': {
    en: 'Image Upscaler', hi: 'इमेज अपस्केलर 2x', es: 'Mejorar y Ampliar Imagen 2x', pt: 'Ampliar Imagem 2x', fr: 'Agrandir Image 2x',
    de: 'Bild Hochskalieren 2x', ar: 'تكبير وتحسين الصورة 2x', id: 'Perbesar Gambar 2x', ja: '画像高画質2倍拡大', ru: 'Увеличить фото 2x',
  },
  'image-to-prompts': {
    en: 'Image to Prompts', hi: 'इमेज से प्रॉम्प्ट', es: 'Imagen a Prompts IA', pt: 'Imagem para Prompts', fr: 'Image vers Prompts',
    de: 'Bild zu KI-Prompts', ar: 'تحويل الصورة إلى أوامر', id: 'Gambar ke Prompt AI', ja: '画像からプロンプト生成', ru: 'Промпт по картинке',
  },
  'passport-photo-maker': {
    en: 'Passport Photo Maker', hi: 'पासपोर्ट फोटो मेकर', es: 'Creador de Foto Carnet', pt: 'Foto 3x4 e Passaporte', fr: 'Photo d’Identité Passeport',
    de: 'Passbild Generator', ar: 'صانع صور جواز السفر', id: 'Pembuat Foto Paspor', ja: '証明写真・パスポート作成', ru: 'Фото на паспорт 4x',
  },
  'ai-profile-picture-maker': {
    en: 'AI Profile Picture Maker', hi: 'प्रोफाइल पिक्चर मेकर', es: 'Creador Foto de Perfil IA', pt: 'Criador Foto de Perfil', fr: 'Photo de Profil Artistique',
    de: 'Profilbild-Generator', ar: 'صانع صور البروفايل', id: 'Pembuat Foto Profil', ja: 'プロフィール画像加工', ru: 'Аватарка и стили фото',
  },
};

export function getTranslatedToolName(tool: StudioTool, lang: LangCode): string {
  return TOOL_NAMES_MAP[tool.slug]?.[lang] || tool.name;
}

export function getToolSeoMeta(
  tool: StudioTool,
  lang: LangCode,
): { title: string; description: string } {
  const localName = getTranslatedToolName(tool, lang);

  // Explicit high-intent overrides aligned with Phase 4 examples & all 10 languages
  if (tool.slug === 'compress-pdf') {
    const compressOverrides: Record<LangCode, { title: string; description: string }> = {
      en: {
        title: 'Compress PDF Online Free - Reduce PDF Size Without Signup',
        description: 'Compress PDF online free without signup. Reduce PDF file size in seconds directly in your browser. Files are deleted after processing.',
      },
      hi: {
        title: 'PDF Compress Karo Online Free - Bina Signup Ke | पीडीएफ छोटा करें',
        description: 'ब्राउज़र में बिना साइनअप के मुफ़्त में पीडीएफ फ़ाइल का आकार छोटा करें। काम पूरा होने के बाद आपकी फ़ाइलें हटा दी जाती हैं।',
      },
      es: {
        title: 'Comprimir PDF Online Gratis - Sin Registro | freetoolsnosignup.com',
        description: 'Comprime archivos PDF online gratis sin registro directamente en tu navegador. Tus archivos se eliminan después del procesamiento.',
      },
      pt: {
        title: 'Comprimir PDF Online Grátis - Sem Cadastro | freetoolsnosignup.com',
        description: 'Reduza o tamanho de arquivos PDF online grátis no seu navegador sem cadastro. Seus arquivos são excluídos após o processamento.',
      },
      fr: {
        title: 'Compresser PDF en Ligne Gratuit - Sans Inscription | freetoolsnosignup.com',
        description: 'Réduisez la taille de vos fichiers PDF gratuitement sans inscription dans votre navigateur. Vos fichiers sont supprimés après traitement.',
      },
      de: {
        title: 'PDF Online Kostenlos Komprimieren - Ohne Anmeldung',
        description: 'PDF-Dateigröße kostenlos und ohne Anmeldung direkt im Browser verkleinern. Dateien werden nach der Verarbeitung gelöscht.',
      },
      ar: {
        title: 'ضغط ملفات PDF مجاناً عبر الإنترنت - بدون تسجيل',
        description: 'قلل حجم ملف PDF مجاناً وبسرعة في متصفحك بدون تسجيل. يتم حذف ملفاتك فور الانتهاء من المعالجة.',
      },
      id: {
        title: 'Kompres PDF Online Gratis - Tanpa Daftar | freetoolsnosignup.com',
        description: 'Perkecil ukuran file PDF secara online gratis tanpa daftar di browser Anda. File dihapus setelah diproses.',
      },
      ja: {
        title: 'PDF圧縮 オンライン無料 - 登録不要 | freetoolsnosignup.com',
        description: '登録不要・無料でPDFファイルサイズをブラウザ上で軽量化。処理後、ファイルはすぐに削除されます。',
      },
      ru: {
        title: 'Сжать PDF Онлайн Бесплатно - Без Регистрации | freetoolsnosignup.com',
        description: 'Уменьшите размер PDF файла бесплатно без регистрации прямо в браузере. Ваши файлы удаляются после обработки.',
      },
    };
    return compressOverrides[lang];
  }

  const titlePatterns: Record<LangCode, string> = {
    en: `${localName} Online Free - Without Signup | freetoolsnosignup.com`,
    hi: `${localName} - मुफ़्त ऑनलाइन टूल बिना साइनअप | freetoolsnosignup.com`,
    es: `${localName} Online Gratis - Sin Registro | freetoolsnosignup.com`,
    pt: `${localName} Online Grátis - Sem Cadastro | freetoolsnosignup.com`,
    fr: `${localName} en Ligne Gratuit - Sans Inscription | freetoolsnosignup.com`,
    de: `${localName} Online Kostenlos - Ohne Anmeldung | freetoolsnosignup.com`,
    ar: `${localName} مجاناً عبر الإنترنت - بدون تسجيل | freetoolsnosignup.com`,
    id: `${localName} Online Gratis - Tanpa Daftar | freetoolsnosignup.com`,
    ja: `${localName} オンライン無料 - 登録不要 | freetoolsnosignup.com`,
    ru: `${localName} Онлайн Бесплатно - Без Регистрации | freetoolsnosignup.com`,
  };

  const descPatterns: Record<LangCode, string> = {
    en: `Use ${localName} online 100% free with no signup needed. ${tool.shortDesc} Your files are deleted after processing.`,
    hi: `बिना साइनअप के मुफ़्त ${localName} टूल का उपयोग करें। ${tool.hiShortDesc} काम पूरा होने के बाद आपकी फ़ाइलें हटा दी जाती हैं।`,
    es: `Usa ${localName} online 100% gratis y sin registro directamente en tu navegador. Tus archivos se eliminan después del procesamiento.`,
    pt: `Use ${localName} online 100% grátis sem cadastro diretamente no seu navegador. Seus arquivos são excluídos após o processamento.`,
    fr: `Utilisez ${localName} en ligne 100% gratuit sans inscription dans votre navigateur. Vos fichiers sont supprimés après traitement.`,
    de: `Nutzen Sie ${localName} online 100% kostenlos ohne Anmeldung direkt im Browser. Ihre Dateien werden nach der Verarbeitung gelöscht.`,
    ar: `استخدم أداة ${localName} مجاناً 100% بدون تسجيل مباشرة في متصفحك. يتم حذف ملفاتك فور الانتهاء من المعالجة.`,
    id: `Gunakan ${localName} online 100% gratis tanpa daftar di browser Anda. File Anda dihapus setelah diproses.`,
    ja: `${localName}を登録不要・100%無料でブラウザ上で利用できます。処理後、ファイルはすぐに削除されます。`,
    ru: `Используйте ${localName} онлайн 100% бесплатно и без регистрации прямо в браузере. Ваши файлы удаляются после обработки.`,
  };

  return {
    title: titlePatterns[lang],
    description: descPatterns[lang],
  };
}
