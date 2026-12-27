export const DEMOS = [
  { id: 'main-chat', poster: 'hero-showcase' },
  { id: 'wiki-graph', poster: 'tide-wiki-graph' },
  { id: 'subtask-board', poster: 'tide-subtask-board' },
];

export const demoFormats = [
  { extension: 'webm', type: 'video/webm; codecs="vp9"' },
  { extension: 'mp4', type: 'video/mp4' },
];

export function demoAssets({ id, poster }, lang) {
  return {
    poster: `assets/${poster}${lang === 'en' ? '-en' : ''}.webp`,
    sources: demoFormats.map(({ extension, type }) => ({
      src: `assets/demo-${id}-${lang}.${extension}`, type,
    })),
  };
}
