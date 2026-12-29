// src/data/pilotScope.ts
// Pilot scope: what a pilot learner may see.
// The no-kit simulator (#/simulator) is pilot-visible: it is the
// phone-only lane for learners without equipment. Legacy labs stay hidden.
//
// The pilot shows every job course (packs grouped by pathway, one
// integrated review) plus Explore and the Computer Science strand
// (course/module/lesson routes are further guarded to Computer
// Science in main.ts). Legacy electrical courses,
// lessons, labs, projects, assessments and staff tools still exist in the
// codebase (content is not deleted), but they are not fixed/reviewed for
// the pilot, so they must not be visible or navigable: not in nav, not on
// Home, not in search, and not by typing a route. Anything outside the
// allowlist redirects to the jobs pathway.

/** Routes a pilot learner may open. Everything else redirects to #/jobs. */
export const PILOT_ALLOWED_ROUTES: readonly string[] = [
  "#/home",
  "#/jobs",
  "#/job",
  "#/simulator",
  "#/offline",
  "#/explore",
  "#/course",
  "#/module",
  "#/lesson",
];

export const PILOT_HOME_ROUTE = "#/jobs";

/** Legacy/unfixed route prefixes hidden during the pilot. */
export const PILOT_HIDDEN_ROUTES: readonly string[] = [
  "#/learning",
  "#/library",
  "#/paths",
  "#/programme",
  "#/practice",
  "#/question",
  "#/labs",
  "#/lab",
  "#/lab-pv",
  "#/lab-pv-design",
  "#/lab-docs",
  "#/design-studio",
  "#/missions",
  "#/projects",
  "#/project",
  "#/assessments",
  "#/competencies",
  "#/attempt",
  "#/leaderboard",
  "#/notes",
  "#/profile",
  "#/settings",
  "#/instructor",
  "#/studio",
];

/** Whether a hash route (path part, query already stripped) is pilot-visible. */
export function isPilotRoute(path: string): boolean {
  if (path === "" || path === "#" || path === "#/") return true;
  return PILOT_ALLOWED_ROUTES.includes(path);
}
