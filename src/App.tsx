import { useEffect, useLayoutEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { ui } from "./data/copy";
import { combos, serviceById, services } from "./data/services";
import { business } from "./data/site";
import { applyPageMeta, summarise } from "./lib/meta";
import {
  HOME_PATH,
  comboIdFromPath,
  consumePendingScroll,
  navigate,
  routeName,
  scrollToHash,
  serviceIdFromPath,
  tierNameFromPath,
  useRoutePath,
} from "./lib/router";
import { DecorationsPage } from "./pages/DecorationsPage";
import { PackageDetailPage } from "./pages/PackageDetailPage";
import { ServicePage } from "./pages/ServicePage";
import { Combos } from "./sections/Combos";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Services } from "./sections/Services";

function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Combos />
      <Contact />
    </>
  );
}

/* The service whose page the Decorations catalogue is, for that page's
   share image. Found by data rather than by id, like everywhere else. */
const decorationService = services.find((service) => service.designs.length > 0);

export default function App() {
  const path = useRoutePath();
  const route = routeName(path);
  const onHome = route === "home";
  const comboId = comboIdFromPath(path);
  const tierName = tierNameFromPath(path);
  const serviceId = serviceIdFromPath(path);

  /* Every `#services`-style link on the site goes through here: the header,
     the footer, the phone menu and the skip link.

     On the main page it performs the smooth glide itself. That used to come
     from `scroll-behavior: smooth` on `html`, but that rule also caught
     ScrollTrigger's own measuring scrolls and froze the page on a reload
     part-way down it — see the note in `index.css`. Doing it on the click
     keeps the glide where it was wanted and nowhere else.

     Away from the main page those ids do not exist, so the same links go
     home first and then jump.

     Listening on the document rather than on this element is deliberate:
     the phone menu is portalled to <body> and would otherwise be missed. */
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      /* Leave alone: right/middle clicks, and the modified clicks people
         use to open something in a new tab. */
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;

      const link = (event.target as Element | null)?.closest?.("a");
      const href = link?.getAttribute("href");
      if (!href?.startsWith("#")) return;

      if (!onHome) {
        event.preventDefault();
        navigate(HOME_PATH + href);
        return;
      }

      /* Only take over once the target is known to exist; otherwise leave
         the browser to handle the link as it normally would. */
      if (!scrollToHash(href)) return;
      event.preventDefault();
      /* Keeps the address bar and the back button in step, exactly as the
         plain anchor did. */
      window.history.pushState(null, "", href);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [onHome]);

  /* The header and footer stay mounted from page to page, and so do their
     scroll-triggered reveals — which keep the positions they measured on
     the page before. Arriving on the short Decorations page from the long
     main page left the footer waiting for a scroll position that no longer
     exists, so its logo and links never appeared. Re-measure once the new
     page has rendered; its own reveals were created in their layout effects
     just before this one. Keyed on the path, not the route, because
     switching a package's tier changes the page's height too.

     Declared before the scroll below on purpose: a refresh puts back the
     scroll position it last recorded, so run after it, it would undo the
     jump to "#services". */
  useLayoutEffect(() => {
    ScrollTrigger.refresh();
  }, [path]);

  /* Scrolling to the new page's starting point belongs here rather than in
     `navigate`, because the thing being scrolled to only exists once React
     has rendered the page. An effect runs after that commit; a rAF callback
     would too, but rAF stops firing in a window that is not painting, and
     the visitor would land halfway down the previous page's scroll. */
  /* Keyed on the path, not the route name: switching a package's tier
     stays on the "package" route, and the scroll it asked for used to sit
     unused until some later navigation spent it. */
  useLayoutEffect(consumePendingScroll, [path]);

  /* Each page describes itself: its own title, its own description, its own
     share image and canonical URL.

     A title alone was not enough. Every page shared the one description in
     index.html, so a package link sent on WhatsApp — which is how this
     business is actually passed around — previewed as the home page with no
     picture of what was being shared. */
  useEffect(() => {
    if (onHome) {
      applyPageMeta({
        title: ui.pageTitle,
        description: summarise(business.tagline ? `${business.description} ${business.tagline}` : business.description),
        path: HOME_PATH,
      });
      return;
    }

    if (route === "decorations") {
      applyPageMeta({
        title: `${ui.decorationsTitle} — ${ui.pageTitle}`,
        description: summarise(
          decorationService?.detail.about ||
            `${ui.decorationsTitle} by ${business.name}.`
        ),
        path: path,
        image: decorationService?.image,
      });
      return;
    }

    if (route === "service") {
      const service = serviceId ? serviceById[serviceId] : undefined;
      applyPageMeta({
        title: service ? `${service.name} — ${ui.pageTitle}` : ui.pageTitle,
        description: summarise(service?.detail.about || service?.description || business.description),
        path: path,
        image: service?.image,
      });
      return;
    }

    const combo = comboId ? combos.find((c) => c.id === comboId) : undefined;
    const name = combo && route === "package-decorations" ? `${ui.decorationsTitle} — ${combo.name}` : combo?.name;
    applyPageMeta({
      title: name ? `${name} — ${ui.pageTitle}` : ui.pageTitle,
      description: summarise(combo?.detail.about || combo?.blurb || business.description),
      path: path,
      image: combo?.image,
    });
  }, [onHome, route, comboId, serviceId, path]);

  return (
    <div className="min-h-screen bg-ivory">
      <a
        href="#services"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-charcoal focus:px-5 focus:py-3 type-button focus:text-ivory-light"
      >
        {ui.skipToServices}
      </a>

      <Header />

      <main>
        {/* Keyed on the path so a page that failed does not keep its error
            state after the visitor navigates somewhere else. */}
        <ErrorBoundary key={path}>
        {onHome ? (
          <Home />
        ) : route === "decorations" ? (
          <DecorationsPage />
        ) : route === "service" ? (
          <ServicePage key={path} serviceId={serviceId} />
        ) : route === "package-decorations" ? (
          /* Keyed on the path so moving from one tier's designs to
             another's starts the page afresh — reveals play again and no
             dialog carries over. */
          <DecorationsPage key={path} comboId={comboId} tierName={tierName} />
        ) : (
          <PackageDetailPage comboId={comboId} tierName={tierName} />
        )}
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}
