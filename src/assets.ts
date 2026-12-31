export const assetUrl = (path: string) => `${import.meta.env.SSR ? './' : import.meta.env.BASE_URL}${path}`
