import { spawnSync } from "node:child_process";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

function isPostgresUrl(value) {
  if (!value) return false;

  try {
    const url = new URL(value);
    return (
      (url.protocol === "postgresql:" || url.protocol === "postgres:") &&
      url.hostname.length > 0
    );
  } catch {
    return false;
  }
}

function run(args) {
  const result = spawnSync("pnpm", args, {
    env: process.env,
    shell: process.platform === "win32",
    stdio: "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const configuredMode = process.env["SHAPESHIFT_DATABASE_MODE"] ?? "enabled";
if (configuredMode !== "enabled" && configuredMode !== "demo") {
  throw new Error('SHAPESHIFT_DATABASE_MODE must be "enabled" or "demo".');
}

const demoMode = configuredMode === "demo";
if (!demoMode) {
  if (!isPostgresUrl(process.env["DATABASE_URL"])) {
    throw new Error(
      "Full mode requires DATABASE_URL to be a valid PostgreSQL connection string.",
    );
  }

  const missingClerkKeys = [
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "CLERK_SECRET_KEY",
  ].filter((key) => !process.env[key]);
  if (missingClerkKeys.length > 0) {
    throw new Error(
      `Full mode requires these Clerk environment variables: ${missingClerkKeys.join(", ")}.`,
    );
  }
}

process.env["NEXT_PUBLIC_DEMO_MODE"] = demoMode ? "true" : "false";

run(["exec", "prisma", "generate"]);

if (demoMode) {
  console.log(
    "Building the explicitly requested browser-local demo; database migrations are skipped.",
  );
} else {
  run(["exec", "prisma", "migrate", "deploy"]);
}

run(["exec", "next", "build"]);
