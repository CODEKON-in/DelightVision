import { business } from "../data/site";

/* The tags a page needs to describe itself, kept in one place because they
   have to agree: a title that says one thing while the share preview says
   another is worse than having neither.

   The site renders in the browser, so these are written into <head> as each
   page opens rather than served with the HTML. Search engines run the page
   before reading it, and the per-page description is what shows under a
   result. Link previews — WhatsApp above all, which is how this business is
   actually shared — read og:* and stop at the first response, so those are
   set at the same moment.

   `SITE_ORIGIN` is only needed to turn a path into the absolute URL that
   og:url and canonical require. */
const SITE_ORIGIN = "https://delightvision.in";

export type PageMeta = {
  title: string;
  description: string;
  /* The path this page lives at, for canonical and og:url. */
  path: string;
  /* A representative photo, as a site-root path. Falls back to the logo. */
  image?: string;
};

const DEFAULT_IMAGE = "/images/packages/complete.jpg";

function setTag(selector: string, attribute: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement("link");
    element.setAttribute(rel, rel);
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

/* Writes one page's tags. Called from App on every route change, so a page
   never shows the previous page's description. */
export function applyPageMeta({ title, description, path, image }: PageMeta): void {
  const url = `${SITE_ORIGIN}${path}`;
  const imageUrl = `${SITE_ORIGIN}${image || DEFAULT_IMAGE}`;

  document.title = title;
  setTag('meta[name="description"]', "name", "description", description);
  setLink("canonical", url);

  setTag('meta[property="og:title"]', "property", "og:title", title);
  setTag('meta[property="og:description"]', "property", "og:description", description);
  setTag('meta[property="og:url"]', "property", "og:url", url);
  setTag('meta[property="og:image"]', "property", "og:image", imageUrl);
  setTag('meta[property="og:type"]', "property", "og:type", "website");
  setTag('meta[property="og:site_name"]', "property", "og:site_name", business.name);

  setTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
  setTag('meta[name="twitter:title"]', "name", "twitter:title", title);
  setTag('meta[name="twitter:description"]', "name", "twitter:description", description);
  setTag('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);
}

/* Trims a description to roughly what a search result shows, breaking on a
   word so it does not end mid-syllable. */
export function summarise(text: string, limit = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  const cut = clean.slice(0, limit);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export { SITE_ORIGIN };
