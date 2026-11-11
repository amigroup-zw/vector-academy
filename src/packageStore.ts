import { openDB } from "idb";
import courseJson from "../content/courses/electrical-fundamentals.json";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";

const DB = "vector-packages";
const STORE = "packages";

async function db() {
  return openDB(DB, 1, {
    upgrade(d) {
      if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: "courseId" });
    },
  });
}

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function installCoursePackage(): Promise<{ ok: boolean; integrity: string; version: string }> {
  const courseStr = JSON.stringify(courseJson);
  const scenarioStr = JSON.stringify(scenarioJson);
  const integrity = await sha256(courseStr + "|" + scenarioStr);
  const pkg = {
    courseId: "electrical-fundamentals",
    version: "1.0.0",
    title: "Electrical Fundamentals and Safe Fault-Finding",
    installedAt: new Date().toISOString(),
    integrity,
    manifest: {
      packageId: "electrical-fundamentals@1.0.0",
      assets: ["course.json", "scenario:lamp-12v-open-fuse.json"],
    },
    course: courseJson,
    scenarios: { "lamp-12v-open-fuse": scenarioJson },
  };
  const d = await db();
  await d.put(STORE, pkg);
  localStorage.setItem("vector_course_electrical-fundamentals", "1");
  return { ok: true, integrity, version: pkg.version };
}

export async function removeCoursePackage(): Promise<void> {
  const d = await db();
  await d.delete(STORE, "electrical-fundamentals");
  localStorage.removeItem("vector_course_electrical-fundamentals");
}

export async function getCoursePackage(): Promise<any | null> {
  const d = await db();
  return (await d.get(STORE, "electrical-fundamentals")) || null;
}

export async function verifyCoursePackage(): Promise<{ ok: boolean; expected?: string; actual?: string }> {
  const pkg = await getCoursePackage();
  if (!pkg) return { ok: false };
  const courseStr = JSON.stringify(pkg.course);
  const scenarioStr = JSON.stringify(pkg.scenarios["lamp-12v-open-fuse"]);
  const actual = await sha256(courseStr + "|" + scenarioStr);
  return { ok: actual === pkg.integrity, expected: pkg.integrity, actual };
}