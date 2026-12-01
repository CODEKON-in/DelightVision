import { useState } from "react";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/SectionHeading";
import { ServiceCard } from "../components/ServiceCard";
import { ui } from "../data/copy";
import { services, type Service } from "../data/services";
import { DECORATIONS_PATH, servicePathFor } from "../lib/router";
import { ServiceDetail } from "./ServiceDetail";

export function Services() {
  const [openService, setOpenService] = useState<Service | null>(null);

  /* Two services have a page of their own rather than a dialog, because
     each has a set of things to look through: the one with a gallery of
     designs (Decorations) and the one made up of individual services
     (Photography & Videography). Both are data checks, not hardcoded ids,
     so the next service of either kind needs no change here. */
  /* The page a card leads to, or undefined when it opens a dialog and so has
     no address of its own. Returning the URL rather than navigating directly
     lets the card render a real link, which is what makes these pages
     reachable in a new tab and findable by a search engine. */
  const pageFor = (service: Service): string | undefined => {
    if (service.designs.length > 0) return DECORATIONS_PATH;
    if (service.subServices.length > 0) return servicePathFor(service.id);
    return undefined;
  };

  /* Only reached by a card with no page of its own: one with a page renders
     a link and never calls this. */
  const openCard = (service: Service) => setOpenService(service);

  return (
    <section id="services" className="scroll-mt-20 bg-ivory py-[clamp(3.5rem,9vw,6rem)]">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow={ui.servicesEyebrow}
            title={ui.servicesTitle}
            subtitle={ui.servicesSubtitle}
          />
        </Reveal>

        <Reveal
          as="ul"
          stagger={0.07}
          /* Four services: two rows of two on a phone. From sm the grid has
             three columns, which leaves the fourth card alone on its row, so
             it is centred under the three instead of stranded hard left. */
          className="dv-orphan-grid mt-10 grid grid-cols-2 items-stretch gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-6"
        >
          {services.map((service, i) => (
            <li key={service.id} className="h-full">
              <ServiceCard service={service} index={i} href={pageFor(service)} onOpen={openCard} />
            </li>
          ))}
        </Reveal>
      </div>

      <ServiceDetail service={openService} onClose={() => setOpenService(null)} />
    </section>
  );
}
