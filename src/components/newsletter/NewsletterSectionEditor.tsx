import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { NewsletterSection } from "@/data/newsletterInaugural";

interface NewsletterSectionEditorProps {
  section: NewsletterSection;
  onChange: (updated: NewsletterSection) => void;
}

export function NewsletterSectionEditor({
  section,
  onChange,
}: NewsletterSectionEditorProps) {
  const update = (patch: Partial<NewsletterSection>) => {
    onChange({ ...section, ...patch });
  };

  return (
    <div className="border-t border-slate-200 bg-white p-5 space-y-6">
      {/* Core Header Fields */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Section Number / Label</Label>
          <Input
            value={section.numberLabel}
            onChange={(e) => update({ numberLabel: e.target.value })}
          />
        </div>
        <div>
          <Label>Sticky Nav Label</Label>
          <Input
            value={section.navLabel}
            onChange={(e) => update({ navLabel: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <Label>Heading</Label>
          <Input
            value={section.heading}
            onChange={(e) => update({ heading: e.target.value })}
          />
        </div>
        {section.subheading !== undefined && (
          <div className="sm:col-span-2">
            <Label>Subheading</Label>
            <Input
              value={section.subheading}
              onChange={(e) => update({ subheading: e.target.value })}
            />
          </div>
        )}
      </div>

      {/* Intro Paragraphs */}
      {section.introParagraphs !== undefined && (
        <div>
          <Label>Intro Paragraphs (separate paragraphs with a blank line)</Label>
          <textarea
            rows={4}
            className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={section.introParagraphs.join("\n\n")}
            onChange={(e) =>
              update({
                introParagraphs: e.target.value.split(/\n\n+/).filter(Boolean),
              })
            }
          />
        </div>
      )}

      {/* Bullets (e.g. Section 04 Ask Better Questions) */}
      {(section.bullets !== undefined || section.bulletHeading !== undefined) && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Bullet List
            </Label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                update({ bullets: [...(section.bullets || []), "New bullet point"] })
              }
            >
              <Plus className="size-3.5 mr-1" />
              Add Bullet
            </Button>
          </div>
          {section.bulletHeading !== undefined && (
            <div>
              <Label>Bullet List Heading</Label>
              <Input
                value={section.bulletHeading}
                onChange={(e) => update({ bulletHeading: e.target.value })}
              />
            </div>
          )}
          <div className="space-y-2">
            {(section.bullets || []).map((b, idx) => (
              <div key={idx} className="flex gap-2">
                <Input
                  value={b}
                  onChange={(e) => {
                    const next = [...(section.bullets || [])];
                    next[idx] = e.target.value;
                    update({ bullets: next });
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-rose-600 shrink-0"
                  onClick={() =>
                    update({
                      bullets: (section.bullets || []).filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cards Array (KPIs, Tax Items, Tech Pillars, Scorecard, Checklist) */}
      {section.cards !== undefined && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Cards ({section.cards.length})
            </Label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                update({
                  cards: [
                    ...(section.cards || []),
                    {
                      id: `card-${Date.now()}`,
                      badge: String((section.cards?.length || 0) + 1).padStart(2, "0"),
                      title: "New Card Title",
                      description: "Card description",
                    },
                  ],
                })
              }
            >
              <Plus className="size-3.5 mr-1" />
              Add Card
            </Button>
          </div>

          <div className="space-y-3">
            {section.cards.map((card, idx) => (
              <div
                key={card.id || idx}
                className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#375896]">
                    Card {idx + 1}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-rose-600 h-7 px-2"
                    onClick={() =>
                      update({
                        cards: section.cards!.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <div>
                    <Label className="text-xs">Badge / Number</Label>
                    <Input
                      value={card.badge || ""}
                      onChange={(e) => {
                        const next = [...section.cards!];
                        next[idx] = { ...card, badge: e.target.value };
                        update({ cards: next });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Title</Label>
                    <Input
                      value={card.title}
                      onChange={(e) => {
                        const next = [...section.cards!];
                        next[idx] = { ...card, title: e.target.value };
                        update({ cards: next });
                      }}
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Description</Label>
                  <textarea
                    rows={2}
                    className="mt-1 w-full rounded-md border border-input px-3 py-1.5 text-sm"
                    value={card.description}
                    onChange={(e) => {
                      const next = [...section.cards!];
                      next[idx] = { ...card, description: e.target.value };
                      update({ cards: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delta Cards (Section 04 Revenue Growth / Net Profit Decline) */}
      {section.deltaCards !== undefined && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Delta Comparison Cards
          </Label>
          <div className="grid gap-3 sm:grid-cols-2">
            {section.deltaCards.map((dc, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
                <div>
                  <Label className="text-xs">Label</Label>
                  <Input
                    value={dc.label}
                    onChange={(e) => {
                      const next = [...section.deltaCards!];
                      next[idx] = { ...dc, label: e.target.value };
                      update({ deltaCards: next });
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label className="text-xs">Value</Label>
                    <Input
                      value={dc.value}
                      onChange={(e) => {
                        const next = [...section.deltaCards!];
                        next[idx] = { ...dc, value: e.target.value };
                        update({ deltaCards: next });
                      }}
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Tone</Label>
                    <select
                      value={dc.tone}
                      onChange={(e) => {
                        const next = [...section.deltaCards!];
                        next[idx] = {
                          ...dc,
                          tone: e.target.value as "positive" | "negative" | "neutral",
                        };
                        update({ deltaCards: next });
                      }}
                      className="w-full rounded-md border border-input bg-background px-2 py-2 text-xs"
                    >
                      <option value="positive">Positive (Green)</option>
                      <option value="negative">Negative (Red)</option>
                      <option value="neutral">Neutral (Blue)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Detail</Label>
                  <Input
                    value={dc.detail}
                    onChange={(e) => {
                      const next = [...section.deltaCards!];
                      next[idx] = { ...dc, detail: e.target.value };
                      update({ deltaCards: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          {section.deltaFootnote !== undefined && (
            <div>
              <Label className="text-xs">Delta Footnote</Label>
              <Input
                value={section.deltaFootnote}
                onChange={(e) => update({ deltaFootnote: e.target.value })}
              />
            </div>
          )}
        </div>
      )}

      {/* Sidebar Box (Editorial Promise, Tax Checklist, or Financial Table) */}
      {section.sidebarBox && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Sidebar Panel / Table
          </Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Sidebar Eyebrow</Label>
              <Input
                value={section.sidebarBox.eyebrow || ""}
                onChange={(e) =>
                  update({
                    sidebarBox: { ...section.sidebarBox!, eyebrow: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Sidebar Heading</Label>
              <Input
                value={section.sidebarBox.heading}
                onChange={(e) =>
                  update({
                    sidebarBox: { ...section.sidebarBox!, heading: e.target.value },
                  })
                }
              />
            </div>
          </div>

          {section.sidebarBox.paragraphs !== undefined && (
            <div>
              <Label className="text-xs">Sidebar Paragraphs (blank line separated)</Label>
              <textarea
                rows={3}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.sidebarBox.paragraphs.join("\n\n")}
                onChange={(e) =>
                  update({
                    sidebarBox: {
                      ...section.sidebarBox!,
                      paragraphs: e.target.value.split(/\n\n+/).filter(Boolean),
                    },
                  })
                }
              />
            </div>
          )}

          {section.sidebarBox.bullets !== undefined && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Sidebar Bullets</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    update({
                      sidebarBox: {
                        ...section.sidebarBox!,
                        bullets: [...(section.sidebarBox!.bullets || []), "New item"],
                      },
                    })
                  }
                >
                  <Plus className="size-3 mr-1" />
                  Add
                </Button>
              </div>
              {section.sidebarBox.bullets.map((b, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    value={b}
                    onChange={(e) => {
                      const next = [...section.sidebarBox!.bullets!];
                      next[idx] = e.target.value;
                      update({
                        sidebarBox: { ...section.sidebarBox!, bullets: next },
                      });
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-rose-600"
                    onClick={() =>
                      update({
                        sidebarBox: {
                          ...section.sidebarBox!,
                          bullets: section.sidebarBox!.bullets!.filter((_, i) => i !== idx),
                        },
                      })
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {section.sidebarBox.tableIntro !== undefined && (
            <div>
              <Label className="text-xs">Table Intro Text</Label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.sidebarBox.tableIntro}
                onChange={(e) =>
                  update({
                    sidebarBox: { ...section.sidebarBox!, tableIntro: e.target.value },
                  })
                }
              />
            </div>
          )}

          {section.sidebarBox.tableRows !== undefined && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Comparison Table Rows</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    update({
                      sidebarBox: {
                        ...section.sidebarBox!,
                        tableRows: [
                          ...(section.sidebarBox!.tableRows || []),
                          { metric: "Metric", before: "$0", after: "$0" },
                        ],
                      },
                    })
                  }
                >
                  <Plus className="size-3 mr-1" />
                  Add Row
                </Button>
              </div>
              {section.sidebarBox.tableRows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <Input
                    className="col-span-4"
                    placeholder="Metric"
                    value={row.metric}
                    onChange={(e) => {
                      const next = [...section.sidebarBox!.tableRows!];
                      next[idx] = { ...row, metric: e.target.value };
                      update({
                        sidebarBox: { ...section.sidebarBox!, tableRows: next },
                      });
                    }}
                  />
                  <Input
                    className="col-span-3"
                    placeholder="Before"
                    value={row.before}
                    onChange={(e) => {
                      const next = [...section.sidebarBox!.tableRows!];
                      next[idx] = { ...row, before: e.target.value };
                      update({
                        sidebarBox: { ...section.sidebarBox!, tableRows: next },
                      });
                    }}
                  />
                  <Input
                    className="col-span-4"
                    placeholder="After"
                    value={row.after}
                    onChange={(e) => {
                      const next = [...section.sidebarBox!.tableRows!];
                      next[idx] = { ...row, after: e.target.value };
                      update({
                        sidebarBox: { ...section.sidebarBox!, tableRows: next },
                      });
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="col-span-1 text-rose-600 px-1"
                    onClick={() =>
                      update({
                        sidebarBox: {
                          ...section.sidebarBox!,
                          tableRows: section.sidebarBox!.tableRows!.filter(
                            (_, i) => i !== idx,
                          ),
                        },
                      })
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Body Paragraphs */}
      {section.bodyParagraphs !== undefined && (
        <div>
          <Label>Body Paragraphs (separate paragraphs with a blank line)</Label>
          <textarea
            rows={4}
            className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={section.bodyParagraphs.join("\n\n")}
            onChange={(e) =>
              update({
                bodyParagraphs: e.target.value.split(/\n\n+/).filter(Boolean),
              })
            }
          />
        </div>
      )}

      {/* Callout Box */}
      {section.callout && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Callout Panel
          </Label>
          <Input
            placeholder="Callout title"
            value={section.callout.title || ""}
            onChange={(e) =>
              update({ callout: { ...section.callout!, title: e.target.value } })
            }
          />
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
            value={section.callout.text}
            onChange={(e) =>
              update({ callout: { ...section.callout!, text: e.target.value } })
            }
          />
        </div>
      )}

      {/* SMG Business Takeaway */}
      {section.takeaway && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            SMG Business Takeaway
          </Label>
          <Input
            value={section.takeaway.title}
            onChange={(e) =>
              update({ takeaway: { ...section.takeaway!, title: e.target.value } })
            }
          />
          <textarea
            rows={2}
            className="w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
            value={section.takeaway.text}
            onChange={(e) =>
              update({ takeaway: { ...section.takeaway!, text: e.target.value } })
            }
          />
        </div>
      )}

      {/* Optional Action Button (Custom Sections) */}
      {(section.ctaButton !== undefined || section.type === "custom_article") && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Action Button (Optional)
          </Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Button Label</Label>
              <Input
                placeholder="e.g. Claim or Activate a Trump Account"
                value={section.ctaButton?.label || ""}
                onChange={(e) =>
                  update({
                    ctaButton: {
                      label: e.target.value,
                      url: section.ctaButton?.url || "",
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Button URL</Label>
              <Input
                placeholder="https://..."
                value={section.ctaButton?.url || ""}
                onChange={(e) =>
                  update({
                    ctaButton: {
                      label: section.ctaButton?.label || "",
                      url: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Section-Level Sources */}
      {section.sources !== undefined && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Section Source Links
            </Label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                update({
                  sources: [
                    ...(section.sources || []),
                    { label: "Source title", url: "https://" },
                  ],
                })
              }
            >
              <Plus className="size-3 mr-1" />
              Add Source
            </Button>
          </div>
          {section.sources.map((src, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-2 items-center">
              <Input
                className="col-span-5"
                placeholder="Label"
                value={src.label}
                onChange={(e) => {
                  const next = [...section.sources!];
                  next[idx] = { ...src, label: e.target.value };
                  update({ sources: next });
                }}
              />
              <Input
                className="col-span-6"
                placeholder="https://..."
                value={src.url}
                onChange={(e) => {
                  const next = [...section.sources!];
                  next[idx] = { ...src, url: e.target.value };
                  update({ sources: next });
                }}
              />
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="col-span-1 text-rose-600 px-1"
                onClick={() =>
                  update({
                    sources: section.sources!.filter((_, i) => i !== idx),
                  })
                }
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Quiz Config (Section 07) */}
      {section.quizConfig && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Industry IQ Challenge UI Settings
          </Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Default Industry Label</Label>
              <Input
                value={section.quizConfig.defaultIndustryLabel}
                onChange={(e) =>
                  update({
                    quizConfig: {
                      ...section.quizConfig!,
                      defaultIndustryLabel: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Dropdown Label</Label>
              <Input
                value={section.quizConfig.selectLabel}
                onChange={(e) =>
                  update({
                    quizConfig: { ...section.quizConfig!, selectLabel: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Reveal Button Text</Label>
              <Input
                value={section.quizConfig.revealButtonText}
                onChange={(e) =>
                  update({
                    quizConfig: {
                      ...section.quizConfig!,
                      revealButtonText: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Retry Button Text</Label>
              <Input
                value={section.quizConfig.retryButtonText}
                onChange={(e) =>
                  update({
                    quizConfig: {
                      ...section.quizConfig!,
                      retryButtonText: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Instruction Text</Label>
              <Input
                value={section.quizConfig.instructionText}
                onChange={(e) =>
                  update({
                    quizConfig: {
                      ...section.quizConfig!,
                      instructionText: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>
          {section.cautionNote !== undefined && (
            <div>
              <Label className="text-xs">Benchmark Caution Note</Label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.cautionNote}
                onChange={(e) => update({ cautionNote: e.target.value })}
              />
            </div>
          )}
        </div>
      )}

      {/* Survey Config (Section 08 Business Pulse & Owner's Corner) */}
      {section.surveyConfig && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-4">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Business Pulse Poll &amp; Owner&apos;s Corner Settings
          </Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Poll Card Title</Label>
              <Input
                value={section.surveyConfig.pollTitle}
                onChange={(e) =>
                  update({
                    surveyConfig: { ...section.surveyConfig!, pollTitle: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Owner&apos;s Corner Title</Label>
              <Input
                value={section.surveyConfig.cornerTitle}
                onChange={(e) =>
                  update({
                    surveyConfig: { ...section.surveyConfig!, cornerTitle: e.target.value },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Poll Question</Label>
              <Input
                value={section.surveyConfig.pollPrompt}
                onChange={(e) =>
                  update({
                    surveyConfig: { ...section.surveyConfig!, pollPrompt: e.target.value },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Owner&apos;s Corner Prompt</Label>
              <Input
                value={section.surveyConfig.cornerPrompt}
                onChange={(e) =>
                  update({
                    surveyConfig: { ...section.surveyConfig!, cornerPrompt: e.target.value },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Owner&apos;s Corner Placeholder</Label>
              <Input
                value={section.surveyConfig.cornerPlaceholder}
                onChange={(e) =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      cornerPlaceholder: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>

          {/* Poll Options */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Poll Options</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      pollOptions: [
                        ...section.surveyConfig!.pollOptions,
                        { id: `opt_${Date.now()}`, label: "New poll option" },
                      ],
                    },
                  })
                }
              >
                <Plus className="size-3 mr-1" />
                Add Option
              </Button>
            </div>
            {section.surveyConfig.pollOptions.map((opt, idx) => (
              <div key={opt.id} className="grid grid-cols-12 gap-2 items-center">
                <Input
                  className="col-span-4 font-mono text-xs"
                  value={opt.id}
                  onChange={(e) => {
                    const next = [...section.surveyConfig!.pollOptions];
                    next[idx] = { ...opt, id: e.target.value };
                    update({
                      surveyConfig: { ...section.surveyConfig!, pollOptions: next },
                    });
                  }}
                />
                <Input
                  className="col-span-7"
                  value={opt.label}
                  onChange={(e) => {
                    const next = [...section.surveyConfig!.pollOptions];
                    next[idx] = { ...opt, label: e.target.value };
                    update({
                      surveyConfig: { ...section.surveyConfig!, pollOptions: next },
                    });
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="col-span-1 text-rose-600 px-1"
                  onClick={() =>
                    update({
                      surveyConfig: {
                        ...section.surveyConfig!,
                        pollOptions: section.surveyConfig!.pollOptions.filter(
                          (_, i) => i !== idx,
                        ),
                      },
                    })
                  }
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">CTA Heading</Label>
              <Input
                value={section.surveyConfig.ctaHeading}
                onChange={(e) =>
                  update({
                    surveyConfig: { ...section.surveyConfig!, ctaHeading: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Submit Button Text</Label>
              <Input
                value={section.surveyConfig.ctaButtonText}
                onChange={(e) =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      ctaButtonText: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">CTA Subtext</Label>
              <Input
                value={section.surveyConfig.ctaSubtext}
                onChange={(e) =>
                  update({
                    surveyConfig: { ...section.surveyConfig!, ctaSubtext: e.target.value },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Privacy Notice</Label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.surveyConfig.privacyNotice}
                onChange={(e) =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      privacyNotice: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Confirmation Message</Label>
              <Input
                value={section.surveyConfig.confirmationText}
                onChange={(e) =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      confirmationText: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Next Edition Callout Title</Label>
              <Input
                value={section.surveyConfig.nextEditionCalloutTitle}
                onChange={(e) =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      nextEditionCalloutTitle: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Next Edition Callout Text</Label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.surveyConfig.nextEditionCalloutText}
                onChange={(e) =>
                  update({
                    surveyConfig: {
                      ...section.surveyConfig!,
                      nextEditionCalloutText: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Events & Community Config (Section 10) */}
      {section.eventsConfig && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Community &amp; Webinar Settings
          </Label>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Community Title</Label>
              <Input
                value={section.eventsConfig.communityTitle}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      communityTitle: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Community Image URL</Label>
              <Input
                value={section.eventsConfig.communityImageUrl || ""}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      communityImageUrl: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Community Image Alt Text</Label>
              <Input
                value={section.eventsConfig.communityImageAlt || ""}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      communityImageAlt: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Community Description</Label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.eventsConfig.communityText}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      communityText: e.target.value,
                    },
                  })
                }
              />
            </div>

            <div>
              <Label className="text-xs">Webinar Eyebrow</Label>
              <Input
                value={section.eventsConfig.webinarEyebrow}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarEyebrow: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Partner Label</Label>
              <Input
                value={section.eventsConfig.webinarPartnerLabel || ""}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarPartnerLabel: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Webinar Title</Label>
              <Input
                value={section.eventsConfig.webinarTitle}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarTitle: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Webinar Date &amp; Time Display</Label>
              <Input
                value={section.eventsConfig.webinarDateDisplay}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarDateDisplay: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Presenters</Label>
              <Input
                value={section.eventsConfig.webinarPresenters}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarPresenters: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Webinar Description</Label>
              <textarea
                rows={2}
                className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                value={section.eventsConfig.webinarDescription}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarDescription: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Registration URL</Label>
              <Input
                value={section.eventsConfig.webinarRegistrationUrl}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarRegistrationUrl: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Fallback URL</Label>
              <Input
                value={section.eventsConfig.webinarFallbackUrl}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarFallbackUrl: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Expiry Timestamp (ISO 8601)</Label>
              <Input
                value={section.eventsConfig.webinarExpiryIso}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarExpiryIso: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Recording URL (after expiry)</Label>
              <Input
                value={section.eventsConfig.webinarRecordingUrl || ""}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarRecordingUrl: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Webinar CTA Text</Label>
              <Input
                value={section.eventsConfig.webinarCtaText}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      webinarCtaText: e.target.value,
                    },
                  })
                }
              />
            </div>
            <div>
              <Label className="text-xs">Connect CTA Text &amp; Route</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={section.eventsConfig.connectCtaText}
                  onChange={(e) =>
                    update({
                      eventsConfig: {
                        ...section.eventsConfig!,
                        connectCtaText: e.target.value,
                      },
                    })
                  }
                />
                <Input
                  value={section.eventsConfig.connectUrl}
                  onChange={(e) =>
                    update({
                      eventsConfig: {
                        ...section.eventsConfig!,
                        connectUrl: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Connect With SMG Text</Label>
              <Input
                value={section.eventsConfig.connectText}
                onChange={(e) =>
                  update({
                    eventsConfig: {
                      ...section.eventsConfig!,
                      connectText: e.target.value,
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}

      {/* Sources & Disclaimer Config (Section 11) */}
      {section.sourcesConfig && (
        <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Publication Sources &amp; Editorial Disclaimer
          </Label>
          <div>
            <Label className="text-xs">Lead Note</Label>
            <Input
              value={section.sourcesConfig.leadNote}
              onChange={(e) =>
                update({
                  sourcesConfig: { ...section.sourcesConfig!, leadNote: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Source Entries</Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  update({
                    sourcesConfig: {
                      ...section.sourcesConfig!,
                      sourceEntries: [
                        ...section.sourcesConfig!.sourceEntries,
                        { category: "Category:", text: "Source description.", links: [] },
                      ],
                    },
                  })
                }
              >
                <Plus className="size-3 mr-1" />
                Add Entry
              </Button>
            </div>
            {section.sourcesConfig.sourceEntries.map((entry, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-white p-3 space-y-2"
              >
                <div className="flex gap-2">
                  <Input
                    className="w-1/3"
                    placeholder="Category:"
                    value={entry.category}
                    onChange={(e) => {
                      const next = [...section.sourcesConfig!.sourceEntries];
                      next[idx] = { ...entry, category: e.target.value };
                      update({
                        sourcesConfig: { ...section.sourcesConfig!, sourceEntries: next },
                      });
                    }}
                  />
                  <Input
                    className="flex-1"
                    placeholder="Description"
                    value={entry.text}
                    onChange={(e) => {
                      const next = [...section.sourcesConfig!.sourceEntries];
                      next[idx] = { ...entry, text: e.target.value };
                      update({
                        sourcesConfig: { ...section.sourcesConfig!, sourceEntries: next },
                      });
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-rose-600"
                    onClick={() =>
                      update({
                        sourcesConfig: {
                          ...section.sourcesConfig!,
                          sourceEntries: section.sourcesConfig!.sourceEntries.filter(
                            (_, i) => i !== idx,
                          ),
                        },
                      })
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div>
            <Label className="text-xs">Closing Note</Label>
            <Input
              value={section.sourcesConfig.closingNote}
              onChange={(e) =>
                update({
                  sourcesConfig: {
                    ...section.sourcesConfig!,
                    closingNote: e.target.value,
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="text-xs">Disclaimer Title</Label>
            <Input
              value={section.sourcesConfig.disclaimerTitle}
              onChange={(e) =>
                update({
                  sourcesConfig: {
                    ...section.sourcesConfig!,
                    disclaimerTitle: e.target.value,
                  },
                })
              }
            />
          </div>
          <div>
            <Label className="text-xs">Disclaimer Text</Label>
            <textarea
              rows={3}
              className="mt-1 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
              value={section.sourcesConfig.disclaimerText}
              onChange={(e) =>
                update({
                  sourcesConfig: {
                    ...section.sourcesConfig!,
                    disclaimerText: e.target.value,
                  },
                })
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
