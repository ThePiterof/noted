// Eight pigeons, one drawing. Colour, eyes and headgear tell them apart.
const LOOK = {
  Mo: { b: '#7d8bb0', n: '#3f9d86', lid: .35 }, Bea: { b: '#c77f9b', n: '#7a4f9e', hat: 'bow' }, Gus: { b: '#8a8f98', n: '#5a6d3e', hat: 'cap', lid: .2 }, Ivy: { b: '#6fa287', n: '#25605a', hat: 'leaf' },
  Otto: { b: '#5d6f9e', n: '#a8527c', hat: 'glasses' }, Pip: { b: '#e0a45a', n: '#b7603a', hat: 'tuft' }, Rue: { b: '#a393c9', n: '#4d3f86', lid: .5 }, Sol: { b: '#d8bd62', n: '#99761f', hat: 'beanie' },
};
const HATS = {
  bow: '<path d="M27 15l-10-6v12zM29 15l10-6v12z" fill="#d23b25"/><circle cx="28" cy="15" r="3.4" fill="#a02a1b"/>',
  cap: '<path d="M18 20c0-11 23-11 23 0z" fill="#d23b25"/><path d="M38 17h14c1 3-2 4-14 3z" fill="#a02a1b"/>',
  leaf: '<path d="M30 14c-2-9 5-12 11-11 0 7-5 11-11 11z" fill="#3f8f3a"/>',
  glasses: '<g fill="none" stroke="#191b28" stroke-width="2.6"><circle cx="36" cy="27" r="7.5"/><path d="M28.500 26l-9-2M43 25l5-1"/></g>',
  tuft: '<path d="M27 15c-6-4-7-9-4-11 1 3 3 4 5 4-1-3 1-5 4-6 1 5 1 9-1 13z" fill="#b7603a"/>',
  beanie: '<path d="M17 21c0-13 25-13 25 0z" fill="#25605a"/><path d="M16 18h27v5H16z" fill="#dff0ea"/><circle cx="29" cy="9" r="3.500" fill="#dff0ea"/>',
};
export function pigeon(name, mood = '') {
  const k = LOOK[name], lid = mood === 'lie' ? .62 : k.lid || 0;
  return `<svg viewBox="0 0 64 64" role="img" aria-label="${name}"><path d="M10 66c0-20 6-26 9-34l22 0c1 9 13 14 13 34z" fill="${k.b}"/><path d="M17 37c4 5 20 6 25 1l3 8c-7 6-24 5-31-1z" fill="${k.n}" opacity=".9"/><circle cx="30" cy="26" r="13.500" fill="${k.b}"/><path d="M42 24l13 5.500c-3 3-9 3-14 1.500z" fill="#4a4a55"/><ellipse cx="42" cy="24.500" rx="3.400" ry="2.300" fill="#fff"/><circle cx="36" cy="25" r="5" fill="#ff9d2e"/><circle cx="${mood === 'lie' ? 34.4 : 36.8}" cy="25" r="2.500" fill="#191b28"/>${lid ? `<path d="M30.500 ${19.6 + lid * 1}h11v${lid * 9}h-11z" fill="${k.b}"/>` : ''}${HATS[k.hat] || ''}</svg>`;
}
