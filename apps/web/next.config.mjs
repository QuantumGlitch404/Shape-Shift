/** @type {import('next').NextConfig} */
function hasPostgresUrl(value) {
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

function isDemoMode() {
  const builtMode = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (builtMode === "true") return true;
  if (builtMode === "false") return false;

  return (
    process.env.SHAPESHIFT_DATABASE_MODE !== "enabled" ||
    !hasPostgresUrl(process.env.DATABASE_URL)
  );
}

const demoPaths = [
  "/dashboard",
  "/transformations",
  "/site-rules",
  "/analytics",
  "/settings",
  "/sign-in",
  "/sign-up",
];

const nextConfig = {
  async rewrites() {
    if (!isDemoMode()) return { beforeFiles: [] };

    return {
      beforeFiles: [
        {
          source: "/api/:path+",
          destination: "/api/demo-disabled/:path+",
        },
        ...demoPaths.flatMap((path) => [
          { source: path, destination: `/demo${path}` },
          {
            source: `${path}/:path*`,
            destination: `/demo${path}/:path*`,
          },
        ]),
      ],
    };
  },
};

export default nextConfig;
