import React, { useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Plus, Printer, Trash2, Upload, FileText } from 'lucide-react';

type ResumeTemplateId = 'modern-blue' | 'classic-black' | 'creative-purple';

interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  years: string;
  details: string;
}

interface EducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

function sanitizeAscii(str: string): string {
  return str.replace(/[^\x20-\x7E]/g, '-');
}

export const ResumeBuilderProTool: React.FC = () => {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [template, setTemplate] = useState<ResumeTemplateId>('modern-blue');

  const [fullName, setFullName] = useState('Aarav Sharma');
  const [headline, setHeadline] = useState('Senior Product Designer & Frontend Developer');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [email, setEmail] = useState('aarav.sharma@example.com');
  const [city, setCity] = useState('Bengaluru, India');
  const [summary, setSummary] = useState(
    'Product-focused web engineer with 6+ years building fast browser tools, conversion-ready SaaS dashboards, and clean design systems.',
  );
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');

  const [experiences, setExperiences] = useState<ExperienceEntry[]>([
    {
      id: 'exp-1',
      company: 'NovaWeb Studio',
      role: 'Lead Frontend Engineer',
      years: '2022 – Present',
      details: 'Built zero-latency client-side productivity apps serving 120K+ monthly active users.',
    },
    {
      id: 'exp-2',
      company: 'PixelCraft Labs',
      role: 'UI/UX Developer',
      years: '2019 – 2022',
      details: 'Designed responsive React workflows and improved checkout completion by 28%.',
    },
  ]);

  const [education, setEducation] = useState<EducationEntry[]>([
    {
      id: 'edu-1',
      degree: 'B.Tech in Computer Science',
      school: 'National Institute of Technology',
      year: '2019',
    },
  ]);

  const [skills, setSkills] = useState<string[]>([
    'React',
    'TypeScript',
    'Tailwind CSS',
    'UI/UX Design',
    'SEO Optimization',
    'PDF-lib',
  ]);
  const [skillInput, setSkillInput] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const handlePhotoUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean || skills.includes(clean)) return;
    setSkills((prev) => [...prev, clean]);
    setSkillInput('');
  };

  const handleDownloadTxt = () => {
    const txt = [
      `${fullName} — ${headline}`,
      `${phone} | ${email} | ${city}`,
      '',
      'PROFESSIONAL SUMMARY',
      summary,
      '',
      'EXPERIENCE',
      ...experiences.map(
        (e) => `${e.role} @ ${e.company} (${e.years})\n  ${e.details}`,
      ),
      '',
      'EDUCATION',
      ...education.map((ed) => `${ed.degree} — ${ed.school} (${ed.year})`),
      '',
      'SKILLS',
      skills.join(', '),
    ].join('\n');

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(fullName || 'resume').toLowerCase().replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4 1-page
      const { width, height } = page.getSize();
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const fontReg = await pdfDoc.embedFont(StandardFonts.Helvetica);

      const accent =
        template === 'modern-blue'
          ? rgb(29 / 255, 78 / 255, 216 / 255)
          : template === 'creative-purple'
            ? rgb(124 / 255, 58 / 255, 237 / 255)
            : rgb(17 / 255, 17 / 255, 17 / 255);
      const headerBg =
        template === 'modern-blue'
          ? rgb(10 / 255, 22 / 255, 51 / 255)
          : template === 'creative-purple'
            ? rgb(91 / 255, 33 / 255, 182 / 255)
            : rgb(20 / 255, 20 / 255, 20 / 255);

      // Header Banner
      page.drawRectangle({ x: 0, y: height - 118, width, height: 118, color: headerBg });
      page.drawText(sanitizeAscii(fullName || 'Your Name'), {
        x: 38,
        y: height - 48,
        size: 22,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      page.drawText(sanitizeAscii(headline), {
        x: 38,
        y: height - 68,
        size: 11,
        font: fontReg,
        color: rgb(0.9, 0.92, 0.98),
      });
      page.drawText(sanitizeAscii(`${phone}  |  ${email}  |  ${city}`), {
        x: 38,
        y: height - 90,
        size: 9.5,
        font: fontReg,
        color: rgb(0.82, 0.85, 0.92),
      });

      if (photoDataUrl) {
        try {
          const imgBytes = await fetch(photoDataUrl).then((r) => r.arrayBuffer());
          const img = photoDataUrl.includes('image/jpeg')
            ? await pdfDoc.embedJpg(imgBytes)
            : await pdfDoc.embedPng(imgBytes);
          page.drawImage(img, { x: width - 108, y: height - 102, width: 70, height: 70 });
        } catch {
          // Ignore malformed photo
        }
      }

      let cursorY = height - 146;
      const drawSectionHeading = (title: string) => {
        page.drawText(title, { x: 38, y: cursorY, size: 11, font: fontBold, color: accent });
        page.drawRectangle({ x: 38, y: cursorY - 5, width: width - 76, height: 1.5, color: accent });
        cursorY -= 20;
      };

      drawSectionHeading('PROFESSIONAL SUMMARY');
      for (const line of wrapText(sanitizeAscii(summary), 88)) {
        if (cursorY < 60) break;
        page.drawText(line, { x: 38, y: cursorY, size: 10, font: fontReg, color: rgb(0.18, 0.2, 0.25) });
        cursorY -= 14;
      }

      cursorY -= 10;
      drawSectionHeading('WORK EXPERIENCE');
      for (const exp of experiences) {
        if (cursorY < 90) break;
        page.drawText(sanitizeAscii(`${exp.role} — ${exp.company}`), {
          x: 38,
          y: cursorY,
          size: 10.5,
          font: fontBold,
          color: rgb(0.06, 0.09, 0.16),
        });
        page.drawText(sanitizeAscii(exp.years), {
          x: width - 135,
          y: cursorY,
          size: 9.5,
          font: fontReg,
          color: rgb(0.4, 0.45, 0.55),
        });
        cursorY -= 14;
        for (const line of wrapText(sanitizeAscii(exp.details), 86)) {
          if (cursorY < 70) break;
          page.drawText(`• ${line}`, { x: 44, y: cursorY, size: 9.5, font: fontReg, color: rgb(0.22, 0.25, 0.32) });
          cursorY -= 13;
        }
        cursorY -= 6;
      }

      cursorY -= 6;
      drawSectionHeading('EDUCATION');
      for (const edu of education) {
        if (cursorY < 65) break;
        page.drawText(sanitizeAscii(`${edu.degree} — ${edu.school} (${edu.year})`), {
          x: 38,
          y: cursorY,
          size: 10,
          font: fontReg,
          color: rgb(0.12, 0.16, 0.24),
        });
        cursorY -= 16;
      }

      cursorY -= 8;
      drawSectionHeading('SKILLS');
      for (const line of wrapText(sanitizeAscii(skills.join('  •  ')), 88)) {
        if (cursorY < 45) break;
        page.drawText(line, { x: 38, y: cursorY, size: 10, font: fontReg, color: rgb(0.12, 0.16, 0.24) });
        cursorY -= 14;
      }

      const saved = await pdfDoc.save();
      const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(fullName || 'resume').toLowerCase().replace(/\s+/g, '-')}-${template}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const templateStyles: Record<
    ResumeTemplateId,
    { label: string; headerBg: string; accentText: string; border: string; tagBg: string }
  > = {
    'modern-blue': {
      label: 'Modern Blue',
      headerBg: 'bg-[#0A1633] text-white border-b-4 border-[#1D4ED8]',
      accentText: 'text-[#1D4ED8] border-[#1D4ED8]',
      border: 'border-[#1D4ED8]/25',
      tagBg: 'bg-[#1D4ED8]/10 text-[#1D4ED8]',
    },
    'classic-black': {
      label: 'Classic Black',
      headerBg: 'bg-[#111111] text-white border-b-4 border-[#6B7280]',
      accentText: 'text-[#111111] border-[#111111]',
      border: 'border-[#111111]/25',
      tagBg: 'bg-[#111111]/10 text-[#111111]',
    },
    'creative-purple': {
      label: 'Creative Purple',
      headerBg: 'bg-gradient-to-r from-[#5B21B6] to-[#7C3AED] text-white border-b-4 border-[#C9A227]',
      accentText: 'text-[#7C3AED] border-[#7C3AED]',
      border: 'border-[#7C3AED]/25',
      tagBg: 'bg-[#7C3AED]/10 text-[#6D28D9]',
    },
  };

  const st = templateStyles[template];

  return (
    <div className="bg-white rounded-2xl border border-[#0A1633]/12 shadow-sm p-5 sm:p-8 space-y-6">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
        className="hidden"
      />

      {/* Template Switcher + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF8F3] p-4 rounded-xl border border-[#0A1633]/10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]/70 mr-1">
            Template:
          </span>
          {(Object.keys(templateStyles) as ResumeTemplateId[]).map((tid) => (
            <button
              key={tid}
              type="button"
              onClick={() => setTemplate(tid)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                template === tid
                  ? 'bg-[#0A1633] text-white border-[#0A1633]'
                  : 'bg-white text-[#0A1633] border-[#0A1633]/15'
              }`}
            >
              {templateStyles[tid].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A1633] hover:bg-[#13254D] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Building PDF...' : 'Download 1-Page PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>TXT</span>
          </button>
        </div>
      </div>

      {/* Form + Live Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Structured Resume Form */}
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Headline / Target Role</span>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Phone</span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm"
              />
            </label>
            <label className="block text-xs">
              <span className="font-semibold text-[#0A1633]">City / Location</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full h-9 px-3 rounded-lg border border-[#0A1633]/20 text-sm"
              />
            </label>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#0A1633]/20 text-xs font-semibold text-[#0A1633] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{photoDataUrl ? 'Change Photo' : 'Optional Photo'}</span>
              </button>
              {photoDataUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl('')}
                  className="h-9 px-2.5 text-xs text-red-600 font-semibold cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <label className="block text-xs">
            <span className="font-semibold text-[#0A1633]">Professional Summary</span>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="mt-1 w-full p-3 rounded-lg border border-[#0A1633]/20 text-sm"
            />
          </label>

          {/* Experience Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">Experience</span>
              <button
                type="button"
                onClick={() =>
                  setExperiences((prev) => [
                    ...prev,
                    { id: `exp-${Date.now()}`, company: 'Company', role: 'Role Title', years: '2024 – 2026', details: 'Key achievement or responsibility.' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>
            {experiences.map((exp, idx) => (
              <div key={exp.id} className="p-3 rounded-xl bg-[#FAF8F3] border border-[#0A1633]/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0A1633]/65">Role #{idx + 1}</span>
                  {experiences.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setExperiences((prev) => prev.filter((item) => item.id !== exp.id))}
                      className="text-red-600 cursor-pointer"
                      aria-label="Remove experience"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) =>
                      setExperiences((prev) => prev.map((x) => (x.id === exp.id ? { ...x, company: e.target.value } : x)))
                    }
                    placeholder="Company"
                    className="h-8 px-2.5 rounded border border-[#0A1633]/20 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) =>
                      setExperiences((prev) => prev.map((x) => (x.id === exp.id ? { ...x, role: e.target.value } : x)))
                    }
                    placeholder="Role"
                    className="h-8 px-2.5 rounded border border-[#0A1633]/20 bg-white text-xs"
                  />
                  <input
                    type="text"
                    value={exp.years}
                    onChange={(e) =>
                      setExperiences((prev) => prev.map((x) => (x.id === exp.id ? { ...x, years: e.target.value } : x)))
                    }
                    placeholder="Years"
                    className="h-8 px-2.5 rounded border border-[#0A1633]/20 bg-white text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.details}
                  onChange={(e) =>
                    setExperiences((prev) => prev.map((x) => (x.id === exp.id ? { ...x, details: e.target.value } : x)))
                  }
                  placeholder="Highlights & achievements"
                  className="w-full p-2 rounded border border-[#0A1633]/20 bg-white text-xs"
                />
              </div>
            ))}
          </div>

          {/* Education Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0A1633]">Education</span>
              <button
                type="button"
                onClick={() =>
                  setEducation((prev) => [
                    ...prev,
                    { id: `edu-${Date.now()}`, degree: 'Degree', school: 'University', year: '2024' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Education
              </button>
            </div>
            {education.map((edu) => (
              <div key={edu.id} className="grid grid-cols-1 sm:grid-cols-7 gap-2 items-center">
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) =>
                    setEducation((prev) => prev.map((x) => (x.id === edu.id ? { ...x, degree: e.target.value } : x)))
                  }
                  placeholder="Degree"
                  className="sm:col-span-3 h-8 px-2.5 rounded border border-[#0A1633]/20 text-xs"
                />
                <input
                  type="text"
                  value={edu.school}
                  onChange={(e) =>
                    setEducation((prev) => prev.map((x) => (x.id === edu.id ? { ...x, school: e.target.value } : x)))
                  }
                  placeholder="School"
                  className="sm:col-span-2 h-8 px-2.5 rounded border border-[#0A1633]/20 text-xs"
                />
                <input
                  type="text"
                  value={edu.year}
                  onChange={(e) =>
                    setEducation((prev) => prev.map((x) => (x.id === edu.id ? { ...x, year: e.target.value } : x)))
                  }
                  placeholder="Year"
                  className="h-8 px-2 rounded border border-[#0A1633]/20 text-xs"
                />
                {education.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setEducation((prev) => prev.filter((x) => x.id !== edu.id))}
                    className="text-red-600 flex justify-center cursor-pointer"
                    aria-label="Remove education"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Skills Tag Builder */}
          <div className="space-y-2">
            <span className="block text-xs font-bold uppercase tracking-wider text-[#0A1633]">Skills</span>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type skill & press Add..."
                className="flex-1 h-9 px-3 rounded-lg border border-[#0A1633]/20 text-xs"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-4 h-9 rounded-lg bg-[#0A1633] text-white text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => setSkills((prev) => prev.filter((x) => x !== sk))}
                  title="Click to remove skill"
                  className="px-2.5 py-1 rounded-md bg-[#FAF8F3] border border-[#0A1633]/15 text-xs font-medium text-[#0A1633] hover:bg-red-50 hover:border-red-200 cursor-pointer"
                >
                  {sk} ×
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live 1-Page Preview */}
        <div
          id="notion-printable-sheet"
          className={`rounded-xl border ${st.border} bg-white shadow-md overflow-hidden`}
        >
          <div className={`p-5 flex items-center justify-between gap-4 ${st.headerBg}`}>
            <div className="min-w-0">
              <h2 className="font-display font-extrabold text-xl sm:text-2xl truncate">
                {fullName || 'Your Name'}
              </h2>
              <p className="text-xs sm:text-sm opacity-90">{headline}</p>
              <p className="mt-2 text-[11px] opacity-80">
                {phone} · {email} · {city}
              </p>
            </div>
            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="Resume portrait"
                className="w-16 h-16 rounded-lg object-cover border-2 border-white/60 shrink-0"
              />
            )}
          </div>

          <div className="p-5 space-y-4 text-xs sm:text-sm text-[#0A1633]">
            <div>
              <h3 className={`font-bold uppercase tracking-wider text-xs pb-1 border-b ${st.accentText}`}>
                Summary
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#0A1633]/85">{summary}</p>
            </div>

            <div>
              <h3 className={`font-bold uppercase tracking-wider text-xs pb-1 border-b ${st.accentText}`}>
                Experience
              </h3>
              <div className="mt-2 space-y-2.5">
                {experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs">{exp.role} — {exp.company}</span>
                      <span className="text-[11px] text-[#0A1633]/60">{exp.years}</span>
                    </div>
                    <p className="text-xs text-[#0A1633]/80 mt-0.5">{exp.details}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className={`font-bold uppercase tracking-wider text-xs pb-1 border-b ${st.accentText}`}>
                Education
              </h3>
              <div className="mt-2 space-y-1">
                {education.map((edu) => (
                  <div key={edu.id} className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{edu.degree} — {edu.school}</span>
                    <span className="text-[#0A1633]/60">{edu.year}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className={`font-bold uppercase tracking-wider text-xs pb-1 border-b ${st.accentText}`}>
                Skills
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skills.map((sk) => (
                  <span key={sk} className={`px-2 py-0.5 rounded text-[11px] font-semibold ${st.tagBg}`}>
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
