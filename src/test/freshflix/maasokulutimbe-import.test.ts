import { describe, expect, it } from 'vitest';
import { buildImportedCatalog, cleanImportedTitle, suppliedMovieSources, type SuppliedMovie } from '../../../scripts/maasokulutimbe-catalog';
const url = 'https://usc1.contabostorage.com/bucket/film.mkv';
const yt = 'https://www.youtube.com/watch?v=N502hwrSqPs';
const movie: SuppliedMovie = { title: 'Example Full Translated Movie', vj: 'VJ Junior', translation: 'translated', href: url, genres: ['Action'] };
const existing = { translated: [], original: [] };
describe('Maasokulutimbe import rules', () => {
  it('removes promotional title tails and trailing translator separators without creating duplicate identities', () => {
    expect(cleanImportedTitle('Greenland 2 Migration HD Full English Movie Watch FREE')).toBe('Greenland 2 Migration');
    const result = buildImportedCatalog([{ ...movie, vj: 'VJ Emmy –' }], existing, [{ url, reachable: true }], []);
    expect(result.translated[0]?.vj).toBe('VJ Emmy');
  });
  it('keeps only Contabo and YouTube, never unresolved/broken-host links', () => {
    expect(suppliedMovieSources({ title: 'Movie', href: 'https://see.maasokulutimbe.com/movie.mp4', videoLinks: [url, 'https://maasokulutimbe.b-cdn.net/film.mp4'], embedLinks: ['https://www.youtube.com/embed/N502hwrSqPs'] })).toEqual([url, yt]);
  });
  it('imports reachable MKV and YouTube movies, preserves extensions and deduplicates sources', () => {
    const result = buildImportedCatalog([movie, movie, { title: 'Original', translation: 'non_translated', embedLinks: ['https://www.youtube.com/embed/N502hwrSqPs'] }], existing, [{ url, reachable: true }, { url: yt, reachable: true }], [{ url, plays: true }]);
    expect(result.translated).toHaveLength(1);
    expect(result.translated[0]).toMatchObject({ title: 'Example', year: 0, href: url, vj: 'VJ Junior', genreIds: [28] });
    expect(result.original[0]).toMatchObject({ href: yt, vj: '' });
  });
  it('excludes inaccessible links and confirmed unsupported codecs, not unproven timeouts', () => {
    expect(buildImportedCatalog([movie], existing, [{ url, reachable: false }], []).translated).toHaveLength(0);
    expect(buildImportedCatalog([movie], existing, [{ url, reachable: true }], [{ url, plays: false, code: 3 }]).translated).toHaveLength(0);
    expect(buildImportedCatalog([movie], existing, [{ url, reachable: true }], [{ url, plays: false, error: 'timeout' }]).translated).toHaveLength(1);
  });
  it('retains existing identity for an alternate stream without deleting the old provider', () => {
    const old = { title: 'Example', year: 2020, vj: 'VJ Emmy', href: 'https://example.com/old.mp4' };
    const result = buildImportedCatalog([movie], { translated: [old], original: [] }, [{ url, reachable: true }], []);
    expect(result.translated[0]).toMatchObject({ title: 'Example', year: 2020 });
    expect(old.href).toBe('https://example.com/old.mp4');
  });
});
