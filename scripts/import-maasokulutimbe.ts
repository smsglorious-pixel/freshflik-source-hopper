import { readFileSync, writeFileSync } from 'node:fs';
import { buildImportedCatalog } from './maasokulutimbe-catalog';
const [source, checkFile, formatFile] = process.argv.slice(2);
if (!source || !checkFile || !formatFile) throw new Error('Provide source, link-check and format-check JSON paths');
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const result = buildImportedCatalog(read(source), {
  translated: read('src/data/freshflix/luganda-movies.json'),
  original: read('src/data/freshflix/non-translated-movies.json'),
}, read(checkFile), read(formatFile));
writeFileSync('src/data/freshflix/maasokulutimbe-movies.json', JSON.stringify({ translated: result.translated, original: result.original }) + '\n');
writeFileSync('/tmp/freshflix-import/report.json', JSON.stringify({ translated: result.translated.length, original: result.original.length, rejectedSources: result.rejectedSources, duplicateSources: result.duplicateSources }, null, 2));
console.log({ translated: result.translated.length, original: result.original.length, rejectedSources: result.rejectedSources, duplicateSources: result.duplicateSources });
const { buildCatalogSummary } = await import('../src/lib/freshflix/luganda-movies');
writeFileSync('src/data/freshflix/catalog-summary.json', JSON.stringify(buildCatalogSummary(), null, 2) + '\n');
const { getAllCategories } = await import('../src/lib/freshflix/categories');
writeFileSync('src/data/freshflix/category-slugs.json', JSON.stringify(getAllCategories().map(category => category.slug), null, 2) + '\n');
