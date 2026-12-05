const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const OUT_DIR = path.join(__dirname, '../public/blog-images');
fs.mkdirSync(OUT_DIR, { recursive: true });

const FONT_BOLD = '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf';
const FONT_REG = '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf';

// 30 distinct articles -> exact image filenames, category palette, and bespoke illustration motif
const COVERS = [
  // TOP 10 PDF ARTICLES (Blue #1D4ED8 + Royal Navy #0A1633)
  {
    id: 1,
    file: 'compress-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #01',
    title: 'How to Compress PDF Without Losing Quality',
    subtitle: 'Shrink MBs while keeping crisp typography',
    motif: 'compress-pdf',
  },
  {
    id: 2,
    file: 'merge-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #02',
    title: 'How to Merge PDF Files Online Free',
    subtitle: 'Join multiple documents into one clean file',
    motif: 'merge-pdf',
  },
  {
    id: 3,
    file: 'pdf-to-word.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #03',
    title: 'How to Convert PDF to Word Free',
    subtitle: 'Export clean editable .docx pages locally',
    motif: 'pdf-to-word',
  },
  {
    id: 4,
    file: 'sign-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #04',
    title: 'How to Sign PDF Online Free',
    subtitle: 'Stamp crisp electronic signatures in seconds',
    motif: 'sign-pdf',
  },
  {
    id: 5,
    file: 'split-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #05',
    title: 'How to Split PDF Into Separate Pages',
    subtitle: 'Extract single pages or grouped page sets',
    motif: 'split-pdf',
  },
  {
    id: 6,
    file: 'protect-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #06',
    title: 'How to Protect PDF With Password',
    subtitle: 'Lock private statements and confidential files',
    motif: 'protect-pdf',
  },
  {
    id: 7,
    file: 'jpg-to-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #07',
    title: 'How to Convert JPG to PDF Free',
    subtitle: 'Turn receipts and photos into clean PDFs',
    motif: 'jpg-to-pdf',
  },
  {
    id: 8,
    file: 'edit-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #08',
    title: 'How to Edit PDF Online Free',
    subtitle: 'Add notes, dates, headers, and custom text',
    motif: 'edit-pdf',
  },
  {
    id: 9,
    file: 'remove-pages-pdf.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #09',
    title: 'How to Remove Pages From PDF',
    subtitle: 'Strip blank or unwanted slides effortlessly',
    motif: 'remove-pages-pdf',
  },
  {
    id: 10,
    file: 'reduce-pdf-email.jpg',
    category: 'pdf',
    badge: 'PDF STUDIO GUIDE #10',
    title: 'How to Reduce PDF File Size for Email',
    subtitle: 'Fit safely under Gmail & Outlook 25MB limits',
    motif: 'reduce-pdf-email',
  },

  // TOP 10 WRITING / SEO ARTICLES (Royal Gold #C9A227 + Royal Navy #0A1633)
  {
    id: 11,
    file: 'check-plagiarism.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #11',
    title: 'How to Check Plagiarism Free',
    subtitle: 'Scan essays and drafts for text overlap',
    motif: 'check-plagiarism',
  },
  {
    id: 12,
    file: 'paraphrasing-tool.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #12',
    title: 'Best Free Paraphrasing Tool Online',
    subtitle: 'Refresh clarity across standard & formal tones',
    motif: 'paraphrasing-tool',
  },
  {
    id: 13,
    file: 'seo-friendly-article.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #13',
    title: 'How to Write SEO Friendly Article',
    subtitle: 'Structure headings, keywords, and search intent',
    motif: 'seo-friendly-article',
  },
  {
    id: 14,
    file: 'website-seo-score.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #14',
    title: 'How to Check Website SEO Score',
    subtitle: 'Audit metadata, speed signals, and links fast',
    motif: 'website-seo-score',
  },
  {
    id: 15,
    file: 'generate-meta-tags.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #15',
    title: 'How to Generate Meta Tags for SEO',
    subtitle: 'Build Open Graph & search snippets cleanly',
    motif: 'generate-meta-tags',
  },
  {
    id: 16,
    file: 'count-words-essay.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #16',
    title: 'How to Count Words in Essay',
    subtitle: 'Track words, sentences, and reading time',
    motif: 'count-words-essay',
  },
  {
    id: 17,
    file: 'remove-ai-detection.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #17',
    title: 'How to Remove AI Detection From Text',
    subtitle: 'Improve sentence variety & human cadence',
    motif: 'remove-ai-detection',
  },
  {
    id: 18,
    file: 'youtube-title-generator.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #18',
    title: 'Best YouTube Title Generator Free',
    subtitle: 'Craft clickable creator titles in seconds',
    motif: 'youtube-title-generator',
  },
  {
    id: 19,
    file: 'instagram-hashtags.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #19',
    title: 'How to Generate Hashtags for Instagram',
    subtitle: 'Mix niche and reach tags without signup',
    motif: 'instagram-hashtags',
  },
  {
    id: 20,
    file: 'write-email-fast.jpg',
    category: 'writing',
    badge: 'WRITING & SEO GUIDE #20',
    title: 'How to Write Email in 1 Minute Using AI',
    subtitle: 'Draft crisp client & follow-up messages',
    motif: 'write-email-fast',
  },

  // TOP 10 GIF / VIDEO ARTICLES (Accent Purple #7C3AED + Royal Navy #0A1633)
  {
    id: 21,
    file: 'video-to-gif.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #21',
    title: 'How to Convert Video to GIF Free',
    subtitle: 'Turn video moments into crisp looping GIFs',
    motif: 'video-to-gif',
  },
  {
    id: 22,
    file: 'make-meme-online.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #22',
    title: 'How to Make Meme Online Free',
    subtitle: 'Add bold Impact captions with zero watermark',
    motif: 'make-meme-online',
  },
  {
    id: 23,
    file: 'compress-gif.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #23',
    title: 'How to Compress GIF Without Losing Quality',
    subtitle: 'Optimize FPS and file weight in your browser',
    motif: 'compress-gif',
  },
  {
    id: 24,
    file: 'gif-to-mp4.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #24',
    title: 'How to Convert GIF to MP4',
    subtitle: 'Create lighter video files for social apps',
    motif: 'gif-to-mp4',
  },
  {
    id: 25,
    file: 'webp-animation.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #25',
    title: 'How to Make WebP Animation Free',
    subtitle: 'Export next-gen lightweight web graphics',
    motif: 'webp-animation',
  },
  {
    id: 26,
    file: 'trim-video.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #26',
    title: 'How to Trim Video Online Free',
    subtitle: 'Cut clean start and end timestamps locally',
    motif: 'trim-video',
  },
  {
    id: 27,
    file: 'mp4-to-mp3.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #27',
    title: 'How to Convert MP4 to MP3 Free',
    subtitle: 'Extract clean audio tracks directly on device',
    motif: 'mp4-to-mp3',
  },
  {
    id: 28,
    file: 'gif-from-images.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #28',
    title: 'How to Make GIF From Images',
    subtitle: 'Stitch JPG and PNG shots into smooth loops',
    motif: 'gif-from-images',
  },
  {
    id: 29,
    file: 'change-gif-speed.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #29',
    title: 'How to Change GIF Speed',
    subtitle: 'Speed up or slow down frames from 0.25x to 3x',
    motif: 'change-gif-speed',
  },
  {
    id: 30,
    file: 'resize-gif-whatsapp.jpg',
    category: 'gif',
    badge: 'GIF & VIDEO GUIDE #30',
    title: 'How to Resize GIF for WhatsApp Status',
    subtitle: 'Match crisp mobile vertical & square ratios',
    motif: 'resize-gif-whatsapp',
  },
];

const PALETTE = {
  pdf: {
    bgTop: '#08142E',
    bgCard: '#102454',
    accent: '#2563EB',
    accentLight: '#60A5FA',
    highlight: '#DBEAFE',
    badgeText: '#FFFFFF',
  },
  writing: {
    bgTop: '#0A1633',
    bgCard: '#172347',
    accent: '#C9A227',
    accentLight: '#F3D06B',
    highlight: '#FEF3C7',
    badgeText: '#0A1633',
  },
  gif: {
    bgTop: '#0E1233',
    bgCard: '#22184C',
    accent: '#7C3AED',
    accentLight: '#C4B5FD',
    highlight: '#EDE9FE',
    badgeText: '#FFFFFF',
  },
};

// Build bespoke vector drawing args anchored around right-side stage (x: 740..1130, y: 80..540)
function buildMotifArgs(item, pal) {
  const args = [];
  const pushDraw = (fill, stroke, sw, cmd) => {
    args.push('-fill', fill);
    if (stroke) {
      args.push('-stroke', stroke, '-strokewidth', String(sw || 3));
    } else {
      args.push('-stroke', 'none');
    }
    args.push('-draw', cmd);
  };

  // Stage container on the right
  pushDraw(pal.bgCard, pal.accentLight, 2, 'roundrectangle 740,75 1135,555 28,28');

  // Subtle decorative grid dots inside stage
  for (let gx = 775; gx <= 1105; gx += 48) {
    for (let gy = 110; gy <= 525; gy += 48) {
      pushDraw('rgba(255,255,255,0.06)', null, 0, `circle ${gx},${gy} ${gx + 2},${gy}`);
    }
  }

  // Unique per-article vector illustration centered around (937, 315)
  switch (item.motif) {
    case 'compress-pdf':
      pushDraw('#FFFFFF', pal.accentLight, 4, 'roundrectangle 865,165 1010,365 16,16');
      pushDraw(pal.accent, null, 0, 'roundrectangle 865,165 1010,225 16,16');
      pushDraw('#FFFFFF', null, 0, `text 905,205 "PDF"`);
      // Inward compression arrows
      pushDraw(pal.accentLight, null, 0, 'polygon 780,295 835,295 835,275 865,310 835,345 835,325 780,325');
      pushDraw(pal.accentLight, null, 0, 'polygon 1095,295 1040,295 1040,275 1010,310 1040,345 1040,325 1095,325');
      pushDraw('#10B981', null, 0, 'roundrectangle 855,405 1020,455 12,12');
      break;

    case 'merge-pdf':
      pushDraw('rgba(255,255,255,0.88)', pal.accentLight, 3, 'roundrectangle 785,150 895,295 12,12');
      pushDraw('rgba(255,255,255,0.88)', pal.accentLight, 3, 'roundrectangle 980,150 1090,295 12,12');
      pushDraw('#FFFFFF', pal.accent, 5, 'roundrectangle 870,295 1005,475 16,16');
      pushDraw(pal.accent, null, 0, 'polygon 845,270 895,315 860,315');
      pushDraw(pal.accent, null, 0, 'polygon 1030,270 980,315 1015,315');
      pushDraw(pal.accent, null, 0, 'roundrectangle 900,340 975,356 4,4');
      pushDraw(pal.accentLight, null, 0, 'roundrectangle 900,375 960,389 4,4');
      break;

    case 'pdf-to-word':
      pushDraw('#EF4444', '#FCA5A5', 3, 'roundrectangle 775,200 895,360 14,14');
      pushDraw('#FFFFFF', null, 0, 'roundrectangle 795,240 875,255 4,4');
      pushDraw(pal.accentLight, null, 0, 'polygon 910,272 952,272 952,256 978,282 952,308 952,292 910,292');
      pushDraw('#2563EB', '#93C5FD', 3, 'roundrectangle 988,185 1105,375 14,14');
      pushDraw('#FFFFFF', null, 0, 'roundrectangle 1010,235 1085,250 4,4');
      pushDraw('#DBEAFE', null, 0, 'roundrectangle 1010,268 1085,280 4,4');
      pushDraw('#DBEAFE', null, 0, 'roundrectangle 1010,295 1070,307 4,4');
      break;

    case 'sign-pdf':
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 815,145 1060,465 18,18');
      pushDraw('#CBD5E1', null, 0, 'roundrectangle 855,195 1020,210 4,4');
      pushDraw('#CBD5E1', null, 0, 'roundrectangle 855,230 990,245 4,4');
      pushDraw('#0A1633', null, 0, 'roundrectangle 855,360 1020,365 2,2');
      pushDraw('none', '#2563EB', 6, 'bezier 855,345 890,295 925,355 965,315');
      pushDraw('none', '#2563EB', 6, 'bezier 965,315 985,335 1005,305 1025,330');
      // Pen nib
      pushDraw('#C9A227', '#0A1633', 3, 'polygon 1020,285 1085,215 1105,235 1040,305');
      break;

    case 'split-pdf':
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 790,175 910,365 12,12');
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 965,245 1085,435 12,12');
      pushDraw('none', '#F59E0B', 5, 'line 937,135 937,495');
      pushDraw('#F59E0B', null, 0, 'circle 915,430 915,410');
      pushDraw('#F59E0B', null, 0, 'circle 960,430 960,410');
      break;

    case 'protect-pdf':
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 830,150 1045,455 18,18');
      // Shield + padlock center
      pushDraw('none', '#2563EB', 12, 'arc 890,210 985,320 180,360');
      pushDraw('#1D4ED8', '#60A5FA', 4, 'roundrectangle 875,280 1000,395 16,16');
      pushDraw('#FFFFFF', null, 0, 'circle 937,330 937,316');
      pushDraw('#FFFFFF', null, 0, 'rectangle 931,330 944,360');
      break;

    case 'jpg-to-pdf':
      pushDraw('#38BDF8', '#FFFFFF', 4, 'roundrectangle 780,180 915,315 14,14');
      pushDraw('#FDE047', null, 0, 'circle 820,218 820,204');
      pushDraw('#0284C7', null, 0, 'polygon 792,302 840,248 872,280 890,260 905,302');
      pushDraw(pal.accentLight, null, 0, 'polygon 926,245 962,245 962,230 988,255 962,280 962,265 926,265');
      pushDraw('#FFFFFF', pal.accent, 4, 'roundrectangle 995,180 1105,355 14,14');
      pushDraw('#EF4444', null, 0, 'roundrectangle 995,180 1105,235 14,14');
      break;

    case 'edit-pdf':
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 805,145 1035,455 16,16');
      pushDraw('#DBEAFE', null, 0, 'roundrectangle 835,190 1005,235 8,8');
      pushDraw('#1D4ED8', null, 0, 'roundrectangle 850,207 955,219 4,4');
      pushDraw('#E2E8F0', null, 0, 'roundrectangle 835,260 1005,274 4,4');
      pushDraw('#E2E8F0', null, 0, 'roundrectangle 835,290 970,304 4,4');
      pushDraw('#C9A227', '#0A1633', 3, 'polygon 985,395 1095,280 1120,305 1010,420');
      break;

    case 'remove-pages-pdf':
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 785,170 895,335 12,12');
      pushDraw('#FEE2E2', '#EF4444', 4, 'roundrectangle 885,220 995,385 12,12');
      pushDraw('none', '#EF4444', 8, 'line 908,260 972,345');
      pushDraw('none', '#EF4444', 8, 'line 972,260 908,345');
      pushDraw('#FFFFFF', pal.accentLight, 3, 'roundrectangle 985,170 1095,335 12,12');
      break;

    case 'reduce-pdf-email':
      // Envelope + small PDF card
      pushDraw('#FFFFFF', pal.accentLight, 4, 'roundrectangle 795,230 1080,435 18,18');
      pushDraw('none', '#1D4ED8', 5, 'polyline 798,236 937,345 1076,236');
      pushDraw('#10B981', '#FFFFFF', 3, 'roundrectangle 885,140 990,260 12,12');
      pushDraw('#FFFFFF', null, 0, 'roundrectangle 908,170 967,184 4,4');
      pushDraw('#FFFFFF', null, 0, 'roundrectangle 908,198 955,210 4,4');
      break;

    case 'check-plagiarism':
      pushDraw('#FFFFFF', pal.accent, 3, 'roundrectangle 800,150 1020,440 16,16');
      pushDraw('#FEF3C7', null, 0, 'roundrectangle 830,195 985,215 4,4');
      pushDraw('#FDE68A', null, 0, 'roundrectangle 830,235 960,255 4,4');
      pushDraw('#E2E8F0', null, 0, 'roundrectangle 830,275 985,295 4,4');
      // Magnifying glass
      pushDraw('rgba(201,162,39,0.25)', '#C9A227', 10, 'circle 985,335 985,260');
      pushDraw('none', '#C9A227', 14, 'line 1038,388 1092,442');
      break;

    case 'paraphrasing-tool':
      pushDraw('#FFFFFF', pal.accent, 3, 'roundrectangle 780,170 925,310 14,14');
      pushDraw('#FEF3C7', pal.accent, 3, 'roundrectangle 950,305 1095,445 14,14');
      pushDraw('none', pal.accentLight, 10, 'arc 850,150 1060,360 280,20');
      pushDraw(pal.accentLight, null, 0, 'polygon 1035,235 1070,265 1025,275');
      pushDraw(pal.accent, null, 0, 'roundrectangle 805,215 900,230 4,4');
      pushDraw('#0A1633', null, 0, 'roundrectangle 975,355 1070,370 4,4');
      break;

    case 'seo-friendly-article':
      pushDraw('#FFFFFF', pal.accent, 3, 'roundrectangle 790,155 1085,465 18,18');
      pushDraw('#10B981', null, 0, 'roundrectangle 825,290 865,430 6,6');
      pushDraw('#3B82F6', null, 0, 'roundrectangle 885,245 925,430 6,6');
      pushDraw('#C9A227', null, 0, 'roundrectangle 945,195 985,430 6,6');
      pushDraw('#F59E0B', null, 0, 'roundrectangle 1005,175 1045,430 6,6');
      pushDraw('none', '#0A1633', 6, 'polyline 845,275 905,230 965,180 1025,160');
      break;

    case 'website-seo-score':
      // Gauge / Speedometer arc
      pushDraw('none', '#334155', 22, 'arc 815,205 1060,450 160,20');
      pushDraw('none', '#10B981', 22, 'arc 815,205 1060,450 280,20');
      pushDraw('none', '#C9A227', 22, 'arc 815,205 1060,450 160,280');
      pushDraw('#FFFFFF', null, 0, 'circle 937,330 937,310');
      pushDraw('#C9A227', null, 0, 'polygon 932,330 1025,245 944,338');
      pushDraw('#10B981', null, 0, 'roundrectangle 875,415 1000,460 12,12');
      break;

    case 'generate-meta-tags':
      pushDraw('#0F172A', pal.accent, 4, 'roundrectangle 780,175 1095,435 16,16');
      // Code brackets < />
      pushDraw('none', pal.accentLight, 10, 'polyline 855,255 810,305 855,355');
      pushDraw('none', pal.accentLight, 10, 'line 950,240 915,370');
      pushDraw('none', pal.accentLight, 10, 'polyline 1015,255 1060,305 1015,355');
      pushDraw(pal.accent, null, 0, 'roundrectangle 810,390 1065,408 6,6');
      break;

    case 'count-words-essay':
      pushDraw('#FFFFFF', pal.accent, 3, 'roundrectangle 795,150 1080,455 16,16');
      pushDraw('#0A1633', null, 0, 'roundrectangle 825,190 960,206 4,4');
      pushDraw('#CBD5E1', null, 0, 'roundrectangle 825,225 1045,240 4,4');
      pushDraw('#CBD5E1', null, 0, 'roundrectangle 825,255 1015,270 4,4');
      pushDraw('#C9A227', null, 0, 'roundrectangle 825,315 925,415 12,12');
      pushDraw('#0A1633', null, 0, 'roundrectangle 945,315 1045,415 12,12');
      break;

    case 'remove-ai-detection':
      // Shield with checkmark + sparkles
      pushDraw(pal.accent, '#FFFFFF', 4, 'polygon 937,150 1060,205 1040,375 937,465 835,375 815,205');
      pushDraw('none', '#0A1633', 14, 'polyline 885,310 925,355 995,255');
      pushDraw('#FFFFFF', null, 0, 'circle 805,155 805,142');
      pushDraw('#FFFFFF', null, 0, 'circle 1075,425 1075,412');
      break;

    case 'youtube-title-generator':
      pushDraw('#EF4444', '#FFFFFF', 4, 'roundrectangle 795,205 1080,385 36,36');
      pushDraw('#FFFFFF', null, 0, 'polygon 910,250 910,340 990,295');
      pushDraw(pal.accent, null, 0, 'roundrectangle 795,410 1080,445 10,10');
      break;

    case 'instagram-hashtags':
      // Large # hashtag geometry
      pushDraw('none', pal.accentLight, 18, 'line 895,180 865,450');
      pushDraw('none', pal.accentLight, 18, 'line 995,180 965,450');
      pushDraw('none', '#FFFFFF', 18, 'line 805,265 1065,265');
      pushDraw('none', '#FFFFFF', 18, 'line 790,365 1050,365');
      break;

    case 'write-email-fast':
      pushDraw('#FFFFFF', pal.accent, 4, 'roundrectangle 790,210 1085,425 18,18');
      pushDraw('none', '#C9A227', 6, 'polyline 795,216 937,330 1080,216');
      // Lightning speed bolt badge
      pushDraw('#F59E0B', '#FFFFFF', 3, 'polygon 1015,130 970,215 1010,215 985,295 1060,195 1018,195');
      break;

    case 'video-to-gif':
      // Filmstrip + GIF badge
      pushDraw('#1E1B4B', pal.accentLight, 4, 'roundrectangle 780,190 950,375 16,16');
      pushDraw('#FFFFFF', null, 0, 'polygon 845,245 845,320 905,282');
      pushDraw(pal.accentLight, null, 0, 'polygon 962,272 996,272 996,256 1020,282 996,308 996,292 962,292');
      pushDraw(pal.accent, '#FFFFFF', 4, 'roundrectangle 1025,215 1110,350 16,16');
      break;

    case 'make-meme-online':
      pushDraw('#FFFFFF', pal.accentLight, 4, 'roundrectangle 810,165 1065,465 16,16');
      pushDraw('#0A1633', null, 0, 'roundrectangle 830,185 1045,235 8,8');
      pushDraw(pal.accent, null, 0, 'circle 937,315 937,260');
      pushDraw('#FFFFFF', null, 0, 'circle 915,302 915,292');
      pushDraw('#FFFFFF', null, 0, 'circle 960,302 960,292');
      pushDraw('none', '#FFFFFF', 6, 'arc 905,305 970,350 15,165');
      pushDraw('#0A1633', null, 0, 'roundrectangle 830,395 1045,445 8,8');
      break;

    case 'compress-gif':
      pushDraw(pal.accent, '#FFFFFF', 4, 'roundrectangle 855,175 1020,385 18,18');
      pushDraw('#FFFFFF', null, 0, 'roundrectangle 885,210 990,295 10,10');
      pushDraw('#10B981', null, 0, 'polygon 780,265 828,265 828,245 855,280 828,315 828,295 780,295');
      pushDraw('#10B981', null, 0, 'polygon 1095,265 1047,265 1047,245 1020,280 1047,315 1047,295 1095,295');
      pushDraw('#10B981', null, 0, 'roundrectangle 860,415 1015,460 12,12');
      break;

    case 'gif-to-mp4':
      pushDraw(pal.accent, '#FFFFFF', 4, 'roundrectangle 780,200 895,365 14,14');
      pushDraw(pal.accentLight, null, 0, 'polygon 910,272 952,272 952,256 978,282 952,308 952,292 910,292');
      pushDraw('#111827', '#C4B5FD', 4, 'roundrectangle 990,190 1105,375 14,14');
      pushDraw('#7C3AED', null, 0, 'circle 1048,282 1048,245');
      pushDraw('#FFFFFF', null, 0, 'polygon 1036,262 1036,302 1070,282');
      break;

    case 'webp-animation':
      // Stacked layered motion cards
      pushDraw('rgba(124,58,237,0.45)', pal.accentLight, 3, 'roundrectangle 790,155 965,335 16,16');
      pushDraw('rgba(167,139,250,0.65)', '#FFFFFF', 3, 'roundrectangle 845,205 1020,385 16,16');
      pushDraw('#FFFFFF', pal.accent, 4, 'roundrectangle 900,255 1075,435 16,16');
      pushDraw(pal.accent, null, 0, 'polygon 970,310 970,380 1025,345');
      break;

    case 'trim-video':
      // Timeline scrubber + trim brackets
      pushDraw('#111827', pal.accentLight, 3, 'roundrectangle 780,235 1095,380 14,14');
      pushDraw(pal.accent, null, 0, 'roundrectangle 840,250 1025,365 8,8');
      pushDraw('#F59E0B', null, 0, 'roundrectangle 832,215 848,400 6,6');
      pushDraw('#F59E0B', null, 0, 'roundrectangle 1018,215 1034,400 6,6');
      pushDraw('#FFFFFF', null, 0, 'polygon 915,280 915,335 960,308');
      break;

    case 'mp4-to-mp3':
      // Audio waveform equalizer bars
      for (let idx = 0; idx < 9; idx++) {
        const bx = 790 + idx * 34;
        const heights = [60, 120, 180, 230, 140, 240, 190, 110, 70];
        const bh = heights[idx];
        const top = Math.round(315 - bh / 2);
        pushDraw(idx % 2 === 0 ? pal.accentLight : '#FFFFFF', null, 0, `roundrectangle ${bx},${top} ${bx + 20},${top + bh} 10,10`);
      }
      break;

    case 'gif-from-images':
      pushDraw('#38BDF8', '#FFFFFF', 3, 'roundrectangle 780,160 885,295 12,12');
      pushDraw('#A78BFA', '#FFFFFF', 3, 'roundrectangle 900,195 1005,330 12,12');
      pushDraw('#F472B6', '#FFFFFF', 3, 'roundrectangle 1000,245 1100,380 12,12');
      pushDraw('#FFFFFF', null, 0, 'roundrectangle 865,410 1010,455 12,12');
      break;

    case 'change-gif-speed':
      pushDraw('none', '#4C1D95', 20, 'arc 815,205 1060,450 160,20');
      pushDraw('none', pal.accentLight, 20, 'arc 815,205 1060,450 160,330');
      pushDraw('#FFFFFF', null, 0, 'circle 937,330 937,312');
      pushDraw('#F59E0B', null, 0, 'polygon 930,330 1035,255 946,338');
      pushDraw('#FFFFFF', null, 0, 'polygon 860,420 860,460 895,440');
      pushDraw('#FFFFFF', null, 0, 'polygon 900,420 900,460 935,440');
      pushDraw('#FFFFFF', null, 0, 'polygon 940,420 940,460 975,440');
      break;

    case 'resize-gif-whatsapp':
      // Mobile phone frame + WhatsApp emerald ring + GIF square
      pushDraw('#111827', '#FFFFFF', 4, 'roundrectangle 860,130 1015,490 26,26');
      pushDraw('#10B981', null, 0, 'roundrectangle 878,165 997,445 12,12');
      pushDraw(pal.accent, '#FFFFFF', 3, 'roundrectangle 895,235 980,355 12,12');
      pushDraw('#FFFFFF', null, 0, 'polygon 925,270 925,320 960,295');
      break;

    default:
      pushDraw(pal.accent, '#FFFFFF', 4, 'circle 937,315 937,205');
  }

  return args;
}

for (const item of COVERS) {
  const pal = PALETTE[item.category];
  const outFile = path.join(OUT_DIR, item.file);

  const cmdArgs = [
    '-size', '1200x630',
    `xc:${pal.bgTop}`,
    // Subtle corner glow circle
    '-fill', pal.accent,
    '-draw', 'circle 1180,40 1180,-260',
    '-fill', pal.bgTop,
    '-draw', 'circle 1180,40 1180,-120',
    // Brand top gold accent rule
    '-fill', '#C9A227',
    '-stroke', 'none',
    '-draw', 'roundrectangle 72,82 140,89 3,3',
    '-font', FONT_BOLD,
    '-pointsize', '26',
    // Bespoke right-side illustration
    ...buildMotifArgs(item, pal),
    // Category badge pill (clean rectangular badge matching site theme)
    '-fill', pal.accent,
    '-stroke', 'none',
    '-draw', 'roundrectangle 72,115 410,156 10,10',
    '(',
      '-size', '320x38', '-background', 'none',
      '-fill', pal.badgeText,
      '-font', FONT_BOLD,
      '-pointsize', '18',
      '-gravity', 'West',
      `label:${item.badge}`,
    ')',
    '-gravity', 'NorthWest', '-geometry', '+90+117', '-composite',
    // Wrapped Article Title (crisp large heading)
    '(',
      '-size', '610x240', '-background', 'none',
      '-fill', '#FFFFFF',
      '-font', FONT_BOLD,
      '-pointsize', '46',
      '-interline-spacing', '8',
      '-gravity', 'NorthWest',
      `caption:${item.title}`,
    ')',
    '-gravity', 'NorthWest', '-geometry', '+72+185', '-composite',
    // Subtitle below title
    '(',
      '-size', '600x80', '-background', 'none',
      '-fill', pal.highlight,
      '-font', FONT_REG,
      '-pointsize', '24',
      '-interline-spacing', '4',
      '-gravity', 'NorthWest',
      `caption:${item.subtitle}`,
    ')',
    '-gravity', 'NorthWest', '-geometry', '+72+415', '-composite',
    // Bottom footer brand pill strip
    '-fill', 'rgba(255,255,255,0.10)',
    '-stroke', 'none',
    '-draw', 'roundrectangle 72,502 580,554 12,12',
    '(',
      '-size', '490x44', '-background', 'none',
      '-fill', '#E5C158',
      '-font', FONT_BOLD,
      '-pointsize', '20',
      '-gravity', 'West',
      'label:freetoolsnosignup.com  •  Free · No Signup',
    ')',
    '-gravity', 'NorthWest', '-geometry', '+92+506', '-composite',
    '-quality', '90',
    outFile,
  ];

  execFileSync('convert', cmdArgs, { stdio: 'inherit' });
}

console.log(`Generated ${COVERS.length} unique 1200x630 blog covers in ${OUT_DIR}`);
