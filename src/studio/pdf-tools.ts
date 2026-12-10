import type { StudioTool } from './toolsCatalog';
export const PDF_TOOLS: StudioTool[] = [
  {
    "slug": "merge-pdf",
    "studio": "pdf",
    "name": "Merge PDF",
    "hiName": "पीडीएफ जोड़ें",
    "shortDesc": "Combine multiple PDF files into a single document.",
    "hiShortDesc": "कई पीडीएफ फ़ाइलों को एक साथ जोड़ें।",
    "icon": "Layers",
    "inputMode": "files",
    "accept": ".pdf,application/pdf",
    "multiple": true,
    "keywords": [
      "combine",
      "join",
      "pdf",
      "merge"
    ]
  },
  {
    "slug": "split-pdf",
    "studio": "pdf",
    "name": "Split PDF",
    "hiName": "पीडीएफ बाँटें",
    "shortDesc": "Separate every PDF page into individual files in a ZIP.",
    "hiShortDesc": "पीडीएफ के हर पेज को अलग-अलग फ़ाइल में बाँटें।",
    "icon": "Scissors",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "separate",
      "divide",
      "pages",
      "split"
    ]
  },
  {
    "slug": "compress-pdf",
    "studio": "pdf",
    "name": "Compress PDF",
    "hiName": "पीडीएफ छोटा करें",
    "shortDesc": "Reduce PDF file size using clean object stream optimization.",
    "hiShortDesc": "पीडीएफ फ़ाइल का आकार आसानी से कम करें।",
    "icon": "Minimize2",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "shrink",
      "reduce",
      "optimize",
      "size"
    ]
  },
  {
    "slug": "edit-pdf",
    "studio": "pdf",
    "name": "Edit PDF",
    "hiName": "पीडीएफ संपादित करें",
    "shortDesc": "Add custom text notes, headers, or labels onto PDF pages.",
    "hiShortDesc": "पीडीएफ के पेजों पर नया टेक्स्ट और नोट्स जोड़ें।",
    "icon": "FilePenLine",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "annotate",
      "write",
      "modify",
      "text"
    ]
  },
  {
    "slug": "pdf-to-word",
    "studio": "pdf",
    "name": "PDF to Word",
    "hiName": "पीडीएफ से वर्ड",
    "shortDesc": "Extract PDF text into an editable Word (.docx) file.",
    "hiShortDesc": "पीडीएफ को संपादन योग्य वर्ड फ़ाइल में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "docx",
      "doc",
      "convert",
      "word"
    ]
  },
  {
    "slug": "word-to-pdf",
    "studio": "pdf",
    "name": "Word to PDF",
    "hiName": "वर्ड से पीडीएफ",
    "shortDesc": "Convert Word (.docx) or text documents into clean PDFs.",
    "hiShortDesc": "वर्ड दस्तावेज़ को साफ़ पीडीएफ में बदलें।",
    "icon": "FileOutput",
    "inputMode": "file",
    "accept": ".docx,.txt,.md,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain",
    "keywords": [
      "docx",
      "doc",
      "pdf",
      "convert"
    ]
  },
  {
    "slug": "jpg-to-pdf",
    "studio": "pdf",
    "name": "JPG to PDF",
    "hiName": "जेपीजी से पीडीएफ",
    "shortDesc": "Turn one or more JPG or PNG images into a PDF document.",
    "hiShortDesc": "तस्वीरों को एक पीडीएफ दस्तावेज़ में बदलें।",
    "icon": "ImagePlus",
    "inputMode": "files",
    "accept": "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png",
    "multiple": true,
    "keywords": [
      "image",
      "photo",
      "jpeg",
      "png",
      "pdf"
    ]
  },
  {
    "slug": "pdf-to-jpg",
    "studio": "pdf",
    "name": "PDF to JPG",
    "hiName": "पीडीएफ से जेपीजी",
    "shortDesc": "Render PDF pages into high-resolution JPG images.",
    "hiShortDesc": "पीडीएफ पेजों को साफ़ तस्वीरों में बदलें।",
    "icon": "Images",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "image",
      "jpeg",
      "export",
      "render"
    ]
  },
  {
    "slug": "rotate-pdf",
    "studio": "pdf",
    "name": "Rotate PDF",
    "hiName": "पीडीएफ घुमाएँ",
    "shortDesc": "Rotate all PDF pages by 90, 180, or 270 degrees.",
    "hiShortDesc": "पीडीएफ के पेजों को सही दिशा में घुमाएँ।",
    "icon": "RotateCw",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "turn",
      "orientation",
      "flip",
      "angle"
    ]
  },
  {
    "slug": "delete-pages",
    "studio": "pdf",
    "name": "Delete Pages",
    "hiName": "पेज हटाएँ",
    "shortDesc": "Remove specific page numbers or ranges from a PDF.",
    "hiShortDesc": "पीडीएफ से अनचाहे पेज तुरंत हटाएँ।",
    "icon": "Trash2",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "remove",
      "cut",
      "pages",
      "trim"
    ]
  },
  {
    "slug": "extract-pages",
    "studio": "pdf",
    "name": "Extract Pages",
    "hiName": "पेज निकालें",
    "shortDesc": "Save only the selected page numbers into a new PDF.",
    "hiShortDesc": "केवल ज़रूरी पेजों को नई पीडीएफ में निकालें।",
    "icon": "FileUp",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "select",
      "pick",
      "range",
      "pages"
    ]
  },
  {
    "slug": "sign-pdf",
    "studio": "pdf",
    "name": "Sign PDF",
    "hiName": "पीडीएफ पर हस्ताक्षर",
    "shortDesc": "Draw or type your signature and stamp it onto a PDF.",
    "hiShortDesc": "पीडीएफ दस्तावेज़ पर अपने हस्ताक्षर जोड़ें।",
    "icon": "PenTool",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "signature",
      "esign",
      "contract",
      "stamp"
    ]
  },
  {
    "slug": "protect-pdf",
    "studio": "pdf",
    "name": "Protect PDF",
    "hiName": "पीडीएफ सुरक्षित करें",
    "shortDesc": "Add security metadata, owner lock stamp, and access banner.",
    "hiShortDesc": "अपनी पीडीएफ फ़ाइल पर सुरक्षा और लॉक जानकारी जोड़ें।",
    "icon": "Lock",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "password",
      "encrypt",
      "secure",
      "lock"
    ]
  },
  {
    "slug": "unlock-pdf",
    "studio": "pdf",
    "name": "Unlock PDF",
    "hiName": "पीडीएफ अनलॉक करें",
    "shortDesc": "Rebuild restricted PDF streams into an editable copy.",
    "hiShortDesc": "सीमित पीडीएफ को फिर से खोलने लायक बनाएँ।",
    "icon": "Unlock",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "decrypt",
      "open",
      "restrictions",
      "remove"
    ]
  },
  {
    "slug": "watermark-pdf",
    "studio": "pdf",
    "name": "Watermark PDF",
    "hiName": "पीडीएफ वॉटरमार्क",
    "shortDesc": "Apply a diagonal text watermark across every page.",
    "hiShortDesc": "पीडीएफ के सभी पेजों पर अपना वॉटरमार्क लगाएँ।",
    "icon": "Stamp",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "brand",
      "stamp",
      "confidential",
      "overlay"
    ]
  },
  {
    "slug": "pdf-to-excel",
    "studio": "pdf",
    "name": "PDF to Excel",
    "hiName": "पीडीएफ से एक्सेल",
    "shortDesc": "Extract structured rows from PDF into an Excel-ready CSV.",
    "hiShortDesc": "पीडीएफ के डेटा को एक्सेल शीट में बदलें।",
    "icon": "Table",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "csv",
      "spreadsheet",
      "xls",
      "table"
    ]
  },
  {
    "slug": "pdf-to-ppt",
    "studio": "pdf",
    "name": "PDF to PPT",
    "hiName": "पीडीएफ से पीपीटी",
    "shortDesc": "Convert each PDF page into a presentation slide deck.",
    "hiShortDesc": "पीडीएफ पेजों को प्रेजेंटेशन स्लाइड्स में बदलें।",
    "icon": "Presentation",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "powerpoint",
      "slides",
      "deck",
      "presentation"
    ]
  },
  {
    "slug": "pdf-to-text",
    "studio": "pdf",
    "name": "PDF to Text",
    "hiName": "पीडीएफ से टेक्स्ट",
    "shortDesc": "Extract clean plain text from every page of your PDF.",
    "hiShortDesc": "पीडीएफ से पूरा लिखा हुआ टेक्स्ट निकालें।",
    "icon": "AlignLeft",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "txt",
      "extract",
      "copy",
      "plain text"
    ]
  },
  {
    "slug": "add-page-numbers",
    "studio": "pdf",
    "name": "Add Page Numbers",
    "hiName": "पेज नंबर जोड़ें",
    "shortDesc": "Insert clean page numbers at the top or bottom of pages.",
    "hiShortDesc": "पीडीएफ के हर पेज पर क्रम संख्या जोड़ें।",
    "icon": "Hash",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "numbering",
      "footer",
      "header",
      "bates"
    ]
  },
  {
    "slug": "repair-pdf",
    "studio": "pdf",
    "name": "Repair PDF",
    "hiName": "पीडीएफ ठीक करें",
    "shortDesc": "Rebuild damaged PDF structure and clean broken tables.",
    "hiShortDesc": "खराब हुई पीडीएफ फ़ाइल को फिर से ठीक करें।",
    "icon": "Wrench",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "fix",
      "recover",
      "corrupted",
      "rebuild"
    ]
  },
  {
    "slug": "ocr-pdf",
    "studio": "pdf",
    "name": "OCR PDF",
    "hiName": "ओसीआर पीडीएफ",
    "shortDesc": "Recognize and extract readable text from scanned PDFs and pages.",
    "hiShortDesc": "स्कैन की गई पीडीएफ से पढ़ने योग्य टेक्स्ट निकालें।",
    "icon": "ScanText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf,image/*",
    "keywords": [
      "ocr",
      "scan",
      "recognize",
      "text",
      "searchable"
    ]
  },
  {
    "slug": "pdf-to-png",
    "studio": "pdf",
    "name": "PDF to PNG",
    "hiName": "पीडीएफ से पीएनजी",
    "shortDesc": "Convert PDF pages into crisp lossless PNG images.",
    "hiShortDesc": "पीडीएफ के पेजों को साफ़ पीएनजी तस्वीरों में बदलें।",
    "icon": "FileImage",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "png",
      "image",
      "lossless",
      "render"
    ]
  },
  {
    "slug": "png-to-pdf",
    "studio": "pdf",
    "name": "PNG to PDF",
    "hiName": "पीएनजी से पीडीएफ",
    "shortDesc": "Combine one or more PNG images into a high-clarity PDF.",
    "hiShortDesc": "पीएनजी तस्वीरों को एक साफ़ पीडीएफ फ़ाइल में बदलें।",
    "icon": "ImagePlus",
    "inputMode": "files",
    "accept": "image/png,image/*,.png",
    "multiple": true,
    "keywords": [
      "png",
      "image",
      "convert",
      "pdf"
    ]
  },
  {
    "slug": "grayscale-pdf",
    "studio": "pdf",
    "name": "Grayscale PDF",
    "hiName": "ब्लैक एंड व्हाइट पीडीएफ",
    "shortDesc": "Convert color PDF pages into clean black-and-white grayscale.",
    "hiShortDesc": "रंगीन पीडीएफ को साफ़ ब्लैक एंड व्हाइट पीडीएफ में बदलें।",
    "icon": "Contrast",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "black and white",
      "monochrome",
      "print",
      "grayscale"
    ]
  },
  {
    "slug": "flatten-pdf",
    "studio": "pdf",
    "name": "Flatten PDF",
    "hiName": "पीडीएफ फ़्लैटेन करें",
    "shortDesc": "Lock form fields, checkboxes, and annotations permanently.",
    "hiShortDesc": "पीडीएफ के फॉर्म और एनोटेशन को हमेशा के लिए लॉक करें।",
    "icon": "Layers2",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "flatten",
      "form",
      "lock",
      "annotations"
    ]
  },
  {
    "slug": "add-header-footer",
    "studio": "pdf",
    "name": "Add Header/Footer",
    "hiName": "हेडर और फुटर जोड़ें",
    "shortDesc": "Insert custom top headers and bottom footers across all pages.",
    "hiShortDesc": "पीडीएफ के हर पेज पर ऊपर हेडर और नीचे फुटर जोड़ें।",
    "icon": "PanelTop",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "header",
      "footer",
      "stamp",
      "title"
    ]
  },
  {
    "slug": "add-watermark-bulk",
    "studio": "pdf",
    "name": "Add Watermark in Bulk",
    "hiName": "एक साथ वॉटरमार्क जोड़ें",
    "shortDesc": "Stamp a custom watermark across multiple PDF files at once.",
    "hiShortDesc": "एक साथ कई पीडीएफ फ़ाइलों पर वॉटरमार्क लगाएँ।",
    "icon": "Stamp",
    "inputMode": "files",
    "accept": ".pdf,application/pdf",
    "multiple": true,
    "keywords": [
      "batch",
      "bulk",
      "watermark",
      "multiple"
    ]
  },
  {
    "slug": "remove-images-pdf",
    "studio": "pdf",
    "name": "Remove Images from PDF",
    "hiName": "पीडीएफ से तस्वीरें हटाएँ",
    "shortDesc": "Strip embedded photos and graphics to keep lightweight text.",
    "hiShortDesc": "पीडीएफ से तस्वीरें हटाकर हल्की टेक्स्ट फ़ाइल बनाएँ।",
    "icon": "ImageOff",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "strip",
      "text only",
      "remove images",
      "lightweight"
    ]
  },
  {
    "slug": "extract-images-pdf",
    "studio": "pdf",
    "name": "Extract Images from PDF",
    "hiName": "पीडीएफ से तस्वीरें निकालें",
    "shortDesc": "Pull embedded graphics and visuals out of a PDF into a ZIP.",
    "hiShortDesc": "पीडीएफ के अंदर मौजूद तस्वीरों को ज़िप में निकालें।",
    "icon": "ImageDown",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "extract",
      "images",
      "photos",
      "zip"
    ]
  },
  {
    "slug": "pdf-to-html",
    "studio": "pdf",
    "name": "PDF to HTML",
    "hiName": "पीडीएफ से एचटीएमएल",
    "shortDesc": "Turn PDF pages into a clean, responsive HTML5 webpage.",
    "hiShortDesc": "पीडीएफ को साफ़ एचटीएमएल वेबपेज में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "html",
      "webpage",
      "convert",
      "semantic"
    ]
  },
  {
    "slug": "html-to-pdf",
    "studio": "pdf",
    "name": "HTML to PDF",
    "hiName": "एचटीएमएल से पीडीएफ",
    "shortDesc": "Convert an HTML file or pasted HTML markup into a clean PDF.",
    "hiShortDesc": "एचटीएमएल फ़ाइल या कोड को तुरंत पीडीएफ में बदलें।",
    "icon": "Code2",
    "inputMode": "file",
    "accept": ".html,.htm,text/html,.txt",
    "keywords": [
      "html",
      "webpage",
      "markup",
      "pdf"
    ]
  },
  {
    "slug": "split-pdf-by-pages",
    "studio": "pdf",
    "name": "Split PDF by Pages",
    "hiName": "पेज के अनुसार पीडीएफ बाँटें",
    "shortDesc": "Split a PDF every N pages into organized multi-page chunks.",
    "hiShortDesc": "निश्चित पेजों के समूह में पीडीएफ को अलग हिस्सों में बाँटें।",
    "icon": "Split",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "split",
      "chunk",
      "every pages",
      "batch"
    ]
  },
  {
    "slug": "split-pdf-by-size",
    "studio": "pdf",
    "name": "Split PDF by Size",
    "hiName": "आकार के अनुसार पीडीएफ बाँटें",
    "shortDesc": "Divide large PDFs into smaller parts under your KB/MB target.",
    "hiShortDesc": "बड़ी पीडीएफ फ़ाइल को तय आकार के छोटे हिस्सों में बाँटें।",
    "icon": "Scissors",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "size",
      "mb",
      "kb",
      "limit",
      "split"
    ]
  },
  {
    "slug": "merge-pdf-images",
    "studio": "pdf",
    "name": "Merge PDF + Images",
    "hiName": "पीडीएफ और तस्वीरें जोड़ें",
    "shortDesc": "Combine PDF files together with JPG or PNG images in one PDF.",
    "hiShortDesc": "पीडीएफ फ़ाइलों और तस्वीरों को मिलाकर एक पीडीएफ बनाएँ।",
    "icon": "FilePlus2",
    "inputMode": "files",
    "accept": ".pdf,application/pdf,image/*",
    "multiple": true,
    "keywords": [
      "combine",
      "pdf",
      "jpg",
      "png",
      "merge"
    ]
  },
  {
    "slug": "compare-2-pdfs",
    "studio": "pdf",
    "name": "Compare 2 PDFs",
    "hiName": "2 पीडीएफ की तुलना करें",
    "shortDesc": "Highlight added, removed, and matching text between two PDFs.",
    "hiShortDesc": "दो पीडीएफ फ़ाइलों के बीच के अंतर की तुरंत जांच करें।",
    "icon": "GitCompareArrows",
    "inputMode": "files",
    "accept": ".pdf,application/pdf",
    "multiple": true,
    "keywords": [
      "diff",
      "compare",
      "changes",
      "two pdfs"
    ]
  },
  {
    "slug": "epub-to-pdf",
    "studio": "pdf",
    "name": "EPUB to PDF Converter",
    "hiName": "EPUB से PDF कनवर्टर",
    "shortDesc": "Convert EPUB e-books into clean PDF documents with page count and size estimates.",
    "hiShortDesc": "पेज काउंट और आकार अनुमान के साथ EPUB ई-बुक्स को साफ़ PDF दस्तावेजों में बदलें।",
    "icon": "BookOpen",
    "inputMode": "file",
    "accept": ".epub,application/epub+zip",
    "keywords": [
      "epub to pdf",
      "ebook converter",
      "epub reader pdf"
    ]
  },
  {
    "slug": "zip-extractor",
    "studio": "pdf",
    "name": "ZIP Extractor / File Unzipper",
    "hiName": "ZIP एक्सट्रैक्टर",
    "shortDesc": "Unzip and extract files from ZIP archives directly in your browser with zero server upload.",
    "hiShortDesc": "शून्य सर्वर अपलोड के साथ सीधे अपने ब्राउज़र में ZIP फ़ाइलों को अनज़िप और एक्सट्रैक्ट करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".zip,application/zip,application/x-zip-compressed",
    "keywords": [
      "zip extractor",
      "unzip files online",
      "extract zip browser"
    ]
  },
  {
    "slug": "docx-to-txt",
    "studio": "pdf",
    "name": "DOCX to TXT Converter",
    "hiName": "DOCX से TXT कनवर्टर",
    "shortDesc": "Extract plain text from Word (.docx) documents.",
    "hiShortDesc": "वर्ड (.docx) दस्तावेजों से साफ़ टेक्स्ट निकालें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "keywords": [
      "docx to txt",
      "document converter"
    ]
  },
  {
    "slug": "txt-to-docx",
    "studio": "pdf",
    "name": "TXT to DOCX Converter",
    "hiName": "TXT से DOCX कनवर्टर",
    "shortDesc": "Convert plain text files into formatted Word (.docx).",
    "hiShortDesc": "साधारण टेक्स्ट फ़ाइलों को स्वरूपित Word (.docx) में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".txt,text/plain",
    "keywords": [
      "txt to docx",
      "document converter"
    ]
  },
  {
    "slug": "xlsx-to-csv",
    "studio": "pdf",
    "name": "XLSX to CSV Converter",
    "hiName": "XLSX से CSV कनवर्टर",
    "shortDesc": "Convert Excel spreadsheets into comma-separated CSV data.",
    "hiShortDesc": "एक्सेल स्प्रेडशीट को अल्प-विराम से अलग किए गए CSV डेटा में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "keywords": [
      "xlsx to csv",
      "spreadsheet converter"
    ]
  },
  {
    "slug": "csv-to-xlsx",
    "studio": "pdf",
    "name": "CSV to XLSX Converter",
    "hiName": "CSV से XLSX कनवर्टर",
    "shortDesc": "Convert CSV data tables into Excel (.xlsx) workbooks.",
    "hiShortDesc": "CSV डेटा तालिकाओं को Excel (.xlsx) वर्कबुक में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".csv,text/csv",
    "keywords": [
      "csv to xlsx",
      "excel converter"
    ]
  },
  {
    "slug": "epub-to-mobi",
    "studio": "pdf",
    "name": "EPUB to MOBI Converter",
    "hiName": "EPUB से MOBI कनवर्टर",
    "shortDesc": "Convert EPUB e-books for Kindle MOBI e-readers.",
    "hiShortDesc": "Kindle MOBI ई-रीडर्स के लिए EPUB ई-बुक्स कनवर्ट करें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".epub,application/epub+zip",
    "keywords": [
      "epub to mobi",
      "kindle converter"
    ]
  },
  {
    "slug": "mobi-to-epub",
    "studio": "pdf",
    "name": "Mobi to EPUB Converter",
    "hiName": "Mobi से EPUB कनवर्टर",
    "shortDesc": "Convert Kindle MOBI books into standard EPUB format.",
    "hiShortDesc": "Kindle MOBI किताबों को मानक EPUB फॉर्मेट में बदलें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".mobi,application/x-mobipocket-ebook",
    "keywords": [
      "mobi to epub",
      "ebook converter"
    ]
  },
  {
    "slug": "pdf-to-epub",
    "studio": "pdf",
    "name": "PDF to EPUB Converter",
    "hiName": "PDF से EPUB कनवर्टर",
    "shortDesc": "Convert fixed-layout PDFs into reflowable EPUB e-books.",
    "hiShortDesc": "फिक्स-लेआउट PDF को रिफ्लोएबल EPUB ई-बुक्स में बदलें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to epub",
      "ebook converter"
    ]
  },
  {
    "slug": "epub-to-txt",
    "studio": "pdf",
    "name": "EPUB to TXT Converter",
    "hiName": "EPUB से TXT कनवर्टर",
    "shortDesc": "Extract readable text contents from EPUB publications.",
    "hiShortDesc": "EPUB प्रकाशनों से पठनीय टेक्स्ट सामग्री निकालें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".epub,application/epub+zip",
    "keywords": [
      "epub to txt",
      "ebook text extraction"
    ]
  },
  {
    "slug": "zip-viewer",
    "studio": "pdf",
    "name": "ZIP Archive Viewer",
    "hiName": "ZIP आर्काइव व्यूर",
    "shortDesc": "Inspect and preview file contents inside ZIP archives.",
    "hiShortDesc": "ZIP आर्काइव के भीतर फ़ाइल सामग्री का निरीक्षण और पूर्वावलोकन करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".zip,application/zip",
    "keywords": [
      "zip viewer",
      "archive inspector"
    ]
  },
  {
    "slug": "rar-viewer",
    "studio": "pdf",
    "name": "RAR Archive Viewer",
    "hiName": "RAR आर्काइव व्यूर",
    "shortDesc": "View archive directory entries inside RAR files.",
    "hiShortDesc": "RAR फ़ाइलों के भीतर आर्काइव निर्देशिका प्रविष्टियाँ देखें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".rar,application/x-rar-compressed",
    "keywords": [
      "rar viewer",
      "archive reader"
    ]
  },
  {
    "slug": "7z-extractor",
    "studio": "pdf",
    "name": "7Z Archive Extractor",
    "hiName": "7Z आर्काइव एक्सट्रैक्टर",
    "shortDesc": "Extract and inspect compressed 7Z archive files.",
    "hiShortDesc": "संपीड़ित 7Z आर्काइव फ़ाइलों को निकालें और उनका निरीक्षण करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".7z,application/x-7z-compressed",
    "keywords": [
      "7z extractor",
      "7zip viewer"
    ]
  },
  {
    "slug": "tar-extractor",
    "studio": "pdf",
    "name": "TAR Archive Extractor",
    "hiName": "TAR आर्काइव एक्सट्रैक्टर",
    "shortDesc": "Unpack TAR tarball archive files in browser.",
    "hiShortDesc": "ब्राउज़र में TAR टरबॉल आर्काइव फ़ाइलों को अनपैक करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".tar,application/x-tar",
    "keywords": [
      "tar extractor",
      "tarball viewer"
    ]
  },
  {
    "slug": "pdf-to-docx-pro",
    "studio": "pdf",
    "name": "PDF to DOCX Pro",
    "hiName": "PDF से DOCX प्रो",
    "shortDesc": "Extract and format PDF documents into Microsoft Word .docx format.",
    "hiShortDesc": "PDF दस्तावेजों को Microsoft Word .docx फॉर्मेट में निकालें और स्वरूपित करें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to docx pro",
      "word document extractor"
    ]
  },
  {
    "slug": "docx-to-pdf-pro",
    "studio": "pdf",
    "name": "DOCX to PDF Pro",
    "hiName": "DOCX से PDF प्रो",
    "shortDesc": "Convert Word .docx documents into publication-ready PDF files.",
    "hiShortDesc": "Word .docx दस्तावेजों को प्रकाशन-तैयार PDF फ़ाइलों में बदलें।",
    "icon": "FileOutput",
    "inputMode": "file",
    "accept": ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "keywords": [
      "docx to pdf pro",
      "word to pdf creator"
    ]
  },
  {
    "slug": "pdf-to-xlsx-pro",
    "studio": "pdf",
    "name": "PDF to XLSX Pro",
    "hiName": "PDF से XLSX प्रो",
    "shortDesc": "Convert table-heavy PDF files into editable Excel spreadsheets.",
    "hiShortDesc": "टेबल-भारी PDF फ़ाइलों को संपादन योग्य एक्सेल स्प्रेडशीट में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to xlsx pro",
      "pdf table to excel"
    ]
  },
  {
    "slug": "xlsx-to-pdf-pro",
    "studio": "pdf",
    "name": "XLSX to PDF Pro",
    "hiName": "XLSX से PDF प्रो",
    "shortDesc": "Export Excel spreadsheet tables into clean PDF documents.",
    "hiShortDesc": "एक्सेल स्प्रेडशीट तालिकाओं को साफ़ पीडीएफ दस्तावेजों में निर्यात करें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "keywords": [
      "xlsx to pdf pro",
      "excel to pdf exporter"
    ]
  },
  {
    "slug": "txt-to-pdf",
    "studio": "pdf",
    "name": "TXT to PDF Document Converter",
    "hiName": "TXT से PDF दस्तावेज़ कनवर्टर",
    "shortDesc": "Convert plain text notes and code files into formatted PDF documents.",
    "hiShortDesc": "सादे पाठ नोट्स और कोड फ़ाइलों को स्वरूपित PDF दस्तावेजों में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".txt,text/plain",
    "keywords": [
      "txt to pdf",
      "text document converter"
    ]
  },
  {
    "slug": "pdf-to-txt-pro",
    "studio": "pdf",
    "name": "PDF to TXT Pro",
    "hiName": "PDF से TXT प्रो",
    "shortDesc": "Extract all textual content from PDF files into plain text format.",
    "hiShortDesc": "PDF फ़ाइलों से सभी पाठ्य सामग्री को सादे पाठ प्रारूप में निकालें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to txt pro",
      "extract text from pdf"
    ]
  },
  {
    "slug": "html-to-txt",
    "studio": "pdf",
    "name": "HTML to TXT Converter",
    "hiName": "HTML से TXT कनवर्टर",
    "shortDesc": "Strip HTML tags and extract clean readable text.",
    "hiShortDesc": "HTML टैग हटाएं और साफ़ पठनीय पाठ निकालें।",
    "icon": "Code",
    "inputMode": "file",
    "accept": ".html,.htm,text/html",
    "keywords": [
      "html to txt",
      "strip html tags"
    ]
  },
  {
    "slug": "md-to-html",
    "studio": "pdf",
    "name": "Markdown to HTML Converter",
    "hiName": "मार्कडाउन से HTML कनवर्टर",
    "shortDesc": "Compile Markdown (.md) documents into clean HTML markup.",
    "hiShortDesc": "मार्कडाउन (.md) दस्तावेजों को साफ़ HTML मार्कअप में संकलित करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".md,text/markdown",
    "keywords": [
      "md to html",
      "markdown compiler"
    ]
  },
  {
    "slug": "zip-to-7z-viewer",
    "studio": "pdf",
    "name": "ZIP to 7Z Archive Inspector",
    "hiName": "ZIP से 7Z आर्काइव इंस्पेक्टर",
    "shortDesc": "Inspect and manage compressed archive archive structures.",
    "hiShortDesc": "संपीड़ित आर्काइव संरचनाओं का निरीक्षण और प्रबंधन करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".zip,application/zip",
    "keywords": [
      "zip to 7z viewer",
      "archive converter tool"
    ]
  },
  {
    "slug": "7z-to-zip-viewer",
    "studio": "pdf",
    "name": "7Z Archive Viewer",
    "hiName": "7Z आर्काइव व्यूर",
    "shortDesc": "Browse file contents inside 7Z compressed archives.",
    "hiShortDesc": "7Z संपीड़ित अभिलेखागार के अंदर फ़ाइल सामग्री ब्राउज़ करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".7z,application/x-7z-compressed",
    "keywords": [
      "7z to zip viewer",
      "7z archive reader"
    ]
  },
  {
    "slug": "rar-extractor-pro",
    "studio": "pdf",
    "name": "RAR Extractor Pro",
    "hiName": "RAR एक्सट्रैक्टर प्रो",
    "shortDesc": "Extract and inspect files contained in RAR archives.",
    "hiShortDesc": "RAR अभिलेखागार में समाहित फ़ाइलों को निकालें और उनका निरीक्षण करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".rar,application/x-rar-compressed",
    "keywords": [
      "rar extractor pro",
      "unrar online tool"
    ]
  },
  {
    "slug": "tar-viewer-pro",
    "studio": "pdf",
    "name": "TAR Viewer Pro",
    "hiName": "TAR व्यूर प्रो",
    "shortDesc": "Inspect entries in TAR archive tarballs.",
    "hiShortDesc": "TAR आर्काइव टरबॉल में प्रविष्टियों का निरीक्षण करें।",
    "icon": "FolderArchive",
    "inputMode": "file",
    "accept": ".tar,application/x-tar",
    "keywords": [
      "tar viewer pro",
      "tarball reader"
    ]
  },
  {
    "slug": "doc-to-pdf",
    "studio": "pdf",
    "name": "DOC to PDF Converter",
    "hiName": "DOC से PDF कनवर्टर",
    "shortDesc": "Convert legacy Word .doc documents into clean PDF format.",
    "hiShortDesc": "पुराने Word .doc दस्तावेजों को साफ़ PDF फॉर्मेट में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".doc,application/msword",
    "keywords": [
      "doc to pdf",
      "word doc converter"
    ]
  },
  {
    "slug": "pdf-to-doc",
    "studio": "pdf",
    "name": "PDF to DOC Converter",
    "hiName": "PDF से DOC कनवर्टर",
    "shortDesc": "Convert PDF files into legacy Word .doc format.",
    "hiShortDesc": "PDF फ़ाइलों को पुराने Word .doc फॉर्मेट में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to doc",
      "pdf to word doc"
    ]
  },
  {
    "slug": "ppt-to-pdf",
    "studio": "pdf",
    "name": "PPT to PDF Converter",
    "hiName": "PPT से PDF कनवर्टर",
    "shortDesc": "Convert PowerPoint presentations (.ppt/.pptx) into PDF documents.",
    "hiShortDesc": "पावरपॉइंट प्रस्तुतियाँ (.ppt/.pptx) को PDF दस्तावेजों में बदलें।",
    "icon": "Presentation",
    "inputMode": "file",
    "accept": ".ppt,.pptx,application/vnd.ms-powerpoint",
    "keywords": [
      "ppt to pdf",
      "powerpoint to pdf converter"
    ]
  },
  {
    "slug": "pdf-to-ppt",
    "studio": "pdf",
    "name": "PDF to PPT Converter",
    "hiName": "PDF से PPT कनवर्टर",
    "shortDesc": "Convert PDF slide decks into PowerPoint presentation format.",
    "hiShortDesc": "PDF स्लाइड डेक को पावरपॉइंट प्रस्तुति फॉर्मेट में बदलें।",
    "icon": "Presentation",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to ppt",
      "pdf to powerpoint"
    ]
  },
  {
    "slug": "xls-to-xlsx",
    "studio": "pdf",
    "name": "XLS to XLSX Converter",
    "hiName": "XLS से XLSX कनवर्टर",
    "shortDesc": "Convert old Excel .xls spreadsheets into modern .xlsx format.",
    "hiShortDesc": "पुरानी Excel .xls स्प्रेडशीट को आधुनिक .xlsx फॉर्मेट में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".xls,application/vnd.ms-excel",
    "keywords": [
      "xls to xlsx",
      "excel version converter"
    ]
  },
  {
    "slug": "xlsx-to-xls",
    "studio": "pdf",
    "name": "XLSX to XLS Converter",
    "hiName": "XLSX से XLS कनवर्टर",
    "shortDesc": "Convert modern Excel .xlsx workbooks into legacy .xls format.",
    "hiShortDesc": "आधुनिक Excel .xlsx वर्कबुक को पुरानी .xls फॉर्मेट में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "keywords": [
      "xlsx to xls",
      "excel legacy converter"
    ]
  },
  {
    "slug": "csv-to-json",
    "studio": "pdf",
    "name": "CSV to JSON Converter",
    "hiName": "CSV से JSON कनवर्टर",
    "shortDesc": "Parse CSV data tables into structured JSON arrays.",
    "hiShortDesc": "CSV डेटा तालिकाओं को संरचित JSON सरणियों में पार्स करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".csv,text/csv",
    "keywords": [
      "csv to json",
      "data format converter"
    ]
  },
  {
    "slug": "json-to-csv",
    "studio": "pdf",
    "name": "JSON to CSV Converter",
    "hiName": "JSON से CSV कनवर्टर",
    "shortDesc": "Convert JSON data objects into comma-separated CSV tables.",
    "hiShortDesc": "JSON डेटा ऑब्जेक्ट को अल्प-विराम से अलग की गई CSV तालिकाओं में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".json,application/json",
    "keywords": [
      "json to csv",
      "json data exporter"
    ]
  },
  {
    "slug": "html-to-markdown",
    "studio": "pdf",
    "name": "HTML to Markdown Converter",
    "hiName": "HTML से मार्कडाउन कनवर्टर",
    "shortDesc": "Convert HTML web documents into clean Markdown (.md) syntax.",
    "hiShortDesc": "HTML वेब दस्तावेजों को साफ़ मार्कडाउन (.md) सिंटैक्स में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".html,.htm,text/html",
    "keywords": [
      "html to markdown",
      "html to md converter"
    ]
  },
  {
    "slug": "markdown-to-html",
    "studio": "pdf",
    "name": "Markdown to HTML Converter",
    "hiName": "मार्कडाउन से HTML कनवर्टर",
    "shortDesc": "Render Markdown documentation into fully formatted HTML.",
    "hiShortDesc": "मार्कडाउन दस्तावेज़ीकरण को पूरी तरह से स्वरूपित HTML में प्रस्तुत करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".md,text/markdown",
    "keywords": [
      "markdown to html",
      "md to html parser"
    ]
  },
  {
    "slug": "json-to-xml",
    "studio": "pdf",
    "name": "JSON to XML Converter",
    "hiName": "JSON से XML कनवर्टर",
    "shortDesc": "Convert JSON data structures into hierarchical XML markup.",
    "hiShortDesc": "JSON डेटा संरचनाओं को पदानुक्रमित XML मार्कअप में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".json,application/json",
    "keywords": [
      "json to xml",
      "xml data converter"
    ]
  },
  {
    "slug": "xml-to-json",
    "studio": "pdf",
    "name": "XML to JSON Converter",
    "hiName": "XML से JSON कनवर्टर",
    "shortDesc": "Parse XML markup data into clean JSON format.",
    "hiShortDesc": "XML मार्कअप डेटा को साफ़ JSON फॉर्मेट में पार्स करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".xml,text/xml",
    "keywords": [
      "xml to json",
      "xml parser tool"
    ]
  },
  {
    "slug": "odt-to-pdf",
    "studio": "pdf",
    "name": "ODT to PDF Converter",
    "hiName": "ODT से PDF कनवर्टर",
    "shortDesc": "Convert OpenDocument text ODT files into PDF documents.",
    "hiShortDesc": "OpenDocument पाठ ODT फ़ाइलों को PDF दस्तावेजों में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".odt,application/vnd.oasis.opendocument.text",
    "keywords": [
      "odt to pdf",
      "opendocument converter"
    ]
  },
  {
    "slug": "pdf-to-odt",
    "studio": "pdf",
    "name": "PDF to ODT Converter",
    "hiName": "PDF से ODT कनवर्टर",
    "shortDesc": "Convert PDF documents into editable ODT text format.",
    "hiShortDesc": "PDF दस्तावेजों को संपादन योग्य ODT पाठ प्रारूप में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to odt",
      "pdf to opendocument"
    ]
  },
  {
    "slug": "rtf-to-pdf",
    "studio": "pdf",
    "name": "RTF to PDF Converter",
    "hiName": "RTF से PDF कनवर्टर",
    "shortDesc": "Convert Rich Text Format RTF documents into PDF.",
    "hiShortDesc": "रिच टेक्स्ट फॉर्मेट RTF दस्तावेजों को PDF में बदलें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".rtf,application/rtf",
    "keywords": [
      "rtf to pdf",
      "rich text converter"
    ]
  },
  {
    "slug": "pdf-to-rtf",
    "studio": "pdf",
    "name": "PDF to RTF Converter",
    "hiName": "PDF से RTF कनवर्टर",
    "shortDesc": "Extract PDF content into Rich Text Format RTF.",
    "hiShortDesc": "PDF सामग्री को रिच टेक्स्ट फॉर्मेट RTF में निकालें।",
    "icon": "FileText",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to rtf",
      "pdf to rich text"
    ]
  },
  {
    "slug": "mobi-to-pdf",
    "studio": "pdf",
    "name": "MOBI to PDF Converter",
    "hiName": "MOBI से PDF कनवर्टर",
    "shortDesc": "Convert Kindle MOBI e-books into clean PDF documents.",
    "hiShortDesc": "Kindle MOBI ई-बुक्स को साफ़ PDF दस्तावेजों में बदलें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".mobi,application/x-mobipocket-ebook",
    "keywords": [
      "mobi to pdf",
      "ebook reader converter"
    ]
  },
  {
    "slug": "pdf-to-mobi",
    "studio": "pdf",
    "name": "PDF to MOBI Converter",
    "hiName": "PDF से MOBI कनवर्टर",
    "shortDesc": "Convert PDF files into Kindle MOBI e-book format.",
    "hiShortDesc": "PDF फ़ाइलों को Kindle MOBI ई-बुक फॉर्मेट में बदलें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to mobi",
      "kindle ebook creator"
    ]
  },
  {
    "slug": "azw3-to-epub",
    "studio": "pdf",
    "name": "AZW3 to EPUB Converter",
    "hiName": "AZW3 से EPUB कनवर्टर",
    "shortDesc": "Convert Amazon AZW3 Kindle books into standard EPUB.",
    "hiShortDesc": "अमेज़ॅन AZW3 किंडल किताबों को मानक EPUB में बदलें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".azw3,application/vnd.amazon.ebook",
    "keywords": [
      "azw3 to epub",
      "kindle format converter"
    ]
  },
  {
    "slug": "epub-to-azw3",
    "studio": "pdf",
    "name": "EPUB to AZW3 Converter",
    "hiName": "EPUB से AZW3 कनवर्टर",
    "shortDesc": "Convert EPUB e-books into Amazon Kindle AZW3 format.",
    "hiShortDesc": "EPUB ई-बुक्स को अमेज़ॅन किंडल AZW3 फॉर्मेट में बदलें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".epub,application/epub+zip",
    "keywords": [
      "epub to azw3",
      "amazon kindle converter"
    ]
  },
  {
    "slug": "yaml-to-json",
    "studio": "pdf",
    "name": "YAML to JSON Converter",
    "hiName": "YAML से JSON कनवर्टर",
    "shortDesc": "Parse YAML configuration files into JSON format.",
    "hiShortDesc": "YAML कॉन्फ़िगरेशन फ़ाइलों को JSON फॉर्मेट में पार्स करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".yaml,.yml,text/yaml",
    "keywords": [
      "yaml to json",
      "config file converter"
    ]
  },
  {
    "slug": "json-to-yaml",
    "studio": "pdf",
    "name": "JSON to YAML Converter",
    "hiName": "JSON से YAML कनवर्टर",
    "shortDesc": "Convert JSON data structures into clean YAML syntax.",
    "hiShortDesc": "JSON डेटा संरचनाओं को साफ़ YAML सिंटैक्स में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".json,application/json",
    "keywords": [
      "json to yaml",
      "yaml exporter"
    ]
  },
  {
    "slug": "tsv-to-csv",
    "studio": "pdf",
    "name": "TSV to CSV Converter",
    "hiName": "TSV से CSV कनवर्टर",
    "shortDesc": "Convert tab-separated TSV files into comma-separated CSV.",
    "hiShortDesc": "टैब-पृथक TSV फ़ाइलों को अल्प-विराम-पृथक CSV में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".tsv,text/tab-separated-values",
    "keywords": [
      "tsv to csv",
      "delimiter converter"
    ]
  },
  {
    "slug": "csv-to-tsv",
    "studio": "pdf",
    "name": "CSV to TSV Converter",
    "hiName": "CSV से TSV कनवर्टर",
    "shortDesc": "Convert CSV data tables into tab-separated TSV format.",
    "hiShortDesc": "CSV डेटा तालिकाओं को टैब-पृथक TSV फॉर्मेट में बदलें।",
    "icon": "FileSpreadsheet",
    "inputMode": "file",
    "accept": ".csv,text/csv",
    "keywords": [
      "csv to tsv",
      "tab delimited converter"
    ]
  },
  {
    "slug": "html-to-pdf-mega",
    "studio": "pdf",
    "name": "HTML to PDF Mega Converter",
    "hiName": "HTML से PDF मेगा कनवर्टर",
    "shortDesc": "Render HTML pages and markup files into professional PDF documents.",
    "hiShortDesc": "HTML पृष्ठों और मार्कअप फ़ाइलों को पेशेवर PDF दस्तावेजों में प्रस्तुत करें।",
    "icon": "FileOutput",
    "inputMode": "file",
    "accept": ".html,.htm,text/html",
    "keywords": [
      "html to pdf mega",
      "webpage to pdf converter"
    ]
  },
  {
    "slug": "pdf-to-html-mega",
    "studio": "pdf",
    "name": "PDF to HTML Mega Converter",
    "hiName": "PDF से HTML मेगा कनवर्टर",
    "shortDesc": "Convert PDF documents into structured HTML web markup.",
    "hiShortDesc": "PDF दस्तावेजों को संरचित HTML वेब मार्कअप में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".pdf,application/pdf",
    "keywords": [
      "pdf to html mega",
      "pdf web markup extractor"
    ]
  },
  {
    "slug": "epub-to-html",
    "studio": "pdf",
    "name": "EPUB to HTML Converter",
    "hiName": "EPUB से HTML कनवर्टर",
    "shortDesc": "Unpack and render EPUB e-book chapters into clean HTML.",
    "hiShortDesc": "EPUB ई-बुक अध्यायों को साफ़ HTML में अनपैक और रेंडर करें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".epub,application/epub+zip",
    "keywords": [
      "epub to html",
      "ebook to web page"
    ]
  },
  {
    "slug": "html-to-epub",
    "studio": "pdf",
    "name": "HTML to EPUB Converter",
    "hiName": "HTML से EPUB कनवर्टर",
    "shortDesc": "Compile HTML documentation pages into EPUB e-book format.",
    "hiShortDesc": "HTML प्रलेखन पृष्ठों को EPUB ई-बुक फॉर्मेट में संकलित करें।",
    "icon": "Book",
    "inputMode": "file",
    "accept": ".html,.htm,text/html",
    "keywords": [
      "html to epub",
      "web page to ebook"
    ]
  },
  {
    "slug": "ttf-to-woff",
    "studio": "pdf",
    "name": "TTF to WOFF Font Converter",
    "hiName": "TTF से WOFF फ़ॉन्ट कनवर्टर",
    "shortDesc": "Convert TrueType TTF font files into web-optimized WOFF format.",
    "hiShortDesc": "TrueType TTF फ़ॉन्ट फ़ाइलों को वेब-अनुकूलित WOFF फॉर्मेट में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".ttf,font/ttf",
    "keywords": [
      "ttf to woff",
      "web font converter"
    ]
  },
  {
    "slug": "woff-to-ttf",
    "studio": "pdf",
    "name": "WOFF to TTF Font Converter",
    "hiName": "WOFF से TTF फ़ॉन्ट कनवर्टर",
    "shortDesc": "Convert WOFF web fonts into desktop TrueType TTF format.",
    "hiShortDesc": "WOFF वेब फ़ॉन्ट को डेस्कटॉप TrueType TTF फॉर्मेट में बदलें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".woff,font/woff",
    "keywords": [
      "woff to ttf",
      "desktop font converter"
    ]
  },
  {
    "slug": "css-to-scss",
    "studio": "pdf",
    "name": "CSS to SCSS Converter",
    "hiName": "CSS से SCSS कनवर्टर",
    "shortDesc": "Format standard CSS stylesheet rules into nested SCSS syntax.",
    "hiShortDesc": "मानक CSS स्टाइलशीट नियमों को नेस्टेड SCSS सिंटैक्स में स्वरूपित करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".css,text/css",
    "keywords": [
      "css to scss",
      "stylesheet preprocessor"
    ]
  },
  {
    "slug": "scss-to-css",
    "studio": "pdf",
    "name": "SCSS to CSS Compiler",
    "hiName": "SCSS से CSS कंपाइलर",
    "shortDesc": "Compile SCSS stylesheets into standard browser-ready CSS.",
    "hiShortDesc": "SCSS स्टाइलशीट को मानक ब्राउज़र-तैयार CSS में संकलित करें।",
    "icon": "FileCode",
    "inputMode": "file",
    "accept": ".scss,.sass,text/x-scss",
    "keywords": [
      "scss to css",
      "sass compiler online"
    ]
  },
  {
    "slug": "bin-to-hex",
    "studio": "pdf",
    "name": "Binary to Hex Converter",
    "hiName": "बाइनरी से हेक्स कनवर्टर",
    "shortDesc": "Convert binary data strings into hexadecimal representation.",
    "hiShortDesc": "बाइनरी डेटा स्ट्रिंग्स को हेक्साडेसिमल प्रतिनिधित्व में बदलें।",
    "icon": "Binary",
    "inputMode": "text",
    "keywords": [
      "bin to hex",
      "binary hexadecimal convert"
    ]
  },
  {
    "slug": "hex-to-bin",
    "studio": "pdf",
    "name": "Hex to Binary Converter",
    "hiName": "हेक्स से बाइनरी कनवर्टर",
    "shortDesc": "Convert hexadecimal strings into raw binary notation.",
    "hiShortDesc": "हेक्साडेसिमल स्ट्रिंग्स को रॉ बाइनरी नोटेशन में बदलें।",
    "icon": "Binary",
    "inputMode": "text",
    "keywords": [
      "hex to bin",
      "hexadecimal binary converter"
    ]
  },
  {
    "slug": "decimal-to-binary",
    "studio": "pdf",
    "name": "Decimal to Binary Converter",
    "hiName": "दशमलव से बाइनरी कनवर्टर",
    "shortDesc": "Convert decimal numbers into binary bit representations.",
    "hiShortDesc": "दशमलव संख्याओं को बाइनरी बिट अभ्यावेदन में बदलें।",
    "icon": "Binary",
    "inputMode": "text",
    "keywords": [
      "decimal to binary",
      "number base converter"
    ]
  },
  {
    "slug": "binary-to-decimal",
    "studio": "pdf",
    "name": "Binary to Decimal Converter",
    "hiName": "बाइनरी से दशमलव कनवर्टर",
    "shortDesc": "Translate binary bits back into standard decimal integers.",
    "hiShortDesc": "बाइनरी बिट्स को वापस मानक दशमलव पूर्णांकों में अनुवाद करें।",
    "icon": "Binary",
    "inputMode": "text",
    "keywords": [
      "binary to decimal",
      "base conversion tool"
    ]
  }
];
