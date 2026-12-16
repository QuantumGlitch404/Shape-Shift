export function isDemoMode(): boolean {
  const builtMode = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (builtMode === "true") return true;
  if (builtMode === "false") return false;

  return process.env.SHAPESHIFT_DATABASE_MODE === "demo";
}
