import { describe, expect, it } from 'vitest';
import { movieSource, movieFileExtension, youtubeMovieUrl } from '@/lib/freshflix/playback-source';

describe('Full-movie source selection', () => {
  it.each(['https://www.youtube.com/embed/N502hwrSqPs?rel=0', 'https://youtu.be/N502hwrSqPs', 'https://www.youtube.com/watch?v=N502hwrSqPs'])('uses the YouTube provider for %s', (url) => {
    expect(movieSource(url)).toBe('https://www.youtube.com/watch?v=N502hwrSqPs');
  });
  it('never treats unrelated hosts as YouTube', () => {
    expect(youtubeMovieUrl('https://youtube.com.evil.test/watch?v=N502hwrSqPs')).toBeNull();
    expect(youtubeMovieUrl('https://maasokulutimbe.com')).toBeNull();
  });
  it('selects native WebM playback instead of forcing MP4', () => {
    expect(movieSource('https://example.com/film.webm')).toEqual({ src: 'https://example.com/film.webm', type: 'video/webm' });
  });
  it('offers MKV to the native video provider without changing or buffering the file', () => {
    expect(movieSource('https://example.com/film.mkv')).toEqual({ src: 'https://example.com/film.mkv', type: 'video/mp4' });
    expect(movieFileExtension('https://example.com/film.mkv?token=public')).toBe('mkv');
  });
});
