/** From `/app/<id>/<name>/`. `null` for any other path. */
export const getPathAppId = (pathname: string): number | null => {
  const appId = Number(pathname.match(/^\/app\/(\d+)/)?.[1] ?? 0)
  // The largest id the site takes.
  return appId > 0 && appId < 2 ** 31 ? appId : null
}
