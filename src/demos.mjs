export const DEMOS = ['main-chat', 'pipeline-board', 'wiki-graph'];

export function demoAssets(id, lang) {
  return {
    poster: `assets/shot-${id}-${lang}.webp`,
    sources: [
      { src: `assets/demo-${id}-${lang}.webm`, type: 'video/webm; codecs="vp9"' },
      { src: `assets/demo-${id}-${lang}.mp4`, type: 'video/mp4' },
    ],
  };
}
