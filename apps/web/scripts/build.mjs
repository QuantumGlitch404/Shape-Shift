import { spawnSync } from "node:child_process";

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

const databaseMode = process.env["SHAPESHIFT_DATABASE_MODE"] === "enabled";
if (databaseMode && !isPostgresUrl(process.env["DATABASE_URL"])) {
  throw new Error(
    "Database mode is enabled, but DATABASE_URL is not a valid PostgreSQL connection string.",
  );
}

const demoMode = !databaseMode;
process.env["NEXT_PUBLIC_DEMO_MODE"] = demoMode ? "true" : "false";

run(["exec", "prisma", "generate"]);

if (demoMode) {
  console.log(
    "Building browser-local demo mode; database migrations are skipped.",
  );
} else {
  run(["exec", "prisma", "migrate", "deploy"]);
}

run(["exec", "next", "build"]);
