export const getSiteUrl = (mode: string): string =>
  mode === 'development' ? 'http://localhost:3000' : 'https://steamhuntlist.com'
