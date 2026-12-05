import type { LangCode } from './i18n';
import type { StudioTool } from './toolsCatalog';

type LangNameMap = Partial<Record<LangCode, string>>;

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
  'gif-splitter': {
    en: 'GIF Frame Splitter', hi: 'जीआईएफ फ्रेम अलग करें', es: 'Dividir GIF en Cuadros', pt: 'Dividir GIF em Quadros', fr: 'Extraire Images d’un GIF',
    de: 'GIF in Einzelbilder Teilen', ar: 'تقسيم إطارات GIF', id: 'Pemisah Frame GIF', ja: 'GIFフレーム分解', ru: 'Разделить GIF на кадры',
  },
  'gif-loop-counter': {
    en: 'GIF Loop Counter', hi: 'जीआईएफ लूप सेट करें', es: 'Controlar Bucles GIF', pt: 'Contador de Loops GIF', fr: 'Compteur de Boucles GIF',
    de: 'GIF-Schleifen Festlegen', ar: 'تحديد تكرار GIF', id: 'Pengatur Loop GIF', ja: 'GIFループ回数変更', ru: 'Настроить повторы GIF',
  },
  'gif-rotate': {
    en: 'GIF Rotate', hi: 'जीआईएफ घुमाएँ', es: 'Rotar GIF Animado', pt: 'Girar GIF Animado', fr: 'Pivoter un GIF',
    de: 'GIF Drehen', ar: 'تدوير صورة GIF', id: 'Putar GIF', ja: 'GIF回転', ru: 'Повернуть GIF',
  },
  'gif-flip': {
    en: 'GIF Flip & Mirror', hi: 'जीआईएफ पलटें', es: 'Voltear y Reflejar GIF', pt: 'Espelhar e Inverter GIF', fr: 'Retourner un GIF',
    de: 'GIF Spiegeln', ar: 'قلب وعكس GIF', id: 'Balik & Cermin GIF', ja: 'GIF反転・ミラー', ru: 'Отразить GIF',
  },
  'gif-to-png': {
    en: 'GIF to PNG', hi: 'जीआईएफ से पीएनजी', es: 'GIF a PNG', pt: 'GIF para PNG', fr: 'GIF en PNG',
    de: 'GIF in PNG', ar: 'تحويل GIF إلى PNG', id: 'GIF ke PNG', ja: 'GIFをPNGに変換', ru: 'GIF в PNG',
  },
  'gif-to-jpg': {
    en: 'GIF to JPG', hi: 'जीआईएफ से जेपीजी', es: 'GIF a JPG', pt: 'GIF para JPG', fr: 'GIF en JPG',
    de: 'GIF in JPG', ar: 'تحويل GIF إلى JPG', id: 'GIF ke JPG', ja: 'GIFをJPGに変換', ru: 'GIF в JPG',
  },
  'gif-boomerang': {
    en: 'GIF Boomerang Maker', hi: 'जीआईएफ बूमरैंग मेकर', es: 'Creador Boomerang GIF', pt: 'Criador Boomerang GIF', fr: 'Créateur Boomerang GIF',
    de: 'GIF-Boomerang-Ersteller', ar: 'صانع بوميرانج GIF', id: 'Pembuat Boomerang GIF', ja: 'GIFブーメラン作成', ru: 'Создатель бумеранга GIF',
  },
  'video-speed-changer': {
    en: 'Video Speed Changer', hi: 'वीडियो गति बदलें', es: 'Cambiar Velocidad Video', pt: 'Alterar Velocidade Vídeo', fr: 'Vitesse de Vidéo',
    de: 'Videogeschwindigkeit Ändern', ar: 'تغيير سرعة الفيديو', id: 'Pengubah Kecepatan Video', ja: '動画再生速度変更', ru: 'Скорость видео',
  },
  'video-to-jpg': {
    en: 'Video to JPG', hi: 'वीडियो से जेपीजी', es: 'Video a JPG', pt: 'Vídeo para JPG', fr: 'Vidéo en JPG',
    de: 'Video in JPG', ar: 'تحويل الفيديو إلى JPG', id: 'Video ke JPG', ja: '動画をJPGに変換', ru: 'Видео в JPG',
  },
  'video-mute': {
    en: 'Mute Video', hi: 'वीडियो आवाज़ हटाएँ', es: 'Silenciar Video', pt: 'Silenciar Vídeo', fr: 'Couper le Son Vidéo',
    de: 'Video Stummschalten', ar: 'كتم صوت الفيديو', id: 'Bisukan Audio Video', ja: '動画の音声削除', ru: 'Удалить звук из видео',
  },
  'video-cropper': {
    en: 'Video Cropper', hi: 'वीडियो क्रॉप करें', es: 'Recortar Video', pt: 'Cortar Quadro do Vídeo', fr: 'Recadrer Vidéo',
    de: 'Video Zuschneiden', ar: 'قص أبعاد الفيديو', id: 'Pemotong Rasio Video', ja: '動画トリミング・切り抜き', ru: 'Обрезать кадр видео',
  },
  'audio-cutter': {
    en: 'Audio Cutter', hi: 'ऑडियो कटर', es: 'Cortador de Audio', pt: 'Cortador de Áudio', fr: 'Découpeur Audio',
    de: 'Audio-Schneider', ar: 'قص الملفات الصوتية', id: 'Pemotong Audio', ja: '音声カット・トリミング', ru: 'Обрезка аудио',
  },
};

// Extra localized tool titles across the 30 additional languages for top traffic magnets
const EXTRA_LOCALE_TOOL_NAMES: Record<string, Partial<Record<LangCode, string>>> = {
  'compress-pdf': {
    bn: 'PDF কম্প্রেস করুন', ta: 'PDF சுருக்கவும்', te: 'PDF కుదించండి', mr: 'PDF लहान करा', ur: 'PDF کمپریس کریں',
    pa: 'PDF ਛੋਟਾ ਕਰੋ', vi: 'Nén PDF', th: 'บีบอัด PDF', ko: 'PDF 압축', tr: 'PDF Sıkıştır',
    it: 'Comprimi PDF', nl: 'PDF Comprimeren', pl: 'Kompresuj PDF', uk: 'Стиснути PDF', ro: 'Comprimare PDF',
    cs: 'Komprimovat PDF', hu: 'PDF Tömörítés', el: 'Συμπίεση PDF', he: 'דחיסת PDF', fa: 'فشرده‌سازی PDF',
    sw: 'Punguza Ukubwa wa PDF', ha: 'Rage Girman PDF', am: 'PDF መጭመቂያ', ne: 'PDF सानो बनाउनुहोस्', si: 'PDF සම්පීඩනය',
    km: 'បង្រួម PDF', lo: 'ບີບອັດ PDF', my: 'PDF ချုံ့ရန်', ms: 'Mampatkan PDF', tl: 'I-compress ang PDF',
  },
  'merge-pdf': {
    bn: 'PDF একত্রিত করুন', ta: 'PDF இணைக்கவும்', te: 'PDF కలపండి', mr: 'PDF एकत्र करा', ur: 'PDF ضم کریں',
    pa: 'PDF ਜੋੜੋ', vi: 'Ghép PDF', th: 'รวม PDF', ko: 'PDF 병합', tr: 'PDF Birleştir',
    it: 'Unisci PDF', nl: 'PDF Samenvoegen', pl: 'Połącz PDF', uk: 'Об’єднати PDF', ro: 'Îmbinare PDF',
    cs: 'Sloučit PDF', hu: 'PDF Összevonás', el: 'Συγχώνευση PDF', he: 'מיזוג PDF', fa: 'ادغام PDF',
    sw: 'Unganisha PDF', ha: 'Haɗa PDF', am: 'PDF አዋህድ', ne: 'PDF जोड्नुहोस्', si: 'PDF ඒකාබද්ධ කරන්න',
    km: 'បញ្ចូល PDF', lo: 'ລວມ PDF', my: 'PDF ပေါင်းစည်းရန်', ms: 'Gabung PDF', tl: 'Pagsamahin ang PDF',
  },
  'pdf-to-word': {
    bn: 'PDF থেকে Word', ta: 'PDF முதல் Word', te: 'PDF నుండి Word', mr: 'PDF ते Word', ur: 'PDF سے Word',
    pa: 'PDF ਤੋਂ Word', vi: 'PDF sang Word', th: 'PDF เป็น Word', ko: 'PDF Word 변환', tr: 'PDF Word Çevir',
    it: 'PDF in Word', nl: 'PDF naar Word', pl: 'PDF na Word', uk: 'PDF у Word', ro: 'PDF în Word',
    cs: 'PDF do Word', hu: 'PDF Word-be', el: 'PDF σε Word', he: 'PDF ל-Word', fa: 'تبدیل PDF به Word',
    sw: 'PDF kwenda Word', ha: 'PDF zuwa Word', am: 'PDF ወደ Word', ne: 'PDF बाट Word', si: 'PDF සිට Word',
    km: 'PDF ទៅ Word', lo: 'PDF ເປັນ Word', my: 'PDF မှ Word', ms: 'PDF ke Word', tl: 'PDF sa Word',
  },
  'plagiarism-checker': {
    bn: 'প্লেজারিজম চেকার', ta: 'நகல் சரிபார்ப்பு', te: 'ప్లాజియరిజం చెకర్', mr: 'कॉपी तपासणी', ur: 'سرقہ چیکر',
    vi: 'Kiểm Tra Đạo Văn', th: 'ตรวจจับการคัดลอก', ko: '표절 검사기', tr: 'İntihal Kontrolü', it: 'Controllo Plagio',
    nl: 'Plagiaatcontrole', pl: 'Antyplagiat', uk: 'Перевірка плагіату', ro: 'Verificator Plagiat', cs: 'Kontrola plagiátorství',
    hu: 'Plágiumellenőrző', el: 'Έλεγχος Λογοκλοπής', he: 'בדיקת פלגיאט', fa: 'تشخیص سرقت ادبی', sw: 'Kikagua Wizi wa Maandishi',
    ms: 'Pemeriksa Plagiarisme', tl: 'Tagasuri ng Plagiarism',
  },
  'paraphrase-tool': {
    bn: 'প্যারাফ্রেজ টুল', ta: 'வாக்கிய மாற்றி', te: 'పారాఫ్రేజ్ టూల్', ur: 'عبارت تبدیلی ٹول',
    vi: 'Công Cụ Diễn Giải', th: 'เครื่องมือเขียนใหม่', ko: '패러프레이즈 툴', tr: 'Cümle Yeniden Yazma', it: 'Parafrasi Online',
    nl: 'Parafraseren', pl: 'Parafraza Tekstu', uk: 'Перефразувати текст', ro: 'Parafrazare Text', cs: 'Parafrázovač',
    hu: 'Átfogalmazó', el: 'Παράφραση Κειμένου', he: 'פרפרזה לטקסט', fa: 'بازنویسی متن', sw: 'Kibadilisha Maneno',
    ms: 'Alat Parafrasa', tl: 'Tool sa Pag-paraphrase',
  },
  'video-to-gif': {
    bn: 'ভিডিও থেকে GIF', ta: 'வீடியோ முதல் GIF', te: 'వీడియో నుండి GIF', ur: 'ویڈیو سے GIF',
    vi: 'Video sang GIF', th: 'วิดีโอเป็น GIF', ko: '동영상 GIF 변환', tr: 'Videodan GIF Yap', it: 'Video in GIF',
    nl: 'Video naar GIF', pl: 'Wideo na GIF', uk: 'Відео у GIF', ro: 'Video în GIF', cs: 'Video do GIF',
    hu: 'Videóból GIF', el: 'Βίντεο σε GIF', he: 'וידאו ל-GIF', fa: 'تبدیل ویدیو به GIF', sw: 'Video kwenda GIF',
    ms: 'Video ke GIF', tl: 'Video sa GIF',
  },
  'background-remover': {
    bn: 'ব্যাকগ্রাউন্ড রিমুভার', ta: 'பின்னணி நீக்கி', te: 'బ్యాక్‌గ్రౌండ్ రిమూవర్', ur: 'پس منظر ہٹائیں',
    vi: 'Xóa Nền Ảnh', th: 'ลบพื้นหลังรูป', ko: '배경 제거', tr: 'Arka Plan Silici', it: 'Rimuovi Sfondo',
    nl: 'Achtergrond Verwijderen', pl: 'Usuwanie Tła', uk: 'Видалити фон', ro: 'Eliminare Fundal', cs: 'Odstranit pozadí',
    hu: 'Háttér eltávolító', el: 'Αφαίρεση Φόντου', he: 'הסרת רקע', fa: 'حذف پس‌زمینه تصویر', sw: 'Kiondoa Mandhari',
    ms: 'Buang Latar Belakang', tl: 'Pantanggal ng Background',
  },
};

export function getTranslatedToolName(tool: StudioTool, lang: LangCode): string {
  return TOOL_NAMES_MAP[tool.slug]?.[lang] || EXTRA_LOCALE_TOOL_NAMES[tool.slug]?.[lang] || tool.name;
}

/**
 * Curated 5 high-value SEO keywords per tool for top traffic slugs + clean 5-keyword generator for all 142 tools.
 */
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

  // High-intent examples explicitly requested for Compress PDF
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

export interface HowToStepItem {
  stepNumber: number;
  title: string;
  description: string;
  kind: 'upload' | 'configure' | 'process' | 'download';
}

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoContentBundle {
  introParagraph: string;
  features: string[];
  whyUseReasons: string[];
  howToSteps: HowToStepItem[];
  faqs: ToolFaqItem[];
}

export function getToolSeoContent(tool: StudioTool, lang: LangCode): ToolSeoContentBundle {
  const name = getTranslatedToolName(tool, lang);
  const tokens = LOCALE_FREE_WORDS[lang] || LOCALE_FREE_WORDS.en;
  const [kw1, kw2, kw3, kw4, kw5] = getToolKeywords(tool, lang);

  // Natural ~95-word first paragraph embedding all 5 target keywords naturally
  const introParagraph =
    lang === 'hi'
      ? `${name} (${kw1}) एक तेज़ और सुरक्षित ऑनलाइन टूल है जो सीधे आपके ब्राउज़र में काम करता है। अगर आप ${kw2} या ${kw3} बिना किसी सॉफ्टवेयर इंस्टॉल किए करना चाहते हैं, तो यह टूल आपकी फ़ाइलों को सेकंडों में प्रोसेस करता है। यहाँ ${kw4} और ${kw5} की पूरी सुविधा मिलती है—न कोई ईमेल लॉगिन, न ही कोई वॉटरमार्क। चाहे आप मोबाइल पर काम कर रहे हों या डेस्कटॉप पर, आपका डेटा हमेशा आपके डिवाइस पर ही सुरक्षित रहता है।`
      : `Need a fast, dependable ${kw1} experience right in your browser? Our ${name} utility makes it effortless to ${kw2} without downloading heavy desktop software or creating an account. Designed for speed, clarity, and privacy, this ${kw3} processes everything locally on your device so confidential files never leave your screen. Whether you want to ${kw4} on desktop or mobile, you get instant, accurate results with ${kw5}—clean output, zero daily quotas, and zero watermarks.`;

  const isTextOrForm = tool.inputMode === 'text' || tool.inputMode === 'form';

  const howToSteps: HowToStepItem[] = [
    {
      stepNumber: 1,
      kind: 'upload',
      title: isTextOrForm ? `Enter Your Content or Details` : `Upload File into ${name}`,
      description: isTextOrForm
        ? `Paste your text, link, or form inputs directly into the ${name} workspace.`
        : `Drag and drop your file into the upload box above, or tap Choose File from phone or computer.`,
    },
    {
      stepNumber: 2,
      kind: 'configure',
      title: 'Choose Options & Preferences',
      description: `Adjust output settings, target quality, format, or language to match what you need.`,
    },
    {
      stepNumber: 3,
      kind: 'process',
      title: `Process Locally in Browser`,
      description: `Click the Process button. Our client-side engine completes ${kw1} in seconds inside your browser memory.`,
    },
    {
      stepNumber: 4,
      kind: 'download',
      title: 'Download or Copy Clean Result',
      description: `Save your finished file or copy your text immediately—100% ${tokens.free}, ${tokens.noSignup}, and ${tokens.noWatermark}.`,
    },
  ];

  const studioFeatures: Record<string, string[]> = {
    pdf: [
      `Fast local PDF engine with clean document structure preservation`,
      `Works across desktop, Android, iPhone, and tablet browsers`,
      `Zero file size paywalls, zero watermarks, and zero account prompts`,
      `Instant preview summary and clean download output`,
      `100% private browser-only handling — files stay on your device`,
    ],
    writing: [
      `Instant browser-based analysis and structured content generation`,
      `Natural keyword balance, readability scores, and copy-ready formatting`,
      `Works smoothly for English and international scripts across 40 languages`,
      `One-click Copy Output and TXT/HTML export options`,
      `No word-count paywalls or mandatory email registration`,
    ],
    gif: [
      `Client-side Canvas and WebAssembly media processing with zero server lag`,
      `Clean frame rendering with sharp color accuracy and custom dimensions`,
      `Built-in interactive previews (Before/After slider, backdrop picker, video player)`,
      `Zero watermarks on any exported GIF, PNG, JPG, MP3, or MP4/WebM clip`,
      `Instant restart for batch creative workflows`,
    ],
    notion: [
      `Exports ready-to-paste Notion Markdown, HTML, CSV, or printable layouts`,
      `Minimalist black-and-white clean typography aligned with Notion workspaces`,
      `Instant live block preview before downloading or printing`,
      `Customizable headings, checklists, schedules, and photo print grids`,
      `Zero Notion login or API authorization required`,
    ],
  };

  const whyUseReasons = [
    `100% Privacy-First: Files and text stay in your own browser tab and clear immediately when you reset or leave.`,
    `Truly No Signup & No Limits: Start using ${name} right away without email verification or credit card trials.`,
    `Zero Watermarks: Every exported document, image, GIF, or template is clean and ready for professional sharing.`,
    `Fast Mobile-First Speed: Lightweight assets ensure smooth performance even on cellular networks worldwide.`,
  ];

  // 6 Google-style Q&A FAQs per tool
  let faqs: ToolFaqItem[];

  if (tool.slug === 'compress-pdf') {
    faqs = [
      {
        question: 'How to compress PDF to 100KB?',
        answer: 'Upload your PDF file into Compress PDF above and click Process Now. Our clean object-stream optimizer strips redundant metadata and compresses embedded streams locally. For image-heavy scans needing strictly under 100KB, pair compression with Split PDF by Size or Remove Images from PDF.',
      },
      {
        question: 'How to compress PDF without losing quality?',
        answer: 'Text vectors, selectable fonts, and layout margins remain razor-sharp because object-stream optimization removes unused binary bloat rather than pixelating crisp typography.',
      },
      {
        question: 'Is it safe to compress PDF online?',
        answer: 'Yes. Everything runs inside your own browser memory via JavaScript/PDF-lib, so sensitive contracts, bank statements, or ID scans are never uploaded to third-party servers.',
      },
      {
        question: 'How to compress PDF for email attachment?',
        answer: 'Most email providers cap attachments at 10MB–25MB. Drop your oversized PDF above, run compression, and download the lighter file immediately for fast Gmail, Outlook, or portal submission.',
      },
      {
        question: 'Can I compress PDF on mobile phone?',
        answer: 'Yes. Open freetoolsnosignup.com on Chrome, Safari, or any Android/iOS browser, tap Choose File to select a document from Files or Drive, and download the compressed PDF directly.',
      },
      {
        question: 'Does PDF compression reduce text quality?',
        answer: 'No. Standard structural PDF compression optimizes internal cross-reference tables and stream objects while keeping digital text searchable, selectable, and print-sharp.',
      },
    ];
  } else if (tool.slug === 'merge-pdf') {
    faqs = [
      { question: 'How do I merge multiple PDF files into one?', answer: 'Select two or more PDF files in the upload box above, check the file list order, and click Process Now to download a single combined PDF.' },
      { question: 'Is there a limit on how many PDFs I can combine?', answer: 'There are no daily limits or paywalls. Because merging happens locally in your device memory, you can combine dozens of pages freely.' },
      { question: 'Does merging PDF files reduce page quality?', answer: 'No. Original page dimensions, embedded fonts, hyperlinks, and crisp vector graphics stay identical in the merged PDF.' },
      { question: 'Can I merge PDFs on iPhone or Android without an app?', answer: 'Yes. The browser-based PDF merger works directly on mobile Safari and Chrome with no app installation required.' },
      { question: 'Are merged documents stored on your server?', answer: 'Never. Merging executes client-side right in your browser tab so private invoices and academic records stay strictly on your device.' },
      { question: 'Can I also combine JPG images with PDF files?', answer: 'Yes. Use our dedicated Merge PDF + Images tool in PDF Studio whenever you need photos and PDFs inside one combined document.' },
    ];
  } else if (tool.studio === 'pdf') {
    faqs = [
      { question: `Is ${name} free without signup or email?`, answer: `Yes. You can use ${name} 100% free with zero account registration, zero subscription prompts, and zero watermarks.` },
      { question: `Is it safe to process confidential PDFs with ${name}?`, answer: `Yes. All PDF operations run locally inside your browser using modern client-side processing so private documents stay on your device.` },
      { question: `Does ${name} work on mobile phones and tablets?`, answer: `Yes. Both Android and iOS browsers are fully supported, allowing instant uploads from your phone storage.` },
      { question: `Will ${name} preserve original fonts and formatting?`, answer: `Whenever structurally possible, embedded fonts, crisp text layers, and original page aspect ratios are carefully retained.` },
      { question: `Are there any file count or daily limits?`, answer: `No. You can repeat tasks as many times as needed with zero daily caps.` },
      { question: `Can I combine ${name} with other PDF Studio tools?`, answer: `Yes. After downloading your result, you can chain directly into Compress PDF, Merge PDF, Sign PDF, or Protect PDF below.` },
    ];
  } else if (tool.studio === 'writing') {
    faqs = [
      { question: `How accurate is ${name} for students and SEO writers?`, answer: `${name} runs structured linguistic, lexical, and on-page SEO checks directly in your browser so you get immediate, actionable metrics and clean copy.` },
      { question: `Does ${name} store or index my essays or articles?`, answer: `No. Your text is processed locally inside your browser session and is never saved, published, or added to any shared database.` },
      { question: `Is there a word limit or signup required?`, answer: `No signup is required, and you can paste full articles, blog drafts, or marketing pages freely.` },
      { question: `Does ${name} work for languages other than English?`, answer: `Yes. Multilingual Unicode character sets across all 40 supported global languages work smoothly.` },
      { question: `Can I copy or download the output in one click?`, answer: `Yes. Use the Copy Output button or Download button right below the result box.` },
      { question: `Can I pair ${name} with Grammar Checker or Word Counter?`, answer: `Yes. Check the Related Tools section below to run follow-up readability, plagiarism, or meta-tag checks in seconds.` },
    ];
  } else if (tool.studio === 'gif') {
    faqs = [
      { question: `Does ${name} add any watermark to exported GIFs or videos?`, answer: `Never. Every GIF, PNG, WebP, audio track, and video export is 100% watermark-free.` },
      { question: `Do I need to upload large videos to a remote server?`, answer: `No. Processing occurs directly on your device using HTML5 Canvas and WebAssembly codecs for fast turnaround and total privacy.` },
      { question: `Can I adjust FPS, resolution, or quality before exporting?`, answer: `Yes. Use the custom width, height, FPS, speed, or sensitivity controls above before clicking Process Now.` },
      { question: `Does ${name} work on iPhone, Android, Mac, and Windows?`, answer: `Yes. Any modern browser handles GIF, JPG, PNG, WebP, and MP4/WebM clips smoothly.` },
      { question: `How do I shrink an oversized GIF for WhatsApp or Discord?`, answer: `After creating or trimming your animation, run GIF Compress or lower the FPS slightly to fit strict chat upload limits.` },
      { question: `Are there any signup walls before downloading?`, answer: `No. Your finished file downloads immediately with one tap.` },
    ];
  } else {
    faqs = [
      { question: `Do I need a paid Notion account to use ${name}?`, answer: `No. Generate, customize, preview, and copy clean Markdown templates or print-ready layouts without logging into Notion.` },
      { question: `How do I import the generated template into Notion?`, answer: `Click Copy Output or download the Markdown (.md) file, then paste directly into any Notion page—headings, checklists, callouts, and tables format automatically.` },
      { question: `Can I print or save the planner as PDF?`, answer: `Yes. Click Print / Save PDF to export an A4 or Letter clean printable sheet right from your browser.` },
      { question: `Is my personal schedule, budget, or resume data stored anywhere?`, answer: `No. All details you enter stay privately inside your browser memory and vanish once you close or reset the tab.` },
      { question: `Are custom dimensions supported in Passport Photo & Cover tools?`, answer: `Yes. Standard international print sizes (35x45mm, 2x2 inch, 51x51mm) and Notion cover aspect ratios are built in.` },
      { question: `Can I generate unlimited templates or planners free?`, answer: `Yes. Customize and export as many versions as you need for study, content creation, or work.` },
    ];
  }

  return {
    introParagraph,
    features: studioFeatures[tool.studio] || studioFeatures.pdf,
    whyUseReasons,
    howToSteps,
    faqs,
  };
}

