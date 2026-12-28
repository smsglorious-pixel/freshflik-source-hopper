import { describe, expect, it, vi } from "vitest";
import archived from "@/data/freshflix/luganda-movies.json";
import archivedOriginal from "@/data/freshflix/non-translated-movies.json";
import imported from "@/data/freshflix/maasokulutimbe-movies.json";
import { MAASOKULUTIMBE_ONLY, visibleMovieSources } from "@/lib/freshflix/catalog-visibility";
import { findLocalMovie, findLugandaStreams, findNonTranslatedStreams, listNonTranslatedMovies, listTranslatedMovies, localMovieId, catalogKey } from "@/lib/freshflix/luganda-movies";
import { getAllCategories } from "@/lib/freshflix/categories";
import { listLugandaSeries } from "@/lib/freshflix/luganda-series";
import { getHome, getHomeMore, searchMedia } from "@/lib/freshflix/movie-catalog";
import { searchLugandaCatalog } from "@/lib/freshflix/luganda-search";

describe("Temporary Maasokulutimbe-only catalog", () => {
  it("keeps archived files intact but exposes only imported movie sources", () => {
    expect(MAASOKULUTIMBE_ONLY).toBe(true);
    expect(archived.length).toBeGreaterThan(4000);
    expect(archivedOriginal).toHaveLength(95);
    expect(listTranslatedMovies()).toHaveLength(imported.translated.length);
    const visible = [...listTranslatedMovies(), ...listNonTranslatedMovies()];
    const addresses = new Set([...imported.translated, ...imported.original].map(movie => movie.href));
    expect(visible.length).toBeGreaterThan(0);
    expect(visible.every(movie => addresses.has(movie.href))).toBe(true);
    expect(visible.some(movie => movie.href.includes("mobifliks"))).toBe(false);
  });

  it("hides archived-only titles from search, stream lookup and direct IDs", () => {
    const old = archived.find(movie => movie.title.includes("Dr. Dolittle 2"));
    if (!old) throw new Error("Missing archived sample");
    expect(findLugandaStreams(old.title, old.year)).toEqual([]);
    expect(searchLugandaCatalog("Dr. Dolittle 2", 50).some(match => match.movie.href === old.href)).toBe(false);
    // The existing title/year hash remains an unavailable address, not another movie.
    let hash = 2166136261;
    for (const char of catalogKey(old)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    expect(findLocalMovie(-(hash || 1))).toBeNull();
    // Check every active ID resolves only to an imported source.
    for (const movie of imported.translated) {
      expect(findLocalMovie(localMovieId(movie))?.href).not.toContain("mobifliks");
    }
    expect(findNonTranslatedStreams(archivedOriginal[0]!.title, archivedOriginal[0]!.year).some(movie => movie.href === archivedOriginal[0]!.href)).toBe(false);
  });

  it("hides old series and remote-only categories and shelves", async () => {
    expect(listLugandaSeries()).toEqual([]);
    expect(getAllCategories().some(category => ["trailer", "featured", "genre"].includes(category.group))).toBe(false);
    const fetcher = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("No provider requests expected"));
    try {
      const home = await getHome();
      const more = await getHomeMore();
      expect([...home.rows, ...more.rows].length).toBeGreaterThan(0);
      expect([...home.rows, ...more.rows].some(row => /Trailers|Luganda Series/.test(row.title))).toBe(false);
      await searchMedia({ data: { q: "Dr. Dolittle 2" } });
      expect(fetcher).not.toHaveBeenCalled();
    } finally { fetcher.mockRestore(); }
  });

  it("can restore the archive with the same visibility switch", () => {
    expect(visibleMovieSources(["archive"], ["imported"])).toEqual(["imported"]);
    expect(visibleMovieSources(["archive"], ["imported"], false)).toEqual(["archive", "imported"]);
  });
});