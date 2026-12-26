import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@core/islands/ui/accordion";
import * as React from "react";

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceFaqAccordionProps {
  items: ServiceFaqItem[];
}

export function ServiceFaqAccordion({ items }: ServiceFaqAccordionProps) {
  const [openValue, setOpenValue] = React.useState("");

  const handleKeyDown = (
    value: string,
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (
      event.key !== "Enter" &&
      event.key !== " " &&
      event.key !== "Spacebar" &&
      event.key !== "Space" &&
      event.code !== "Space"
    ) {
      return;
    }
    if (event.repeat) return;
    event.preventDefault();
    setOpenValue((current) => (current === value ? "" : value));
  };

  if (items.length === 0) return null;

  return (
    <Accordion
      type="single"
      collapsible
      value={openValue}
      onValueChange={(value) => setOpenValue(value)}
    >
      {items.map((item, index) => {
        const value = `faq-${index}`;
        return (
          <AccordionItem key={value} value={value}>
            <AccordionTrigger
              onKeyDown={(event) => handleKeyDown(value, event)}
            >
              {item.question}
            </AccordionTrigger>
            <AccordionContent>
              <p className="leading-relaxed">{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}

export default ServiceFaqAccordion;
