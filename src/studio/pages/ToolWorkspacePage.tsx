import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Upload,
  Download,
  Copy,
  Check,
  RotateCcw,
  ShieldCheck,
  Play,
  Square,
  VolumeX,
  AlertCircle,
  Loader2,
  BookOpen,
  ArrowRight,
  Printer,
  Plus,
  Trash2,
  Mic,
  CheckCircle2,
  HelpCircle,
  Home,
  ChevronRight,
} from 'lucide-react';
import { LANGUAGES, buildLocalizedPath, type LangCode, type UIStrings } from '../i18n';
import {
  STUDIO_TOOLS,
  getToolsByStudio,
  getLocalizedToolName,
  getLocalizedToolDesc,
  type StudioTool,
} from '../toolsCatalog';
import { getToolSeoContent, loadHowToLocale } from '../toolSeo';
import { getToolSeoMeta } from '../toolSeoMeta';
import { getPaaHeadingStrings } from '../highCtrSeo';
import { getHighValueFinanceDirectory } from '../tier1DeepGuides';
import { getToolBySlug } from '../toolsCatalog';
import type { BlogArticleMeta } from '../blog/blogIndex';
import type { NotionPreviewBlock, NotionTodoItem } from '../engines/notionEngine';
import type {
  AvatarStyle,
  BgRemovalMode,
  ImagePromptResult,
  PassportPhotoResult,
  PassportSizePreset,
} from '../engines/browserAiImageEngine';
import { ToolIcon } from '../components/ToolIcon';
import { AdSlot } from '../components/AdSlot';
import { BlogCoverPicture } from '../components/BlogCoverPicture';
import { UniversalToolRunner } from '../components/UniversalToolRunner';
import {
  PdfEditorOnlineTool,
  AiContentDetectorTool,
  AiHumanizerTool,
  ResumeBuilderProTool,
  InvoiceGeneratorProTool,
} from '../components/batch1';
import {
  AiImageGeneratorTool,
  ImageUpscalerProTool,
  ThumbnailMakerProTool,
  HashtagGeneratorProTool,
  YoutubeThumbnailMakerProTool,
} from '../components/batch2';
import {
  InstagramBioProTool,
  PasswordStrengthProTool,
  IpLookupTool,
  InternetSpeedTestTool,
  BusinessNameProTool,
} from '../components/batch3';
import {
  AiChatAssistantTool,
  StudyHelperProTool,
  BusinessIdeaProTool,
  YoutubeVideoIdeasProTool,
  InstagramCaptionProTool,
} from '../components/batch4';
import {
  Tier1LoanEmiTool,
  Tier1InvestmentSipTool,
  Tier1IncomeTaxTool,
  Tier1InvoiceGeneratorTool,
  Tier1SalarySlipTool,
  Tier1TaxIdCheckerTool,
} from '../components/Tier1FinanceTools';
import {
  BackgroundRemoverTool,
  PassportPhotoMakerTool,
  ImageCompressorTool,
  ImageResizerTool,
  ImageConverterTool,
  ImageCropperTool,
  PhotoEditorTool,
  WatermarkRemoverTool,
} from '../components/image10';
import {
  MergePdfTool,
  SplitPdfTool,
  CompressPdfTool,
  PdfToWordTool,
  WordToPdfTool,
  PdfToJpgTool,
  JpgToPdfTool,
  UnlockPdfTool,
  ProtectPdfTool,
} from '../components/pdf10';
import {
  VideoCompressorTool,
  VideoTrimmerTool,
  VideoConverterTool,
  VideoToMp3Tool,
  VideoResizerTool,
  AddSubtitlesVideoTool,
  VideoMergerTool,
  VideoGifMakerTool,
  VideoSpeedChangerTool,
  VideoWatermarkRemoverTool,
} from '../components/video10';
import {
  Mp3CutterTool,
  AudioConverterTool,
  AudioMergerTool,
  VoiceRecorderTool,
  TextToSpeechTool,
} from '../components/audio5';
import {
  ParaphraseTool,
  GrammarCheckerTool,
  PlagiarismCheckerTool,
} from '../components/writing5';
import {
  UnitConverterTool,
  CurrencyConverterTool,
  TemperatureConverterTool,
  LengthConverterTool,
  WeightConverterTool,
  TimeConverterTool,
  DateCalculatorTool,
  AgeCalculatorTool,
  BmiCalculatorTool,
  EmiCalculatorTool,
} from '../components/converter10';
import {
  QrCodeGeneratorTool,
  QrCodeScannerTool,
  BarcodeGeneratorTool,
  JsonFormatterTool,
  Base64Tool,
  UrlEncoderDecoderTool,
  PasswordGeneratorTool,
} from '../components/dev10';
import {
  WordCounterTool,
  CharacterCounterTool,
  CaseConverterTool,
  SeoTitleGeneratorTool,
  MetaDescriptionGeneratorTool,
  KeywordDensityCheckerTool,
  ReadabilityCheckerTool,
  SummarizerTool,
  TranslatorTool,
} from '../components/writing10';
import {
  LoveCalculatorTool,
  BirthdayCountdownTool,
  RandomNamePickerTool,
  RandomNumberGeneratorTool,
  RandomNameAndNumberHubTool,
  DiceRollerTool,
  CoinFlipTool,
  CoinAndDiceHubTool,
  BabyNameGeneratorTool,
  PetNameGeneratorTool,
} from '../components/fun10';
import {
  FdCalculatorTool,
  PercentageCalculatorTool,
  DiscountCalculatorTool,
  IncomeTaxIndiaTool,
  TipCalculatorTool,
  CalorieCalculatorTool,
  PregnancyDueDateTool,
} from '../components/calc10';
import {
  ImageRotatorTool,
  ImageFlipperTool,
  ImageSharpenerTool,
  ImageBlurTool,
  ImageGrayscaleTool,
  ImageSepiaTool,
  ImageBrightnessContrastTool,
  ImageBorderFrameTool,
  ImageRoundCornerTool,
  MemeGeneratorTool,
} from '../components/image11';
import {
  ImageWatermarkTool,
  ImageOpacityTool,
  ImageHueSaturationTool,
  ImageInvertColorsTool,
  ImagePixelateTool,
  ImageVignetteTool,
} from '../components/image12';
import {
  ImageColorPickerTool,
  ImageExifViewerTool,
  ImageDpiChangerTool,
  ImageAspectRatioCropTool,
  ImageSplitterTool,
  ImageCollageMakerTool,
  ImageAddTextTool,
  ImageStickerOverlayTool,
  ImageBackgroundColorChangerTool,
  ImageNoiseRemoverTool,
} from '../components/image13';
import {
  ImageMirrorAdvancedTool,
  ImageTiltShiftTool,
  ImageDuotoneTool,
  ImagePosterizeTool,
  ImageSolarizeTool,
  ImageEmbossTool,
  ImageEdgeDetectorTool,
  ImageMosaicTool,
  ImageKaleidoscopeTool,
  ImageGlitchTool,
} from '../components/image14';
import {
  ImageBlackWhiteFilmTool,
  ImageVintageRetroTool,
  ImageHdrEffectTool,
  ImageCartoonEffectTool,
  ImageOilPaintingTool,
  ImagePencilSketchTool,
  ImageWatercolorTool,
  ImagePopArtTool,
  ImageNeonGlowTool,
  ImageHeatmapThermalTool,
} from '../components/image15';
import {
  YouTubeThumbnailCanvasTool,
  InstagramPostResizerTool,
  InstagramStoryResizerTool,
  FacebookCoverMakerTool,
  WhatsAppDpMakerTool,
  PassportPhotoSheetTool,
  SignatureMakerTool,
  ImageToPdfCanvasTool,
  PdfToJpgCanvasTool,
  JpgToPngCanvasTool,
} from '../components/image16';
import {
  PdfMergerProTool,
  PdfSplitterProTool,
  PdfCompressorProTool,
  PdfPasswordProtectorTool,
  PdfPasswordRemoverTool,
  PdfPageDeleterTool,
  PdfPageRotatorTool,
  PdfWatermarkTool,
  PdfPageNumberAdderTool,
  PdfMetadataEditorTool,
} from '../components/pdf17';
import {
  PdfToTextExtractorTool,
  PdfToWordConverterTool,
  WordToPdfConverterTool,
  ExcelToPdfConverterTool,
  PdfToExcelConverterTool,
  PdfSignerTool,
  PdfFormFillerTool,
  PdfRedactorTool,
  PdfCropperTool,
  PdfUnlockerProTool,
} from '../components/pdf18';
import {
  EmiCalculatorProTool,
  AgeCalculatorExactTool,
  BmiCalculatorProTool,
  PercentageCalculatorProTool,
  LoanComparisonCalculatorTool,
  SipCalculatorProTool,
  FdCalculatorProTool,
  TaxCalculatorIndiaProTool,
  DiscountCalculatorSuiteTool,
  UnitConverterCalculatorTool,
} from '../components/calc19';
import {
  CompoundInterestCalculatorTool,
  SimpleInterestCalculatorTool,
  GstCalculatorIndiaProTool,
  SalaryCalculatorIndiaProTool,
  RetirementCalculatorProTool,
  HomeLoanCalculatorProTool,
  CarLoanCalculatorProTool,
  PregnancyDueDateProTool,
  CalorieTdeeCalculatorProTool,
  DateDifferenceCalculatorTool,
} from '../components/calc20';
import {
  WordCounterProTool,
  CharacterCounterProTool,
  CaseConverterProTool,
  LoremIpsumGeneratorTool,
  TextReverserTool,
  RemoveDuplicateLinesTool,
  RemoveExtraSpacesTool,
  TextToSlugGeneratorTool,
  PasswordGeneratorProTool,
  RandomNameGeneratorProTool,
} from '../components/text21';
import {
  GrammarCheckerBasicTool,
  TextSimilarityCheckerTool,
  TextSummarizerProTool,
  EssayRewriterParaphraserTool,
  AiDetectorBasicTool,
  ReadabilityCheckerProTool,
  HashtagGeneratorStudioTool,
  YouTubeTitleGeneratorTool,
  MetaDescriptionGeneratorProTool,
  ResumeBulletGeneratorTool,
} from '../components/text22';
import {
  JsonFormatterValidatorTool,
  Base64EncoderDecoderTool,
  UrlEncoderDecoderTool as Dev23UrlEncoderDecoderTool,
  HtmlEntityEncoderTool,
  RegexTesterTool,
  JwtDecoderTool,
  UuidGeneratorTool,
  HashGeneratorTool,
  ColorConverterTool,
  TimestampConverterTool,
} from '../components/dev23';
import {
  CssMinifierTool,
  JsMinifierTool,
  HtmlFormatterTool,
  XmlFormatterTool,
  MarkdownToHtmlTool,
  SqlFormatterTool,
  CronExpressionTool,
  PasswordStrengthCheckerTool,
  QrCodeGeneratorTool as Dev24QrCodeGeneratorTool,
  BarcodeGeneratorTool as Dev24BarcodeGeneratorTool,
} from '../components/dev24';
import {
  KeywordDensityCheckerTool as Seo25KeywordDensityCheckerTool,
  WordDensityAnalyzerTool,
  RobotsTxtGeneratorTool,
  SitemapXmlGeneratorTool,
  OpenGraphPreviewTool,
  FaviconGeneratorTool,
  LoremIpsumAdvancedTool,
  RandomNumberGeneratorTool as Seo25RandomNumberGeneratorTool,
  CoinFlipDiceTool,
  StopwatchTimerTool,
} from '../components/seo25';
import {
  VideoMetadataViewerTool,
  VideoThumbnailExtractorTool,
  VideoToGifConverterTool,
  VideoSpeedChangerTool as Media26VideoSpeedChangerTool,
  AudioTrimmerTool,
  AudioSpeedPitchTool,
  AudioVolumeBoosterTool,
  VoiceRecorderTool as Media26VoiceRecorderTool,
  TextToSpeechTool as Media26TextToSpeechTool,
  AudioMetadataViewerTool,
} from '../components/media26';
import {
  ImageEnlargerTool,
  ImageBlurBackgroundTool,
  ImageBorderRadiusTool,
  ImageToIconTool,
  ImageColorPaletteTool,
  ImageAverageColorTool,
  ImageDpiCheckerTool,
  ImageAspectRatioCalculatorTool,
  ImageFileSizeReducerTool,
  ImageFormatInfoTool,
} from '../components/image27';
import {
  PdfToPngTool,
  PngToPdfTool,
  PdfPageExtractorTool,
  PdfReorderPagesTool,
  PdfAddSignatureImageTool,
  PdfAddTextTool,
  PdfRotateAllTool,
  PdfCompressAdvancedTool,
  PdfMergeSelectedTool,
  PdfInfoViewerTool,
} from '../components/pdf28';
import {
  EmiAdvancedTool,
  RdCalculatorTool,
  PpfCalculatorTool,
  NpsCalculatorTool,
  MutualFundLumpsumTool,
  InflationCalculatorTool,
  SalaryTaxNewVsOldTool,
  HomeLoanPrepaymentTool,
  CarEmiDownPaymentTool,
  AgeInDaysHoursTool,
} from '../components/calc29';
import {
  ParagraphCounterTool,
  SentenceCounterTool,
  ReadingTimeCalculatorTool,
  TextCaseAdvancedTool,
  RemoveDuplicateWordsTool,
  SortLinesTool,
  ReverseParagraphsTool,
  FindReplaceTextTool,
  TextCleanerTool,
  EmojiRemoverTool,
} from '../components/text30';
import {
  JsonToCsvTool,
  CsvToJsonTool,
  XmlToJsonTool,
  JsonToXmlTool,
  HtmlToMarkdownTool,
  CssFormatterTool,
  JsFormatterTool,
  SqlMinifierTool,
  JwtEncoderTool,
  LoremIpsumGeneratorTool as Dev31LoremIpsumGeneratorTool,
} from '../components/dev31';
import {
  TitleTagCheckerTool,
  MetaLengthCheckerTool,
  KeywordSuggestionTool,
  UrlSlugCheckerTool,
  HeadingCheckerTool,
  ImageAltCheckerTool,
  BrokenLinkCheckerTool,
  SitemapValidatorTool,
  PageSpeedChecklistTool,
  SeoScoreCalculatorTool,
} from '../components/seo32';
import {
  Mp3ToWavTool,
  WavToMp3Tool,
  ImageToBase64Tool,
  Base64ToImageTool,
  TextToBinaryTool,
  BinaryToTextTool,
  HexToRgbTool,
  RgbToHexTool,
  KmToMilesTool,
  KgToPoundsTool,
} from '../components/conv33';
import {
  InvoiceGeneratorTool,
  QuotationGeneratorTool,
  ProfitMarginCalculatorTool,
  DiscountCalculatorAdvancedTool,
  GstInvoiceCheckerTool,
  CurrencyConverterManualTool,
  LoanEligibilityTool,
  BreakEvenCalculatorTool,
  FreelanceRateCalculatorTool,
} from '../components/fin34';
import {
  BmiAdvancedTool,
  BmrCalculatorTool,
  WaterIntakeCalculatorTool,
  IdealWeightCalculatorTool,
  HeartRateZoneTool,
  PregnancyWeekCalculatorTool,
  OvulationCalculatorTool,
  SleepCycleCalculatorTool,
  CalorieBurnCalculatorTool,
  StepToKmConverterTool,
} from '../components/health35';
import {
  DateCalculatorTool as Date36DateCalculatorTool,
  TimeZoneConverterTool,
  CountdownTimerTool,
  AgeCalculatorAdvancedTool,
  WorkingDaysCalculatorTool,
  DateDifferenceWeeksTool,
  AddDaysToDateTool,
  WorldClockTool,
  StopwatchAdvancedTool,
  PomodoroTimerTool,
} from '../components/date36';
import {
  RandomNamePickerTool as Fun37RandomNamePickerTool,
  RandomTeamGeneratorTool,
  RandomPasswordAdvancedTool,
  DiceRollerAdvancedTool,
  CoinFlipHistoryTool,
  LuckyNumberTool,
  RandomQuoteGeneratorTool,
  RandomColorPickerTool,
  SpinWheelTool,
  YesNoDeciderTool,
} from '../components/fun37';
import {
  PercentageToCgpaTool,
  CgpaToPercentageTool,
  GradeCalculatorTool,
  GpaCalculatorTool,
  MarksPercentageTool,
  StudyTimerTool,
  FlashcardMakerTool,
  QuizGeneratorTool,
  EssayWordTargetTool,
  ExamCountdownTool,
} from '../components/edu38';
import {
  InstagramBioGeneratorTool,
  YoutubeDescriptionGeneratorTool,
  LinkedinHeadlineGeneratorTool,
  TwitterBioGeneratorTool,
  FacebookPostGeneratorTool,
  EmailSubjectGeneratorTool,
  AdCopyGeneratorTool,
  SloganGeneratorTool,
  BrandNameGeneratorTool,
  CtaGeneratorTool,
} from '../components/social39';
import {
  FileSizeConverterTool,
  FileNameRenamerTool,
  TextFileMergerTool,
  ZipFileInfoTool,
  ImageExifRemoverTool,
  PdfPasswordCheckerTool,
  FileHashCheckerTool,
  DuplicateFileFinderTool,
  BulkRenamePreviewTool,
  FileExtensionChangerGuideTool,
} from '../components/file40';
import {
  HtmlColorPickerTool,
  GradientGeneratorTool,
  BoxShadowGeneratorTool,
  BorderRadiusGeneratorTool,
  CssButtonGeneratorTool,
  FlexboxPlaygroundTool,
  GridPlaygroundTool,
  MetaTagGeneratorTool,
  FaviconPreviewTool,
  OpenGraphTagGeneratorTool,
} from '../components/web41';
import {
  PercentageCalculatorTool as Math42PercentageCalculatorTool,
  FractionCalculatorTool,
  SquareCubeCalculatorTool,
  PrimeNumberCheckerTool,
  FactorialCalculatorTool,
  LcmHcfCalculatorTool,
  AverageCalculatorTool,
  RatioCalculatorTool,
  ProbabilityCalculatorTool,
  EquationSolverTool,
} from '../components/math42';
import {
  WaistToHipRatioTool,
  BodyFatCalculatorTool,
  LeanBodyMassTool,
  BloodPressureCheckerTool,
  BloodSugarConverterTool,
  ProteinIntakeTool,
  DailyCalorieNeedsTool,
  WaterIntakeAdvancedTool,
  SleepDebtCalculatorTool,
  HeartRateMaxTool,
} from '../components/health43';
import {
  CreditCardPayoffTool,
  NetWorthCalculatorTool,
  SavingsGoalTool,
  CarAffordabilityTool,
  RentVsBuyTool,
  StockProfitTool,
  CryptoProfitTool,
  TipCalculatorTool as Finance44TipCalculatorTool,
  SalaryHikeTool,
  EpfCalculatorTool,
} from '../components/finance44';
import {
  FuelCostCalculatorTool,
  ElectricityBillCalculatorTool,
  PaintCalculatorTool,
  TilesCalculatorTool,
  CurtainCalculatorTool,
  CookingConverterTool,
  ShoeSizeConverterTool,
  ClothingSizeConverterTool,
  CountdownAdvancedTool,
  StopwatchLapTool,
} from '../components/daily45';
import {
  TemperatureConverterTool as Conv46TemperatureConverterTool,
  SpeedConverterTool,
  PressureConverterTool,
  EnergyConverterTool,
  DataStorageConverterTool,
  TimeConverterTool as Conv46TimeConverterTool,
  AngleConverterTool,
  AreaConverterTool,
  VolumeConverterTool,
  WeightConverterTool as Conv46WeightConverterTool,
} from '../components/conv46';
import {
  RemoveLineBreaksTool,
  AddLineBreaksTool,
  CapitalizeEachWordTool,
  TextToListTool,
  ListToTextTool,
  RemoveHtmlTagsTool,
  ExtractEmailsTool,
  ExtractUrlsTool,
  ExtractNumbersTool,
  WordFrequencyTool,
} from '../components/text47';
import {
  QrScannerTool,
  BarcodeScannerTool,
  MorseCodeTranslatorTool,
  BinaryToDecimalTool,
  DecimalToBinaryTool,
} from '../components/final48';
import {
  AiTextHumanizerTool,
  AiStoryGeneratorTool,
  AiImagePromptGeneratorTool,
  AiEmailWriterTool,
  AiCaptionGeneratorTool,
  WhatsappStatusMakerTool,
  WhatsappStatusSaverGuideTool,
  YoutubeThumbnailDownloaderTool,
  YoutubeMoneyCalculatorTool,
  InstagramEngagementCalculatorTool,
} from '../components/high49';
import {
  InstagramBioAdvancedTool,
  TiktokCaptionGeneratorTool,
  AiBackgroundRemoverAdvancedTool,
  PhotoEnhancerTool,
  OwnVideoToMp3Tool,
  VoiceToTextTool,
  PlagiarismCheckerAdvancedTool,
  EssayWriterTool,
  CoverLetterWriterTool,
  LoveCalculatorTool as High50LoveCalculatorTool,
} from '../components/high50';
import {
  AgeHoroscopeTool,
  ResumeBuilderTool,
  BusinessNameGeneratorTool,
  SloganAdvancedTool,
  YoutubeTagGeneratorTool,
  InvoiceAdvancedTool,
  SalaryInHandTool,
  RandomDareGeneratorTool,
  BabyNameGeneratorTool as High51BabyNameGeneratorTool,
  FutureBabyPredictorTool,
} from '../components/high51';
import {
  HevcToMp4ConverterTool,
  InstagramReelSaverGuideTool,
  FacebookVideoSaverGuideTool,
  VideoDownloaderGuideTool,
  AiHashtagGeneratorTool,
  YoutubeChannelNameGeneratorTool,
} from '../components/high52';
import { getCategoryForTool, getToolsByCategory } from '../categories';
import { getUniversalToolSpec } from '../engines/universalEngine';
import { trackToolEvent } from '../analytics';

interface ToolWorkspacePageProps {
  tool: StudioTool;
  lang: LangCode;
  t: UIStrings;
  onNavigate: (path: string) => void;
}

export const ToolWorkspacePage: React.FC<ToolWorkspacePageProps> = ({
  tool,
  lang,
  t,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Text / form states
  const [textInput, setTextInput] = useState('');
  const [secondaryText, setSecondaryText] = useState('');
  const [topic, setTopic] = useState('');
  const [tone, setTone] = useState('standard');
  const [caseMode, setCaseMode] = useState('title');
  const [domain, setDomain] = useState('https://www.freetoolsnosignup.com');
  const [pageTitle, setPageTitle] = useState('');
  const [metaDesc, setMetaDesc] = useState('');
  const [keywords, setKeywords] = useState('');
  const [count, setCount] = useState(3);
  const [passwordLength, setPasswordLength] = useState(18);
  const [includeUpper, setIncludeUpper] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [disallowPaths, setDisallowPaths] = useState('/admin/\n/private/');
  const [sitemapUrl, setSitemapUrl] = useState('https://www.freetoolsnosignup.com/sitemap.xml');
  const [sortOrder, setSortOrder] = useState<'az' | 'za' | 'short' | 'long' | 'num' | 'shuffle'>('az');
  const [schemaType, setSchemaType] = useState('Article');
  const [urlInput, setUrlInput] = useState('https://www.freetoolsnosignup.com');
  const [imageUrl, setImageUrl] = useState('https://www.freetoolsnosignup.com/og-preview.png');
  const [reverseMode, setReverseMode] = useState<'chars' | 'words' | 'lines'>('chars');

  // PDF & Media options
  const [angle, setAngle] = useState(90);
  const [pageSpec, setPageSpec] = useState('1');
  const [textOverlay, setTextOverlay] = useState('Approved — freetoolsnosignup.com');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [signatureText, setSignatureText] = useState('Your Name');
  const [pageNumberPos, setPageNumberPos] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [headerText, setHeaderText] = useState('Confidential Report');
  const [footerText, setFooterText] = useState('freetoolsnosignup.com');
  const [htmlMarkup, setHtmlMarkup] = useState('');
  const [splitPagesPerPart, setSplitPagesPerPart] = useState(2);
  const [maxSizeKb, setMaxSizeKb] = useState(500);
  const [topText, setTopText] = useState('WHEN IT WORKS');
  const [bottomText, setBottomText] = useState('WITHOUT SIGNUP');
  const [gifWidth, setGifWidth] = useState(360);
  const [gifHeight, setGifHeight] = useState(270);
  const [gifFps, setGifFps] = useState(8);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(4);
  const [speed, setSpeed] = useState(1.5);
  const [cropMode, setCropMode] = useState<'square' | 'landscape' | 'portrait'>('square');
  const [filter, setFilter] = useState<'none' | 'grayscale' | 'bright' | 'contrast' | 'warm'>('contrast');
  const [loopCount, setLoopCount] = useState(3);
  const [flipAxis, setFlipAxis] = useState<'horizontal' | 'vertical'>('horizontal');

  // Notion Studio options
  const [templateCategory, setTemplateCategory] = useState<'Student' | 'Blogger' | 'Business' | 'To-Do' | 'Habit Tracker' | 'Content Calendar'>('Student');
  const [notionTitle, setNotionTitle] = useState('Weekly Project & Focus Hub');
  const [heading1, setHeading1] = useState('1. Primary Goals');
  const [heading2, setHeading2] = useState('2. Action Checklist');
  const [heading3, setHeading3] = useState('3. Notes & References');
  const [checklistItems, setChecklistItems] = useState('Define weekly milestone\nDraft project outline\nComplete 60m focus sprint\nReview notes & deadlines\nPrepare next week plan');
  const [coverColor, setCoverColor] = useState<'navy' | 'gold' | 'purple' | 'blue'>('navy');
  const [coverSubtitle, setCoverSubtitle] = useState('Organized Notes, Goals & Weekly Focus');
  const [todoInput, setTodoInput] = useState('');
  const [todoItems, setTodoItems] = useState<NotionTodoItem[]>([
    { id: 't1', text: 'Finish top priority deliverable', done: true },
    { id: 't2', text: 'Reply to key client messages', done: false },
    { id: 't3', text: 'Review tomorrow’s schedule', done: false },
  ]);
  const [habits, setHabits] = useState<string[]>([
    'Morning Walk (30m)',
    'Deep Focus Work (90m)',
    'Read 20 Pages',
    'Drink 2L Water',
    'Zero Refined Sugar',
    'Journal 5 Minutes',
    'Sleep 8 Hours',
  ]);
  const [monthName, setMonthName] = useState('January');
  const [plannerDate, setPlannerDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlots, setTimeSlots] = useState('07:00 AM — Morning Routine\n09:00 AM — Deep Work Block 1\n11:00 AM — Team Sync & Messages\n01:00 PM — Lunch & Walk\n02:30 PM — Deep Work Block 2\n05:00 PM — Wrap Up & Plan Tomorrow');
  const [plannerTasks, setPlannerTasks] = useState('Complete main project deliverable\nSend weekly progress update\n30 minutes exercise');
  const [platform, setPlatform] = useState<'YouTube' | 'Instagram' | 'Blog'>('YouTube');
  const [contentTopic, setContentTopic] = useState('Free Browser Productivity Tools');
  const [resumeName, setResumeName] = useState('Alex Rivera');
  const [resumeRole, setResumeRole] = useState('Product Designer & Web Developer');
  const [resumeSkills, setResumeSkills] = useState('TypeScript, React, UI Design, SEO, Product Strategy');
  const [resumeExperience, setResumeExperience] = useState('Senior Product Builder — Launched fast web tools used by 50k+ monthly visitors\nUI Systems Lead — Boosted onboarding completion by 34%\nPublished technical guides and templates');
  const [studySubjects, setStudySubjects] = useState('Mathematics, Physics, Computer Science');
  const [examDate, setExamDate] = useState(() => new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [studyHours, setStudyHours] = useState(4);
  const [monthlyIncome, setMonthlyIncome] = useState(4000);
  const [currency, setCurrency] = useState('$');
  const [expensesText, setExpensesText] = useState('Housing / Rent: 1200\nGroceries: 420\nUtilities & Internet: 140\nTransport: 150\nSubscriptions: 60\nPersonal & Dining: 250');

  // Execution & Output states
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [outputText, setOutputText] = useState<string>('');
  const [metrics, setMetrics] = useState<{ label: string; value: string }[]>([]);
  const [downloadBlob, setDownloadBlob] = useState<Blob | null>(null);
  const [downloadFilename, setDownloadFilename] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<'image' | 'video' | 'audio' | null>(null);
  const [notionPreview, setNotionPreview] = useState<{
    title?: string;
    subtitle?: string;
    blocks: NotionPreviewBlock[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Browser AI Image & TTS upgrade states
  const [bgMode, setBgMode] = useState<BgRemovalMode>('standard');
  const [bgSensitivity, setBgSensitivity] = useState(48);
  const [bgConfidence, setBgConfidence] = useState<number | null>(null);
  const [bgWarning, setBgWarning] = useState<string | null>(null);
  const [bgProgressLabel, setBgProgressLabel] = useState<string | null>(null);
  const [bgPreviewChoice, setBgPreviewChoice] = useState<'transparent' | 'white' | 'black' | 'green' | 'custom'>('transparent');
  const [bgPreviewColor, setBgPreviewColor] = useState('#0A1633');
  const [sharpenAmount, setSharpenAmount] = useState(55);
  const [originalCompareUrl, setOriginalCompareUrl] = useState<string | null>(null);
  const [compareSplit, setCompareSplit] = useState(50);
  const [avatarStyle, setAvatarStyle] = useState<AvatarStyle>('cartoon');
  const [passportPreset, setPassportPreset] = useState<PassportSizePreset>('35x45mm');
  const [passportWhiteBg, setPassportWhiteBg] = useState(true);
  const [passportOffset, setPassportOffset] = useState(0);
  const [passportResult, setPassportResult] = useState<PassportPhotoResult | null>(null);
  const [promptResult, setPromptResult] = useState<ImagePromptResult | null>(null);
  const [copiedPromptKey, setCopiedPromptKey] = useState<'midjourney' | 'dalle' | 'sd' | null>(null);
  const [ttsVoice, setTtsVoice] = useState<'neutral' | 'warm-female' | 'deep-male' | 'crisp-presenter' | 'calm-storyteller' | 'bright-assistant'>('neutral');
  const [ttsLang, setTtsLang] = useState<LangCode>(lang);
  const [ttsSpeed, setTtsSpeed] = useState(1);
  const [isRecordingTts, setIsRecordingTts] = useState(false);

  // Screen Recorder state
  const [isRecording, setIsRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const revokePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (originalCompareUrl) URL.revokeObjectURL(originalCompareUrl);
    if (passportResult) {
      URL.revokeObjectURL(passportResult.singleUrl);
      URL.revokeObjectURL(passportResult.sheetUrl);
    }
    if (promptResult) {
      URL.revokeObjectURL(promptResult.originalUrl);
    }
  };

  useEffect(() => {
    // Reset cleanly when switching tools
    setFiles([]);
    setError(null);
    setSummary(null);
    setOutputText('');
    setMetrics([]);
    setDownloadBlob(null);
    setDownloadFilename('');
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPreviewKind(null);
    setNotionPreview(null);
    setOriginalCompareUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setPassportResult((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev.singleUrl);
        URL.revokeObjectURL(prev.sheetUrl);
      }
      return null;
    });
    setPromptResult((prev) => {
      if (prev) URL.revokeObjectURL(prev.originalUrl);
      return null;
    });
    setBgConfidence(null);
    setBgWarning(null);
    setBgProgressLabel(null);
    setBgPreviewChoice('transparent');
    setCompareSplit(50);
    setTtsLang(lang);
    if (tool.slug === 'youtube-thumbnail-downloader') {
      setUrlInput('');
    } else if (!urlInput) {
      setUrlInput('https://www.freetoolsnosignup.com');
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    trackToolEvent('tool_opened', {
      tool_slug: tool.slug,
      tool_name: tool.name,
      studio: tool.studio,
      language: lang,
    });
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, [tool.slug, tool.name, tool.studio, lang]);

  const [howToLocaleRev, setHowToLocaleRev] = useState(0);
  const [primaryArticle, setPrimaryArticle] = useState<BlogArticleMeta | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadHowToLocale(lang).then(() => {
      if (!cancelled) setHowToLocaleRev((v) => v + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    import('../blog/blogIndex')
      .then((mod) => {
        if (!cancelled) {
          setPrimaryArticle(mod.getRelatedArticlesForTool(tool.slug, tool.studio, 1)[0] || null);
        }
      })
      .catch(() => {
        if (!cancelled) setPrimaryArticle(null);
      });
    return () => {
      cancelled = true;
    };
  }, [tool.slug, tool.studio]);

  const localToolName = getLocalizedToolName(tool, lang);
  const seoContent = React.useMemo(() => getToolSeoContent(tool, lang), [tool, lang, howToLocaleRev]);
  const seoMeta = React.useMemo(() => getToolSeoMeta(tool, lang), [tool, lang, howToLocaleRev]);
  const paaHeader = React.useMemo(() => getPaaHeadingStrings(lang, localToolName), [lang, localToolName]);

  // Inject SoftwareApplication + HowTo + FAQPage Schema.org JSON-LD for rich snippets on every tool page
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const canonicalUrl = `https://www.freetoolsnosignup.com${buildLocalizedPath(`/tool/${tool.slug}`, lang)}`;
    const schemaId = 'ftns-tool-schema';
    let scriptEl = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const payload = [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: seoMeta.h1,
        alternateName: localToolName,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        url: canonicalUrl,
        inLanguage: lang,
        isAccessibleForFree: true,
        description: seoMeta.description,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: {
          '@type': 'Organization',
          name: 'freetoolsnosignup.com',
          url: 'https://www.freetoolsnosignup.com/',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: seoContent.howToHeading,
        description: seoMeta.description,
        step: seoContent.howToSteps.map((s) => ({
          '@type': 'HowToStep',
          position: s.stepNumber,
          name: s.title,
          text: s.description,
          url: `${canonicalUrl}#step-${s.stepNumber}`,
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: seoContent.faqs
          .slice(0, seoContent.faqCount ?? (seoContent.isTier1Flagship ? 5 : 4))
          .map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
      },
    ];
    scriptEl.textContent = JSON.stringify(payload);

    return () => {
      const existing = document.getElementById(schemaId);
      if (existing) existing.remove();
    };
  }, [tool.slug, lang, localToolName, seoMeta.h1, seoMeta.description, seoContent]);

  const handleReset = () => {
    revokePreview();
    setFiles([]);
    setTextInput('');
    setSecondaryText('');
    setError(null);
    setSummary(null);
    setOutputText('');
    setMetrics([]);
    setDownloadBlob(null);
    setDownloadFilename('');
    setPreviewUrl(null);
    setPreviewKind(null);
    setNotionPreview(null);
    setOriginalCompareUrl(null);
    setPassportResult(null);
    setPromptResult(null);
    setBgConfidence(null);
    setBgWarning(null);
    setBgProgressLabel(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const handleFilesSelected = (incoming: FileList | null) => {
    if (!incoming || !incoming.length) return;
    const list = Array.from(incoming);
    setFiles(tool.multiple ? [...files, ...list] : [list[0]]);
    setError(null);
    trackToolEvent('file_uploaded', {
      tool_slug: tool.slug,
      tool_name: tool.name,
      studio: tool.studio,
      language: lang,
      file_count: list.length,
    });
  };

  const handleProcess = async (modeOverride?: BgRemovalMode) => {
    setError(null);
    setBgWarning(null);
    setBgProgressLabel(null);
    setIsProcessing(true);
    try {
      if (tool.studio === 'pdf') {
        const { runPdfTool } = await import('../engines/pdfEngine');
        const res = await runPdfTool(tool.slug, files, {
          angle,
          pageSpec,
          textOverlay,
          watermarkText,
          signatureText,
          passwordNote: textOverlay,
          pageNumberPos,
          headerText,
          footerText,
          htmlMarkup,
          splitPagesPerPart,
          maxSizeKb,
        });
        revokePreview();
        setDownloadBlob(res.blob);
        setDownloadFilename(res.filename);
        setSummary(res.summary);
        setOutputText(res.previewText || '');
        if (res.previewImageUrl) {
          setPreviewUrl(res.previewImageUrl);
          setPreviewKind('image');
        } else {
          setPreviewUrl(null);
          setPreviewKind(null);
        }
      } else if (
        tool.slug === 'background-remover' ||
        tool.slug === 'image-upscaler' ||
        tool.slug === 'ai-profile-picture-maker' ||
        tool.slug === 'image-to-prompts' ||
        tool.slug === 'passport-photo-maker'
      ) {
        if (!files.length) {
          throw new Error('Please upload an image photo first.');
        }
        const aiImg = await import('../engines/browserAiImageEngine');
        revokePreview();
        setNotionPreview(null);
        setPassportResult(null);
        setPromptResult(null);
        setOriginalCompareUrl(null);

        if (tool.slug === 'background-remover') {
          const activeMode = modeOverride ?? bgMode;
          if (modeOverride) setBgMode(modeOverride);
          const res = await aiImg.removeBackgroundBrowser(files[0], {
            sensitivity: bgSensitivity,
            mode: activeMode,
            onProgress: (stage, pct) => setBgProgressLabel(`${stage} (${pct}%)`),
          });
          setBgProgressLabel(null);
          setDownloadBlob(res.blob);
          setDownloadFilename(res.filename);
          setPreviewUrl(res.previewUrl);
          setPreviewKind('image');
          setOriginalCompareUrl(res.originalUrl);
          setBgConfidence(res.confidence);
          setBgWarning(res.warning || null);
          setOutputText('');
          setMetrics([
            { label: 'AI Model', value: res.modeUsed === 'refine' ? 'ISNet HD Refine' : 'ISNet Person AI' },
            { label: 'Confidence', value: `${res.confidence}%` },
            { label: 'Dimensions', value: `${res.width}×${res.height}` },
            { label: 'Edge Feather', value: res.modeUsed === 'refine' ? '3px Smooth' : '2px Smooth' },
          ]);
          setSummary(res.summary);
        } else if (tool.slug === 'image-upscaler') {
          const res = await aiImg.upscaleImage2xBrowser(files[0], sharpenAmount);
          setDownloadBlob(res.blob);
          setDownloadFilename(res.filename);
          setPreviewUrl(res.previewUrl);
          setPreviewKind('image');
          setOriginalCompareUrl(res.originalUrl);
          setCompareSplit(50);
          setOutputText('');
          setMetrics([
            { label: 'Original Size', value: `${res.originalWidth}×${res.originalHeight}` },
            { label: 'Upscaled 2x', value: `${res.upscaledWidth}×${res.upscaledHeight}` },
            { label: 'Sharpen', value: `${sharpenAmount}%` },
          ]);
          setSummary(res.summary);
        } else if (tool.slug === 'ai-profile-picture-maker') {
          const res = await aiImg.stylizeProfilePictureBrowser(files[0], avatarStyle);
          setDownloadBlob(res.blob);
          setDownloadFilename(res.filename);
          setPreviewUrl(res.previewUrl);
          setPreviewKind('image');
          setOriginalCompareUrl(res.originalUrl);
          setOutputText('');
          setMetrics([
            { label: 'Style Filter', value: avatarStyle.toUpperCase() },
            { label: 'Format', value: 'Square Avatar PNG' },
          ]);
          setSummary(res.summary);
        } else if (tool.slug === 'image-to-prompts') {
          const res = await aiImg.analyzeImageToPromptsBrowser(files[0]);
          const combined = [
            `=== MIDJOURNEY PROMPT ===\n${res.midjourneyPrompt}`,
            `\n=== DALL-E 3 PROMPT ===\n${res.dallePrompt}`,
            `\n=== STABLE DIFFUSION PROMPT ===\n${res.stableDiffusionPrompt}\n\nNegative prompt: ${res.negativePrompt}`,
          ].join('\n');
          setPromptResult(res);
          setPreviewUrl(null);
          setPreviewKind(null);
          setOutputText(combined);
          setDownloadBlob(new Blob([combined], { type: 'text/plain;charset=utf-8' }));
          setDownloadFilename('image-prompts.txt');
          setMetrics([
            { label: 'Resolution', value: `${res.width}×${res.height}` },
            { label: 'Dominant Colors', value: String(res.colors.length) },
            { label: 'Lighting', value: res.lighting.split(' ')[0] },
          ]);
          setSummary(res.summary);
        } else {
          const res = await aiImg.generatePassportPhotosBrowser(files[0], {
            preset: passportPreset,
            whiteBackground: passportWhiteBg,
            verticalOffset: passportOffset,
            sensitivity: bgSensitivity,
            refineEdges: bgMode === 'refine',
            onProgress: (stage, pct) => setBgProgressLabel(`${stage} (${pct}%)`),
          });
          setBgProgressLabel(null);
          setPassportResult(res);
          setPreviewUrl(null);
          setPreviewKind(null);
          setDownloadBlob(res.sheetBlob);
          setDownloadFilename(res.sheetFilename);
          setBgConfidence(res.confidence);
          setBgWarning(res.centeringWarning || null);
          setOutputText('');
          setMetrics([
            { label: 'Photo Size', value: res.presetLabel.split(' ')[0] + ' ' + (res.presetLabel.split(' ')[1] || '') },
            { label: 'AI Confidence', value: `${res.confidence}%` },
            { label: 'Resolution', value: res.dimensionsLabel.split(' ')[0] },
            { label: 'Print Layout', value: '4 Photos / Sheet' },
          ]);
          setSummary(res.summary);
        }
      } else if (tool.studio === 'writing') {
        const { runWritingTool } = await import('../engines/writingEngine');
        const res = await runWritingTool(tool.slug, {
          text: textInput,
          secondaryText,
          topic,
          tone,
          caseMode,
          domain,
          pageTitle,
          metaDesc,
          keywords,
          count,
          passwordLength,
          includeUpper,
          includeNumbers,
          includeSymbols,
          disallowPaths,
          sitemapUrl,
          sortOrder,
          schemaType,
          urlInput,
          imageUrl,
          reverseMode,
          ttsVoice,
          ttsLang,
          ttsSpeed,
        });
        revokePreview();
        setOutputText(res.outputText);
        setMetrics(res.metrics || []);
        setSummary(res.summary);
        if (res.previewUrl && res.previewKind) {
          setPreviewUrl(res.previewUrl);
          setPreviewKind(res.previewKind);
        } else {
          setPreviewUrl(null);
          setPreviewKind(null);
        }
        if (res.downloadBlob) {
          setDownloadBlob(res.downloadBlob);
          setDownloadFilename(res.downloadFilename || `${tool.slug}-output`);
        } else if (res.downloadFilename) {
          const blob = new Blob([res.outputText], { type: res.downloadMime || 'text/plain;charset=utf-8' });
          setDownloadBlob(blob);
          setDownloadFilename(res.downloadFilename);
        } else if (res.outputText) {
          setDownloadBlob(new Blob([res.outputText], { type: 'text/plain;charset=utf-8' }));
          setDownloadFilename(`${tool.slug}-output.txt`);
        } else {
          setDownloadBlob(null);
          setDownloadFilename('');
        }
        setNotionPreview(null);
      } else if (tool.studio === 'notion') {
        const { runNotionTool } = await import('../engines/notionEngine');
        const res = await runNotionTool(tool.slug, {
          templateCategory,
          notionTitle,
          heading1,
          heading2,
          heading3,
          checklistItems,
          coverColor,
          coverSubtitle,
          todoItems,
          habits,
          monthName,
          plannerDate,
          timeSlots,
          plannerTasks,
          platform,
          contentTopic,
          resumeName,
          resumeRole,
          resumeSkills,
          resumeExperience,
          studySubjects,
          examDate,
          studyHours,
          monthlyIncome,
          currency,
          expensesText,
        });
        revokePreview();
        setOutputText(res.outputText);
        setMetrics(res.metrics || []);
        setSummary(res.summary);
        if (res.previewUrl && res.previewKind) {
          setPreviewUrl(res.previewUrl);
          setPreviewKind(res.previewKind);
        } else {
          setPreviewUrl(null);
          setPreviewKind(null);
        }
        if (res.previewBlocks && res.previewBlocks.length > 0) {
          setNotionPreview({
            title: res.previewTitle,
            subtitle: res.previewSubtitle,
            blocks: res.previewBlocks,
          });
        } else {
          setNotionPreview(null);
        }
        if (res.downloadBlob) {
          setDownloadBlob(res.downloadBlob);
          setDownloadFilename(res.downloadFilename || `${tool.slug}-output`);
        } else if (res.downloadFilename) {
          const blob = new Blob([res.outputText], { type: res.downloadMime || 'text/markdown;charset=utf-8' });
          setDownloadBlob(blob);
          setDownloadFilename(res.downloadFilename);
        } else {
          setDownloadBlob(null);
          setDownloadFilename('');
        }
      } else {
        const { runGifVideoTool } = await import('../engines/gifVideoEngine');
        const res = await runGifVideoTool(tool.slug, files, {
          width: gifWidth,
          height: gifHeight,
          fps: gifFps,
          startSec,
          endSec,
          topText,
          bottomText,
          speed,
          angle,
          cropMode,
          filter,
          loopCount,
          flipAxis,
        });
        revokePreview();
        setDownloadBlob(res.blob);
        setDownloadFilename(res.filename);
        setPreviewUrl(res.previewUrl);
        setPreviewKind(res.previewKind);
        setNotionPreview(null);
        setSummary(res.summary);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStartRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: mimeType });
        revokePreview();
        const url = URL.createObjectURL(blob);
        setDownloadBlob(blob);
        setDownloadFilename(`screen-recording-${Date.now()}.webm`);
        setPreviewUrl(url);
        setPreviewKind('video');
        setSummary(`Recording ready (${(blob.size / (1024 * 1024)).toFixed(2)} MB).`);
        setIsRecording(false);
        stream.getTracks().forEach((tr) => tr.stop());
      };
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (recorder.state !== 'inactive') recorder.stop();
      });
      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setError('Screen recording permission was canceled or is unavailable in this browser window.');
    }
  };

  const handleStopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleDownload = () => {
    if (!downloadBlob) return;
    const targetFilename = downloadFilename || `${tool.slug}-result`;
    const url = URL.createObjectURL(downloadBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = targetFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    trackToolEvent('file_downloaded', {
      tool_slug: tool.slug,
      tool_name: tool.name,
      studio: tool.studio,
      language: lang,
      filename: targetFilename,
    });
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard copy was blocked by the browser.');
    }
  };

  const handleRecordTtsAudio = async () => {
    if (!textInput.trim()) {
      setError('Enter text above before recording voice audio.');
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !navigator.mediaDevices?.getDisplayMedia) {
      setError('Browser version: Tab audio recording is unavailable in this browser. Live SpeechSynthesis playback remains available above.');
      return;
    }
    setError(null);
    setIsRecordingTts(true);
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      const audioTracks = displayStream.getAudioTracks();
      if (!audioTracks.length) {
        displayStream.getTracks().forEach((tr) => tr.stop());
        throw new Error('No tab audio track shared. Select "Also share tab audio" to capture speech.');
      }

      const audioStream = new MediaStream(audioTracks);
      const mimeCandidate = MediaRecorder.isTypeSupported('audio/mpeg')
        ? 'audio/mpeg'
        : MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(audioStream, { mimeType: mimeCandidate });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const stopped = new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mimeCandidate }));
      });

      const LOCALE_MAP: Partial<Record<LangCode, string>> = {
        en: 'en-US', hi: 'hi-IN', es: 'es-ES', pt: 'pt-BR', fr: 'fr-FR',
        de: 'de-DE', ar: 'ar-SA', id: 'id-ID', ja: 'ja-JP', ru: 'ru-RU',
        bn: 'bn-BD', ta: 'ta-IN', te: 'te-IN', mr: 'mr-IN', ur: 'ur-PK',
        pa: 'pa-IN', vi: 'vi-VN', th: 'th-TH', ko: 'ko-KR', tr: 'tr-TR',
        it: 'it-IT', nl: 'nl-NL', pl: 'pl-PL', uk: 'uk-UA', ro: 'ro-RO',
        cs: 'cs-CZ', hu: 'hu-HU', el: 'el-GR', he: 'he-IL', fa: 'fa-IR',
        sw: 'sw-KE', ne: 'ne-NP', si: 'si-LK', km: 'km-KH', ms: 'ms-MY', tl: 'fil-PH',
      };
      const utter = new SpeechSynthesisUtterance(textInput.trim());
      utter.lang = LOCALE_MAP[ttsLang] || 'en-US';
      utter.rate = ttsSpeed;
      utter.pitch = ttsVoice === 'deep-male' ? 0.78 : ttsVoice === 'warm-female' ? 1.15 : ttsVoice === 'bright-assistant' ? 1.22 : 1.0;

      window.speechSynthesis.cancel();
      recorder.start();

      await new Promise<void>((resolve) => {
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      });

      setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
        displayStream.getTracks().forEach((tr) => tr.stop());
      }, 250);

      const recordedBlob = await stopped;
      const ext = mimeCandidate.includes('mpeg') ? 'mp3' : 'webm';
      revokePreview();
      setDownloadBlob(recordedBlob);
      setDownloadFilename(`ai-tts-${ttsLang}.${ext}`);
      setPreviewUrl(URL.createObjectURL(recordedBlob));
      setPreviewKind('audio');
      setSummary(`Browser version (SpeechSynthesis + MediaRecorder): Recorded ${ext.toUpperCase()} audio clip (${(recordedBlob.size / 1024).toFixed(1)} KB).`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Browser version: Tab audio capture was declined or unsupported here. Play Voice works live without recording.',
      );
    } finally {
      setIsRecordingTts(false);
    }
  };

  const categoryMeta = getCategoryForTool(tool);
  const studioPath = buildLocalizedPath(categoryMeta.path, lang);
  const homePath = buildLocalizedPath('/', lang);
  const universalSpec = React.useMemo(() => getUniversalToolSpec(tool), [tool]);

  const accentBtn =
    tool.studio === 'pdf'
      ? 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white'
      : tool.studio === 'writing'
      ? 'bg-[#C9A227] hover:bg-[#B28D1C] text-[#0A1633]'
      : tool.studio === 'notion'
      ? 'bg-[#111111] hover:bg-[#27272A] text-white'
      : 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white';

  const iconBg =
    tool.studio === 'pdf'
      ? 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
      : tool.studio === 'writing'
      ? 'bg-[#C9A227]/15 text-[#9A7812]'
      : tool.studio === 'notion'
      ? 'bg-[#111111] text-white'
      : 'bg-[#7C3AED]/10 text-[#7C3AED]';

  const sameCategoryTools = getToolsByCategory(categoryMeta.id)
    .filter((item) => item.slug !== tool.slug)
    .slice(0, 4);
  const otherPool = STUDIO_TOOLS.filter(
    (item) => item.slug !== tool.slug && !sameCategoryTools.some((s) => s.slug === item.slug),
  );
  const seedShift = tool.slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const extraTools: StudioTool[] = [];
  if (otherPool.length) {
    extraTools.push(otherPool[seedShift % otherPool.length]);
    extraTools.push(otherPool[(seedShift + 17) % otherPool.length]);
  }
  const relatedTools = [...sameCategoryTools, ...extraTools].slice(0, 4);

  return (
    <main className="flex-1">
      {/* Sticky Top-Left Back Bar & Breadcrumb on EVERY tool page */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#0A1633]/12 shadow-2xs">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(studioPath)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to {categoryMeta.title}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(homePath)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#0A1633]/20 bg-[#FAF8F3] hover:bg-white text-[#0A1633] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          </div>

          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-xs text-[#0A1633]/65">
            <button type="button" onClick={() => onNavigate(homePath)} className="hover:text-[#0A1633] cursor-pointer">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <button type="button" onClick={() => onNavigate(studioPath)} className="hover:text-[#0A1633] cursor-pointer">
              {categoryMeta.title}
            </button>
            <ChevronRight className="w-3.5 h-3.5 opacity-50" />
            <span className="font-semibold text-[#0A1633] truncate max-w-[180px]">{localToolName}</span>
          </nav>
        </div>
      </div>

      {/* Compact Tool Header */}
      <section className="bg-[#0A1633] text-white border-b border-white/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-xs font-semibold text-white/75">
              Home &gt; {categoryMeta.title} &gt; {localToolName}
            </span>
            <span className="text-xs font-semibold text-[#E5C158]">{t.freeBadge}</span>
          </div>

          <div className="mt-4 flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/10 text-white flex items-center justify-center shrink-0">
              <ToolIcon name={tool.icon} className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                {seoMeta.h1}
              </h1>
              {seoContent.quickAnswer ? (
                <div
                  role="region"
                  aria-label="Quick Answer"
                  className="mt-3 rounded-xl bg-white/10 border border-[#C9A227]/45 p-3.5 sm:p-4 text-xs sm:text-sm text-white/95 leading-relaxed"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#E5C158] mb-1">
                    Quick Answer
                  </div>
                  <p>{seoContent.quickAnswer}</p>
                </div>
              ) : (
                <p className="mt-1.5 text-sm sm:text-base text-white/75">
                  {getLocalizedToolDesc(tool, lang)}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Tool Card */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* Slot A (Top Leaderboard): Above tool workspace, CLS-safe min-height when active */}
        <AdSlot variant="top-leaderboard" label={t.advertisement} />

        {tool.slug === 'emi-loan-calculator' ||
        tool.slug === 'home-loan-emi-calculator' ||
        tool.slug === 'car-loan-emi-calculator-global' ? (
          <Tier1LoanEmiTool lang={lang} />
        ) : tool.slug === 'sip-calculator' ? (
          <Tier1InvestmentSipTool lang={lang} />
        ) : tool.slug === 'salary-calculator' ? (
          <Tier1IncomeTaxTool lang={lang} mode="salary" />
        ) : tool.slug === 'gst-tax-calculator' ? (
          <Tier1IncomeTaxTool lang={lang} mode="vat" />
        ) : tool.slug === 'invoice-generator-global' ? (
          <Tier1InvoiceGeneratorTool lang={lang} />
        ) : tool.slug === 'salary-slip-generator' ? (
          <Tier1SalarySlipTool lang={lang} />
        ) : tool.slug === 'global-tax-id-checker' ? (
          <Tier1TaxIdCheckerTool lang={lang} />
        ) : tool.slug === 'freelance-rate-calculator' ? (
          <FreelanceRateCalculatorTool lang={lang} />
        ) : tool.slug === 'pdf-editor-online' || tool.slug === 'edit-pdf' ? (
          <PdfEditorOnlineTool />
        ) : tool.slug === 'merge-pdf' ? (
          <MergePdfTool />
        ) : tool.slug === 'split-pdf' ? (
          <SplitPdfTool />
        ) : tool.slug === 'compress-pdf' ? (
          <CompressPdfTool />
        ) : tool.slug === 'pdf-to-word' ? (
          <PdfToWordTool />
        ) : tool.slug === 'word-to-pdf' ? (
          <WordToPdfTool />
        ) : tool.slug === 'pdf-to-jpg' ? (
          <PdfToJpgTool />
        ) : tool.slug === 'jpg-to-pdf' ? (
          <JpgToPdfTool />
        ) : tool.slug === 'unlock-pdf' ? (
          <UnlockPdfTool />
        ) : tool.slug === 'protect-pdf' ? (
          <ProtectPdfTool />
        ) : tool.slug === 'pdf-merger-pro' ? (
          <PdfMergerProTool />
        ) : tool.slug === 'pdf-splitter-pro' ? (
          <PdfSplitterProTool />
        ) : tool.slug === 'pdf-compressor-pro' ? (
          <PdfCompressorProTool />
        ) : tool.slug === 'pdf-password-protector' ? (
          <PdfPasswordProtectorTool />
        ) : tool.slug === 'pdf-password-remover' ? (
          <PdfPasswordRemoverTool />
        ) : tool.slug === 'delete-pages' ? (
          <PdfPageDeleterTool />
        ) : tool.slug === 'rotate-pdf' ? (
          <PdfPageRotatorTool />
        ) : tool.slug === 'watermark-pdf' ? (
          <PdfWatermarkTool />
        ) : tool.slug === 'add-page-numbers' ? (
          <PdfPageNumberAdderTool />
        ) : tool.slug === 'pdf-metadata-editor' ? (
          <PdfMetadataEditorTool />
        ) : tool.slug === 'pdf-to-text' || tool.slug === 'pdf-to-txt-pro' ? (
          <PdfToTextExtractorTool />
        ) : tool.slug === 'pdf-to-docx-pro' ? (
          <PdfToWordConverterTool />
        ) : tool.slug === 'docx-to-pdf-pro' ? (
          <WordToPdfConverterTool />
        ) : tool.slug === 'xlsx-to-pdf-pro' ? (
          <ExcelToPdfConverterTool />
        ) : tool.slug === 'pdf-to-excel' || tool.slug === 'pdf-to-xlsx-pro' ? (
          <PdfToExcelConverterTool />
        ) : tool.slug === 'sign-pdf' ? (
          <PdfSignerTool />
        ) : tool.slug === 'pdf-form-filler' ? (
          <PdfFormFillerTool />
        ) : tool.slug === 'pdf-redactor' ? (
          <PdfRedactorTool />
        ) : tool.slug === 'pdf-cropper' ? (
          <PdfCropperTool />
        ) : tool.slug === 'pdf-unlocker-pro' ? (
          <PdfUnlockerProTool />
        ) : tool.slug === 'emi-calculator-pro' ? (
          <EmiCalculatorProTool />
        ) : tool.slug === 'age-calculator-exact' ? (
          <AgeCalculatorExactTool />
        ) : tool.slug === 'bmi-calculator-pro' ? (
          <BmiCalculatorProTool />
        ) : tool.slug === 'percentage-calculator-pro' ? (
          <PercentageCalculatorProTool />
        ) : tool.slug === 'loan-comparison' ? (
          <LoanComparisonCalculatorTool />
        ) : tool.slug === 'sip-calculator-pro' ? (
          <SipCalculatorProTool />
        ) : tool.slug === 'fd-calculator-pro' ? (
          <FdCalculatorProTool />
        ) : tool.slug === 'tax-calculator-india-pro' ? (
          <TaxCalculatorIndiaProTool />
        ) : tool.slug === 'discount-calculator-suite' ? (
          <DiscountCalculatorSuiteTool />
        ) : tool.slug === 'unit-converter-calculator' ? (
          <UnitConverterCalculatorTool />
        ) : tool.slug === 'compound-interest-calculator' ? (
          <CompoundInterestCalculatorTool />
        ) : tool.slug === 'simple-interest-calculator' ? (
          <SimpleInterestCalculatorTool />
        ) : tool.slug === 'gst-calculator-india-pro' ? (
          <GstCalculatorIndiaProTool />
        ) : tool.slug === 'salary-calculator-india-pro' ? (
          <SalaryCalculatorIndiaProTool />
        ) : tool.slug === 'retirement-calculator-pro' ? (
          <RetirementCalculatorProTool />
        ) : tool.slug === 'home-loan-calculator-pro' ? (
          <HomeLoanCalculatorProTool />
        ) : tool.slug === 'car-loan-calculator-pro' ? (
          <CarLoanCalculatorProTool />
        ) : tool.slug === 'pregnancy-due-date-calculator-pro' ? (
          <PregnancyDueDateProTool />
        ) : tool.slug === 'calorie-tdee-calculator-pro' ? (
          <CalorieTdeeCalculatorProTool />
        ) : tool.slug === 'date-difference-calculator' ? (
          <DateDifferenceCalculatorTool />
        ) : tool.slug === 'word-counter-pro' ? (
          <WordCounterProTool />
        ) : tool.slug === 'character-counter-pro' ? (
          <CharacterCounterProTool />
        ) : tool.slug === 'text-case-transformer' ? (
          <CaseConverterProTool />
        ) : tool.slug === 'lorem-ipsum-generator' ? (
          <Dev31LoremIpsumGeneratorTool />
        ) : tool.slug === 'reverse-text' ? (
          <TextReverserTool />
        ) : tool.slug === 'remove-duplicate-lines' ? (
          <RemoveDuplicateLinesTool />
        ) : tool.slug === 'remove-extra-spaces' ? (
          <RemoveExtraSpacesTool />
        ) : tool.slug === 'url-slug-generator' ? (
          <TextToSlugGeneratorTool />
        ) : tool.slug === 'secure-password-maker' ? (
          <PasswordGeneratorProTool />
        ) : tool.slug === 'random-name-generator-pro' ? (
          <RandomNameGeneratorProTool />
        ) : tool.slug === 'grammar-checker-basic' ? (
          <GrammarCheckerBasicTool />
        ) : tool.slug === 'text-similarity-checker' ? (
          <TextSimilarityCheckerTool />
        ) : tool.slug === 'extractive-text-summarizer' ? (
          <TextSummarizerProTool />
        ) : tool.slug === 'essay-rewriter-paraphraser' ? (
          <EssayRewriterParaphraserTool />
        ) : tool.slug === 'ai-pattern-heuristic-checker' ? (
          <AiDetectorBasicTool />
        ) : tool.slug === 'readability-grade-checker' ? (
          <ReadabilityCheckerProTool />
        ) : tool.slug === 'hashtag-generator-studio' ? (
          <HashtagGeneratorStudioTool />
        ) : tool.slug === 'youtube-title-generator' ? (
          <YouTubeTitleGeneratorTool />
        ) : tool.slug === 'seo-meta-description-maker' ? (
          <MetaDescriptionGeneratorProTool />
        ) : tool.slug === 'resume-bullet-generator' ? (
          <ResumeBulletGeneratorTool />
        ) : tool.slug === 'json-formatter-validator' ? (
          <JsonFormatterValidatorTool />
        ) : tool.slug === 'base64-encoder-decoder' ? (
          <Base64EncoderDecoderTool />
        ) : tool.slug === 'url-encoder-decoder' ? (
          <Dev23UrlEncoderDecoderTool />
        ) : tool.slug === 'html-entity-encoder' ? (
          <HtmlEntityEncoderTool />
        ) : tool.slug === 'regex-tester' ? (
          <RegexTesterTool />
        ) : tool.slug === 'jwt-decoder' ? (
          <JwtDecoderTool />
        ) : tool.slug === 'uuid-generator' ? (
          <UuidGeneratorTool />
        ) : tool.slug === 'hash-generator' ? (
          <HashGeneratorTool />
        ) : tool.slug === 'color-converter' ? (
          <ColorConverterTool />
        ) : tool.slug === 'timestamp-converter' ? (
          <TimestampConverterTool />
        ) : tool.slug === 'css-minifier' ? (
          <CssMinifierTool />
        ) : tool.slug === 'js-minifier' ? (
          <JsMinifierTool />
        ) : tool.slug === 'html-formatter' ? (
          <HtmlFormatterTool />
        ) : tool.slug === 'xml-formatter' ? (
          <XmlFormatterTool />
        ) : tool.slug === 'markdown-to-html' ? (
          <MarkdownToHtmlTool />
        ) : tool.slug === 'sql-formatter' ? (
          <SqlFormatterTool />
        ) : tool.slug === 'cron-expression-builder' ? (
          <CronExpressionTool />
        ) : tool.slug === 'password-strength-checker' ? (
          <PasswordStrengthCheckerTool />
        ) : tool.slug === 'qr-code-generator' ? (
          <Dev24QrCodeGeneratorTool />
        ) : tool.slug === 'barcode-generator' ? (
          <Dev24BarcodeGeneratorTool />
        ) : tool.slug === 'keyword-density-checker' ? (
          <Seo25KeywordDensityCheckerTool />
        ) : tool.slug === 'word-density-analyzer' ? (
          <WordDensityAnalyzerTool />
        ) : tool.slug === 'robots-txt-generator' ? (
          <RobotsTxtGeneratorTool />
        ) : tool.slug === 'sitemap-xml-generator' ? (
          <SitemapXmlGeneratorTool />
        ) : tool.slug === 'open-graph-preview' ? (
          <OpenGraphPreviewTool />
        ) : tool.slug === 'favicon-generator' ? (
          <FaviconGeneratorTool />
        ) : tool.slug === 'lorem-ipsum-advanced' ? (
          <LoremIpsumAdvancedTool />
        ) : tool.slug === 'random-number-generator' ? (
          <Seo25RandomNumberGeneratorTool />
        ) : tool.slug === 'coin-flip-dice-roller' ? (
          <CoinFlipDiceTool />
        ) : tool.slug === 'stopwatch-timer' ? (
          <StopwatchTimerTool />
        ) : tool.slug === 'video-metadata-viewer' ? (
          <VideoMetadataViewerTool />
        ) : tool.slug === 'video-thumbnail-extractor' ? (
          <VideoThumbnailExtractorTool />
        ) : tool.slug === 'video-to-gif-converter' ? (
          <VideoToGifConverterTool />
        ) : tool.slug === 'video-speed-changer' ? (
          <Media26VideoSpeedChangerTool />
        ) : tool.slug === 'audio-trimmer' ? (
          <AudioTrimmerTool />
        ) : tool.slug === 'audio-speed-pitch-changer' ? (
          <AudioSpeedPitchTool />
        ) : tool.slug === 'audio-volume-booster' ? (
          <AudioVolumeBoosterTool />
        ) : tool.slug === 'voice-recorder' ? (
          <Media26VoiceRecorderTool />
        ) : tool.slug === 'text-to-speech' ? (
          <Media26TextToSpeechTool />
        ) : tool.slug === 'audio-metadata-viewer' ? (
          <AudioMetadataViewerTool />
        ) : tool.slug === 'image-enlarger' ? (
          <ImageEnlargerTool />
        ) : tool.slug === 'image-blur-background' ? (
          <ImageBlurBackgroundTool />
        ) : tool.slug === 'image-border-radius' ? (
          <ImageBorderRadiusTool />
        ) : tool.slug === 'image-to-icon' ? (
          <ImageToIconTool />
        ) : tool.slug === 'image-color-palette' ? (
          <ImageColorPaletteTool />
        ) : tool.slug === 'image-average-color' ? (
          <ImageAverageColorTool />
        ) : tool.slug === 'image-dpi-checker' ? (
          <ImageDpiCheckerTool />
        ) : tool.slug === 'image-aspect-ratio-calculator' ? (
          <ImageAspectRatioCalculatorTool />
        ) : tool.slug === 'image-file-size-reducer' ? (
          <ImageFileSizeReducerTool />
        ) : tool.slug === 'image-format-info' ? (
          <ImageFormatInfoTool />
        ) : tool.slug === 'pdf-to-png' ? (
          <PdfToPngTool />
        ) : tool.slug === 'png-to-pdf' ? (
          <PngToPdfTool />
        ) : tool.slug === 'pdf-page-extractor' ? (
          <PdfPageExtractorTool />
        ) : tool.slug === 'pdf-reorder-pages' ? (
          <PdfReorderPagesTool />
        ) : tool.slug === 'pdf-add-signature-image' ? (
          <PdfAddSignatureImageTool />
        ) : tool.slug === 'pdf-add-text' ? (
          <PdfAddTextTool />
        ) : tool.slug === 'pdf-rotate-all' ? (
          <PdfRotateAllTool />
        ) : tool.slug === 'pdf-compress-advanced' ? (
          <PdfCompressAdvancedTool />
        ) : tool.slug === 'pdf-merge-selected' ? (
          <PdfMergeSelectedTool />
        ) : tool.slug === 'pdf-info-viewer' ? (
          <PdfInfoViewerTool />
        ) : tool.slug === 'emi-advanced' ? (
          <EmiAdvancedTool />
        ) : tool.slug === 'rd-calculator' ? (
          <RdCalculatorTool />
        ) : tool.slug === 'ppf-calculator' ? (
          <PpfCalculatorTool />
        ) : tool.slug === 'nps-calculator' ? (
          <NpsCalculatorTool />
        ) : tool.slug === 'mutual-fund-lumpsum' ? (
          <MutualFundLumpsumTool />
        ) : tool.slug === 'inflation-calculator' ? (
          <InflationCalculatorTool />
        ) : tool.slug === 'salary-tax-new-vs-old' ? (
          <SalaryTaxNewVsOldTool />
        ) : tool.slug === 'home-loan-emi-prepayment' ? (
          <HomeLoanPrepaymentTool />
        ) : tool.slug === 'car-emi-down-payment' ? (
          <CarEmiDownPaymentTool />
        ) : tool.slug === 'age-in-days-hours' ? (
          <AgeInDaysHoursTool />
        ) : tool.slug === 'paragraph-counter' ? (
          <ParagraphCounterTool />
        ) : tool.slug === 'sentence-counter' ? (
          <SentenceCounterTool />
        ) : tool.slug === 'reading-time-calculator' ? (
          <ReadingTimeCalculatorTool />
        ) : tool.slug === 'text-case-advanced' ? (
          <TextCaseAdvancedTool />
        ) : tool.slug === 'remove-duplicate-words' ? (
          <RemoveDuplicateWordsTool />
        ) : tool.slug === 'sort-lines-az' ? (
          <SortLinesTool />
        ) : tool.slug === 'reverse-paragraphs' ? (
          <ReverseParagraphsTool />
        ) : tool.slug === 'find-replace-text' ? (
          <FindReplaceTextTool />
        ) : tool.slug === 'text-cleaner' ? (
          <TextCleanerTool />
        ) : tool.slug === 'emoji-remover' ? (
          <EmojiRemoverTool />
        ) : tool.slug === 'json-to-csv' ? (
          <JsonToCsvTool />
        ) : tool.slug === 'csv-to-json' ? (
          <CsvToJsonTool />
        ) : tool.slug === 'xml-to-json' ? (
          <XmlToJsonTool />
        ) : tool.slug === 'json-to-xml' ? (
          <JsonToXmlTool />
        ) : tool.slug === 'html-to-markdown' ? (
          <HtmlToMarkdownTool />
        ) : tool.slug === 'css-formatter' ? (
          <CssFormatterTool />
        ) : tool.slug === 'js-formatter' ? (
          <JsFormatterTool />
        ) : tool.slug === 'sql-minifier' ? (
          <SqlMinifierTool />
        ) : tool.slug === 'jwt-encoder' ? (
          <JwtEncoderTool />
        ) : tool.slug === 'title-tag-checker' ? (
          <TitleTagCheckerTool />
        ) : tool.slug === 'meta-length-checker' ? (
          <MetaLengthCheckerTool />
        ) : tool.slug === 'keyword-suggestion' ? (
          <KeywordSuggestionTool />
        ) : tool.slug === 'url-slug-checker' ? (
          <UrlSlugCheckerTool />
        ) : tool.slug === 'heading-checker' ? (
          <HeadingCheckerTool />
        ) : tool.slug === 'image-alt-checker' ? (
          <ImageAltCheckerTool />
        ) : tool.slug === 'broken-link-checker' ? (
          <BrokenLinkCheckerTool />
        ) : tool.slug === 'sitemap-validator' ? (
          <SitemapValidatorTool />
        ) : tool.slug === 'page-speed-checklist' ? (
          <PageSpeedChecklistTool />
        ) : tool.slug === 'seo-score-calculator' ? (
          <SeoScoreCalculatorTool />
        ) : tool.slug === 'mp3-to-wav' ? (
          <Mp3ToWavTool />
        ) : tool.slug === 'wav-to-mp3' ? (
          <WavToMp3Tool />
        ) : tool.slug === 'image-to-base64' ? (
          <ImageToBase64Tool />
        ) : tool.slug === 'base64-to-image' ? (
          <Base64ToImageTool />
        ) : tool.slug === 'text-to-binary' ? (
          <TextToBinaryTool />
        ) : tool.slug === 'binary-to-text' ? (
          <BinaryToTextTool />
        ) : tool.slug === 'hex-to-rgb' ? (
          <HexToRgbTool />
        ) : tool.slug === 'rgb-to-hex' ? (
          <RgbToHexTool />
        ) : tool.slug === 'km-to-miles' ? (
          <KmToMilesTool />
        ) : tool.slug === 'kg-to-pounds' ? (
          <KgToPoundsTool />
        ) : tool.slug === 'invoice-generator' ? (
          <InvoiceGeneratorTool />
        ) : tool.slug === 'quotation-generator' ? (
          <QuotationGeneratorTool />
        ) : tool.slug === 'profit-margin-calculator' ? (
          <ProfitMarginCalculatorTool />
        ) : tool.slug === 'discount-calculator-advanced' ? (
          <DiscountCalculatorAdvancedTool />
        ) : tool.slug === 'gst-invoice-checker' ? (
          <GstInvoiceCheckerTool />
        ) : tool.slug === 'currency-converter-manual' ? (
          <CurrencyConverterManualTool />
        ) : tool.slug === 'loan-eligibility' ? (
          <LoanEligibilityTool />
        ) : tool.slug === 'break-even-calculator' ? (
          <BreakEvenCalculatorTool />
        ) : tool.slug === 'bmi-advanced' ? (
          <BmiAdvancedTool />
        ) : tool.slug === 'bmr-calculator' ? (
          <BmrCalculatorTool />
        ) : tool.slug === 'water-intake-calculator' ? (
          <WaterIntakeCalculatorTool />
        ) : tool.slug === 'ideal-weight-calculator' ? (
          <IdealWeightCalculatorTool />
        ) : tool.slug === 'heart-rate-zone' ? (
          <HeartRateZoneTool />
        ) : tool.slug === 'pregnancy-week-calculator' ? (
          <PregnancyWeekCalculatorTool />
        ) : tool.slug === 'ovulation-calculator' ? (
          <OvulationCalculatorTool />
        ) : tool.slug === 'sleep-cycle-calculator' ? (
          <SleepCycleCalculatorTool />
        ) : tool.slug === 'calorie-burn-calculator' ? (
          <CalorieBurnCalculatorTool />
        ) : tool.slug === 'step-to-km-converter' ? (
          <StepToKmConverterTool />
        ) : tool.slug === 'date-calculator' ? (
          <Date36DateCalculatorTool />
        ) : tool.slug === 'time-zone-converter' ? (
          <TimeZoneConverterTool />
        ) : tool.slug === 'countdown-timer' ? (
          <CountdownTimerTool />
        ) : tool.slug === 'age-calculator-advanced' ? (
          <AgeCalculatorAdvancedTool />
        ) : tool.slug === 'working-days-calculator' ? (
          <WorkingDaysCalculatorTool />
        ) : tool.slug === 'date-difference-weeks' ? (
          <DateDifferenceWeeksTool />
        ) : tool.slug === 'add-days-to-date' ? (
          <AddDaysToDateTool />
        ) : tool.slug === 'world-clock' ? (
          <WorldClockTool />
        ) : tool.slug === 'stopwatch-advanced' ? (
          <StopwatchAdvancedTool />
        ) : tool.slug === 'pomodoro-timer' ? (
          <PomodoroTimerTool />
        ) : tool.slug === 'random-name-picker' ? (
          <Fun37RandomNamePickerTool />
        ) : tool.slug === 'random-team-generator' ? (
          <RandomTeamGeneratorTool />
        ) : tool.slug === 'random-password-advanced' ? (
          <RandomPasswordAdvancedTool />
        ) : tool.slug === 'dice-roller-advanced' ? (
          <DiceRollerAdvancedTool />
        ) : tool.slug === 'coin-flip-history' ? (
          <CoinFlipHistoryTool />
        ) : tool.slug === 'lucky-number' ? (
          <LuckyNumberTool />
        ) : tool.slug === 'random-quote-generator' ? (
          <RandomQuoteGeneratorTool />
        ) : tool.slug === 'random-color-picker' ? (
          <RandomColorPickerTool />
        ) : tool.slug === 'spin-wheel' ? (
          <SpinWheelTool />
        ) : tool.slug === 'yes-no-decider' ? (
          <YesNoDeciderTool />
        ) : tool.slug === 'percentage-to-cgpa' ? (
          <PercentageToCgpaTool />
        ) : tool.slug === 'cgpa-to-percentage' ? (
          <CgpaToPercentageTool />
        ) : tool.slug === 'grade-calculator' ? (
          <GradeCalculatorTool />
        ) : tool.slug === 'gpa-calculator' ? (
          <GpaCalculatorTool />
        ) : tool.slug === 'marks-percentage' ? (
          <MarksPercentageTool />
        ) : tool.slug === 'study-timer' ? (
          <StudyTimerTool />
        ) : tool.slug === 'flashcard-maker' ? (
          <FlashcardMakerTool />
        ) : tool.slug === 'quiz-generator' ? (
          <QuizGeneratorTool />
        ) : tool.slug === 'essay-word-target' ? (
          <EssayWordTargetTool />
        ) : tool.slug === 'exam-countdown' ? (
          <ExamCountdownTool />
        ) : tool.slug === 'instagram-bio-generator' ? (
          <InstagramBioGeneratorTool />
        ) : tool.slug === 'youtube-description-generator' ? (
          <YoutubeDescriptionGeneratorTool />
        ) : tool.slug === 'linkedin-headline-generator' ? (
          <LinkedinHeadlineGeneratorTool />
        ) : tool.slug === 'twitter-bio-generator' ? (
          <TwitterBioGeneratorTool />
        ) : tool.slug === 'facebook-post-generator' ? (
          <FacebookPostGeneratorTool />
        ) : tool.slug === 'email-subject-generator' ? (
          <EmailSubjectGeneratorTool />
        ) : tool.slug === 'ad-copy-generator' ? (
          <AdCopyGeneratorTool />
        ) : tool.slug === 'slogan-generator' ? (
          <SloganGeneratorTool />
        ) : tool.slug === 'brand-name-generator' ? (
          <BrandNameGeneratorTool />
        ) : tool.slug === 'cta-generator' ? (
          <CtaGeneratorTool />
        ) : tool.slug === 'file-size-converter' ? (
          <FileSizeConverterTool />
        ) : tool.slug === 'file-name-renamer' ? (
          <FileNameRenamerTool />
        ) : tool.slug === 'text-file-merger' ? (
          <TextFileMergerTool />
        ) : tool.slug === 'zip-file-info' ? (
          <ZipFileInfoTool />
        ) : tool.slug === 'image-exif-remover' ? (
          <ImageExifRemoverTool />
        ) : tool.slug === 'pdf-password-checker' ? (
          <PdfPasswordCheckerTool />
        ) : tool.slug === 'file-hash-checker' ? (
          <FileHashCheckerTool />
        ) : tool.slug === 'duplicate-file-finder' ? (
          <DuplicateFileFinderTool />
        ) : tool.slug === 'bulk-rename-preview' ? (
          <BulkRenamePreviewTool />
        ) : tool.slug === 'file-extension-changer-guide' ? (
          <FileExtensionChangerGuideTool />
        ) : tool.slug === 'html-color-picker' ? (
          <HtmlColorPickerTool />
        ) : tool.slug === 'gradient-generator' ? (
          <GradientGeneratorTool />
        ) : tool.slug === 'box-shadow-generator' ? (
          <BoxShadowGeneratorTool />
        ) : tool.slug === 'border-radius-generator' ? (
          <BorderRadiusGeneratorTool />
        ) : tool.slug === 'css-button-generator' ? (
          <CssButtonGeneratorTool />
        ) : tool.slug === 'flexbox-playground' ? (
          <FlexboxPlaygroundTool />
        ) : tool.slug === 'grid-playground' ? (
          <GridPlaygroundTool />
        ) : tool.slug === 'meta-tag-generator' ? (
          <MetaTagGeneratorTool />
        ) : tool.slug === 'favicon-preview' ? (
          <FaviconPreviewTool />
        ) : tool.slug === 'open-graph-tag-generator' ? (
          <OpenGraphTagGeneratorTool />
        ) : tool.slug === 'percentage-calculator' ? (
          <Math42PercentageCalculatorTool />
        ) : tool.slug === 'fraction-calculator' ? (
          <FractionCalculatorTool />
        ) : tool.slug === 'square-cube-calculator' ? (
          <SquareCubeCalculatorTool />
        ) : tool.slug === 'prime-number-checker' ? (
          <PrimeNumberCheckerTool />
        ) : tool.slug === 'factorial-calculator' ? (
          <FactorialCalculatorTool />
        ) : tool.slug === 'lcm-hcf-calculator' ? (
          <LcmHcfCalculatorTool />
        ) : tool.slug === 'average-calculator' ? (
          <AverageCalculatorTool />
        ) : tool.slug === 'ratio-calculator' ? (
          <RatioCalculatorTool />
        ) : tool.slug === 'probability-calculator' ? (
          <ProbabilityCalculatorTool />
        ) : tool.slug === 'equation-solver' ? (
          <EquationSolverTool />
        ) : tool.slug === 'waist-to-hip-ratio' ? (
          <WaistToHipRatioTool />
        ) : tool.slug === 'body-fat-calculator' ? (
          <BodyFatCalculatorTool />
        ) : tool.slug === 'lean-body-mass' ? (
          <LeanBodyMassTool />
        ) : tool.slug === 'blood-pressure-checker' ? (
          <BloodPressureCheckerTool />
        ) : tool.slug === 'blood-sugar-converter' ? (
          <BloodSugarConverterTool />
        ) : tool.slug === 'protein-intake' ? (
          <ProteinIntakeTool />
        ) : tool.slug === 'daily-calorie-needs' ? (
          <DailyCalorieNeedsTool />
        ) : tool.slug === 'water-intake-advanced' ? (
          <WaterIntakeAdvancedTool />
        ) : tool.slug === 'sleep-debt-calculator' ? (
          <SleepDebtCalculatorTool />
        ) : tool.slug === 'heart-rate-max' ? (
          <HeartRateMaxTool />
        ) : tool.slug === 'credit-card-payoff' ? (
          <CreditCardPayoffTool />
        ) : tool.slug === 'net-worth-calculator' ? (
          <NetWorthCalculatorTool />
        ) : tool.slug === 'savings-goal' ? (
          <SavingsGoalTool />
        ) : tool.slug === 'car-affordability' ? (
          <CarAffordabilityTool />
        ) : tool.slug === 'rent-vs-buy' ? (
          <RentVsBuyTool />
        ) : tool.slug === 'stock-profit' ? (
          <StockProfitTool />
        ) : tool.slug === 'crypto-profit' ? (
          <CryptoProfitTool />
        ) : tool.slug === 'tip-calculator' ? (
          <Finance44TipCalculatorTool />
        ) : tool.slug === 'salary-hike' ? (
          <SalaryHikeTool />
        ) : tool.slug === 'epf-calculator' ? (
          <EpfCalculatorTool />
        ) : tool.slug === 'fuel-cost-calculator' ? (
          <FuelCostCalculatorTool />
        ) : tool.slug === 'electricity-bill-calculator' ? (
          <ElectricityBillCalculatorTool />
        ) : tool.slug === 'paint-calculator' ? (
          <PaintCalculatorTool />
        ) : tool.slug === 'tiles-calculator' ? (
          <TilesCalculatorTool />
        ) : tool.slug === 'curtain-calculator' ? (
          <CurtainCalculatorTool />
        ) : tool.slug === 'cooking-converter' ? (
          <CookingConverterTool />
        ) : tool.slug === 'shoe-size-converter' ? (
          <ShoeSizeConverterTool />
        ) : tool.slug === 'clothing-size-converter' ? (
          <ClothingSizeConverterTool />
        ) : tool.slug === 'countdown-advanced' ? (
          <CountdownAdvancedTool />
        ) : tool.slug === 'stopwatch-lap' ? (
          <StopwatchLapTool />
        ) : tool.slug === 'temperature-converter' ? (
          <Conv46TemperatureConverterTool />
        ) : tool.slug === 'speed-converter' ? (
          <SpeedConverterTool />
        ) : tool.slug === 'pressure-converter' ? (
          <PressureConverterTool />
        ) : tool.slug === 'energy-converter' ? (
          <EnergyConverterTool />
        ) : tool.slug === 'data-storage-converter' ? (
          <DataStorageConverterTool />
        ) : tool.slug === 'time-converter' ? (
          <Conv46TimeConverterTool />
        ) : tool.slug === 'angle-converter' ? (
          <AngleConverterTool />
        ) : tool.slug === 'area-converter' ? (
          <AreaConverterTool />
        ) : tool.slug === 'volume-converter' ? (
          <VolumeConverterTool />
        ) : tool.slug === 'weight-converter' ? (
          <Conv46WeightConverterTool />
        ) : tool.slug === 'remove-line-breaks' ? (
          <RemoveLineBreaksTool />
        ) : tool.slug === 'add-line-breaks' ? (
          <AddLineBreaksTool />
        ) : tool.slug === 'capitalize-each-word' ? (
          <CapitalizeEachWordTool />
        ) : tool.slug === 'text-to-list' ? (
          <TextToListTool />
        ) : tool.slug === 'list-to-text' ? (
          <ListToTextTool />
        ) : tool.slug === 'remove-html-tags' ? (
          <RemoveHtmlTagsTool />
        ) : tool.slug === 'extract-emails' ? (
          <ExtractEmailsTool />
        ) : tool.slug === 'extract-urls' ? (
          <ExtractUrlsTool />
        ) : tool.slug === 'extract-numbers' ? (
          <ExtractNumbersTool />
        ) : tool.slug === 'word-frequency' ? (
          <WordFrequencyTool />
        ) : tool.slug === 'qr-scanner' ? (
          <QrScannerTool />
        ) : tool.slug === 'barcode-scanner' ? (
          <BarcodeScannerTool />
        ) : tool.slug === 'morse-code-translator' ? (
          <MorseCodeTranslatorTool />
        ) : tool.slug === 'binary-to-decimal' ? (
          <BinaryToDecimalTool />
        ) : tool.slug === 'decimal-to-binary' ? (
          <DecimalToBinaryTool />
        ) : tool.slug === 'ai-text-humanizer' ? (
          <AiTextHumanizerTool />
        ) : tool.slug === 'ai-story-generator' ? (
          <AiStoryGeneratorTool />
        ) : tool.slug === 'ai-image-prompt-generator' ? (
          <AiImagePromptGeneratorTool />
        ) : tool.slug === 'ai-email-writer' ? (
          <AiEmailWriterTool />
        ) : tool.slug === 'ai-caption-generator' ? (
          <AiCaptionGeneratorTool />
        ) : tool.slug === 'whatsapp-status-maker' ? (
          <WhatsappStatusMakerTool />
        ) : tool.slug === 'whatsapp-status-saver-guide' ? (
          <WhatsappStatusSaverGuideTool />
        ) : tool.slug === 'youtube-thumbnail-downloader' ? (
          <YoutubeThumbnailDownloaderTool />
        ) : tool.slug === 'youtube-money-calculator' ? (
          <YoutubeMoneyCalculatorTool />
        ) : tool.slug === 'instagram-engagement-calculator' ? (
          <InstagramEngagementCalculatorTool />
        ) : tool.slug === 'instagram-bio-advanced' ? (
          <InstagramBioAdvancedTool />
        ) : tool.slug === 'tiktok-caption-generator' ? (
          <TiktokCaptionGeneratorTool />
        ) : tool.slug === 'ai-background-remover-advanced' ? (
          <AiBackgroundRemoverAdvancedTool />
        ) : tool.slug === 'photo-enhancer' ? (
          <PhotoEnhancerTool />
        ) : tool.slug === 'own-video-to-mp3' ? (
          <OwnVideoToMp3Tool />
        ) : tool.slug === 'voice-to-text' ? (
          <VoiceToTextTool />
        ) : tool.slug === 'plagiarism-checker-advanced' ? (
          <PlagiarismCheckerAdvancedTool />
        ) : tool.slug === 'essay-writer' ? (
          <EssayWriterTool />
        ) : tool.slug === 'cover-letter-writer' ? (
          <CoverLetterWriterTool />
        ) : tool.slug === 'love-calculator' ? (
          <High50LoveCalculatorTool />
        ) : tool.slug === 'age-horoscope' ? (
          <AgeHoroscopeTool />
        ) : tool.slug === 'resume-builder' ? (
          <ResumeBuilderTool />
        ) : tool.slug === 'business-name-generator' ? (
          <BusinessNameGeneratorTool />
        ) : tool.slug === 'slogan-advanced' ? (
          <SloganAdvancedTool />
        ) : tool.slug === 'youtube-tag-generator' ? (
          <YoutubeTagGeneratorTool />
        ) : tool.slug === 'invoice-advanced' ? (
          <InvoiceAdvancedTool />
        ) : tool.slug === 'salary-in-hand' ? (
          <SalaryInHandTool />
        ) : tool.slug === 'random-dare-generator' ? (
          <RandomDareGeneratorTool />
        ) : tool.slug === 'baby-name-generator' ? (
          <High51BabyNameGeneratorTool />
        ) : tool.slug === 'future-baby-predictor' ? (
          <FutureBabyPredictorTool />
        ) : tool.slug === 'hevc-to-mp4-converter' ? (
          <HevcToMp4ConverterTool />
        ) : tool.slug === 'instagram-reel-saver-guide' ? (
          <InstagramReelSaverGuideTool />
        ) : tool.slug === 'facebook-video-saver-guide' ? (
          <FacebookVideoSaverGuideTool />
        ) : tool.slug === 'video-downloader-guide' ? (
          <VideoDownloaderGuideTool />
        ) : tool.slug === 'ai-hashtag-generator' ? (
          <AiHashtagGeneratorTool />
        ) : tool.slug === 'youtube-channel-name-generator' ? (
          <YoutubeChannelNameGeneratorTool />
        ) : tool.slug === 'video-compressor' ? (
          <VideoCompressorTool />
        ) : tool.slug === 'video-trimmer' ? (
          <VideoTrimmerTool />
        ) : tool.slug === 'mov-to-mp4' || tool.slug === 'webm-to-mp4' ? (
          <VideoConverterTool defaultFormat="mp4" />
        ) : tool.slug === 'mp4-to-mov' ? (
          <VideoConverterTool defaultFormat="mov" />
        ) : tool.slug === 'mov-to-webm' ? (
          <VideoConverterTool defaultFormat="webm" />
        ) : tool.slug === 'video-to-mp3' ? (
          <VideoToMp3Tool />
        ) : tool.slug === 'resize-video-reels' ? (
          <VideoResizerTool />
        ) : tool.slug === 'add-subtitles-to-video' ? (
          <AddSubtitlesVideoTool />
        ) : tool.slug === 'video-merger' ? (
          <VideoMergerTool />
        ) : tool.slug === 'gif-maker' || tool.slug === 'video-to-gif' || tool.slug === 'mp4-to-gif' ? (
          <VideoGifMakerTool />
        ) : tool.slug === 'video-speed-changer' ? (
          <VideoSpeedChangerTool />
        ) : tool.slug === 'video-cropper' ? (
          <VideoWatermarkRemoverTool />
        ) : tool.slug === 'audio-cutter' ? (
          <Mp3CutterTool />
        ) : tool.slug === 'm4a-to-wav' ||
          tool.slug === 'flac-to-wav' ||
          tool.slug === 'ogg-to-wav' ? (
          <AudioConverterTool defaultFormat="wav" />
        ) : tool.slug === 'ogg-to-mp3' ||
          tool.slug === 'm4a-to-mp3' ||
          tool.slug === 'aac-to-mp3' ||
          tool.slug === 'flac-to-mp3' ||
          tool.slug === 'amr-to-mp3' ? (
          <AudioConverterTool defaultFormat="mp3" />
        ) : tool.slug === 'mp3-to-ogg' ||
          tool.slug === 'wav-to-ogg' ||
          tool.slug === 'wav-to-ogg-pro' ? (
          <AudioConverterTool defaultFormat="ogg" />
        ) : tool.slug === 'audio-merger' ? (
          <AudioMergerTool />
        ) : tool.slug === 'voice-recorder' ? (
          <VoiceRecorderTool />
        ) : tool.slug === 'text-to-speech' || tool.slug === 'text-to-speech-40-langs' ? (
          <TextToSpeechTool />
        ) : tool.slug === 'paraphrase-tool' ||
          tool.slug === 'paraphraser-rewriter' ||
          tool.slug === 'sentence-rewriter' ||
          tool.slug === 'paragraph-rewriter' ||
          tool.slug === 'article-rewriter' ? (
          <ParaphraseTool />
        ) : tool.slug === 'grammar-checker' ? (
          <GrammarCheckerTool />
        ) : tool.slug === 'plagiarism-checker' ? (
          <PlagiarismCheckerTool />
        ) : tool.slug === 'ai-content-detector' ||
          tool.slug === 'ai-detector' ||
          tool.slug === 'ai-detector-estimate' ? (
          <AiContentDetectorTool />
        ) : tool.slug === 'ai-humanizer' ? (
          <AiHumanizerTool />
        ) : tool.slug === 'resume-builder-pro' ||
          tool.slug === 'resume-maker-canva' ||
          tool.slug === 'resume-template-maker' ? (
          <ResumeBuilderProTool />
        ) : tool.slug === 'invoice-generator-pro-gst' ? (
          <InvoiceGeneratorProTool />
        ) : tool.slug === 'ai-image-generator' ? (
          <AiImageGeneratorTool />
        ) : tool.slug === 'image-upscaler-pro' || tool.slug === 'image-upscaler' ? (
          <ImageUpscalerProTool />
        ) : tool.slug === 'background-remover' ? (
          <BackgroundRemoverTool />
        ) : tool.slug === 'passport-photo-maker' ? (
          <PassportPhotoMakerTool />
        ) : tool.slug === 'image-compressor' ? (
          <ImageCompressorTool />
        ) : tool.slug === 'image-resizer' ? (
          <ImageResizerTool />
        ) : tool.slug === 'image-converter' ? (
          <ImageConverterTool />
        ) : tool.slug === 'image-cropper' ? (
          <ImageCropperTool />
        ) : tool.slug === 'photo-editor' || tool.slug === 'photo-enhancer' ? (
          <PhotoEditorTool />
        ) : tool.slug === 'watermark-remover' || tool.slug === 'object-eraser' ? (
          <WatermarkRemoverTool />
        ) : tool.slug === 'thumbnail-maker-pro' ? (
          <ThumbnailMakerProTool />
        ) : tool.slug === 'hashtag-generator-pro' || tool.slug === 'hashtag-generator' ? (
          <HashtagGeneratorProTool />
        ) : tool.slug === 'youtube-thumbnail-maker-pro' ? (
          <YoutubeThumbnailMakerProTool />
        ) : tool.slug === 'instagram-bio-generator-pro' || tool.slug === 'instagram-bio-generator' ? (
          <InstagramBioProTool />
        ) : tool.slug === 'password-strength-pro' ? (
          <PasswordStrengthProTool />
        ) : tool.slug === 'ip-lookup' ? (
          <IpLookupTool />
        ) : tool.slug === 'internet-speed-test' ? (
          <InternetSpeedTestTool />
        ) : tool.slug === 'business-name-pro' || tool.slug === 'business-name-generator' ? (
          <BusinessNameProTool />
        ) : tool.slug === 'ai-chat-assistant' ? (
          <AiChatAssistantTool />
        ) : tool.slug === 'study-helper-pro' ? (
          <StudyHelperProTool />
        ) : tool.slug === 'business-idea-generator-pro' || tool.slug === 'ai-business-idea-generator' ? (
          <BusinessIdeaProTool />
        ) : tool.slug === 'youtube-video-ideas-pro' ? (
          <YoutubeVideoIdeasProTool />
        ) : tool.slug === 'instagram-caption-generator-pro' ||
          tool.slug === 'instagram-caption-generator' ? (
          <InstagramCaptionProTool />
        ) : tool.slug === 'unit-converter' ? (
          <UnitConverterTool />
        ) : tool.slug === 'currency-converter' ||
          tool.slug === 'currency-price-converter-global' ? (
          <CurrencyConverterTool />
        ) : tool.slug === 'temperature-converter-global' ? (
          <TemperatureConverterTool />
        ) : tool.slug === 'length-converter' ? (
          <LengthConverterTool />
        ) : tool.slug === 'weight-converter' ? (
          <WeightConverterTool />
        ) : tool.slug === 'time-converter' ? (
          <TimeConverterTool />
        ) : tool.slug === 'date-calculator' ? (
          <DateCalculatorTool />
        ) : tool.slug === 'age-calculator' ? (
          <AgeCalculatorTool />
        ) : tool.slug === 'bmi-calculator' ? (
          <BmiCalculatorTool />
        ) : tool.slug === 'bike-loan-emi-calculator' ? (
          <EmiCalculatorTool />
        ) : tool.slug === 'qr-code-generator' ? (
          <QrCodeGeneratorTool />
        ) : tool.slug === 'qr-code-scanner' ? (
          <QrCodeScannerTool />
        ) : tool.slug === 'barcode-generator' ? (
          <BarcodeGeneratorTool />
        ) : tool.slug === 'json-formatter' ? (
          <JsonFormatterTool />
        ) : tool.slug === 'base64-encoder-decoder' ? (
          <Base64Tool />
        ) : tool.slug === 'url-encoder' ? (
          <UrlEncoderDecoderTool defaultMode="encode" />
        ) : tool.slug === 'url-decoder' ? (
          <UrlEncoderDecoderTool defaultMode="decode" />
        ) : tool.slug === 'password-generator' ? (
          <PasswordGeneratorTool />
        ) : tool.slug === 'word-counter' ? (
          <WordCounterTool />
        ) : tool.slug === 'character-counter' || tool.slug === 'twitter-character-counter' ? (
          <CharacterCounterTool />
        ) : tool.slug === 'case-converter' ? (
          <CaseConverterTool />
        ) : tool.slug === 'seo-title-generator' ? (
          <SeoTitleGeneratorTool />
        ) : tool.slug === 'meta-description-generator' || tool.slug === 'meta-tag-generator' ? (
          <MetaDescriptionGeneratorTool />
        ) : tool.slug === 'keyword-density-checker' ? (
          <KeywordDensityCheckerTool />
        ) : tool.slug === 'readability-checker' ? (
          <ReadabilityCheckerTool />
        ) : tool.slug === 'summarizer' || tool.slug === 'text-summarizer' ? (
          <SummarizerTool />
        ) : tool.slug === 'translator-pro' || tool.slug === 'global-language-translator' ? (
          <TranslatorTool />
        ) : tool.slug === 'love-calculator' ? (
          <LoveCalculatorTool />
        ) : tool.slug === 'birthday-countdown' ? (
          <BirthdayCountdownTool />
        ) : tool.slug === 'random-name-picker' ? (
          <RandomNamePickerTool />
        ) : tool.slug === 'random-number-generator' ? (
          <RandomNumberGeneratorTool />
        ) : tool.slug === 'random-name-number-picker' ? (
          <RandomNameAndNumberHubTool />
        ) : tool.slug === 'dice-roller' ? (
          <DiceRollerTool />
        ) : tool.slug === 'coin-flip' ? (
          <CoinFlipTool />
        ) : tool.slug === 'coin-toss-dice-roller' ? (
          <CoinAndDiceHubTool />
        ) : tool.slug === 'baby-name-generator' ? (
          <BabyNameGeneratorTool />
        ) : tool.slug === 'pet-name-generator' ? (
          <PetNameGeneratorTool />
        ) : tool.slug === 'fd-calculator' ? (
          <FdCalculatorTool />
        ) : tool.slug === 'percentage-calculator' ? (
          <PercentageCalculatorTool />
        ) : tool.slug === 'discount-calculator-pro' || tool.slug === 'gst-discount-calculator' ? (
          <DiscountCalculatorTool />
        ) : tool.slug === 'income-tax-calculator' ? (
          <IncomeTaxIndiaTool />
        ) : tool.slug === 'tip-calculator-global' || tool.slug === 'split-bill-calculator' ? (
          <TipCalculatorTool />
        ) : tool.slug === 'calorie-calculator' ? (
          <CalorieCalculatorTool />
        ) : tool.slug === 'pregnancy-due-date-calculator' ? (
          <PregnancyDueDateTool />
        ) : tool.slug === 'image-rotator' ? (
          <ImageRotatorTool />
        ) : tool.slug === 'image-flipper' ? (
          <ImageFlipperTool />
        ) : tool.slug === 'image-sharpener' ? (
          <ImageSharpenerTool />
        ) : tool.slug === 'image-blur' ? (
          <ImageBlurTool />
        ) : tool.slug === 'image-grayscale' ? (
          <ImageGrayscaleTool />
        ) : tool.slug === 'image-sepia' ? (
          <ImageSepiaTool />
        ) : tool.slug === 'image-brightness-contrast' ? (
          <ImageBrightnessContrastTool />
        ) : tool.slug === 'image-border-frame' ? (
          <ImageBorderFrameTool />
        ) : tool.slug === 'image-round-corner' ? (
          <ImageRoundCornerTool />
        ) : tool.slug === 'meme-generator' || tool.slug === 'meme-generator-pro' ? (
          <MemeGeneratorTool />
        ) : tool.slug === 'image-watermark' ? (
          <ImageWatermarkTool />
        ) : tool.slug === 'image-opacity' ? (
          <ImageOpacityTool />
        ) : tool.slug === 'image-hue-saturation' ? (
          <ImageHueSaturationTool />
        ) : tool.slug === 'image-invert-colors' ? (
          <ImageInvertColorsTool />
        ) : tool.slug === 'image-pixelate' ? (
          <ImagePixelateTool />
        ) : tool.slug === 'image-vignette' ? (
          <ImageVignetteTool />
        ) : tool.slug === 'image-color-picker' ? (
          <ImageColorPickerTool />
        ) : tool.slug === 'image-exif-viewer' ? (
          <ImageExifViewerTool />
        ) : tool.slug === 'image-dpi-changer' ? (
          <ImageDpiChangerTool />
        ) : tool.slug === 'image-aspect-ratio-crop' ? (
          <ImageAspectRatioCropTool />
        ) : tool.slug === 'image-splitter' ? (
          <ImageSplitterTool />
        ) : tool.slug === 'image-collage-maker' ? (
          <ImageCollageMakerTool />
        ) : tool.slug === 'image-add-text' ? (
          <ImageAddTextTool />
        ) : tool.slug === 'image-sticker-overlay' ? (
          <ImageStickerOverlayTool />
        ) : tool.slug === 'background-changer' ? (
          <ImageBackgroundColorChangerTool />
        ) : tool.slug === 'image-noise-remover' ? (
          <ImageNoiseRemoverTool />
        ) : tool.slug === 'image-mirror-advanced' ? (
          <ImageMirrorAdvancedTool />
        ) : tool.slug === 'image-tilt-shift' ? (
          <ImageTiltShiftTool />
        ) : tool.slug === 'image-duotone' ? (
          <ImageDuotoneTool />
        ) : tool.slug === 'image-posterize' ? (
          <ImagePosterizeTool />
        ) : tool.slug === 'image-solarize' ? (
          <ImageSolarizeTool />
        ) : tool.slug === 'image-emboss' ? (
          <ImageEmbossTool />
        ) : tool.slug === 'image-edge-detector' ? (
          <ImageEdgeDetectorTool />
        ) : tool.slug === 'image-mosaic' ? (
          <ImageMosaicTool />
        ) : tool.slug === 'image-kaleidoscope' ? (
          <ImageKaleidoscopeTool />
        ) : tool.slug === 'image-glitch' ? (
          <ImageGlitchTool />
        ) : tool.slug === 'image-bw-film' ? (
          <ImageBlackWhiteFilmTool />
        ) : tool.slug === 'image-vintage-retro' ? (
          <ImageVintageRetroTool />
        ) : tool.slug === 'image-hdr-effect' ? (
          <ImageHdrEffectTool />
        ) : tool.slug === 'image-cartoon-effect' ? (
          <ImageCartoonEffectTool />
        ) : tool.slug === 'image-oil-painting' ? (
          <ImageOilPaintingTool />
        ) : tool.slug === 'image-pencil-sketch' ? (
          <ImagePencilSketchTool />
        ) : tool.slug === 'image-watercolor' ? (
          <ImageWatercolorTool />
        ) : tool.slug === 'image-pop-art' ? (
          <ImagePopArtTool />
        ) : tool.slug === 'image-neon-glow' ? (
          <ImageNeonGlowTool />
        ) : tool.slug === 'image-heatmap-thermal' ? (
          <ImageHeatmapThermalTool />
        ) : tool.slug === 'youtube-thumbnail-maker' ? (
          <YouTubeThumbnailCanvasTool />
        ) : tool.slug === 'instagram-post-resizer' ? (
          <InstagramPostResizerTool />
        ) : tool.slug === 'instagram-story-resizer' ? (
          <InstagramStoryResizerTool />
        ) : tool.slug === 'facebook-cover-maker' ? (
          <FacebookCoverMakerTool />
        ) : tool.slug === 'whatsapp-dp-maker' ? (
          <WhatsAppDpMakerTool />
        ) : tool.slug === 'passport-photo-sheet-maker' ? (
          <PassportPhotoSheetTool />
        ) : tool.slug === 'signature-maker' ? (
          <SignatureMakerTool />
        ) : tool.slug === 'image-to-pdf' ? (
          <ImageToPdfCanvasTool />
        ) : tool.slug === 'pdf-to-jpg-canvas' ? (
          <PdfToJpgCanvasTool />
        ) : tool.slug === 'jpg-to-png' ? (
          <JpgToPngCanvasTool />
        ) : universalSpec ? (
          <UniversalToolRunner tool={tool} spec={universalSpec} />
        ) : (
        <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-6 sm:p-8 space-y-6">
          {/* SCREEN RECORDER MODE */}
          {tool.inputMode === 'recorder' && (
            <div className="text-center py-8 px-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 space-y-5">
              <div className={`w-14 h-14 mx-auto rounded-xl flex items-center justify-center ${iconBg}`}>
                <ToolIcon name={tool.icon} className="w-7 h-7" />
              </div>
              <p className="text-sm text-[#0A1633]/75 max-w-md mx-auto">
                Click Start Recording to select a screen, window, or browser tab. Recording stays 100% in your browser memory.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm cursor-pointer transition-colors ${accentBtn}`}
                  >
                    <Play className="w-4 h-4" />
                    <span>Start Recording</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm bg-red-600 hover:bg-red-700 text-white cursor-pointer transition-colors"
                  >
                    <Square className="w-4 h-4" />
                    <span>Stop Recording</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* FILE UPLOAD MODE (PDF & GIF/VIDEO) */}
          {(tool.inputMode === 'file' || tool.inputMode === 'files') && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={tool.accept}
                multiple={Boolean(tool.multiple)}
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilesSelected(e.dataTransfer.files);
                }}
                className={`rounded-xl border-2 border-dashed p-8 sm:p-10 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-[#C9A227] bg-[#FAF8F3]'
                    : 'border-[#0A1633]/20 bg-[#FAF8F3]/60 hover:border-[#0A1633]/40'
                }`}
              >
                <div className={`w-12 h-12 mx-auto rounded-xl flex items-center justify-center ${iconBg}`}>
                  <Upload className="w-6 h-6" />
                </div>
                <p className="mt-4 font-display font-bold text-base text-[#0A1633]">
                  {t.uploadTitle}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/60">{t.uploadSubtitle}</p>
                <span className="mt-4 inline-block px-5 py-2.5 rounded-lg bg-[#0A1633] text-white text-xs sm:text-sm font-semibold">
                  {t.browseFiles}
                </span>
              </div>

              {files.length > 0 && (
                <div className="mt-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/70 mb-2">
                    <span>
                      {t.selectedFiles} ({files.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-[#0A1633]/60 hover:text-[#0A1633] cursor-pointer"
                    >
                      {t.resetButton}
                    </button>
                  </div>
                  <ul className="space-y-1.5 text-sm text-[#0A1633]">
                    {files.map((f, idx) => (
                      <li key={`${f.name}-${idx}`} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{f.name}</span>
                        <span className="text-xs text-[#0A1633]/55 tabular-nums shrink-0">
                          {(f.size / 1024).toFixed(1)} KB
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Contextual PDF / Media Options */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(tool.slug === 'rotate-pdf' || tool.slug === 'video-rotator' || tool.slug === 'gif-rotate') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Rotation Angle</span>
                    <select
                      value={angle}
                      onChange={(e) => setAngle(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value={90}>90° Clockwise</option>
                      <option value={180}>180° Flip</option>
                      <option value={270}>270° Counter-Clockwise</option>
                    </select>
                  </label>
                )}

                {tool.slug === 'gif-flip' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Flip Direction</span>
                    <select
                      value={flipAxis}
                      onChange={(e) => setFlipAxis(e.target.value as 'horizontal' | 'vertical')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="horizontal">Horizontal Mirror (Left ↔ Right)</option>
                      <option value="vertical">Vertical Flip (Top ↕ Bottom)</option>
                    </select>
                  </label>
                )}

                {tool.slug === 'gif-loop-counter' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">GIF Loop Count</span>
                    <select
                      value={loopCount}
                      onChange={(e) => setLoopCount(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value={0}>Infinite Loop (Default)</option>
                      <option value={1}>Play 1 Time (Stop after 1)</option>
                      <option value={2}>Repeat 2 Times</option>
                      <option value={3}>Repeat 3 Times</option>
                      <option value={5}>Repeat 5 Times</option>
                      <option value={10}>Repeat 10 Times</option>
                    </select>
                  </label>
                )}

                {(tool.slug === 'delete-pages' || tool.slug === 'extract-pages') && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Page Numbers (e.g. 1, 3-5)</span>
                    <input
                      type="text"
                      value={pageSpec}
                      onChange={(e) => setPageSpec(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      placeholder="1, 2-3"
                    />
                  </label>
                )}

                {(tool.slug === 'edit-pdf' || tool.slug === 'protect-pdf') && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      {tool.slug === 'edit-pdf' ? 'Text Note to Add' : 'Protection Stamp / Access Label'}
                    </span>
                    <input
                      type="text"
                      value={textOverlay}
                      onChange={(e) => setTextOverlay(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                )}

                {(tool.slug === 'watermark-pdf' || tool.slug === 'add-watermark-bulk') && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Watermark Text</span>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                )}

                {tool.slug === 'add-header-footer' && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Header Text (Top)</span>
                      <input
                        type="text"
                        value={headerText}
                        onChange={(e) => setHeaderText(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Footer Text (Bottom)</span>
                      <input
                        type="text"
                        value={footerText}
                        onChange={(e) => setFooterText(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  </>
                )}

                {tool.slug === 'split-pdf-by-pages' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Pages per Split File</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={splitPagesPerPart}
                      onChange={(e) => setSplitPagesPerPart(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                )}

                {tool.slug === 'split-pdf-by-size' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Max Size per Part (KB)</span>
                    <input
                      type="number"
                      min={50}
                      max={50000}
                      step={50}
                      value={maxSizeKb}
                      onChange={(e) => setMaxSizeKb(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                )}

                {tool.slug === 'html-to-pdf' && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Or Paste HTML Markup Directly</span>
                    <textarea
                      rows={5}
                      value={htmlMarkup}
                      onChange={(e) => setHtmlMarkup(e.target.value)}
                      placeholder="<h1>Document Title</h1><p>Paste HTML here instead of uploading a file...</p>"
                      className="mt-1.5 w-full p-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-mono"
                    />
                  </label>
                )}

                {tool.slug === 'sign-pdf' && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Signature Name</span>
                    <input
                      type="text"
                      value={signatureText}
                      onChange={(e) => setSignatureText(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                )}

                {tool.slug === 'add-page-numbers' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Position</span>
                    <select
                      value={pageNumberPos}
                      onChange={(e) => setPageNumberPos(e.target.value as 'bottom-center' | 'bottom-right' | 'top-right')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="bottom-center">Bottom Center</option>
                      <option value="bottom-right">Bottom Right</option>
                      <option value="top-right">Top Right</option>
                    </select>
                  </label>
                )}

                {(tool.slug === 'video-to-gif' ||
                  tool.slug === 'mp4-to-gif' ||
                  tool.slug === 'video-trimmer' ||
                  tool.slug === 'audio-cutter' ||
                  tool.slug === 'gif-boomerang') && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Start Time (seconds)</span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={startSec}
                        onChange={(e) => setStartSec(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">End Time (seconds)</span>
                      <input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={endSec}
                        onChange={(e) => setEndSec(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                  </>
                )}

                {(tool.slug === 'video-to-gif' ||
                  tool.slug === 'mp4-to-gif' ||
                  tool.slug === 'gif-maker' ||
                  tool.slug === 'gif-boomerang') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Frame Rate (FPS)</span>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={gifFps}
                      onChange={(e) => setGifFps(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                )}

                {tool.slug === 'gif-resize' && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Target Width (px)</span>
                      <input
                        type="number"
                        min={64}
                        max={800}
                        value={gifWidth}
                        onChange={(e) => setGifWidth(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Target Height (px)</span>
                      <input
                        type="number"
                        min={64}
                        max={800}
                        value={gifHeight}
                        onChange={(e) => setGifHeight(Number(e.target.value))}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                      />
                    </label>
                  </>
                )}

                {(tool.slug === 'gif-crop' || tool.slug === 'video-cropper') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Crop Aspect</span>
                    <select
                      value={cropMode}
                      onChange={(e) => setCropMode(e.target.value as 'square' | 'landscape' | 'portrait')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="square">Square (1:1)</option>
                      <option value="landscape">Widescreen (16:9)</option>
                      <option value="portrait">Vertical (9:16)</option>
                    </select>
                  </label>
                )}

                {tool.slug === 'gif-editor' && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Color Style</span>
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value as 'none' | 'grayscale' | 'bright' | 'contrast' | 'warm')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="contrast">High Contrast</option>
                      <option value="bright">Brighter</option>
                      <option value="warm">Warm Vintage</option>
                      <option value="grayscale">Black & White</option>
                      <option value="none">Original</option>
                    </select>
                  </label>
                )}

                {(tool.slug === 'gif-speed-changer' || tool.slug === 'video-speed-changer') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Playback Speed ({speed}x)</span>
                    <input
                      type="range"
                      min={0.25}
                      max={3}
                      step={0.25}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="mt-2 w-full accent-[#7C3AED]"
                    />
                  </label>
                )}

                {(tool.slug === 'meme-generator' || tool.slug === 'add-text-to-gif') && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Top Caption</span>
                      <input
                        type="text"
                        value={topText}
                        onChange={(e) => setTopText(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Bottom Caption</span>
                      <input
                        type="text"
                        value={bottomText}
                        onChange={(e) => setBottomText(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  </>
                )}

                {(tool.slug === 'video-to-webp' || tool.slug === 'video-to-jpg') && (
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Capture Timestamp (seconds)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={startSec}
                      onChange={(e) => setStartSec(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                )}

                {tool.slug === 'background-remover' && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">AI Person Segmentation Quality</span>
                      <select
                        value={bgMode}
                        onChange={(e) => setBgMode(e.target.value as BgRemovalMode)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      >
                        <option value="standard">AI Person Segmentation (ISNet Standard + 2px Feather)</option>
                        <option value="refine">HD Refine Edges (ISNet FP16 + 3px Hair Smoothing)</option>
                      </select>
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Sensitivity / Edge Trim ({bgSensitivity}%)</span>
                      <input
                        type="range"
                        min={15}
                        max={85}
                        value={bgSensitivity}
                        onChange={(e) => setBgSensitivity(Number(e.target.value))}
                        className="mt-2.5 w-full accent-[#7C3AED]"
                      />
                    </label>
                  </>
                )}

                {tool.slug === 'image-upscaler' && (
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      Browser 2x Canvas Upscale + Edge Sharpening ({sharpenAmount}%)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={sharpenAmount}
                      onChange={(e) => setSharpenAmount(Number(e.target.value))}
                      className="mt-2 w-full accent-[#7C3AED]"
                    />
                  </label>
                )}

                {tool.slug === 'ai-profile-picture-maker' && (
                  <div className="sm:col-span-2">
                    <span className="block text-sm font-semibold text-[#0A1633] mb-2">
                      Choose 1 of 6 Browser Avatar Styles
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {(
                        [
                          { id: 'cartoon', label: 'Cartoon' },
                          { id: 'sketch', label: 'Sketch' },
                          { id: 'oil-painting', label: 'Oil Painting' },
                          { id: 'black-white', label: 'Black & White' },
                          { id: 'neon', label: 'Neon' },
                          { id: 'vintage', label: 'Vintage' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setAvatarStyle(st.id)}
                          className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
                            avatarStyle === st.id
                              ? 'bg-[#7C3AED] text-white border-[#7C3AED]'
                              : 'bg-white text-[#0A1633] border-[#0A1633]/15 hover:border-[#7C3AED]/45'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {tool.slug === 'passport-photo-maker' && (
                  <>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Passport Print Dimensions</span>
                      <select
                        value={passportPreset}
                        onChange={(e) => setPassportPreset(e.target.value as PassportSizePreset)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      >
                        <option value="35x45mm">35 × 45 mm (EU / India / UK)</option>
                        <option value="2x2in">2 × 2 inch (US Standard)</option>
                        <option value="51x51mm">51 × 51 mm (Visa Square)</option>
                      </select>
                    </label>
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Vertical Headroom Shift ({passportOffset}%)</span>
                      <input
                        type="range"
                        min={-30}
                        max={30}
                        step={5}
                        value={passportOffset}
                        onChange={(e) => setPassportOffset(Number(e.target.value))}
                        className="mt-2.5 w-full accent-[#111111]"
                      />
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm text-[#0A1633] sm:col-span-2">
                      <input
                        type="checkbox"
                        checked={passportWhiteBg}
                        onChange={(e) => setPassportWhiteBg(e.target.checked)}
                      />
                      <span className="font-medium">Clean Pure White Studio Background (#FFFFFF)</span>
                    </label>
                  </>
                )}

                {tool.slug === 'image-to-prompts' && (
                  <p className="sm:col-span-2 text-xs text-[#0A1633]/70 bg-[#FAF8F3] border border-[#0A1633]/10 rounded-lg px-3.5 py-2.5">
                    Browser version: Analyzes your image palette, lighting mood, edge texture, and scene cues locally using HTML5 Canvas — no external API key required.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TEXT & FORM MODES (WRITING & SEO STUDIO) */}
          {(tool.inputMode === 'text' || tool.inputMode === 'form') && (
            <div className="space-y-4">
              {tool.slug === 'password-generator' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Password Length: {passwordLength}</span>
                    <input
                      type="range"
                      min={8}
                      max={64}
                      value={passwordLength}
                      onChange={(e) => setPasswordLength(Number(e.target.value))}
                      className="mt-2 w-full accent-[#C9A227]"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#0A1633]">
                    <input type="checkbox" checked={includeUpper} onChange={(e) => setIncludeUpper(e.target.checked)} />
                    <span>Uppercase (A-Z)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#0A1633]">
                    <input type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} />
                    <span>Numbers (0-9)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-sm text-[#0A1633]">
                    <input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} />
                    <span>Symbols (!@#$)</span>
                  </label>
                </div>
              )}

              {(tool.slug === 'lorem-ipsum-generator' ||
                tool.slug === 'text-summarizer' ||
                tool.slug === 'random-word-generator' ||
                tool.slug === 'fake-name-generator' ||
                tool.slug === 'fake-address-generator') && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">
                    {tool.slug === 'lorem-ipsum-generator'
                      ? 'Number of Paragraphs (1–20)'
                      : tool.slug === 'text-summarizer'
                      ? 'Summary Length (Sentences)'
                      : tool.slug === 'random-word-generator'
                      ? 'Number of Random Words (1–100)'
                      : tool.slug === 'fake-name-generator'
                      ? 'Number of Sample Names (1–50)'
                      : 'Number of Sample Addresses (1–30)'}
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={tool.slug === 'random-word-generator' ? 100 : tool.slug === 'fake-name-generator' ? 50 : 30}
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="mt-1.5 w-32 h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                  />
                </label>
              )}

              {(tool.slug === 'ai-writer' ||
                tool.slug === 'essay-writer' ||
                tool.slug === 'email-writer' ||
                tool.slug === 'caption-generator' ||
                tool.slug === 'story-generator' ||
                tool.slug === 'blog-ideas-generator' ||
                tool.slug === 'keyword-research-tool' ||
                tool.slug === 'youtube-title-generator' ||
                tool.slug === 'hashtag-generator' ||
                tool.slug === 'youtube-description-generator' ||
                tool.slug === 'youtube-tags-generator' ||
                tool.slug === 'instagram-caption-generator' ||
                tool.slug === 'tiktok-hashtag-generator' ||
                tool.slug === 'facebook-post-generator' ||
                tool.slug === 'linkedin-post-generator' ||
                tool.slug === 'bio-generator') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      {tool.slug === 'email-writer'
                        ? 'Email Purpose or Subject'
                        : tool.slug === 'story-generator'
                        ? 'Story Idea or Theme'
                        : 'Topic or Main Keyword'}
                    </span>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="e.g. Remote work productivity tips"
                      className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  {(tool.slug === 'keyword-research-tool' ||
                    tool.slug === 'youtube-description-generator' ||
                    tool.slug === 'youtube-tags-generator' ||
                    tool.slug === 'linkedin-post-generator' ||
                    tool.slug === 'bio-generator') && (
                    <label className="block text-sm sm:col-span-2">
                      <span className="font-semibold text-[#0A1633]">
                        {tool.slug === 'bio-generator'
                          ? 'Niche or Specialty Keywords (comma-separated)'
                          : 'Extra Keywords (comma-separated)'}
                      </span>
                      <input
                        type="text"
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="e.g. free online tools, workflow, creator tips"
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  )}
                  {(tool.slug === 'ai-writer' ||
                    tool.slug === 'essay-writer' ||
                    tool.slug === 'email-writer' ||
                    tool.slug === 'story-generator') && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">
                        {tool.slug === 'story-generator' ? 'Story Genre' : 'Writing Tone'}
                      </span>
                      <select
                        value={tone}
                        onChange={(e) => setTone(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      >
                        {tool.slug === 'story-generator' ? (
                          <>
                            <option value="Adventure">Adventure</option>
                            <option value="Mystery">Mystery</option>
                            <option value="Sci-Fi">Sci-Fi</option>
                            <option value="Inspirational">Inspirational</option>
                          </>
                        ) : tool.slug === 'email-writer' ? (
                          <>
                            <option value="Professional">Professional</option>
                            <option value="Friendly">Friendly</option>
                            <option value="Follow-Up">Follow-Up</option>
                            <option value="Apology">Apology</option>
                            <option value="Concise Cold Outreach">Concise Outreach</option>
                          </>
                        ) : (
                          <>
                            <option value="Professional">Professional</option>
                            <option value="Friendly">Friendly</option>
                            <option value="Concise">Concise</option>
                            <option value="Persuasive">Persuasive</option>
                          </>
                        )}
                      </select>
                    </label>
                  )}
                </div>
              )}

              {(tool.slug === 'youtube-thumbnail-downloader' ||
                tool.slug === 'qr-code-generator' ||
                tool.slug === 'website-speed-checker' ||
                tool.slug === 'rank-checker') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      {tool.slug === 'youtube-thumbnail-downloader'
                        ? 'YouTube Video URL or 11-Character ID'
                        : tool.slug === 'qr-code-generator'
                        ? 'Website URL or Text for QR Code'
                        : 'Target Website URL'}
                    </span>
                    <input
                      type="text"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder={
                        tool.slug === 'youtube-thumbnail-downloader'
                          ? 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
                          : 'https://www.freetoolsnosignup.com'
                      }
                      className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  {tool.slug === 'rank-checker' && (
                    <label className="block text-sm sm:col-span-2">
                      <span className="font-semibold text-[#0A1633]">Target Focus Keyword</span>
                      <input
                        type="text"
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="e.g. free pdf tools"
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  )}
                </div>
              )}

              {(tool.slug === 'meta-tag-generator' ||
                tool.slug === 'seo-score-checker' ||
                tool.slug === 'google-serp-checker' ||
                tool.slug === 'schema-generator' ||
                tool.slug === 'open-graph-generator') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {tool.slug === 'schema-generator' && (
                    <label className="block text-sm sm:col-span-2">
                      <span className="font-semibold text-[#0A1633]">Schema Type</span>
                      <select
                        value={schemaType}
                        onChange={(e) => setSchemaType(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      >
                        <option value="Article">Article</option>
                        <option value="FAQPage">FAQPage</option>
                        <option value="Product">Product</option>
                        <option value="Organization">Organization</option>
                        <option value="SoftwareApplication">SoftwareApplication</option>
                      </select>
                    </label>
                  )}
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      {tool.slug === 'schema-generator' ? 'Title / Entity Name' : 'Page Title'}
                    </span>
                    <input
                      type="text"
                      value={pageTitle}
                      onChange={(e) => setPageTitle(e.target.value)}
                      placeholder="Free PDF & Writing Tools — No Signup"
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">
                      {tool.slug === 'schema-generator' ? 'Description / Answer Text' : 'Meta Description'}
                    </span>
                    <textarea
                      rows={2}
                      value={metaDesc}
                      onChange={(e) => setMetaDesc(e.target.value)}
                      placeholder="Describe your page in 120–160 characters..."
                      className="mt-1.5 w-full p-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  {(tool.slug === 'meta-tag-generator' || tool.slug === 'seo-score-checker') && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Focus Keywords</span>
                      <input
                        type="text"
                        value={keywords}
                        onChange={(e) => setKeywords(e.target.value)}
                        placeholder="pdf tools, free online"
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  )}
                  {(tool.slug === 'meta-tag-generator' ||
                    tool.slug === 'google-serp-checker' ||
                    tool.slug === 'schema-generator' ||
                    tool.slug === 'open-graph-generator') && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Canonical / Page URL</span>
                      <input
                        type="url"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  )}
                  {(tool.slug === 'open-graph-generator' || tool.slug === 'schema-generator') && (
                    <label className="block text-sm">
                      <span className="font-semibold text-[#0A1633]">Share / Preview Image URL</span>
                      <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  )}
                </div>
              )}

              {tool.slug === 'robots-txt-generator' && (
                <div className="grid grid-cols-1 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Sitemap URL</span>
                    <input
                      type="url"
                      value={sitemapUrl}
                      onChange={(e) => setSitemapUrl(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Disallowed Paths (one per line)</span>
                    <textarea
                      rows={3}
                      value={disallowPaths}
                      onChange={(e) => setDisallowPaths(e.target.value)}
                      className="mt-1.5 w-full p-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-mono"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'domain-authority-checker' && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">Website Domain or URL</span>
                  <input
                    type="text"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    placeholder="https://www.freetoolsnosignup.com"
                    className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                  />
                </label>
              )}

              {(tool.slug === 'paraphrase-tool' || tool.slug === 'paragraph-rewriter') && (
                <div className="flex flex-wrap gap-2">
                  {(['standard', 'formal', 'simple'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setTone(m)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                        tone === m
                          ? 'bg-[#0A1633] text-white border-[#0A1633]'
                          : 'bg-white text-[#0A1633]/75 border-[#0A1633]/15'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              )}

              {tool.slug === 'sort-text-lines' && (
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'az' as const, label: 'A → Z' },
                    { id: 'za' as const, label: 'Z → A' },
                    { id: 'short' as const, label: 'Shortest First' },
                    { id: 'long' as const, label: 'Longest First' },
                    { id: 'num' as const, label: 'Numeric (0–9)' },
                    { id: 'shuffle' as const, label: 'Shuffle Random' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSortOrder(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                        sortOrder === m.id
                          ? 'bg-[#0A1633] text-white border-[#0A1633]'
                          : 'bg-white text-[#0A1633]/75 border-[#0A1633]/15'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              {tool.slug === 'reverse-text' && (
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'chars' as const, label: 'Reverse Characters' },
                    { id: 'words' as const, label: 'Reverse Words' },
                    { id: 'lines' as const, label: 'Reverse Lines' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setReverseMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                        reverseMode === m.id
                          ? 'bg-[#0A1633] text-white border-[#0A1633]'
                          : 'bg-white text-[#0A1633]/75 border-[#0A1633]/15'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              {tool.slug === 'case-converter' && (
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'upper', label: 'UPPERCASE' },
                    { id: 'lower', label: 'lowercase' },
                    { id: 'title', label: 'Title Case' },
                    { id: 'sentence', label: 'Sentence case' },
                    { id: 'camel', label: 'camelCase' },
                    { id: 'snake', label: 'snake_case' },
                    { id: 'kebab', label: 'kebab-case' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCaseMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                        caseMode === m.id
                          ? 'bg-[#0A1633] text-white border-[#0A1633]'
                          : 'bg-white text-[#0A1633]/75 border-[#0A1633]/15'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              {tool.slug === 'text-to-speech' && (
                <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0A1633]/75">
                      Browser version (Web SpeechSynthesis + MediaRecorder tab-audio export)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="block text-xs font-semibold text-[#0A1633] mb-2">Voice Style (6 Presets)</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { id: 'neutral', label: 'Natural Neutral' },
                            { id: 'warm-female', label: 'Warm Female' },
                            { id: 'deep-male', label: 'Deep Male' },
                            { id: 'crisp-presenter', label: 'Crisp Presenter' },
                            { id: 'calm-storyteller', label: 'Storyteller' },
                            { id: 'bright-assistant', label: 'Bright Assistant' },
                          ] as const
                        ).map((vp) => (
                          <button
                            key={vp.id}
                            type="button"
                            onClick={() => setTtsVoice(vp.id)}
                            className={`px-2.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer text-left transition-colors ${
                              ttsVoice === vp.id
                                ? 'bg-[#0A1633] text-white border-[#0A1633]'
                                : 'bg-white text-[#0A1633]/80 border-[#0A1633]/15'
                            }`}
                          >
                            {vp.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-sm">
                        <span className="font-semibold text-[#0A1633] text-xs">Speech Language (10 Languages)</span>
                        <select
                          value={ttsLang}
                          onChange={(e) => setTtsLang(e.target.value as LangCode)}
                          className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                        >
                          {LANGUAGES.map((l) => (
                            <option key={l.code} value={l.code}>
                              {l.label} ({l.nativeName})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block text-sm">
                        <span className="font-semibold text-[#0A1633] text-xs">Speed: {ttsSpeed}x</span>
                        <input
                          type="range"
                          min={0.5}
                          max={2}
                          step={0.1}
                          value={ttsSpeed}
                          onChange={(e) => setTtsSpeed(Number(e.target.value))}
                          className="mt-1.5 w-full accent-[#C9A227]"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => window.speechSynthesis?.cancel()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-[#0A1633]/20 bg-white text-[#0A1633] cursor-pointer"
                    >
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Stop Speaking</span>
                    </button>
                    <button
                      type="button"
                      disabled={isRecordingTts}
                      onClick={handleRecordTtsAudio}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0A1633] hover:bg-[#13254D] text-white cursor-pointer disabled:opacity-60"
                    >
                      <Mic className="w-3.5 h-3.5 text-[#E5C158]" />
                      <span>{isRecordingTts ? 'Recording Speech Audio...' : 'Record & Download MP3/Audio'}</span>
                    </button>
                  </div>
                </div>
              )}

              {(tool.inputMode === 'text' || tool.slug === 'seo-score-checker') && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">
                    {tool.slug === 'sitemap-generator'
                      ? 'Page URLs (one full https:// URL per line)'
                      : tool.slug === 'backlink-checker' || tool.slug === 'broken-link-checker'
                      ? 'Paste Page HTML or URLs to Audit'
                      : tool.slug === 'xml-sitemap-checker'
                      ? 'Paste sitemap.xml Markup'
                      : tool.slug === 'page-speed-insights' || tool.slug === 'mobile-friendly-test'
                      ? 'Paste Webpage HTML Source'
                      : tool.slug === 'binary-to-text'
                      ? 'Enter 8-Bit Binary Code (0s and 1s)'
                      : tool.slug === 'twitter-character-counter'
                      ? 'Compose Post or Long Thread Text'
                      : 'Input Text'}
                  </span>
                  <textarea
                    rows={6}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder={
                      tool.slug === 'sitemap-generator'
                        ? 'https://www.freetoolsnosignup.com/\nhttps://www.freetoolsnosignup.com/pdf-studio'
                        : tool.slug === 'xml-sitemap-checker'
                        ? '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://www.freetoolsnosignup.com/</loc></url>\n</urlset>'
                        : tool.slug === 'binary-to-text'
                        ? '01001000 01100101 01101100 01101100 01101111'
                        : 'Paste or type your content here...'
                    }
                    className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm leading-relaxed"
                  />
                </label>
              )}

              {tool.slug === 'plagiarism-checker' && (
                <label className="block text-sm">
                  <span className="font-semibold text-[#0A1633]">
                    Optional Reference Source (compare overlap between two texts)
                  </span>
                  <textarea
                    rows={4}
                    value={secondaryText}
                    onChange={(e) => setSecondaryText(e.target.value)}
                    placeholder="Paste a source article here to check shared phrases..."
                    className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/15 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                  />
                </label>
              )}
              {tool.slug === 'notion-template-generator' && (
                <div className="space-y-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Choose Notion Template Type</span>
                    <select
                      value={templateCategory}
                      onChange={(e) =>
                        setTemplateCategory(
                          e.target.value as 'Student' | 'Blogger' | 'Business' | 'To-Do' | 'Habit Tracker' | 'Content Calendar',
                        )
                      }
                      className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm font-medium"
                    >
                      <option value="Student">Student Semester Hub</option>
                      <option value="Blogger">Blogger Editorial & SEO Workspace</option>
                      <option value="Business">Small Business Operations Hub</option>
                      <option value="To-Do">Daily To-Do & Priorities</option>
                      <option value="Habit Tracker">30-Day Habit Tracker</option>
                      <option value="Content Calendar">Creator Content Calendar</option>
                    </select>
                  </label>
                </div>
              )}

              {tool.slug === 'notion-page-maker' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block text-sm sm:col-span-3">
                    <span className="font-semibold text-[#0A1633]">Page Title</span>
                    <input
                      type="text"
                      value={notionTitle}
                      onChange={(e) => setNotionTitle(e.target.value)}
                      className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Heading 1</span>
                    <input
                      type="text"
                      value={heading1}
                      onChange={(e) => setHeading1(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Heading 2</span>
                    <input
                      type="text"
                      value={heading2}
                      onChange={(e) => setHeading2(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Heading 3</span>
                    <input
                      type="text"
                      value={heading3}
                      onChange={(e) => setHeading3(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-3">
                    <span className="font-semibold text-[#0A1633]">5 Checklist Items (one per line)</span>
                    <textarea
                      rows={5}
                      value={checklistItems}
                      onChange={(e) => setChecklistItems(e.target.value)}
                      className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm leading-relaxed"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'notion-cover-maker' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block text-sm sm:col-span-2">
                      <span className="font-semibold text-[#0A1633]">Cover Title Text</span>
                      <input
                        type="text"
                        value={notionTitle}
                        onChange={(e) => setNotionTitle(e.target.value)}
                        placeholder="My Notion Workspace"
                        className="mt-1.5 w-full h-11 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                    <label className="block text-sm sm:col-span-2">
                      <span className="font-semibold text-[#0A1633]">Subtitle (Optional)</span>
                      <input
                        type="text"
                        value={coverSubtitle}
                        onChange={(e) => setCoverSubtitle(e.target.value)}
                        className="mt-1.5 w-full h-10 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                      />
                    </label>
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-[#0A1633] mb-2">
                      Cover Color Theme (1500 x 600 PNG)
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {(
                        [
                          { id: 'navy', label: 'Navy', swatch: 'bg-[#0A1633]' },
                          { id: 'gold', label: 'Gold', swatch: 'bg-[#C9A227]' },
                          { id: 'purple', label: 'Purple', swatch: 'bg-[#7C3AED]' },
                          { id: 'blue', label: 'Blue', swatch: 'bg-[#1D4ED8]' },
                        ] as const
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCoverColor(c.id)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer transition-colors ${
                            coverColor === c.id
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#0A1633] border-[#0A1633]/20 hover:border-[#0A1633]/40'
                          }`}
                        >
                          <span className={`w-3.5 h-3.5 rounded-sm ${c.swatch} border border-white/40`} />
                          <span>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tool.slug === 'todo-list-maker' && (
                <div className="space-y-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">List Title</span>
                    <input
                      type="text"
                      value={notionTitle}
                      onChange={(e) => setNotionTitle(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={todoInput}
                      onChange={(e) => setTodoInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && todoInput.trim()) {
                          e.preventDefault();
                          setTodoItems([
                            ...todoItems,
                            { id: String(Date.now()), text: todoInput.trim(), done: false },
                          ]);
                          setTodoInput('');
                        }
                      }}
                      placeholder="Add a new task and press Enter..."
                      className="flex-1 h-10 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!todoInput.trim()) return;
                        setTodoItems([
                          ...todoItems,
                          { id: String(Date.now()), text: todoInput.trim(), done: false },
                        ]);
                        setTodoInput('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg bg-[#111111] text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Task</span>
                    </button>
                  </div>
                  <ul className="divide-y divide-[#0A1633]/10 rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3]/50">
                    {todoItems.map((item) => (
                      <li key={item.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                        <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.done}
                            onChange={() =>
                              setTodoItems(
                                todoItems.map((tItem) =>
                                  tItem.id === item.id ? { ...tItem, done: !tItem.done } : tItem,
                                ),
                              )
                            }
                            className="w-4 h-4 accent-[#111111] cursor-pointer"
                          />
                          <span
                            className={`text-sm truncate ${
                              item.done ? 'line-through text-[#0A1633]/45' : 'text-[#0A1633]'
                            }`}
                          >
                            {item.text}
                          </span>
                        </label>
                        <button
                          type="button"
                          aria-label="Delete task"
                          onClick={() => setTodoItems(todoItems.filter((tItem) => tItem.id !== item.id))}
                          className="p-1 text-[#0A1633]/45 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {tool.slug === 'habit-tracker-maker' && (
                <div className="space-y-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Month</span>
                    <select
                      value={monthName}
                      onChange={(e) => setMonthName(e.target.value)}
                      className="mt-1.5 w-full sm:w-56 h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <div>
                    <span className="block text-sm font-semibold text-[#0A1633] mb-2">
                      7 Daily Habits (edit any habit name)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {habits.map((h, idx) => (
                        <input
                          key={idx}
                          type="text"
                          value={h}
                          onChange={(e) => {
                            const next = [...habits];
                            next[idx] = e.target.value;
                            setHabits(next);
                          }}
                          placeholder={`Habit ${idx + 1}`}
                          className="h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tool.slug === 'daily-planner-maker' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Planner Date</span>
                    <input
                      type="date"
                      value={plannerDate}
                      onChange={(e) => setPlannerDate(e.target.value)}
                      className="mt-1.5 w-full sm:w-60 h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Time Slots (one per line)</span>
                    <textarea
                      rows={6}
                      value={timeSlots}
                      onChange={(e) => setTimeSlots(e.target.value)}
                      className="mt-1.5 w-full p-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Tasks & Priorities (one per line)</span>
                    <textarea
                      rows={6}
                      value={plannerTasks}
                      onChange={(e) => setPlannerTasks(e.target.value)}
                      className="mt-1.5 w-full p-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'content-calendar-maker' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Select Month</span>
                    <select
                      value={monthName}
                      onChange={(e) => setMonthName(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Platform</span>
                    <select
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as 'YouTube' | 'Instagram' | 'Blog')}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="YouTube">YouTube</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Blog">Blog</option>
                    </select>
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Channel / Blog Niche Topic</span>
                    <input
                      type="text"
                      value={contentTopic}
                      onChange={(e) => setContentTopic(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'resume-template-maker' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Full Name</span>
                    <input
                      type="text"
                      value={resumeName}
                      onChange={(e) => setResumeName(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Role / Headline</span>
                    <input
                      type="text"
                      value={resumeRole}
                      onChange={(e) => setResumeRole(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Skills (comma-separated)</span>
                    <input
                      type="text"
                      value={resumeSkills}
                      onChange={(e) => setResumeSkills(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Experience Highlights (one per line)</span>
                    <textarea
                      rows={4}
                      value={resumeExperience}
                      onChange={(e) => setResumeExperience(e.target.value)}
                      className="mt-1.5 w-full p-3 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'study-planner-maker' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block text-sm sm:col-span-3">
                    <span className="font-semibold text-[#0A1633]">Subjects (comma-separated)</span>
                    <input
                      type="text"
                      value={studySubjects}
                      onChange={(e) => setStudySubjects(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3.5 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    />
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Exam Date</span>
                    <input
                      type="date"
                      value={examDate}
                      onChange={(e) => setExamDate(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Hours per Day</span>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={studyHours}
                      onChange={(e) => setStudyHours(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                </div>
              )}

              {tool.slug === 'budget-planner-maker' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Monthly Income</span>
                    <input
                      type="number"
                      min={0}
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm tabular-nums"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="font-semibold text-[#0A1633]">Currency</span>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="mt-1.5 w-full h-10 px-3 rounded-lg border border-[#0A1633]/20 bg-white text-sm"
                    >
                      <option value="$">USD ($)</option>
                      <option value="₹">INR (₹)</option>
                      <option value="€">EUR (€)</option>
                      <option value="£">GBP (£)</option>
                    </select>
                  </label>
                  <label className="block text-sm sm:col-span-2">
                    <span className="font-semibold text-[#0A1633]">Expenses (Category: Amount per line)</span>
                    <textarea
                      rows={5}
                      value={expensesText}
                      onChange={(e) => setExpensesText(e.target.value)}
                      className="mt-1.5 w-full p-3.5 rounded-xl border border-[#0A1633]/20 bg-[#FAF8F3]/40 focus:bg-white text-sm font-mono"
                    />
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Action Row */}
          {tool.inputMode !== 'recorder' && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                disabled={isProcessing}
                onClick={() => handleProcess()}
                className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 ${accentBtn}`}
              >
                {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {isProcessing
                    ? bgProgressLabel || t.processingButton
                    : t.processButton}
                </span>
              </button>

              {tool.slug === 'background-remover' && files.length > 0 && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleProcess('refine')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-[#7C3AED] hover:bg-[#6D28D9] text-white transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span>Refine Edges</span>
                </button>
              )}

              {downloadBlob && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm bg-[#0A1633] hover:bg-[#13254D] text-white transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.downloadButton}</span>
                </button>
              )}

              {outputText && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border border-[#0A1633]/20 hover:bg-[#FAF8F3] text-[#0A1633] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? t.copiedLabel : t.copyButton}</span>
                </button>
              )}

              {tool.studio === 'notion' && (notionPreview || outputText) && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm border border-[#111111]/25 hover:bg-[#FAF8F3] text-[#111111] transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{t.printButton}</span>
                </button>
              )}

              {(files.length > 0 || outputText || downloadBlob || notionPreview) && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm text-[#0A1633]/65 hover:text-[#0A1633] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetButton}</span>
                </button>
              )}
            </div>
          )}

          {/* Error Notice */}
          {error && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Result Summary, Metrics, Preview & Output */}
          {(summary || metrics.length > 0 || previewUrl || outputText || notionPreview || passportResult || promptResult) && (
            <div className="pt-5 border-t border-[#0A1633]/10 space-y-4">
              {(bgWarning || (bgConfidence !== null && bgConfidence < 70)) && (
                <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-50 border border-amber-300 text-sm text-amber-900">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-bold">
                      {tool.slug === 'passport-photo-maker'
                        ? 'Passport Framing / Quality Notice'
                        : 'Low confidence, try clearer photo with plain background'}
                    </p>
                    <p className="text-xs mt-0.5 text-amber-800">
                      {bgWarning || 'Try photo with plain background, face clear, good light.'}
                    </p>
                  </div>
                </div>
              )}

              {summary && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#0A1633]">{summary}</p>
                  {downloadBlob && tool.inputMode === 'recorder' && (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-[#0A1633] text-white cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>{t.downloadButton}</span>
                    </button>
                  )}
                </div>
              )}

              {metrics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10"
                    >
                      <div className="text-xs text-[#0A1633]/60">{m.label}</div>
                      <div className="mt-1 font-display font-bold text-lg text-[#0A1633] tabular-nums">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Passport Photo Dual Output + 4-Photo Printable Sheet */}
              {passportResult && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
                    <div className="rounded-xl bg-[#FAF8F3] border border-[#111111]/15 p-4 text-center space-y-3">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#111111]/70">
                        Single Photo ({passportResult.presetLabel.split(' ')[0]})
                      </div>
                      <img
                        src={passportResult.singleUrl}
                        alt="Single cropped passport photo"
                        className="mx-auto max-h-56 rounded-md border border-[#111111]/15 bg-white object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const a = document.createElement('a');
                          a.href = passportResult.singleUrl;
                          a.download = passportResult.singleFilename;
                          document.body.appendChild(a);
                          a.click();
                          a.remove();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#111111] text-white cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Single Photo PNG</span>
                      </button>
                    </div>

                    <div
                      id="notion-printable-sheet"
                      className="md:col-span-2 rounded-xl bg-white border border-[#111111]/15 p-4 text-center space-y-3"
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-[#111111]/70">
                        4-Photo Printable Page Layout
                      </div>
                      <img
                        src={passportResult.sheetUrl}
                        alt="4-photo printable passport layout sheet"
                        className="mx-auto max-h-72 rounded-md border border-[#111111]/15 bg-white object-contain"
                      />
                      <div className="flex flex-wrap items-center justify-center gap-2.5 print:hidden">
                        <button
                          type="button"
                          onClick={() => {
                            const a = document.createElement('a');
                            a.href = passportResult.sheetUrl;
                            a.download = passportResult.sheetFilename;
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0A1633] text-white cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download 4-Photo Sheet PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border border-[#111111]/25 text-[#111111] cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print 4-Photo Page</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Image to Prompts Visual Analysis & 3 Prompt Cards */}
              {promptResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                    <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-3">
                      <img
                        src={promptResult.originalUrl}
                        alt="Analyzed source image"
                        className="w-full max-h-56 rounded-lg object-contain bg-white"
                      />
                    </div>
                    <div className="md:col-span-2 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 space-y-3">
                      <div>
                        <div className="text-xs font-semibold text-[#0A1633]/60 mb-1.5">
                          Detected Color Palette
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {promptResult.colors.map((c) => (
                            <div
                              key={c.hex}
                              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-[#0A1633]/10 text-xs"
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span className="font-semibold text-[#0A1633]">{c.name}</span>
                              <span className="text-[#0A1633]/55 font-mono">{c.hex}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        <div className="bg-white rounded-lg p-2.5 border border-[#0A1633]/10">
                          <span className="font-semibold text-[#0A1633]/60 block">Detected Scene Cues</span>
                          <span className="font-semibold text-[#0A1633]">{promptResult.detectedObjects.join(', ')}</span>
                        </div>
                        <div className="bg-white rounded-lg p-2.5 border border-[#0A1633]/10">
                          <span className="font-semibold text-[#0A1633]/60 block">Lighting & Mood</span>
                          <span className="font-semibold text-[#0A1633]">{promptResult.lighting} · {promptResult.mood}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {(
                      [
                        { key: 'midjourney' as const, label: 'Midjourney Prompt', text: promptResult.midjourneyPrompt },
                        { key: 'dalle' as const, label: 'DALL-E 3 Prompt', text: promptResult.dallePrompt },
                        {
                          key: 'sd' as const,
                          label: 'Stable Diffusion Prompt',
                          text: `${promptResult.stableDiffusionPrompt}\nNegative prompt: ${promptResult.negativePrompt}`,
                        },
                      ]
                    ).map((item) => (
                      <div key={item.key} className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm text-[#0A1633]">{item.label}</span>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(item.text);
                                setCopiedPromptKey(item.key);
                                setTimeout(() => setCopiedPromptKey(null), 1600);
                              } catch {
                                setError('Clipboard copy blocked.');
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[#0A1633]/20 text-[#0A1633] hover:bg-[#0A1633] hover:text-white transition-colors cursor-pointer"
                          >
                            {copiedPromptKey === item.key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copiedPromptKey === item.key ? t.copiedLabel : 'Copy'}</span>
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm font-mono text-[#0A1633]/85 whitespace-pre-wrap leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {notionPreview && (
                <div
                  id="notion-printable-sheet"
                  className="rounded-2xl bg-white border border-[#111111]/15 p-5 sm:p-8 space-y-5 shadow-xs"
                >
                  <div className="border-b border-[#111111]/12 pb-4">
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#111111]">
                      {notionPreview.title}
                    </h3>
                    {notionPreview.subtitle && (
                      <p className="mt-1 text-xs sm:text-sm text-[#111111]/60">
                        {notionPreview.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    {notionPreview.blocks.map((block, idx) => {
                      if (block.type === 'callout') {
                        return (
                          <div
                            key={idx}
                            className="p-4 rounded-xl bg-[#FAF8F3] border border-[#111111]/12 text-sm text-[#111111]/85"
                          >
                            {block.text}
                          </div>
                        );
                      }
                      if (block.type === 'heading') {
                        return (
                          <h4
                            key={idx}
                            className="pt-2 font-display font-bold text-base sm:text-lg text-[#111111]"
                          >
                            {block.text}
                          </h4>
                        );
                      }
                      if (block.type === 'checklist') {
                        return (
                          <div key={idx} className="flex items-start gap-2.5 text-sm text-[#111111]">
                            <span className="mt-0.5 w-4 h-4 rounded-sm border border-[#111111]/45 flex items-center justify-center text-[11px] shrink-0">
                              {block.checked ? '✓' : ''}
                            </span>
                            <span className={block.checked ? 'line-through text-[#111111]/45' : ''}>
                              {block.text}
                            </span>
                          </div>
                        );
                      }
                      if (block.type === 'table' && block.headers && block.rows) {
                        return (
                          <div key={idx} className="overflow-x-auto rounded-xl border border-[#111111]/15">
                            <table className="w-full text-left border-collapse text-xs sm:text-sm">
                              <thead>
                                <tr className="bg-[#111111] text-white">
                                  {block.headers.map((head) => (
                                    <th key={head} className="px-3 py-2 font-semibold whitespace-nowrap">
                                      {head}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#111111]/10">
                                {block.rows.map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-[#FAF8F3]/60">
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="px-3 py-2 text-[#111111]/85 tabular-nums">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      return (
                        <p key={idx} className="text-sm text-[#111111]/80 leading-relaxed">
                          {block.text}
                        </p>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Background Remover Interactive Transparent / White / Black / Green / Color Previewer */}
              {previewUrl && previewKind === 'image' && tool.slug === 'background-remover' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0A1633]/70">Preview Backdrop:</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBgPreviewChoice('transparent')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          bgPreviewChoice === 'transparent'
                            ? 'bg-[#0A1633] text-white border-[#0A1633]'
                            : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                        }`}
                      >
                        Transparent
                      </button>
                      <button
                        type="button"
                        onClick={() => setBgPreviewChoice('white')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          bgPreviewChoice === 'white'
                            ? 'bg-[#0A1633] text-white border-[#0A1633]'
                            : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                        }`}
                      >
                        White
                      </button>
                      <button
                        type="button"
                        onClick={() => setBgPreviewChoice('black')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          bgPreviewChoice === 'black'
                            ? 'bg-[#0A1633] text-white border-[#0A1633]'
                            : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                        }`}
                      >
                        Black
                      </button>
                      <button
                        type="button"
                        onClick={() => setBgPreviewChoice('green')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                          bgPreviewChoice === 'green'
                            ? 'bg-[#0A1633] text-white border-[#0A1633]'
                            : 'bg-white text-[#0A1633] border-[#0A1633]/20'
                        }`}
                      >
                        Green
                      </button>
                      {(['#0A1633', '#C9A227', '#7C3AED'] as const).map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Preview on ${hex}`}
                          onClick={() => {
                            setBgPreviewChoice('custom');
                            setBgPreviewColor(hex);
                          }}
                          className={`w-7 h-7 rounded-lg border-2 cursor-pointer ${
                            bgPreviewChoice === 'custom' && bgPreviewColor === hex
                              ? 'border-[#0A1633] scale-110'
                              : 'border-white shadow-xs'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        value={bgPreviewColor}
                        aria-label="Custom background color"
                        onChange={(e) => {
                          setBgPreviewColor(e.target.value);
                          setBgPreviewChoice('custom');
                        }}
                        className="w-8 h-7 p-0 rounded-md border border-[#0A1633]/20 cursor-pointer"
                      />
                    </div>
                  </div>
                  <div
                    className="rounded-xl border border-[#0A1633]/12 p-4 flex justify-center min-h-48"
                    style={
                      bgPreviewChoice === 'transparent'
                        ? {
                            backgroundColor: '#FFFFFF',
                            backgroundImage:
                              'linear-gradient(45deg, #E5E7EB 25%, transparent 25%), linear-gradient(-45deg, #E5E7EB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E5E7EB 75%), linear-gradient(-45deg, transparent 75%, #E5E7EB 75%)',
                            backgroundSize: '20px 20px',
                            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                          }
                        : {
                            backgroundColor:
                              bgPreviewChoice === 'white'
                                ? '#FFFFFF'
                                : bgPreviewChoice === 'black'
                                  ? '#000000'
                                  : bgPreviewChoice === 'green'
                                    ? '#10B981'
                                    : bgPreviewColor,
                          }
                    }
                  >
                    <img
                      src={previewUrl}
                      alt="Background removed cutout preview"
                      className="max-h-96 rounded-lg object-contain"
                    />
                  </div>
                </div>
              )}

              {/* Image Upscaler Before / After Comparison Slider */}
              {previewUrl && previewKind === 'image' && tool.slug === 'image-upscaler' && originalCompareUrl && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#0A1633]/75">
                    <span>Upscaled (2x Sharpened) — Left</span>
                    <span>Original (1x) — Right</span>
                  </div>
                  <div className="relative rounded-xl overflow-hidden border border-[#0A1633]/15 bg-[#0A1633]/5 select-none">
                    <img
                      src={originalCompareUrl}
                      alt="Original image before upscaling"
                      className="w-full max-h-[420px] object-contain block mx-auto"
                    />
                    <img
                      src={previewUrl}
                      alt="Upscaled 2x image after sharpening"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - compareSplit}% 0 0)` }}
                    />
                    <div
                      className="absolute inset-y-0 w-0.5 bg-[#C9A227] shadow-[0_0_8px_rgba(0,0,0,0.6)] pointer-events-none"
                      style={{ left: `${compareSplit}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-[#0A1633] text-[#E5C158] border-2 border-[#C9A227] flex items-center justify-center text-[10px] font-bold">
                        ↔
                      </div>
                    </div>
                  </div>
                  <label className="flex items-center gap-3 text-xs font-semibold text-[#0A1633]">
                    <span>Slide Before / After ({compareSplit}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={compareSplit}
                      onChange={(e) => setCompareSplit(Number(e.target.value))}
                      className="flex-1 accent-[#7C3AED]"
                    />
                  </label>
                </div>
              )}

              {/* Standard Image Preview (includes AI Profile Picture Circle & Square Avatar view) */}
              {previewUrl &&
                previewKind === 'image' &&
                tool.slug !== 'background-remover' &&
                !(tool.slug === 'image-upscaler' && originalCompareUrl) && (
                  <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 flex flex-wrap items-center justify-center gap-6">
                    <img
                      src={previewUrl}
                      alt={`${tool.name} output preview`}
                      loading="lazy"
                      decoding="async"
                      className="max-h-96 rounded-xl object-contain border border-[#0A1633]/10"
                    />
                    {tool.slug === 'ai-profile-picture-maker' && (
                      <div className="text-center space-y-2">
                        <img
                          src={previewUrl}
                          alt="Circular avatar preview"
                          className="w-32 h-32 rounded-full object-cover border-4 border-[#C9A227] shadow-md mx-auto"
                        />
                        <div className="text-xs font-semibold text-[#0A1633]/65">Circle Avatar Preview</div>
                      </div>
                    )}
                  </div>
                )}

              {previewUrl && previewKind === 'video' && (
                <div className="rounded-xl bg-[#0A1633] p-3">
                  <video src={previewUrl} controls className="w-full max-h-96 rounded-lg" />
                </div>
              )}

              {previewUrl && previewKind === 'audio' && (
                <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4">
                  <audio src={previewUrl} controls className="w-full" />
                </div>
              )}

              {outputText && !promptResult && (
                <pre className="p-4 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/12 text-xs sm:text-sm font-mono text-[#0A1633] whitespace-pre-wrap break-words max-h-96 overflow-y-auto">
                  {outputText}
                </pre>
              )}
            </div>
          )}

          {/* Mandatory Privacy Line */}
          <div className="pt-4 border-t border-[#0A1633]/10 flex items-center gap-2 text-xs text-[#0A1633]/65">
            <ShieldCheck className="w-4 h-4 text-[#0A1633] shrink-0" />
            <span>{t.privacyNote}</span>
          </div>
        </div>
        )}

        {/* Slot B (In-Tool Result Zone): Positioned >= 24px below interactive workspace controls/results */}
        <AdSlot variant="result-zone" label={t.advertisement} />

        {/* COLLAPSIBLE NATIVE TOOL GUIDE: 3 Steps, Key Features, Privacy, Deep Guides, Worked Examples & 2026 Rules Table */}
        <details open className="mt-6 bg-white rounded-2xl border border-[#0A1633]/12 shadow-xs group">
          <summary className="px-6 sm:px-8 py-5 cursor-pointer list-none flex items-center justify-between gap-3 select-none border-b border-[#0A1633]/10">
            <span className="font-display font-extrabold text-base sm:text-lg text-[#0A1633]">
              {seoContent.guideToggleTitle}
            </span>
            <ChevronRight className="w-5 h-5 text-[#0A1633]/60 transition-transform group-open:rotate-90 shrink-0" />
          </summary>

          <div className="p-6 sm:p-8 space-y-8">
            {/* How to Use in 3 Simple Steps */}
            <section aria-labelledby="how-to-use-heading">
              <h2
                id="how-to-use-heading"
                className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1633] mb-5"
              >
                {seoContent.howToHeading}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {seoContent.howToSteps.slice(0, 3).map((step) => (
                  <div
                    key={step.stepNumber}
                    id={`step-${step.stepNumber}`}
                    className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 flex items-start gap-3.5"
                  >
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-xl bg-[#0A1633] text-white flex items-center justify-center shadow-xs">
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 26 26"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          {step.kind === 'upload' && (
                            <>
                              <path d="M13 5V16M13 5L8.5 9.5M13 5L17.5 9.5" stroke="#C9A227" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M5.5 20.5H20.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                            </>
                          )}
                          {step.kind === 'configure' && (
                            <>
                              <path d="M5 7.5H21M5 13H21M5 18.5H21" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                              <circle cx="9.5" cy="7.5" r="2.3" fill="#C9A227" />
                              <circle cx="16.5" cy="13" r="2.3" fill="#C9A227" />
                              <circle cx="11" cy="18.5" r="2.3" fill="#C9A227" />
                            </>
                          )}
                          {step.kind === 'download' && (
                            <>
                              <path d="M13 15.5V4.5M13 15.5L8.5 11M13 15.5L17.5 11" stroke="#C9A227" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                              <path d="M6 20.5H20" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                            </>
                          )}
                        </svg>
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -start-1.5 w-6 h-6 rounded-full bg-[#0A1633] text-[#E5C158] border-2 border-white text-xs font-extrabold flex items-center justify-center tabular-nums shadow-xs"
                      >
                        {step.stepNumber}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#0A1633] tabular-nums">
                        {step.stepLabel || `Step ${step.stepNumber}`}
                      </div>
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#0A1633] mt-0.5 leading-snug">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/75 leading-snug">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Key Features + Privacy Guarantee */}
            <section className="pt-6 border-t border-[#0A1633]/10 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#0A1633] mb-3">
                    {seoContent.featuresHeading}
                  </h2>
                  <ul className="space-y-2">
                    {seoContent.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#0A1633]/80">
                        <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h2 className="font-display font-bold text-lg text-[#0A1633] mb-3">
                    {seoContent.privacyHeading}
                  </h2>
                  <div className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#9A7812] mt-0.5 shrink-0" />
                    <p className="text-sm text-[#0A1633]/80 leading-relaxed">
                      {seoContent.privacyBody}
                    </p>
                  </div>
                </div>
              </div>

              <p className="pt-4 border-t border-[#0A1633]/10 text-sm sm:text-base text-[#0A1633]/80 leading-relaxed">
                {seoContent.introParagraph}
              </p>

              {seoContent.editorialGuide && (
                <article className="pt-6 border-t border-[#0A1633]/10 space-y-5">
                  <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1633] leading-snug">
                    {seoContent.editorialGuide.title}
                  </h2>
                  <div className="space-y-4">
                    {seoContent.editorialGuide.sections.map((sec, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#0A1633]">
                          {sec.heading}
                        </h3>
                        <p className="text-sm sm:text-base text-[#0A1633]/80 leading-relaxed">
                          {sec.body}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              )}

              {/* Worked Numerical Examples (Tier-1 Markets) */}
              {seoContent.workedExamples && seoContent.workedExamples.length > 0 && (
                <section aria-labelledby="worked-examples-heading" className="pt-6 border-t border-[#0A1633]/10 space-y-4">
                  <h2
                    id="worked-examples-heading"
                    className="font-display font-extrabold text-lg sm:text-xl text-[#0A1633]"
                  >
                    {seoContent.examplesHeading}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {seoContent.workedExamples.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#0A1633]/12 bg-[#FAF8F3] p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A7812]">
                            {ex.regionLabel}
                          </span>
                          <span className="font-display font-extrabold text-sm text-[#0A1633] tabular-nums">
                            {ex.resultHighlight}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-sm text-[#0A1633] leading-snug">
                          {ex.scenarioTitle}
                        </h3>
                        <p className="text-xs text-[#0A1633]/75 tabular-nums">{ex.inputsSummary}</p>
                        <p className="text-xs font-medium text-[#0A1633]/85 pt-1 border-t border-[#0A1633]/8 tabular-nums">
                          {ex.breakdownNote}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Country-Specific Tax & Calculation Rules (2026) Comparison Table */}
              {seoContent.comparisonTable && (
                <section aria-labelledby="country-rules-heading" className="pt-6 border-t border-[#0A1633]/10 space-y-3">
                  <div>
                    <h2
                      id="country-rules-heading"
                      className="font-display font-extrabold text-lg sm:text-xl text-[#0A1633]"
                    >
                      {seoContent.comparisonTable.heading}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/70">
                      {seoContent.comparisonTable.subtitle}
                    </p>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-[#0A1633]/12 bg-white">
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-[#0A1633] text-white text-[11px] uppercase tracking-wider">
                        <tr>
                          {seoContent.comparisonTable.columns.map((col, idx) => (
                            <th key={idx} className="px-3.5 py-3 font-bold whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#0A1633]/10 tabular-nums">
                        {seoContent.comparisonTable.rows.map((row, idx) => (
                          <tr key={idx} className={idx % 2 === 1 ? 'bg-[#FAF8F3]/70' : 'bg-white'}>
                            <td className="px-3.5 py-2.5 font-bold text-[#0A1633] whitespace-nowrap">
                              {row.country}
                            </td>
                            <td className="px-3.5 py-2.5 text-[#0A1633]/80">{row.standardRule}</td>
                            <td className="px-3.5 py-2.5 text-[#0A1633]/80">{row.authorityOrId}</td>
                            <td className="px-3.5 py-2.5 font-semibold text-[#0A1633]">
                              {row.benchmark2026}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </section>
          </div>
        </details>

        {/* Slot C (Mid-Content Anchor): Between How-to-Use Guide and FAQ Section */}
        <AdSlot variant="mid-content" label={t.advertisement} />

        {/* Standalone FAQ Section (3 for GSC Priority, 5 for Tier-1 Flagships, 4 otherwise) */}
        <section
          aria-labelledby="people-also-ask-heading"
          className="mt-6 bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-8 shadow-xs"
        >
          <div className="mb-5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#9A7812] mb-1">
              <HelpCircle className="w-4 h-4 text-[#C9A227] shrink-0" />
              <span>{paaHeader.heading}</span>
            </div>
            <h2
              id="people-also-ask-heading"
              className="font-display font-extrabold text-xl sm:text-2xl text-[#0A1633]"
            >
              {seoContent.gscGuideHeading || seoContent.faqHeading}
            </h2>
          </div>
          {seoContent.isGscPriority ? (
            <div className="space-y-3">
              {seoContent.faqs
                .slice(0, seoContent.faqCount ?? 3)
                .map((faq, idx) => (
                  <details
                    key={idx}
                    open
                    className="group rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4"
                  >
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-3 font-display font-bold text-sm sm:text-base text-[#0A1633] leading-snug">
                      <span>{faq.question}</span>
                      <span className="text-[#9A7812] text-xs font-bold shrink-0 group-open:rotate-180 transition-transform">
                        ▾
                      </span>
                    </summary>
                    <p className="mt-2 text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">
                      {faq.answer}
                    </p>
                  </details>
                ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {seoContent.faqs
                .slice(0, seoContent.faqCount ?? (seoContent.isTier1Flagship ? 5 : 4))
                .map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 p-4 space-y-1.5"
                  >
                    <h3 className="font-display font-bold text-sm sm:text-base text-[#0A1633] leading-snug">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#0A1633]/75 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* Related Blog Guide Card */}
        {primaryArticle && (
          <div className="mt-8 bg-white rounded-2xl border border-[#0A1633]/12 overflow-hidden shadow-xs">
            <div className="px-6 pt-5 pb-3 border-b border-[#0A1633]/8 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                <BookOpen className="w-4 h-4" />
                <span>{t.recommendedGuideLabel}</span>
              </div>
              <a
                href={buildLocalizedPath('/blog', lang)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(buildLocalizedPath('/blog', lang));
                }}
                className="text-xs font-semibold text-[#0A1633]/70 hover:text-[#1D4ED8]"
              >
                {t.navBlog} →
              </a>
            </div>
            <a
              href={buildLocalizedPath(`/blog/${primaryArticle.slug}`, lang)}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(buildLocalizedPath(`/blog/${primaryArticle.slug}`, lang));
              }}
              className="group grid grid-cols-1 sm:grid-cols-12 items-stretch hover:bg-[#FAF8F3]/60 transition-colors"
            >
              <div className="sm:col-span-4 bg-[#FAF8F3]">
                <BlogCoverPicture
                  src={primaryArticle.coverImage}
                  alt={primaryArticle.title}
                  sizes="(max-width: 640px) 600px, 600px"
                  className="w-full h-44 sm:h-full object-cover"
                />
              </div>
              <div className="sm:col-span-8 p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-[#0A1633] group-hover:text-[#1D4ED8] leading-snug">
                    {primaryArticle.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#0A1633]/70 leading-relaxed">
                    {primaryArticle.summary}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1D4ED8]">
                  <span>{t.readMoreLabel}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </a>
          </div>
        )}

        {/* Cross-Link Block: High-Value Finance & Business Tools (Same Language) */}
        {seoContent.isTier1Flagship && (() => {
          const dir = getHighValueFinanceDirectory(lang);
          return (
            <section
              aria-labelledby="high-value-suite-heading"
              className="mt-8 bg-white rounded-2xl border border-[#0A1633]/12 p-6 sm:p-7 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#0A1633]/10">
                <div>
                  <h2
                    id="high-value-suite-heading"
                    className="font-display font-extrabold text-lg text-[#0A1633]"
                  >
                    {dir.heading}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#0A1633]/70">{dir.subtitle}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {dir.items.map((item) => {
                  const targetPath = buildLocalizedPath(`/tool/${item.slug}`, lang);
                  const catalogItem = getToolBySlug(item.slug);
                  const isCurrent = item.slug === tool.slug;
                  const displayName = ['en', 'uk', 'de', 'fr', 'ja'].includes(lang)
                    ? item.label
                    : catalogItem
                    ? getLocalizedToolName(catalogItem, lang)
                    : item.label;
                  return (
                    <a
                      key={item.slug}
                      href={targetPath}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(targetPath);
                      }}
                      className={`rounded-xl border p-3.5 transition-colors flex flex-col justify-between ${
                        isCurrent
                          ? 'bg-[#0A1633] text-white border-[#C9A227]'
                          : 'bg-[#FAF8F3]/75 hover:bg-white border-[#0A1633]/12 hover:border-[#C9A227] text-[#0A1633]'
                      }`}
                    >
                      <div className="font-display font-bold text-xs sm:text-sm leading-snug">
                        {displayName}
                      </div>
                      <div
                        className={`mt-1.5 text-[11px] font-semibold ${
                          isCurrent ? 'text-[#E5C158]' : 'text-[#9A7812]'
                        }`}
                      >
                        {item.tag}
                      </div>
                    </a>
                  );
                })}
              </div>
            </section>
          );
        })()}

        {/* RELATED TOOLS: 4 Related Tools in the Same Locale */}
        <div className="mt-8 pt-6 border-t border-[#0A1633]/10">
          <h2 className="font-display font-bold text-lg text-[#0A1633] mb-4">
            {seoContent.relatedHeading || t.relatedToolsHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {relatedTools.slice(0, 4).map((rt) => {
              const relatedPath = buildLocalizedPath(`/tool/${rt.slug}`, lang);
              const rtIconBg =
                rt.studio === 'pdf'
                  ? 'bg-[#1D4ED8]/10 text-[#1D4ED8]'
                  : rt.studio === 'writing'
                  ? 'bg-[#C9A227]/15 text-[#9A7812]'
                  : rt.studio === 'notion'
                  ? 'bg-[#111111] text-white'
                  : 'bg-[#7C3AED]/10 text-[#7C3AED]';
              return (
                <a
                  key={rt.slug}
                  href={relatedPath}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(relatedPath);
                  }}
                  className="bg-white rounded-xl border border-[#0A1633]/10 hover:border-[#0A1633]/35 p-4 flex items-center gap-3 transition-colors"
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${rtIconBg}`}>
                    <ToolIcon name={rt.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0A1633] truncate">
                      {getLocalizedToolName(rt, lang)}
                    </div>
                    <div className="text-xs text-[#0A1633]/60 truncate">
                      {t.studios[rt.studio].title} · {getLocalizedToolDesc(rt, lang)}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
