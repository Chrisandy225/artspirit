import Reveal from "../ui/Reveal";
import SectionHeading from "../ui/SectionHeading";
import Accordion from "../ui/Accordion";
import { faq } from "../../data/testimonials";

export default function FAQSection() {
  return (
    <section className="py-sectionSm md:py-section border-t border-surface-border">
      <div className="container-app max-w-3xl">
        <Reveal>
          <SectionHeading eyebrow="FAQ" title="Questions" accent="fréquentes." className="max-w-md" />
        </Reveal>
        <Reveal>
          <div className="mt-12">
            <Accordion items={faq} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
