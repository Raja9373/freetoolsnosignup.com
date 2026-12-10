import type { StudioTool } from './toolsCatalog';
export const WRITING_TOOLS: StudioTool[] = [
  {
    "slug": "plagiarism-checker",
    "studio": "writing",
    "group": "writing",
    "name": "Plagiarism Checker",
    "hiName": "नकल जांच टूल",
    "shortDesc": "Compare text for duplicate phrases, overlap, and originality.",
    "hiShortDesc": "टेक्स्ट में दोहराव और मौलिकता की जांच करें।",
    "icon": "FileSearch",
    "inputMode": "text",
    "keywords": [
      "duplicate",
      "originality",
      "copy",
      "check"
    ]
  },
  {
    "slug": "paraphrase-tool",
    "studio": "writing",
    "group": "writing",
    "name": "Paraphrase Tool",
    "hiName": "वाक्य बदलाव टूल",
    "shortDesc": "Rewrite sentences clearly in standard, formal, or simple tone.",
    "hiShortDesc": "अपने वाक्यों को नए और बेहतर अंदाज़ में लिखें।",
    "icon": "RefreshCw",
    "inputMode": "text",
    "keywords": [
      "reword",
      "rephrase",
      "rewrite",
      "paraphrase"
    ]
  },
  {
    "slug": "ai-writer",
    "studio": "writing",
    "group": "writing",
    "name": "AI Writer",
    "hiName": "स्मार्ट लेख लेखक",
    "shortDesc": "Generate structured articles, emails, and outlines from a topic.",
    "hiShortDesc": "किसी भी विषय पर साफ़ और व्यवस्थित लेख तैयार करें।",
    "icon": "PenLine",
    "inputMode": "form",
    "keywords": [
      "blog",
      "article",
      "essay",
      "content",
      "draft"
    ]
  },
  {
    "slug": "grammar-checker",
    "studio": "writing",
    "group": "writing",
    "name": "Grammar Checker",
    "hiName": "व्याकरण जांचक",
    "shortDesc": "Spot spelling, punctuation, spacing, and passive-voice issues.",
    "hiShortDesc": "वर्तनी, विराम चिह्न और व्याकरण की गलतियाँ सुधारें।",
    "icon": "CheckCircle2",
    "inputMode": "text",
    "keywords": [
      "spelling",
      "proofread",
      "correct",
      "grammar"
    ]
  },
  {
    "slug": "word-counter",
    "studio": "writing",
    "group": "text",
    "name": "Word Counter",
    "hiName": "शब्द गिनती टूल",
    "shortDesc": "Count words, characters, sentences, paragraphs, and reading time.",
    "hiShortDesc": "शब्द, अक्षर, वाक्य और पढ़ने का समय तुरंत गिनें।",
    "icon": "Calculator",
    "inputMode": "text",
    "keywords": [
      "character",
      "length",
      "reading time",
      "count"
    ]
  },
  {
    "slug": "article-rewriter",
    "studio": "writing",
    "group": "writing",
    "name": "Article Rewriter",
    "hiName": "लेख पुनर्लेखक",
    "shortDesc": "Refresh full articles with varied phrasing and cleaner flow.",
    "hiShortDesc": "पूरे लेख को नए शब्दों और बेहतर प्रवाह में बदलें।",
    "icon": "BookOpen",
    "inputMode": "text",
    "keywords": [
      "spin",
      "rewrite",
      "blog",
      "content"
    ]
  },
  {
    "slug": "text-to-speech",
    "studio": "writing",
    "group": "writing",
    "name": "AI Text to Speech",
    "hiName": "एआई टेक्स्ट से आवाज़",
    "shortDesc": "Speak text with 6 voice styles, 10 languages, speed control, and browser audio export.",
    "hiShortDesc": "6 आवाज़ें, 10 भाषाएं, गति नियंत्रण और ऑडियो डाउनलोड के साथ टेक्स्ट सुनें।",
    "icon": "Volume2",
    "inputMode": "text",
    "keywords": [
      "tts",
      "ai voice",
      "speech",
      "audio",
      "mp3",
      "read aloud",
      "speak"
    ]
  },
  {
    "slug": "ai-detector",
    "studio": "writing",
    "group": "writing",
    "name": "AI Detector",
    "hiName": "एआई टेक्स्ट जांचक",
    "shortDesc": "Analyze sentence burstiness, repetition, and lexical patterns.",
    "hiShortDesc": "वाक्यों के पैटर्न और लिखावट की शैली की जांच करें।",
    "icon": "ScanSearch",
    "inputMode": "text",
    "keywords": [
      "detect",
      "burstiness",
      "human",
      "analysis"
    ]
  },
  {
    "slug": "backlink-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Backlink Checker",
    "hiName": "बैकलिंक जांचक",
    "shortDesc": "Extract and audit all internal, external, and nofollow links.",
    "hiShortDesc": "पेज के सभी बाहरी और भीतरी लिंक की जांच करें।",
    "icon": "Link2",
    "inputMode": "text",
    "keywords": [
      "links",
      "dofollow",
      "nofollow",
      "anchor",
      "seo"
    ]
  },
  {
    "slug": "keyword-density-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Keyword Density Checker",
    "hiName": "कीवर्ड घनत्व जांचक",
    "shortDesc": "Measure 1-word, 2-word, and 3-word keyword frequency percentages.",
    "hiShortDesc": "लेख में मुख्य शब्दों के उपयोग का प्रतिशत जानें।",
    "icon": "BarChart3",
    "inputMode": "text",
    "keywords": [
      "seo",
      "frequency",
      "ngram",
      "keywords"
    ]
  },
  {
    "slug": "meta-tag-generator",
    "studio": "writing",
    "group": "seo",
    "name": "Meta Tag Generator",
    "hiName": "मेटा टैग निर्माता",
    "shortDesc": "Create clean SEO meta, Open Graph, and Twitter card HTML tags.",
    "hiShortDesc": "वेबसाइट के लिए एसईओ और सोशल मेटा टैग बनाएँ।",
    "icon": "Code2",
    "inputMode": "form",
    "keywords": [
      "html",
      "og",
      "title",
      "description",
      "seo"
    ]
  },
  {
    "slug": "sitemap-generator",
    "studio": "writing",
    "group": "seo",
    "name": "Sitemap Generator",
    "hiName": "साइटमैप निर्माता",
    "shortDesc": "Build a standards-compliant sitemap.xml from your page URLs.",
    "hiShortDesc": "अपनी वेबसाइट के लिए सही एक्सएमएल साइटमैप बनाएँ।",
    "icon": "Network",
    "inputMode": "text",
    "keywords": [
      "xml",
      "google",
      "crawl",
      "sitemap"
    ]
  },
  {
    "slug": "robots-txt-generator",
    "studio": "writing",
    "group": "seo",
    "name": "Robots.txt Generator",
    "hiName": "रोबोट्स फ़ाइल निर्माता",
    "shortDesc": "Generate crawler rules and sitemap pointers for robots.txt.",
    "hiShortDesc": "सर्च इंजन के लिए साफ़ रोबोट्स फ़ाइल तैयार करें।",
    "icon": "Bot",
    "inputMode": "form",
    "keywords": [
      "crawler",
      "googlebot",
      "disallow",
      "robots"
    ]
  },
  {
    "slug": "seo-score-checker",
    "studio": "writing",
    "group": "seo",
    "name": "SEO Score Checker",
    "hiName": "एसईओ स्कोर जांचक",
    "shortDesc": "Audit title length, headings, keyword usage, and readability.",
    "hiShortDesc": "शीर्षक, हेडिंग और कीवर्ड के आधार पर एसईओ जांचें।",
    "icon": "Gauge",
    "inputMode": "form",
    "keywords": [
      "audit",
      "rank",
      "on-page",
      "score"
    ]
  },
  {
    "slug": "domain-authority-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Domain Authority Checker",
    "hiName": "डोमेन गुणवत्ता जांचक",
    "shortDesc": "Evaluate domain structure, HTTPS hygiene, TLD trust, and SEO signals.",
    "hiShortDesc": "डोमेन की संरचना, सुरक्षा और एसईओ संकेत जांचें।",
    "icon": "Globe",
    "inputMode": "form",
    "keywords": [
      "domain",
      "url",
      "authority",
      "trust",
      "seo"
    ]
  },
  {
    "slug": "youtube-title-generator",
    "studio": "writing",
    "group": "social",
    "name": "YouTube Title Generator",
    "hiName": "यूट्यूब शीर्षक निर्माता",
    "shortDesc": "Generate high-click YouTube video titles from your topic.",
    "hiShortDesc": "वीडियो के लिए आकर्षक यूट्यूब शीर्षक तैयार करें।",
    "icon": "Youtube",
    "inputMode": "form",
    "keywords": [
      "video",
      "headline",
      "ctr",
      "youtube"
    ]
  },
  {
    "slug": "hashtag-generator",
    "studio": "writing",
    "group": "social",
    "name": "Hashtag Generator",
    "hiName": "हैशटैग निर्माता",
    "shortDesc": "Create relevant broad and niche hashtags for social posts.",
    "hiShortDesc": "सोशल मीडिया पोस्ट के लिए सही हैशटैग बनाएँ।",
    "icon": "Hash",
    "inputMode": "form",
    "keywords": [
      "instagram",
      "tiktok",
      "youtube",
      "tags"
    ]
  },
  {
    "slug": "case-converter",
    "studio": "writing",
    "group": "text",
    "name": "Case Converter",
    "hiName": "अक्षर रूप बदलें",
    "shortDesc": "Convert text to UPPERCASE, lowercase, Title, camel, or snake case.",
    "hiShortDesc": "टेक्स्ट को बड़े, छोटे या शीर्षक अक्षरों में बदलें।",
    "icon": "CaseSensitive",
    "inputMode": "text",
    "keywords": [
      "uppercase",
      "lowercase",
      "title case",
      "camelCase"
    ]
  },
  {
    "slug": "lorem-ipsum-generator",
    "studio": "writing",
    "group": "writing",
    "name": "Lorem Ipsum Generator",
    "hiName": "नमूना टेक्स्ट निर्माता",
    "shortDesc": "Generate clean placeholder paragraphs, sentences, or words.",
    "hiShortDesc": "डिज़ाइन के लिए नमूना पैराग्राफ और शब्द बनाएँ।",
    "icon": "FileType",
    "inputMode": "form",
    "keywords": [
      "placeholder",
      "dummy",
      "text",
      "design"
    ]
  },
  {
    "slug": "password-generator",
    "studio": "writing",
    "group": "text",
    "name": "Password Generator",
    "hiName": "पासवर्ड निर्माता",
    "shortDesc": "Create cryptographically secure passwords with entropy rating.",
    "hiShortDesc": "तुरंत मज़बूत और सुरक्षित पासवर्ड तैयार करें।",
    "icon": "KeyRound",
    "inputMode": "form",
    "keywords": [
      "security",
      "random",
      "strong",
      "crypto"
    ]
  },
  {
    "slug": "text-summarizer",
    "studio": "writing",
    "group": "writing",
    "name": "Text Summarizer",
    "hiName": "टेक्स्ट सारांश टूल",
    "shortDesc": "Condense long articles into concise key sentences automatically.",
    "hiShortDesc": "लंबे लेखों और दस्तावेज़ों का छोटा और सटीक सारांश बनाएँ।",
    "icon": "ListChecks",
    "inputMode": "text",
    "keywords": [
      "summary",
      "condense",
      "tldr",
      "key points"
    ]
  },
  {
    "slug": "essay-writer",
    "studio": "writing",
    "group": "writing",
    "name": "Essay Writer",
    "hiName": "निबंध लेखक",
    "shortDesc": "Draft structured multi-paragraph essays with intro, body, and conclusion.",
    "hiShortDesc": "प्रस्तावना, मुख्य बिंदुओं और निष्कर्ष के साथ पूरा निबंध लिखें।",
    "icon": "FileText",
    "inputMode": "form",
    "keywords": [
      "essay",
      "academic",
      "outline",
      "draft"
    ]
  },
  {
    "slug": "email-writer",
    "studio": "writing",
    "group": "writing",
    "name": "Email Writer",
    "hiName": "ईमेल लेखक",
    "shortDesc": "Compose polished business, follow-up, or outreach emails fast.",
    "hiShortDesc": "कामकाजी या सामान्य बातचीत के लिए सटीक ईमेल तैयार करें।",
    "icon": "Mail",
    "inputMode": "form",
    "keywords": [
      "email",
      "subject",
      "outreach",
      "follow up"
    ]
  },
  {
    "slug": "caption-generator",
    "studio": "writing",
    "group": "writing",
    "name": "Caption Generator",
    "hiName": "कैप्शन निर्माता",
    "shortDesc": "Generate engaging captions for photos, reels, and campaigns.",
    "hiShortDesc": "तस्वीरों और पोस्ट के लिए आकर्षक कैप्शन तुरंत बनाएँ।",
    "icon": "MessageSquare",
    "inputMode": "form",
    "keywords": [
      "caption",
      "social",
      "post",
      "copywriting"
    ]
  },
  {
    "slug": "story-generator",
    "studio": "writing",
    "group": "writing",
    "name": "Story Generator",
    "hiName": "कहानी निर्माता",
    "shortDesc": "Create short creative stories from a prompt and narrative genre.",
    "hiShortDesc": "अपने विचार और शैली के अनुसार रोचक कहानी तैयार करें।",
    "icon": "BookOpen",
    "inputMode": "form",
    "keywords": [
      "story",
      "fiction",
      "creative",
      "narrative"
    ]
  },
  {
    "slug": "blog-ideas-generator",
    "studio": "writing",
    "group": "writing",
    "name": "Blog Ideas Generator",
    "hiName": "ब्लॉग विचार निर्माता",
    "shortDesc": "Brainstorm clickable blog titles and angles by search intent.",
    "hiShortDesc": "अपने विषय पर पढ़ने योग्य और लोकप्रिय ब्लॉग शीर्षक पाएँ।",
    "icon": "Lightbulb",
    "inputMode": "form",
    "keywords": [
      "blog",
      "topics",
      "headlines",
      "content ideas"
    ]
  },
  {
    "slug": "sentence-rewriter",
    "studio": "writing",
    "group": "writing",
    "name": "Sentence Rewriter",
    "hiName": "वाक्य पुनर्लेखक",
    "shortDesc": "Generate clear, formal, and natural variations for any sentence.",
    "hiShortDesc": "किसी भी वाक्य को नए और असरदार तरीकों से दोबारा लिखें।",
    "icon": "RefreshCw",
    "inputMode": "text",
    "keywords": [
      "sentence",
      "rephrase",
      "variations",
      "clarity"
    ]
  },
  {
    "slug": "paragraph-rewriter",
    "studio": "writing",
    "group": "writing",
    "name": "Paragraph Rewriter",
    "hiName": "पैराग्राफ पुनर्लेखक",
    "shortDesc": "Polish full paragraphs for better flow, variety, and readability.",
    "hiShortDesc": "पूरे पैराग्राफ की भाषा और प्रवाह को तुरंत बेहतर बनाएँ।",
    "icon": "PenLine",
    "inputMode": "text",
    "keywords": [
      "paragraph",
      "rewrite",
      "polish",
      "flow"
    ]
  },
  {
    "slug": "readability-checker",
    "studio": "writing",
    "group": "writing",
    "name": "Readability Checker",
    "hiName": "पठनीयता जांचक",
    "shortDesc": "Calculate Flesch Reading Ease, grade level, and sentence complexity.",
    "hiShortDesc": "टेक्स्ट पढ़ने में कितना आसान है, इसका स्तर और स्कोर जांचें।",
    "icon": "Calculator",
    "inputMode": "text",
    "keywords": [
      "flesch",
      "grade level",
      "readability",
      "clarity"
    ]
  },
  {
    "slug": "tone-checker",
    "studio": "writing",
    "group": "writing",
    "name": "Tone Checker",
    "hiName": "भाषा शैली जांचक",
    "shortDesc": "Detect formal, friendly, urgent, analytical, or persuasive tone cues.",
    "hiShortDesc": "अपने लेख की भावना और भाषा के लहजे की तुरंत जांच करें।",
    "icon": "SlidersHorizontal",
    "inputMode": "text",
    "keywords": [
      "sentiment",
      "tone",
      "voice",
      "writing style"
    ]
  },
  {
    "slug": "keyword-research-tool",
    "studio": "writing",
    "group": "seo",
    "name": "Keyword Research Tool",
    "hiName": "कीवर्ड खोज टूल",
    "shortDesc": "Discover long-tail, question, and buyer-intent keyword ideas.",
    "hiShortDesc": "एसईओ के लिए उपयोगी लॉन्ग-टेल और प्रश्न वाले कीवर्ड खोजें।",
    "icon": "Search",
    "inputMode": "form",
    "keywords": [
      "keywords",
      "long-tail",
      "seo research",
      "csv"
    ]
  },
  {
    "slug": "rank-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Rank Checker",
    "hiName": "रैंक जांचक",
    "shortDesc": "Audit URL keyword alignment, slug strength, and live reachability.",
    "hiShortDesc": "वेब पेज और कीवर्ड के तालमेल तथा लाइव पहुँच की जांच करें।",
    "icon": "TrendingUp",
    "inputMode": "form",
    "keywords": [
      "ranking",
      "serp",
      "url slug",
      "keyword check"
    ]
  },
  {
    "slug": "website-speed-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Website Speed Checker",
    "hiName": "वेबसाइट गति जांचक",
    "shortDesc": "Measure live round-trip response latency and payload hints.",
    "hiShortDesc": "किसी वेबसाइट के खुलने का समय और गति तुरंत जांचें।",
    "icon": "Gauge",
    "inputMode": "form",
    "keywords": [
      "speed",
      "ttfb",
      "latency",
      "performance"
    ]
  },
  {
    "slug": "broken-link-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Broken Link Checker",
    "hiName": "टूटे लिंक जांचक",
    "shortDesc": "Scan page HTML or URL lists for malformed, dead, or insecure links.",
    "hiShortDesc": "वेब पेज के खराब, गलत या टूटे हुए लिंक की पहचान करें।",
    "icon": "Unlink",
    "inputMode": "text",
    "keywords": [
      "404",
      "dead links",
      "audit",
      "href"
    ]
  },
  {
    "slug": "xml-sitemap-checker",
    "studio": "writing",
    "group": "seo",
    "name": "XML Sitemap Checker",
    "hiName": "एक्सएमएल साइटमैप जांचक",
    "shortDesc": "Validate sitemap.xml syntax, URLs, lastmod dates, and priority tags.",
    "hiShortDesc": "साइटमैप फ़ाइल की बनावट, तारीख और सभी यूआरएल की जांच करें।",
    "icon": "FileSpreadsheet",
    "inputMode": "text",
    "keywords": [
      "sitemap",
      "xml",
      "validator",
      "crawl"
    ]
  },
  {
    "slug": "google-serp-checker",
    "studio": "writing",
    "group": "seo",
    "name": "Google SERP Checker",
    "hiName": "गूगल खोज झलक जांचक",
    "shortDesc": "Preview title & description pixel width and search snippet truncation.",
    "hiShortDesc": "गूगल खोज में आपका शीर्षक और विवरण कैसा दिखेगा यह जांचें।",
    "icon": "Globe",
    "inputMode": "form",
    "keywords": [
      "serp",
      "snippet",
      "pixel width",
      "google preview"
    ]
  },
  {
    "slug": "page-speed-insights",
    "studio": "writing",
    "group": "seo",
    "name": "Page Speed Insights",
    "hiName": "पेज स्पीड विश्लेषण",
    "shortDesc": "Inspect HTML DOM weight, render-blocking scripts, and image lazy-loading.",
    "hiShortDesc": "पेज को धीमा करने वाले कोड, स्क्रिप्ट और इमेज की जांच करें।",
    "icon": "Activity",
    "inputMode": "text",
    "keywords": [
      "core web vitals",
      "dom",
      "lcp",
      "html audit"
    ]
  },
  {
    "slug": "mobile-friendly-test",
    "studio": "writing",
    "group": "seo",
    "name": "Mobile Friendly Test",
    "hiName": "मोबाइल अनुकूलता जांच",
    "shortDesc": "Verify viewport meta tags, responsive width rules, and font sizing.",
    "hiShortDesc": "जांचें कि आपका वेब पेज मोबाइल स्क्रीन के अनुकूल है या नहीं।",
    "icon": "Smartphone",
    "inputMode": "text",
    "keywords": [
      "mobile",
      "viewport",
      "responsive",
      "seo"
    ]
  },
  {
    "slug": "schema-generator",
    "studio": "writing",
    "group": "seo",
    "name": "Schema Generator",
    "hiName": "स्कीमा मार्कअप निर्माता",
    "shortDesc": "Generate valid JSON-LD structured data for Article, FAQ, Product & more.",
    "hiShortDesc": "गूगल रिच रिज़ल्ट के लिए सही JSON-LD स्कीमा कोड तैयार करें।",
    "icon": "Code2",
    "inputMode": "form",
    "keywords": [
      "json-ld",
      "structured data",
      "rich snippets",
      "schema"
    ]
  },
  {
    "slug": "open-graph-generator",
    "studio": "writing",
    "group": "seo",
    "name": "Open Graph Generator",
    "hiName": "ओपन ग्राफ टैग निर्माता",
    "shortDesc": "Build social share Open Graph & Twitter meta tags with preview.",
    "hiShortDesc": "सोशल मीडिया शेयर कार्ड के लिए ओपन ग्राफ मेटा टैग बनाएँ।",
    "icon": "Share2",
    "inputMode": "form",
    "keywords": [
      "og tags",
      "social share",
      "facebook",
      "twitter card"
    ]
  },
  {
    "slug": "remove-duplicate-lines",
    "studio": "writing",
    "group": "text",
    "name": "Remove Duplicate Lines",
    "hiName": "दोहरी पंक्तियाँ हटाएँ",
    "shortDesc": "Strip repeated lines cleanly while keeping original line order.",
    "hiShortDesc": "लिस्ट या टेक्स्ट में से एक जैसी दोहरी पंक्तियाँ तुरंत हटाएँ।",
    "icon": "Trash2",
    "inputMode": "text",
    "keywords": [
      "dedupe",
      "unique lines",
      "clean list",
      "remove"
    ]
  },
  {
    "slug": "sort-text-lines",
    "studio": "writing",
    "group": "text",
    "name": "Sort Text Lines",
    "hiName": "टेक्स्ट पंक्तियाँ क्रमबद्ध करें",
    "shortDesc": "Sort lines alphabetically, numerically, by length, or randomly.",
    "hiShortDesc": "पंक्तियों को अक्षर, संख्या या लंबाई के क्रम में सजाएँ।",
    "icon": "ArrowUpDown",
    "inputMode": "text",
    "keywords": [
      "sort",
      "alphabetical",
      "lines",
      "order"
    ]
  },
  {
    "slug": "reverse-text",
    "studio": "writing",
    "group": "text",
    "name": "Reverse Text",
    "hiName": "टेक्स्ट उल्टा करें",
    "shortDesc": "Flip characters, word order, or line order backwards in one click.",
    "hiShortDesc": "अक्षरों, शब्दों या पंक्तियों को एक क्लिक में उल्टे क्रम में लिखें।",
    "icon": "ArrowRightLeft",
    "inputMode": "text",
    "keywords": [
      "reverse",
      "flip",
      "backwards",
      "mirror"
    ]
  },
  {
    "slug": "random-word-generator",
    "studio": "writing",
    "group": "text",
    "name": "Random Word Generator",
    "hiName": "यादृच्छिक शब्द निर्माता",
    "shortDesc": "Pick cryptographically random words for naming, games, or prompts.",
    "hiShortDesc": "नाम, खेल या अभ्यास के लिए नए और अलग-अलग शब्द बनाएँ।",
    "icon": "Shuffle",
    "inputMode": "form",
    "keywords": [
      "random",
      "words",
      "brainstorm",
      "list"
    ]
  },
  {
    "slug": "fake-name-generator",
    "studio": "writing",
    "group": "text",
    "name": "Fake Name Generator",
    "hiName": "नमूना नाम निर्माता",
    "shortDesc": "Generate realistic sample names, usernames, and QA test emails.",
    "hiShortDesc": "सॉफ्टवेयर टेस्टिंग और फॉर्म के लिए नमूना नाम और ईमेल पाएँ।",
    "icon": "User",
    "inputMode": "form",
    "keywords": [
      "sample name",
      "test user",
      "persona",
      "qa"
    ]
  },
  {
    "slug": "fake-address-generator",
    "studio": "writing",
    "group": "text",
    "name": "Fake Address Generator",
    "hiName": "नमूना पता निर्माता",
    "shortDesc": "Create formatted test street addresses and postal codes for QA.",
    "hiShortDesc": "ऐप और फॉर्म टेस्टिंग के लिए नमूना पते और पिन कोड बनाएँ।",
    "icon": "MapPin",
    "inputMode": "form",
    "keywords": [
      "sample address",
      "postal",
      "qa data",
      "mockup"
    ]
  },
  {
    "slug": "text-to-binary",
    "studio": "writing",
    "group": "text",
    "name": "Text to Binary",
    "hiName": "टेक्स्ट से बाइनरी",
    "shortDesc": "Encode UTF-8 text and symbols into 8-bit binary code.",
    "hiShortDesc": "सामान्य टेक्स्ट को 0 और 1 के बाइनरी कोड में बदलें।",
    "icon": "Binary",
    "inputMode": "text",
    "keywords": [
      "binary",
      "utf8",
      "bits",
      "encode"
    ]
  },
  {
    "slug": "binary-to-text",
    "studio": "writing",
    "group": "text",
    "name": "Binary to Text",
    "hiName": "बाइनरी से टेक्स्ट",
    "shortDesc": "Decode 8-bit binary sequences cleanly back into readable text.",
    "hiShortDesc": "बाइनरी कोड को वापस पढ़ने योग्य टेक्स्ट में बदलें।",
    "icon": "Type",
    "inputMode": "text",
    "keywords": [
      "decode",
      "binary",
      "ascii",
      "utf8"
    ]
  },
  {
    "slug": "url-encoder",
    "studio": "writing",
    "group": "text",
    "name": "URL Encoder",
    "hiName": "यूआरएल एनकोडर",
    "shortDesc": "Safely percent-encode query strings and special URL characters.",
    "hiShortDesc": "वेब लिंक और विशेष अक्षरों को सुरक्षित यूआरएल रूप में बदलें।",
    "icon": "Link",
    "inputMode": "text",
    "keywords": [
      "percent encode",
      "uri",
      "query string",
      "escape"
    ]
  },
  {
    "slug": "url-decoder",
    "studio": "writing",
    "group": "text",
    "name": "URL Decoder",
    "hiName": "यूआरएल डिकोडर",
    "shortDesc": "Decode percent-encoded URLs and query parameters into clean text.",
    "hiShortDesc": "एनकोड किए गए वेब लिंक को वापस साफ़ टेक्स्ट में बदलें।",
    "icon": "Link2",
    "inputMode": "text",
    "keywords": [
      "decode uri",
      "unescape",
      "query params",
      "url"
    ]
  },
  {
    "slug": "youtube-thumbnail-downloader",
    "studio": "writing",
    "group": "social",
    "name": "YouTube Thumbnail Downloader",
    "hiName": "यूट्यूब थंबनेल डाउनलोडर",
    "shortDesc": "Preview and download HD, SD, and HQ thumbnails from any YouTube URL.",
    "hiShortDesc": "किसी भी यूट्यूब वीडियो की एचडी थंबनेल इमेज देखें और डाउनलोड करें।",
    "icon": "Youtube",
    "inputMode": "form",
    "keywords": [
      "youtube thumbnail",
      "hd image",
      "maxresdefault",
      "download"
    ]
  },
  {
    "slug": "youtube-description-generator",
    "studio": "writing",
    "group": "social",
    "name": "YouTube Description Generator",
    "hiName": "यूट्यूब विवरण निर्माता",
    "shortDesc": "Build SEO-structured video descriptions with chapters and links.",
    "hiShortDesc": "टाइमस्टैम्प और कीवर्ड के साथ यूट्यूब वीडियो का विवरण तैयार करें।",
    "icon": "FileText",
    "inputMode": "form",
    "keywords": [
      "youtube seo",
      "chapters",
      "video description",
      "creator"
    ]
  },
  {
    "slug": "youtube-tags-generator",
    "studio": "writing",
    "group": "social",
    "name": "YouTube Tags Generator",
    "hiName": "यूट्यूब टैग निर्माता",
    "shortDesc": "Create high-relevance YouTube tags fitted within 500 characters.",
    "hiShortDesc": "यूट्यूब वीडियो के लिए 500 अक्षर की सीमा में सटीक टैग बनाएँ।",
    "icon": "Tags",
    "inputMode": "form",
    "keywords": [
      "youtube tags",
      "video keywords",
      "seo tags",
      "channel"
    ]
  },
  {
    "slug": "instagram-caption-generator",
    "studio": "writing",
    "group": "social",
    "name": "Instagram Caption Generator",
    "hiName": "इंस्टाग्राम कैप्शन निर्माता",
    "shortDesc": "Generate scroll-stopping Instagram post and Reel captions with tags.",
    "hiShortDesc": "इंस्टाग्राम पोस्ट और रील के लिए आकर्षक कैप्शन और हैशटैग पाएँ।",
    "icon": "Instagram",
    "inputMode": "form",
    "keywords": [
      "instagram",
      "reels",
      "captions",
      "engagement"
    ]
  },
  {
    "slug": "tiktok-hashtag-generator",
    "studio": "writing",
    "group": "social",
    "name": "TikTok Hashtag Generator",
    "hiName": "टिकटॉक हैशटैग निर्माता",
    "shortDesc": "Generate niche and discovery hashtags for short-form video posts.",
    "hiShortDesc": "शॉर्ट वीडियो पोस्ट की पहुँच बढ़ाने के लिए सही हैशटैग बनाएँ।",
    "icon": "Hash",
    "inputMode": "form",
    "keywords": [
      "tiktok",
      "hashtags",
      "shorts",
      "viral"
    ]
  },
  {
    "slug": "twitter-character-counter",
    "studio": "writing",
    "group": "social",
    "name": "Twitter Character Counter",
    "hiName": "एक्स / ट्विटर अक्षर गिनती",
    "shortDesc": "Count weighted tweet characters, URLs, mentions, and auto-split threads.",
    "hiShortDesc": "ट्वीट के अक्षर, लिंक और थ्रेड के हिस्सों की सटीक गिनती करें।",
    "icon": "Twitter",
    "inputMode": "text",
    "keywords": [
      "twitter",
      "x",
      "280 chars",
      "thread splitter"
    ]
  },
  {
    "slug": "facebook-post-generator",
    "studio": "writing",
    "group": "social",
    "name": "Facebook Post Generator",
    "hiName": "फेसबुक पोस्ट निर्माता",
    "shortDesc": "Draft engaging community updates, offers, and discussion questions.",
    "hiShortDesc": "फेसबुक पेज और ग्रुप के लिए रोचक पोस्ट तुरंत तैयार करें।",
    "icon": "Facebook",
    "inputMode": "form",
    "keywords": [
      "facebook",
      "social post",
      "community",
      "page"
    ]
  },
  {
    "slug": "linkedin-post-generator",
    "studio": "writing",
    "group": "social",
    "name": "LinkedIn Post Generator",
    "hiName": "लिंक्डइन पोस्ट निर्माता",
    "shortDesc": "Write clean thought-leadership posts with hooks, bullets, and CTAs.",
    "hiShortDesc": "लिंक्डइन के लिए पेशेवर और प्रभावशाली पोस्ट तैयार करें।",
    "icon": "Linkedin",
    "inputMode": "form",
    "keywords": [
      "linkedin",
      "b2b",
      "professional",
      "career post"
    ]
  },
  {
    "slug": "bio-generator",
    "studio": "writing",
    "group": "social",
    "name": "Bio Generator",
    "hiName": "बायो निर्माता",
    "shortDesc": "Craft crisp profile bios for Instagram, X, TikTok, LinkedIn, and YouTube.",
    "hiShortDesc": "सभी सोशल मीडिया प्रोफाइल के लिए छोटा और दमदार बायो बनाएँ।",
    "icon": "AtSign",
    "inputMode": "form",
    "keywords": [
      "profile bio",
      "about me",
      "creator bio",
      "social"
    ]
  },
  {
    "slug": "qr-code-generator",
    "studio": "writing",
    "group": "social",
    "name": "QR Code Generator",
    "hiName": "क्यूआर कोड निर्माता",
    "shortDesc": "Create crisp high-resolution PNG QR codes for any link or text.",
    "hiShortDesc": "किसी भी लिंक या टेक्स्ट का हाई-क्वालिटी क्यूआर कोड तुरंत बनाएँ।",
    "icon": "QrCode",
    "inputMode": "form",
    "keywords": [
      "qr code",
      "barcode",
      "png download",
      "link qr"
    ]
  },
  {
    "slug": "image-to-prompts",
    "studio": "writing",
    "group": "writing",
    "name": "Image to Prompts",
    "hiName": "इमेज से प्रॉम्प्ट",
    "shortDesc": "Analyze image colors, lighting, and cues locally to build Midjourney, DALL-E, and SD prompts.",
    "hiShortDesc": "तस्वीर के रंग और स्टाइल से Midjourney, DALL-E और Stable Diffusion प्रॉम्प्ट बनाएँ।",
    "icon": "Wand2",
    "inputMode": "file",
    "accept": "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
    "keywords": [
      "image to prompt",
      "midjourney prompt",
      "dalle prompt",
      "stable diffusion",
      "color analysis"
    ]
  },
  {
    "slug": "age-calculator",
    "studio": "writing",
    "name": "Age Calculator",
    "hiName": "आयु कैलकुलेटर",
    "shortDesc": "Calculate precise age in years, months, days, total days, and next birthday countdown.",
    "hiShortDesc": "वर्षों, महीनों, दिनों, कुल दिनों और अगले जन्मदिन उल्टी गिनती में सटीक आयु की गणना करें।",
    "icon": "Calendar",
    "inputMode": "form",
    "keywords": [
      "age calculator",
      "date of birth calculator",
      "calculate age online"
    ]
  },
  {
    "slug": "emi-loan-calculator",
    "studio": "writing",
    "name": "EMI / Loan Calculator",
    "hiName": "ईएमआई / लोन कैलकुलेटर",
    "shortDesc": "Calculate monthly loan EMI, total interest payable, and amortization schedule instantly.",
    "hiShortDesc": "मासिक लोन EMI, देय कुल ब्याज और पुनर्भुगतान अनुसूची की तुरंत गणना करें।",
    "icon": "Calculator",
    "inputMode": "form",
    "keywords": [
      "emi calculator",
      "loan calculator",
      "monthly payment calculator"
    ]
  },
  {
    "slug": "bmi-calculator",
    "studio": "writing",
    "name": "BMI Calculator",
    "hiName": "बीएमआई कैलकुलेटर",
    "shortDesc": "Compute Body Mass Index (BMI) from height and weight with category status and color bar.",
    "hiShortDesc": "श्रेणी स्थिति और रंग बार के साथ ऊंचाई और वजन से बॉडी मास इंडेक्स (BMI) की गणना करें।",
    "icon": "Activity",
    "inputMode": "form",
    "keywords": [
      "bmi calculator",
      "body mass index",
      "weight status calculator"
    ]
  },
  {
    "slug": "percentage-calculator",
    "studio": "writing",
    "name": "Percentage Calculator",
    "hiName": "प्रतिशत कैलकुलेटर",
    "shortDesc": "Calculate X% of Y, X is what % of Y, and percentage increase or decrease instantly.",
    "hiShortDesc": "X का Y% कितना है, X, Y का कितना प्रतिशत है, और प्रतिशत वृद्धि या कमी की गणना करें।",
    "icon": "Percent",
    "inputMode": "form",
    "keywords": [
      "percentage calculator",
      "calc percent",
      "increase decrease calculator"
    ]
  },
  {
    "slug": "date-calculator",
    "studio": "writing",
    "name": "Date Calculator",
    "hiName": "दिनांक कैलकुलेटर",
    "shortDesc": "Find days between two dates, working days (excluding Sundays), weeks, and months.",
    "hiShortDesc": "दो तारीखों के बीच दिन, कार्य दिवस (रविवार को छोड़कर), सप्ताह और महीने खोजें।",
    "icon": "CalendarDays",
    "inputMode": "form",
    "keywords": [
      "date calculator",
      "days between dates",
      "business days calculator"
    ]
  },
  {
    "slug": "gst-tax-calculator",
    "studio": "writing",
    "name": "GST / Tax Calculator",
    "hiName": "GST / कर कैलकुलेटर",
    "shortDesc": "Compute price without GST, GST amount, and gross total price across 5%, 12%, 18%, and 28% slabs.",
    "hiShortDesc": "5%, 12%, 18% और 28% स्लैब पर बिना GST मूल्य, GST राशि और कुल मूल्य की गणना करें।",
    "icon": "DollarSign",
    "inputMode": "form",
    "keywords": [
      "gst calculator",
      "tax calculator",
      "goods and services tax"
    ]
  },
  {
    "slug": "barcode-generator",
    "studio": "writing",
    "name": "Barcode Generator",
    "hiName": "बारकोड जेनरेटर",
    "shortDesc": "Generate Code128 barcodes from product codes and numbers with instant PNG download.",
    "hiShortDesc": "तत्काल PNG डाउनलोड के साथ उत्पाद कोड और नंबरों से Code128 बारकोड जेनरेट करें।",
    "icon": "Barcode",
    "inputMode": "text",
    "keywords": [
      "barcode generator",
      "code128 barcode",
      "product barcode maker"
    ]
  },
  {
    "slug": "url-shortener-display",
    "studio": "writing",
    "name": "URL Shortener Display",
    "hiName": "यूआरएल शॉर्टener डिस्प्ले",
    "shortDesc": "Generate clean custom short link displays and tracking slugs instantly in browser.",
    "hiShortDesc": "ब्राउज़र में तुरंत साफ़ कस्टम शॉर्ट लिंक डिस्प्ले और ट्रैकिंग स्लग जेनरेट करें।",
    "icon": "Link",
    "inputMode": "text",
    "keywords": [
      "url shortener",
      "link shortener display",
      "short link creator"
    ]
  },
  {
    "slug": "paraphraser-rewriter",
    "studio": "writing",
    "name": "Paraphraser / Rewriter Pro",
    "hiName": "पैराफ्रेज़र / रीराइटर प्रो",
    "shortDesc": "Rewrite sentences and paragraphs with synonym tuning across simple, formal, and creative modes.",
    "hiShortDesc": "साधारण, औपचारिक और रचनात्मक मोड में पर्याय ट्यूनिंग के साथ वाक्यों और पैराग्राफ को फिर से लिखें।",
    "icon": "RefreshCw",
    "inputMode": "text",
    "keywords": [
      "paraphraser",
      "rewriter tool",
      "sentence rephraser"
    ]
  },
  {
    "slug": "summarizer",
    "studio": "writing",
    "name": "AI Summarizer",
    "hiName": "AI समराइज़र",
    "shortDesc": "Condense long articles and documents into concise key takeaway summaries.",
    "hiShortDesc": "लंबे लेखों और दस्तावेजों को संक्षिप्त मुख्य सारांश में संघनन करें।",
    "icon": "FileText",
    "inputMode": "text",
    "keywords": [
      "summarizer",
      "text summary generator",
      "article condenser"
    ]
  },
  {
    "slug": "translator-pro",
    "studio": "writing",
    "name": "Translator Pro (40 Languages)",
    "hiName": "अनुवादक प्रो (40 भाषाएँ)",
    "shortDesc": "Translate text instantly between English, Hindi, Spanish, French, and 36 other world languages.",
    "hiShortDesc": "अंग्रेजी, हिंदी, स्पेनिश, फ्रांसीसी और 36 अन्य विश्व भाषाओं के बीच तुरंत पाठ का अनुवाद करें।",
    "icon": "Languages",
    "inputMode": "text",
    "keywords": [
      "translator pro",
      "multilingual translator",
      "instant language translation"
    ]
  },
  {
    "slug": "ai-detector-estimate",
    "studio": "writing",
    "name": "AI Content Detector (Estimate)",
    "hiName": "AI सामग्री डिटेक्टर (अनुमान)",
    "shortDesc": "Analyze text structure, repetition, and perplexity to estimate AI generation probability.",
    "hiShortDesc": "AI जनरेशन संभावना का अनुमान लगाने के लिए पाठ संरचना, पुनरावृत्ति और उलझन का विश्लेषण करें।",
    "icon": "ShieldAlert",
    "inputMode": "text",
    "keywords": [
      "ai content detector",
      "check ai text",
      "human vs ai score"
    ]
  },
  {
    "slug": "essay-letter-writer",
    "studio": "writing",
    "name": "Essay & Letter Writer",
    "hiName": "निबंध और पत्र लेखक",
    "shortDesc": "Generate structured essays, cover letters, leave letters, and professional emails instantly.",
    "hiShortDesc": "संरचित निबंध, कवर लेटर, अवकाश पत्र और पेशेवर ईमेल तुरंत जेनरेट करें।",
    "icon": "PenTool",
    "inputMode": "form",
    "keywords": [
      "essay writer",
      "letter generator",
      "professional email creator"
    ]
  },
  {
    "slug": "youtube-channel-id-finder",
    "studio": "writing",
    "name": "YouTube Channel ID Finder",
    "hiName": "यूट्यूब चैनल आईडी फाइंडर",
    "shortDesc": "Extract channel ID, handle, and clean channel link from any YouTube channel URL.",
    "hiShortDesc": "किसी भी यूट्यूब चैनल यूआरएल से चैनल आईडी, हैंडल और साफ़ चैनल लिंक निकालें।",
    "icon": "Tv",
    "inputMode": "text",
    "keywords": [
      "youtube channel id",
      "find youtube channel id",
      "channel handle finder"
    ]
  },
  {
    "slug": "video-duration-calculator",
    "studio": "writing",
    "name": "Video Duration Calculator",
    "hiName": "वीडियो अवधि कैलकुलेटर",
    "shortDesc": "Estimate file size and upload time across 10Mbps / 50Mbps networks for any video length and resolution.",
    "hiShortDesc": "किसी भी वीडियो लंबाई और रिज़ॉल्यूशन के लिए 10Mbps / 50Mbps नेटवर्क पर फ़ाइल आकार और अपलोड समय का अनुमान लगाएँ।",
    "icon": "Clock",
    "inputMode": "form",
    "keywords": [
      "video duration calculator",
      "video file size calculator",
      "upload time calculator"
    ]
  },
  {
    "slug": "instagram-bio-generator",
    "studio": "writing",
    "name": "Instagram Bio Generator",
    "hiName": "इंस्टाग्राम बायो जेनरेटर",
    "shortDesc": "Generate professional and catchy Instagram bios with emojis and line breaks instantly.",
    "hiShortDesc": "इमोजी और लाइन ब्रेक के साथ पेशेवर और आकर्षक इंस्टाग्राम बायो तुरंत जेनरेट करें।",
    "icon": "Smile",
    "inputMode": "text",
    "keywords": [
      "instagram bio generator",
      "insta bio ideas",
      "profile bio maker"
    ]
  },
  {
    "slug": "username-generator",
    "studio": "writing",
    "name": "Username Generator",
    "hiName": "यूजरनेम जेनरेटर",
    "shortDesc": "Generate 20 unique social media usernames with numbers, underscores, and dots.",
    "hiShortDesc": "संख्याओं, अंडरस्कोर और डॉट्स के साथ 20 अद्वितीय सोशल मीडिया यूजरनेम जेनरेट करें।",
    "icon": "UserCheck",
    "inputMode": "text",
    "keywords": [
      "username generator",
      "instagram username ideas",
      "cool handles"
    ]
  },
  {
    "slug": "stylish-font-generator",
    "studio": "writing",
    "name": "Stylish Font Generator",
    "hiName": "स्टाइलिश फ़ॉन्ट जेनरेटर",
    "shortDesc": "Transform normal text into 20 stylish unicode fonts (bold, italic, cursive, bubble, upside down).",
    "hiShortDesc": "सामान्य पाठ को 20 स्टाइलिश यूनिकोड फ़ॉन्ट में बदलें (बोल्ड, इटैलिक, कर्सिव, बबल)।",
    "icon": "Type",
    "inputMode": "text",
    "keywords": [
      "stylish font generator",
      "fancy text maker",
      "unicode text generator"
    ]
  },
  {
    "slug": "emoji-picker-copy",
    "studio": "writing",
    "name": "Emoji Picker + Copy",
    "hiName": "इमोजी पिकर + कॉपी",
    "shortDesc": "Search and copy emojis instantly by word keyword (love, fire, cricket, etc.).",
    "hiShortDesc": "शब्द कीवर्ड (प्यार, आग, क्रिकेट, आदि) द्वारा तुरंत इमोजी खोजें और कॉपी करें।",
    "icon": "SmilePlus",
    "inputMode": "text",
    "keywords": [
      "emoji picker",
      "copy emojis online",
      "emoji search tool"
    ]
  },
  {
    "slug": "follower-growth-calculator",
    "studio": "writing",
    "name": "Follower Growth Calculator",
    "hiName": "फॉलोवर ग्रोथ कैलकुलेटर",
    "shortDesc": "Project social media follower growth after 30, 90, and 365 days based on daily acquisition rate.",
    "hiShortDesc": "दैनिक प्राप्ति दर के आधार पर 30, 90 और 365 दिनों के बाद सोशल मीडिया फॉलोवर वृद्धि का अनुमान लगाएँ।",
    "icon": "TrendingUp",
    "inputMode": "form",
    "keywords": [
      "follower growth calculator",
      "social media analytics",
      "follower projection"
    ]
  },
  {
    "slug": "base64-encoder-decoder",
    "studio": "writing",
    "name": "Base64 Encoder / Decoder",
    "hiName": "Base64 एनकोडर / डिकोडर",
    "shortDesc": "Encode text to Base64 format or decode Base64 back to plain text instantly.",
    "hiShortDesc": "पाठ को Base64 फॉर्मेट में एन्कोड करें या Base64 को तुरंत सादे पाठ में डिकोड करें।",
    "icon": "Code",
    "inputMode": "text",
    "keywords": [
      "base64 encoder",
      "base64 decoder",
      "encode decode string"
    ]
  },
  {
    "slug": "html-minifier",
    "studio": "writing",
    "name": "HTML Minifier",
    "hiName": "HTML मिनिफ़ायर",
    "shortDesc": "Remove whitespace and compress HTML code with original vs compressed size comparison.",
    "hiShortDesc": "मूल बनाम संपीड़ित आकार तुलना के साथ सफेद स्थान हटाएं और HTML कोड को संपीड़ित करें।",
    "icon": "FileCode",
    "inputMode": "text",
    "keywords": [
      "html minifier",
      "compress html",
      "minify html code"
    ]
  },
  {
    "slug": "css-minifier",
    "studio": "writing",
    "name": "CSS Minifier",
    "hiName": "CSS मिनिफ़ायर",
    "shortDesc": "Compress CSS stylesheets by removing comments, tabs, and unnecessary spacing.",
    "hiShortDesc": "टिप्पणियों, टैब और अनावश्यक रिक्ति को हटाकर CSS स्टाइलशीट को संपीड़ित करें।",
    "icon": "FileCode",
    "inputMode": "text",
    "keywords": [
      "css minifier",
      "compress css",
      "stylesheet optimizer"
    ]
  },
  {
    "slug": "js-minifier",
    "studio": "writing",
    "name": "JavaScript Minifier",
    "hiName": "जावास्क्रिप्ट मिनिफ़ायर",
    "shortDesc": "Minify JavaScript scripts by stripping whitespace and comments safely in browser.",
    "hiShortDesc": "ब्राउज़र में सुरक्षित रूप से सफेद स्थान और टिप्पणियों को हटाकर जावास्क्रिप्ट को मिनिफ़ाई करें।",
    "icon": "FileCode",
    "inputMode": "text",
    "keywords": [
      "js minifier",
      "javascript compressor",
      "minify script"
    ]
  },
  {
    "slug": "password-strength-uuid-generator",
    "studio": "writing",
    "name": "Password Strength & UUID Generator",
    "hiName": "पासवर्ड स्ट्रेंथ और UUID जेनरेटर",
    "shortDesc": "Test password security strength and generate cryptographic v4 UUIDs instantly.",
    "hiShortDesc": "पासवर्ड सुरक्षा शक्ति का परीक्षण करें और तुरंत क्रिप्टोग्राफिक v4 UUID जेनरेट करें।",
    "icon": "Key",
    "inputMode": "text",
    "keywords": [
      "password strength checker",
      "uuid generator",
      "secure v4 uuid"
    ]
  },
  {
    "slug": "stopwatch-online",
    "studio": "writing",
    "name": "Stopwatch Online",
    "hiName": "स्टॉपवॉच ऑनलाइन",
    "shortDesc": "High precision browser stopwatch with start, pause, reset, and lap split recording.",
    "hiShortDesc": "प्रारंभ, विराम, रीसेट और लैप स्लट रिकॉर्डिंग के साथ उच्च परिशुद्धता ब्राउज़र स्टॉपवॉच।",
    "icon": "Timer",
    "inputMode": "text",
    "keywords": [
      "stopwatch online",
      "browser timer",
      "lap stopwatch"
    ]
  },
  {
    "slug": "countdown-timer-tool",
    "studio": "writing",
    "name": "Countdown Timer",
    "hiName": "काउंटडाउन टाइमर",
    "shortDesc": "Set a future date and time for live countdown with days, hours, minutes, and sound alarm.",
    "hiShortDesc": "दिन, घंटे, मिनट और ध्वनि अलार्म के साथ लाइव उल्टी गिनती के लिए भविष्य की तारीख और समय सेट करें।",
    "icon": "Hourglass",
    "inputMode": "form",
    "keywords": [
      "countdown timer",
      "timer with alarm",
      "countdown clock"
    ]
  },
  {
    "slug": "world-clock-tool",
    "studio": "writing",
    "name": "World Clock",
    "hiName": "वर्ल्ड क्लॉक",
    "shortDesc": "Live world clock showing current time across major global financial and tech hubs.",
    "hiShortDesc": "प्रमुख वैश्विक वित्तीय और तकनीकी केंद्रों में वर्तमान समय दिखाने वाली लाइव वर्ल्ड क्लॉक।",
    "icon": "Globe",
    "inputMode": "text",
    "keywords": [
      "world clock",
      "global time zones",
      "time in major cities"
    ]
  },
  {
    "slug": "alarm-clock-tool",
    "studio": "writing",
    "name": "Alarm Clock Online",
    "hiName": "अलार्म क्लॉक ऑनलाइन",
    "shortDesc": "Set browser alarms with custom alert messages and sound notification.",
    "hiShortDesc": "कस्टम अलर्ट संदेश और ध्वनि अधिसूचना के साथ ब्राउज़र अलार्म सेट करें।",
    "icon": "Bell",
    "inputMode": "form",
    "keywords": [
      "alarm clock online",
      "browser alarm",
      "wake up timer"
    ]
  },
  {
    "slug": "pomodoro-timer-tool",
    "studio": "writing",
    "name": "Pomodoro Timer",
    "hiName": "पोमोडोरो टाइमर",
    "shortDesc": "Boost productivity with 25-minute focus and 5-minute break Pomodoro work cycles.",
    "hiShortDesc": "25 मिनट फोकस और 5 मिनट ब्रेक पोमोडोरो वर्क साइकिल के साथ उत्पादकता बढ़ाएँ।",
    "icon": "Coffee",
    "inputMode": "text",
    "keywords": [
      "pomodoro timer",
      "focus timer 25 5",
      "study productivity clock"
    ]
  },
  {
    "slug": "random-name-number-picker",
    "studio": "writing",
    "name": "Random Name & Number Picker",
    "hiName": "रैंडम नाम और नंबर पिकर",
    "shortDesc": "Pick a random winner from a list of names or draw a number from a custom range with animation.",
    "hiShortDesc": "नामों की सूची से एक यादृच्छिक विजेता चुनें या एनीमेशन के साथ कस्टम रेंज से नंबर निकालें।",
    "icon": "Shuffle",
    "inputMode": "form",
    "keywords": [
      "random name picker",
      "number picker wheel",
      "giveaway winner generator"
    ]
  },
  {
    "slug": "love-calculator",
    "studio": "writing",
    "name": "Love Calculator",
    "hiName": "लव कैलकुलेटर",
    "shortDesc": "Calculate love match percentage between two names with heart animation and funny messages.",
    "hiShortDesc": "हार्ट एनिमेशन और मज़ेदार संदेशों के साथ दो नामों के बीच प्रेम मिलान प्रतिशत की गणना करें।",
    "icon": "Heart",
    "inputMode": "form",
    "keywords": [
      "love calculator",
      "love percentage test",
      "name match calculator"
    ]
  },
  {
    "slug": "calorie-calculator",
    "studio": "writing",
    "name": "Calorie Calculator",
    "hiName": "कैलोरी कैलकुलेटर",
    "shortDesc": "Estimate daily calorie requirements for weight loss, maintenance, or muscle gain.",
    "hiShortDesc": "वजन घटाने, रखरखाव या मांसपेशियों को बढ़ाने के लिए दैनिक कैलोरी आवश्यकताओं का अनुमान लगाएँ।",
    "icon": "Activity",
    "inputMode": "form",
    "keywords": [
      "calorie calculator",
      "daily calorie needs",
      "bmr calorie calculator"
    ]
  },
  {
    "slug": "water-intake-calculator",
    "studio": "writing",
    "name": "Water Intake Calculator",
    "hiName": "पानी का सेवन कैलकुलेटर",
    "shortDesc": "Compute daily water intake in litres and glasses based on weight and physical activity.",
    "hiShortDesc": "वजन और शारीरिक गतिविधि के आधार पर लीटर और गिलास में दैनिक पानी के सेवन की गणना करें।",
    "icon": "Droplet",
    "inputMode": "form",
    "keywords": [
      "water intake calculator",
      "daily hydration calculator",
      "water cups calculator"
    ]
  },
  {
    "slug": "sleep-calculator",
    "studio": "writing",
    "name": "Sleep Calculator",
    "hiName": "नींद कैलकुलेटर",
    "shortDesc": "Calculate optimal sleep cycles of 90 minutes for wake-up or bedtimes.",
    "hiShortDesc": "जागने या सोने के समय के लिए 90 मिनट के इष्टतम नींद चक्र की गणना करें।",
    "icon": "Moon",
    "inputMode": "form",
    "keywords": [
      "sleep calculator",
      "sleep cycle calculator",
      "bedtime calculator"
    ]
  },
  {
    "slug": "pregnancy-due-date-calculator",
    "studio": "writing",
    "name": "Pregnancy Due Date Calculator",
    "hiName": "गर्भावस्था नियत तारीख कैलकुलेटर",
    "shortDesc": "Estimate delivery due date, current pregnancy week, trimester, and baby size fruit comparison.",
    "hiShortDesc": "प्रसव नियत तारीख, वर्तमान गर्भावस्था सप्ताह, तिमाही और बच्चे के आकार की फल तुलना का अनुमान लगाएँ।",
    "icon": "Baby",
    "inputMode": "form",
    "keywords": [
      "pregnancy due date calculator",
      "baby due date",
      "pregnancy week counter"
    ]
  },
  {
    "slug": "blood-group-compatibility",
    "studio": "writing",
    "name": "Blood Group Compatibility",
    "hiName": "ब्लड ग्रुप संगतता",
    "shortDesc": "Check blood type donation and receiving compatibility across ABO and Rh factors.",
    "hiShortDesc": "ABO और Rh कारकों में रक्त प्रकार दान और प्राप्त करने की संगतता की जाँच करें।",
    "icon": "HeartPulse",
    "inputMode": "form",
    "keywords": [
      "blood group compatibility",
      "blood donor chart",
      "blood type match"
    ]
  },
  {
    "slug": "sip-calculator",
    "studio": "writing",
    "name": "SIP Calculator",
    "hiName": "SIP कैलकुलेटर",
    "shortDesc": "Calculate mutual fund SIP returns, total invested capital, wealth gain, and maturity value.",
    "hiShortDesc": "म्यूचुअल फंड SIP रिटर्न, कुल निवेशित पूंजी, धन लाभ और परिपक्वता मूल्य की गणना करें।",
    "icon": "TrendingUp",
    "inputMode": "form",
    "keywords": [
      "sip calculator",
      "mutual fund return calculator",
      "investment calculator"
    ]
  },
  {
    "slug": "fd-calculator",
    "studio": "writing",
    "name": "FD Calculator",
    "hiName": "FD कैलकुलेटर",
    "shortDesc": "Calculate Fixed Deposit (FD) maturity amount and total interest earned.",
    "hiShortDesc": "सावधि जमा (FD) परिपक्वता राशि और अर्जित कुल ब्याज की गणना करें।",
    "icon": "Lock",
    "inputMode": "form",
    "keywords": [
      "fd calculator",
      "fixed deposit calculator",
      "bank interest calculator"
    ]
  }
];
