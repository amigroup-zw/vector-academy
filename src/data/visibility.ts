// src/data/visibility.ts
// The audience model.
//
// The platform serves two audiences from one codebase, and they must not see
// the same thing. A learner needs to know what a lesson teaches, where it
// came from and what it does not establish. They do not need the blueprint
// module a course maps to, the licensing category of its source material, the
// SHA-256 of every document, the authoring status of subjects that have not
// been written, or the authoring and review tools.
//
// Rather than scatter visibility checks through the views, every decision
// about what an audience may see is made here. A capability is granted to an
// audience, the views ask for capabilities, and the route guard refuses a
// route the current audience cannot use.
//
// The audience is stored with the rest of the local preferences, because the
// platform has no accounts and no server: this is a local-first application
// and its access model is local too.

import { getPreferences, setPreference } from "../storage";

export type Audience = "learner" | "staff";

/**
 * The things the platform can reveal. Each one is a separate decision,
 * because they are revealed in different places and for different reasons.
 */
export type Capability =
  /** Blueprint module mapping, delivery tier, licensing category, jurisdiction note. */
  | "curriculum-internals"
  /** The subject register: every subject, its documents and its authoring status. */
  | "source-register"
  /** Source inventory identifiers and SHA-256 hashes. */
  | "provenance-identifiers"
  /** The content studio: browse, edit, review and approve lesson content. */
  | "content-studio"
  /** The instructor workspace: attempts, logs and measurement review. */
  | "instructor-workspace";

const CAPABILITIES: Record<Audience, readonly Capability[]> = {
  // A learner sees the curriculum map and the courses in it. Nothing about
  // how the programme is managed internally.
  learner: [],
  // Staff author, review and manage the programme, and need to see the
  // internal structure to do that work.
  staff: [
    "curriculum-internals",
    "source-register",
    "provenance-identifiers",
    "content-studio",
    "instructor-workspace",
  ],
};

export const AUDIENCE_PREFERENCE_KEY = "vector.audience";

/** The audience the application is currently presenting to. */
export function currentAudience(): Audience {
  return getPreferences()[AUDIENCE_PREFERENCE_KEY] === "staff" ? "staff" : "learner";
}

export function isStaff(): boolean {
  return currentAudience() === "staff";
}

/** Changes the audience and persists the choice with the other preferences. */
export function setAudience(audience: Audience): void {
  setPreference(AUDIENCE_PREFERENCE_KEY, audience);
}

/** Whether the given audience may use the given capability. */
export function audienceCan(audience: Audience, capability: Capability): boolean {
  return CAPABILITIES[audience].includes(capability);
}

/** Whether the current audience may use the given capability. */
export function canSee(capability: Capability): boolean {
  return audienceCan(currentAudience(), capability);
}

/**
 * The routes that only staff may use, and the capability each requires.
 * The route guard consults this so that a link to a staff route can never
 * reach a staff view by accident.
 */
export const STAFF_ROUTES: ReadonlyArray<{ prefix: string; capability: Capability }> = [
  { prefix: "#/studio", capability: "content-studio" },
  { prefix: "#/instructor", capability: "instructor-workspace" },
];

/** The capability a route requires, or null if the route is open to everyone. */
export function routeCapability(path: string): Capability | null {
  for (const route of STAFF_ROUTES) {
    if (path === route.prefix || path.startsWith(`${route.prefix}/`)) return route.capability;
  }
  return null;
}
