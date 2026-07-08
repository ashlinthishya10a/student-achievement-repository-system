import React, { useEffect, useState, useRef } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import LightSidebarTemplate from "./templates/LightSidebarTemplate";
import DarkSidebarTemplate from "./templates/DarkSidebarTemplate";
import PremiumHeaderTemplate from "./templates/PremiumHeaderTemplate";

const SECTION_VISIBILITY_DEFAULT = {
  summary: true,
  contact: true,
  education: true,
  skills: true,
  languages: true,
  experience: true,
  projects: true,
  certifications: true,
  activities: true,
  extraFields: true,
  customSections: true,
};

const EXPERIENCE_GROUPS = [
  { key: "internships", title: "Internship Experience" },
  { key: "placements", title: "Placement Experience" },
];

const SECTION_VISIBILITY_OPTIONS = [
  { key: "summary", label: "Objective" },
  { key: "contact", label: "Contact" },
  { key: "education", label: "Education" },
  { key: "skills", label: "Skills" },
  { key: "languages", label: "Languages" },
  { key: "experience", label: "Experience" },
  { key: "projects", label: "Projects" },
  { key: "certifications", label: "Certifications" },
  { key: "activities", label: "Activities" },
  { key: "extraFields", label: "Extra Fields" },
  { key: "customSections", label: "Custom Sections" },
];

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function safeString(value, fallback = "") {
  if (value === null || value === undefined) return fallback;
  const text = String(value).trim();
  return text || fallback;
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function formatMonthYear(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatRange(fromDate, toDate) {
  const from = formatMonthYear(fromDate);
  const to = toDate ? formatMonthYear(toDate) : "Present";
  if (from && to) return `${from} - ${to}`;
  if (from) return `${from} - ${to}`;
  return to;
}

function splitList(text) {
  return safeString(text)
    .split(/[\n,;]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function splitBullets(text) {
  return safeString(text)
    .split(/\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function mapAchievementItem(item) {
  return {
    id: uid(),
    title: safeString(item?.title, "Untitled entry"),
    organization: safeString(item?.companyName),
    period: formatRange(item?.fromDate, item?.toDate),
    description: safeString(item?.shortDescription || item?.description),
  };
}

function countEntries(uploads, keys) {
  return keys.reduce((total, key) => total + safeArray(uploads?.[key]).length, 0);
}

function buildObjective({ userInfo, uploads }) {
  const year = safeString(userInfo?.yearOfStudy);
  const internshipCount = safeArray(uploads?.Internships).length;
  const courseCount = safeArray(uploads?.Course).length;
  const activityCount = countEntries(uploads, [
    "Achievements (Co-Curriculum)",
    "Participation",
    "Extra-Curricular Activities",
  ]);

  const highlights = [];

  if (internshipCount) {
    highlights.push(`${internshipCount} internship${internshipCount === 1 ? "" : "s"}`);
  }

  if (courseCount) {
    highlights.push(`${courseCount} course${courseCount === 1 ? "" : "s"}`);
  }

  if (activityCount) {
    highlights.push(`${activityCount} activity${activityCount === 1 ? "" : "ies"}`);
  }

  const highlightText = highlights.length
    ? `with ${highlights.join(", ")}`
    : "with practical learning and strong academic motivation";

  return `${year ? `${year}-year ` : ""}student seeking opportunities to apply academic knowledge, build practical experience, and grow professionally ${highlightText}.`;
}

function buildInitialDraft({ userInfo, cgpa, uploads }) {
  const studyPeriod = [formatMonthYear(userInfo?.startOfStudy), formatMonthYear(userInfo?.endOfStudy)]
    .filter(Boolean)
    .join(" - ");

  return {
    profile: {
      name: safeString(userInfo?.name, "Student"),
      designation: safeString(
        userInfo?.yearOfStudy ? `${userInfo.yearOfStudy} Year Student` : "Student"
      ),
      objective: buildObjective({ userInfo, uploads }),
      email: safeString(userInfo?.email),
      phone: "",
      location: "",
      linkedin: "",
    },
    education: {
      degree: "",
      specialization: "",
      institution: "",
      studyPeriod,
      cgpa: safeString(
        cgpa !== "" && cgpa !== null && cgpa !== undefined ? cgpa : userInfo?.cgpa
      ),
      keyCourses: safeArray(uploads?.Course)
        .map((item) => safeString(item?.title))
        .filter(Boolean)
        .join(", "),
    },
    skillsText: "",
    languagesText: "",
    experience: {
      internships: safeArray(uploads?.Internships).map(mapAchievementItem),
      placements: safeArray(uploads?.Placement).map(mapAchievementItem),
    },
    projects: [],
    certifications: [
      ...safeArray(uploads?.Course),
      ...safeArray(uploads?.["Competitive Exams"]),
    ].map(mapAchievementItem),
    activities: [
      ...safeArray(uploads?.["Achievements (Co-Curriculum)"]),
      ...safeArray(uploads?.Participation),
      ...safeArray(uploads?.["Extra-Curricular Activities"]),
      ...safeArray(uploads?.["Higher Education"]),
    ].map(mapAchievementItem),
    extraFields: [],
    customSections: [],
  };
}

function sanitizeFileName(value) {
  return safeString(value, "student")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "student";
}

function Field({ label, value, onChange, placeholder = "", type = "text", rows = 3 }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      {type === "textarea" ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      )}
    </label>
  );
}

function SectionPanel({ title, description, actions, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function ToggleChip({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-blue-300">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
      <span>{label}</span>
    </label>
  );
}

function EntryCard({ entry, fields, onChange, onRemove }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-800">Editable item</p>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50"
        >
          Remove
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key} className={field.fullWidth ? "sm:col-span-2" : ""}>
            <Field
              label={field.label}
              type={field.type || "text"}
              rows={field.rows || 3}
              value={entry[field.key]}
              placeholder={field.placeholder || ""}
              onChange={(nextValue) => onChange(field.key, nextValue)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function createEmptyExtraField() {
  return { id: uid(), label: "", value: "" };
}

function createEmptyCustomSection() {
  return { id: uid(), title: "", body: "" };
}

function createEmptyProject() {
  return {
    id: uid(),
    title: "",
    organization: "",
    period: "",
    description: "",
    tools: "",
  };
}

function createResumePdf(model, visibility) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = 20;

  const ensureSpace = (spaceNeeded) => {
    if (y + spaceNeeded > pageHeight - 16) {
      doc.addPage();
      y = 20;
      doc.setFont("times", "bold");
      doc.setFontSize(16);
      doc.text(`${model.profile.name} - continued`, margin, y);
      y += 8;
    }
  };

  const writeParagraph = (text, fontSize = 11, indent = 0, fontStyle = "normal") => {
    if (!text) return;
    const width = pageWidth - margin * 2 - indent;
    const lines = doc.splitTextToSize(text, width);
    ensureSpace(lines.length * 5 + 4);
    doc.setFont("times", fontStyle);
    doc.setFontSize(fontSize);
    doc.text(lines, margin + indent, y);
    y += lines.length * 5 + 2;
  };

  const writeTitle = (title) => {
    ensureSpace(12);
    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.text(title, margin, y);
    doc.setDrawColor(100, 116, 139);
    doc.line(margin, y + 1.5, pageWidth - margin, y + 1.5);
    y += 8;
  };

  const writeEntry = (entry) => {
    ensureSpace(18);
    writeParagraph(
      [entry.title, entry.organization ? `at ${entry.organization}` : "", entry.period ? `(${entry.period})` : ""]
        .filter(Boolean)
        .join(" "),
      11,
      0,
      "bold"
    );
    if (entry.description) {
      writeParagraph(`- ${entry.description}`, 10.5, 4);
    }
    if (entry.tools) {
      writeParagraph(`- Tools: ${entry.tools}`, 10.5, 4);
    }
    y += 1;
  };

  doc.setFillColor(255, 216, 0);
  doc.rect(0, 0, pageWidth, pageHeight, "F");
  doc.setFillColor(255, 255, 255);
  doc.rect(8, 8, pageWidth - 16, pageHeight - 16, "F");

  doc.setFont("times", "bold");
  doc.setFontSize(22);
  doc.text(model.profile.name, pageWidth / 2, y, { align: "center" });
  y += 8;

  doc.setFont("times", "normal");
  doc.setFontSize(11);
  doc.text(model.profile.designation || "Student", pageWidth / 2, y, { align: "center" });
  y += 7;

  const topLine = [
    model.profile.email,
    model.profile.phone ? `Phone: ${model.profile.phone}` : "",
    model.profile.location ? `Location: ${model.profile.location}` : "",
    model.profile.linkedin ? `LinkedIn: ${model.profile.linkedin}` : "",
  ]
    .filter(Boolean)
    .join(" | ");
  writeParagraph(topLine, 10.5);

  if (visibility.summary && model.profile.objective) {
    writeTitle("Career Objective");
    writeParagraph(model.profile.objective, 11);
  }

  if (visibility.contact) {
    writeTitle("Contact");
    writeParagraph(
      [
        model.profile.email ? `Email: ${model.profile.email}` : "",
        model.profile.phone ? `Phone: ${model.profile.phone}` : "",
        model.profile.location ? `Location: ${model.profile.location}` : "",
        model.profile.linkedin ? `LinkedIn: ${model.profile.linkedin}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      10.5
    );
  }

  if (visibility.education) {
    writeTitle("Education");
    writeParagraph(
      [
        model.education.degree ? `Degree: ${model.education.degree}` : "",
        model.education.specialization ? `Specialization: ${model.education.specialization}` : "",
        model.education.institution ? `Institution: ${model.education.institution}` : "",
        model.education.studyPeriod ? `Study Period: ${model.education.studyPeriod}` : "",
        model.education.cgpa ? `CGPA: ${model.education.cgpa}` : "",
        model.education.keyCourses ? `Key Courses: ${model.education.keyCourses}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      10.5
    );
  }

  if (visibility.skills) {
    const skills = model.skillsList;
    if (skills.length) {
      writeTitle("Skills");
      skills.forEach((skill) => writeParagraph(`- ${skill}`, 10.5, 4));
    }
  }

  if (visibility.languages) {
    const languages = model.languagesList;
    if (languages.length) {
      writeTitle("Languages");
      languages.forEach((lang) => writeParagraph(`- ${lang}`, 10.5, 4));
    }
  }

  if (visibility.extraFields && model.extraFields.length) {
    writeTitle("Extra Fields");
    model.extraFields.forEach((field) => {
      writeParagraph(`${field.label}: ${field.value}`, 10.5, 2);
    });
  }

  if (visibility.experience) {
    writeTitle("Experience");
    EXPERIENCE_GROUPS.forEach((group) => {
      const entries = safeArray(model.experience[group.key]);
      if (!entries.length) return;

      ensureSpace(10);
      doc.setFont("times", "bold");
      doc.setFontSize(12);
      doc.text(group.title, margin, y);
      y += 6;

      entries.forEach((entry) => {
        writeEntry(entry);
      });
    });
  }

  if (visibility.projects && model.projects.length) {
    writeTitle("Academic Projects");
    model.projects.forEach((project) => {
      writeEntry(project);
    });
  }

  if (visibility.certifications && model.certifications.length) {
    writeTitle("Certifications");
    model.certifications.forEach((item) => {
      writeEntry(item);
    });
  }

  if (visibility.activities && model.activities.length) {
    writeTitle("Extra-Curricular Activities");
    model.activities.forEach((item) => {
      writeEntry(item);
    });
  }

  if (visibility.customSections && model.customSections.length) {
    model.customSections.forEach((section) => {
      if (!section.title && !section.body) return;
      writeTitle(section.title || "Additional Section");
      splitBullets(section.body).forEach((bullet) => writeParagraph(`- ${bullet}`, 10.5, 4));
    });
  }

  return doc;
}

function ResumeBuilderModal({ open, onClose, userInfo, cgpa, uploads }) {
  const [draft, setDraft] = useState(() => buildInitialDraft({ userInfo, cgpa, uploads }));
  const [visibleSections, setVisibleSections] = useState({ ...SECTION_VISIBILITY_DEFAULT });

  const [selectedTemplate, setSelectedTemplate] = useState("template3");
  const resumeRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    setDraft(buildInitialDraft({ userInfo, cgpa, uploads }));
    setVisibleSections({ ...SECTION_VISIBILITY_DEFAULT });
    setSelectedTemplate("template3");
  }, [open]);


  if (!open) return null;
  

  const previewModel = {
    ...draft,
    skillsList: splitList(draft.skillsText),
    languagesList: splitList(draft.languagesText),
    projects: safeArray(draft.projects).filter((item) =>
      [item.title, item.organization, item.period, item.description, item.tools].some((value) =>
        safeString(value)
      )
    ),
    extraFields: safeArray(draft.extraFields).filter((item) =>
      [item.label, item.value].some((value) => safeString(value))
    ),
    customSections: safeArray(draft.customSections).filter((item) =>
      [item.title, item.body].some((value) => safeString(value))
    ),
  };

  const resetDraft = () => {
    setDraft(buildInitialDraft({ userInfo, cgpa, uploads }));
    setVisibleSections({ ...SECTION_VISIBILITY_DEFAULT });
  };

  const updateProfile = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [key]: value,
      },
    }));
  };

  const updateEducation = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      education: {
        ...prev.education,
        [key]: value,
      },
    }));
  };

  const updateRootText = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateExperienceItem = (bucket, id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      experience: {
        ...prev.experience,
        [bucket]: prev.experience[bucket].map((item) =>
          item.id === id ? { ...item, [key]: value } : item
        ),
      },
    }));
  };

  const addExperienceItem = (bucket) => {
    setDraft((prev) => ({
      ...prev,
      experience: {
        ...prev.experience,
        [bucket]: [
          ...prev.experience[bucket],
          { id: uid(), title: "", organization: "", period: "", description: "" },
        ],
      },
    }));
  };

  const removeExperienceItem = (bucket, id) => {
    setDraft((prev) => ({
      ...prev,
      experience: {
        ...prev.experience,
        [bucket]: prev.experience[bucket].filter((item) => item.id !== id),
      },
    }));
  };

  const updateProjects = (id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addProject = () => {
    setDraft((prev) => ({
      ...prev,
      projects: [...prev.projects, createEmptyProject()],
    }));
  };

  const removeProject = (id) => {
    setDraft((prev) => ({
      ...prev,
      projects: prev.projects.filter((item) => item.id !== id),
    }));
  };

  const updateCertifications = (id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      certifications: prev.certifications.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addCertification = () => {
    setDraft((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { id: uid(), title: "", organization: "", period: "", description: "" },
      ],
    }));
  };

  const removeCertification = (id) => {
    setDraft((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((item) => item.id !== id),
    }));
  };

  const updateActivities = (id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      activities: prev.activities.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addActivity = () => {
    setDraft((prev) => ({
      ...prev,
      activities: [
        ...prev.activities,
        { id: uid(), title: "", organization: "", period: "", description: "" },
      ],
    }));
  };

  const removeActivity = (id) => {
    setDraft((prev) => ({
      ...prev,
      activities: prev.activities.filter((item) => item.id !== id),
    }));
  };

  const updateExtraField = (id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      extraFields: prev.extraFields.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addExtraField = () => {
    setDraft((prev) => ({
      ...prev,
      extraFields: [...prev.extraFields, createEmptyExtraField()],
    }));
  };

  const removeExtraField = (id) => {
    setDraft((prev) => ({
      ...prev,
      extraFields: prev.extraFields.filter((item) => item.id !== id),
    }));
  };

  const updateCustomSection = (id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      customSections: prev.customSections.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addCustomSection = () => {
    setDraft((prev) => ({
      ...prev,
      customSections: [...prev.customSections, createEmptyCustomSection()],
    }));
  };

  const removeCustomSection = (id) => {
    setDraft((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((item) => item.id !== id),
    }));
  };

  const handleDownload = async () => {
  if (!resumeRef.current) return;

  const canvas = await html2canvas(
    resumeRef.current,
    {
      scale: 2,
      useCORS: true,
      scrollY: -window.scrollY,
    }
  );

  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF(
    "p",
    "mm",
    "a4"
  );

  const pdfWidth = 210;
  const pdfHeight = 297;

  const imgWidth = pdfWidth;

  const imgHeight =
    (canvas.height * imgWidth) /
    canvas.width;

  let heightLeft = imgHeight;

  let position = 0;

  pdf.addImage(
    imgData,
    "PNG",
    0,
    position,
    imgWidth,
    imgHeight
  );

  heightLeft -= pdfHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;

    pdf.addPage();

    pdf.addImage(
      imgData,
      "PNG",
      0,
      position,
      imgWidth,
      imgHeight
    );

    heightLeft -= pdfHeight;
  }

  pdf.save(
    `${previewModel.profile.name || "resume"}_resume.pdf`
  );
};

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4">
      <div className="mx-auto flex min-h-full w-full max-w-7xl items-stretch justify-center">
        <div className="flex w-full flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Resume Builder</h2>
              <p className="text-sm text-slate-600">
                Template-based, student-editable, and privacy-first. Students can change the generated content and add extra fields or sections.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={resetDraft}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>

          <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-[390px_minmax(0,1fr)]">
            <aside className="min-h-0 border-b border-slate-200 bg-slate-50 p-4 lg:border-b-0 lg:border-r lg:overflow-y-auto">
              <div className="space-y-4">

                <SectionPanel
  title="Resume Template"
  description="Choose a resume design."
>
  <div className="grid grid-cols-3 gap-2">
    <button
      type="button"
      onClick={() => setSelectedTemplate("template1")}
      className={`rounded-lg p-3 border ${
        selectedTemplate === "template1"
          ? "border-blue-600 bg-blue-50"
          : "border-slate-300"
      }`}
    >
      Template 1
    </button>

    <button
      type="button"
      onClick={() => setSelectedTemplate("template2")}
      className={`rounded-lg p-3 border ${
        selectedTemplate === "template2"
          ? "border-blue-600 bg-blue-50"
          : "border-slate-300"
      }`}
    >
      Template 2
    </button>

    <button
      type="button"
      onClick={() => setSelectedTemplate("template3")}
      className={`rounded-lg p-3 border ${
        selectedTemplate === "template3"
          ? "border-blue-600 bg-blue-50"
          : "border-slate-300"
      }`}
    >
      Template 3
    </button>
  </div>
</SectionPanel>
                <SectionPanel
                  title="Visible Sections"
                  description="Turn sections on or off in the final resume."
                  actions={
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setVisibleSections({ ...SECTION_VISIBILITY_DEFAULT })}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-white"
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleSections(
                            Object.keys(SECTION_VISIBILITY_DEFAULT).reduce((acc, key) => {
                              acc[key] = false;
                              return acc;
                            }, {})
                          )
                        }
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-white"
                      >
                        None
                      </button>
                    </div>
                  }
                >
                  <div className="flex flex-wrap gap-2">
                    {SECTION_VISIBILITY_OPTIONS.map(({ key, label }) => (
                      <ToggleChip
                        key={key}
                        label={label}
                        checked={visibleSections[key]}
                        onChange={() =>
                          setVisibleSections((prev) => ({
                            ...prev,
                            [key]: !prev[key],
                          }))
                        }
                      />
                    ))}
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Profile"
                  description="Students can edit the headline and objective."
                >
                  <Field
                    label="Full Name"
                    value={draft.profile.name}
                    onChange={(value) => updateProfile("name", value)}
                    placeholder="Your full name"
                  />
                  <Field
                    label="Designation"
                    value={draft.profile.designation}
                    onChange={(value) => updateProfile("designation", value)}
                    placeholder="Example: Final Year Student"
                  />
                  <Field
                    label="Career Objective"
                    type="textarea"
                    rows={4}
                    value={draft.profile.objective}
                    onChange={(value) => updateProfile("objective", value)}
                    placeholder="Write a short career objective"
                  />
                </SectionPanel>

                <SectionPanel
                  title="Contact and Education"
                  description="The template auto-fills where possible, and students can change the rest."
                >
                  <div className="grid gap-3">
                    <Field
                      label="Email"
                      value={draft.profile.email}
                      onChange={(value) => updateProfile("email", value)}
                      placeholder="Email address"
                    />
                    <Field
                      label="Phone"
                      value={draft.profile.phone}
                      onChange={(value) => updateProfile("phone", value)}
                      placeholder="Phone number"
                    />
                    <Field
                      label="Location"
                      value={draft.profile.location}
                      onChange={(value) => updateProfile("location", value)}
                      placeholder="City, State"
                    />
                    <Field
                      label="LinkedIn"
                      value={draft.profile.linkedin}
                      onChange={(value) => updateProfile("linkedin", value)}
                      placeholder="LinkedIn profile URL"
                    />
                    <Field
                      label="Degree / Stream"
                      value={draft.education.degree}
                      onChange={(value) => updateEducation("degree", value)}
                      placeholder="Example: B.Tech in Computer Science"
                    />
                    <Field
                      label="Specialization"
                      value={draft.education.specialization}
                      onChange={(value) => updateEducation("specialization", value)}
                      placeholder="Example: Data Science"
                    />
                    <Field
                      label="Institution"
                      value={draft.education.institution}
                      onChange={(value) => updateEducation("institution", value)}
                      placeholder="College / University name"
                    />
                    <Field
                      label="Study Period"
                      value={draft.education.studyPeriod}
                      onChange={(value) => updateEducation("studyPeriod", value)}
                      placeholder="Example: Aug 2022 - May 2026"
                    />
                    <Field
                      label="CGPA"
                      value={draft.education.cgpa}
                      onChange={(value) => updateEducation("cgpa", value)}
                      placeholder="CGPA"
                    />
                    <Field
                      label="Key Courses"
                      type="textarea"
                      rows={3}
                      value={draft.education.keyCourses}
                      onChange={(value) => updateEducation("keyCourses", value)}
                      placeholder="Comma-separated course names"
                    />
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Skills and Languages"
                  description="Use commas or new lines. The preview will split them into bullets."
                >
                  <Field
                    label="Skills"
                    type="textarea"
                    rows={4}
                    value={draft.skillsText}
                    onChange={(value) => updateRootText("skillsText", value)}
                    placeholder="Example: Python, SQL, Communication"
                  />
                  <Field
                    label="Languages"
                    type="textarea"
                    rows={3}
                    value={draft.languagesText}
                    onChange={(value) => updateRootText("languagesText", value)}
                    placeholder="Example: English, Hindi"
                  />
                </SectionPanel>

                {EXPERIENCE_GROUPS.map((group) => (
                  <SectionPanel
                    key={group.key}
                    title={group.title}
                    description="Students can edit imported entries or add more."
                    actions={
                      <button
                        type="button"
                        onClick={() => addExperienceItem(group.key)}
                        className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                      >
                        Add
                      </button>
                    }
                  >
                    <div className="space-y-3">
                      {draft.experience[group.key].length > 0 ? (
                        draft.experience[group.key].map((entry) => (
                          <EntryCard
                            key={entry.id}
                            entry={entry}
                            onChange={(field, value) =>
                              updateExperienceItem(group.key, entry.id, field, value)
                            }
                            onRemove={() => removeExperienceItem(group.key, entry.id)}
                            fields={[
                              { key: "title", label: "Title", placeholder: "Entry title" },
                              {
                                key: "organization",
                                label: "Organization",
                                placeholder: "Company / Institute",
                              },
                              { key: "period", label: "Period", placeholder: "Month Year - Month Year" },
                              {
                                key: "description",
                                label: "Description",
                                type: "textarea",
                                rows: 4,
                                fullWidth: true,
                                placeholder: "Short description or bullet summary",
                              },
                            ]}
                          />
                        ))
                      ) : (
                        <p className="text-sm text-slate-500">No entries yet.</p>
                      )}
                    </div>
                  </SectionPanel>
                ))}

                <SectionPanel
                  title="Projects"
                  description="This is the extra area students can use for academic projects."
                  actions={
                    <button
                      type="button"
                      onClick={addProject}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                    >
                      Add
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.projects.length > 0 ? (
                      draft.projects.map((project) => (
                        <EntryCard
                          key={project.id}
                          entry={project}
                          onChange={(field, value) => updateProjects(project.id, field, value)}
                          onRemove={() => removeProject(project.id)}
                          fields={[
                            { key: "title", label: "Project Title", placeholder: "Project title" },
                            {
                              key: "organization",
                              label: "Project/Institute",
                              placeholder: "Institute or company name",
                            },
                            { key: "period", label: "Period", placeholder: "Month Year" },
                            {
                              key: "tools",
                              label: "Tools / Tech Used",
                              placeholder: "Example: Python, Excel, Tableau",
                            },
                            {
                              key: "description",
                              label: "Description",
                              type: "textarea",
                              rows: 4,
                              fullWidth: true,
                              placeholder: "What the project solved, your role, and impact",
                            },
                          ]}
                        />
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No projects added yet.</p>
                    )}
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Certifications"
                  description="Students can edit or add certifications and courses."
                  actions={
                    <button
                      type="button"
                      onClick={addCertification}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                    >
                      Add
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.certifications.length > 0 ? (
                      draft.certifications.map((entry) => (
                        <EntryCard
                          key={entry.id}
                          entry={entry}
                          onChange={(field, value) =>
                            updateCertifications(entry.id, field, value)
                          }
                          onRemove={() => removeCertification(entry.id)}
                          fields={[
                            { key: "title", label: "Title", placeholder: "Course or certificate name" },
                            {
                              key: "organization",
                              label: "Provider",
                              placeholder: "Platform / institute",
                            },
                            { key: "period", label: "Year", placeholder: "Example: 2024" },
                            {
                              key: "description",
                              label: "Description",
                              type: "textarea",
                              rows: 3,
                              fullWidth: true,
                              placeholder: "Short note about the certificate",
                            },
                          ]}
                        />
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No certifications yet.</p>
                    )}
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Extra-Curricular Activities"
                  description="Students can add achievements, clubs, volunteering, and participation."
                  actions={
                    <button
                      type="button"
                      onClick={addActivity}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                    >
                      Add
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.activities.length > 0 ? (
                      draft.activities.map((entry) => (
                        <EntryCard
                          key={entry.id}
                          entry={entry}
                          onChange={(field, value) => updateActivities(entry.id, field, value)}
                          onRemove={() => removeActivity(entry.id)}
                          fields={[
                            { key: "title", label: "Title", placeholder: "Activity title" },
                            {
                              key: "organization",
                              label: "Organization",
                              placeholder: "Club / team / event",
                            },
                            { key: "period", label: "Period", placeholder: "Month Year" },
                            {
                              key: "description",
                              label: "Description",
                              type: "textarea",
                              rows: 3,
                              fullWidth: true,
                              placeholder: "Contribution, role, result, or impact",
                            },
                          ]}
                        />
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No activities yet.</p>
                    )}
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Extra Fields"
                  description="Students can add any extra label/value pair they want."
                  actions={
                    <button
                      type="button"
                      onClick={addExtraField}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                    >
                      Add
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.extraFields.length > 0 ? (
                      draft.extraFields.map((field) => (
                        <EntryCard
                          key={field.id}
                          entry={field}
                          onChange={(key, value) => updateExtraField(field.id, key, value)}
                          onRemove={() => removeExtraField(field.id)}
                          fields={[
                            { key: "label", label: "Label", placeholder: "Example: GitHub" },
                            {
                              key: "value",
                              label: "Value",
                              placeholder: "Example: github.com/yourname",
                            },
                          ]}
                        />
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No extra fields yet.</p>
                    )}
                  </div>
                </SectionPanel>

                <SectionPanel
                  title="Custom Sections"
                  description="Students can add any custom section with bullet lines."
                  actions={
                    <button
                      type="button"
                      onClick={addCustomSection}
                      className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-blue-700"
                    >
                      Add
                    </button>
                  }
                >
                  <div className="space-y-3">
                    {draft.customSections.length > 0 ? (
                      draft.customSections.map((section) => (
                        <EntryCard
                          key={section.id}
                          entry={section}
                          onChange={(key, value) => updateCustomSection(section.id, key, value)}
                          onRemove={() => removeCustomSection(section.id)}
                          fields={[
                            { key: "title", label: "Section Title", placeholder: "Example: Achievements" },
                            {
                              key: "body",
                              label: "Bullet Lines",
                              type: "textarea",
                              rows: 4,
                              fullWidth: true,
                              placeholder: "One bullet per line",
                            },
                          ]}
                        />
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">No custom sections yet.</p>
                    )}
                  </div>
                </SectionPanel>
              </div>
            </aside>

            <section className="min-h-0 overflow-y-auto bg-slate-100 p-4 sm:p-6">
              <div className="mx-auto w-full max-w-[900px]">
                
                <div 
                ref={resumeRef}
                 className="overflow-hidden rounded-2xl border-8 border-yellow-400 bg-white shadow-2xl">
                  {selectedTemplate === "template1" && (
  <LightSidebarTemplate
    previewModel={previewModel}
    visibleSections={visibleSections}
  />
)}

{selectedTemplate === "template2" && (
  <DarkSidebarTemplate
    previewModel={previewModel}
    visibleSections={visibleSections}
  />
)}

{selectedTemplate === "template3" && (
  <PremiumHeaderTemplate
    previewModel={previewModel}
    visibleSections={visibleSections}
  />
)}
                                  </div>
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              Download PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResumeBuilderModal;
