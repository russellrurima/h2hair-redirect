/**
 * h2goa.com -> h2hair.ca  permanent redirect service
 *
 * Everything is handled by Next.js's `redirects()`, which Vercel compiles into
 * its edge routing layer. No serverless function is invoked, so redirects are
 * fast, free, and have no cold start.
 *
 * Configure via environment variables in Vercel (Settings -> Environment Variables):
 *   REDIRECT_TARGET  destination origin        (default: https://h2hair.ca)
 *   REDIRECT_STATUS  HTTP status code          (default: 301)
 *
 * NOTE: a 301 is cached by browsers essentially forever. While testing, set
 * REDIRECT_STATUS=302 so you can change your mind; switch it to 301 once you
 * have confirmed the destination is correct.
 */

const TARGET = (process.env.REDIRECT_TARGET || "https://www.h2hair.ca").replace(
  /\/+$/,
  ""
);
const STATUS = Number(process.env.REDIRECT_STATUS || 301);

if (![301, 302, 307, 308].includes(STATUS)) {
  throw new Error(
    `REDIRECT_STATUS must be 301, 302, 307 or 308 — got "${process.env.REDIRECT_STATUS}"`
  );
}

/**
 * Old path -> new path, for pages whose URL changed in the move.
 * Anything not listed here keeps its path as-is.
 *
 * Example:
 *   '/our-team': '/about',
 *   '/book-now': '/appointments',
 */
const PATH_MAP = {
  // '/old-path': '/new-path',
};

const nextConfig = {
  poweredByHeader: false,

  // Without this, Next.js first 308s "/about/" -> "/about" and only then
  // redirects off-site, costing every visitor an extra round trip. Letting our
  // own rule handle the trailing slash keeps it to a single hop.
  skipTrailingSlashRedirect: true,

  async redirects() {
    return [
      // Specific renamed pages first — order matters, first match wins.
      ...Object.entries(PATH_MAP).map(([from, to]) => ({
        source: from,
        destination: `${TARGET}${to}`,
        statusCode: STATUS,
      })),

      // Everything else keeps its path. Query strings are forwarded
      // automatically because the destination declares no query of its own.
      {
        source: "/:path*",
        destination: `${TARGET}/:path*`,
        statusCode: STATUS,
      },
    ];
  },
};

module.exports = nextConfig;
