/**
 * Safety net only.
 *
 * The redirects in next.config.js run in Vercel's routing layer, before any
 * page is rendered, so in normal operation nobody ever sees this. It exists so
 * that a misconfiguration shows a working link instead of a blank screen —
 * which is exactly the failure mode this project was built to replace.
 */
const TARGET = process.env.REDIRECT_TARGET || 'https://h2hair.ca';

export default function Page() {
  return (
    <main>
      <h1>We&rsquo;ve moved</h1>
      <p>
        H2 Hair Studio is now at{' '}
        <a href={TARGET}>{TARGET.replace(/^https?:\/\//, '')}</a>.
      </p>
    </main>
  );
}
