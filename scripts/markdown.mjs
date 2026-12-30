// Convert prerendered page HTML to structured Markdown for agents.
// Generated from the same public content as the HTML page on every build.
const decode = text => text
  .replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  .replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&#39;', "'")
  .replaceAll('&nbsp;', ' ').replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));

const inline = html => decode(html
  .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
    const text = inline(label).trim();
    if (!text || href.startsWith('#')) return text;
    const url = href.startsWith('/') ? `https://www.capemaywebdesign.com${href}` : href;
    return `[${text}](${url})`;
  })
  .replace(/<img\b[^>]*>/gi, tag => {
    const alt = tag.match(/alt="([^"]*)"/i)?.[1] ?? '';
    const src = tag.match(/src="([^"]*)"/i)?.[1] ?? '';
    if (!src) return '';
    const url = src.startsWith('/') ? `https://www.capemaywebdesign.com${src}` : src;
    return alt ? `![${decode(alt)}](${url})` : '';
  })
  .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
  .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<[^>]+>/g, ''))
  .replace(/[ \t]+/g, ' ')
  .replace(/ ?\n ?/g, '\n')
  .trim();

export function htmlToMarkdown(html, { title, description, canonicalUrl }) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
  const body = main
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<form\b[\s\S]*?<\/form>/gi, '')
    .replace(/<button\b[\s\S]*?<\/button>/gi, '');

  const blocks = [];
  const pattern = /<(h[1-6]|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = pattern.exec(body)) !== null) {
    const [, tag, inner] = match;
    if (tag === 'li' && /<(h[1-6]|p)\b/i.test(inner)) continue;
    const text = inline(inner);
    if (!text) continue;
    if (tag.startsWith('h')) blocks.push(`${'#'.repeat(Number(tag[1]))} ${text.replace(/\n+/g, ' ')}`);
    else if (tag === 'li') blocks.push(`- ${text.replace(/\n+/g, ' ')}`);
    else if (tag === 'blockquote') blocks.push(text.split('\n').map(line => `> ${line}`).join('\n'));
    else blocks.push(text);
  }

  const deduped = blocks.filter((block, index) => block !== blocks[index - 1]);
  const header = [`# ${title}`, '', `> ${description}`, '', `Canonical: ${canonicalUrl}`, ''];
  const content = deduped.length && deduped[0].startsWith('# ') ? deduped.slice(1) : deduped;
  return [...header, ...content].join('\n\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
