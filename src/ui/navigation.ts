/**
 * The navigation model.
 *
 * One list of destinations, rendered into the surfaces that every screen
 * size shares:
 *
 *   - the desktop sidebar rail (the Cisco-inspired shell),
 *   - the tab bar (four primary destinations plus "More"), and
 *   - the "More" sheet, which holds every other destination.
 *
 * Keeping a single source of truth means a destination can never be missing
 * from the "More" sheet, which is the failure mode that matters most: it is
 * the only way to reach anything without its own tab.
 */

import { type IconName } from "./icons";

export interface NavItem {
  /** A stable identifier, used to resolve the active state per element. */
  id: string;
  /** The route this item opens. */
  route: string;
  label: string;
  icon: IconName;
  /**
   * Other route prefixes that should light this item up.
   * A lesson belongs to a course, so it keeps the course item active.
   */
  aliases?: string[];
  /** Staff-only destinations are hidden from the learner workspace. */
  audience?: "staff";
}

export interface NavGroup {
  label: string;
  items: NavItem[];
  /** Staff-only groups are hidden from the learner workspace. */
  audience?: "staff";
}

export const navGroups: NavGroup[] = [
  {
    label: "Learn",
    items: [
      { id: "home", route: "#/home", label: "Home", icon: "home" },
      { id: "explore", route: "#/explore", label: "Explore", icon: "grid" },
      { id: "my-learning", route: "#/learning", label: "My Learning", icon: "book" },
      { id: "library", route: "#/library", label: "Course Library", icon: "grid" },
      { id: "paths", route: "#/paths", label: "Learning Paths", icon: "layers", aliases: ["#/lesson", "#/module", "#/course"] },
      { id: "programme", route: "#/programme", label: "Programme", icon: "layers" },
    ],
  },
  {
    label: "Practice",
    items: [
      { id: "practice-studio", route: "#/practice", label: "Practice Studio", icon: "flask", aliases: ["#/question"] },
      { id: "labs", route: "#/labs", label: "Practice Labs", icon: "flask", aliases: ["#/lab", "#/lab-pv", "#/lab-pv-design", "#/lab-docs"] },
      { id: "projects", route: "#/projects", label: "Engineering Projects", icon: "layers", aliases: ["#/project"] },
      { id: "assessments", route: "#/assessments", label: "Assessments", icon: "file-text", aliases: ["#/question", "#/attempt"] },
      { id: "competencies", route: "#/competencies", label: "Competencies", icon: "activity", aliases: ["#/attempt"] },
    ],
  },
  {
    label: "Personal",
    items: [
      { id: "leaderboard", route: "#/leaderboard", label: "Leaderboard", icon: "activity" },
      { id: "profile", route: "#/profile", label: "Profile", icon: "user" },
      { id: "notes", route: "#/notes", label: "Reading Notes", icon: "file-text" },
      { id: "settings", route: "#/settings", label: "Preferences", icon: "settings" },
      { id: "offline", route: "#/offline", label: "Offline Centre", icon: "offline" },
    ],
  },
  {
    label: "Staff tools",
    audience: "staff",
    items: [
      { id: "instructor", route: "#/instructor", label: "Instructor Workspace", icon: "activity" },
      { id: "studio", route: "#/studio", label: "Content Studio", icon: "file-text" },
    ],
  },
];

/**
 * The four destinations that get their own tab on the bottom bar.
 * Everything else lives in the "More" sheet.
 */
export const bottomTabs: NavItem[] = [
  { id: "tab-home", route: "#/home", label: "Home", icon: "home" },
  {
    id: "tab-courses",
    route: "#/learning",
    label: "Courses",
    icon: "book",
    aliases: ["#/library", "#/paths", "#/course", "#/module", "#/lesson"],
  },
  { id: "tab-labs", route: "#/labs", label: "Labs", icon: "flask", aliases: ["#/lab", "#/lab-pv", "#/lab-docs"] },
  {
    id: "tab-progress",
    route: "#/competencies",
    label: "Progress",
    icon: "activity",
    aliases: ["#/assessments", "#/attempt"],
  },
];

/** Every navigable item, by id. */
const itemsById = new Map<string, NavItem>(
  [...navGroups.flatMap((g) => g.items), ...bottomTabs].map((item) => [item.id, item]),
);

/** Whether a route belongs to one of the four bottom tabs. */
export function isTabRoute(route: string): boolean {
  return bottomTabs.some((tab) => matchesRoute(tab, route));
}

/** Whether the given navigation item should be shown as active for a route. */
export function matchesRoute(item: NavItem, route: string): boolean {
  if (item.route === route) return true;
  return (item.aliases ?? []).some(
    (prefix) => route === prefix || route.startsWith(`${prefix}/`) || route.startsWith(`${prefix}?`),
  );
}

/** Resolves a navigation item from the id carried in the markup. */
export function navItemById(id: string | null): NavItem | undefined {
  return id ? itemsById.get(id) : undefined;
}

function navItemHtml(item: NavItem): string {
  const glyph = `<span class="nav-glyph" data-nav-icon="${item.icon}"></span>`;
  const audience = item.audience === "staff" ? ' data-audience="staff"' : "";
  return `<a class="sheet-item" href="${item.route}" data-route="${item.route}" data-nav-item="${item.id}"${audience}>${glyph}<span class="grow"><span class="sheet-item-label">${item.label}</span></span><span class="sheet-item-chevron" data-nav-icon="chevron-right"></span></a>`;
}

/** Renders the "More" sheet. */
export function renderMoreSheet(target: HTMLElement): void {
  target.innerHTML = navGroups
    .map((group) => {
      const items = group.items.map((item) => navItemHtml(item)).join("");
      const audience = group.audience === "staff" ? ' data-audience="staff"' : "";
      return `<div class="sheet-group"${audience}><p class="sheet-label">${group.label}</p>${items}</div>`;
    })
    .join("");
}

/** Renders the bottom tab bar: four destinations plus the "More" trigger. */
export function renderBottomNav(target: HTMLElement): void {
  const tabs = bottomTabs
    .map((tab) => `<a href="${tab.route}" data-route="${tab.route}" data-nav-item="${tab.id}"><span data-nav-icon="${tab.icon}"></span><span>${tab.label}</span></a>`)
    .join("");
  const more = `<button type="button" id="moreSheetOpen" data-more-trigger="true" aria-haspopup="dialog" aria-controls="moreSheet"><span data-nav-icon="grid"></span><span>More</span></button>`;
  // The indicator is the highlight that slides between tabs. It is
  // positioned by script; see src/ui/motion.ts.
  const indicator = `<span class="bottom-nav-indicator" id="bottomNavIndicator" aria-hidden="true"></span>`;
  target.innerHTML = indicator + tabs + more;
}

function sidebarItemHtml(item: NavItem): string {
  const glyph = `<span class="nav-icon" data-nav-icon="${item.icon}" aria-hidden="true"></span>`;
  const audience = item.audience === "staff" ? ' data-audience="staff"' : "";
  return `<a class="nav-item" href="${item.route}" data-route="${item.route}" data-nav-item="${item.id}"${audience}>${glyph}<span class="nav-text">${item.label}</span></a>`;
}

/** Renders the desktop navigation rail from the same model as the tab bar. */
export function renderSidebarNav(target: HTMLElement): void {
  target.innerHTML = navGroups
    .map((group) => {
      const items = group.items.map(sidebarItemHtml).join("");
      const audience = group.audience === "staff" ? ' data-audience="staff"' : "";
      return `<div class="nav-group"${audience}><p class="nav-label">${group.label}</p>${items}</div>`;
    })
    .join("");
}
