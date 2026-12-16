export function isPostgresUrl(value: string | undefined): boolean {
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

export function isDemoMode(): boolean {
  const builtMode = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (builtMode === "true") return true;
  if (builtMode === "false") return false;

  return (
    process.env.SHAPESHIFT_DATABASE_MODE !== "enabled" ||
    !isPostgresUrl(process.env.DATABASE_URL)
  );
}
