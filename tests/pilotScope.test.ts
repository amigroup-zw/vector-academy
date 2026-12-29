import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  isPilotRoute,
  PILOT_ALLOWED_ROUTES,
  PILOT_HIDDEN_ROUTES,
} from "../src/data/pilotScope";
import { bottomTabs, navGroups, renderBottomNav, renderMoreSheet } from "../src/ui/navigation";

const LEGACY_LABELS = [
  "My Learning", "Course Library", "Learning Paths", "Programme",
  "Practice Studio", "Practice Labs", "Labs", "Engineering Projects",
  "Assessments", "Competencies", "Progress", "Leaderboard", "Reading Notes",
  "Instructor Workspace", "Content Studio",
];

describe("pilot scope — legacy courses/labs hidden", () => {
  it("nav and bottom tabs expose only Home, Jobs, Explore and Offline", () => {
    const routes = [
      ...navGroups.flatMap((g) => g.items.map((i) => i.route)),
      ...bottomTabs.map((t) => t.route),
    ];
    for (const route of routes) expect(PILOT_ALLOWED_ROUTES).toContain(route);
    const labels = [
      ...navGroups.flatMap((g) => g.items.map((i) => i.label)),
      ...bottomTabs.map((t) => t.label),
    ];
    for (const legacy of LEGACY_LABELS) expect(labels).not.toContain(legacy);
  });

  it("rendered More sheet and tab bar contain no legacy destinations", () => {
    const sheet = document.createElement("nav");
    renderMoreSheet(sheet);
    const tabs = document.createElement("nav");
    renderBottomNav(tabs);
    const html = sheet.innerHTML + tabs.innerHTML;
    for (const legacy of LEGACY_LABELS) expect(html).not.toContain(legacy);
    for (const hidden of PILOT_HIDDEN_ROUTES) expect(html).not.toContain(`href="${hidden}"`);
    expect(html).toContain("#/jobs");
    expect(html).toContain("#/explore");
  });

  it("route guard allows the pathway, Explore and Computer Science, and refuses legacy routes", () => {
    for (const route of PILOT_ALLOWED_ROUTES) expect(isPilotRoute(route)).toBe(true);
    for (const route of PILOT_HIDDEN_ROUTES) expect(isPilotRoute(route)).toBe(false);
    expect(isPilotRoute("#/unknown-thing")).toBe(false);
    for (const route of ["#/explore", "#/course", "#/module", "#/lesson"]) {
      expect(PILOT_ALLOWED_ROUTES).toContain(route);
      expect(PILOT_HIDDEN_ROUTES).not.toContain(route);
    }
  });

  it("search indexes job packs grouped by pathway and Computer Science, Home shows courses, shell has no legacy menu", () => {
    const main = readFileSync("src/main.ts", "utf8");
    const search = main.slice(main.indexOf("function renderSearchResults"), main.indexOf("function handleSearchRouteClick"));
    expect(search).toContain("jobPacks.map");
    // Packs are grouped by their pathway (course) name, and each
    // course itself is a search result linking to its jobs section.
    expect(search).toContain("group: pack.pathway");
    expect(search).toContain("groupByPathway(jobPacks)");
    expect(search).toContain("pathwayHref(group.pathway)");
    expect(search).not.toContain('group: "Solar Installer"');
    expect(search).not.toContain("allLessons()");
    expect(search).toContain("computerScienceCourses");
    expect(search).toContain("#/course");
    expect(search).not.toContain("#/lab");
    const home = main.slice(main.indexOf("function renderHome"), main.indexOf("function renderExplore"));
    // Home shows every course, not only Solar Installer.
    expect(home).toContain("groupEntriesByPathway(entries)");
    expect(home).toContain("pathwayClaim(group.pathway)");
    expect(home).toContain("pathwayHref(group.pathway)");
    expect(home).not.toContain("Reference courses");
    expect(home).not.toContain("#/learning");
    expect(home).not.toContain("#/lesson");
    expect(home).not.toContain("#/lab");
    const explore = main.slice(main.indexOf("function renderExplore"), main.indexOf("function renderPractice"));
    // One Explore card per course, derived from the packs.
    expect(explore).toContain("groupByPathway(jobPacks)");
    expect(explore).toContain("pathwayClaim(group.pathway)");
    expect(explore).not.toContain("Jobs 1–9");
    // No stale single-course copy anywhere in the pilot surfaces.
    for (const source of [main, readFileSync("src/views/jobs.ts", "utf8")]) {
      expect(source).not.toContain("Jobs 1–9");
      expect(source).not.toContain("Nine real jobs");
    }
    const shell = readFileSync("index.html", "utf8");
    expect(shell).toContain("Search jobs and Computer Science");
    expect(shell).not.toContain("workspaceMenu");
    expect(shell).not.toContain("#/settings");
    expect(shell).not.toContain("#/notes");
    expect(shell).not.toContain("Search courses");
    expect(shell).not.toContain('data-route="#/profile"');
    expect(shell).not.toContain("data-audience-choice");
  });

  it("router redirects non-pilot routes to the jobs pathway", () => {
    const main = readFileSync("src/main.ts", "utf8");
    const router = main.slice(main.indexOf("function route()"), main.indexOf("window.addEventListener(\"hashchange\""));
    expect(router).toContain("isPilotRoute(path)");
    expect(router).toContain("PILOT_HOME_ROUTE");
  });
});
