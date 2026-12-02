const targets = {
  facebook: ['https://www.facebook.com/sharer.php', 'u'],
  twitter: ['https://twitter.com/intent/tweet', 'url', 'text'],
  linkedin: ['https://www.linkedin.com/shareArticle', 'url', 'title'],
  tumblr: ['https://www.tumblr.com/share/link', 'url', 'name'],
  reddit: ['https://reddit.com/submit', 'url', 'title'],
  stumbleupon: ['https://www.stumbleupon.com/submit', 'url', 'title'],
  telegram: ['https://t.me/share/url', 'url'],
  whatsapp: ['https://wa.me/', 'text'],
  pocket: ['https://getpocket.com/save', 'url', 'title'],
  digg: ['https://digg.com/submit', 'url'],
  vk: ['https://vk.com/share.php', 'url'],
  email: ['mailto:', 'body', 'subject'],
} as const

export function wishlistShareHref(
  platform: keyof typeof targets,
  url: string,
  title: string,
): string {
  const [endpoint, urlParam, titleParam] = targets[platform]
  const target = new URL(endpoint)
  target.searchParams.set(urlParam, url)
  if (titleParam) target.searchParams.set(titleParam, title)
  return target.href
}
