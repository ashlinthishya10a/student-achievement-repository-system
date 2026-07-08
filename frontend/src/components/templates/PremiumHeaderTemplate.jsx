const EXPERIENCE_GROUPS = [
  { key: "internships", title: "Internship Experience" },
  { key: "placements", title: "Placement Experience" },
];
function splitBullets(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}
export default function PremiumHeaderTemplate({
  previewModel,
  visibleSections,
}) {
  return (
    <>
    <div className="overflow-hidden rounded-2xl border-8 border-yellow-400 bg-white shadow-2xl"></div>
      <div className="grid min-h-[1100px] grid-cols-[34%_66%]">
                    <aside className="bg-slate-200 p-6">
                      <div className="mb-6 text-center">
                        <div className="mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-white text-5xl font-bold text-slate-400 shadow-[6px_6px_0_rgba(0,0,0,0.15)]">
                          {previewModel.profile.name
                            ? previewModel.profile.name
                                .split(" ")
                                .map((part) => part[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase()
                            : "S"}
                        </div>
                        <p className="mt-6 text-sm text-slate-700">
                          [If applicable, generally not required]
                        </p>
                      </div>

                      {visibleSections.contact && (
                        <div className="mb-7">
                          <h3 className="border-b border-slate-500 pb-2 text-3xl tracking-[0.25em] text-slate-900">
                            Contact
                          </h3>
                          <div className="mt-4 space-y-3 text-sm text-slate-800">
                            {previewModel.profile.email && <p>{previewModel.profile.email}</p>}
                            {previewModel.profile.phone && <p>{previewModel.profile.phone}</p>}
                            {previewModel.profile.location && <p>{previewModel.profile.location}</p>}
                            {previewModel.profile.linkedin && <p>{previewModel.profile.linkedin}</p>}
                          </div>
                        </div>
                      )}

                      {visibleSections.education && (
                        <div className="mb-7">
                          <h3 className="border-b border-slate-500 pb-2 text-3xl tracking-[0.25em] text-slate-900">
                            Education
                          </h3>
                          <div className="mt-4 space-y-3 text-sm text-slate-800">
                            {previewModel.education.degree && (
                              <p className="font-semibold">{previewModel.education.degree}</p>
                            )}
                            {previewModel.education.specialization && (
                              <p>{previewModel.education.specialization}</p>
                            )}
                            {previewModel.education.institution && (
                              <p>{previewModel.education.institution}</p>
                            )}
                            {previewModel.education.studyPeriod && <p>{previewModel.education.studyPeriod}</p>}
                            {previewModel.education.cgpa && <p>CGPA: {previewModel.education.cgpa}/10</p>}
                            {previewModel.education.keyCourses && (
                              <p>Key Courses: {previewModel.education.keyCourses}</p>
                            )}
                          </div>
                        </div>
                      )}

                      {visibleSections.skills && (
                        <div className="mb-7">
                          <h3 className="border-b border-slate-500 pb-2 text-3xl tracking-[0.25em] text-slate-900">
                            Skills
                          </h3>
                          <div className="mt-4 text-sm text-slate-800">
                            {previewModel.skillsList.length > 0 ? (
                              <ul className="space-y-2">
                                {previewModel.skillsList.map((skill) => (
                                  <li key={skill}>- {skill}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-slate-500">Add technical and soft skills here.</p>
                            )}
                          </div>
                        </div>
                      )}

                      {visibleSections.languages && (
                        <div className="mb-7">
                          <h3 className="border-b border-slate-500 pb-2 text-3xl tracking-[0.25em] text-slate-900">
                            Languages
                          </h3>
                          <div className="mt-4 text-sm text-slate-800">
                            {previewModel.languagesList.length > 0 ? (
                              <ul className="space-y-2">
                                {previewModel.languagesList.map((language) => (
                                  <li key={language}>- {language}</li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-slate-500">Add languages if you want them shown.</p>
                            )}
                          </div>
                        </div>
                      )}

                      {visibleSections.extraFields && previewModel.extraFields.length > 0 && (
                        <div className="mb-7">
                          <h3 className="border-b border-slate-500 pb-2 text-3xl tracking-[0.25em] text-slate-900">
                            Extra Fields
                          </h3>
                          <div className="mt-4 space-y-2 text-sm text-slate-800">
                            {previewModel.extraFields.map((field) => (
                              <p key={`${field.label}-${field.value}`}>
                                {field.label}: {field.value}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </aside>

                    <main className="bg-white p-8">
                      <div className="border-b border-slate-300 pb-4">
                        <h1 className="text-4xl font-bold tracking-[0.15em] text-slate-900">
                          {previewModel.profile.name || "Your Full Name"}
                        </h1>
                        <p className="mt-3 text-2xl tracking-[0.45em] text-slate-400">
                          {previewModel.profile.designation || "Designation"}
                        </p>
                        <div className="mt-4 h-1 w-48 bg-slate-900">
                          <div className="h-1 w-20 bg-slate-400" />
                        </div>
                      </div>

                      {visibleSections.summary && (
                        <section className="mt-8">
                          <h2 className="text-3xl tracking-[0.18em] text-slate-900">
                            Career Objective
                          </h2>
                          <div className="mt-3 h-px bg-slate-300" />
                          <p className="mt-4 text-[15px] leading-7 text-slate-800">
                            {previewModel.profile.objective || "Add a career objective."}
                          </p>
                        </section>
                      )}

                      {visibleSections.experience && (
                        <section className="mt-10 space-y-8">
                          {EXPERIENCE_GROUPS.map((group) => {
                            const entries = previewModel.experience[group.key];
                            if (!entries.length) return null;

                            return (
                              <div key={group.key}>
                                <h2 className="text-3xl tracking-[0.18em] text-slate-900">
                                  {group.title}
                                </h2>
                                <div className="mt-3 h-px bg-slate-300" />
                                <div className="mt-4 space-y-5">
                                  {entries.map((entry) => (
                                    <div key={entry.id}>
                                      <div className="flex items-baseline justify-between gap-4">
                                        <p className="text-[17px] font-semibold text-slate-900">
                                          {entry.title || "Entry title"}
                                        </p>
                                        {entry.period && (
                                          <p className="text-sm italic text-slate-600">{entry.period}</p>
                                        )}
                                      </div>
                                      {entry.organization && (
                                        <p className="mt-1 text-[15px] text-slate-700">
                                          {entry.organization}
                                        </p>
                                      )}
                                      {entry.description && (
                                        <div className="mt-3 space-y-1 text-[15px] leading-7 text-slate-800">
                                          {splitBullets(entry.description).map((line) => (
                                            <p key={line}>- {line}</p>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </section>
                      )}

                      {visibleSections.projects && previewModel.projects.length > 0 && (
                        <section className="mt-10">
                          <h2 className="text-3xl tracking-[0.18em] text-slate-900">
                            Academic Projects
                          </h2>
                          <div className="mt-3 h-px bg-slate-300" />
                          <div className="mt-4 space-y-5">
                            {previewModel.projects.map((project) => (
                              <div key={project.id}>
                                <div className="flex items-baseline justify-between gap-4">
                                  <p className="text-[17px] font-semibold text-slate-900">
                                    {project.title || "Project title"}
                                  </p>
                                  {project.period && (
                                    <p className="text-sm italic text-slate-600">{project.period}</p>
                                  )}
                                </div>
                                {project.organization && (
                                  <p className="mt-1 text-[15px] text-slate-700">{project.organization}</p>
                                )}
                                {project.description && (
                                  <div className="mt-3 space-y-1 text-[15px] leading-7 text-slate-800">
                                    {splitBullets(project.description).map((line) => (
                                      <p key={line}>- {line}</p>
                                    ))}
                                  </div>
                                )}
                                {project.tools && (
                                  <p className="mt-2 text-[15px] text-slate-700">
                                    Tools/Tech Used: {project.tools}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {visibleSections.certifications && previewModel.certifications.length > 0 && (
                        <section className="mt-10">
                          <h2 className="text-3xl tracking-[0.18em] text-slate-900">
                            Certifications
                          </h2>
                          <div className="mt-3 h-px bg-slate-300" />
                          <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-800">
                            {previewModel.certifications.map((cert) => (
                              <div key={cert.id}>
                                <p className="font-semibold">
                                  {cert.title || "Certification"}
                                  {cert.period ? ` - ${cert.period}` : ""}
                                </p>
                                {(cert.organization || cert.description) && (
                                  <p className="mt-1">
                                    {[cert.organization, cert.description].filter(Boolean).join(" - ")}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {visibleSections.activities && previewModel.activities.length > 0 && (
                        <section className="mt-10">
                          <h2 className="text-3xl tracking-[0.18em] text-slate-900">
                            Extra-Curricular Activities
                          </h2>
                          <div className="mt-3 h-px bg-slate-300" />
                          <div className="mt-4 space-y-4 text-[15px] leading-7 text-slate-800">
                            {previewModel.activities.map((activity) => (
                              <div key={activity.id}>
                                <p className="font-semibold">{activity.title || "Activity"}</p>
                                {(activity.organization || activity.period) && (
                                  <p className="mt-1 text-slate-700">
                                    {[activity.organization, activity.period].filter(Boolean).join(" - ")}
                                  </p>
                                )}
                                {activity.description && (
                                  <div className="mt-2 space-y-1">
                                    {splitBullets(activity.description).map((line) => (
                                      <p key={line}>- {line}</p>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </section>
                      )}

                      {visibleSections.customSections &&
                        previewModel.customSections.length > 0 &&
                        previewModel.customSections.map((section) => (
                          <section key={section.id} className="mt-10">
                            <h2 className="text-3xl tracking-[0.18em] text-slate-900">
                              {section.title || "Additional Section"}
                            </h2>
                            <div className="mt-3 h-px bg-slate-300" />
                            <div className="mt-4 space-y-2 text-[15px] leading-7 text-slate-800">
                              {splitBullets(section.body).map((line) => (
                                <p key={line}>- {line}</p>
                              ))}
                            </div>
                          </section>
                        ))}
                    </main>
                  </div>
                

    </>
  );
}












