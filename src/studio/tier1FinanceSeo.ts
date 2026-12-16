import type { LangCode } from './i18n';
import type { ToolFaqItem } from './toolSeo';
import {
  FREELANCE_RATE_TIER1_SEO,
  getTier1DeepContent,
  type Tier1ComparisonTable,
  type Tier1WorkedExample,
} from './tier1DeepGuides';

export type Tier1PresetId = 'us' | 'uk' | 'de' | 'fr' | 'ja';

export interface Tier1CountryPreset {
  id: Tier1PresetId;
  shortCode: string;
  countryName: string;
  nativeName: string;
  currencyCode: string;
  currencySymbol: string;
  localeFormat: string;
  taxLabel: string;
  defaultTaxRate: number;
  taxIdLabel: string;
  taxIdPlaceholder: string;
  taxIdSample: string;
  invoiceTitle: string;
  invoiceFilenamePrefix: string;
  payslipTitle: string;
  payslipFilenamePrefix: string;
  loanDefaults: {
    principal: number;
    rate: number;
    months: number;
    label: string;
  };
  sipDefaults: {
    monthly: number;
    initial: number;
    rate: number;
    years: number;
    accountLabel: string;
  };
  salaryDefaults: {
    annualGross: number;
    retirementPct: number;
    retirementLabel: string;
    stateOrExtraPct: number;
    extraLabel: string;
    taxSystemLabel: string;
  };
  invoiceDefaults: {
    sellerName: string;
    sellerAddress: string;
    sellerTaxId: string;
    clientName: string;
    clientAddress: string;
    clientTaxId: string;
    items: Array<{ description: string; qty: number; unitPrice: number }>;
    paymentNote: string;
    labels: {
      invoiceNo: string;
      issueDate: string;
      dueDate: string;
      from: string;
      billTo: string;
      description: string;
      qty: string;
      unitPrice: string;
      amount: string;
      subtotal: string;
      tax: string;
      totalDue: string;
      notes: string;
    };
  };
  payslipDefaults: {
    companyName: string;
    companyAddress: string;
    employeeName: string;
    employeeIdLabel: string;
    employeeId: string;
    taxRefLabel: string;
    taxRefValue: string;
    role: string;
    payPeriod: string;
    basicPay: number;
    allowances: number;
    allowancesLabel: string;
    incomeTax: number;
    incomeTaxLabel: string;
    socialContribution: number;
    socialLabel: string;
    retirement: number;
    retirementLabel: string;
    labels: {
      earnings: string;
      deductions: string;
      basicPay: string;
      grossPay: string;
      totalDeductions: string;
      netPay: string;
      payPeriod: string;
      employee: string;
      employer: string;
      footerNote: string;
    };
  };
  taxIdDefaults: {
    idType: string;
    sampleCode: string;
    formatSummary: string;
  };
}

export const TIER1_PRESET_ORDER: Tier1PresetId[] = ['us', 'uk', 'de', 'fr', 'ja'];

export const TIER1_COUNTRY_PRESETS: Record<Tier1PresetId, Tier1CountryPreset> = {
  us: {
    id: 'us',
    shortCode: 'US',
    countryName: 'United States',
    nativeName: 'US ($ USD)',
    currencyCode: 'USD',
    currencySymbol: '$',
    localeFormat: 'en-US',
    taxLabel: 'Sales Tax',
    defaultTaxRate: 8.25,
    taxIdLabel: 'Federal EIN',
    taxIdPlaceholder: '12-3456789',
    taxIdSample: '84-2910456',
    invoiceTitle: 'INVOICE',
    invoiceFilenamePrefix: 'us-invoice',
    payslipTitle: 'EARNINGS STATEMENT / PAYSTUB',
    payslipFilenamePrefix: 'us-paystub',
    loanDefaults: {
      principal: 350000,
      rate: 6.5,
      months: 360,
      label: 'US 30-Year Fixed Mortgage ($ USD)',
    },
    sipDefaults: {
      monthly: 750,
      initial: 10000,
      rate: 8.5,
      years: 20,
      accountLabel: '401(k) / Roth IRA / Index ETF',
    },
    salaryDefaults: {
      annualGross: 85000,
      retirementPct: 6,
      retirementLabel: '401(k) Pre-Tax Contribution (%)',
      stateOrExtraPct: 5,
      extraLabel: 'State Income Tax Rate (%)',
      taxSystemLabel: 'US Federal + State + FICA (Social Security & Medicare)',
    },
    invoiceDefaults: {
      sellerName: 'Apex Digital Studio LLC',
      sellerAddress: '548 Market St, San Francisco, CA 94104, USA',
      sellerTaxId: '84-2910456',
      clientName: 'Northwind Commerce Inc.',
      clientAddress: '350 Fifth Ave, New York, NY 10118, USA',
      clientTaxId: '91-4821039',
      items: [
        { description: 'Product Strategy & UX Consulting', qty: 1, unitPrice: 2400 },
        { description: 'Frontend Engineering Sprint (Hours)', qty: 20, unitPrice: 95 },
        { description: 'Technical SEO & Core Web Vitals Audit', qty: 1, unitPrice: 650 },
      ],
      paymentNote: 'Payment due within 15 days via ACH / Wire Transfer. Thank you for your business.',
      labels: {
        invoiceNo: 'Invoice #',
        issueDate: 'Issue Date',
        dueDate: 'Due Date',
        from: 'From (Seller)',
        billTo: 'Bill To (Client)',
        description: 'Description',
        qty: 'Qty',
        unitPrice: 'Unit Price',
        amount: 'Amount',
        subtotal: 'Subtotal',
        tax: 'Sales Tax',
        totalDue: 'Total Due (USD)',
        notes: 'Payment Terms & Notes',
      },
    },
    payslipDefaults: {
      companyName: 'Apex Digital Studio LLC (EIN: 84-2910456)',
      companyAddress: '548 Market St, San Francisco, CA 94104',
      employeeName: 'Jordan Carter',
      employeeIdLabel: 'Employee ID / SSN (Last 4)',
      employeeId: 'EMP-1042 · ***-**-4821',
      taxRefLabel: 'Filing Status / W-4',
      taxRefValue: 'Single · Federal + CA State',
      role: 'Senior Software Engineer',
      payPeriod: 'Monthly Payroll',
      basicPay: 6500,
      allowances: 600,
      allowancesLabel: 'Bonus / Remote Stipend',
      incomeTax: 1380,
      incomeTaxLabel: 'Federal & State Income Tax',
      socialContribution: 543,
      socialLabel: 'FICA (Social Security + Medicare)',
      retirement: 426,
      retirementLabel: '401(k) Pre-Tax Contribution',
      labels: {
        earnings: 'Earnings',
        deductions: 'Taxes & Deductions',
        basicPay: 'Base Salary',
        grossPay: 'Gross Earnings',
        totalDeductions: 'Total Deductions',
        netPay: 'Net Take-Home Pay (USD)',
        payPeriod: 'Pay Period',
        employee: 'Employee Details',
        employer: 'Employer',
        footerNote: 'Generated 100% locally in your browser — review figures against IRS/state payroll withholding tables.',
      },
    },
    taxIdDefaults: {
      idType: 'US-EIN',
      sampleCode: '84-2910456',
      formatSummary: 'XX-XXXXXXX (9 digits with IRS campus prefix)',
    },
  },

  uk: {
    id: 'uk',
    shortCode: 'UK',
    countryName: 'United Kingdom',
    nativeName: 'UK (£ GBP)',
    currencyCode: 'GBP',
    currencySymbol: '£',
    localeFormat: 'en-GB',
    taxLabel: 'VAT',
    defaultTaxRate: 20,
    taxIdLabel: 'VAT Reg. / UTR No.',
    taxIdPlaceholder: 'GB999999973',
    taxIdSample: 'GB999999973',
    invoiceTitle: 'VAT INVOICE',
    invoiceFilenamePrefix: 'uk-vat-invoice',
    payslipTitle: 'UK PAYSLIP (PAYE)',
    payslipFilenamePrefix: 'uk-payslip',
    loanDefaults: {
      principal: 280000,
      rate: 4.95,
      months: 300,
      label: 'UK 25-Year Residential Mortgage (£ GBP)',
    },
    sipDefaults: {
      monthly: 500,
      initial: 5000,
      rate: 7.5,
      years: 20,
      accountLabel: 'UK Stocks & Shares ISA / SIPP',
    },
    salaryDefaults: {
      annualGross: 52000,
      retirementPct: 5,
      retirementLabel: 'Workplace Pension Contribution (%)',
      stateOrExtraPct: 0,
      extraLabel: 'Student Loan / Extra Deduction (%)',
      taxSystemLabel: 'UK HMRC PAYE Income Tax (1257L) + Class 1 National Insurance',
    },
    invoiceDefaults: {
      sellerName: 'Thames Advisory Partners Ltd',
      sellerAddress: '22 Bishopsgate, London EC2N 4BQ, United Kingdom',
      sellerTaxId: 'GB999999973',
      clientName: 'Albion Retail Group plc',
      clientAddress: '100 King Street, Manchester M2 4WU, United Kingdom',
      clientTaxId: 'GB123456782',
      items: [
        { description: 'Digital Marketing & SEO Retainer', qty: 1, unitPrice: 1800 },
        { description: 'Web Platform Optimisation (Days)', qty: 3, unitPrice: 450 },
        { description: 'Analytics & Conversion Audit', qty: 1, unitPrice: 550 },
      ],
      paymentNote: 'Payment terms: 14 days via Faster Payments / BACS. HMRC-compliant VAT Invoice.',
      labels: {
        invoiceNo: 'Invoice No.',
        issueDate: 'Tax Point / Date',
        dueDate: 'Payment Due',
        from: 'Supplier Details',
        billTo: 'Customer Details',
        description: 'Description of Goods / Services',
        qty: 'Qty',
        unitPrice: 'Net Rate',
        amount: 'Net Amount',
        subtotal: 'Net Subtotal',
        tax: 'UK VAT',
        totalDue: 'Total Payable (GBP)',
        notes: 'Payment Details & VAT Notes',
      },
    },
    payslipDefaults: {
      companyName: 'Thames Advisory Partners Ltd (PAYE Ref: 120/AB45678)',
      companyAddress: '22 Bishopsgate, London EC2N 4BQ, UK',
      employeeName: 'Oliver Bennett',
      employeeIdLabel: 'NI Number / Payroll No.',
      employeeId: 'QQ 12 34 56 C · PAY-204',
      taxRefLabel: 'HMRC Tax Code / UTR',
      taxRefValue: '1257L · Cumulative PAYE',
      role: 'Lead Operations Manager',
      payPeriod: 'Monthly (Tax Month)',
      basicPay: 4333,
      allowances: 250,
      allowancesLabel: 'London Weighting / Allowance',
      incomeTax: 682,
      incomeTaxLabel: 'PAYE Income Tax',
      socialContribution: 279,
      socialLabel: 'Class 1 National Insurance (NI)',
      retirement: 217,
      retirementLabel: 'Workplace Pension (5%)',
      labels: {
        earnings: 'Payments',
        deductions: 'Deductions (PAYE & NI)',
        basicPay: 'Basic Salary',
        grossPay: 'Total Gross Pay',
        totalDeductions: 'Total Deductions',
        netPay: 'Net Pay (GBP)',
        payPeriod: 'Pay Period',
        employee: 'Employee Details',
        employer: 'Employer',
        footerNote: 'Browser-generated HMRC-style payslip — verify statutory deductions with official payroll records.',
      },
    },
    taxIdDefaults: {
      idType: 'UK-VAT',
      sampleCode: 'GB999999973',
      formatSummary: 'GB + 9 digits (Mod-97 verified) or 12 digits / UTR (10 digits) / NI',
    },
  },

  de: {
    id: 'de',
    shortCode: 'DE',
    countryName: 'Germany',
    nativeName: 'Deutschland (€ EUR)',
    currencyCode: 'EUR',
    currencySymbol: '€',
    localeFormat: 'de-DE',
    taxLabel: 'MwSt.',
    defaultTaxRate: 19,
    taxIdLabel: 'USt-IdNr. / Steuernummer',
    taxIdPlaceholder: 'DE123456789',
    taxIdSample: 'DE298765432',
    invoiceTitle: 'RECHNUNG',
    invoiceFilenamePrefix: 'rechnung-de',
    payslipTitle: 'GEHALTSABRECHNUNG',
    payslipFilenamePrefix: 'gehaltsabrechnung-de',
    loanDefaults: {
      principal: 320000,
      rate: 3.75,
      months: 240,
      label: 'Immobilienkredit / Annuitätendarlehen (€ EUR)',
    },
    sipDefaults: {
      monthly: 400,
      initial: 5000,
      rate: 7.0,
      years: 20,
      accountLabel: 'ETF-Sparplan (MSCI World / Altersvorsorge)',
    },
    salaryDefaults: {
      annualGross: 62000,
      retirementPct: 0,
      retirementLabel: 'Betriebliche Altersvorsorge / bAV (%)',
      stateOrExtraPct: 1,
      extraLabel: 'Steuerklasse (1 bis 6)',
      taxSystemLabel: 'Brutto-Netto Deutschland (Steuerklasse I–VI + Sozialversicherung)',
    },
    invoiceDefaults: {
      sellerName: 'Rheinwerk Digital GmbH',
      sellerAddress: 'Friedrichstraße 114A, 10117 Berlin, Deutschland',
      sellerTaxId: 'DE298765432',
      clientName: 'AlpenTech Solutions AG',
      clientAddress: 'Maximilianstraße 35, 80539 München, Deutschland',
      clientTaxId: 'DE192837465',
      items: [
        { description: 'Webentwicklung & Frontend-Architektur (Std.)', qty: 18, unitPrice: 95 },
        { description: 'Technisches SEO-Audit & Performance-Optimierung', qty: 1, unitPrice: 850 },
        { description: 'Projektmanagement & Übergabe', qty: 1, unitPrice: 320 },
      ],
      paymentNote: 'Zahlbar innerhalb von 14 Tagen ohne Abzug per SEPA-Überweisung. Gemäß § 14 UStG.',
      labels: {
        invoiceNo: 'Rechnungsnr.',
        issueDate: 'Rechnungsdatum',
        dueDate: 'Zahlungsziel',
        from: 'Rechnungssteller',
        billTo: 'Rechnungsempfänger',
        description: 'Leistungsbeschreibung',
        qty: 'Menge',
        unitPrice: 'Einzelpreis',
        amount: 'Gesamtbetrag',
        subtotal: 'Nettobetrag',
        tax: 'zzgl. MwSt.',
        totalDue: 'Rechnungsbetrag (EUR)',
        notes: 'Zahlungshinweise & Pflichtangaben (§ 14 UStG)',
      },
    },
    payslipDefaults: {
      companyName: 'Rheinwerk Digital GmbH · USt-IdNr.: DE298765432',
      companyAddress: 'Friedrichstraße 114A, 10117 Berlin',
      employeeName: 'Lukas Weber',
      employeeIdLabel: 'Personalnummer / Steuer-ID',
      employeeId: 'PNR-308 · ID: 45 812 903 716',
      taxRefLabel: 'Steuerklasse / Krankenkasse',
      taxRefValue: 'Steuerklasse I · GKV (14,6% + Zusatzbeitrag)',
      role: 'Senior Produktmanager',
      payPeriod: 'Monatsabrechnung',
      basicPay: 5000,
      allowances: 200,
      allowancesLabel: 'Zulagen / Fahrtkostenzuschuss',
      incomeTax: 895,
      incomeTaxLabel: 'Lohnsteuer (Steuerklasse I)',
      socialContribution: 1058,
      socialLabel: 'Sozialversicherung (RV, KV, PV, AV)',
      retirement: 100,
      retirementLabel: 'bAV / Vermögenswirksame Leistungen',
      labels: {
        earnings: 'Bruttobezüge',
        deductions: 'Steuern & Sozialabgaben',
        basicPay: 'Grundgehalt',
        grossPay: 'Gesamtbrutto',
        totalDeductions: 'Abzüge Gesamt',
        netPay: 'Auszahlungsbetrag Netto (EUR)',
        payPeriod: 'Abrechnungszeitraum',
        employee: 'Arbeitnehmer',
        employer: 'Arbeitgeber',
        footerNote: '100 % lokale Erstellung im Browser — unverbindliche Gehaltsabrechnungsvorlage.',
      },
    },
    taxIdDefaults: {
      idType: 'DE-USTID',
      sampleCode: 'DE298765432',
      formatSummary: 'DE + 9 Ziffern (z. B. DE298765432) nach § 27a UStG',
    },
  },

  fr: {
    id: 'fr',
    shortCode: 'FR',
    countryName: 'France',
    nativeName: 'France (€ EUR)',
    currencyCode: 'EUR',
    currencySymbol: '€',
    localeFormat: 'fr-FR',
    taxLabel: 'TVA',
    defaultTaxRate: 20,
    taxIdLabel: 'SIRET & N° TVA Intracommunautaire',
    taxIdPlaceholder: 'FR40303265045',
    taxIdSample: 'FR40303265045',
    invoiceTitle: 'FACTURE',
    invoiceFilenamePrefix: 'facture-fr',
    payslipTitle: 'BULLETIN DE PAIE / FICHE DE PAIE',
    payslipFilenamePrefix: 'fiche-de-paie-fr',
    loanDefaults: {
      principal: 250000,
      rate: 3.55,
      months: 240,
      label: 'Prêt Immobilier 20 ans (€ EUR)',
    },
    sipDefaults: {
      monthly: 400,
      initial: 5000,
      rate: 7.0,
      years: 20,
      accountLabel: 'PEA / Assurance-Vie / ETF Mensuel',
    },
    salaryDefaults: {
      annualGross: 48000,
      retirementPct: 2,
      retirementLabel: 'Mutuelle / Prévoyance Complémentaire (%)',
      stateOrExtraPct: 1,
      extraLabel: 'Statut (1 = Cadre ~25%, 0 = Non-Cadre ~22%)',
      taxSystemLabel: 'Salaire Brut en Net France (Cotisations Sociales + Prélèvement à la Source)',
    },
    invoiceDefaults: {
      sellerName: 'Atelier Lumière Conseil SAS',
      sellerAddress: '18 Rue de la Paix, 75002 Paris, France',
      sellerTaxId: 'SIRET 73282932000074 · TVA FR40303265045',
      clientName: 'Hexagone Commerce SARL',
      clientAddress: '42 Cours Vitton, 69006 Lyon, France',
      clientTaxId: 'TVA FR12552100554',
      items: [
        { description: 'Prestation Conseil Stratégie & SEO (Jours)', qty: 3, unitPrice: 650 },
        { description: 'Développement Web & Intégration', qty: 1, unitPrice: 1200 },
        { description: 'Audit Conformité & Performance', qty: 1, unitPrice: 450 },
      ],
      paymentNote: 'Règlement à 30 jours par virement SEPA. Pénalités de retard : 3× taux légal + indemnité forfaitaire de 40 €.',
      labels: {
        invoiceNo: 'Facture N°',
        issueDate: 'Date d’émission',
        dueDate: 'Date d’échéance',
        from: 'Émetteur',
        billTo: 'Client / Facturé à',
        description: 'Désignation',
        qty: 'Qté',
        unitPrice: 'P.U. HT',
        amount: 'Total HT',
        subtotal: 'Total HT',
        tax: 'TVA',
        totalDue: 'Net à Payer TTC (EUR)',
        notes: 'Conditions de règlement & Mentions légales',
      },
    },
    payslipDefaults: {
      companyName: 'Atelier Lumière Conseil SAS · SIRET 73282932000074',
      companyAddress: '18 Rue de la Paix, 75002 Paris, France',
      employeeName: 'Camille Laurent',
      employeeIdLabel: 'Matricule / N° Sécurité Sociale',
      employeeId: 'MAT-089 · 2 89 04 75 112 045 22',
      taxRefLabel: 'Statut / Convention Collective',
      taxRefValue: 'Cadre · Syntec (Base 151,67 h)',
      role: 'Chef de Projet Digital',
      payPeriod: 'Période Mensuelle',
      basicPay: 3800,
      allowances: 200,
      allowancesLabel: 'Prime / Indemnité Transport (50%)',
      incomeTax: 310,
      incomeTaxLabel: 'Prélèvement à la Source (IR)',
      socialContribution: 940,
      socialLabel: 'Cotisations Sociales Salariales (Retraite, CSG/CRDS)',
      retirement: 65,
      retirementLabel: 'Mutuelle & Prévoyance',
      labels: {
        earnings: 'Éléments de Rémunération (Brut)',
        deductions: 'Cotisations & Retenues',
        basicPay: 'Salaire de Base Brut',
        grossPay: 'Salaire Brut Mensuel',
        totalDeductions: 'Total des Retenues',
        netPay: 'Net à Payer Après Impôt (EUR)',
        payPeriod: 'Période de Paie',
        employee: 'Salarié',
        employer: 'Employeur',
        footerNote: 'Simulation locale 100 % navigateur — vérifiez les taux URSSAF et votre taux PAS officiel.',
      },
    },
    taxIdDefaults: {
      idType: 'FR-TVA',
      sampleCode: 'FR40303265045',
      formatSummary: 'TVA FR + 2 clé + 9 SIREN (ou SIRET 14 chiffres vérifié par Luhn)',
    },
  },

  ja: {
    id: 'ja',
    shortCode: 'JP',
    countryName: 'Japan',
    nativeName: '日本 (¥ JPY)',
    currencyCode: 'JPY',
    currencySymbol: '¥',
    localeFormat: 'ja-JP',
    taxLabel: '消費税',
    defaultTaxRate: 10,
    taxIdLabel: 'インボイス登録番号 (T番号)',
    taxIdPlaceholder: 'T1234567890123',
    taxIdSample: 'T1234567890123',
    invoiceTitle: '御請求書 (INVOICE)',
    invoiceFilenamePrefix: 'seikyusho-jp',
    payslipTitle: '給与明細書 (PAYSLIP)',
    payslipFilenamePrefix: 'kyuyo-meisai-jp',
    loanDefaults: {
      principal: 45000000,
      rate: 1.35,
      months: 420,
      label: '住宅ローン 35年返済シミュレーション (¥ JPY)',
    },
    sipDefaults: {
      monthly: 50000,
      initial: 500000,
      rate: 5.5,
      years: 20,
      accountLabel: '新NISA つみたて投資枠 / iDeCo',
    },
    salaryDefaults: {
      annualGross: 6000000,
      retirementPct: 3,
      retirementLabel: 'iDeCo / 企業型DC 拠出割合 (%)',
      stateOrExtraPct: 10,
      extraLabel: '住民税率 標準 (%)',
      taxSystemLabel: '日本の手取り計算（所得税・住民税・社会保険料）',
    },
    invoiceDefaults: {
      sellerName: '株式会社さくらデジタル企画',
      sellerAddress: '東京都渋谷区神宮前1-10-5 5F',
      sellerTaxId: 'T1234567890123',
      clientName: '株式会社ミライ商事 御中',
      clientAddress: '東京都港区六本木6-10-1',
      clientTaxId: 'T9010401089281',
      items: [
        { description: 'Webサイト制作・UI設計費', qty: 1, unitPrice: 280000 },
        { description: 'SEO対策・記事構成コンサルティング', qty: 1, unitPrice: 120000 },
        { description: '保守運用サポート（月額）', qty: 1, unitPrice: 50000 },
      ],
      paymentNote: 'お支払期限：翌月末日までに指定銀行口座へお振込みください。適格請求書発行事業者。',
      labels: {
        invoiceNo: '請求書番号',
        issueDate: '発行日',
        dueDate: 'お支払期限',
        from: '発行元（適格請求書発行事業者）',
        billTo: 'ご請求先',
        description: '品目・内容',
        qty: '数量',
        unitPrice: '単価',
        amount: '金額',
        subtotal: '小計（税抜）',
        tax: '消費税 (10%)',
        totalDue: 'ご請求金額合計（税込 JPY）',
        notes: '備考・振込先 / インボイス情報',
      },
    },
    payslipDefaults: {
      companyName: '株式会社さくらデジタル企画 (登録番号: T1234567890123)',
      companyAddress: '東京都渋谷区神宮前1-10-5',
      employeeName: '佐藤 健太',
      employeeIdLabel: '社員番号',
      employeeId: 'EMP-0412',
      taxRefLabel: '扶養区分 / 社会保険',
      taxRefValue: '甲欄・扶養0人・協会けんぽ（東京）',
      role: 'プロジェクトエンジニア',
      payPeriod: '月次給与支給分',
      basicPay: 380000,
      allowances: 35000,
      allowancesLabel: '通勤手当・住宅手当',
      incomeTax: 14500,
      incomeTaxLabel: '源泉所得税',
      socialContribution: 61500,
      socialLabel: '社会保険料（健康・厚生年金・雇用）',
      retirement: 23000,
      retirementLabel: '住民税（特別徴収）',
      labels: {
        earnings: '支給の部',
        deductions: '控除の部（税金・社会保険）',
        basicPay: '基本給',
        grossPay: '総支給額',
        totalDeductions: '控除合計',
        netPay: '差引支給額（手取り JPY）',
        payPeriod: '支給対象月',
        employee: '従業員情報',
        employer: '支給元会社',
        footerNote: 'ブラウザ内で100%ローカル生成されます。給与データや個人情報は外部サーバーへ送信されません。',
      },
    },
    taxIdDefaults: {
      idType: 'JP-TNUMBER',
      sampleCode: 'T1234567890123',
      formatSummary: 'T + 13桁の法人番号（適格請求書発行事業者登録番号・インボイス制度）',
    },
  },
};

export function getDefaultTier1PresetForLang(lang: LangCode): Tier1PresetId {
  if (lang === 'uk') return 'uk';
  if (lang === 'de') return 'de';
  if (lang === 'fr') return 'fr';
  if (lang === 'ja') return 'ja';
  return 'us';
}

export function formatPresetCurrency(amount: number, preset: Tier1CountryPreset): string {
  const decimals = preset.currencyCode === 'JPY' ? 0 : 2;
  const formatted = Number.isFinite(amount)
    ? amount.toLocaleString(preset.localeFormat, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : '0';
  if (preset.id === 'de' || preset.id === 'fr') {
    return `${formatted} ${preset.currencySymbol}`;
  }
  return `${preset.currencySymbol}${formatted}`;
}

export interface EditorialGuideSection {
  heading: string;
  body: string;
}

export interface Tier1ToolSeoEntry {
  title: string;
  h1: string;
  description: string;
  editorialIntro: string;
  guideTitle: string;
  guideSections: EditorialGuideSection[];
  faqs: ToolFaqItem[];
  examplesHeading?: string;
  workedExamples?: Tier1WorkedExample[];
  comparisonTable?: Tier1ComparisonTable;
}

export const TIER1_FINANCE_TOOL_SLUGS = new Set([
  'emi-loan-calculator',
  'home-loan-emi-calculator',
  'car-loan-emi-calculator-global',
  'sip-calculator',
  'salary-calculator',
  'gst-tax-calculator',
  'invoice-generator-global',
  'salary-slip-generator',
  'global-tax-id-checker',
  'freelance-rate-calculator',
]);

type Tier1SeoLocale = 'en' | 'uk' | 'de' | 'fr' | 'ja';

const TIER1_TOOL_SEO: Record<Tier1SeoLocale, Partial<Record<string, Tier1ToolSeoEntry>>> = {
  en: {
    'emi-loan-calculator': {
      title: 'Free Loan & Mortgage EMI Calculator Online (USD, GBP, EUR — No Signup)',
      h1: 'Free Loan & Mortgage EMI Calculator Online (USD, GBP, EUR, JPY)',
      description:
        'Calculate monthly mortgage, auto, and personal loan EMI payments instantly in USD, GBP, EUR, or JPY with amortization breakdown. 100% browser-side, zero signup.',
      editorialIntro:
        'Compare monthly repayments, total interest cost, and year-by-year principal paydown across United States, United Kingdom, Germany, France, and Japan mortgage or personal loan terms without creating an account.',
      guideTitle: 'How Mortgage & Loan EMI Calculations Work Across US, UK, EU & Japan',
      guideSections: [
        {
          heading: 'Standard Amortization Formula Explained',
          body: 'Fixed-rate mortgages, auto loans, and installment loans calculate the Equated Monthly Installment (EMI) with the formula EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), where P is the borrowed principal, r is the monthly interest rate (annual nominal APR divided by 12 and 100), and n is the total number of monthly repayments. During the early years of a 20- to 35-year home loan, interest consumes a large share of each monthly payment. As the principal balance declines, a larger fraction of every installment builds equity. Switching between a 15-year, 20-year, 25-year, or 30-year tenure lets you weigh monthly cash-flow comfort against lifetime interest savings.',
        },
        {
          heading: 'Regional Lending Norms & Currency Benchmarks',
          body: 'Borrowing conventions vary substantially across Tier-1 markets. In the United States ($ USD), 30-year fixed-rate mortgages dominate residential financing alongside 36- to 72-month auto loans. In the United Kingdom (£ GBP), borrowers typically structure 25-year repayment mortgages with 2- or 5-year fixed initial deals before reverting to Standard Variable Rates. In Germany (€ EUR), Baufinanzierung Annuitätendarlehen commonly combine a 10- to 20-year fixed interest period (Zinsbindung) with an initial repayment rate (Tilgung). In France (€ EUR), home loans usually cap debt-to-income at 35% over 20 to 25 years. In Japan (¥ JPY), 35-year Flat 35 or variable housing loans feature low nominal interest rates denominated in whole yen.',
        },
        {
          heading: 'Total Cost Planning, Fees & Prepayment Strategy',
          body: 'Headline interest rates tell only part of the borrowing story. Always compare the Annual Percentage Rate (APR / TAEG / Effektiver Jahreszins), origination fees, mortgage insurance, and prepayment rules before signing a loan agreement. Even a 0.50% rate difference on a $350,000 or £280,000 home loan can change total interest paid by tens of thousands over the life of the mortgage. Making one extra principal payment per year or shortening the term by five years dramatically lowers lifetime interest costs.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Every loan principal, interest rate, and amortization schedule is calculated locally in your browser memory with JavaScript. No personal credit figures, income amounts, or scenarios are ever logged, transmitted, or shared with lenders or third-party brokers.',
        },
      ],
      faqs: [
        {
          question: 'How is monthly mortgage or loan EMI calculated?',
          answer: 'Monthly EMI uses the reducing-balance amortization formula EMI = P × r × (1 + r)^n / ((1 + r)^n − 1), combining principal repayment and monthly accrued interest into one fixed installment.',
        },
        {
          question: 'Can I switch between USD, GBP, EUR, and JPY presets?',
          answer: 'Yes. Click any preset in the Country / Currency bar at the top of the calculator to load realistic regional loan amounts, interest rates, and currency formatting instantly.',
        },
        {
          question: 'Does this calculator show how much goes toward interest vs. principal?',
          answer: 'Yes. Results display exact Monthly Payment, Principal Borrowed, Total Interest Payable, Total Repayment, Interest Share %, and a year-by-year balance schedule.',
        },
        {
          question: 'Is my financial information saved or sent to any lender?',
          answer: 'Never. All calculations run 100% inside your browser with zero signup, zero lead-capture forms, and zero server uploads.',
        },
      ],
    },

    'sip-calculator': {
      title: 'Free Compound Interest & Monthly Investment (SIP) Calculator (No Signup)',
      h1: 'Free Compound Interest & Monthly Investment (SIP) Calculator',
      description:
        'Project long-term wealth with our free multi-currency compound interest and monthly SIP calculator for US 401(k)/IRA, UK ISA, German ETF-Sparplan, French PEA, and Japan NISA.',
      editorialIntro:
        'Model disciplined monthly investing and lump-sum compounding across USD, GBP, EUR, and JPY accounts with inflation-adjusted purchasing power projections and yearly growth tables.',
      guideTitle: 'Mastering Compound Interest & Systematic Monthly Investing Worldwide',
      guideSections: [
        {
          heading: 'Future Value & Monthly Compounding Math',
          body: 'Systematic monthly investing—known globally as Dollar-Cost Averaging (DCA), Systematic Investment Plans (SIP), ETF-Sparplan in Germany, or Tsumitate investing in Japan—uses the annuity-due future value formula: FV = P × [((1 + r)^n − 1) / r] × (1 + r) + L × (1 + r)^n. Here P is your monthly contribution, L is any starting lump sum, r is the monthly compounded return (annual return divided by 12), and n is the total number of months. Because early contributions compound for more years, starting five years earlier often outweighs doubling contributions later in life.',
        },
        {
          heading: 'Tax-Advantaged Accounts Across Tier-1 Countries',
          body: 'Tax wrappers significantly boost real after-tax compounding. In the United States ($ USD), investors leverage employer-matched 401(k) accounts, Traditional IRAs, and tax-free Roth IRAs. In the United Kingdom (£ GBP), Stocks & Shares ISAs shelter annual contributions up to £20,000 from capital gains and dividend tax alongside SIPPs. In Germany (€ EUR), automated ETF-Sparpläne benefit from the annual Sparer-Pauschbetrag allowance (€1,000 single / €2,000 married) and partial equity fund tax exemptions (Teilfreistellung). In France (€ EUR), the Plan d’Épargne en Actions (PEA) exempts income tax on gains after five years. In Japan (¥ JPY), the revamped New NISA provides permanent tax-free compounding across its Tsumitate and Growth quotas.',
        },
        {
          heading: 'Accounting for Inflation & Market Volatility',
          body: 'Nominal portfolio balances can look impressive over 20 to 30 years, so prudent planners always evaluate real purchasing power after inflation (typically 2% to 3% annually in developed economies). Diversified low-cost index funds historically average 6% to 9% nominal returns over multi-decade horizons, though short-term annual returns fluctuate widely. Reviewing both nominal maturity value and inflation-adjusted value helps align retirement, education, or home-deposit targets with realistic future living costs.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Your monthly savings rate, initial portfolio balance, and return assumptions stay strictly inside your browser tab without signups, brokerage prompts, or server storage.',
        },
      ],
      faqs: [
        {
          question: 'How does monthly compounding differ from annual compounding?',
          answer: 'Monthly contributions compound twelve times per year, allowing each deposit to earn returns immediately during the remaining months of the year rather than waiting until year-end.',
        },
        {
          question: 'Can I include an existing lump sum alongside monthly deposits?',
          answer: 'Yes. Enter your starting balance in the Initial Investment field so the calculator compounds both your starting capital and every future monthly deposit together.',
        },
        {
          question: 'What expected return rate should I use for long-term index funds?',
          answer: 'Long-term diversified global equity portfolios are commonly modeled at 6%–8% nominal annual return (or 4%–5% real return after inflation), while conservative balanced portfolios use 4%–5%.',
        },
        {
          question: 'Are my savings and investment numbers uploaded to a server?',
          answer: 'No. Every calculation runs locally in JavaScript in your browser with zero tracking or financial data uploads.',
        },
      ],
    },

    'salary-calculator': {
      title: 'Free Take-Home Pay & Income Tax Calculator (US, UK, Germany, France, Japan)',
      h1: 'Free Take-Home Pay & Income Tax Calculator (US, UK, DE, FR, JP)',
      description:
        'Estimate monthly and annual net take-home pay with country-specific tax presets: US Federal+State+FICA, UK PAYE & NI, German Brutto-Netto (Steuerklasse I-VI), French Brut-Net, and Japan Income/Resident Tax.',
      editorialIntro:
        'Convert annual gross salary into realistic monthly net take-home pay using one-click country presets tailored to United States, United Kingdom, Germany, France, and Japan payroll systems.',
      guideTitle: 'Understanding Gross-to-Net Salary & Income Tax Rules in Top 5 Economies',
      guideSections: [
        {
          heading: 'How Progressive Income Tax & Payroll Deductions Work',
          body: 'Gross salary rarely equals bank-account take-home pay because employers withhold two main categories of statutory deductions: progressive income tax and mandatory social insurance contributions. Under progressive tax brackets, only the portion of taxable income inside each tier is taxed at that higher marginal rate—never your entire salary. Understanding your effective tax rate versus marginal tax bracket prevents common misconceptions when evaluating job offers, annual raises, or relocation packages.',
        },
        {
          heading: 'Country-by-Country Payroll Rules (US, UK, Germany, France, Japan)',
          body: 'In the United States ($ USD), net pay deducts pre-tax 401(k) contributions before applying progressive Federal brackets, State income tax (0% in states like TX/FL up to ~10%+ in CA/NY), and FICA (6.2% Social Security up to the wage cap + 1.45% Medicare). In the United Kingdom (£ GBP), HMRC PAYE provides a £12,570 Personal Allowance (code 1257L) followed by 20% Basic, 40% Higher, and 45% Additional bands plus Class 1 National Insurance (8% between £12,570 and £50,270, then 2%). In Germany (€ EUR), Brutto-Netto withholding depends on Steuerklasse I–VI plus roughly ~20% employee social insurance (pension, health, long-term care, unemployment). In France (€ EUR), Cadre employees typically see ~25% social contributions (~22% Non-Cadre) plus Prélèvement à la source (IR). In Japan (¥ JPY), employees pay ~15% Shakai Hoken (health, pension, employment insurance), progressive national Income Tax (Shotokuzei), and a flat ~10% Resident Tax (Juminzei).',
        },
        {
          heading: 'Optimizing Net Pay with Retirement & Pre-Tax Benefits',
          body: 'Pre-tax workplace pension and retirement contributions—such as US 401(k), UK salary-sacrifice pensions, German betriebliche Altersvorsorge (bAV), or Japan iDeCo—reduce taxable income today while compounding for retirement. Comparing both monthly take-home pay and annual total compensation (including employer pension matching) provides an accurate view of any compensation offer.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Your salary figures, tax class, pension percentages, and net pay breakdowns remain completely private inside your browser session with zero account creation.',
        },
      ],
      faqs: [
        {
          question: 'How accurate are the US, UK, Germany, France, and Japan take-home presets?',
          answer: 'Each preset applies the country’s progressive income tax structure, statutory social insurance/FICA/NI rules, and pension deductions to produce a reliable take-home estimate for budgeting and job-offer comparison.',
        },
        {
          question: 'Can I change German Steuerklasse (I–VI) or French Cadre / Non-Cadre status?',
          answer: 'Yes. Selecting the Germany preset reveals the Steuerklasse I–VI selector, and selecting France lets you toggle Cadre vs. Non-Cadre social contribution rates.',
        },
        {
          question: 'Does the UK preset include both PAYE Income Tax and National Insurance?',
          answer: 'Yes. The UK (£ GBP) preset applies the £12,570 Personal Allowance, 20%/40%/45% PAYE tax bands, Class 1 National Insurance, and workplace pension deductions.',
        },
        {
          question: 'Is my salary stored anywhere when I use this calculator?',
          answer: 'Never. All calculations happen 100% client-side in your browser and zero financial data is ever transmitted to a server.',
        },
      ],
    },

    'invoice-generator-global': {
      title: 'Free Online Invoice Generator — Download PDF Instantly (No Signup)',
      h1: 'Free Online Invoice Generator — Instant Multi-Currency PDF Download',
      description:
        'Create compliant business invoices in USD, GBP, EUR, or JPY with Sales Tax, UK VAT (20%), German MwSt (19%), French TVA (20%), or Japan Consumption Tax (10%). Instant PDF download, no signup.',
      editorialIntro:
        'Generate clean, client-ready PDF invoices with country-specific tax titles, legal business IDs (EIN, UK VAT/UTR, USt-IdNr., SIRET/TVA, Japan T-Number), and itemized totals right inside your browser.',
      guideTitle: 'Mandatory Invoice Legal Fields & VAT / Tax Compliance by Country',
      guideSections: [
        {
          heading: 'Core Anatomy of a Compliant Commercial Invoice',
          body: 'A professionally formatted invoice accelerates client payments and satisfies tax audits. Every business invoice should clearly display a unique sequential invoice number, issue date, payment due date, full legal names and addresses of both seller and buyer, itemized descriptions with quantities and unit prices, net subtotal, applicable indirect tax rate and amount, grand total payable, and wire/ACH/SEPA payment instructions.',
        },
        {
          heading: 'Mandatory Tax & Legal Fields Across US, UK, Germany, France & Japan',
          body: 'Each major jurisdiction enforces distinct invoicing rules. In the United States ($ USD), businesses list their Federal EIN (when requested for W-9/1099 onboarding) and applicable state/local Sales Tax. In the United Kingdom (£ GBP), HMRC VAT invoices require a valid GB VAT registration number, tax point date, net value per VAT rate (20% standard, 5% reduced, 0% zero-rated), and total VAT charged. In Germany (€ EUR), § 14 UStG mandates the supplier’s USt-IdNr. or Steuernummer, sequential Rechnungsnummer, Leistungsdatum (supply date), and itemized MwSt. (19% / 7%). In France (€ EUR), commercial Factures require the 14-digit SIRET, N° TVA intracommunautaire, HT/TTC breakdown, and statutory late-payment penalty clauses (40 € fixed recovery fee). In Japan (¥ JPY), the Qualified Invoice System (インボイス制度) requires the 13-digit T-Number (T + 13 digits) and separate Consumption Tax totals for 10% standard and 8% reduced rates.',
        },
        {
          heading: 'Best Practices for Faster Client Payment & Bookkeeping',
          body: 'Use clear sequential numbering such as INV-2026-001 so accountants can match receivables without ambiguity. Send invoices as non-editable PDF files immediately upon milestone delivery, specify net payment terms (Net 14 or Net 30), and keep exported PDF copies in chronological tax-year folders for audit readiness.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Your client names, billing rates, tax identification numbers, and generated PDF invoices are rendered directly in your browser using client-side PDF generation with zero watermarks and zero cloud storage.',
        },
      ],
      faqs: [
        {
          question: 'Does the Invoice Generator create a real downloadable PDF without watermark?',
          answer: 'Yes. Clicking Download Invoice PDF generates a crisp, print-ready A4 PDF document locally in your browser with zero watermarks and no signup.',
        },
        {
          question: 'How do I switch tax labels between Sales Tax, VAT, MwSt, TVA, and Consumption Tax?',
          answer: 'Click US, UK, Germany, France, or Japan in the Country / Currency Preset Bar at the top. Currency, tax rate, Tax ID labels, and PDF headings update automatically.',
        },
        {
          question: 'Can I add multiple line items and custom tax rates?',
          answer: 'Yes. Add or remove as many service/product rows as needed, edit quantities and unit rates, and set any tax percentage including 0% for tax-exempt or reverse-charge B2B exports.',
        },
        {
          question: 'Are my client details and invoice amounts uploaded to your servers?',
          answer: 'Never. Everything runs 100% client-side in your browser so sensitive commercial billing data stays strictly on your own device.',
        },
      ],
    },

    'salary-slip-generator': {
      title: 'Free Paystub & Salary Slip Generator Online — PDF Download (No Signup)',
      h1: 'Free Paystub & Salary Slip Generator Online — Instant PDF Download',
      description:
        'Create printable US Paystubs, UK PAYE Payslips, German Gehaltsabrechnungen, French Fiches de Paie, and Japan 給与明細 in seconds with instant PDF download and zero signup.',
      editorialIntro:
        'Generate clean, itemized employee paystubs and monthly salary slips with region-specific earnings, statutory tax deductions, social insurance lines, and crisp A4 PDF export directly in your browser.',
      guideTitle: 'Legal Paystub & Salary Slip Requirements Across US, UK, Germany, France & Japan',
      guideSections: [
        {
          heading: 'What Every Accurate Paystub / Payslip Must Show',
          body: 'An itemized wage statement gives employees transparent proof of gross earnings, statutory withholdings, benefit deductions, and net take-home pay. Standard fields include employer legal name and address, employee name and payroll ID, pay period dates, base salary plus bonuses or allowances, gross total, itemized income tax and social security deductions, retirement contributions, and final net amount paid.',
        },
        {
          heading: 'Country-Specific Payroll Labels & Statutory Compliance',
          body: 'In the United States ($ USD), paystubs show Federal Income Tax, State Income Tax, FICA (Social Security and Medicare), and pre-tax 401(k) or health insurance deductions alongside employer EIN. In the United Kingdom (£ GBP), the Employment Rights Act requires itemised payslips displaying Gross Pay, HMRC Tax Code (e.g., 1257L), National Insurance (NI) Number and Class 1 NI deduction, PAYE Income Tax, workplace pension, and Net Pay. In Germany (€ EUR), § 108 GewO requires a clear Gehaltsabrechnung listing Steuerklasse (I–VI), Steuer-ID, Lohnsteuer, Solidaritätszuschlag, and employee social contributions (RV, KV, PV, AV). In France (€ EUR), the Bulletin de Paie must specify employer SIRET, employee N° de Sécurité Sociale, Convention Collective, Salaire Brut, Cotisations Sociales, Prélèvement à la Source (IR), and Net à Payer. In Japan (¥ JPY), 給与明細書 separates 支給 (Basic Pay & Allowances) from 控除 (源泉所得税, 住民税, 社会保険料) to arrive at 差引支給額.',
        },
        {
          heading: 'When Small Businesses & Freelancers Use Salary Slips',
          body: 'Small employers, startups, and household employers generate monthly paystubs for internal payroll records, contractor statements, and employee documentation needed for rental leases, loan underwriting, or visa applications. Always confirm final statutory deduction amounts against your local payroll tax tables or certified accountant.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Employee names, tax codes, salary figures, and exported PDF payslips are generated locally inside your browser tab and never leave your computer.',
        },
      ],
      faqs: [
        {
          question: 'Can I generate US Paystubs, UK Payslips, and EU/Japan salary slips in one tool?',
          answer: 'Yes. Use the Country / Currency Preset Bar to switch instantly between US Paystub, UK PAYE Payslip, German Gehaltsabrechnung, French Fiche de Paie, and Japan 給与明細.',
        },
        {
          question: 'Does the generator export a clean PDF without watermarks?',
          answer: 'Yes. Click Download Payslip PDF to save an instant, print-ready A4 PDF directly from your browser with zero watermarks or account registration.',
        },
        {
          question: 'Are net pay and total deductions calculated automatically?',
          answer: 'Yes. Gross Earnings, Total Deductions, Effective Deduction Rate, and Net Take-Home Pay recalculate live as you type any earnings or withholding amount.',
        },
        {
          question: 'Is confidential employee payroll data saved on any server?',
          answer: 'No. All payroll calculations and PDF rendering execute 100% locally in your browser with zero server transmission.',
        },
      ],
    },

    'global-tax-id-checker': {
      title: 'Free Global Tax ID, VAT, EIN & USt-IdNr. Format Validator Online',
      h1: 'Free Global Tax ID, VAT, EIN, SIRET, USt-IdNr. & T-Number Validator',
      description:
        'Verify syntax and mathematical check digits for US EIN, UK VAT/UTR/NI, German USt-IdNr., French TVA & SIRET, and Japan Invoice T-Numbers instantly in your browser.',
      editorialIntro:
        'Validate business tax identification syntax and official check digits before issuing B2B invoices or onboarding international vendors across United States, United Kingdom, Germany, France, and Japan.',
      guideTitle: 'Complete Reference for Global Business Tax ID & VAT Number Formats',
      guideSections: [
        {
          heading: 'Why Pre-Validating Tax IDs Prevents Invoice Rejections',
          body: 'Entering a mistyped VAT number, EIN, or invoice registration ID on a B2B invoice can trigger cross-border reverse-charge disallowance, delayed vendor payouts, or compliance penalties during tax audits. Running an instant syntax and checksum check before saving supplier records catches transposed digits, missing country prefixes, and invalid check characters in milliseconds.',
        },
        {
          heading: 'Official Format & Checksum Rules (US, UK, Germany, France, Japan)',
          body: 'US Federal EIN uses 9 digits formatted XX-XXXXXXX where the first two digits represent valid IRS campus prefixes. UK VAT numbers use GB followed by 9 digits (validated using HMRC’s weighted Modulo-97 checksum algorithm), 12 digits for branch traders, or GD/HA government/health prefixes; UK Unique Taxpayer References (UTR) are 10 digits and National Insurance numbers follow 2 letters + 6 digits + A–D. German Umsatzsteuer-Identifikationsnummer (USt-IdNr.) follows DE + 9 digits (with strict ISO 7064 Mod 11,10 check rules). French SIRET numbers have 14 digits (9-digit SIREN + 5-digit NIC validated via the Luhn algorithm) and French N° TVA Intracommunautaire follows FR + 2-character key + 9-digit SIREN where numeric keys satisfy (12 + 3 × (SIREN mod 97)) mod 97. Japan Qualified Invoice T-Numbers use T followed by the 13-digit Corporate Number whose leading check digit satisfies NTA’s weighted Mod-9 formula.',
        },
        {
          heading: 'Format Validation vs. Live Government Registry Lookup',
          body: 'Browser-side syntax and checksum validation confirms structural compliance instantly without exposing vendor numbers to third-party APIs. For statutory zero-rated intra-EU supplies or formal KYC audits, always pair format verification with official government registries such as the EU VIES portal, HMRC Check a UK VAT Number service, IRS records, INSEE SIRENE, or Japan’s NTA Invoice Announcement Site.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Every EIN, VAT, USt-IdNr., SIRET, and T-Number you test is validated purely with local JavaScript regex and mathematical checksum routines—never logged or sent over the network.',
        },
      ],
      faqs: [
        {
          question: 'Which Tier-1 Tax ID formats can this tool validate?',
          answer: 'It validates US EIN, UK VAT (with Mod-97 checksum), UK UTR & NI, German USt-IdNr. (DE + 9 digits), French TVA & SIRET (with Luhn & Mod-97 key check), Japan Invoice T-Numbers (T + 13 digits with NTA check digit), and India GSTIN.',
        },
        {
          question: 'Does the UK VAT checker run the official HMRC Modulo-97 algorithm?',
          answer: 'Yes. For standard 9-digit UK VAT numbers (e.g., GB999999973), the validator computes the weighted Mod-97 checksum alongside prefix and length rules.',
        },
        {
          question: 'How is a Japan Invoice System T-Number validated?',
          answer: 'A valid Japan Qualified Invoice number starts with capital T followed by 13 digits, where the first digit is a Mod-9 check digit derived from the remaining 12 digits.',
        },
        {
          question: 'Are the Tax IDs I check transmitted to any external database?',
          answer: 'No. Validation runs 100% locally in your browser so confidential supplier and corporate numbers stay completely private.',
        },
      ],
    },

    'gst-tax-calculator': {
      title: 'Free VAT, Sales Tax, MwSt, TVA & GST Calculator Online (No Signup)',
      h1: 'Free Global VAT, Sales Tax, MwSt, TVA & Consumption Tax Calculator',
      description:
        'Add or extract US Sales Tax, UK VAT (20%), German MwSt (19%), French TVA (20%), and Japan Consumption Tax (10%) instantly in your browser with zero signup.',
      editorialIntro:
        'Switch between United States Sales Tax, UK VAT, German MwSt., French TVA, and Japan Consumption Tax in one click to calculate tax-exclusive totals or extract net prices from tax-inclusive receipts.',
      guideTitle: 'How to Add & Reverse-Calculate VAT, Sales Tax, MwSt & Consumption Tax',
      guideSections: [
        {
          heading: 'Tax-Exclusive vs. Tax-Inclusive Formulas',
          body: 'To add indirect tax to a net price, multiply Net × (Rate / 100) to get the tax amount and add it to the net subtotal. To extract tax from a gross tax-inclusive price—such as European or Japanese retail shelf prices—never subtract the percentage directly; instead divide Gross by (1 + Rate / 100) to recover the exact Net amount. For example, extracting 20% UK VAT or French TVA from £120 or €120 yields £100 / €100 net and £20 / €20 tax.',
        },
        {
          heading: 'Standard & Reduced Indirect Tax Rates by Country',
          body: 'In the United States, state and local Sales Tax typically ranges from 0% (DE, OR, NH, MT) to ~10.25% and is added at checkout. In the United Kingdom, standard VAT is 20% (5% reduced for domestic fuel/energy, 0% for basic groceries/books). In Germany, Mehrwertsteuer (MwSt.) is 19% standard and 7% reduced. In France, TVA is 20% standard, 10% intermediate, and 5.5% reduced. In Japan, Consumption Tax (消費税) is 10% standard and 8% reduced for food and non-alcoholic beverages.',
        },
        {
          heading: 'Practical Uses for Freelancers, E-Commerce & Accounting',
          body: 'E-commerce sellers, agencies, and bookkeepers rely on reverse VAT calculation to reconcile gross Stripe/PayPal payouts, verify supplier receipts, and prepare quarterly VAT/MwSt/TVA returns without spreadsheet formula errors.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. All pricing and tax calculations execute instantaneously in your browser with zero tracking or account walls.',
        },
      ],
      faqs: [
        {
          question: 'How do I reverse-calculate 20% UK VAT or French TVA from a gross total?',
          answer: 'Select Extract Tax (Tax Inclusive) and enter your gross total. The calculator divides by 1.20 (for 20% VAT/TVA) to give exact Net Price and Tax Amount.',
        },
        {
          question: 'What are the default tax presets included?',
          answer: 'One-click presets load US Sales Tax (8.25%), UK VAT (20%), Germany MwSt (19%), France TVA (20%), and Japan Consumption Tax (10%), and you can edit any custom rate.',
        },
        {
          question: 'Can I calculate reduced rates like 7% German MwSt or 8% Japanese tax?',
          answer: 'Yes. After choosing a country preset, simply type 7, 8, 5.5, or any custom percentage in the Tax Rate field.',
        },
        {
          question: 'Does this tax calculator require signup or upload my prices?',
          answer: 'No. It runs 100% locally in your browser with zero signup and zero data transmission.',
        },
      ],
    },
  },

  uk: {
    'salary-slip-generator': {
      title: 'Free UK Payslip Generator Online — PAYE & NI PDF Download (No Signup)',
      h1: 'Free UK Payslip Generator — HMRC-Style PAYE & NI PDF Maker',
      description:
        'Generate professional UK payslips online free with £ GBP, HMRC Tax Code (1257L), PAYE Income Tax, Class 1 National Insurance, and workplace pension. Instant PDF download, no signup.',
      editorialIntro:
        'Create clean, HMRC-style itemised UK payslips showing Gross Pay, Tax Code 1257L, NI Number, PAYE Income Tax, Class 1 National Insurance, and Net Pay in £ GBP with instant browser PDF download.',
      guideTitle: 'UK Payslip Legal Requirements, PAYE Tax Codes & National Insurance Guide',
      guideSections: [
        {
          heading: 'Statutory Information Required on Every UK Payslip',
          body: 'Under the UK Employment Rights Act 1996, every worker and employee is legally entitled to receive an itemised pay statement on or before pay day. A compliant UK payslip displays Gross Pay, fixed and variable deductions (PAYE Income Tax, Class 1 National Insurance, workplace pension, student loan repayments), Net Pay, pay period dates, Employer PAYE Reference, Employee NI Number, and HMRC Tax Code such as 1257L.',
        },
        {
          heading: 'Understanding UK Tax Code 1257L, PAYE & Class 1 NI',
          body: 'The standard UK tax code 1257L reflects the £12,570 tax-free Personal Allowance. Income between £12,571 and £50,270 is taxed at the 20% Basic rate, £50,271 to £125,140 at the 40% Higher rate, and above £125,140 at the 45% Additional rate (Scotland applies separate Scottish Income Tax bands). Employee Class 1 National Insurance is deducted at 8% on earnings between £12,570 and £50,270 per year and 2% above £50,270.',
        },
        {
          heading: 'Workplace Pensions & Auto-Enrolment Deductions',
          body: 'Under UK auto-enrolment rules, eligible employees contribute at least 5% of qualifying earnings (including tax relief) alongside a minimum 3% employer contribution. Clearly itemising pension contributions on the payslip ensures accurate reconciliation with your pension provider and P60 year-end summary.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. All employee NI numbers, salaries, and exported UK PDF payslips are generated locally inside your browser with zero cloud storage or signup.',
        },
      ],
      faqs: [
        {
          question: 'Is this Free UK Payslip Generator suitable for £ GBP payroll records?',
          answer: 'Yes. The UK preset pre-fills £ GBP currency, HMRC Tax Code 1257L, NI Number fields, PAYE Income Tax, Class 1 National Insurance, and workplace pension rows with instant A4 PDF download.',
        },
        {
          question: 'Does the UK payslip PDF include any watermark?',
          answer: 'Never. Every downloaded payslip PDF is completely clean, crisp, and ready to save or print.',
        },
        {
          question: 'Can I edit the HMRC Tax Code and deduction amounts manually?',
          answer: 'Yes. Every earnings, allowance, PAYE tax, National Insurance, and pension field is fully editable before downloading your PDF.',
        },
        {
          question: 'Is employee payroll data GDPR-safe and private?',
          answer: 'Yes. Everything runs 100% locally in your browser memory—no NI numbers or salary figures are ever uploaded to any server.',
        },
      ],
    },

    'invoice-generator-global': {
      title: 'UK VAT Invoice Generator Free Online — £ GBP PDF Download (No Signup)',
      h1: 'Free UK VAT Invoice Generator — HMRC-Compliant £ GBP PDF Maker',
      description:
        'Create HMRC-compliant UK VAT invoices online free in £ GBP with 20% VAT, GB VAT registration number, UTR, tax point date, and instant PDF download without signup.',
      editorialIntro:
        'Build crisp HMRC-ready UK VAT invoices in £ GBP with automatic 20% standard VAT (or 5%/0% rates), supplier GB VAT number, net subtotals, and instant A4 PDF export directly in your browser.',
      guideTitle: 'HMRC UK VAT Invoice Requirements & 20% VAT Calculation Guide',
      guideSections: [
        {
          heading: 'Mandatory HMRC Fields for a Valid UK VAT Invoice',
          body: 'VAT-registered UK businesses must include specific details under HMRC VAT Notice 700: a unique sequential invoice number, the supplier’s business name, address, and 9-digit GB VAT registration number, the customer’s name and address, the invoice issue date and Tax Point (time of supply), clear descriptions of goods or services, net unit price and quantity, applicable VAT rate (20%, 5%, or 0%), total Net value, total VAT charged in £ GBP, and Gross Total payable.',
        },
        {
          heading: 'UK VAT Rates, Thresholds & Sole Trader UTR Notes',
          body: 'Most commercial services, software, consulting, and retail goods in the United Kingdom attract the 20% Standard VAT rate. Businesses trading below the statutory VAT registration threshold can set VAT to 0% and omit a VAT number while displaying their business name, address, and payment details. Always label bank BACS/Faster Payments details clearly to speed up settlement.',
        },
        {
          heading: 'Making Tax Digital (MTD) Record-Keeping Tips',
          body: 'Keeping cleanly numbered PDF copies of every sales invoice simplifies quarterly Making Tax Digital (MTD) VAT returns and year-end Corporation Tax or Self Assessment filings. Store exported PDFs sequentially by tax quarter alongside bank reconciliation statements.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Your UK client details, GB VAT number, and generated PDF invoices stay 100% on your own device with zero account registration.',
        },
      ],
      faqs: [
        {
          question: 'Does this UK VAT Invoice Generator calculate 20% VAT automatically?',
          answer: 'Yes. The UK preset defaults to £ GBP and 20% UK VAT, calculating exact Net Subtotal, VAT Amount, and Gross Total in real time.',
        },
        {
          question: 'Can UK sole traders who are not VAT-registered use this invoice maker?',
          answer: 'Yes. Simply set the VAT percentage to 0% and enter your sole trader name or UTR reference—the PDF invoice will cleanly show zero VAT.',
        },
        {
          question: 'Can I download the UK VAT invoice as a PDF immediately?',
          answer: 'Yes. Click Download Invoice PDF to save a clean, watermark-free A4 PDF directly from your browser.',
        },
        {
          question: 'Is my UK company or client data stored on your servers?',
          answer: 'Never. All invoice calculations and PDF rendering run 100% client-side in your browser.',
        },
      ],
    },

    'salary-calculator': {
      title: 'UK PAYE Take-Home Pay Calculator Free — Tax & National Insurance (£ GBP)',
      h1: 'Free UK PAYE Take-Home Pay Calculator (Income Tax & NI)',
      description:
        'Calculate UK net take-home pay from gross annual salary (£ GBP) with HMRC PAYE tax bands (1257L), Class 1 National Insurance, and workplace pension deductions. No signup.',
      editorialIntro:
        'Estimate your exact UK monthly and annual take-home salary in £ GBP after HMRC PAYE Income Tax, Class 1 National Insurance, and workplace pension contributions with instant browser calculation.',
      guideTitle: 'How UK PAYE Income Tax & National Insurance Affect Your Take-Home Pay',
      guideSections: [
        {
          heading: 'UK Income Tax Bands & Personal Allowance (1257L)',
          body: 'For standard UK taxpayers in England, Wales, and Northern Ireland on tax code 1257L, the first £12,570 of annual taxable income is tax-free. Income from £12,571 to £50,270 is taxed at the 20% Basic rate, income from £50,271 to £125,140 is taxed at the 40% Higher rate, and earnings above £125,140 attract the 45% Additional rate. Note that the Personal Allowance tapers by £1 for every £2 earned over £100,000.',
        },
        {
          heading: 'Class 1 National Insurance Contributions Explained',
          body: 'In addition to PAYE Income Tax, employees under State Pension age pay Class 1 National Insurance at 8% on annual earnings between £12,570 and £50,270, and 2% on earnings above £50,270. Together, a Basic-rate taxpayer faces a combined 28% marginal deduction rate (20% Income Tax + 8% NI) before pension or student loan repayments.',
        },
        {
          heading: 'Boosting UK Take-Home Efficiency via Pension Contributions',
          body: 'Contributing to a workplace pension (typically 5% employee minimum under auto-enrolment) reduces taxable income and secures valuable tax relief—especially for Higher-rate (40%) taxpayers or earners approaching the £100,000 Personal Allowance taper zone.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Every £ GBP salary projection runs privately in your browser without creating an account or sharing personal financial details.',
        },
      ],
      faqs: [
        {
          question: 'Does this UK PAYE Take-Home Pay Calculator include National Insurance?',
          answer: 'Yes. It calculates both HMRC PAYE Income Tax (20%/40%/45% bands after the £12,570 allowance) and Class 1 National Insurance (8% and 2% tiers).',
        },
        {
          question: 'Can I factor in my UK workplace pension percentage?',
          answer: 'Yes. Adjust the Workplace Pension Contribution (%) slider or input to see how pension contributions reduce taxable pay and affect monthly take-home pay.',
        },
        {
          question: 'Can I also compare a UK salary against US, Germany, France, or Japan?',
          answer: 'Yes. Click any country button in the top preset bar to compare net pay across all five Tier-1 economies instantly.',
        },
        {
          question: 'Is my salary information uploaded anywhere?',
          answer: 'Never. All calculations run 100% inside your browser with zero server tracking.',
        },
      ],
    },

    'global-tax-id-checker': {
      title: 'UK VAT Number Format Checker & Global Tax ID Validator Online (Free)',
      h1: 'Free UK VAT Number Format Checker (GB Mod-97, UTR & NI Validator)',
      description:
        'Check UK VAT registration numbers (GB + 9 digits Mod-97 checksum), UK UTR, National Insurance format, plus EU VAT, EIN, USt-IdNr., SIRET & Japan T-Numbers free online.',
      editorialIntro:
        'Verify UK VAT numbers with HMRC’s Modulo-97 check-digit algorithm, validate 10-digit UTR and NI formats, and check international vendor Tax IDs instantaneously in your browser.',
      guideTitle: 'How UK VAT Numbers, UTR & National Insurance Formats Are Validated',
      guideSections: [
        {
          heading: 'UK VAT Registration Number Structure & Mod-97 Checksum',
          body: 'Standard UK VAT registration numbers begin with the prefix GB followed by 9 digits (e.g., GB999999973), or 12 digits for group branch traders, or 5-character government/health codes (GD001–GD499, HA500–HA999). The 9-digit format embeds two trailing check digits verified using HMRC’s weighted Modulo-97 algorithm (weights 8, 7, 6, 5, 4, 3, 2 across the first seven digits), catching typos and fabricated VAT IDs immediately.',
        },
        {
          heading: 'UK UTR (Unique Taxpayer Reference) & NI Number Rules',
          body: 'HMRC issues a 10-digit Unique Taxpayer Reference (UTR) to Self Assessment sole traders, partners, and limited companies. UK National Insurance (NI) numbers follow a strict 9-character pattern: two valid prefix letters (excluding D, F, I, Q, U, V and specific restricted pairs), six digits, and a suffix letter A, B, C, or D.',
        },
        {
          heading: 'Combining Local Format Checks with HMRC Verification',
          body: 'Running a browser format check before invoicing prevents syntax errors on accounting imports. For formal VAT zero-rating on exports or new supplier KYC, confirm active registration status via the official GOV.UK Check a UK VAT Number service.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Every UK VAT, UTR, NI, or EU/US tax number you verify stays 100% local in your browser.',
        },
      ],
      faqs: [
        {
          question: 'How does the UK VAT Number Format Checker verify a GB VAT number?',
          answer: 'It validates the GB prefix, 9- or 12-digit length, and runs HMRC’s weighted Modulo-97 mathematical checksum on standard 9-digit UK VAT numbers.',
        },
        {
          question: 'Can it also validate UK UTR and National Insurance number formats?',
          answer: 'Yes. Select UK UTR (10 digits) or UK National Insurance (NI) from the Tax ID selector to verify structure immediately.',
        },
        {
          question: 'Can I check EU USt-IdNr., French TVA, or US EIN numbers here too?',
          answer: 'Yes. Switch presets in the top bar to validate US EIN, German USt-IdNr., French SIRET/TVA, and Japan Invoice T-Numbers.',
        },
        {
          question: 'Are checked VAT numbers saved or logged?',
          answer: 'No. Validation executes 100% locally in your browser with zero server calls.',
        },
      ],
    },

    'emi-loan-calculator': {
      title: 'Free UK Mortgage & Loan Repayment Calculator (£ GBP — No Signup)',
      h1: 'Free UK Mortgage & Loan Repayment Calculator (£ GBP)',
      description:
        'Calculate monthly UK mortgage and personal loan repayments in £ GBP with total interest cost and yearly amortization schedule. 100% browser-based, no signup.',
      editorialIntro:
        'Estimate monthly £ GBP mortgage repayments, lifetime interest costs, and remaining annual balances across 15-, 25-, or 30-year UK repayment loans directly in your browser.',
      guideTitle: 'UK Repayment Mortgage Formula & Borrowing Planning Guide',
      guideSections: [
        {
          heading: 'How UK Repayment Mortgages Calculate Monthly Payments',
          body: 'Standard UK repayment mortgages combine capital repayment and accrued interest into one fixed monthly payment using M = P × r × (1 + r)^n / ((1 + r)^n − 1). Over a 25-year term (300 months), early payments mainly cover interest, while later payments accelerate capital reduction so the balance reaches £0 at term end.',
        },
        {
          heading: 'Fixed-Rate Deals, LTV Tiers & Overpayment Savings',
          body: 'UK lenders price 2-year and 5-year fixed deals by Loan-to-Value (LTV) bands (such as 60%, 75%, 85%, or 90% LTV). Stress-testing your monthly repayment at a 1%–2% higher interest rate prepares your household budget for remortgage renewal.',
        },
        {
          heading: 'Multi-Currency Comparison for Expats & Global Buyers',
          body: 'Switch seamlessly between £ GBP, $ USD, € EUR, and ¥ JPY in the top preset bar to compare international property financing or cross-border loans side by side.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Your mortgage figures stay completely private in your browser with zero broker spam or signup.',
        },
      ],
      faqs: [
        {
          question: 'Does this UK mortgage calculator support 25-year and 30-year terms?',
          answer: 'Yes. Enter any loan duration in months (e.g., 300 months for 25 years or 360 months for 30 years) to calculate exact monthly £ GBP repayments.',
        },
        {
          question: 'Can I see total interest paid over the full mortgage term?',
          answer: 'Yes. The results highlight Monthly Payment, Principal Borrowed, Total Interest Cost, and Total Amount Repaid.',
        },
        {
          question: 'Is this calculator free without broker registration?',
          answer: 'Yes, 100% free with zero lead-capture forms or email signups.',
        },
        {
          question: 'Are my loan numbers sent to third parties?',
          answer: 'Never. All math runs locally in your browser.',
        },
      ],
    },

    'sip-calculator': {
      title: 'Free UK Stocks & Shares ISA Compound Interest Calculator (£ GBP)',
      h1: 'Free UK Compound Interest & Monthly ISA Investment Calculator',
      description:
        'Project £ GBP long-term wealth in a UK Stocks & Shares ISA, SIPP, or monthly index fund with compound returns and inflation-adjusted growth. Free, no signup.',
      editorialIntro:
        'Model monthly £ GBP investments and lump-sum compounding for UK Stocks & Shares ISAs and SIPPs with real inflation-adjusted maturity projections right in your browser.',
      guideTitle: 'Compounding Monthly Investments in UK Stocks & Shares ISAs & SIPPs',
      guideSections: [
        {
          heading: 'How Monthly ISA Compounding Builds Long-Term Wealth',
          body: 'Regular monthly pound-cost averaging smooths market entry prices and compounds dividends tax-free inside a UK Stocks & Shares ISA. Using monthly compounding, every £500 monthly contribution earns returns for every remaining month of your investment horizon.',
        },
        {
          heading: 'UK £20,000 Annual ISA Allowance & SIPP Tax Relief',
          body: 'UK residents can invest up to £20,000 per tax year inside ISAs free from UK Capital Gains Tax and Dividend Tax. Pairing ISA flexibility with SIPP pension tax relief maximizes long-term after-tax compounding.',
        },
        {
          heading: 'Evaluating Real Returns After UK Inflation',
          body: 'Comparing nominal maturity value against inflation-adjusted purchasing power ensures your target ISA or retirement pot reflects future living expenses accurately.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. Your £ GBP savings projections remain strictly inside your browser tab.',
        },
      ],
      faqs: [
        {
          question: 'Can I model monthly £500 or £1,000 UK ISA contributions?',
          answer: 'Yes. Select the UK (£ GBP) preset and customize your monthly deposit, starting lump sum, expected annual return, and investment horizon.',
        },
        {
          question: 'Does the calculator show inflation-adjusted real value?',
          answer: 'Yes. Results display Total Invested, Estimated Gains, Nominal Maturity Value, and Inflation-Adjusted Value.',
        },
        {
          question: 'Can I switch to USD, EUR, or JPY investments?',
          answer: 'Yes. Use the Country / Currency Preset Bar at the top to switch currencies instantly.',
        },
        {
          question: 'Is any personal financial data uploaded?',
          answer: 'No. Everything calculates 100% locally in your browser.',
        },
      ],
    },

    'gst-tax-calculator': {
      title: 'Free UK VAT Calculator Online (20% & 5% Add / Reverse VAT — £ GBP)',
      h1: 'Free UK VAT Calculator — Add or Extract 20% VAT in £ GBP',
      description:
        'Add 20% UK VAT to net prices or reverse-calculate net value from VAT-inclusive £ GBP totals instantly. Supports 20% standard, 5% reduced, and custom rates with zero signup.',
      editorialIntro:
        'Calculate HMRC 20% standard VAT, 5% reduced VAT, or reverse-extract VAT from gross £ GBP receipts and Stripe payouts instantaneously in your browser.',
      guideTitle: 'HMRC UK VAT Formulas: Adding 20% VAT & Reverse VAT Calculation',
      guideSections: [
        {
          heading: 'How to Add & Reverse-Calculate 20% UK VAT',
          body: 'To add 20% standard UK VAT to a net price, multiply the net amount by 0.20 (or multiply by 1.20 for the VAT-inclusive gross total). To extract 20% VAT from a VAT-inclusive price—such as retail receipts or gross B2C card settlements—divide the gross figure by 1.20 to recover the exact net price, then subtract net from gross (equivalent to dividing gross by 6). For 5% reduced-rate VAT (domestic energy or qualifying renovations), divide gross by 1.05.',
        },
        {
          heading: 'UK VAT Rates & Registration Threshold Reference',
          body: 'Most UK commercial services, SaaS subscriptions, consulting retainers, and general merchandise are standard-rated at 20%. Qualifying reduced-rate supplies carry 5% VAT, while most basic groceries, children’s clothing, and printed books are zero-rated (0%). UK businesses exceeding the HMRC taxable turnover threshold must register for VAT, display a valid GB VAT registration number on sales invoices, and submit quarterly Making Tax Digital (MTD) returns.',
        },
        {
          heading: 'Practical Uses for UK Bookkeeping & E-Commerce',
          body: 'Agency directors, Shopify/Amazon UK sellers, and freelance contractors use instant reverse-VAT extraction to reconcile gross customer payments into net revenue and output VAT liability without spreadsheet rounding errors.',
        },
        {
          heading: '100% Browser-Side Privacy Guarantee',
          body: '100% browser-side calculation — zero financial data uploaded. All £ GBP pricing, margin, and VAT computations run privately inside your browser with zero signup or tracking.',
        },
      ],
      faqs: [
        {
          question: 'How do I remove 20% UK VAT from a gross £ GBP price?',
          answer: 'Choose Extract Tax (Tax Inclusive) and enter the gross amount. The tool divides by 1.20 to show exact Net Price and VAT (which equals 1/6 of the gross total).',
        },
        {
          question: 'Can I calculate 5% reduced UK VAT or custom rates?',
          answer: 'Yes. Select the UK preset and type 5 (or any custom rate) into the Tax Rate input field.',
        },
        {
          question: 'Does this calculator also support German MwSt, French TVA, and US Sales Tax?',
          answer: 'Yes. Use the Country / Currency Preset Bar at the top to switch between UK VAT (20%), Germany MwSt (19%), France TVA (20%), US Sales Tax, and Japan Consumption Tax (10%).',
        },
        {
          question: 'Is my business pricing data sent to any server?',
          answer: 'Never. All VAT calculations execute 100% locally in your browser.',
        },
      ],
    },
  },

  de: {
    'invoice-generator-global': {
      title: 'Rechnung Generator Kostenlos PDF (Ohne Anmeldung) — 19% MwSt. & § 14 UStG',
      h1: 'Rechnung Generator Kostenlos PDF — Mit 19% MwSt. & USt-IdNr. (Ohne Anmeldung)',
      description:
        'Erstellen Sie professionelle Rechnungen kostenlos als PDF ohne Anmeldung: € EUR, 19% oder 7% MwSt., USt-IdNr., Pflichtangaben nach § 14 UStG und sofortiger PDF-Download.',
      editorialIntro:
        'Erstellen Sie rechtskonforme Rechnungen im Handumdrehen direkt im Browser — mit 19 % oder 7 % MwSt., USt-IdNr., Netto-/Brutto-Berechnung und sofortigem PDF-Download ohne Wasserzeichen.',
      guideTitle: 'Pflichtangaben für Rechnungen in Deutschland (§ 14 UStG) & MwSt.-Leitfaden',
      guideSections: [
        {
          heading: 'Pflichtangaben auf einer deutschen Rechnung nach § 14 Abs. 4 UStG',
          body: 'Damit das Finanzamt den Vorsteuerabzug anerkennt, muss jede ordnungsgemäße Rechnung über 250 € folgende Angaben enthalten: vollständiger Name und Anschrift von Rechnungssteller und Rechnungsempfänger, Steuernummer oder Umsatzsteuer-Identifikationsnummer (USt-IdNr.), Ausstellungsdatum, fortlaufende Rechnungsnummer, Leistungsdatum bzw. Lieferzeitraum, Menge und Bezeichnung der Leistung, Nettobetrag nach Steuersätzen aufgeschlüsselt sowie den anzuwendenden MwSt.-Satz (19 % Regelsteuersatz oder 7 % ermäßigt) und den Steuerbetrag.',
        },
        {
          heading: '19 % MwSt., 7 % ermäßigt oder Kleinunternehmerregelung (§ 19 UStG)',
          body: 'Freiberufler, Agenturen und Unternehmen mit Regelbesteuerung weisen in der Regel 19 % Mehrwertsteuer aus (7 % gelten z. B. für Bücher, bestimmte Urheberrechte oder Grundnahrungsmittel). Nutzen Sie die Kleinunternehmerregelung nach § 19 UStG oder erbringen B2B-Leistungen ins EU-Ausland (Reverse-Charge-Verfahren), stellen Sie den Steuersatz einfach auf 0 % und ergänzen den entsprechenden Hinweis im Feld Zahlungshinweise.',
        },
        {
          heading: 'Tipps für schnellere SEPA-Zahlungen & GoBD-Archivierung',
          body: 'Verwenden Sie eindeutige, lückenlose Rechnungsnummern (z. B. RE-2026-001), geben Sie ein klares Zahlungsziel von 14 Tagen an und versenden Sie das Dokument als unveränderliche PDF-Datei. Bewahren Sie jede Ausgangsrechnung gemäß GoBD revisionssicher für die gesetzliche Aufbewahrungsfrist auf.',
        },
        {
          heading: '100 % lokale Berechnung im Browser — Datenschutz & DSGVO',
          body: '100% browser-side calculation — zero financial data uploaded. Alle Kundendaten, Beträge, USt-IdNr.-Angaben und PDF-Rechnungen werden ausschließlich lokal in Ihrem Browser erzeugt. Es werden keinerlei Geschäftsdaten an externe Server hochgeladen oder gespeichert.',
        },
      ],
      faqs: [
        {
          question: 'Kann ich mit dem Rechnung Generator kostenlos eine echte PDF-Rechnung herunterladen?',
          answer: 'Ja. Mit einem Klick auf PDF herunterladen wird eine druckfertige A4-Rechnung im PDF-Format direkt im Browser erstellt — ohne Anmeldung und ohne Wasserzeichen.',
        },
        {
          question: 'Unterstützt der Generator 19 % MwSt., 7 % MwSt. und 0 % Kleinunternehmer?',
          answer: 'Ja. Das Deutschland-Preset setzt standardmäßig € EUR und 19 % MwSt., und Sie können den Steuersatz jederzeit auf 7 % oder 0 % (§ 19 UStG) ändern.',
        },
        {
          question: 'Wo trage ich meine USt-IdNr. oder Steuernummer ein?',
          answer: 'Im Feld USt-IdNr. / Steuernummer direkt im Formular — die Nummer erscheint automatisch übersichtlich im Kopfbereich der PDF-Rechnung.',
        },
        {
          question: 'Werden meine Rechnungsdaten auf einem Server gespeichert?',
          answer: 'Nein. Alle Eingaben und die PDF-Erstellung erfolgen zu 100 % lokal in Ihrem Browser (DSGVO-freundlich).',
        },
      ],
    },

    'salary-slip-generator': {
      title: 'Gehaltsabrechnung Vorlage & Generator Kostenlos — PDF Download (Ohne Anmeldung)',
      h1: 'Gehaltsabrechnung Vorlage & Generator Kostenlos (PDF ohne Anmeldung)',
      description:
        'Erstellen Sie eine übersichtliche Gehaltsabrechnung (Lohnabrechnung) kostenlos als PDF in € EUR mit Steuerklasse, Lohnsteuer, Sozialversicherung und Netto-Auszahlungsbetrag.',
      editorialIntro:
        'Generieren Sie strukturierte monatliche Gehaltsabrechnungen mit Grundgehalt, Zulagen, Lohnsteuer nach Steuerklasse I–VI, Sozialversicherungsbeiträgen und sofortigem PDF-Export lokal im Browser.',
      guideTitle: 'Aufbau einer deutschen Gehaltsabrechnung (§ 108 GewO) & Abzüge erklärt',
      guideSections: [
        {
          heading: 'Gesetzliche Pflichtbestandteile nach § 108 Gewerbeordnung',
          body: 'Nach § 108 GewO haben Arbeitnehmer in Deutschland Anspruch auf eine nachvollziehbare Entgeltabrechnung in Textform. Diese weist den Abrechnungszeitraum, Name und Anschrift von Arbeitgeber und Arbeitnehmer, Steuerklasse, Steuer-ID, Bruttobezüge (Grundgehalt, Zulagen, Sachbezüge), gesetzliche Abzüge (Lohnsteuer, ggf. Solidaritätszuschlag und Kirchensteuer sowie Beiträge zur Renten-, Kranken-, Pflege- und Arbeitslosenversicherung) und den finalen Netto-Auszahlungsbetrag aus.',
        },
        {
          heading: 'Steuerklassen I–VI und Sozialabgaben im Überblick',
          body: 'Die monatliche Lohnsteuer richtet sich nach der ELStAM-Steuerklasse: Steuerklasse I gilt für Ledige, II für Alleinerziehende, III/V oder IV/IV für Verheiratete und VI für Zweitjobs. Hinzu kommen die Arbeitnehmeranteile der Sozialversicherung (rund 20 % des Bruttogehalts bis zur Beitragsbemessungsgrenze): Rentenversicherung (~9,3 %), Krankenversicherung (~7,3 % + halber Zusatzbeitrag), Pflegeversicherung (~1,7–2,3 %) und Arbeitslosenversicherung (~1,3 %).',
        },
        {
          heading: 'Praktische Nutzung für Musterabrechnungen & KMU-Vorlagen',
          body: 'Der Generator eignet sich ideal für schnelle Gehaltsübersichten, interne Kalkulationen und transparente Muster-Lohnabrechnungen im PDF-Format. Prüfen Sie verbindliche Lohnabrechnungen stets mit den aktuellen amtlichen Programmablaufplänen (BMF) oder Ihrem Steuerberater.',
        },
        {
          heading: '100 % lokale Berechnung im Browser — Maximale Privatsphäre',
          body: '100% browser-side calculation — zero financial data uploaded. Gehälter, Steuer-IDs und PDF-Gehaltsabrechnungen werden ausschließlich in Ihrem Browser berechnet und niemals an Server übertragen.',
        },
      ],
      faqs: [
        {
          question: 'Kann ich die Gehaltsabrechnung direkt als PDF speichern?',
          answer: 'Ja. Ein Klick erzeugt sofort eine sauber formatierte A4-PDF-Gehaltsabrechnung ohne Wasserzeichen und ohne Registrierung.',
        },
        {
          question: 'Welche Angaben kann ich auf der deutschen Gehaltsabrechnung anpassen?',
          answer: 'Sie können Arbeitgeber, Mitarbeitername, Personalnummer/Steuer-ID, Steuerklasse, Grundgehalt, Zulagen, Lohnsteuer, Sozialversicherung und bAV frei bearbeiten.',
        },
        {
          question: 'Werden Gesamtbrutto, Abzüge und Netto automatisch berechnet?',
          answer: 'Ja. Alle Summen und die effektive Abgabenquote aktualisieren sich live bei jeder Eingabe.',
        },
        {
          question: 'Bleiben sensible Mitarbeiter- und Gehaltsdaten privat?',
          answer: 'Ja, zu 100 %. Alle Berechnungen laufen lokal im Browser — es werden keine Finanzdaten hochgeladen.',
        },
      ],
    },

    'salary-calculator': {
      title: 'Brutto-Netto-Rechner Kostenlos — Steuerklasse I–VI & Sozialabgaben (€ EUR)',
      h1: 'Brutto-Netto-Rechner Kostenlos Deutschland (Steuerklasse I–VI)',
      description:
        'Berechnen Sie Ihr monatliches und jährliches Nettogehalt in Deutschland kostenlos mit Steuerklasse I–VI, Lohnsteuer, Sozialversicherung (RV, KV, PV, AV) und bAV — ohne Anmeldung.',
      editorialIntro:
        'Ermitteln Sie Ihr reales Nettogehalt vom Brutto in Deutschland nach Steuerklasse I bis VI inklusive Lohnsteuer und Sozialversicherungsbeiträgen — sofort und anonym im Browser.',
      guideTitle: 'Brutto-Netto-Berechnung in Deutschland: Steuerklassen & Sozialabgaben erklärt',
      guideSections: [
        {
          heading: 'So funktioniert der progressive Einkommensteuertarif in Deutschland',
          body: 'In Deutschland bleibt das Existenzminimum über den jährlichen Grundfreibetrag steuerfrei. Darüber steigt der Grenzsteuersatz progressiv von 14 % in der Eingangsphase bis zum Spitzensteuersatz von 42 % (und 45 % Reichensteuer bei sehr hohen Einkommen). Wichtig: Der höhere Satz gilt stets nur für den Einkommensteil oberhalb der jeweiligen Schwelle, niemals rückwirkend für das gesamte Brutto.',
        },
        {
          heading: 'Einfluss der Steuerklassen I bis VI auf das monatliche Netto',
          body: 'Steuerklasse I (Ledige) und IV (Verheiratete ohne Faktor) spiegeln den Standardtarif wider. Steuerklasse II berücksichtigt den Entlastungsbetrag für Alleinerziehende. In der Kombination III/V hat der Hauptverdiener (Klasse III) geringere monatliche Abzüge, während Klasse V höhere Vorauszahlungen leistet; die genaue Jahressteuer wird über die Einkommensteuererklärung ausgeglichen. Steuerklasse VI gilt für ein zweites Beschäftigungsverhältnis ohne Grundfreibetrag.',
        },
        {
          heading: 'Sozialversicherung: RV, KV, PV & AV',
          body: 'Neben der Lohnsteuer zahlen sozialversicherungspflichtige Arbeitnehmer rund 20 % des Bruttogehalts in die gesetzliche Renten-, Kranken-, Pflege- und Arbeitslosenversicherung ein (gedeckelt durch die jeweiligen Beitragsbemessungsgrenzen). Eine betriebliche Altersvorsorge (bAV) kann steuer- und sozialabgabenoptimierend wirken.',
        },
        {
          heading: '100 % lokale Berechnung im Browser — Kein Daten-Upload',
          body: '100% browser-side calculation — zero financial data uploaded. Ihre Gehaltsangaben und Steuerklassen-Simulationen verbleiben vollständig auf Ihrem Gerät.',
        },
      ],
      faqs: [
        {
          question: 'Kann ich zwischen allen deutschen Steuerklassen I bis VI wechseln?',
          answer: 'Ja. Wählen Sie das Deutschland-Preset und geben Sie Ihre Steuerklasse (1 bis 6) ein, um Lohnsteuer und Nettogehalt direkt anzupassen.',
        },
        {
          question: 'Berücksichtigt der Brutto-Netto-Rechner die Sozialversicherung?',
          answer: 'Ja. Arbeitnehmeranteile für Renten-, Kranken-, Pflege- und Arbeitslosenversicherung werden automatisch berechnet und separat ausgewiesen.',
        },
        {
          question: 'Kann ich mein deutsches Gehalt mit UK, USA, Frankreich oder Japan vergleichen?',
          answer: 'Ja. Über die Länder-Preset-Leiste oben vergleichen Sie Nettogehälter in € EUR, £ GBP, $ USD und ¥ JPY mit einem Klick.',
        },
        {
          question: 'Werden meine Einkommensdaten gespeichert?',
          answer: 'Nein. Die Berechnung erfolgt zu 100 % lokal in Ihrem Browser ohne Anmeldung.',
        },
      ],
    },

    'emi-loan-calculator': {
      title: 'Kreditrechner & Baufinanzierung Rechner Kostenlos (€ EUR — Ohne Anmeldung)',
      h1: 'Brutto-Netto- & Kreditrechner Kostenlos — Annuitätendarlehen (€ EUR)',
      description:
        'Berechnen Sie monatliche Kreditrate, Zinskosten und Tilgungsplan für Baufinanzierung, Autokredit oder Ratenkredit kostenlos in € EUR ohne Anmeldung.',
      editorialIntro:
        'Kalkulieren Sie Monatsrate, Gesamtzinsen und jährliche Restschuld für Immobilienkredite, Annuitätendarlehen und Ratenkredite in € EUR — 100 % lokal und kostenlos im Browser.',
      guideTitle: 'Kreditrechner & Annuitätendarlehen in Deutschland verständlich erklärt',
      guideSections: [
        {
          heading: 'Formel für Annuitätendarlehen & monatliche Kreditrate',
          body: 'Bei einem klassischen Annuitätendarlehen bleibt die monatliche Rate während der gesamten Zinsbindungsfrist konstant. Die Rate berechnet sich nach R = K × r × (1 + r)^n / ((1 + r)^n − 1). Zu Beginn ist der Zinsanteil hoch und der Tilgungsanteil niedrig; mit jeder bezahlten Rate sinkt die Restschuld, sodass der Tilgungsanteil stetig wächst.',
        },
        {
          heading: 'Zinsbindung, Effektivzins (PAngV) & Sondertilgung',
          body: 'Vergleichen Sie Kreditangebote stets anhand des effektiven Jahreszinses statt nur des Sollzinses. Bei einer Baufinanzierung in Deutschland wählen viele Käufer 10 bis 20 Jahre Zinsbindung sowie 2 % bis 3 % anfängliche Tilgung und vereinbaren ein jährliches Sondertilgungsrecht von 5 %, um die Gesamtzinslast drastisch zu senken.',
        },
        {
          heading: 'Internationale Währungs-Presets für Vergleichsrechnungen',
          body: 'Mit der Preset-Leiste wechseln Sie sofort zwischen € EUR, £ GBP, $ USD und ¥ JPY, um auch Auslandsimmobilien oder Fremdwährungskredite realistisch durchzurechnen.',
        },
        {
          heading: '100 % lokale Berechnung im Browser — Keine Schufa-Abfrage',
          body: '100% browser-side calculation — zero financial data uploaded. Ihre Kreditsumme und Laufzeit werden rein lokal im Browser berechnet — ohne Schufa-Anfrage, ohne Bank-Kontaktformular und ohne Datenweitergabe.',
        },
      ],
      faqs: [
        {
          question: 'Beeinflusst die Nutzung des Kreditrechners meinen Schufa-Score?',
          answer: 'Nein. Das Tool rechnet rein mathematisch lokal im Browser und sendet keinerlei Daten an Banken oder Auskunfteien.',
        },
        {
          question: 'Sehe ich den gesamten Zinsanteil über die Laufzeit?',
          answer: 'Ja. Sie erhalten Monatsrate, Darlehensbetrag, Gesamtzinsen, Gesamtrückzahlung sowie den Zinsanteil in Prozent.',
        },
        {
          question: 'Funktioniert der Rechner für Baufinanzierung und Autokredit?',
          answer: 'Ja. Geben Sie einfach Darlehenssumme, Sollzins und Laufzeit in Monaten (z. B. 240 für 20 Jahre oder 60 für 5 Jahre) ein.',
        },
        {
          question: 'Ist der Kreditrechner kostenlos ohne Registrierung?',
          answer: 'Ja, zu 100 % kostenlos, unbegrenzt und ohne Anmeldung nutzbar.',
        },
      ],
    },

    'global-tax-id-checker': {
      title: 'USt-IdNr. Prüfen Online Kostenlos — Format-Validator (DE, EU VAT, EIN)',
      h1: 'USt-IdNr. Prüfen Online Kostenlos — DE, EU-VAT, SIRET & EIN Validator',
      description:
        'Prüfen Sie das Format deutscher USt-IdNr. (DE + 9 Ziffern), britischer UK VAT (Mod-97), französischer TVA/SIRET, US EIN und japanischer T-Nummern sofort kostenlos im Browser.',
      editorialIntro:
        'Überprüfen Sie die formale Struktur von deutschen Umsatzsteuer-Identifikationsnummern (DE + 9 Ziffern) sowie internationalen VAT-, SIRET-, EIN- und T-Nummern vor der Rechnungsstellung.',
      guideTitle: 'Aufbau & Prüfung der deutschen USt-IdNr. nach § 27a UStG',
      guideSections: [
        {
          heading: 'Struktur der deutschen USt-IdNr. (DE + 9 Ziffern)',
          body: 'Die deutsche Umsatzsteuer-Identifikationsnummer beginnt immer mit dem Länderpräfix DE gefolgt von genau neun Ziffern (z. B. DE298765432), wobei die erste Ziffer nicht 0 sein darf. Die neunte Ziffer dient als Prüfziffer. Im Gegensatz zur nationalen Steuernummer vom Finanzamt wird die USt-IdNr. vom Bundeszentralamt für Steuern (BZSt) für innergemeinschaftliche B2B-Geschäfte vergeben.',
        },
        {
          heading: 'Warum eine Formatprüfung vor Reverse-Charge-Rechnungen wichtig ist',
          body: 'Bei steuerfreien innergemeinschaftlichen Lieferungen und Leistungen (Reverse-Charge) haftet der Rechnungssteller für formale Fehler. Eine sofortige Syntax- und Prüfziffernkontrolle vermeidet Zahlendreher, fehlende Länderkürzel und abgelehnte Eingangsrechnungen.',
        },
        {
          heading: 'Formatcheck vs. qualifizierte Bestätigungsabfrage beim BZSt / MIAS',
          body: 'Unser Browser-Tool prüft Struktur und Prüfziffern sekundenschnell ohne Datenweitergabe. Für den rechtssicheren Nachweis steuerfreier EU-Lieferungen ergänzen Sie den Formatcheck durch eine qualifizierte Abfrage beim BZSt oder im EU-VIES/MIAS-System.',
        },
        {
          heading: '100 % lokale Prüfung im Browser — DSGVO-konform',
          body: '100% browser-side calculation — zero financial data uploaded. Jede geprüfte USt-IdNr. oder ausländische Steuernummer bleibt vollständig lokal auf Ihrem Gerät.',
        },
      ],
      faqs: [
        {
          question: 'Welches Format hat eine gültige deutsche USt-IdNr.?',
          answer: 'Eine deutsche USt-IdNr. besteht aus dem Präfix DE und genau 9 Ziffern ohne Leerzeichen (z. B. DE298765432).',
        },
        {
          question: 'Kann ich hier auch UK VAT, französische TVA/SIRET oder US EIN prüfen?',
          answer: 'Ja. Über die Länder-Presets prüfen Sie neben deutschen USt-IdNr. auch UK VAT (inkl. Mod-97), FR TVA/SIRET (Luhn), US EIN und japanische T-Nummern.',
        },
        {
          question: 'Ersetzt der Format-Validator die qualifizierte BZSt-Abfrage?',
          answer: 'Er prüft sofort Syntax und Prüfziffern. Für rechtlich bindende EU-Steuerbefreiungen empfiehlt sich zusätzlich die offizielle BZSt- oder EU-VIES-Bestätigung.',
        },
        {
          question: 'Werden die eingegebenen USt-IdNr. gespeichert?',
          answer: 'Nein. Die gesamte Prüfung findet zu 100 % lokal im Browser statt.',
        },
      ],
    },

    'sip-calculator': {
      title: 'ETF-Sparplan & Zinseszinsrechner Kostenlos (€ EUR — Ohne Anmeldung)',
      h1: 'Kostenloser ETF-Sparplan & Zinseszinsrechner (€ EUR)',
      description:
        'Berechnen Sie Endkapital, Zinseszins und inflationsbereinigte Kaufkraft Ihres monatlichen ETF-Sparplans kostenlos in € EUR ohne Anmeldung.',
      editorialIntro:
        'Simulieren Sie langfristigen Vermögensaufbau per monatlichem ETF-Sparplan oder Einmalanlage in € EUR inklusive realer Kaufkraft nach Inflation direkt im Browser.',
      guideTitle: 'Zinseszins & ETF-Sparplan in Deutschland optimal berechnen',
      guideSections: [
        {
          heading: 'Zinseszinsformel & Cost-Average-Effekt bei monatlichen Sparplänen',
          body: 'Bei einem monatlichen ETF-Sparplan erwirtschaftet jede eingezahlte Rate über die gesamte Restlaufzeit eigene Erträge, die ab dem nächsten Monat wiederum mitverzinst werden (Endwertformel für vorschüssige monatliche Einzahlungen kombiniert mit der Verzinsung Ihres Startkapitals). Über 15 bis 30 Jahre macht der Zinseszinseffekt häufig mehr als die Hälfte des gesamten Endkapitals aus. Wer fünf Jahre früher startet, profitiert in der Regel stärker als Anleger, die später deutlich höhere Sparraten einsetzen.',
        },
        {
          heading: 'Sparer-Pauschbetrag, Vorabpauschale & Teilfreistellung bei Aktien-ETFs',
          body: 'In Deutschland bleiben Kapitalerträge bis zum jährlichen Sparer-Pauschbetrag (1.000 € für Alleinstehende bzw. 2.000 € für zusammen veranlagte Ehepaare mit Freistellungsauftrag) steuerfrei. Darüber hinaus gilt grundsätzlich die Abgeltungsteuer (25 % zuzüglich Solidaritätszuschlag und ggf. Kirchensteuer). Breit gestreute Aktien-ETFs mit mindestens 51 % Aktienquote profitieren gemäß Investmentsteuergesetz jedoch von einer 30-prozentigen Teilfreistellung auf Ausschüttungen, Veräußerungsgewinne und die jährliche Vorabpauschale.',
        },
        {
          heading: 'Kaufkraft nach Inflation & realistische Renditeannahmen',
          body: 'Ein hohes nominales Depotvermögen nach 25 Jahren wirkt auf den ersten Blick eindrucksvoll, doch dauerhafte Preissteigerungen von 2 % bis 3 % pro Jahr mindern die reale Kaufkraft spürbar. Durch den direkten Vergleich von nominalem Endkapital und inflationsbereinigtem Wert erkennen Sie sofort, welche reale Kaufkraft Ihnen für die private Altersvorsorge, Immobilienanzahlung oder finanzielle Unabhängigkeit zur Verfügung steht.',
        },
        {
          heading: '100 % lokale Berechnung im Browser & Datenschutz',
          body: '100% browser-side calculation — zero financial data uploaded. Alle Sparraten, Anfangsbeträge und Rendite-Simulationen verbleiben vollständig lokal in Ihrem Browser ohne Anmeldung, Broker-Werbung oder Serverübertragung.',
        },
      ],
      faqs: [
        {
          question: 'Kann ich ein Startkapital zusätzlich zur monatlichen Sparrate eingeben?',
          answer: 'Ja. Tragen Sie Ihr vorhandenes Startkapital im Feld Anfangsinvestition ein — beide Beträge werden gemeinsam verzinst.',
        },
        {
          question: 'Welche Rendite ist für globale Aktien-ETFs realistisch?',
          answer: 'Langfristige Kalkulationen für breit gestreute Welt-ETFs nutzen häufig 6 % bis 7 % nominale Rendite pro Jahr vor Steuern und Inflation.',
        },
        {
          question: 'Zeigt der Rechner den inflationsbereinigten Wert?',
          answer: 'Ja. Neben Einzahlungen, Rendite und Endkapital wird die geschätzte reale Kaufkraft ausgewiesen.',
        },
        {
          question: 'Werden meine Sparplandaten gespeichert?',
          answer: 'Nein. Alles läuft zu 100 % lokal im Browser ohne Anmeldung.',
        },
      ],
    },

    'gst-tax-calculator': {
      title: 'MwSt.-Rechner Kostenlos (19% & 7% Netto-Brutto Umrechnen — Ohne Anmeldung)',
      h1: 'Mehrwertsteuer-Rechner Kostenlos — 19% & 7% Netto/Brutto (€ EUR)',
      description:
        'Berechnen Sie 19 % oder 7 % deutsche Mehrwertsteuer (MwSt. / USt.) aus Netto- oder Bruttobeträgen sofort im Browser — kostenlos, präzise und ohne Anmeldung.',
      editorialIntro:
        'Rechnen Sie Netto in Brutto um oder ziehen Sie 19 % bzw. 7 % Umsatzsteuer aus deutschen Bruttobelegen und Kundenrechnungen direkt im Browser heraus.',
      guideTitle: 'Mehrwertsteuer (19 % & 7 %) korrekt berechnen: Netto-Brutto-Leitfaden',
      guideSections: [
        {
          heading: 'Formel für Aufschlag (Netto zu Brutto) und Herausrechnung (Brutto zu Netto)',
          body: 'Um 19 % Regelsteuersatz auf einen Nettobetrag aufzuschlagen, multiplizieren Sie den Nettowert mit 1,19 (bei 7 % ermäßigtem Satz mit 1,07). Möchten Sie die enthaltene Umsatzsteuer aus einem Bruttopreis herausrechnen, teilen Sie den Bruttobetrag durch 1,19 (bzw. 1,07) — ziehen Sie niemals pauschal 19 % vom Bruttobetrag ab, da sonst ein systematischer Rechenfehler entsteht.',
        },
        {
          heading: 'Regelsteuersatz (19 %), ermäßigter Satz (7 %) & Kleinunternehmerregelung',
          body: 'In Deutschland gilt für die meisten Dienstleistungen, Beratungen, Softwareprodukte und Handelswaren der Regelsteuersatz von 19 % gemäß § 12 UStG. Der ermäßigte Steuersatz von 7 % greift unter anderem für Grundnahrungsmittel, Bücher, Zeitungen und den öffentlichen Nahverkehr. Kleinunternehmer nach § 19 UStG weisen 0 % Umsatzsteuer aus und können den Steuersatz im Rechner einfach auf 0 % setzen.',
        },
        {
          heading: 'Einsatz in Buchhaltung, Vorsteuerabzug & E-Commerce',
          body: 'Selbstständige, Online-Händler und Buchhalter nutzen die sofortige Netto-Brutto-Umrechnung für die Umsatzsteuervoranmeldung, Kassenbelege, Angebote und internationale EU-Vergleiche mit 20 % TVA (Frankreich) oder 20 % UK VAT.',
        },
        {
          heading: '100% Browser-Berechnung & DSGVO-Datenschutz',
          body: '100% browser-side calculation — zero financial data uploaded. Alle €-EUR-Beträge und Steuerberechnungen verbleiben vollständig lokal in Ihrem Browser ohne Anmeldung oder Serverübertragung.',
        },
      ],
      faqs: [
        {
          question: 'Wie rechne ich 19 % MwSt. aus einem Bruttobetrag heraus?',
          answer: 'Wählen Sie Steuer herausrechnen (Brutto → Netto) und geben Sie den Bruttobetrag ein. Der Rechner teilt exakt durch 1,19 und weist Netto sowie 19 % MwSt. getrennt aus.',
        },
        {
          question: 'Kann ich auch 7 % ermäßigte Mehrwertsteuer berechnen?',
          answer: 'Ja. Überschreiben Sie einfach das Feld Steuersatz (%) von 19 auf 7.',
        },
        {
          question: 'Unterstützt der Rechner auch EU-Länder wie Frankreich, UK, USA und Japan?',
          answer: 'Ja. Über die Länder- und Währungsleiste oben wechseln Sie mit einem Klick zwischen DE (19 %), FR (20 %), UK (20 %), US Sales Tax und Japan (10 %).',
        },
        {
          question: 'Werden meine Rechnungsbeträge auf Servern gespeichert?',
          answer: 'Nein. Alle Berechnungen erfolgen zu 100 % lokal im Browser.',
        },
      ],
    },
  },

  fr: {
    'invoice-generator-global': {
      title: 'Générateur de Facture Gratuit PDF (Sans Inscription) — TVA 20% & SIRET',
      h1: 'Générateur de Facture Gratuit PDF — Conforme TVA 20% & SIRET (Sans Inscription)',
      description:
        'Créez une facture professionnelle gratuite en PDF sans inscription : € EUR, TVA 20% / 10% / 5,5% ou auto-entrepreneur 0%, SIRET, N° TVA et téléchargement PDF immédiat.',
      editorialIntro:
        'Éditez et téléchargez gratuitement vos factures PDF conformes en France avec calcul automatique HT/TTC, TVA 20 %, numéro SIRET, N° TVA intracommunautaire et mentions légales — 100 % dans votre navigateur.',
      guideTitle: 'Mentions Obligatoires sur une Facture en France & Règles de TVA',
      guideSections: [
        {
          heading: 'Mentions légales obligatoires (Code de commerce & CGI)',
          body: 'Toute facture commerciale émise en France entre professionnels doit comporter des mentions précises : numéro de facture chronologique unique, date d’émission, identité complète du vendeur et du client, numéro SIREN/SIRET, numéro de TVA intracommunautaire, désignation détaillée de chaque prestation ou produit, quantité, prix unitaire HT, taux et montant de TVA applicable, montant total TTC, date d’échéance et clause relative aux pénalités de retard ainsi qu’à l’indemnité forfaitaire de 40 € pour frais de recouvrement.',
        },
        {
          heading: 'Taux de TVA en France (20 %, 10 %, 5,5 %) & Franchise en base (Auto-entrepreneur)',
          body: 'Le taux normal de TVA en France est de 20 % pour la majorité des prestations de services et ventes. Les taux réduits s’appliquent à certains secteurs (10 % restauration/travaux, 5,5 % produits de première nécessité). Si vous êtes micro-entrepreneur bénéficiant de la franchise en base, indiquez un taux de TVA de 0 % et ajoutez dans les notes la mention obligatoire « TVA non applicable, art. 293 B du CGI ».',
        },
        {
          heading: 'Bonnes pratiques pour être payé plus vite',
          body: 'Adoptez une numérotation continue (ex. FAC-2026-001), transmettez vos factures au format PDF propre dès validation du livrable et indiquez clairement vos coordonnées bancaires IBAN/BIC SEPA afin d’éviter tout délai administratif.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur — Zéro Donnée Envoyée',
          body: '100% browser-side calculation — zero financial data uploaded. Vos clients, montants HT/TTC, numéros SIRET et factures PDF sont générés localement sur votre appareil, sans inscription ni stockage serveur.',
        },
      ],
      faqs: [
        {
          question: 'Ce générateur de facture gratuit crée-t-il un vrai fichier PDF sans filigrane ?',
          answer: 'Oui. Cliquez sur Télécharger Facture PDF pour obtenir instantanément une facture A4 professionnelle sans filigrane et sans créer de compte.',
        },
        {
          question: 'Puis-je créer une facture auto-entrepreneur sans TVA (art. 293 B du CGI) ?',
          answer: 'Oui. Réglez simplement le taux de TVA sur 0 % et ajoutez la mention « TVA non applicable, art. 293 B du CGI » dans le champ notes.',
        },
        {
          question: 'Le calcul HT, TVA (20 %) et TTC est-il automatique ?',
          answer: 'Oui. Le préréglage France applique € EUR et 20 % de TVA automatiquement et recalcule chaque ligne en temps réel.',
        },
        {
          question: 'Mes données de facturation sont-elles envoyées sur un serveur ?',
          answer: 'Jamais. Tout s’exécute à 100 % localement dans votre navigateur.',
        },
      ],
    },

    'salary-slip-generator': {
      title: 'Fiche de Paie en Ligne Gratuit — Modèle & Générateur PDF (Sans Inscription)',
      h1: 'Fiche de Paie en Ligne Gratuit — Générateur de Bulletin de Paie PDF',
      description:
        'Créez une fiche de paie (bulletin de salaire) gratuite en PDF en € EUR avec Salaire Brut, cotisations sociales, prélèvement à la source (IR) et Net à Payer — sans inscription.',
      editorialIntro:
        'Générez rapidement un bulletin de paie clair en € EUR indiquant SIRET, statut Cadre/Non-Cadre, salaire brut, cotisations sociales salariales, prélèvement à la source et net à payer en PDF.',
      guideTitle: 'Comprendre les Mentions & Cotisations d’une Fiche de Paie Française',
      guideSections: [
        {
          heading: 'Structure officielle du bulletin de paie simplifié en France',
          body: 'Conformément au Code du travail (art. R3243-1), une fiche de paie regroupe l’identification de l’employeur (raison sociale, adresse, SIRET), celle du salarié (nom, emploi, classification, convention collective), la période de paie, la rémunération brute (salaire de base, primes, indemnités), le détail des cotisations sociales salariales, le net imposable, le prélèvement à la source de l’impôt sur le revenu et le montant net social / net à payer.',
        },
        {
          heading: 'Différence entre Salaire Brut, Net Avant Impôt et Net à Payer',
          body: 'En France, les cotisations salariales (retraite de base et complémentaire AGIRC-ARRCO, CSG/CRDS, mutuelle et prévoyance) représentent environ 22 % du brut pour un salarié Non-Cadre et 25 % pour un Cadre. Le prélèvement à la source (PAS) est ensuite déduit selon le taux personnalisé transmis par la DGFiP pour obtenir le Net à Payer versé sur le compte bancaire.',
        },
        {
          heading: 'Utilisation pour simulations, modèles RH et vérifications',
          body: 'Cet outil permet aux dirigeants de TPE, responsables RH et salariés de visualiser clairement l’impact des primes et retenues sous forme de PDF propre. Pour les déclarations DSN officielles, vérifiez toujours les barèmes URSSAF en vigueur.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur — Zéro Stockage',
          body: '100% browser-side calculation — zero financial data uploaded. Aucun numéro de Sécurité sociale, salaire ou bulletin PDF n’est jamais transmis ni enregistré sur un serveur.',
        },
      ],
      faqs: [
        {
          question: 'Puis-je télécharger la fiche de paie au format PDF gratuitement ?',
          answer: 'Oui. Un clic génère instantanément un bulletin de paie A4 au format PDF sans filigrane et sans inscription.',
        },
        {
          question: 'Le modèle inclut-il le Prélèvement à la Source (IR) et les cotisations sociales ?',
          answer: 'Oui. Le préréglage France sépare clairement le Salaire Brut, les Cotisations Sociales Salariales, la Mutuelle et le Prélèvement à la Source (IR).',
        },
        {
          question: 'Puis-je personnaliser toutes les lignes avant le téléchargement PDF ?',
          answer: 'Oui. L’ensemble des champs (société, SIRET, salarié, brut, primes, retenues) est modifiable en direct.',
        },
        {
          question: 'Mes informations salariales restent-elles confidentielles ?',
          answer: 'Oui, à 100 %. Tous les calculs et l’export PDF s’effectuent exclusivement dans votre navigateur.',
        },
      ],
    },

    'salary-calculator': {
      title: 'Calcul Salaire Brut Net Gratuit France — Cadre, Non-Cadre & Impôt à la Source',
      h1: 'Simulateur de Calcul Salaire Brut en Net France (€ EUR)',
      description:
        'Convertissez votre salaire brut en net mensuel et annuel en France (Cadre ~25%, Non-Cadre ~22%, prélèvement à la source IR) gratuitement et sans inscription.',
      editorialIntro:
        'Estimez immédiatement votre salaire net avant et après prélèvement à la source en France selon votre statut Cadre ou Non-Cadre, directement dans votre navigateur.',
      guideTitle: 'Comment Convertir le Salaire Brut en Net en France (Cadre & Non-Cadre)',
      guideSections: [
        {
          heading: 'Taux moyens de cotisations sociales en France',
          body: 'Pour estimer rapidement un salaire net avant impôt à partir du brut annuel ou mensuel, on retire généralement environ 22 % de cotisations salariales pour un statut Non-Cadre et environ 25 % pour un statut Cadre (cotisations retraite complémentaire AGIRC-ARRCO et prévoyance cadre).',
        },
        {
          heading: 'Prélèvement à la Source (Impôt sur le Revenu)',
          body: 'Depuis la mise en place du prélèvement à la source, l’impôt sur le revenu est directement retenu chaque mois sur le net imposable selon le barème progressif français (0 %, 11 %, 30 %, 41 %, 45 % par part fiscale). Notre calculateur distingue les cotisations sociales et l’impôt estimé afin d’afficher votre véritable net en poche.',
        },
        {
          heading: 'Comparer un package salarial à l’international',
          body: 'Grâce aux préréglages US, UK, Allemagne, France et Japon, comparez facilement une offre d’emploi à Paris avec un poste à Londres, Berlin, New York ou Tokyo.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur',
          body: '100% browser-side calculation — zero financial data uploaded. Votre salaire reste strictement privé dans votre navigateur.',
        },
      ],
      faqs: [
        {
          question: 'Quelle est la différence entre Cadre et Non-Cadre dans le calcul brut/net ?',
          answer: 'Un salarié Cadre cotise environ 25 % du brut (retraite complémentaire et prévoyance) contre environ 22 % pour un salarié Non-Cadre.',
        },
        {
          question: 'Le calculateur inclut-il l’impôt sur le revenu (prélèvement à la source) ?',
          answer: 'Oui. Il estime à la fois les cotisations sociales salariales et l’impôt progressif pour afficher votre net après impôt mensuel et annuel.',
        },
        {
          question: 'Puis-je simuler un salaire en £ GBP, $ USD ou ¥ JPY ?',
          answer: 'Oui. Cliquez sur le pays souhaité dans la barre de préréglages en haut du calculateur.',
        },
        {
          question: 'Mes données salariales sont-elles transmises à un serveur ?',
          answer: 'Jamais. Tout le calcul s’exécute localement dans votre navigateur.',
        },
      ],
    },

    'emi-loan-calculator': {
      title: 'Simulateur de Prêt Immobilier & Mensualité Gratuit (€ EUR — Sans Inscription)',
      h1: 'Simulateur de Prêt Immobilier & Crédit en Ligne Gratuit (€ EUR)',
      description:
        'Calculez vos mensualités de prêt immobilier ou crédit conso en € EUR, le coût total des intérêts et le tableau d’amortissement gratuitement sans inscription.',
      editorialIntro:
        'Simulez en quelques secondes vos mensualités de prêt immobilier sur 15, 20 ou 25 ans, le coût total du crédit et le capital restant dû année par année.',
      guideTitle: 'Guide du Simulateur de Prêt Immobilier & Taux d’Endettement en France',
      guideSections: [
        {
          heading: 'Formule de calcul d’une mensualité à taux fixe',
          body: 'En France, la grande majorité des prêts immobiliers sont à taux fixe amortissable. La mensualité constante est obtenue par M = C × t / (1 − (1 + t)^−n), où C est le capital emprunté, t le taux mensuel (taux annuel / 12) et n la durée en mois. Plus la durée est longue, plus la mensualité baisse, mais plus le coût total des intérêts augmente.',
        },
        {
          heading: 'Règle HCSF des 35 % d’endettement et TAEG',
          body: 'Les banques françaises appliquent la norme du HCSF plafonnant le taux d’effort à 35 % des revenus nets (assurance emprunteur incluse) sur une durée maximale de 25 ans (27 ans en VEFA). Comparez toujours le TAEG (Taux Annuel Effectif Global) qui intègre frais de dossier, garantie et assurance.',
        },
        {
          heading: 'Optimiser la durée et l’apport personnel',
          body: 'Tester plusieurs durées (180, 240 ou 300 mois) permet de trouver le meilleur équilibre entre capacité d’épargne mensuelle et économie d’intérêts sur toute la durée du crédit.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur — Aucun Démarchage Bancaire',
          body: '100% browser-side calculation — zero financial data uploaded. Votre simulation de crédit s’exécute localement sans formulaire de courtier ni collecte de coordonnées.',
        },
      ],
      faqs: [
        {
          question: 'Comment calculer ma mensualité de prêt immobilier sur 20 ans ?',
          answer: 'Sélectionnez le préréglage France (€ EUR), indiquez le montant emprunté, le taux annuel et 240 mois pour obtenir la mensualité exacte et le coût total des intérêts.',
        },
        {
          question: 'Le simulateur affiche-t-il l’amortissement annuel ?',
          answer: 'Oui. Un tableau clair présente le capital remboursé, les intérêts et le solde restant dû au fil des années.',
        },
        {
          question: 'Dois-je laisser mon email ou téléphone pour voir le résultat ?',
          answer: 'Non. Le simulateur est 100 % gratuit, instantané et sans aucune inscription.',
        },
        {
          question: 'Mes chiffres financiers sont-ils stockés en ligne ?',
          answer: 'Non. Tous les calculs se font exclusivement dans votre navigateur.',
        },
      ],
    },

    'global-tax-id-checker': {
      title: 'Vérificateur Numéro TVA Gratuit & SIRET France en Ligne (Sans Inscription)',
      h1: 'Vérificateur Numéro TVA Intracommunautaire & SIRET Gratuit',
      description:
        'Vérifiez instantanément le format et la clé mathématique d’un numéro de TVA français (FR + clé + SIREN), SIRET 14 chiffres (Luhn), USt-IdNr., UK VAT et US EIN gratuitement.',
      editorialIntro:
        'Contrôlez en un clic la validité structurelle et mathématique d’un numéro de TVA intracommunautaire français (FR), d’un SIRET 14 chiffres ou d’un identifiant fiscal international.',
      guideTitle: 'Comment Vérifier un Numéro de TVA Intracommunautaire & SIRET en France',
      guideSections: [
        {
          heading: 'Formule officielle du Numéro de TVA français (FR)',
          body: 'Un numéro de TVA intracommunautaire français comporte 13 caractères : le préfixe FR, une clé de contrôle de 2 caractères et le numéro SIREN à 9 chiffres. Pour les clés numériques, la clé officielle satisfait la formule Clé = (12 + 3 × (SIREN mod 97)) mod 97. Notre outil recalcule automatiquement cette clé pour repérer immédiatement toute faute de frappe.',
        },
        {
          heading: 'Validation du SIRET (14 chiffres) par l’algorithme de Luhn',
          body: 'Le numéro SIRET identifie chaque établissement d’une entreprise française (9 chiffres SIREN + 5 chiffres NIC). Sa validité formelle repose sur la somme de contrôle de Luhn, que notre validateur vérifie localement en temps réel.',
        },
        {
          heading: 'Complément avec le portail européen VIES et l’Annuaire des Entreprises',
          body: 'La vérification syntaxique et mathématique sécurise immédiatement votre facturation. Pour justifier une exonération de TVA intracommunautaire, conservez également une preuve d’activité sur le portail VIES de la Commission européenne.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur',
          body: '100% browser-side calculation — zero financial data uploaded. Aucun numéro SIRET ni numéro de TVA saisi n’est envoyé sur un serveur externe.',
        },
      ],
      faqs: [
        {
          question: 'Comment fonctionne la vérification de la clé du numéro TVA français ?',
          answer: 'Le validateur extrait le SIREN à 9 chiffres et vérifie la formule officielle (12 + 3 × (SIREN mod 97)) mod 97 pour confirmer la validité mathématique de la clé.',
        },
        {
          question: 'Puis-je aussi vérifier un numéro SIRET à 14 chiffres ?',
          answer: 'Oui. Sélectionnez France SIRET (14 chiffres) pour contrôler la structure et la clé de contrôle Luhn.',
        },
        {
          question: 'L’outil vérifie-t-il les numéros TVA allemands, britanniques et américains ?',
          answer: 'Oui. Les préréglages couvrent FR TVA/SIRET, DE USt-IdNr., UK VAT (Mod-97), US EIN et le numéro T japonais.',
        },
        {
          question: 'Les numéros vérifiés sont-ils conservés ?',
          answer: 'Jamais. Tout s’exécute à 100 % dans votre navigateur.',
        },
      ],
    },

    'sip-calculator': {
      title: 'Calculateur d’Intérêts Composés & Épargne Mensuelle PEA Gratuit (€ EUR)',
      h1: 'Calculateur d’Intérêts Composés & Investissement Mensuel (€ EUR)',
      description:
        'Simulez la croissance de votre épargne mensuelle (PEA, Assurance-Vie, ETF) grâce aux intérêts composés et au pouvoir d’achat ajusté de l’inflation — gratuit, sans inscription.',
      editorialIntro:
        'Calculez l’évolution de votre capital placé chaque mois en € EUR avec capital initial, intérêts composés et valeur réelle ajustée de l’inflation directement dans votre navigateur.',
      guideTitle: 'Intérêts Composés, PEA & Assurance-Vie : Préparer son Patrimoine',
      guideSections: [
        {
          heading: 'La puissance des intérêts composés sur les versements mensuels',
          body: 'Investir une somme fixe chaque mois (DCA) lisse les fluctuations boursières et capitalise les gains mois après mois. Sur 15 à 25 ans, les intérêts générés dépassent souvent le total des versements effectués.',
        },
        {
          heading: 'Enveloppes fiscales françaises : PEA et Assurance-Vie',
          body: 'En France, le Plan d’Épargne en Actions (PEA) exonère d’impôt sur le revenu les plus-values après 5 ans de détention (hors prélèvements sociaux), tandis que l’Assurance-Vie offre un abattement annuel après 8 ans.',
        },
        {
          heading: 'Mesurer la valeur réelle après inflation',
          body: 'L’estimation ajustée de l’inflation vous indique le pouvoir d’achat réel de votre futur capital en euros d’aujourd’hui.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur',
          body: '100% browser-side calculation — zero financial data uploaded. Vos simulations financières restent strictement privées sur votre appareil.',
        },
      ],
      faqs: [
        {
          question: 'Puis-je combiner un apport initial et des versements mensuels ?',
          answer: 'Oui. Saisissez votre capital de départ ainsi que votre épargne mensuelle pour obtenir une projection complète.',
        },
        {
          question: 'Le calculateur indique-t-il le capital ajusté de l’inflation ?',
          answer: 'Oui. La valeur nominale et la valeur réelle après inflation sont affichées côte à côte.',
        },
        {
          question: 'Puis-je passer en $ USD, £ GBP ou ¥ JPY ?',
          answer: 'Oui, via la barre de préréglages Pays / Devise en haut de l’outil.',
        },
        {
          question: 'Faut-il créer un compte pour utiliser ce simulateur ?',
          answer: 'Non, il est 100 % gratuit et fonctionne sans inscription dans le navigateur.',
        },
      ],
    },

    'gst-tax-calculator': {
      title: 'Calculateur de TVA 20% Gratuit (HT en TTC & TTC en HT — Sans Inscription)',
      h1: 'Calculateur de TVA 20%, 10% & 5,5% Gratuit — Conversion HT / TTC',
      description:
        'Calculez instantanément la TVA française (20 %, 10 %, 5,5 %) pour convertir un montant HT en TTC ou extraire la TVA d’un prix TTC en € EUR, gratuitement et sans inscription.',
      editorialIntro:
        'Convertissez vos tarifs Hors Taxes (HT) en Toutes Taxes Comprises (TTC) ou extrayez la TVA 20 %, 10 % ou 5,5 % de vos factures et tickets en € EUR directement dans le navigateur.',
      guideTitle: 'Guide Pratique du Calcul de TVA en France : HT vers TTC et TVA Inversée',
      guideSections: [
        {
          heading: 'Formules officielles HT → TTC et TTC → HT',
          body: 'Pour ajouter la TVA au taux normal de 20 % sur un prix Hors Taxes (HT), multipliez le montant HT par 1,20 afin d’obtenir le TTC (montant de TVA = HT × 0,20). Pour retrouver le prix HT à partir d’un montant TTC, divisez le montant TTC par 1,20 (soit 1 + taux / 100) — ne retirez jamais directement 20 % du TTC, ce qui fausserait votre déclaration de TVA.',
        },
        {
          heading: 'Les taux de TVA applicables en France (20 %, 10 %, 5,5 %, 2,1 %)',
          body: 'Le taux normal de 20 % couvre la majorité des prestations de services, conseils, logiciels et ventes de biens. Le taux intermédiaire de 10 % s’applique notamment à la restauration, aux transports et aux travaux de rénovation. Le taux réduit de 5,5 % concerne les produits alimentaires de base, les livres et certains travaux de rénovation énergétique. Les micro-entrepreneurs en franchise en base de TVA (art. 293 B du CGI) peuvent régler le taux sur 0 %.',
        },
        {
          heading: 'Utilité pour devis, facturation et déclarations CA3',
          body: 'Indépendants, dirigeants de SASU/EURL et e-commerçants vérifient en quelques secondes la ventilation HT, TVA collectée et TTC avant d’émettre une facture PDF ou de contrôler leurs encaissements Stripe et PayPal.',
        },
        {
          heading: 'Confidentialité 100 % Navigateur',
          body: '100% browser-side calculation — zero financial data uploaded. Vos montants HT/TTC et calculs fiscaux restent strictement privés dans votre navigateur sans création de compte.',
        },
      ],
      faqs: [
        {
          question: 'Comment calculer le montant HT à partir d’un prix TTC avec TVA à 20 % ?',
          answer: 'Sélectionnez Extraire la taxe (TTC → HT) et saisissez le prix TTC. L’outil divise automatiquement par 1,20 pour afficher le HT exact et le montant de TVA.',
        },
        {
          question: 'Puis-je calculer les taux réduits de 10 % ou 5,5 % ?',
          answer: 'Oui. Il suffit de remplacer 20 par 10 ou 5.5 dans le champ Taux de TVA (%).',
        },
        {
          question: 'Puis-je aussi calculer la MwSt allemande (19 %) ou la VAT britannique (20 %) ?',
          answer: 'Oui. La barre de préréglages Pays / Devise en haut permet de basculer en un clic entre France, Allemagne, Royaume-Uni, États-Unis et Japon.',
        },
        {
          question: 'Mes chiffres commerciaux sont-ils enregistrés sur vos serveurs ?',
          answer: 'Jamais. Tous les calculs s’exécutent à 100 % localement dans votre navigateur.',
        },
      ],
    },
  },

  ja: {
    'invoice-generator-global': {
      title: '請求書 作成 無料 PDF（登録不要）— インボイス制度・消費税10%対応',
      h1: '請求書 作成 無料 PDF（登録不要・インボイス制度 T番号対応）',
      description:
        '登録不要・無料でインボイス制度（適格請求書）対応の請求書PDFを作成。¥ JPY、消費税10%/8%、T番号（登録番号）、品目自動計算、透かしなし即時PDFダウンロード。',
      editorialIntro:
        'フリーランス・個人事業主・中小企業向けに、適格請求書発行事業者登録番号（T番号）と消費税10%/8%に対応した請求書PDFをブラウザ上で無料作成できます。',
      guideTitle: 'インボイス制度（適格請求書）の記載要件と消費税計算ガイド',
      guideSections: [
        {
          heading: '適格請求書（インボイス）の必須記載6項目',
          body: '日本のインボイス制度（適格請求書等保存方式）に準拠した請求書では、①適格請求書発行事業者の氏名・名称および登録番号（T＋13桁の数字）、②取引年月日、③取引内容（軽減税率対象品目である旨）、④税率ごとに区分して合計した対価の額および適用税率（10%・8%）、⑤税率ごとに区分した消費税額等、⑥書類の交付を受ける事業者の氏名・名称の6項目を明記する必要があります。',
        },
        {
          heading: '標準税率10%・軽減税率8%・免税事業者（0%）の使い分け',
          body: '通常の業務委託・デザイン制作・システム開発・コンサルティングなどは標準税率10%を適用します。飲食料品などの軽減税率対象取引は8%を入力してください。海外クライアント向けの輸出免税取引や免税事業者として税抜請求を行う場合は、税率0%に設定して備考欄に条件を明記できます。',
        },
        {
          heading: '電子帳簿保存法を見据えたPDF保存のポイント',
          body: '作成した請求書PDFは「取引年月日_取引先名_金額.pdf」のように規則的なファイル名で保存すると、電子帳簿保存法の検索要件を満たしやすくなり、確定申告や月次経理の効率が大きく向上します。',
        },
        {
          heading: '100%ブラウザ内処理・プライバシー保護保証',
          body: '100% browser-side calculation — zero financial data uploaded. 取引先名・金額・インボイス登録番号・出力されるPDFデータはすべてお使いのブラウザ内だけで生成され、外部サーバーへの送信や保存は一切行いません。',
        },
      ],
      faqs: [
        {
          question: '登録不要で本当に透かしなしの請求書PDFを無料ダウンロードできますか？',
          answer: 'はい。会員登録やログインは不要で、透かし（ウォーターマーク）の入らないA4請求書PDFをブラウザ上で即座に作成・保存できます。',
        },
        {
          question: 'インボイス制度の登録番号（T番号）を請求書に記載できますか？',
          answer: 'はい。「インボイス登録番号 (T番号)」欄に入力すると、発行元情報としてPDF請求書へ明瞭に記載されます。',
        },
        {
          question: '消費税10%だけでなく軽減税率8%や非課税0%にも対応していますか？',
          answer: 'はい。日本プリセットは標準10%に設定されますが、8%や0%へ自由に変更して小計・消費税・税込合計を自動計算できます。',
        },
        {
          question: '入力した取引先情報や請求金額はサーバーに保存されますか？',
          answer: 'いいえ。計算とPDF生成はすべてブラウザ内で完結するため、機密情報が外部へ送信されることはありません。',
        },
      ],
    },

    'salary-slip-generator': {
      title: '給与明細書 作成 無料 テンプレート — PDFダウンロード（登録不要）',
      h1: '給与明細書 作成 無料 テンプレート・PDFジェネレーター（登録不要）',
      description:
        '基本給・手当・源泉所得税・住民税・社会保険料・差引支給額（手取り）を自動計算してA4 PDF出力できる無料給与明細書作成ツール。登録不要・100%ブラウザ処理。',
      editorialIntro:
        '支給の部（基本給・諸手当）と控除の部（源泉所得税・住民税・社会保険料）を分かりやすく整理した日本語給与明細書を無料で作成し、そのままPDF保存できます。',
      guideTitle: '日本の給与明細書の基本構成と法定控除項目の解説',
      guideSections: [
        {
          heading: '給与明細書の3つのブロック（勤怠・支給・控除）',
          body: '日本の給与明細書は、労働基準法および所得税法に基づき従業員へ支給内訳を明示する重要書類です。「支給の部」には基本給・残業代・通勤手当・住宅手当などの総支給額を記載し、「控除の部」には健康保険料・厚生年金保険料・雇用保険料（社会保険料）と源泉所得税・住民税（税金）を明記します。総支給額から控除合計を差し引いた金額が「差引支給額（手取り）」となります。',
        },
        {
          heading: '社会保険料と源泉所得税・住民税の目安',
          body: '会社員の社会保険料は労使折半で計算され、従業員負担は総支給額のおよそ14.5%〜15.5%程度が目安です。源泉所得税は社会保険料控除後の課税対象額と扶養人数（甲欄）に応じて国税庁の源泉徴収税額表から算出され、住民税は前年の所得に基づき原則翌年6月から特別徴収されます。',
        },
        {
          heading: '小規模法人・個人事業主の給与明細管理',
          body: '少人数の法人や個人事業主が毎月の給与明細テンプレートを素早く作成・PDF保存する際に便利です。実際の法定控除額は最新の協会けんぽ保険料額表および国税庁税額表と照合して確定してください。',
        },
        {
          heading: '100%ブラウザ内処理・個人情報保護保証',
          body: '100% browser-side calculation — zero financial data uploaded. 社員名・給与額・税金控除データおよびPDFファイルはすべてお使いの端末内でローカル生成され、外部サーバーへ送信されません。',
        },
      ],
      faqs: [
        {
          question: '作成した給与明細書は無料でPDFダウンロードできますか？',
          answer: 'はい。日本プリセットを選択して金額を入力するだけで、きれいなA4形式の日本語給与明細書PDFを無料で即時保存できます。',
        },
        {
          question: '総支給額・控除合計・差引支給額（手取り）は自動計算されますか？',
          answer: 'はい。基本給・手当・税金・社会保険料を変更するたびに手取り額と控除率がリアルタイムで再計算されます。',
        },
        {
          question: '海外拠点向けに米ドル・ポンド・ユーロの給与明細も作れますか？',
          answer: 'はい。上部の国・通貨プリセットを切り替えるだけで、US Paystub、UK Payslip、ドイツ、フランス形式にも対応します。',
        },
        {
          question: '従業員の給与情報がサーバーに送信される心配はありませんか？',
          answer: 'ありません。100%ブラウザ側だけで処理されるため、機密給与データは一切外部へ送信されません。',
        },
      ],
    },

    'salary-calculator': {
      title: '手取り計算ツール 無料（年収から月収・手取り）— 所得税・住民税・社会保険',
      h1: 'ローン返済・手取り計算ツール 無料（日本の所得税・住民税・社会保険料）',
      description:
        '年収（¥ JPY）から毎月の手取り額、所得税、住民税、社会保険料、iDeCo控除を無料で自動試算。登録不要・100%ブラウザ内計算。',
      editorialIntro:
        '日本の給与所得控除・社会保険料（約15%）・累進所得税・住民税（10%）を反映し、年収から毎月のリアルな手取り額をブラウザ上で無料シミュレーションします。',
      guideTitle: '日本の年収から手取りを計算する仕組み（所得税・住民税・社会保険）',
      guideSections: [
        {
          heading: '額面年収と手取り額の差を生む3つの控除',
          body: '額面年収の約75%〜82%が手取りの目安となります。差額の主な内訳は①社会保険料（健康保険・厚生年金・雇用保険、合計約15%）、②国税である所得税（累進課税5%〜45%）、③地方税である住民税（原則所得割10%＋均等割）です。給与所得控除と基礎控除を差し引いた課税所得に税率が適用されます。',
        },
        {
          heading: 'iDeCo・企業型DCなど所得控除による節税効果',
          body: 'iDeCo（個人型確定拠出年金）の掛金は全額が小規模企業共済等掛金控除の対象となり、所得税・住民税の負担を軽減しながら老後資金を非課税運用できます。本ツールでは拠出割合を変えながら手取りへの影響を即座に確認できます。',
        },
        {
          heading: '海外年収（USD・GBP・EUR）との手取り比較',
          body: '上部のプリセットバーでアメリカ・イギリス・ドイツ・フランスへ切り替えれば、海外転職や駐在時の手取り水準も同じ画面で比較できます。',
        },
        {
          heading: '100%ブラウザ内処理・プライバシー保護',
          body: '100% browser-side calculation — zero financial data uploaded. 年収や控除の試算データは外部へ一切送信されません。',
        },
      ],
      faqs: [
        {
          question: '日本の手取り計算には社会保険料と住民税も含まれますか？',
          answer: 'はい。社会保険料（約15%）、累進所得税、標準住民税（10%）、iDeCo拠出額を反映した月間・年間手取りを試算します。',
        },
        {
          question: '年収600万円や800万円の手取りをすぐ計算できますか？',
          answer: 'はい。年収欄に6000000などを入力するだけで、月額額面・控除合計・月額手取りが瞬時に表示されます。',
        },
        {
          question: '登録やメールアドレスの入力は必要ですか？',
          answer: '不要です。完全無料・ログインなしで何度でも試算できます。',
        },
        {
          question: '入力した年収情報は保存されますか？',
          answer: 'いいえ。すべてブラウザ内だけで計算され、サーバーへは送信されません。',
        },
      ],
    },

    'emi-loan-calculator': {
      title: 'ローン返済シミュレーション 無料（住宅ローン・35年計算 ¥ JPY 登録不要）',
      h1: 'ローン返済シミュレーション・月々返済額計算ツール（無料・登録不要）',
      description:
        '住宅ローン・マイカーローンの毎月返済額、総支払利息、年別残高推移を¥ JPYで無料シミュレーション。フラット35や変動金利の比較に最適、登録不要。',
      editorialIntro:
        '借入金額・年利・返済期間（例：35年＝420ヶ月）を入力するだけで、元利均等返済の毎月返済額・総利息・年次残高推移を瞬時にシミュレーションできます。',
      guideTitle: '住宅ローン返済シミュレーション（元利均等返済）の計算式と金利比較',
      guideSections: [
        {
          heading: '元利均等返済の計算式と特徴',
          body: '日本の住宅ローン（フラット35や民間銀行ローン）で最も一般的な元利均等返済では、毎月の返済額が一定になるよう M = P × r × (1 + r)^n / ((1 + r)^n − 1) で算出されます。返済初期は利息の割合が高く、後半になるにつれて元金返済の割合が増えます。',
        },
        {
          heading: '変動金利と全期間固定金利の比較ポイント',
          body: '日本の住宅ローンは世界的に見ても低金利水準ですが、35年（420回）返済では金利が0.5%違うだけで総返済額が数百万円変わります。変動金利を検討する場合も、将来の金利上昇（+0.5%〜+1.5%）を想定して毎月返済額をストレステストしておくことが重要です。',
        },
        {
          heading: '多通貨プリセットで海外ローンも比較可能',
          body: '日本円（¥ JPY）だけでなく、米ドル・英ポンド・ユーロのローン計算にもワンクリックで切り替えられます。',
        },
        {
          heading: '100%ブラウザ内計算・営業電話なし',
          body: '100% browser-side calculation — zero financial data uploaded. 試算データはすべてブラウザ内だけで処理され、金融機関や不動産会社へ共有されることは一切ありません。',
        },
      ],
      faqs: [
        {
          question: '住宅ローン35年（420ヶ月）のシミュレーションに対応していますか？',
          answer: 'はい。日本プリセットは¥45,000,000・年利1.35%・420ヶ月を初期設定しており、借入額や金利を自由に調整できます。',
        },
        {
          question: '総支払利息と返済総額も表示されますか？',
          answer: 'はい。毎月返済額、借入元本、総支払利息、総返済額、利息割合、年別の元金・残高推移を一覧で確認できます。',
        },
        {
          question: '会員登録や個人情報の入力は必要ですか？',
          answer: 'いいえ。登録不要で何度でも無料で試算できます。',
        },
        {
          question: '入力した借入金額は外部サーバーへ送信されますか？',
          answer: '一切送信されません。100%ブラウザ上で完結します。',
        },
      ],
    },

    'global-tax-id-checker': {
      title: 'インボイス制度 登録番号 フォーマット確認 無料（T番号・13桁チェック）',
      h1: 'インボイス制度 登録番号（T番号）フォーマット確認ツール',
      description:
        '適格請求書発行事業者登録番号（T＋13桁法人番号）の構文および国税庁チェックデジット（Mod-9）をブラウザ上で無料検証。EU VAT・UK VAT・US EINにも対応。',
      editorialIntro:
        '請求書処理や取引先登録の前に、日本のインボイス制度登録番号（T＋13桁）の書式と国税庁の法人番号検査用数字（チェックデジット）を即座にローカル検証できます。',
      guideTitle: 'インボイス登録番号（T番号）の書式ルールとチェックデジット検証',
      guideSections: [
        {
          heading: 'T＋13桁の構造と法人番号チェックデジット（Mod-9）',
          body: '法人の適格請求書発行事業者登録番号は、大文字の「T」に続いて13桁の法人番号で構成されます（個人事業主はT＋13桁の専用番号）。法人番号の先頭1桁は残り12桁から国税庁の加重Mod-9計算式「9 − (加重和 mod 9)」で導出される検査用数字となっており、数字の打ち間違いや桁抜けを即座に検出できます。',
        },
        {
          heading: '経理・請求書受領時の事前フォーマットチェックの重要性',
          body: '仕入税額控除を適正に受けるためには、受領した請求書に記載されたT番号の正確性確認が欠かせません。会計ソフトへ取り込む前に構文・桁数・検査用数字を確認することで入力ミスを防げます。',
        },
        {
          heading: '国税庁インボイス公表サイトとの併用について',
          body: '本ツールはブラウザ内で書式およびチェックデジットを高速検証します。実際の登録有効性・失効日の最終確認は、国税庁の「適格請求書発行事業者公表サイト」と併せてご確認ください。',
        },
        {
          heading: '100%ブラウザ内検証・情報漏えいゼロ',
          body: '100% browser-side calculation — zero financial data uploaded. 検証したT番号や海外取引先のVAT/EIN番号は外部へ一切送信されません。',
        },
      ],
      faqs: [
        {
          question: 'インボイス登録番号（T番号）のどの項目をチェックしますか？',
          answer: '先頭の「T」、13桁の数字長、および法人番号の検査用数字（Mod-9チェックデジット）を自動検証します。',
        },
        {
          question: '個人事業主のT番号もフォーマット確認できますか？',
          answer: 'はい。T＋13桁の書式適合を確認でき、法人番号ルールに基づくチェックデジット判定結果も併せて表示します。',
        },
        {
          question: '海外取引先のUS EINやEU VAT・UK VAT番号も確認できますか？',
          answer: 'はい。上部のプリセットから米国EIN、英国VAT（Mod-97）、ドイツUSt-IdNr.、フランスTVA/SIRETも検証できます。',
        },
        {
          question: '入力した取引先の登録番号は保存されますか？',
          answer: 'いいえ。すべてお使いのブラウザ内だけで検証されるため完全に安全です。',
        },
      ],
    },

    'sip-calculator': {
      title: '新NISA つみたて投資・複利計算シミュレーション 無料（¥ JPY 登録不要）',
      h1: '新NISA つみたて投資・複利運用シミュレーション（無料・登録不要）',
      description:
        '毎月の積立額・想定利回り・運用年数から新NISAやiDeCoの将来資産額、運用益、インフレ調整後価値を¥ JPYで無料計算。登録不要。',
      editorialIntro:
        '新NISAのつみたて投資枠やiDeCoでの毎月積立・初期投資を複利計算し、将来の資産総額とインフレ考慮後の実質価値をブラウザで無料試算できます。',
      guideTitle: '新NISA・長期積立投資における複利計算と資産形成の基本',
      guideSections: [
        {
          heading: '毎月積立の複利計算式（ドルコスト平均法）',
          body: '毎月一定額を積み立てるドルコスト平均法では、投資元本だけでなく毎月の運用益にもさらに利益が生まれる複利効果が働きます。20年〜30年と運用期間が長いほど、元本に対して運用益の占める割合が大きくなります。',
        },
        {
          heading: '新NISA（つみたて投資枠・成長投資枠）の非課税メリット',
          body: '日本の新NISAでは運用益に対する約20.315%の課税が恒久的に非課税となり、複利の再投資効率を最大化できます。毎月5万円を年利5%で20年積み立てるなど、家計に合った金額で試算してみてください。',
        },
        {
          heading: 'インフレを考慮した実質購買力の確認',
          body: '名目上の将来資産だけでなく、年率2%程度の物価上昇を織り込んだ実質価値を確認することで、老後資金や教育資金の目標額をより現実的に設計できます。',
        },
        {
          heading: '100%ブラウザ内計算・プライバシー保護',
          body: '100% browser-side calculation — zero financial data uploaded. 資産形成の試算内容はすべて端末内で完結し、外部へ送信されません。',
        },
      ],
      faqs: [
        {
          question: '新NISAの毎月積立と初期一括投資を合わせて計算できますか？',
          answer: 'はい。毎月積立額と初期投資額の両方を入力すると、合算した複利推移を計算します。',
        },
        {
          question: '利回りは何%でシミュレーションするのが一般的ですか？',
          answer: '全世界株式などのインデックス投資では年率4%〜6%程度で保守的に試算するケースが多く見られます。',
        },
        {
          question: 'インフレ調整後の実質価値も見られますか？',
          answer: 'はい。名目の将来総額とインフレ調整後の実質価値を並べて表示します。',
        },
        {
          question: '登録不要・無料で使えますか？',
          answer: 'はい、完全無料・ログイン不要でブラウザ上ですぐに試算できます。',
        },
      ],
    },

    'gst-tax-calculator': {
      title: '消費税 計算ツール 無料（10%・8% 税込/税抜 変換 — 登録不要）',
      h1: '消費税10%・8% 計算ツール 無料（税込・税抜・本体価格を瞬時に算出）',
      description:
        '消費税10%（標準税率）および8%（軽減税率）の税込金額計算と、税込総額からの税抜本体価格・消費税額の逆算をブラウザ内で無料実行できます。登録不要。',
      editorialIntro:
        '日本の標準税率10%・軽減税率8%（食料品等）に対応し、税抜価格からの税込計算と税込レシートからの内税逆算を¥ JPYで瞬時に算出します。',
      guideTitle: '消費税10%・8%（外税・内税）の正確な計算式とインボイス実務',
      guideSections: [
        {
          heading: '外税（税抜→税込）と内税（税込→税抜）の計算式',
          body: '税抜価格に消費税10%を加算する場合は「税抜価格 × 1.10」（軽減税率8%は × 1.08）で税込総額を求めます。逆に、税込総額から本体価格と内税額を逆算する場合は「税込価格 ÷ 1.10」（8%は ÷ 1.08）で税抜本体価格を算出し、税込額との差額が消費税額となります。税込価格から単純に10%を差し引くと過大控除になるため注意が必要です。',
        },
        {
          heading: 'インボイス制度における10%・8%区分記載と端数処理',
          body: '適格請求書等保存方式（インボイス制度）では、標準税率10%と軽減税率8%それぞれの対価の合計額に対して1回ずつ端数処理（切り捨て・切り上げ・四捨五入は事業者の任意）を行い、税率ごとの消費税額を明記することが求められます。',
        },
        {
          heading: '海外取引（米国売上税・英国VAT・独MwSt・仏TVA）との比較にも活用',
          body: '越境ECや海外クライアント向け見積作成時にも、上部の国・通貨プリセットから米国・英国（20%）・ドイツ（19%）・フランス（20%）の間接税率へワンクリックで切り替えられます。',
        },
        {
          heading: '100%ブラウザ内計算・プライバシー保護',
          body: '100% browser-side calculation — zero financial data uploaded. 入力した単価・売上額・税額計算はすべて端末内で完結し、外部サーバーには一切送信されません。',
        },
      ],
      faqs: [
        {
          question: '税込価格から消費税10%の本体価格を逆算できますか？',
          answer: 'はい。「税抜き逆算（内税）」モードを選んで税込金額を入力すると、÷1.10で正確な税抜価格と消費税額を表示します。',
        },
        {
          question: '食料品などの軽減税率8%にも対応していますか？',
          answer: 'はい。税率欄を10から8に変更するだけで8%の税込・税抜計算ができます。',
        },
        {
          question: '欧米のVAT（20%）やMwSt（19%）も計算できますか？',
          answer: 'はい。上部の国・通貨プリセットからUS・UK・ドイツ・フランス・日本をワンクリックで切り替えられます。',
        },
        {
          question: '登録不要で商用・経理業務にも無料で使えますか？',
          answer: 'はい。完全無料・登録不要で何度でもご利用いただけます。',
        },
      ],
    },
  },
};

const TIER1_SUPPLEMENTAL_GUIDE: Record<Tier1SeoLocale, Record<'calculator' | 'business', EditorialGuideSection>> = {
  en: {
    calculator: {
      heading: 'Multi-Currency Benchmarking & Practical Financial Planning Checklist',
      body: 'Comparing scenarios side by side across United States ($ USD), United Kingdom (£ GBP), Germany (€ EUR), France (€ EUR), and Japan (¥ JPY) makes it straightforward for expatriates, remote contractors, and globally mobile households to evaluate real purchasing power, borrowing affordability, and after-tax cash flow. Before committing to a mortgage, retirement contribution target, or job offer, stress-test your numbers with a conservative interest rate or return buffer (+1% on loan APR or −1% on investment return), verify local statutory caps and allowances for the current tax year, and save a summary of your assumptions for annual review.',
    },
    business: {
      heading: 'International Billing, Audit Readiness & Client Documentation Checklist',
      body: 'Whether you operate as a US LLC, UK Limited Company, German Freiberufler or GmbH, French SASU/Auto-Entrepreneur, or Japanese Kabushiki Kaisha / Sole Proprietor, maintaining consistent sequential document numbering, validated customer Tax IDs, and cleanly itemized tax breakdowns prevents costly bookkeeping rework at quarter-end. Always archive exported PDF invoices and payroll statements in dedicated tax-year folders, verify whether cross-border B2B services qualify for reverse-charge or zero-rated export treatment under local VAT rules, and confirm statutory rates with a licensed accountant whenever regulatory thresholds change.',
    },
  },
  uk: {
    calculator: {
      heading: 'UK Household Budgeting, Stress-Testing & Multi-Currency Comparison Guide',
      body: 'Sound UK financial planning goes beyond headline monthly figures. When evaluating a UK repayment mortgage, ISA investment trajectory, or HMRC PAYE salary offer, always stress-test your budget against a 1% to 2% interest rate rise at remortgage time, check whether higher earnings cross the £50,270 Higher-rate band or £100,000 Personal Allowance taper threshold, and verify student loan or salary-sacrifice workplace pension impacts. Switching the preset bar lets internationally mobile UK professionals compare £ GBP net income and housing costs directly against US ($ USD), German (€ EUR), French (€ EUR), and Japanese (¥ JPY) equivalents.',
    },
    business: {
      heading: 'UK HMRC Record-Keeping, MTD Compliance & Cross-Border Invoicing Checklist',
      body: 'Under HMRC Making Tax Digital (MTD) and Companies Act record-keeping standards, UK limited companies and VAT-registered sole traders must retain legible digital copies of every sales invoice, credit note, and payroll statement for at least six years. Before issuing a B2B invoice or running monthly payroll, confirm the customer’s 9-digit GB VAT number format, verify whether the supply is standard-rated (20%), reduced-rated (5%), or zero-rated (0%), and keep exported PDF documents organised sequentially by VAT quarter so quarterly returns and annual Self Assessment filings stay completely stress-free.',
    },
  },
  de: {
    calculator: {
      heading: 'Praxis-Checkliste für Finanzplanung, Zinsbindung & Internationalen Vergleich',
      body: 'Eine belastbare Finanz- und Haushaltsplanung in Deutschland berücksichtigt neben der monatlichen Rate oder dem geschätzten Nettogehalt auch langfristige Puffer. Prüfen Sie bei Baufinanzierungen verschiedene Tilgungssätze (2 % bis 4 %) sowie das Anschlusszinsrisiko nach Ablauf der Zinsbindung, kalkulieren Sie beim ETF-Sparplan mit einem konservativen Realzins nach Inflation und Teilfreistellung, und testen Sie beim Gehaltsvergleich die passenden Steuerklassen (I bis VI) inklusive Kirchensteuer- und Zusatzbeitrags-Puffer. Über die Länder- und Währungsleiste vergleichen Grenzgänger und Expats ihre Zahlen zudem direkt mit den USA, Großbritannien, Frankreich und Japan.',
    },
    business: {
      heading: 'GoBD-Ablage, Pflichtangaben & Rechnungsprüfung für deutsche Unternehmen',
      body: 'Freiberufler, Einzelunternehmer und GmbHs in Deutschland unterliegen strengen Aufbewahrungsfristen (in der Regel 8 bis 10 Jahre gemäß AO und HGB) sowie den Vorgaben nach § 14 UStG und § 108 GewO. Kontrollieren Sie vor dem Versand jeder PDF-Rechnung oder Gehaltsabrechnung die fortlaufende Rechnungsnummer, das Leistungsdatum, die korrekte USt-IdNr. des Geschäftspartners (bei innergemeinschaftlichen Leistungen für das Reverse-Charge-Verfahren) und die saubere Trennung von Nettobetrag, 19 % bzw. 7 % Umsatzsteuer und Bruttobetrag. Durch die lokale PDF-Erzeugung ohne Cloud-Upload bleibt Ihre Buchhaltung jederzeit DSGVO-konform.',
    },
  },
  fr: {
    calculator: {
      heading: 'Liste de Contrôle : Capacité d’Emprunt, Épargne & Comparaison Internationale',
      body: 'Pour sécuriser vos décisions financières en France, combinez toujours plusieurs scénarios avant de vous engager. Pour un prêt immobilier, vérifiez que la mensualité (assurance emprunteur incluse) respecte le taux d’endettement recommandé de 35 % sur 20 ou 25 ans et comparez le coût total des intérêts selon la durée. Pour l’épargne programmée (PEA, Assurance-Vie ou PER), testez des hypothèses prudentes de rendement net d’inflation et de prélèvements sociaux (17,2 %). Pour une négociation salariale, comparez votre net après prélèvement à la source (statut Cadre ou Non-Cadre) avec les équivalents aux États-Unis, au Royaume-Uni, en Allemagne et au Japon.',
    },
    business: {
      heading: 'Bonnes Pratiques de Facturation, Archivage & Conformité Fiscale en France',
      body: 'Que vous exerciez en micro-entreprise, EURL, SASU ou PME, la rigueur administrative sécurise votre trésorerie et vos contrôles URSSAF ou fiscaux. Avant d’envoyer une facture PDF ou un bulletin de paie, vérifiez la numérotation chronologique sans rupture, l’exactitude du numéro SIRET (14 chiffres) et du numéro de TVA intracommunautaire, la distinction claire entre montant HT, TVA (20 %, 10 %, 5,5 % ou mention d’exonération art. 293 B du CGI) et TTC, ainsi que les délais de règlement. Conservez chaque document PDF généré localement dans vos archives comptables pendant au moins dix ans.',
    },
  },
  ja: {
    calculator: {
      heading: '日本の家計・資産形成シミュレーション実務チェックリストと海外比較',
      body: '住宅ローンや年収手取り、新NISAの積立投資を計画する際は、単一の前提だけでなく保守的なシナリオも併せて確認することが重要です。住宅ローンでは金利が0.5%〜1.0%上昇した場合の返済負担率や繰上返済の効果を比較し、手取り試算では賞与比率・扶養控除・ふるさと納税・iDeCoによる課税所得の変動を意識しましょう。新NISAの長期積立では名目利回りに加えてインフレ率2%前後の実質購買力も確認しておくと、老後資金や教育資金の目標設計がぶれにくくなります。上部の国・通貨プリセットにより、欧米主要国との比較試算もワンクリックで行えます。',
    },
    business: {
      heading: '電子帳簿保存法・インボイス制度対応の請求・給与実務チェックポイント',
      body: '個人事業主・フリーランス・法人が請求書や給与明細書を作成する際は、適格請求書等保存方式（インボイス制度）および電子帳簿保存法に沿った記載と保管が不可欠です。発行前には、T＋13桁の登録番号のチェックデジット、取引年月日、品目ごとの標準税率10%・軽減税率8%の区分合計、振込先口座と支払期日に誤りがないか必ず確認してください。本ツールは透かしなしのA4 PDFをブラウザ内でローカル生成するため、顧客名や従業員の給与明細データを外部クラウドに預けることなく安全に保存・管理できます。',
    },
  },
};

const BUSINESS_TOOL_SLUGS = new Set([
  'invoice-generator-global',
  'salary-slip-generator',
  'global-tax-id-checker',
  'freelance-rate-calculator',
]);

export function getTier1ToolSeoOverride(slug: string, lang: LangCode): Tier1ToolSeoEntry | null {
  const locale = lang as Tier1SeoLocale;
  const baseEntry: Tier1ToolSeoEntry | undefined =
    slug === 'freelance-rate-calculator'
      ? FREELANCE_RATE_TIER1_SEO[locale]
      : TIER1_TOOL_SEO[locale]?.[slug];
  if (!baseEntry) return null;

  const bucket = BUSINESS_TOOL_SLUGS.has(slug) ? 'business' : 'calculator';
  const supplemental = TIER1_SUPPLEMENTAL_GUIDE[locale]?.[bucket];
  const sections = [...baseEntry.guideSections];
  if (supplemental) {
    // Insert supplemental checklist right before the final Privacy Guarantee section
    const insertAt = Math.max(0, sections.length - 1);
    sections.splice(insertAt, 0, supplemental);
  }

  const deep = getTier1DeepContent(slug, lang);
  const faqs =
    baseEntry.faqs.length >= 5
      ? baseEntry.faqs.slice(0, 5)
      : deep
      ? [...baseEntry.faqs, deep.fifthFaq]
      : baseEntry.faqs;

  return {
    ...baseEntry,
    guideSections: sections,
    faqs,
    examplesHeading: deep?.examplesHeading,
    workedExamples: deep?.workedExamples,
    comparisonTable: deep?.comparisonTable,
  };
}

export interface Tier1StudioHubCopy {
  seoTitle: string;
  metaDescription: string;
  heroBadge: string;
  h1: string;
  subtitle: string;
  featuredHeading: string;
  featuredSubheading: string;
  featuredSlugs: string[];
  regionalSwitchHeading: string;
  privacyNote: string;
  faqs: [ToolFaqItem, ToolFaqItem, ToolFaqItem, ToolFaqItem];
}

const STUDIO_HUB_COPY: Record<'calculator' | 'business', Record<Tier1SeoLocale, Tier1StudioHubCopy>> = {
  calculator: {
    en: {
      seoTitle: 'Free Online Finance, Loan EMI, Investment SIP & Income Tax Calculators (US, UK, EU, JP)',
      metaDescription:
        'Use free multi-currency Loan/Mortgage EMI, Compound Interest SIP, Take-Home Pay Income Tax, and VAT/Sales Tax calculators for US ($), UK (£), Germany (€), France (€), and Japan (¥). No signup.',
      heroBadge: 'Multi-Currency Tier-1 Finance Suite · USD, GBP, EUR, JPY · No Signup',
      h1: 'Free Online Loan, Investment & Take-Home Tax Calculators',
      subtitle:
        'Instant browser-side financial calculators with one-click US, UK, Germany, France, and Japan presets — zero registration, zero financial data uploaded.',
      featuredHeading: 'Featured Tier-1 Finance & Tax Calculators',
      featuredSubheading: 'Switch between USD ($), GBP (£), EUR (€), and JPY (¥) presets inside every calculator.',
      featuredSlugs: [
        'emi-loan-calculator',
        'sip-calculator',
        'salary-calculator',
        'gst-tax-calculator',
        'home-loan-emi-calculator',
        'loan-comparison',
      ],
      regionalSwitchHeading: 'Regional Finance & Calculator Hubs',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Which countries and currencies are supported in Calculator Studio?',
          answer: 'Our flagship finance calculators include one-click presets for United States ($ USD), United Kingdom (£ GBP), Germany (€ EUR), France (€ EUR), and Japan (¥ JPY).',
        },
        {
          question: 'Can I calculate UK PAYE, German Brutto-Netto, and US Federal+State take-home pay?',
          answer: 'Yes. Open the Take-Home Pay & Income Tax Calculator and select US, UK, Germany, France, or Japan in the top preset bar.',
        },
        {
          question: 'Are these financial calculators free without email signup?',
          answer: 'Yes. Every calculator works 100% free with unlimited calculations and zero account creation.',
        },
        {
          question: 'Is my salary or mortgage data uploaded to a server?',
          answer: 'Never. All financial formulas execute locally inside your browser tab.',
        },
      ],
    },
    uk: {
      seoTitle: 'Free UK PAYE Take-Home Pay, Mortgage & ISA Calculators (£ GBP — No Signup)',
      metaDescription:
        'Free UK financial calculators in £ GBP: UK PAYE Take-Home Pay & National Insurance Calculator, UK Mortgage Repayment Calculator, Stocks & Shares ISA Compound Calculator, and 20% VAT Calculator.',
      heroBadge: 'United Kingdom Finance Hub · £ GBP · HMRC PAYE & VAT Presets',
      h1: 'Free UK Finance, PAYE Tax, Mortgage & ISA Calculators (£ GBP)',
      subtitle:
        'Built for UK households and contractors: calculate PAYE Income Tax & Class 1 NI, 25-year £ GBP mortgages, Stocks & Shares ISA growth, and 20% VAT locally in your browser.',
      featuredHeading: 'Top UK Finance & Tax Calculators (£ GBP)',
      featuredSubheading: 'Pre-configured for £ GBP, HMRC Tax Code 1257L, Class 1 NI, and 20% UK VAT.',
      featuredSlugs: [
        'salary-calculator',
        'emi-loan-calculator',
        'sip-calculator',
        'gst-tax-calculator',
        'home-loan-emi-calculator',
        'loan-comparison',
      ],
      regionalSwitchHeading: 'Explore International Calculator Hubs',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Does the UK Take-Home Pay Calculator include PAYE and National Insurance?',
          answer: 'Yes. It calculates HMRC PAYE Income Tax (1257L allowance + 20%/40%/45% bands), Class 1 NI, and workplace pension deductions.',
        },
        {
          question: 'Can I calculate 20% UK VAT additions and reverse VAT extraction?',
          answer: 'Yes. Use our VAT Calculator with the UK preset to add 20% VAT or extract VAT from gross £ GBP amounts.',
        },
        {
          question: 'Do I need to register to use the UK mortgage or ISA calculators?',
          answer: 'No. Every UK finance tool is completely free and runs in your browser without signup.',
        },
        {
          question: 'Are my £ GBP financial figures kept private?',
          answer: 'Yes. Zero personal or financial data ever leaves your device.',
        },
      ],
    },
    de: {
      seoTitle: 'Brutto-Netto-Rechner, Kreditrechner & ETF-Sparplan Kostenlos (€ EUR)',
      metaDescription:
        'Kostenlose Finanzrechner für Deutschland ohne Anmeldung: Brutto-Netto-Rechner (Steuerklasse I–VI), Kreditrechner für Baufinanzierung, ETF-Sparplan Zinseszins & 19% MwSt.-Rechner.',
      heroBadge: 'Deutschland Finanz-Hub · € EUR · Steuerklasse I–VI & 19% MwSt.',
      h1: 'Brutto-Netto-Rechner, Kreditrechner & ETF-Sparplan Kostenlos',
      subtitle:
        'Berechnen Sie Nettogehalt, Immobilienkredit, ETF-Sparplan und 19 % MwSt. direkt im Browser — kostenlos, DSGVO-freundlich und ohne Anmeldung.',
      featuredHeading: 'Top Finanz- & Steuerrechner für Deutschland (€ EUR)',
      featuredSubheading: 'Vorkonfiguriert für € EUR, deutsche Steuerklassen I–VI und 19 % / 7 % MwSt.',
      featuredSlugs: [
        'salary-calculator',
        'emi-loan-calculator',
        'sip-calculator',
        'gst-tax-calculator',
        'home-loan-emi-calculator',
        'loan-comparison',
      ],
      regionalSwitchHeading: 'Internationale Finanz-Hubs',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Unterstützt der Brutto-Netto-Rechner die Steuerklassen I bis VI?',
          answer: 'Ja. Im Deutschland-Preset wählen Sie direkt Ihre Steuerklasse I–VI inklusive Sozialversicherungsabgaben.',
        },
        {
          question: 'Kann ich Baufinanzierungen und Ratenkredite in € EUR berechnen?',
          answer: 'Ja. Unser Kreditrechner ermittelt Monatsrate, Gesamtzinsen und jährlichen Tilgungsverlauf.',
        },
        {
          question: 'Sind die Rechner kostenlos und ohne Schufa-Anfrage?',
          answer: 'Ja, zu 100 % kostenlos, ohne Anmeldung und ohne jegliche Datenweitergabe an Banken.',
        },
        {
          question: 'Werden meine Finanzdaten auf Servern gespeichert?',
          answer: 'Nein. Alle Berechnungen laufen ausschließlich lokal in Ihrem Browser.',
        },
      ],
    },
    fr: {
      seoTitle: 'Simulateur de Prêt, Calcul Salaire Brut Net & TVA 20% Gratuit (€ EUR)',
      metaDescription:
        'Calculateurs financiers gratuits sans inscription pour la France : Simulateur de Prêt Immobilier, Calcul Salaire Brut en Net (Cadre/Non-Cadre), Intérêts Composés PEA et Calcul TVA 20%.',
      heroBadge: 'Hub Finance France · € EUR · Brut-Net, Prêt Immobilier & TVA 20%',
      h1: 'Simulateur de Prêt, Calcul Salaire Brut Net & Épargne Gratuit',
      subtitle:
        'Simulez votre crédit immobilier, votre salaire net après impôt, votre épargne PEA et votre TVA 20 % directement dans le navigateur — gratuit et sans inscription.',
      featuredHeading: 'Calculateurs Financiers & Fiscaux France (€ EUR)',
      featuredSubheading: 'Préréglés pour la France : € EUR, statut Cadre/Non-Cadre, prêt 20 ans et TVA 20 %.',
      featuredSlugs: [
        'salary-calculator',
        'emi-loan-calculator',
        'sip-calculator',
        'gst-tax-calculator',
        'home-loan-emi-calculator',
        'loan-comparison',
      ],
      regionalSwitchHeading: 'Hubs Financiers Internationaux',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Comment calculer mon salaire brut en net en France ?',
          answer: 'Ouvrez le simulateur Salaire Brut-Net, sélectionnez Cadre ou Non-Cadre et visualisez immédiatement votre net avant et après prélèvement à la source.',
        },
        {
          question: 'Le simulateur de prêt immobilier calcule-t-il le coût total des intérêts ?',
          answer: 'Oui. Il affiche la mensualité, les intérêts totaux et l’amortissement annuel en € EUR.',
        },
        {
          question: 'Faut-il créer un compte pour utiliser ces calculateurs ?',
          answer: 'Non, tous nos calculateurs sont 100 % gratuits et sans inscription.',
        },
        {
          question: 'Mes chiffres financiers restent-ils confidentiels ?',
          answer: 'Oui. Tous les calculs s’effectuent localement dans votre navigateur.',
        },
      ],
    },
    ja: {
      seoTitle: 'ローン返済シミュレーション・手取り計算・新NISA複利計算 無料（登録不要）',
      metaDescription:
        '登録不要・無料で使える日本の金融計算ツール：住宅ローン返済シミュレーション、年収から手取り計算（所得税・住民税・社会保険）、新NISA積立複利計算、消費税10%/8%計算。',
      heroBadge: '日本 金融・税金計算ハブ · ¥ JPY · 登録不要',
      h1: 'ローン返済シミュレーション・手取り計算・新NISA複利ツール',
      subtitle:
        '住宅ローン35年計算、年収手取り計算、新NISAつみたて複利、消費税10%/8%計算をすべてブラウザ上で無料・登録不要で実行できます。',
      featuredHeading: '日本の主要 金融・税金シミュレーター (¥ JPY)',
      featuredSubheading: '日本円（¥ JPY）・住宅ローン35年・所得税/住民税・消費税10%に標準対応。',
      featuredSlugs: [
        'emi-loan-calculator',
        'salary-calculator',
        'sip-calculator',
        'gst-tax-calculator',
        'home-loan-emi-calculator',
        'loan-comparison',
      ],
      regionalSwitchHeading: '各国の金融シミュレーターハブ',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: '住宅ローン35年返済や手取り計算は無料で使えますか？',
          answer: 'はい。すべての金融計算ツールは登録不要・完全無料で何度でも利用できます。',
        },
        {
          question: '新NISAの毎月積立シミュレーションにも対応していますか？',
          answer: 'はい。積立複利計算ツールで毎月の積立額・年利・運用年数から将来資産を試算できます。',
        },
        {
          question: '米ドルやユーロなど外貨での試算も可能ですか？',
          answer: 'はい。各ツール上部の国・通貨プリセットでUSD・GBP・EUR・JPYをワンクリック切替できます。',
        },
        {
          question: '入力した年収やローン金額は外部へ送信されますか？',
          answer: 'いいえ。100%ブラウザ内でローカル計算されます。',
        },
      ],
    },
  },

  business: {
    en: {
      seoTitle: 'Free Online Invoice Generator, Paystub Maker & Global Tax ID / VAT Validator',
      metaDescription:
        'Create compliant PDF invoices, employee paystubs/payslips, and verify Global Tax IDs (US EIN, UK VAT, German USt-IdNr., French SIRET/TVA, Japan T-Number) free in your browser — no signup.',
      heroBadge: 'Tier-1 Global Business & Billing Suite · Instant PDF · No Signup',
      h1: 'Free Online Invoice Generator, Paystub Maker & Tax ID Validator',
      subtitle:
        'Download clean, watermark-free business PDFs and verify VAT, EIN, USt-IdNr., SIRET, and T-Numbers across US, UK, Germany, France, and Japan — 100% client-side.',
      featuredHeading: 'Flagship Business, Billing & Compliance Tools',
      featuredSubheading: 'One-click presets for US ($), UK (£), Germany (€), France (€), and Japan (¥).',
      featuredSlugs: [
        'invoice-generator-global',
        'salary-slip-generator',
        'global-tax-id-checker',
        'freelance-rate-calculator',
        'quotation-generator',
        'resume-builder-pro',
      ],
      regionalSwitchHeading: 'Regional Business & Invoicing Hubs',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Do the Invoice Generator and Paystub Maker export real watermark-free PDFs?',
          answer: 'Yes. Both tools render clean, print-ready A4 PDF documents directly inside your browser with zero watermarks or signup.',
        },
        {
          question: 'Which regional tax presets are built into the Invoice and Salary Slip tools?',
          answer: 'One-click presets support US (Sales Tax / EIN / Paystub), UK (20% VAT / PAYE Payslip), Germany (19% MwSt / USt-IdNr. / Gehaltsabrechnung), France (20% TVA / SIRET / Fiche de Paie), and Japan (10% Consumption Tax / T-Number / 給与明細).',
        },
        {
          question: 'Can I validate UK VAT, German USt-IdNr., French SIRET, US EIN, and Japan T-Numbers?',
          answer: 'Yes. Our Global Tax ID Checker verifies syntax and official check digits (Mod-97, Luhn, Mod-9) locally in your browser.',
        },
        {
          question: 'Are my client invoices or employee payslips stored on any server?',
          answer: 'Never. Everything runs 100% locally inside your browser tab.',
        },
      ],
    },
    uk: {
      seoTitle: 'Free UK VAT Invoice Generator, UK Payslip Maker & UK VAT Number Checker',
      metaDescription:
        'Free UK business tools in £ GBP without signup: HMRC-style UK VAT Invoice Generator (20% VAT PDF), Free UK Payslip Generator (PAYE & NI), and UK VAT Number Format Checker.',
      heroBadge: 'United Kingdom Business Hub · £ GBP · HMRC VAT & PAYE Ready',
      h1: 'Free UK VAT Invoice Generator, Payslip Maker & VAT Checker',
      subtitle:
        'Create HMRC-compliant UK VAT invoices and PAYE payslips in £ GBP, and validate GB VAT / UTR / NI numbers instantaneously in your browser with zero signup.',
      featuredHeading: 'Top UK Billing, Payroll & VAT Compliance Tools',
      featuredSubheading: 'Tailored for UK limited companies, contractors, and sole traders (£ GBP).',
      featuredSlugs: [
        'invoice-generator-global',
        'salary-slip-generator',
        'global-tax-id-checker',
        'freelance-rate-calculator',
        'quotation-generator',
        'resume-builder-pro',
      ],
      regionalSwitchHeading: 'Explore International Business Hubs',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Does the UK VAT Invoice Generator support 20% VAT and GB VAT numbers?',
          answer: 'Yes. The UK preset pre-populates £ GBP, 20% standard VAT, and GB VAT registration fields with instant PDF download.',
        },
        {
          question: 'Can I generate HMRC-style UK payslips with Tax Code 1257L and NI?',
          answer: 'Yes. Open our Free UK Payslip Generator to create clean £ GBP payslip PDFs locally.',
        },
        {
          question: 'Does the UK VAT Checker verify Mod-97 check digits?',
          answer: 'Yes. It runs HMRC’s weighted Modulo-97 check algorithm on standard 9-digit GB VAT numbers.',
        },
        {
          question: 'Is my UK company or payroll data uploaded anywhere?',
          answer: 'Never. All processing stays 100% inside your browser.',
        },
      ],
    },
    de: {
      seoTitle: 'Rechnung Generator Kostenlos PDF, Gehaltsabrechnung & USt-IdNr. Prüfen',
      metaDescription:
        'Kostenlose Business-Tools für Deutschland ohne Anmeldung: Rechnung Generator PDF (19% MwSt., § 14 UStG), Gehaltsabrechnung Vorlage PDF und USt-IdNr. Format-Validator.',
      heroBadge: 'Deutschland Business-Hub · € EUR · § 14 UStG & 19% MwSt.',
      h1: 'Rechnung Generator, Gehaltsabrechnung & USt-IdNr. Prüfen Kostenlos',
      subtitle:
        'Erstellen Sie PDF-Rechnungen mit 19 % MwSt., Gehaltsabrechnungen und prüfen Sie USt-IdNr. lokal im Browser — kostenlos, DSGVO-konform und ohne Anmeldung.',
      featuredHeading: 'Top Business-, Rechnungs- & Steuer-Tools Deutschland',
      featuredSubheading: 'Vorkonfiguriert für € EUR, 19 % MwSt., USt-IdNr. und Steuerklasse I–VI.',
      featuredSlugs: [
        'invoice-generator-global',
        'salary-slip-generator',
        'global-tax-id-checker',
        'freelance-rate-calculator',
        'quotation-generator',
        'resume-builder-pro',
      ],
      regionalSwitchHeading: 'Internationale Business-Hubs',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Enthält der Rechnung Generator alle Pflichtfelder nach § 14 UStG?',
          answer: 'Ja. Rechnungsnummer, Datum, USt-IdNr., Leistungsbeschreibung, Netto, 19 %/7 % MwSt. und Bruttobetrag werden sauber als PDF ausgegeben.',
        },
        {
          question: 'Kann ich eine deutsche Gehaltsabrechnung kostenlos als PDF erzeugen?',
          answer: 'Ja. Der Gehaltsabrechnungs-Generator unterstützt Grundgehalt, Zulagen, Lohnsteuer und Sozialversicherung mit sofortigem PDF-Export.',
        },
        {
          question: 'Wie prüfe ich eine deutsche USt-IdNr.?',
          answer: 'Öffnen Sie den USt-IdNr.-Validator und geben Sie die 11-stellige Nummer (DE + 9 Ziffern) ein.',
        },
        {
          question: 'Sind meine Geschäftsdaten DSGVO-sicher?',
          answer: 'Ja. Alles wird zu 100 % lokal im Browser verarbeitet — es erfolgt kein Server-Upload.',
        },
      ],
    },
    fr: {
      seoTitle: 'Générateur de Facture Gratuit PDF, Fiche de Paie & Vérificateur TVA France',
      metaDescription:
        'Outils business gratuits sans inscription pour la France : Générateur de Facture PDF (TVA 20%, SIRET), Fiche de Paie en Ligne PDF et Vérificateur Numéro TVA / SIRET.',
      heroBadge: 'Hub Business France · € EUR · TVA 20%, SIRET & PDF Gratuit',
      h1: 'Générateur de Facture PDF, Fiche de Paie & Vérificateur TVA Gratuit',
      subtitle:
        'Créez vos factures conformes TVA 20 % et vos bulletins de paie PDF, et vérifiez les numéros de TVA / SIRET 100 % dans votre navigateur sans inscription.',
      featuredHeading: 'Outils Facturation, Paie & Conformité France (€ EUR)',
      featuredSubheading: 'Préréglés pour la France : TVA 20 %, SIRET, N° TVA et export PDF sans filigrane.',
      featuredSlugs: [
        'invoice-generator-global',
        'salary-slip-generator',
        'global-tax-id-checker',
        'freelance-rate-calculator',
        'quotation-generator',
        'resume-builder-pro',
      ],
      regionalSwitchHeading: 'Hubs Business Internationaux',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'Puis-je créer une facture PDF gratuite avec TVA 20 % et SIRET ?',
          answer: 'Oui. Le générateur de facture calcule automatiquement HT, TVA et TTC et exporte un PDF A4 sans filigrane.',
        },
        {
          question: 'Proposez-vous un générateur de fiche de paie française en PDF ?',
          answer: 'Oui. Notre outil Fiche de Paie gère salaire brut, cotisations sociales, prélèvement à la source et export PDF.',
        },
        {
          question: 'Le vérificateur TVA contrôle-t-il la clé mathématique française ?',
          answer: 'Oui, il vérifie la clé officielle TVA (Mod-97) ainsi que la somme de contrôle Luhn pour les SIRET 14 chiffres.',
        },
        {
          question: 'Mes documents financiers sont-ils stockés en ligne ?',
          answer: 'Jamais. Tout est généré localement dans votre navigateur.',
        },
      ],
    },
    ja: {
      seoTitle: '請求書 作成 無料 PDF・給与明細書・インボイスT番号確認ツール（登録不要）',
      metaDescription:
        '登録不要・無料の日本向けビジネスツール：インボイス制度対応 請求書作成PDF（消費税10%・T番号）、給与明細書作成無料テンプレートPDF、適格請求書登録番号フォーマット確認。',
      heroBadge: '日本 ビジネス・請求書ハブ · ¥ JPY · インボイス制度対応',
      h1: '請求書 作成 無料 PDF・給与明細書・インボイス登録番号確認',
      subtitle:
        '適格請求書（T番号・消費税10%）のPDF作成、給与明細書テンプレート、インボイス番号チェックを登録不要・100%ブラウザ内で無料利用できます。',
      featuredHeading: '日本の主要 請求・給与・インボイス業務ツール (¥ JPY)',
      featuredSubheading: '日本円（¥ JPY）・消費税10%/8%・インボイスT番号・透かしなしPDF出力対応。',
      featuredSlugs: [
        'invoice-generator-global',
        'salary-slip-generator',
        'global-tax-id-checker',
        'freelance-rate-calculator',
        'quotation-generator',
        'resume-builder-pro',
      ],
      regionalSwitchHeading: '各国のビジネス・請求書ハブ',
      privacyNote: '100% browser-side calculation — zero financial data uploaded.',
      faqs: [
        {
          question: 'インボイス制度（T番号）対応の請求書PDFを無料作成できますか？',
          answer: 'はい。T＋13桁の登録番号と消費税10%/8%を自動計算したA4請求書PDFを登録不要で出力できます。',
        },
        {
          question: '給与明細書も日本語テンプレートでPDF保存できますか？',
          answer: 'はい。基本給・諸手当・所得税・住民税・社会保険料をまとめた給与明細書を即座にPDF保存できます。',
        },
        {
          question: 'T番号のチェックデジット（Mod-9）も確認できますか？',
          answer: 'はい。インボイス登録番号チェッカーでT＋13桁の書式と国税庁チェックデジットを検証できます。',
        },
        {
          question: '入力した請求書や給与データはサーバーに送信されますか？',
          answer: '一切送信されません。すべてブラウザ内だけで完結します。',
        },
      ],
    },
  },
};

export function getTier1StudioHubCopy(
  studio: 'calculator' | 'business',
  lang: LangCode,
): Tier1StudioHubCopy {
  const map = STUDIO_HUB_COPY[studio];
  return map[lang as Tier1SeoLocale] || map.en;
}
