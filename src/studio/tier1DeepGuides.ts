import type { LangCode } from './i18n';
import type { ToolFaqItem } from './toolSeo';
import type { EditorialGuideSection } from './tier1FinanceSeo';

export type Tier1SeoLocale = 'en' | 'uk' | 'de' | 'fr' | 'ja';

export interface Tier1WorkedExample {
  regionLabel: string;
  scenarioTitle: string;
  inputsSummary: string;
  resultHighlight: string;
  breakdownNote: string;
}

export interface Tier1ComparisonRow {
  country: string;
  standardRule: string;
  authorityOrId: string;
  benchmark2026: string;
}

export interface Tier1ComparisonTable {
  heading: string;
  subtitle: string;
  columns: [string, string, string, string];
  rows: Tier1ComparisonRow[];
}

export interface Tier1DeepEntry {
  examplesHeading: string;
  workedExamples: Tier1WorkedExample[];
  comparisonTable: Tier1ComparisonTable;
  fifthFaq: ToolFaqItem;
}

export interface FreelanceTier1SeoEntry {
  title: string;
  h1: string;
  description: string;
  editorialIntro: string;
  guideTitle: string;
  guideSections: EditorialGuideSection[];
  faqs: [ToolFaqItem, ToolFaqItem, ToolFaqItem, ToolFaqItem, ToolFaqItem];
}

export const TIER1_HIGH_VALUE_8_SLUGS = [
  'emi-loan-calculator',
  'sip-calculator',
  'salary-calculator',
  'invoice-generator-global',
  'salary-slip-generator',
  'global-tax-id-checker',
  'gst-tax-calculator',
  'freelance-rate-calculator',
] as const;

export const FREELANCE_RATE_TIER1_SEO: Record<Tier1SeoLocale, FreelanceTier1SeoEntry> = {
  en: {
    title: 'Free Freelance Hourly Rate & Profit Margin Calculator (USD, GBP, EUR — No Signup)',
    h1: 'Free Freelance Hourly Rate, Day Rate & Agency Profit Margin Calculator',
    description:
      'Calculate profitable freelance hourly rates, 8-hour day rates, project quotes, and agency profit margin vs. markup % in USD, GBP, EUR, and JPY. 100% browser-side, zero signup.',
    editorialIntro:
      'Price B2B consulting retainers and agency projects accurately across US ($), UK (£), Germany (€), France (€), and Japan (¥) by combining target take-home income, overhead costs, tax reserves, billable hours, and project profit margin.',
    guideTitle: 'How to Price Freelance Consulting & Agency Projects for Healthy Profit Margins',
    guideSections: [
      {
        heading: 'Billable Utilization & Tax Reserve Formula',
        body: 'Independent consultants rarely bill 2,080 hours per year because proposals, admin, accounting, and paid time off consume 30%–45% of working days. Dividing required gross billing ((Target Take-Home + Annual Overhead) / (1 − Tax Rate)) by realistic annual billable hours (typically 1,100–1,400 hours) prevents chronic underpricing.',
      },
      {
        heading: 'Profit Margin % vs. Markup % Explained',
        body: 'Profit Margin measures profit as a percentage of final client revenue ((Price − Direct Cost) / Price), whereas Markup measures profit as a percentage added on top of direct cost ((Price − Direct Cost) / Direct Cost). A 40% gross margin requires a 66.7% markup on subcontractor or delivery costs—confusing the two erodes agency profitability.',
      },
      {
        heading: 'Regional B2B Rate & Tax Norms (US, UK, Germany, France, Japan)',
        body: 'In the US ($ USD), solo consultants budget 25%–32% for federal/state tax plus 15.3% SECA self-employment tax. In the UK (£ GBP), day-rate contractors outside IR35 account for Corporation Tax, dividend taxes, and VAT registration above £90,000. In Germany (€ EUR), Freiberufler factor in Einkommensteuer and 19% MwSt. In France (€ EUR), micro-entrepreneurs and SASU consultants track URSSAF cotisations alongside 20% TVA. In Japan (¥ JPY), Kojin Jigyo freelancers include consumption tax (10%) and T-Number invoicing.',
      },
      {
        heading: '100% Browser-Side Privacy Guarantee',
        body: '100% browser-side calculation — zero financial data uploaded. Your salary goal, subcontractor costs, markup % and project quotes stay strictly inside your own browser tab.',
      },
    ],
    faqs: [
      {
        question: 'How do I calculate my minimum freelance hourly rate?',
        answer: 'Add desired annual take-home salary and annual business overhead, divide by (1 − estimated tax rate) to find required gross billing, then divide by realistic billable hours per year (for example 1,200 hours).',
      },
      {
        question: 'What is the difference between Profit Margin % and Markup %?',
        answer: 'Profit Margin is Profit ÷ Client Price, while Markup is Profit ÷ Delivery Cost. For example, billing $3,500 on $2,100 cost gives $1,400 profit—which is a 40.0% gross margin and a 66.7% markup.',
      },
      {
        question: 'Can I switch currency presets between USD, GBP, EUR, and JPY?',
        answer: 'Yes. Select US ($ USD), UK (£ GBP), Germany (€ EUR), France (€ EUR), or Japan (¥ JPY) at the top to load localized defaults and currency formatting.',
      },
      {
        question: 'What is a healthy B2B agency or consulting project profit margin?',
        answer: 'High-performing boutique agencies and senior consultants typically target 35% to 55% gross project margin after direct labor and contractor costs to cover sales, admin, and non-billable weeks.',
      },
      {
        question: 'Is this freelance rate and profit margin calculator free without signup?',
        answer: 'Yes. All hourly, daily, project quote, and profit margin calculations run 100% client-side in your browser with instant TXT export and zero signup.',
      },
    ],
  },
  uk: {
    title: 'Free UK Contractor Day Rate, Hourly Rate & Profit Margin Calculator (£ GBP)',
    h1: 'Free UK Contractor Day Rate, Freelance Hourly & Profit Margin Calculator',
    description:
      'Calculate UK contractor day rates (£ GBP), outside-IR35 hourly consulting rates, and agency profit margin vs. markup % instantly in your browser. Zero signup.',
    editorialIntro:
      'Convert your target UK net take-home pay, limited company expenses, tax reserve, and billable days into competitive £ GBP contractor day rates and profitable project quotes.',
    guideTitle: 'Pricing UK Freelance Contracts, Outside-IR35 Day Rates & Agency Margins',
    guideSections: [
      {
        heading: 'Converting Target Salary into a UK Contractor Day Rate',
        body: 'UK IT, design, and finance contractors typically work 210–230 billable days (roughly 1,680–1,840 hours) per year after bank holidays and annual leave. Dividing gross required revenue (after Corporation Tax, employer NI/pension, and accountancy overhead) by realistic billable hours produces a sustainable £ GBP hourly and 8-hour day rate.',
      },
      {
        heading: 'Gross Margin vs. Markup for UK Agencies',
        body: 'When quoting fixed-price £ GBP retainers using associate contractors, price off Target Gross Margin rather than cost-plus guesswork. A 40% gross margin (£1,400 profit on a £3,500 engagement) requires a 66.7% markup over £2,100 direct delivery cost.',
      },
      {
        heading: 'UK VAT & IR35 Pricing Considerations',
        body: 'Quote B2B day rates exclusive of 20% UK VAT when VAT-registered, and apply higher contingency buffers for inside-IR35 umbrella contracts where employer NI and apprenticeship levy reduce net take-home.',
      },
      {
        heading: '100% Browser-Side Privacy Guarantee',
        body: '100% browser-side calculation — zero financial data uploaded. All £ GBP contractor rates and agency margin breakdowns stay strictly on your own device.',
      },
    ],
    faqs: [
      {
        question: 'How do I convert an annual UK salary target into a contractor day rate?',
        answer: 'Enter your target annual £ GBP income, business overhead, estimated tax %, and billable hours per year (e.g. 1,500 hours). The tool outputs your exact hourly and 8-hour day rate immediately.',
      },
      {
        question: 'Does the calculator include Profit Margin % and Markup %?',
        answer: 'Yes. Enter your project price and direct delivery cost in the Profit Margin & Markup panel to see net profit, gross margin %, and markup % live.',
      },
      {
        question: 'Should UK contractor quotes include 20% VAT in the day rate?',
        answer: 'Standard UK B2B quotes state the net day rate (e.g., £550/day + VAT) and add 20% VAT on the final HMRC VAT invoice.',
      },
      {
        question: 'What margin should UK digital agencies target on fixed-scope projects?',
        answer: 'Most profitable UK agencies aim for 35%–50% gross margin after subcontractor and direct staff time.',
      },
      {
        question: 'Can I download my UK contractor rate breakdown without creating an account?',
        answer: 'Yes. Copy or download the full £ GBP breakdown as a clean .txt report with zero registration.',
      },
    ],
  },
  de: {
    title: 'Stundensatz-Rechner Freelancer & Gewinnmarge Kostenlos (€ EUR — Ohne Anmeldung)',
    h1: 'Stundensatz-Rechner Freelancer, Tagessatz & Gewinnmarge (€ EUR)',
    description:
      'Berechnen Sie Stundensatz, 8-Stunden-Tagessatz, Projektpreis, Gewinnmarge (%) und Aufschlag (%) als Freiberufler oder Agentur in € EUR — kostenlos und ohne Anmeldung.',
    editorialIntro:
      'Kalkulieren Sie realistische B2B-Stundensätze, Tagessätze und Agentur-Deckungsbeiträge auf Basis von Wunschnettoeinkommen, Betriebskosten, Steuerreserve und fakturierbaren Stunden pro Jahr.',
    guideTitle: 'Stundensatz, Tagessatz & Agentur-Marge für Freiberufler richtig kalkulieren',
    guideSections: [
      {
        heading: 'Fakturierbare Stunden & Steuerreserve einplanen',
        body: 'Selbstständige in Deutschland rechnen selten mit 2.000 fakturierbaren Stunden pro Jahr: Akquise, Buchhaltung, Urlaub und Krankheit reduzieren die abrechenbare Zeit meist auf 1.150 bis 1.400 Stunden. Erst wenn Betriebskosten, Krankenversicherung, Altersvorsorge und Einkommensteuer berücksichtigt sind, entsteht ein tragfähiger Stundensatz.',
      },
      {
        heading: 'Gewinnmarge (Handelsspanne) vs. Kalkulationsaufschlag',
        body: 'Die Gewinnmarge bezieht den Gewinn auf den Netto-Verkaufspreis ((Preis − Kosten) / Preis), während der Aufschlag den Gewinn auf die Selbstkosten bezieht ((Preis − Kosten) / Kosten). Für 40 % Marge benötigen Agenturen rund 66,7 % Aufschlag auf externe Freelancer-Kosten.',
      },
      {
        heading: 'Netto-Angebote zzgl. 19 % MwSt. in Deutschland',
        body: 'Im B2B-Geschäft werden Stundensätze und Projektpauschalen grundsätzlich netto (zzgl. 19 % Umsatzsteuer) kalkuliert und später auf der Rechnung nach § 14 UStG separat ausgewiesen.',
      },
      {
        heading: '100 % Datenschutz im Browser',
        body: 'Alle Honorar-, Kosten- und Margenberechnungen erfolgen ausschließlich lokal in Ihrem Browser ohne Speicherung auf externen Servern.',
      },
    ],
    faqs: [
      {
        question: 'Wie berechne ich meinen optimalen Freelancer-Stundensatz in € EUR?',
        answer: 'Addieren Sie Ihr gewünschtes Jahresnettoeinkommen und Betriebskosten, berücksichtigen Sie Ihren Steuersatz (z. B. 30 %) und teilen Sie das benötigte Jahresbrutto durch Ihre realistischen fakturierbaren Stunden (z. B. 1.250 Std.).',
      },
      {
        question: 'Was ist der Unterschied zwischen Marge % und Aufschlag %?',
        answer: 'Die Marge misst den Gewinnanteil am Umsatz (Gewinn ÷ Verkaufspreis), der Aufschlag den Prozentsatz auf die Kosten (Gewinn ÷ Kosten).',
      },
      {
        question: 'Kann ich zwischen EUR, USD, GBP und JPY wechseln?',
        answer: 'Ja. Über die Länder-Presets oben wechseln Sie mit einem Klick zwischen Deutschland (€ EUR), Frankreich (€ EUR), USA ($ USD), UK (£ GBP) und Japan (¥ JPY).',
      },
      {
        question: 'Wie hoch sollte der Tagessatz im Vergleich zum Angestelltengehalt sein?',
        answer: 'Als Faustregel sollte der Stundensatz mindestens das 2- bis 2,5-Fache eines vergleichbaren Brutto-Angestellten-Stundenlohns betragen, um Ausfallzeiten und Sozialabgaben zu decken.',
      },
      {
        question: 'Ist der Stundensatz- und Margenrechner kostenlos ohne Anmeldung?',
        answer: 'Ja, zu 100 % kostenlos, ohne Registrierung und mit direktem TXT-Export.',
      },
    ],
  },
  fr: {
    title: 'Calculateur TJM Freelance & Marge Bénéficiaire Gratuit (€ EUR — Sans Inscription)',
    h1: 'Calculateur TJM Freelance, Tarif Horaire & Marge Commerciale (€ EUR)',
    description:
      'Calculez votre tarif horaire, TJM (8h), devis projet, taux de marge (%) et taux de marque (%) en € EUR pour freelance, micro-entreprise ou agence — sans inscription.',
    editorialIntro:
      'Déterminez un TJM rentable en France en intégrant votre revenu net cible, vos frais professionnels, vos cotisations URSSAF/impôts, vos jours facturables et la marge nette de vos projets.',
    guideTitle: 'Calculer un TJM Rentable et Maîtriser Taux de Marge vs Taux de Marque',
    guideSections: [
      {
        heading: 'De la rémunération nette au TJM HT',
        body: 'En France, un consultant facture en moyenne 150 à 190 jours par an (environ 1 200 à 1 520 heures) après prospection, gestion administrative et congés. En micro-entreprise ou en SASU/EURL, prévoir 25 % à 42 % de charges sociales et impôts garantit que votre TJM HT préserve réellement votre revenu net.',
      },
      {
        heading: 'Taux de Marge vs Taux de Marque en Agence',
        body: 'Le taux de marque (marge brute / prix de vente HT) mesure la part du chiffre d’affaires qui reste en marge, alors que le taux de marge (marge brute / coût de revient) exprime le coefficient appliqué aux coûts directs. Un taux de marque de 40 % correspond à un coefficient de 1,67 (taux de marge de 66,7 %).',
      },
      {
        heading: 'Facturation HT et TVA 20 %',
        body: 'Les tarifs horaires et TJM B2B sont toujours présentés hors taxes (HT), la TVA à 20 % (ou la mention art. 293 B du CGI en franchise en base) s’ajoutant ensuite sur la facture finale.',
      },
      {
        heading: 'Confidentialité 100 % Navigateur',
        body: 'Tous vos calculs de TJM, charges et marges restent exclusivement dans votre navigateur sans aucune inscription ni sauvegarde serveur.',
      },
    ],
    faqs: [
      {
        question: 'Comment calculer son TJM (Tarif Journalier Moyen) en freelance ?',
        answer: 'Saisissez votre revenu net annuel visé, vos frais annuels, votre taux global de charges/impôts et vos heures facturables annuelles : l’outil calcule instantanément votre tarif horaire et votre TJM (base 8 heures).',
      },
      {
        question: 'Quelle différence entre taux de marque et taux de marge ?',
        answer: 'Le taux de marque divise la marge par le prix de vente HT, tandis que le taux de marge divise la marge par le coût de revient.',
      },
      {
        question: 'Puis-je utiliser cet outil pour des devis en EUR, USD ou GBP ?',
        answer: 'Oui. Les préréglages en haut permettent de basculer instantanément entre France (€ EUR), Allemagne (€ EUR), USA ($ USD), UK (£ GBP) et Japon (¥ JPY).',
      },
      {
        question: 'Quel TJM correspond à un salaire brut de 50 000 € ?',
        answer: 'Avec environ 160 jours facturés par an et 35 % de charges/impôts + frais, il faut généralement viser un TJM autour de 480 € à 550 € HT/jour.',
      },
      {
        question: 'Ce calculateur de TJM et de marge est-il gratuit sans inscription ?',
        answer: 'Oui, 100 % gratuit dans votre navigateur avec export TXT immédiat et aucune création de compte.',
      },
    ],
  },
  ja: {
    title: 'フリーランス時給・単価・利益率計算ツール 無料（¥ JPY・登録不要）',
    h1: 'フリーランス適正時給・日額単価・利益率（粗利率/マークアップ）計算',
    description:
      '希望年収・経費・税金割合・稼働時間からフリーランスの適正時給と案件見積もりを算出。さらに外注原価からの利益率（粗利率）と値入率も同時計算（登録不要）。',
    editorialIntro:
      '目標手取り額や経費、所得税・住民税・国保の負担率、年間稼働時間から個人事業主・フリーランスの損益分岐時給と日単価を算出し、案件の粗利率も確認できます。',
    guideTitle: 'フリーランス適正単価と案件利益率（粗利率・マークアップ率）の設計基準',
    guideSections: [
      {
        heading: '稼働率を踏まえた必要単価の計算式',
        body: 'フリーランスやコンサルタントは営業・経理・学習時間があるため、年間2,000時間すべてを請求できるわけではありません。年間実請求時間を1,200〜1,440時間で見積もり、（目標手取り＋年間経費）÷（1−税・社保率）÷ 年間請求時間で最低時給を決めることが重要です。',
      },
      {
        heading: '粗利率（利益率）とマークアップ率の違い',
        body: '粗利率は「粗利 ÷ 売上高（請求額）」で計算し、マークアップ率（原価加算率）は「粗利 ÷ 原価」で計算します。たとえば原価21万円・売上35万円なら粗利14万円となり、粗利率は40.0%、マークアップ率は66.7%になります。',
      },
      {
        heading: '消費税10%・インボイスT番号の扱い',
        body: 'B2B見積もりでは税抜価格で時給・プロジェクト金額を算出し、適格請求書（インボイス）発行時に別途消費税10%を加算して請求するのが実務上の標準です。',
      },
      {
        heading: '完全ブラウザ完結・登録不要のプライバシー保護',
        body: '目標年収や外注原価、単価見積もりはすべてブラウザ内のJavaScriptだけで計算され、外部サーバーへ送信・保存されません。',
      },
    ],
    faqs: [
      {
        question: 'フリーランスの最低限必要な時給はどう計算しますか？',
        answer: '希望手取り額と年間経費の合計を（1−税金・社保の割合）で割って必要年間売上を出し、それを年間請求可能時間（例：1,200時間）で割ることで求められます。',
      },
      {
        question: '粗利率（利益率）とマークアップ率の違いは何ですか？',
        answer: '粗利率は「利益 ÷ 売価」、マークアップ率は「利益 ÷ 原価」です。同じ利益額でも売価ベースか原価ベースかで割合が変わります。',
      },
      {
        question: '日本円（¥ JPY）だけでなく米ドルやユーロでも計算できますか？',
        answer: 'はい。上部の国・通貨プリセットから日本（¥ JPY）・アメリカ（$ USD）・イギリス（£ GBP）・ドイツ/フランス（€ EUR）を切り替え可能です。',
      },
      {
        question: '制作会社やコンサルの適正な粗利率の目安はどれくらいですか？',
        answer: '外注費や直接人件費を除いたプロジェクト粗利率で35%〜55%程度を確保すると、営業費・管理費を差し引いても安定した営業利益を残しやすくなります。',
      },
      {
        question: '登録不要・無料で計算結果を保存できますか？',
        answer: 'はい。サインアップ不要・完全無料で、ワンクリックコピーおよびTXT形式のレポート保存に対応しています。',
      },
    ],
  },
};

const COMP_COLS: Record<Tier1SeoLocale, Record<'loan' | 'sip' | 'tax' | 'invoice' | 'paystub' | 'taxid' | 'vat' | 'freelance', [string, string, string, string]>> = {
  en: {
    loan: ['Country & Currency', 'Typical Amortization Norm', 'Benchmark Rate / Term', '2026 Worked Monthly Payment'],
    sip: ['Country & Currency', 'Primary Tax-Advantaged Wrapper', 'Annual Contribution / Allowance', '2026 Compounding Benchmark'],
    tax: ['Country & Currency', 'Income Tax Structure', 'Mandatory Social / Payroll Deductions', '2026 Net Take-Home Example'],
    invoice: ['Country & Currency', 'Statutory Indirect Tax', 'Mandatory Seller ID / Clause', '2026 Legal Compliance Rule'],
    paystub: ['Country & Currency', 'Official Payroll Statement', 'Key Tax Code & IDs', '2026 Statutory Requirement'],
    taxid: ['Country & Currency', 'Primary Business / VAT ID', 'Official Format & Checksum', '2026 Verification Portal'],
    vat: ['Country & Currency', 'Indirect Tax Name', 'Standard & Reduced Rates', '2026 Reverse-Extract Divisor'],
    freelance: ['Country & Currency', 'Typical Annual Billable Hours', 'Self-Employed Tax & Social Reserve', '2026 Target Margin / Markup'],
  },
  uk: {
    loan: ['Country & Currency', 'Typical Mortgage Structure', 'Benchmark Rate / Term', '2026 Worked Monthly Payment'],
    sip: ['Country & Currency', 'Primary Tax-Advantaged Wrapper', 'Annual Allowance', '2026 Compounding Benchmark'],
    tax: ['Country & Currency', 'Income Tax Structure', 'Mandatory NI / Social Contributions', '2026 Net Take-Home Example'],
    invoice: ['Country & Currency', 'Statutory VAT / Indirect Tax', 'Mandatory Seller ID / Clause', '2026 Legal Compliance Rule'],
    paystub: ['Country & Currency', 'Official Payslip Name', 'Key Tax Code & IDs', '2026 Statutory Requirement'],
    taxid: ['Country & Currency', 'Primary VAT / Tax ID', 'Official Format & Checksum', '2026 Registry Check'],
    vat: ['Country & Currency', 'Indirect Tax Name', 'Standard & Reduced Rates', '2026 Reverse-Extract Divisor'],
    freelance: ['Country & Currency', 'Typical Annual Billable Hours', 'Tax / IR35 / NI Reserve', '2026 Target Margin / Markup'],
  },
  de: {
    loan: ['Land & Währung', 'Übliche Tilgungsart', 'Typischer Zins / Laufzeit', '2026 Monatsrate (Beispiel)'],
    sip: ['Land & Währung', 'Steuerliches Anlagevehikel', 'Freibetrag / Förderung', '2026 Sparplan-Beispiel (20 J.)'],
    tax: ['Land & Währung', 'Einkommensteuer-System', 'Sozialabgaben (Arbeitnehmer)', '2026 Brutto-Netto-Beispiel'],
    invoice: ['Land & Währung', 'Umsatzsteuer-Bezeichnung', 'Pflichtangaben / Steuernummer', '2026 Gesetzliche Grundlage'],
    paystub: ['Land & Währung', 'Amtliche Bezeichnung', 'Pflichtfelder & Steuer-ID', '2026 Gesetzliche Pflicht'],
    taxid: ['Land & Währung', 'Steuer- / USt-Identnummer', 'Format & Prüfziffer', '2026 Offizielles Prüfportal'],
    vat: ['Land & Währung', 'Steuerart', 'Regel- & ermäßigter Satz', '2026 Brutto→Netto Divisor'],
    freelance: ['Land & Währung', 'Fakturierbare Stunden / Jahr', 'Steuer- & Vorsorgereserve', '2026 Ziel-Marge / Aufschlag'],
  },
  fr: {
    loan: ['Pays & Devise', 'Norme d’amortissement', 'Taux / Durée de référence', '2026 Mensualité (Exemple)'],
    sip: ['Pays & Devise', 'Enveloppe fiscale principale', 'Plafond / Avantage fiscal', '2026 Capital projeté (20 ans)'],
    tax: ['Pays & Devise', 'Barème d’imposition', 'Cotisations sociales obligatoires', '2026 Salaire Net (Exemple)'],
    invoice: ['Pays & Devise', 'Taxe indirecte applicable', 'Identifiants légaux obligatoires', '2026 Règle de conformité'],
    paystub: ['Pays & Devise', 'Document officiel de paie', 'Mentions & numéros clés', '2026 Obligation légale'],
    taxid: ['Pays & Devise', 'Identifiant fiscal / TVA', 'Format & clé mathématique', '2026 Portail officiel'],
    vat: ['Pays & Devise', 'Nom de la taxe', 'Taux normal & taux réduit', '2026 Diviseur TTC → HT'],
    freelance: ['Pays & Devise', 'Heures facturables / an', 'Provision charges & impôts', '2026 Taux de marque / marge'],
  },
  ja: {
    loan: ['国・通貨', '返済方式の特徴', '金利・返済期間目安', '2026年 毎月返済額モデル'],
    sip: ['国・通貨', '主な非課税・優遇口座', '年間枠・控除概要', '2026年 20年積立試算例'],
    tax: ['国・通貨', '所得税の課税方式', '社会保険・年金控除', '2026年 手取り額試算モデル'],
    invoice: ['国・通貨', '間接税・消費税名称', '必須記載番号・項目', '2026年 法定請求書要件'],
    paystub: ['国・通貨', '給与明細の公式名称', '記載必須の税・番号項目', '2026年 交付義務基準'],
    taxid: ['国・通貨', '主要法人・税務ID', '桁数・チェックデジット規則', '2026年 公的照会先'],
    vat: ['国・通貨', '付加価値税・消費税名', '標準税率・軽減税率', '2026年 税込→税抜 割戻係数'],
    freelance: ['国・通貨', '年間実請求時間の目安', '税金・社会保険の積立率', '2026年 目標粗利率・値入率'],
  },
};

function buildComparisonTableHeading(locale: Tier1SeoLocale): { heading: string; subtitle: string } {
  if (locale === 'de') {
    return {
      heading: 'Länderspezifische Steuer- & Berechnungsregeln (2026)',
      subtitle: 'Vergleich von US ($), UK (£), Deutschland (€), Frankreich (€) und Japan (¥) auf einen Blick.',
    };
  }
  if (locale === 'fr') {
    return {
      heading: 'Règles Fiscales & de Calcul par Pays (2026)',
      subtitle: 'Comparatif opérationnel États-Unis ($), Royaume-Uni (£), Allemagne (€), France (€) et Japon (¥).',
    };
  }
  if (locale === 'ja') {
    return {
      heading: '主要5カ国別 税制・計算ルール比較表（2026年版）',
      subtitle: 'アメリカ（$ USD）・イギリス（£ GBP）・ドイツ（€ EUR）・フランス（€ EUR）・日本（¥ JPY）の基準比較。',
    };
  }
  return {
    heading: 'Country-Specific Tax & Calculation Rules (2026)',
    subtitle: 'Side-by-side 2026 rules across United States ($), United Kingdom (£), Germany (€), France (€), and Japan (¥).',
  };
}

function buildExamplesHeading(locale: Tier1SeoLocale): string {
  if (locale === 'de') return 'Praxisnahe Rechenbeispiele nach Land (2026)';
  if (locale === 'fr') return 'Exemples Numériques Détaillés par Pays (2026)';
  if (locale === 'ja') return '主要5カ国の具体的な計算実例（2026年基準）';
  return 'Worked Numerical Examples Across Tier-1 Markets (2026)';
}

function getComparisonRows(
  toolKey: 'loan' | 'sip' | 'tax' | 'invoice' | 'paystub' | 'taxid' | 'vat' | 'freelance',
  locale: Tier1SeoLocale,
): Tier1ComparisonRow[] {
  const isDe = locale === 'de';
  const isFr = locale === 'fr';
  const isJa = locale === 'ja';

  if (toolKey === 'loan') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
        standardRule: isDe ? '30J Festzins-Hypothek (monatl. Annuität)' : isFr ? 'Prêt fixe 30 ans (amortissement mensuel)' : isJa ? '30年固定モーゲージ（元利均等）' : '30-year fixed mortgage, monthly amortization',
        authorityOrId: isDe ? '6,50 % APR / 360 Monate' : isFr ? '6,50 % TAEG / 360 mois' : isJa ? '金利 6.50% / 360回' : '6.50% nominal APR / 360 months',
        benchmark2026: isDe ? '$350.000 → $2.212,24/Monat' : isFr ? '350 000 $ → 2 212,24 $/mois' : isJa ? '$350,000 → $2,212.24/月' : '$350,000 → $2,212.24/mo',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
        standardRule: isDe ? '25J Repayment Mortgage (2/5J Zinsbindung)' : isFr ? 'Prêt immobilier 25 ans (taux fixe 2–5 ans)' : isJa ? '25年返済モーゲージ（当初2〜5年固定）' : '25-year repayment mortgage (2- or 5-yr fix)',
        authorityOrId: isDe ? '5,25 % p.a. / 300 Monate' : isFr ? '5,25 % / 300 mois' : isJa ? '金利 5.25% / 300回' : '5.25% rate / 300 months',
        benchmark2026: isDe ? '£280.000 → £1.677,89/Monat' : isFr ? '280 000 £ → 1 677,89 £/mois' : isJa ? '£280,000 → £1,677.89/月' : '£280,000 → £1,677.89/mo',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
        standardRule: isDe ? 'Annuitätendarlehen (Zinsbindung + Tilgung)' : isFr ? 'Annuitätendarlehen 20 ans (Zinsbindung)' : isJa ? '元利均等ローン（金利固定期間＋償還率）' : 'Annuitätendarlehen (fixed Zinsbindung + Tilgung)',
        authorityOrId: isDe ? '3,85 % Sollzins / 240 Monate' : isFr ? '3,85 % / 240 mois' : isJa ? '金利 3.85% / 240回' : '3.85% Sollzins / 240 months',
        benchmark2026: isDe ? '320.000 € → 1.913,68 €/Monat' : isFr ? '320 000 € → 1 913,68 €/mois' : isJa ? '€320,000 → €1,913.68/月' : '€320,000 → €1,913.68/mo',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
        standardRule: isDe ? 'Prêt amortissable (max. 35 % HCSF-Quote)' : isFr ? 'Prêt amortissable fixe (plafond HCSF 35 %)' : isJa ? '固定金利住宅ローン（返済比率上限35%）' : 'Fixed prêt amortissable (35% HCSF DTI cap)',
        authorityOrId: isDe ? '3,70 % / 240 Monate' : isFr ? '3,70 % / 240 mois' : isJa ? '金利 3.70% / 240回' : '3.70% nominal / 240 months',
        benchmark2026: isDe ? '250.000 € → 1.476,33 €/Monat' : isFr ? '250 000 € → 1 476,33 €/mois' : isJa ? '€250,000 → €1,476.33/月' : '€250,000 → €1,476.33/mo',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
        standardRule: isDe ? '35J Flat-35 / variables Wohnungsdarlehen' : isFr ? 'Prêt immobilier Flat 35 (35 ans)' : isJa ? '35年全期間固定（フラット35）・元利均等' : '35-year Flat 35 or variable housing loan',
        authorityOrId: isDe ? '1,85 % p.a. / 420 Monate' : isFr ? '1,85 % / 420 mois' : isJa ? '金利 1.85% / 420回' : '1.85% APR / 420 months',
        benchmark2026: isDe ? '¥45.000.000 → ¥145.629/Monat' : isFr ? '45 000 000 ¥ → 145 629 ¥/mois' : isJa ? '4,500万円 → 145,629円/月' : '¥45,000,000 → ¥145,629/mo',
      },
    ];
  }

  if (toolKey === 'sip') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
        standardRule: '401(k) / Roth IRA / S&P 500 DCA',
        authorityOrId: isDe ? 'Steuerbegünstigte Altersvorsorge' : isFr ? '401(k) & Roth IRA capitalisés' : isJa ? '401(k)・Roth IRA（非課税複利）' : 'Tax-deferred 401(k) & tax-free Roth IRA',
        benchmark2026: isDe ? '$10k + $600/M @ 8% (20J) = $405.036' : isFr ? '10k$ + 600$/m @ 8% (20a) = 405 036 $' : isJa ? '初期$1万+月$600・年8%・20年 = $405,036' : '$10k + $600/mo @ 8% (20y) = $405,036',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
        standardRule: 'Stocks & Shares ISA + SIPP',
        authorityOrId: isDe ? '£20.000/Jahr steuerfreier ISA-Rahmen' : isFr ? 'Plafond ISA 20 000 £/an sans impôt' : isJa ? 'ISA 年間£20,000非課税枠' : '£20,000/yr tax-free ISA allowance',
        benchmark2026: isDe ? '£5k + £500/M @ 7,5% (20J) = £300.900' : isFr ? '5k£ + 500£/m @ 7,5% (20a) = 300 900 £' : isJa ? '初期£5千+月£500・年7.5%・20年 = £300,900' : '£5k + £500/mo @ 7.5% (20y) = £300,900',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
        standardRule: 'MSCI World ETF-Sparplan',
        authorityOrId: isDe ? '1.000 € Sparer-Pauschbetrag + 30 % Teilfreistellung' : isFr ? 'ETF-Sparplan (abattement 1 000 €)' : isJa ? 'ETF積立（年€1,000控除・30%非課税特例）' : '€1,000 Sparer-Pauschbetrag + 30% equity exemption',
        benchmark2026: isDe ? '5k € + 400 €/M @ 7,5% (20J) = 245.181 €' : isFr ? '5k€ + 400€/m @ 7,5% (20a) = 245 181 €' : isJa ? '初期€5千+月€400・年7.5%・20年 = €245,181' : '€5k + €400/mo @ 7.5% (20y) = €245,181',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
        standardRule: 'PEA (Plan d’Épargne en Actions)',
        authorityOrId: isDe ? 'Einkommensteuerfrei nach 5 Jahren (150k €)' : isFr ? 'Exonération IR après 5 ans (plafond 150 000 €)' : isJa ? 'PEA 5年超保有で所得税非課税（上限€15万）' : 'Tax-exempt capital gains after 5 yrs (€150k cap)',
        benchmark2026: isDe ? '5k € + 400 €/M @ 7% (20J) = 229.780 €' : isFr ? '5k€ + 400€/m @ 7% (20a) = 229 780 €' : isJa ? '初期€5千+月€400・年7%・20年 = €229,780' : '€5k + €400/mo @ 7% (20y) = €229,780',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
        standardRule: isDe ? 'Neues NISA (Tsumitate + Wachstum)' : isFr ? 'Nouveau NISA (Tsumitate & Croissance)' : isJa ? '新NISA（つみたて投資枠＋成長投資枠）' : 'New NISA (Tsumitate + Growth)',
        authorityOrId: isDe ? 'Unbefristet steuerfrei (¥18 Mio. Limit)' : isFr ? 'Exonération permanente (18 M¥)' : isJa ? '非課税保有無期限（生涯上限1,800万円）' : 'Permanent tax-free compounding (¥18M lifetime)',
        benchmark2026: isDe ? '¥500k + ¥50k/M @ 6,5% (20J) = ¥26,48 Mio.' : isFr ? '500k¥ + 50k¥/m @ 6,5% = 26,48 M¥' : isJa ? '初期50万+月5万・年6.5%・20年 = 2,648万円' : '¥500k + ¥50k/mo @ 6.5% (20y) = ¥26,481,948',
      },
    ];
  }

  if (toolKey === 'tax') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
        standardRule: isDe ? 'Bundessteuer (10–37 %) + State Tax' : isFr ? 'Impôt fédéral (10–37 %) + State Tax' : isJa ? '連邦税（10〜37%）＋ 州所得税' : 'Federal (10%–37%) + State Income Tax',
        authorityOrId: 'FICA (6.2% SS + 1.45% Med) + 401(k)',
        benchmark2026: isDe ? '$95k Brutto → ~$5.679/M Netto' : isFr ? '95k$ brut → ~5 679 $/mois net' : isJa ? '年収$95k → 手取り約$5,679/月' : '$95,000 gross → ~$5,679/mo net',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
        standardRule: isDe ? 'PAYE (1257L: 0 / 20 / 40 / 45 %)' : isFr ? 'PAYE (1257L : 0 / 20 / 40 / 45 %)' : isJa ? 'PAYE 1257L（基礎控除£12,570・20〜45%）' : 'PAYE 1257L (£12,570 free, 20%/40%/45%)',
        authorityOrId: 'Class 1 NI (8% / 2%) + Auto-Enrolment',
        benchmark2026: isDe ? '£60k Brutto → ~£3.600/M Netto' : isFr ? '60k£ brut → ~3 600 £/mois net' : isJa ? '年収£60k → 手取り約£3,600/月' : '£60,000 gross → ~£3,600/mo net',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
        standardRule: isDe ? 'Progressiv (14–45 %) + Steuerklasse I–VI' : isFr ? 'Barème progressif + Steuerklasse I–VI' : isJa ? '累進所得税（14〜45%）＋ 税区分 I〜VI' : 'Progressive ESt + Steuerklasse I–VI',
        authorityOrId: 'RV (9.3%), KV (~8.15%), PV, AV',
        benchmark2026: isDe ? '68k € (StKl I) → ~3.426 €/M Netto' : isFr ? '68k€ (StKl I) → ~3 426 €/mois net' : isJa ? '年収€68k(I) → 手取り約€3,426/月' : '€68,000 (Class I) → ~€3,426/mo net',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
        standardRule: isDe ? 'Prélèvement à la source (0–45 %)' : isFr ? 'Barème IR à la source (0–45 %, abattement 10 %)' : isJa ? '源泉徴収所得税（0〜45%・10%標準控除）' : 'Prélèvement à la source IR (0%–45%)',
        authorityOrId: 'Cotisations Cadre (~25%) / Non-Cadre (~22%)',
        benchmark2026: isDe ? '55k € (Cadre) → ~3.116 €/M Netto' : isFr ? '55k€ (Cadre) → ~3 116 €/mois net' : isJa ? '年収€55k(Cadre) → 手取り約€3,116/月' : '€55,000 (Cadre) → ~€3,116/mo net',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
        standardRule: isDe ? 'Einkommensteuer (5–45 %) + 10 % Einwohnersteuer' : isFr ? 'Impôt progressif (5–45 %) + taxe locale 10 %' : isJa ? '所得税（5〜45%累進）＋ 住民税（一律10%）' : 'National Shotokuzei (5%–45%) + 10% Juminzei',
        authorityOrId: isDe ? 'Shakai Hoken (~14,8 % Arbeitnehmer)' : isFr ? 'Shakai Hoken (~14,8 %)' : isJa ? '社会保険料（健保・厚年・雇用 約14.8%）' : 'Shakai Hoken (~14.8% employee share)',
        benchmark2026: isDe ? '¥6,5 Mio. → ~¥412.767/M Netto' : isFr ? '6,5 M¥ → ~412 767 ¥/mois net' : isJa ? '年収650万円 → 手取り約41.3万円/月' : '¥6,500,000 → ~¥412,767/mo net',
      },
    ];
  }

  if (toolKey === 'invoice') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
        standardRule: isDe ? 'State/Local Sales Tax (0–10,25 %)' : isFr ? 'Sales Tax locale / d’État (0–10,25 %)' : isJa ? '州・地方売上税（0〜10.25%）' : 'State/Local Sales Tax (0%–10.25%)',
        authorityOrId: 'EIN (XX-XXXXXXX) / W-9',
        benchmark2026: isDe ? 'IRS-konforme Nummerierung & Zahlungsziel' : isFr ? 'Numéro séquentiel + EIN + conditions Net 14/30' : isJa ? '連番請求書番号・EIN・支払期日明記' : 'Sequential INV #, EIN, itemized Net + Sales Tax',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
        standardRule: 'UK VAT (20% Standard / 5% / 0%)',
        authorityOrId: 'GB VAT No. (GB + 9 digits) / UTR',
        benchmark2026: isDe ? 'HMRC VAT Notice 700: Tax Point & MwSt.-Ausweis' : isFr ? 'HMRC VAT Notice 700 : Tax Point & détail TVA' : isJa ? 'HMRC VAT Notice 700（税時点・税抜/VAT額）' : 'HMRC VAT Notice 700: Tax Point & VAT breakdown',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
        standardRule: 'Umsatzsteuer / MwSt. (19% / 7%)',
        authorityOrId: 'USt-IdNr. (DE + 9 Ziffern) / Steuernummer',
        benchmark2026: isDe ? '§ 14 UStG: Leistungsdatum, Rechnungsnr., MwSt.' : isFr ? '§ 14 UStG : USt-IdNr., date de prestation, TVA' : isJa ? '§ 14 UStG（提供日・USt-IdNr.・19%税額）' : '§ 14 UStG: Supply date, USt-IdNr., itemized MwSt',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
        standardRule: 'TVA (20% normale / 10% / 5,5%)',
        authorityOrId: 'SIRET (14 chiffres) + N° TVA (FR...)',
        benchmark2026: isDe ? 'Code de commerce: HT/TTC, SIRET, 40 € Verzugspauschale' : isFr ? 'Mentions obligatoires : SIRET, HT/TTC, pénalités & 40 €' : isJa ? 'SIRET・TVA番号・HT/TTC区分・遅延損害金条項' : 'Commercial Code: SIRET, HT/TTC, 40 € late-fee clause',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
        standardRule: isDe ? 'Konsumsteuer 10 % / 8 % ermäßigt' : isFr ? 'Taxe à la consommation (10 % / 8 %)' : isJa ? '消費税（標準10%・軽減税率8%）' : 'Consumption Tax (10% standard / 8% food)',
        authorityOrId: isDe ? 'T-Nummer (T + 13 Ziffern)' : isFr ? 'Numéro T (T + 13 chiffres)' : isJa ? '適格請求書登録番号（T＋13桁）' : 'Qualified T-Number (T + 13 digits)',
        benchmark2026: isDe ? 'Japan-Rechnungssystem: Steuer pro Satz ausweisen' : isFr ? 'Système Invoice : total séparé par taux 10 % / 8 %' : isJa ? 'インボイス制度：T番号・税率別消費税合計記載' : 'Qualified Invoice System: tax totals split by 10%/8%',
      },
    ];
  }

  if (toolKey === 'paystub') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
        standardRule: 'Employee Earnings Statement (Paystub)',
        authorityOrId: 'Employer EIN + Federal/State W-2 lines',
        benchmark2026: 'Gross Pay, Fed/State Tax, FICA (SS+Med), 401(k), Net Pay',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
        standardRule: 'Itemised UK PAYE Payslip',
        authorityOrId: 'Tax Code (1257L) + NI Number',
        benchmark2026: 'Employment Rights Act 1996: PAYE, Class 1 NI, Pension',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
        standardRule: 'Gehaltsabrechnung (§ 108 GewO)',
        authorityOrId: 'Steuerklasse I–VI + Steuer-ID',
        benchmark2026: 'Brutto, Lohnsteuer, Soli, RV/KV/PV/AV, Auszahlungsbetrag',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
        standardRule: 'Bulletin de Paie (Fiche de Paie)',
        authorityOrId: 'SIRET Employeur + N° Sécurité Sociale',
        benchmark2026: 'Salaire Brut, Cotisations, Prélèvement à la source, Net à Payer',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
        standardRule: isDe ? 'Gehaltsabrechnung (給与明細書)' : isFr ? 'Bulletin de salaire (給与明細書)' : isJa ? '給与明細書（労働基準法・所得税法準拠）' : 'Kyuyo Meisaisho (給与明細書)',
        authorityOrId: isDe ? 'Mitarbeiter-ID + 源泉/住民税/社保' : isFr ? 'ID Employé + Shakai Hoken / Impôt' : isJa ? '社員番号・源泉所得税・住民税・社会保険' : 'Employee ID, Shakai Hoken, Income & Resident Tax',
        benchmark2026: isDe ? '支給 (Brutto) minus 控除 (Abzüge) = 差引支給額' : isFr ? 'Brut (支給) − Retenues (控除) = Net (差引支給額)' : isJa ? '総支給額 − 控除合計（社保・源泉・住民税）= 差引支給額' : 'Total Earnings − Statutory Deductions = Net Pay (JPY)',
      },
    ];
  }

  if (toolKey === 'taxid') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States',
        standardRule: 'Federal EIN (Employer ID)',
        authorityOrId: 'XX-XXXXXXX (9 digits, IRS Campus Prefix)',
        benchmark2026: 'IRS Business Record / W-9 Compliance',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス' : 'United Kingdom',
        standardRule: 'UK VAT / UTR / NI Number',
        authorityOrId: 'GB + 9 digits (HMRC Weighted Mod-97)',
        benchmark2026: 'GOV.UK Check a UK VAT Number',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ' : 'Germany',
        standardRule: 'USt-IdNr. (§ 27a UStG)',
        authorityOrId: 'DE + 9 digits (first digit 1–9)',
        benchmark2026: 'BZSt / EU VIES VAT Check',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス' : 'France',
        standardRule: 'N° TVA Intra & SIRET',
        authorityOrId: 'FR + Key(Mod-97) + SIREN / 14-digit SIRET (Luhn)',
        benchmark2026: 'INSEE SIRENE / EU VIES',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本' : 'Japan',
        standardRule: isDe ? 'Invoice T-Nummer' : isFr ? 'Numéro T (Invoice System)' : isJa ? '適格請求書登録番号（T番号）' : 'Qualified Invoice T-Number',
        authorityOrId: 'T + 13 digits (NTA Mod-9 Check Digit)',
        benchmark2026: 'NTA Invoice Registration Search',
      },
    ];
  }

  if (toolKey === 'vat') {
    return [
      {
        country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
        standardRule: 'State & Local Sales Tax',
        authorityOrId: isDe ? '0 % (DE/OR/NH) bis ~10,25 % (Checkout)' : isFr ? '0 % à ~10,25 % (ajoutée en caisse)' : isJa ? '0%〜約10.25%（州により異なる・外税）' : '0% (DE/OR) to ~10.25% (added at checkout)',
        benchmark2026: '÷ 1.0825 (e.g. 8.25% rate)',
      },
      {
        country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
        standardRule: 'Value Added Tax (VAT)',
        authorityOrId: '20% Standard · 5% Reduced · 0% Zero',
        benchmark2026: '÷ 1.20 (Net = Gross / 1.20)',
      },
      {
        country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
        standardRule: 'Mehrwertsteuer (MwSt. / USt.)',
        authorityOrId: '19% Normalsatz · 7% ermäßigt',
        benchmark2026: '÷ 1.19 (19%) · ÷ 1.07 (7%)',
      },
      {
        country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
        standardRule: 'Taxe sur la Valeur Ajoutée (TVA)',
        authorityOrId: '20% normale · 10% interm. · 5,5% réduite',
        benchmark2026: '÷ 1.20 (HT = TTC / 1.20)',
      },
      {
        country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
        standardRule: isDe ? 'Konsumsteuer (消費税)' : isFr ? 'Taxe à la consommation (消費税)' : isJa ? '消費税（標準・軽減税率）' : 'Consumption Tax (消費税)',
        authorityOrId: '10% Standard · 8% Reduced (Food)',
        benchmark2026: '÷ 1.10 (10%) · ÷ 1.08 (8%)',
      },
    ];
  }

  // freelance
  return [
    {
      country: isDe ? 'USA ($ USD)' : isFr ? 'États-Unis ($ USD)' : isJa ? 'アメリカ ($ USD)' : 'United States ($ USD)',
      standardRule: isDe ? '1.200–1.400 Std./Jahr' : isFr ? '1 200–1 400 h/an' : isJa ? '年間 1,200〜1,400 時間' : '1,200–1,400 billable hrs/yr',
      authorityOrId: isDe ? '25–32 % Steuer + 15,3 % SE-Tax' : isFr ? '25–32 % impôts + 15,3 % SE Tax' : isJa ? '連邦/州税 + 自営業税 15.3%' : '25%–32% Fed/State + 15.3% SE tax reserve',
      benchmark2026: '40% Margin = 66.7% Markup',
    },
    {
      country: isDe ? 'Großbritannien (£ GBP)' : isFr ? 'Royaume-Uni (£ GBP)' : isJa ? 'イギリス (£ GBP)' : 'United Kingdom (£ GBP)',
      standardRule: isDe ? '210–225 Tage (~1.680 Std.)' : isFr ? '210–225 jours (~1 680 h)' : isJa ? '年間 約215日（1,720時間）' : '210–225 days (~1,720 hrs/yr)',
      authorityOrId: isDe ? '19–25 % Corp Tax / Outside-IR35' : isFr ? 'Corp Tax 19–25 % / Outside IR35' : isJa ? '法人税19〜25%・IR35・VAT£9万超' : '19%–25% Corp Tax + Dividend/PAYE + 20% VAT',
      benchmark2026: '£550/day → 40% Agency Margin',
    },
    {
      country: isDe ? 'Deutschland (€ EUR)' : isFr ? 'Allemagne (€ EUR)' : isJa ? 'ドイツ (€ EUR)' : 'Germany (€ EUR)',
      standardRule: isDe ? '1.200–1.350 Std./Jahr' : isFr ? '1 200–1 350 h/an' : isJa ? '年間 1,200〜1,350 時間' : '1,200–1,350 billable hrs/yr',
      authorityOrId: isDe ? '28–38 % ESt + PKV/GKV + 19 % MwSt.' : isFr ? '28–38 % IR + santé + TVA 19 %' : isJa ? '所得税28〜38%＋健保＋19% MwSt' : '28%–38% Income Tax + Health + 19% MwSt',
      benchmark2026: '€95/hr → €760/day net (+MwSt)',
    },
    {
      country: isDe ? 'Frankreich (€ EUR)' : isFr ? 'France (€ EUR)' : isJa ? 'フランス (€ EUR)' : 'France (€ EUR)',
      standardRule: isDe ? '155–185 Tage (TJM)' : isFr ? '155–185 jours facturés/an (TJM)' : isJa ? '年間 155〜185日（TJM基準）' : '155–185 billed days/yr (TJM)',
      authorityOrId: isDe ? '22–26 % URSSAF + Impôt (HT + 20 % TVA)' : isFr ? '22–26 % URSSAF + IR (facturation HT + TVA 20 %)' : isJa ? '社会保険22〜26%＋所得税（+TVA 20%）' : '22%–26% URSSAF + IR (+20% TVA)',
      benchmark2026: 'TJM 550 € HT · Taux marque 40 %',
    },
    {
      country: isDe ? 'Japan (¥ JPY)' : isFr ? 'Japon (¥ JPY)' : isJa ? '日本 (¥ JPY)' : 'Japan (¥ JPY)',
      standardRule: isDe ? '1.200–1.440 Std./Jahr' : isFr ? '1 200–1 440 h/an' : isJa ? '年間 1,200〜1,440 時間' : '1,200–1,440 billable hrs/yr',
      authorityOrId: isDe ? '20–30 % Steuer/Kokuho + 10 % Konsumsteuer' : isFr ? '20–30 % impôts/Kokuho + 10 %' : isJa ? '所得税・住民税・国保（20〜30%）＋消費税10%' : '20%–30% Tax/Kokuho + 10% Invoice T-No.',
      benchmark2026: isDe ? '¥8.500/Std. · 40 % Rohmarge' : isFr ? '8 500 ¥/h · Marge 40 %' : isJa ? '時給 ¥8,500〜 · 案件粗利率 40%' : '¥8,500/hr · 40% Gross Margin',
    },
  ];
}

function getWorkedExamples(
  toolKey: 'loan' | 'sip' | 'tax' | 'invoice' | 'paystub' | 'taxid' | 'vat' | 'freelance',
  locale: Tier1SeoLocale,
): Tier1WorkedExample[] {
  const isDe = locale === 'de';
  const isFr = locale === 'fr';
  const isJa = locale === 'ja';

  if (toolKey === 'loan') {
    return [
      {
        regionLabel: 'US ($ USD)',
        scenarioTitle: isDe ? 'US-Hypothek 30 Jahre fest' : isFr ? 'Prêt Immobilier US 30 ans fixe' : isJa ? '米国 30年固定住宅ローン' : 'US 30-Year Fixed Mortgage',
        inputsSummary: isDe ? 'Darlehen $350.000 · Zinssatz 6,50 % · Laufzeit 360 Monate' : isFr ? 'Capital 350 000 $ · Taux 6,50 % · Durée 360 mois' : isJa ? '借入 $350,000 · 金利 6.50% · 360回払い' : 'Principal $350,000 · Rate 6.50% APR · Term 360 months',
        resultHighlight: '$2,212.24 / mo',
        breakdownNote: isDe ? 'Gesamtzinsen $446.406,59 · Gesamtrückzahlung $796.406,59' : isFr ? 'Intérêts totaux 446 406,59 $ · Total remboursé 796 406,59 $' : isJa ? '総利息 $446,406.59 · 総返済額 $796,406.59' : 'Total Interest $446,406.59 (56.1%) · Total Repayment $796,406.59',
      },
      {
        regionLabel: 'UK (£ GBP)',
        scenarioTitle: isDe ? 'UK-Wohnungsdarlehen 25 Jahre' : isFr ? 'Crédit Immobilier UK 25 ans' : isJa ? '英国 25年返済モーゲージ' : 'UK 25-Year Repayment Mortgage',
        inputsSummary: isDe ? 'Betrag £280.000 · Zinssatz 5,25 % · 300 Monate' : isFr ? 'Capital 280 000 £ · Taux 5,25 % · 300 mois' : isJa ? '借入 £280,000 · 金利 5.25% · 300回払い' : 'Principal £280,000 · Rate 5.25% · Term 300 months',
        resultHighlight: '£1,677.89 / mo',
        breakdownNote: isDe ? 'Gesamtzinsen £223.367,35 · Gesamtzahlung £503.367,35' : isFr ? 'Intérêts totaux 223 367,35 £ · Total 503 367,35 £' : isJa ? '総利息 £223,367.35 · 総返済額 £503,367.35' : 'Total Interest £223,367.35 · Total Repayment £503,367.35',
      },
      {
        countryPlaceholder: '',
        regionLabel: 'EU (€ EUR)',
        scenarioTitle: isDe ? 'Baufinanzierung / Prêt Immobilier 20 Jahre' : isFr ? 'Prêt Immobilier UE 20 ans' : isJa ? '欧州 20年住宅ローン（独/仏）' : 'EU 20-Year Loan Amortization',
        inputsSummary: isDe ? 'Darlehen 320.000 € · Zinssatz 3,85 % · 240 Monate' : isFr ? 'Capital 320 000 € · Taux 3,85 % · 240 mois' : isJa ? '借入 €320,000 · 金利 3.85% · 240回払い' : 'Principal €320,000 · Rate 3.85% · Term 240 months',
        resultHighlight: '€1,913.68 / mo',
        breakdownNote: isDe ? 'Gesamtzinsen 139.283,62 € · Gesamtzahlung 459.283,62 €' : isFr ? 'Intérêts totaux 139 283,62 € · Total 459 283,62 €' : isJa ? '総利息 €139,283.62 · 総返済額 €459,283.62' : 'Total Interest €139,283.62 (30.3%) · Total Repayment €459,283.62',
      },
      {
        regionLabel: 'Japan (¥ JPY)',
        scenarioTitle: isDe ? 'Japan 35J Wohnungsdarlehen' : isFr ? 'Prêt Immobilier Japon 35 ans' : isJa ? '日本 35年住宅ローン（フラット35想定）' : 'Japan 35-Year Housing Loan',
        inputsSummary: isDe ? 'Summe ¥45.000.000 · Zins 1,85 % · 420 Monate' : isFr ? 'Capital 45 000 000 ¥ · Taux 1,85 % · 420 mois' : isJa ? '借入 4,500万円 · 金利 1.85% · 420回払い' : 'Principal ¥45,000,000 · Rate 1.85% · Term 420 months',
        resultHighlight: '¥145,629 / mo',
        breakdownNote: isDe ? 'Gesamtzinsen ¥16.164.061 · Rückzahlung ¥61.164.061' : isFr ? 'Intérêts 16 164 061 ¥ · Total 61 164 061 ¥' : isJa ? '総利息 16,164,061円 · 総返済額 61,164,061円' : 'Total Interest ¥16,164,061 (26.4%) · Total Repayment ¥61,164,061',
      },
    ].map(({ regionLabel, scenarioTitle, inputsSummary, resultHighlight, breakdownNote }) => ({
      regionLabel,
      scenarioTitle,
      inputsSummary,
      resultHighlight,
      breakdownNote,
    }));
  }

  if (toolKey === 'sip') {
    return [
      {
        regionLabel: 'US 401(k) / S&P 500 ($ USD)',
        scenarioTitle: isDe ? 'US 401(k) / Index-Sparplan 20 Jahre' : isFr ? 'Épargne US 401(k) / S&P 500 (20 ans)' : isJa ? '米国 401(k) / S&P 500 積立（20年）' : 'US 401(k) & S&P 500 Compounding',
        inputsSummary: isDe ? 'Start $10.000 + $600/M · 8,0 % p.a. · 20 Jahre' : isFr ? 'Initial 10 000 $ + 600 $/m · 8,0 %/an · 20 ans' : isJa ? '初期 $10,000 + 月 $600 · 年利 8.0% · 20年間' : 'Initial $10,000 + $600/mo · 8.0% p.a. · 20 years',
        resultHighlight: '$405,036.36',
        breakdownNote: isDe ? 'Eingezahlt $154.000 · Zinseszinsertrag +$251.036,36 (62 %)' : isFr ? 'Versé 154 000 $ · Gains composés +251 036,36 $' : isJa ? '元本 $154,000 · 複利運用益 +$251,036.36（利益比率62.0%）' : 'Principal $154,000 · Compound Gains +$251,036.36 (62.0%)',
      },
      {
        regionLabel: 'UK Stocks & Shares ISA (£ GBP)',
        scenarioTitle: isDe ? 'UK ISA Steuerfrei-Depot 20 Jahre' : isFr ? 'Plan UK Stocks & Shares ISA (20 ans)' : isJa ? '英国 株式ISA 非課税積立（20年）' : 'UK Stocks & Shares ISA Growth',
        inputsSummary: isDe ? 'Start £5.000 + £500/M · 7,5 % p.a. · 20 Jahre' : isFr ? 'Initial 5 000 £ + 500 £/m · 7,5 %/an · 20 ans' : isJa ? '初期 £5,000 + 月 £500 · 年利 7.5% · 20年間' : 'Initial £5,000 + £500/mo · 7.5% p.a. · 20 years',
        resultHighlight: '£300,899.86',
        breakdownNote: isDe ? 'Eingezahlt £125.000 · Ertrag +£175.899,86 (steuerfrei im ISA)' : isFr ? 'Versé 125 000 £ · Gains +175 899,86 £ (nets d’impôt ISA)' : isJa ? '元本 £125,000 · 運用益 +£175,899.86（ISA非課税）' : 'Invested £125,000 · Tax-Free Gains +£175,899.86',
      },
      {
        regionLabel: 'DE ETF-Sparplan / FR PEA (€ EUR)',
        scenarioTitle: isDe ? 'ETF-Sparplan / PEA über 20 Jahre' : isFr ? 'PEA / ETF-Sparplan sur 20 ans' : isJa ? '欧州 ETF積立 / PEA 20年運用' : 'Germany ETF-Sparplan & France PEA',
        inputsSummary: isDe ? 'Start 5.000 € + 400 €/M · 7,5 % p.a. · 20 Jahre' : isFr ? 'Initial 5 000 € + 400 €/m · 7,5 %/an · 20 ans' : isJa ? '初期 €5,000 + 月 €400 · 年利 7.5% · 20年間' : 'Initial €5,000 + €400/mo · 7.5% p.a. · 20 years',
        resultHighlight: '€245,180.71',
        breakdownNote: isDe ? 'Eingezahlt 101.000 € · Wertzuwachs +144.180,71 €' : isFr ? 'Versé 101 000 € · Plus-value +144 180,71 €' : isJa ? '元本 €101,000 · 複利増加 +€144,180.71' : 'Invested €101,000 · Compound Gain +€144,180.71',
      },
      {
        regionLabel: 'Japan New NISA (¥ JPY)',
        scenarioTitle: isDe ? 'Japan Neues NISA Tsumitate 20 Jahre' : isFr ? 'Nouveau NISA Japonais sur 20 ans' : isJa ? '日本 新NISA つみたて投資（20年）' : 'Japan New NISA Tsumitate Compounding',
        inputsSummary: isDe ? 'Start ¥500.000 + ¥50.000/M · 6,5 % p.a. · 20 Jahre' : isFr ? 'Initial 500 000 ¥ + 50 000 ¥/m · 6,5 %/an · 20 ans' : isJa ? '初期 50万円 + 月 5万円 · 年利 6.5% · 20年間' : 'Initial ¥500,000 + ¥50,000/mo · 6.5% p.a. · 20 years',
        resultHighlight: '¥26,481,948',
        breakdownNote: isDe ? 'Eingezahlt ¥12,5 Mio. · Steuerfreier Gewinn +¥13.981.948' : isFr ? 'Versé 12,5 M¥ · Gains +13 981 948 ¥' : isJa ? '投資元本 1,250万円 · 非課税運用益 +1,398万円' : 'Invested ¥12,500,000 · Tax-Free Gain +¥13,981,948',
      },
    ];
  }

  if (toolKey === 'tax') {
    return [
      {
        regionLabel: 'US Paycheck ($ USD)',
        scenarioTitle: isDe ? 'US Bundes- & Staatssteuer + FICA' : isFr ? 'Salaire Net US (Fédéral + État + FICA)' : isJa ? '米国 給与手取り（連邦+州+FICA）' : 'US Federal + State + FICA Paycheck',
        inputsSummary: isDe ? '$95.000 Brutto · 6 % 401(k) · 5 % State Tax' : isFr ? '95 000 $ brut · 6 % 401(k) · 5 % État' : isJa ? '年収 $95,000 · 401(k) 6% · 州税 5%' : 'Gross $95,000/yr · 6% 401(k) · 5% State Tax',
        resultHighlight: '$5,679 / mo',
        breakdownNote: isDe ? 'Jahresnetto ~$68.142 nach Steuer, FICA & Altersvorsorge' : isFr ? 'Net annuel ~68 142 $ après IR, FICA et 401(k)' : isJa ? '年間手取り 約$68,142（税金・FICA・401k控除後）' : 'Annual Net ~$68,142 after Federal/State tax, FICA & 401(k)',
      },
      {
        regionLabel: 'UK PAYE + NI (£ GBP)',
        scenarioTitle: isDe ? 'UK PAYE (1257L) & National Insurance' : isFr ? 'Salaire Net UK PAYE (1257L) & NI' : isJa ? '英国 PAYE & 国民保険（Class 1 NI）' : 'UK PAYE + Class 1 National Insurance',
        inputsSummary: isDe ? '£60.000 Brutto · Tax Code 1257L · 5 % Rente' : isFr ? '60 000 £ brut · Code 1257L · 5 % Pension' : isJa ? '年収 £60,000 · Tax Code 1257L · 年金 5%' : 'Gross £60,000/yr · Code 1257L · 5% Pension',
        resultHighlight: '£3,600 / mo',
        breakdownNote: isDe ? 'Jahresnetto ~£43.196 nach PAYE, Class 1 NI & Pension' : isFr ? 'Net annuel ~43 196 £ après PAYE et Class 1 NI' : isJa ? '年間手取り 約£43,196（PAYE・NI・年金控除後）' : 'Annual Net ~£43,196 after PAYE tax, NI & pension',
      },
      {
        regionLabel: 'Germany Brutto-Netto (€ EUR)',
        scenarioTitle: isDe ? 'Deutschland Steuerklasse I (Brutto→Netto)' : isFr ? 'Allemagne Netto-Brutto (Steuerklasse I)' : isJa ? 'ドイツ Brutto-Netto（税区分 I）' : 'German Netto-Brutto (Steuerklasse I)',
        inputsSummary: isDe ? '68.000 € Brutto · Steuerklasse I · Sozialversicherung' : isFr ? '68 000 € brut · Classe I · Charges sociales' : isJa ? '年収 €68,000 · Steuerklasse I · 社保加入' : 'Gross €68,000/yr · Steuerklasse I · RV/KV/PV/AV',
        resultHighlight: '€3,426 / mo',
        breakdownNote: isDe ? 'Jahresnetto ~41.115 € nach Lohnsteuer & Sozialabgaben' : isFr ? 'Net annuel ~41 115 € après impôt et cotisations' : isJa ? '年間手取り 約€41,115（所得税・社会保険控除後）' : 'Annual Net ~€41,115 after Lohnsteuer & social insurance',
      },
      {
        regionLabel: 'France Brut/Net (€ EUR)',
        scenarioTitle: isDe ? 'Frankreich Salaire Brut → Net (Cadre)' : isFr ? 'France Salaire Brut en Net (Statut Cadre)' : isJa ? 'フランス 給与Brut→Net（Cadre管理職）' : 'French Salaire Brut/Net (Cadre)',
        inputsSummary: isDe ? '55.000 € Brutto · Cadre (~25 %) · Prélèvement à la source' : isFr ? '55 000 € brut · Cadre (~25 %) · IR à la source' : isJa ? '年収 €55,000 · Cadre（社保約25%）· 源泉徴収' : 'Gross €55,000/yr · Cadre (~25%) · Income Tax',
        resultHighlight: '€3,116 / mo',
        breakdownNote: isDe ? 'Jahresnetto ~37.392 € nach Sozialabgaben & IR' : isFr ? 'Net annuel ~37 392 € net après impôt sur le revenu' : isJa ? '年間手取り 約€37,392（社会保険・IR源泉控除後）' : 'Annual Net ~€37,392 after social charges & IR withholding',
      },
      {
        regionLabel: 'Japan Take-Home (¥ JPY)',
        scenarioTitle: isDe ? 'Japan Gehalt-Netto (Shakai Hoken + Steuer)' : isFr ? 'Salaire Net Japon (Shakai Hoken + IR)' : isJa ? '日本 年収手取り計算（社保・所得・住民税）' : 'Japan Annual-to-Monthly Take-Home',
        inputsSummary: isDe ? '¥6.500.000 Brutto · 14,8 % Sozial · 10 % Juminzei' : isFr ? '6 500 000 ¥ brut · Shakai Hoken 14,8 % · 10 %' : isJa ? '額面年収 650万円 · 社保約14.8% · 住民税10%' : 'Gross ¥6,500,000/yr · Shakai Hoken + Income/Resident Tax',
        resultHighlight: '¥412,767 / mo',
        breakdownNote: isDe ? 'Jahresnetto ~¥4.953.200 (Effektive Abzugsquote ~23,8 %)' : isFr ? 'Net annuel ~4 953 200 ¥ (retenues ~23,8 %)' : isJa ? '年間手取り 約495.3万円（手取り率 約76.2%）' : 'Annual Net ~¥4,953,200 (~76.2% take-home ratio)',
      },
    ];
  }

  if (toolKey === 'invoice') {
    return [
      {
        regionLabel: 'US IRS / EIN Invoice ($ USD)',
        scenarioTitle: isDe ? 'US-Rechnung mit EIN & Sales Tax' : isFr ? 'Facture US conforme IRS (EIN + Sales Tax)' : isJa ? '米国 IRS準拠 B2B請求書（EIN記載）' : 'US IRS-Compliant B2B Invoice',
        inputsSummary: '$4,200.00 Subtotal · 8.25% Sales Tax · Seller EIN 84-2910456',
        resultHighlight: '$4,546.50 Due',
        breakdownNote: 'Net $4,200.00 + Sales Tax $346.50 = $4,546.50 USD',
      },
      {
        regionLabel: 'UK VAT Invoice (£ GBP)',
        scenarioTitle: isDe ? 'UK VAT-Rechnung (20 % VAT)' : isFr ? 'Facture UK avec TVA 20 % (GB VAT)' : isJa ? '英国 HMRC VAT請求書（20% VAT）' : 'UK HMRC VAT Invoice (20% VAT)',
        inputsSummary: '£3,500.00 Net · 20% UK VAT · GB VAT No. GB999999973',
        resultHighlight: '£4,200.00 Total',
        breakdownNote: 'Net £3,500.00 + 20% VAT £700.00 = £4,200.00 GBP',
      },
      {
        regionLabel: 'German Rechnung (€ EUR)',
        scenarioTitle: isDe ? 'Deutsche Rechnung nach § 14 UStG' : isFr ? 'Rechnung Allemande § 14 UStG (19 % MwSt.)' : isJa ? 'ドイツ § 14 UStG請求書（19% MwSt）' : 'German Rechnung (§ 14 UStG + USt-IdNr.)',
        inputsSummary: '€3,200.00 Netto · 19% MwSt. · USt-IdNr. DE298765432',
        resultHighlight: '€3,808.00 Brutto',
        breakdownNote: 'Netto 3.200,00 € + 19 % MwSt. 608,00 € = 3.808,00 €',
      },
      {
        regionLabel: 'French Facture (€ EUR)',
        scenarioTitle: isDe ? 'Französische Facture (SIRET + TVA 20 %)' : isFr ? 'Facture Française (SIRET + TVA 20 %)' : isJa ? 'フランス 請求書Facture（SIRET・20% TVA）' : 'French Facture (TVA 20% & SIRET)',
        inputsSummary: '3 000,00 € HT · TVA 20 % · SIRET 73282932000074',
        resultHighlight: '3 600,00 € TTC',
        breakdownNote: 'Montant HT 3 000,00 € + TVA 600,00 € = 3 600,00 € TTC',
      },
      {
        regionLabel: 'Japan Invoice (¥ JPY)',
        scenarioTitle: isDe ? 'Japan Qualifizierte Rechnung (T-Nummer)' : isFr ? 'Facture Japon (Numéro T & 10 %)' : isJa ? '日本 インボイス制度対応 適格請求書' : 'Japan Qualified Invoice (T-Number)',
        inputsSummary: '¥300,000 小計 · 消費税 10% · T1234567890123',
        resultHighlight: '¥330,000 税込',
        breakdownNote: '税抜 300,000円 + 10%対象消費税 30,000円 = 330,000円',
      },
    ];
  }

  if (toolKey === 'paystub') {
    return [
      {
        regionLabel: 'US Paystub ($ USD)',
        scenarioTitle: isDe ? 'US W-2 Monats-Paystub' : isFr ? 'Bulletin de Paie US (Style W-2)' : isJa ? '米国 W-2スタイル月次ペイスタブ' : 'US W-2 Style Monthly Paystub',
        inputsSummary: '$7,500 Gross · Fed+State Tax $1,146 · FICA $574 · 401(k) $350',
        resultHighlight: '$5,430.00 Net',
        breakdownNote: 'Gross $7,500.00 − Deductions $2,070.00 = $5,430.00 Net Pay',
      },
      {
        regionLabel: 'UK PAYE Payslip (£ GBP)',
        scenarioTitle: isDe ? 'UK PAYE Lohnabrechnung (1257L)' : isFr ? 'Fiche de Paie UK PAYE (1257L)' : isJa ? '英国 PAYE月次ペイスリップ（1257L）' : 'UK PAYE Monthly Payslip',
        inputsSummary: '£4,800 Gross · PAYE £765 · Class 1 NI £295 · Pension £250',
        resultHighlight: '£3,490.00 Net',
        breakdownNote: 'Gross £4,800.00 − Deductions £1,310.00 = £3,490.00 Net Pay',
      },
      {
        regionLabel: 'German Gehaltsabrechnung (€ EUR)',
        scenarioTitle: isDe ? 'Gehaltsabrechnung (§ 108 GewO)' : isFr ? 'Gehaltsabrechnung Allemande' : isJa ? 'ドイツ 給与明細（Gehaltsabrechnung）' : 'German Monthly Gehaltsabrechnung',
        inputsSummary: '5.200 € Brutto · Lohnsteuer 895 € · Sozialabg. 1.050 €',
        resultHighlight: '3.255,00 € Netto',
        breakdownNote: 'Brutto 5.200,00 € − Abzüge 1.945,00 € = 3.255,00 € Auszahlung',
      },
      {
        regionLabel: 'French Bulletin de Paie (€ EUR)',
        scenarioTitle: isDe ? 'Französische Fiche de Paie' : isFr ? 'Bulletin de Paie France (Mensuel)' : isJa ? 'フランス 給与明細（Bulletin de Paie）' : 'French Monthly Bulletin de Paie',
        inputsSummary: '4 400 € Brut · Cotisations 995 € · IR à la source 390 €',
        resultHighlight: '3 015,00 € Net',
        breakdownNote: 'Brut 4 400,00 € − Retenues 1 385,00 € = 3 015,00 € Net à payer',
      },
      {
        regionLabel: 'Japan 給与明細 (¥ JPY)',
        scenarioTitle: isDe ? 'Japan Monats-Gehaltsnachweis' : isFr ? 'Fiche de Paie Japon (給与明細)' : isJa ? '日本 月次給与明細書（東京モデル）' : 'Japan Monthly Payroll Statement (給与明細)',
        inputsSummary: '総支給 ¥480,000 · 社保 ¥61,500 · 源泉税 ¥14,500 · 住民税 ¥25,500',
        resultHighlight: '¥378,500 差引支給',
        breakdownNote: '総支給 480,000円 − 控除合計 101,500円 = 差引支給額 378,500円',
      },
    ];
  }

  if (toolKey === 'taxid') {
    return [
      {
        regionLabel: 'US EIN / W-9',
        scenarioTitle: isDe ? 'US-Arbeitgeber-ID (EIN) Prüfung' : isFr ? 'Validation EIN Fédéral US' : isJa ? '米国 連邦雇用者番号（EIN）検証' : 'US Federal EIN Prefix & Format Check',
        inputsSummary: 'Input: 84-2910456 · Format XX-XXXXXXX · IRS Campus 84',
        resultHighlight: 'VALID (IRS Prefix 84)',
        breakdownNote: isDe ? 'Gültiges 9-stelliges IRS-Format ohne ungültige Präfixe' : isFr ? 'Format IRS à 9 chiffres et préfixe campus actif valides' : isJa ? '9桁書式 XX-XXXXXXX と有効なIRSキャンパス番号を確認' : 'Valid 9-digit XX-XXXXXXX syntax & active IRS campus code',
      },
      {
        regionLabel: 'UK VAT (Mod-97)',
        scenarioTitle: isDe ? 'UK VAT-Prüfziffer (HMRC Mod-97)' : isFr ? 'Contrôle TVA UK (Algorithme Mod-97)' : isJa ? '英国 VAT番号 Mod-97チェック検証' : 'UK VAT Weighted Modulo-97 Validation',
        inputsSummary: 'Input: GB999999973 · Weights [8,7,6,5,4,3,2] + 73',
        resultHighlight: 'HMRC Mod-97 PASS',
        breakdownNote: isDe ? 'Gewichtete Summe + Prüfziffer 73 teilt sauber Modulo 97' : isFr ? 'Somme pondérée + clé 73 conforme au contrôle HMRC Mod-97' : isJa ? '重み付き合計＋末尾2桁（73）がHMRC Mod-97規則に合致' : 'Weighted sum passes HMRC Modulo-97 check-digit validation',
      },
      {
        regionLabel: 'DE USt-IdNr. & FR TVA/SIRET',
        scenarioTitle: isDe ? 'EU USt-IdNr. (DE) & SIRET/TVA (FR)' : isFr ? 'TVA Intracommunautaire & SIRET (DE/FR)' : isJa ? '独 USt-IdNr.・仏 TVA / SIRET（Luhn）検証' : 'Germany USt-IdNr. & France SIRET/TVA',
        inputsSummary: 'DE298765432 (§ 27a UStG) · FR40303265045 (Key 40) · 73282932000074',
        resultHighlight: 'ALL CHECKSUMS PASS',
        breakdownNote: isDe ? 'DE + 9 Ziffern; FR TVA-Schlüssel (12+3×(SIREN mod 97)) mod 97 = 40; Luhn-Summe OK' : isFr ? 'Clé TVA FR = 40 vérifiée et SIRET 14 chiffres validé par Luhn' : isJa ? 'DE+9桁、FR TVAキー40（Mod-97）、SIRET 14桁（Luhn）全合格' : 'DE + 9 digits, FR key (12 + 3 × (SIREN mod 97)) mod 97 = 40, and 14-digit Luhn pass',
      },
      {
        regionLabel: 'Japan T-Number (Mod-9)',
        scenarioTitle: isDe ? 'Japan Invoice T-Nummer (Mod-9)' : isFr ? 'Numéro T Facture Japon (Mod-9)' : isJa ? '日本 インボイス登録番号 T番号検証' : 'Japan Qualified Invoice T-Number Check',
        inputsSummary: 'Input: T5010001000011 or T1234567890123 (T + 13 digits)',
        resultHighlight: 'NTA FORMAT + MOD-9',
        breakdownNote: isDe ? 'Prüft T + 13 Ziffern sowie die gewichtete Mod-9-Prüfziffer des NTA' : isFr ? 'Vérifie T + 13 chiffres et la clé Mod-9 de l’agence fiscale japonaise' : isJa ? 'T＋13桁書式および先頭1桁の法人番号チェックデジット（Mod-9）を検証' : 'Verifies T + 13 digits and NTA weighted Modulo-9 corporate check digit',
      },
    ];
  }

  if (toolKey === 'vat') {
    return [
      {
        regionLabel: 'US Sales Tax ($ USD)',
        scenarioTitle: isDe ? 'US Sales Tax (8,25 %) aufschlagen' : isFr ? 'Ajout Sales Tax US (8,25 %)' : isJa ? '米国 州売上税（8.25%）加算例' : 'US State Sales Tax Calculation',
        inputsSummary: '$1,000.00 Net Subtotal · 8.25% Sales Tax Rate · Exclusive Mode',
        resultHighlight: '$1,082.50 Total',
        breakdownNote: '$1,000.00 + $82.50 Sales Tax = $1,082.50 USD',
      },
      {
        regionLabel: 'UK 20% VAT (£ GBP)',
        scenarioTitle: isDe ? 'UK 20 % VAT Vor- & Rückwärtsrechnung' : isFr ? 'TVA UK 20 % (Ajout & Extraction)' : isJa ? '英国 20% VAT 外税・内税逆算例' : 'UK 20% Standard VAT Add & Reverse',
        inputsSummary: '£1,000 Net (+20% VAT) or £1,200 Gross (Extract 20% VAT)',
        resultHighlight: '£200.00 VAT (£1,200 Gross)',
        breakdownNote: 'Gross £1,200 ÷ 1.20 = £1,000.00 Net · VAT = £200.00',
      },
      {
        regionLabel: 'Germany 19% MwSt (€ EUR)',
        scenarioTitle: isDe ? 'Deutschland 19 % MwSt. Netto → Brutto' : isFr ? 'TVA Allemagne 19 % (MwSt.)' : isJa ? 'ドイツ 19% MwSt 付加価値税例' : 'Germany 19% MwSt. Standard Calculation',
        inputsSummary: '€1,000.00 Netto · 19% MwSt. (or 7% ermäßigt)',
        resultHighlight: '€1,190.00 Brutto',
        breakdownNote: 'Netto 1.000,00 € + 190,00 € MwSt. = 1.190,00 € (÷ 1,19 zur Rückrechnung)',
      },
      {
        regionLabel: 'France 20% TVA (€ EUR)',
        scenarioTitle: isDe ? 'Frankreich 20 % TVA HT → TTC' : isFr ? 'France TVA 20 % (HT ↔ TTC)' : isJa ? 'フランス 20% TVA 税込・税抜変換' : 'France 20% TVA (HT ↔ TTC)',
        inputsSummary: '1 000,00 € HT · TVA 20 % (ou 1 200,00 € TTC)',
        resultHighlight: '1 200,00 € TTC',
        breakdownNote: '1 000 € HT + 200 € TVA = 1 200 € TTC (1 200 € ÷ 1,20 = 1 000 € HT)',
      },
      {
        regionLabel: 'Japan 10% / 8% Tax (¥ JPY)',
        scenarioTitle: isDe ? 'Japan 10 % / 8 % Konsumsteuer' : isFr ? 'Japon Taxe 10 % / 8 %' : isJa ? '日本 消費税10%・軽減8%の計算例' : 'Japan 10% Standard & 8% Food Tax',
        inputsSummary: '¥100,000 税抜 · 消費税 10%（または軽減税率 8%）',
        resultHighlight: '¥110,000 税込',
        breakdownNote: '100,000円 + 10,000円(10%) = 110,000円（逆算: 110,000 ÷ 1.10 = 100,000円）',
      },
    ];
  }

  // freelance
  return [
    {
      regionLabel: 'US Consultant ($ USD)',
      scenarioTitle: isDe ? 'US-Berater Stundensatz & Agenturmarge' : isFr ? 'Consultant US : Taux Horaire & Marge' : isJa ? '米国 コンサル単価＆プロジェクト粗利率' : 'US Consultant Rate & Agency Margin',
      inputsSummary: 'Goal $80,000 · Expenses $6,000 · Tax 25% · 1,200 billable hrs/yr',
      resultHighlight: '$95.56/hr ($764.44/day)',
      breakdownNote: 'Agency quote $3,500 vs. $2,100 cost = $1,400 profit (40.0% Margin / 66.7% Markup)',
    },
    {
      regionLabel: 'UK Outside-IR35 (£ GBP)',
      scenarioTitle: isDe ? 'UK Contractor Tagessatz' : isFr ? 'TJM Contractor UK (£ GBP)' : isJa ? '英国 コントラクター日単価 (£ GBP)' : 'UK Contractor Day Rate & Margin',
      inputsSummary: 'Goal £65,000 · Expenses £4,500 · Tax 24% · 1,400 billable hrs/yr',
      resultHighlight: '£65.32/hr (£522.56/day)',
      breakdownNote: '40-hr sprint quote £2,612.78 ex-VAT · £3,135.34 inc. 20% UK VAT',
    },
    {
      regionLabel: 'DE / FR (€ EUR)',
      scenarioTitle: isDe ? 'Deutschland / Frankreich B2B-Tagessatz' : isFr ? 'TJM Consultant France / Allemagne' : isJa ? '欧州（独/仏）B2B日額単価・粗利試算' : 'Germany / France Consulting TJM & Margin',
      inputsSummary: 'Goal €62,000 · Expenses €5,000 · Tax/Social 32% · 1,280 hrs/yr',
      resultHighlight: '€76.98/hr (€615.81/day)',
      breakdownNote: '€4,500 project vs. €2,610 cost = €1,890 profit (42.0% Margin / 72.4% Markup)',
    },
    {
      regionLabel: 'Japan Freelancer (¥ JPY)',
      scenarioTitle: isDe ? 'Japan Freelancer Stundensatz' : isFr ? 'Tarif Freelance Japon (¥ JPY)' : isJa ? '日本 フリーランス単価・粗利シミュレーション' : 'Japan Freelance Hourly Rate & Margin',
      inputsSummary: '目標手取 ¥6,000,000 · 経費 ¥600,000 · 税社保 25% · 年1,200時間',
      resultHighlight: '¥7,333/時 (¥58,667/日)',
      breakdownNote: '案件売価 ¥400,000 / 原価 ¥240,000 → 粗利 ¥160,000（粗利率 40.0%・値入率 66.7%）',
    },
  ];
}

function getFifthFaq(
  toolKey: 'loan' | 'sip' | 'tax' | 'invoice' | 'paystub' | 'taxid' | 'vat',
  locale: Tier1SeoLocale,
): ToolFaqItem {
  if (toolKey === 'paystub') {
    if (locale === 'de') {
      return {
        question: 'Kann ich 2026 eine kostenlose Gehaltsabrechnung als PDF ohne Anmeldung erstellen?',
        answer: 'Ja. Wählen Sie das Deutschland-Preset, tragen Sie Bruttogehalt, Steuerklasse, Lohnsteuer und Sozialversicherung ein und laden Sie die fertige Gehaltsabrechnung 2026 sofort kostenlos ohne Anmeldung als A4-PDF herunter.',
      };
    }
    if (locale === 'fr') {
      return {
        question: 'Puis-je créer une fiche de paie PDF gratuite sans inscription en 2026 ?',
        answer: 'Oui. Sélectionnez le modèle France, ajustez le salaire brut, les cotisations et le prélèvement à la source, puis téléchargez votre bulletin de paie PDF sans filigrane et sans inscription.',
      };
    }
    if (locale === 'ja') {
      return {
        question: '2026年対応の給与明細書PDFを登録不要・無料で作成できますか？',
        answer: 'はい。日本プリセットで基本給・手当・源泉所得税・住民税・社会保険料を入力するだけで、透かしなしのA4給与明細書PDFを登録不要・完全無料で即座にダウンロードできます。',
      };
    }
    if (locale === 'uk') {
      return {
        question: 'Can I use this free UK payslip generator PDF no signup 2026 for contractor & staff records?',
        answer: 'Yes. Select the UK (£ GBP) preset to populate Tax Code 1257L, Class 1 NI, PAYE Income Tax, and pension lines, then export a clean watermark-free A4 PDF payslip in 2026 with zero signup.',
      };
    }
    return {
      question: 'Is this a free US paystub generator PDF no signup 2026?',
      answer: 'Yes. With the US ($ USD) preset selected, you can generate and download an itemized 2026 W-2 style employee paystub as a clean A4 PDF completely free with zero account signup or watermarks.',
    };
  }

  if (toolKey === 'invoice') {
    if (locale === 'de') {
      return {
        question: 'Kann ich eine Rechnung erstellen kostenlos PDF ohne Anmeldung (mit 19 % MwSt.)?',
        answer: 'Ja. Wählen Sie Deutschland (€ EUR), prüfen Sie Ihre USt-IdNr. und Rechnungspositionen mit 19 % oder 7 % MwSt., und klicken Sie auf PDF herunterladen — 100 % kostenlos, ohne Wasserzeichen und ohne Anmeldung.',
      };
    }
    if (locale === 'fr') {
      return {
        question: 'Ce générateur de facture gratuit PDF sans inscription inclut-il la TVA 20 % et le SIRET ?',
        answer: 'Oui. Sélectionnez le préréglage France pour afficher votre SIRET, votre numéro de TVA intracommunautaire, le sous-total HT, la TVA 20 % et le total TTC, puis exportez votre facture PDF gratuitement sans inscription.',
      };
    }
    if (locale === 'ja') {
      return {
        question: '請求書 作成 無料 テンプレート 登録不要でインボイスT番号も入れられますか？',
        answer: 'はい。登録不要・完全無料でT＋13桁の適格請求書登録番号や消費税10%・8%を自動反映し、そのまま取引先に送付できる透かしなしA4請求書PDFをブラウザ内で作成・保存できます。',
      };
    }
    if (locale === 'uk') {
      return {
        question: 'Can I generate a free HMRC UK VAT invoice PDF without creating an account in 2026?',
        answer: 'Yes. Pick the UK (£ GBP) preset to include your GB VAT number, 20% VAT breakdown, and sequential invoice number, and download a watermark-free A4 PDF immediately without registration.',
      };
    }
    return {
      question: 'Does this free IRS-compliant US invoice generator PDF require signup or watermarks?',
      answer: 'No signup and zero watermarks. Add your US EIN, client address, line items, and state Sales Tax rate to export a clean, print-ready 2026 PDF invoice locally in your browser.',
    };
  }

  if (toolKey === 'loan') {
    if (locale === 'de') {
      return {
        question: 'Wie beeinflusst eine höhere Tilgung die Restschuld meiner Baufinanzierung?',
        answer: 'Bereits 1 % bis 2 % höhere anfängliche Tilgung oder jährliche Sondertilgungen verkürzen die Gesamtlaufzeit deutlich und sparen bei einem 320.000-€-Darlehen oft zehntausende Euro an Zinskosten.',
      };
    }
    if (locale === 'fr') {
      return {
        question: 'Comment respecter le plafond HCSF de 35 % d’endettement pour un prêt immobilier ?',
        answer: 'Vérifiez que la mensualité calculée (hors ou avec assurance emprunteur) reste inférieure ou égale à 35 % de vos revenus nets mensuels avant impôt, en ajustant la durée jusqu’à 25 ans.',
      };
    }
    if (locale === 'ja') {
      return {
        question: '住宅ローンで金利が0.5%上がった場合の返済額の違いもすぐ試算できますか？',
        answer: 'はい。年利入力欄の数値を1.85%から2.35%などへ変更するだけで、毎月の返済額・総利息・10年間の残高推移がリアルタイムに再計算されます。',
      };
    }
    return {
      question: 'How much can shortening a 30-year mortgage to 15 or 20 years save in interest?',
      answer: 'Cutting a $350,000 mortgage at 6.50% from 360 months to 240 months raises monthly payments from $2,212 to $2,610 but cuts lifetime interest from $446,407 down to $276,304—saving over $170,000.',
    };
  }

  if (toolKey === 'sip') {
    if (locale === 'de') {
      return {
        question: 'Wie berücksichtige ich Inflation bei einem 20-Jahres-ETF-Sparplan?',
        answer: 'Geben Sie im Feld Inflation z. B. 2,5 % ein: Der Rechner zeigt Ihnen neben dem nominalen Endkapital sofort die reale Kaufkraft nach 20 Jahren in heutigem Geldwert an.',
      };
    }
    if (locale === 'fr') {
      return {
        question: 'Pourquoi le PEA est-il avantageux pour un investissement programmé sur 20 ans ?',
        answer: 'Après 5 ans de détention, les plus-values et dividendes réalisés au sein d’un PEA sont exonérés d’impôt sur le revenu (seuls les prélèvements sociaux restent dus), ce qui maximise l’effet des intérêts composés.',
      };
    }
    if (locale === 'ja') {
      return {
        question: '新NISAのつみたて投資枠で毎月5万円を20年間運用すると非課税メリットは大きいですか？',
        answer: 'はい。年利6.5%想定で元本1,200万円に対し運用益が1,300万円以上発生した場合、通常課税（約20.315%）なら約260万円超かかる税金が新NISAでは全額非課税になります。',
      };
    }
    return {
      question: 'Why does the calculator include an Inflation-Adjusted Real Value card?',
      answer: 'Showing both nominal future value (e.g., $405,036) and purchasing power adjusted for 2.5% annual inflation helps you plan realistic 2026 retirement targets for 401(k), UK ISA, or Japan NISA portfolios.',
    };
  }

  if (toolKey === 'tax') {
    if (locale === 'de') {
      return {
        question: 'Was ändert die Wahl zwischen Steuerklasse I, III und IV beim Nettogehalt?',
        answer: 'Steuerklasse I gilt für Ledige; bei Verheirateten senkt Steuerklasse III die laufenden monatlichen Lohnsteuerabzüge deutlich zugunsten des Höherverdieners (Kombination III/V), während IV/IV gleichmäßig besteuert.',
      };
    }
    if (locale === 'fr') {
      return {
        question: 'Quelle est la différence de salaire net entre statut Cadre et Non-Cadre en France ?',
        answer: 'Les cadres cotisent légèrement plus pour la retraite complémentaire et la prévoyance (~25 % de retenues salariales contre ~22 % pour un non-cadre), ce que vous pouvez basculer en un clic dans l’outil.',
      };
    }
    if (locale === 'ja') {
      return {
        question: 'iDeCoやふるさと納税を行うと手取りや住民税はどう変わりますか？',
        answer: 'iDeCoなどの所得控除を増やすと課税所得が下がり、所得税と翌年の住民税が軽減されます。老後資金積立欄に掛金割合を入れて手取り変動を確認できます。',
      };
    }
    return {
      question: 'How does pre-tax 401(k) or UK pension salary sacrifice lower my effective tax rate?',
      answer: 'Pre-tax retirement contributions reduce your taxable income dollar-for-dollar (or pound-for-pound) from your top marginal tax bracket first, lowering total tax withheld while boosting long-term savings.',
    };
  }

  if (toolKey === 'taxid') {
    if (locale === 'de') {
      return {
        question: 'Kann ich eine deutsche USt-IdNr. (DE) und französische TVA-Nummer sofort testen?',
        answer: 'Ja. Wählen Sie DE-USTID oder FR-TVA bzw. FR-SIRET, geben Sie die Nummer ein und prüfen Sie sofort Syntax und mathematische Prüfziffern (Mod-97 / Luhn) lokal im Browser.',
      };
    }
    if (locale === 'fr') {
      return {
        question: 'Comment vérifier la validité mathématique d’un SIRET et d’un numéro de TVA FR ?',
        answer: 'Le vérificateur contrôle les 14 chiffres du SIRET par l’algorithme de Luhn et recalcule la clé à 2 chiffres du N° de TVA français selon la formule officielle (12 + 3 × (SIREN mod 97)) mod 97.',
      };
    }
    if (locale === 'ja') {
      return {
        question: '取引先の適格請求書発行事業者番号（T番号）が正しい書式か無料で確認できますか？',
        answer: 'はい。T＋13桁の書式チェックに加えて、国税庁の法人番号チェックデジット（Mod-9）の検証まで登録不要・完全ローカルで瞬時に行えます。',
      };
    }
    return {
      question: 'Does this Tax ID validator cover US EIN, UK VAT (Mod-97), DE USt-IdNr., FR SIRET, and Japan T-Numbers?',
      answer: 'Yes. All major 2026 Tier-1 business tax formats and mathematical check digits (HMRC Mod-97, INSEE Luhn, French TVA Mod-97, and Japan NTA Mod-9) are verified instantaneously client-side.',
    };
  }

  // vat
  if (locale === 'de') {
    return {
      question: 'Wie berechne ich aus einem Bruttobetrag die enthaltene 19 % MwSt. heraus?',
      answer: 'Wählen Sie „Extract MwSt (Brutto → Netto)“ oder teilen Sie den Bruttobetrag durch 1,19 (bei 7 % durch 1,07). Aus 1.190 € Brutto werden exakt 1.000 € Netto und 190 € MwSt.',
    };
  }
  if (locale === 'fr') {
    return {
      question: 'Comment passer rapidement d’un prix TTC à un prix HT avec une TVA à 20 % ?',
      answer: 'Sélectionnez le mode d’extraction (TTC → HT) avec le préréglage France (20 %) : l’outil divise le montant TTC par 1,20 pour isoler le montant HT et la TVA.',
    };
  }
  if (locale === 'ja') {
    return {
      question: '税込価格から消費税10%（または軽減税率8%）を逆算して税抜価格を出す方法は？',
      answer: '「税込み→税抜き逆算（Inclusive）」を選び、税率に10%（食品等は8%）を指定してください。税込額を1.10または1.08で割った正確な税抜価格と消費税額が表示されます。',
    };
  }
  return {
    question: 'Why should I divide by 1.20 instead of subtracting 20% to extract UK VAT or French TVA?',
    answer: 'Taking 20% off £120 gives £96—which is wrong because 20% was originally added to £100. Dividing gross £120 by 1.20 recovers the true £100.00 net price and £20.00 VAT.',
  };
}

export function getTier1DeepContent(
  slug: string,
  lang: LangCode,
): {
  examplesHeading: string;
  workedExamples: Tier1WorkedExample[];
  comparisonTable: Tier1ComparisonTable;
  fifthFaq: ToolFaqItem;
} | null {
  const locale: Tier1SeoLocale =
    lang === 'uk' || lang === 'de' || lang === 'fr' || lang === 'ja' ? lang : 'en';

  const keyMap: Record<
    string,
    'loan' | 'sip' | 'tax' | 'invoice' | 'paystub' | 'taxid' | 'vat' | 'freelance'
  > = {
    'emi-loan-calculator': 'loan',
    'home-loan-emi-calculator': 'loan',
    'car-loan-emi-calculator-global': 'loan',
    'sip-calculator': 'sip',
    'salary-calculator': 'tax',
    'invoice-generator-global': 'invoice',
    'salary-slip-generator': 'paystub',
    'global-tax-id-checker': 'taxid',
    'gst-tax-calculator': 'vat',
    'freelance-rate-calculator': 'freelance',
  };

  const toolKey = keyMap[slug];
  if (!toolKey) return null;

  const tableHeading = buildComparisonTableHeading(locale);
  const fifthFaq =
    toolKey === 'freelance'
      ? FREELANCE_RATE_TIER1_SEO[locale].faqs[4]
      : getFifthFaq(toolKey, locale);

  return {
    examplesHeading: buildExamplesHeading(locale),
    workedExamples: getWorkedExamples(toolKey, locale),
    comparisonTable: {
      heading: tableHeading.heading,
      subtitle: tableHeading.subtitle,
      columns: COMP_COLS[locale][toolKey],
      rows: getComparisonRows(toolKey, locale),
    },
    fifthFaq,
  };
}

export interface HighValueDirectoryItem {
  slug: string;
  label: string;
  tag: string;
}

export interface HighValueDirectoryCopy {
  heading: string;
  subtitle: string;
  items: HighValueDirectoryItem[];
}

export function getHighValueFinanceDirectory(lang: LangCode): HighValueDirectoryCopy {
  if (lang === 'de') {
    return {
      heading: 'Finanz-, Steuer- & Business-Tools mit höchstem Nutzen',
      subtitle: 'Kostenlose Profi-Rechner & PDF-Generatoren für € EUR, $ USD, £ GBP & ¥ JPY — 100 % lokal ohne Anmeldung.',
      items: [
        { slug: 'emi-loan-calculator', label: 'Kredit- & Hypothekenrechner', tag: 'Baufinanzierung €/$' },
        { slug: 'sip-calculator', label: 'Zinseszins- & ETF-Sparplan', tag: '401k / ISA / Sparplan' },
        { slug: 'salary-calculator', label: 'Brutto-Netto-Gehaltsrechner', tag: 'Steuerklasse I–VI' },
        { slug: 'invoice-generator-global', label: 'Rechnung Generator PDF', tag: '19% MwSt. § 14 UStG' },
        { slug: 'salary-slip-generator', label: 'Gehaltsabrechnung PDF', tag: 'Lohnsteuer & SV' },
        { slug: 'global-tax-id-checker', label: 'USt-IdNr., VAT & EIN Prüfer', tag: 'DE / FR / UK / US' },
        { slug: 'gst-tax-calculator', label: 'MwSt., TVA & Sales Tax Rechner', tag: '19% / 20% / 10%' },
        { slug: 'freelance-rate-calculator', label: 'Stundensatz & Gewinnmarge', tag: 'Marge vs. Aufschlag' },
      ],
    };
  }
  if (lang === 'fr') {
    return {
      heading: 'Outils Finance, Paie & Facturation Haute Valeur',
      subtitle: 'Calculateurs multi-devises et générateurs PDF conformes sans inscription (€ EUR, £ GBP, $ USD, ¥ JPY).',
      items: [
        { slug: 'emi-loan-calculator', label: 'Simulateur Prêt & Crédit Immo', tag: 'Amortissement €/$' },
        { slug: 'sip-calculator', label: 'Intérêts Composés & PEA', tag: 'PEA / ISA / 401k' },
        { slug: 'salary-calculator', label: 'Calcul Salaire Brut en Net', tag: 'Cadre / Non-Cadre' },
        { slug: 'invoice-generator-global', label: 'Générateur de Facture PDF', tag: 'TVA 20% & SIRET' },
        { slug: 'salary-slip-generator', label: 'Générateur Fiche de Paie PDF', tag: 'Bulletin mensuel' },
        { slug: 'global-tax-id-checker', label: 'Vérificateur TVA, SIRET & EIN', tag: 'Mod-97 / Luhn' },
        { slug: 'gst-tax-calculator', label: 'Calculateur TVA, MwSt & Taxe', tag: 'HT ↔ TTC 20%' },
        { slug: 'freelance-rate-calculator', label: 'Calculateur TJM & Taux de Marque', tag: 'Marge Agence %' },
      ],
    };
  }
  if (lang === 'ja') {
    return {
      heading: '高機能 金融・税金・請求書ビジネスツール',
      subtitle: '日本円（¥ JPY）・米ドル（$ USD）・英ポンド（£ GBP）・ユーロ（€ EUR）対応 — 登録不要・完全無料。',
      items: [
        { slug: 'emi-loan-calculator', label: '住宅ローン・返済シミュレーション', tag: '35年ローン計算' },
        { slug: 'sip-calculator', label: '新NISA・複利積立計算', tag: 'NISA / 401k' },
        { slug: 'salary-calculator', label: '年収手取り・所得税計算', tag: '社保・住民税対応' },
        { slug: 'invoice-generator-global', label: '無料 請求書作成 PDF', tag: 'インボイスT番号' },
        { slug: 'salary-slip-generator', label: '給与明細書 PDF作成', tag: '支給・控除明細' },
        { slug: 'global-tax-id-checker', label: 'T番号・VAT・EIN 検証', tag: 'Mod-9 / Mod-97' },
        { slug: 'gst-tax-calculator', label: '消費税・VAT・売上税計算', tag: '10% / 8% 逆算' },
        { slug: 'freelance-rate-calculator', label: 'フリーランス時給・粗利率計算', tag: '利益率・値入率' },
      ],
    };
  }
  return {
    heading: 'High-Value Finance & Business Tools',
    subtitle: 'Free multi-currency calculators & watermark-free PDF generators for US ($), UK (£), EU (€), and Japan (¥) — zero signup.',
    items: [
      { slug: 'emi-loan-calculator', label: 'Loan & Mortgage EMI Calculator', tag: '30-Yr US / UK / EU / JP' },
      { slug: 'sip-calculator', label: 'Compound Interest & SIP Calculator', tag: '401(k) / ISA / NISA' },
      { slug: 'salary-calculator', label: 'Take-Home Pay & Income Tax', tag: 'US / PAYE / DE / FR' },
      { slug: 'invoice-generator-global', label: 'Free Invoice Generator PDF', tag: 'EIN / VAT / § 14 / T-No.' },
      { slug: 'salary-slip-generator', label: 'Paystub & Salary Slip PDF', tag: 'US / UK / EU / JP' },
      { slug: 'global-tax-id-checker', label: 'Global Tax ID, VAT & EIN Validator', tag: 'Mod-97 / Luhn / Mod-9' },
      { slug: 'gst-tax-calculator', label: 'VAT, MwSt, TVA & Sales Tax', tag: '20% / 19% / 10% Tax' },
      { slug: 'freelance-rate-calculator', label: 'Freelance Rate & Profit Margin', tag: 'Hourly / Margin / Markup' },
    ],
  };
}
