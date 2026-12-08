import { describe, expect, it } from "vitest";
import { createBlankProject, type TemplateId } from "./templates";
import { parseInterviewProject } from "./projectSchema";

describe("new conversation projects", () => {
  it.each<TemplateId>(["interview", "podcast", "debate", "lesson"])("starts %s without fictional conversation content", (format) => {
    const project = createBlankProject(format, "de");
    expect(parseInterviewProject(project).ok).toBe(true);
    expect(project.title).toBe("");
    expect(project.partner).toBe("");
    expect(project.phases).toEqual({ intro: [], main: [], outro: [] });
    expect(project.sources).toEqual([]);
    expect(project.target_minutes).toBeUndefined();
    expect(project.total_estimated_time).toBe(0);
    expect(project.checklist.length).toBeGreaterThan(0);
    expect(project.checklist.every((item) => !item.checked)).toBe(true);
    expect(createBlankProject(format, "de").id).not.toBe(project.id);
    expect(createBlankProject(format, "en").checklist.map((item) => item.text)).not.toEqual(project.checklist.map((item) => item.text));
  });
});
