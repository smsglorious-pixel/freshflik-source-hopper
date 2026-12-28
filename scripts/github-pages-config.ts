import resources from '../src/data/resource-manifest.json';
import legacy from '../src/data/legacy/manifest.json';
// Checked-in copy of the category list (kept in step by src/test/sitemap.test.ts); the app's own list needs path aliases this file cannot use.
import categorySlugs from '../src/data/freshflix/category-slugs.json';
import { gamesLandingPaths } from '../src/lib/games/seo-paths';
import { documentSeoPaths } from '../src/lib/seo-pages';
import { educationGroups, educationalVideos } from '../src/lib/freshflix/educational-videos';
import { bookshopPaths } from '../src/data/bookshop';

export const MAX_STATIC_PAGES = 6000;
export function githubPagesPaths() {
  const paths = [...new Set(['/', '/about', '/cookies', '/disclaimer', '/privacy', '/terms', '/search', '/sitemap.xml',
    '/library', '/entertainment', ...bookshopPaths(),
    // Radio entry pages and counter destinations must also exist on static hosting.
    '/radio', '/radio/live', '/radio/discover', '/radio/artists', '/radio/search', '/radio/top-100', '/radio/top10',
    '/radio/about', '/radio/disclaimer', '/radio/privacy', '/radio/terms', '/radio/copyright',
    '/radio/eddykenzo', '/radio/genres/kadongo-kamu',
    '/music', '/music/discover', '/music/artists', '/music/search', '/music/top-100', '/music/top10',
    '/music/eddykenzo', '/music/genres/kadongo-kamu',
    ...['music', 'tv', 'tube', 'games'].flatMap(section =>
      ['about', 'disclaimer', 'privacy', 'terms', 'copyright'].map(page => `/${section}/${page}`)),
    '/tv', '/tube', ...gamesLandingPaths(), ...documentSeoPaths(),
    ...educationGroups.flatMap(group => [`/tube/education/${group.slug}`, `/freshflix/education/${group.slug}`]),
    ...educationalVideos.flatMap(video => [`/tube/lesson/${video.id}`, `/freshflix/lesson/${video.id}`]),
    // Static entertainment entry pages; individual title links still use the 404.html app shell.
    '/freshflix', '/freshflix/live', '/freshflix/series', '/freshflix/search', '/freshflix/about', '/freshflix/disclaimer',
    '/freshflix/privacy', '/freshflix/terms', '/freshflix/dmca',
    ...categorySlugs.map(slug => `/freshflix/category/${slug}`),
    ...Object.keys(resources).map(path => `/${path}`),
    ...Object.keys(legacy).filter(path => path !== 'index.html').map(path => `/${path}`)])];
  if (paths.length > MAX_STATIC_PAGES) throw new Error('Static page limit exceeded; review the publishing list.');
  return paths;
}