/**
 * Prefix a root-relative path with the configured base path (`base` in
 * astro.config.mjs, set via BASE_PATH). Lets the site be served from a
 * sub-folder such as /NWIS/ as well as from the domain root.
 *
 *   url('/about/')  ->  '/about/'       (BASE_PATH unset)
 *   url('/about/')  ->  '/NWIS/about/'  (BASE_PATH=/NWIS)
 */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}
