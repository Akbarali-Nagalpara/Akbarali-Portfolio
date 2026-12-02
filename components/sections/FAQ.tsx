'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { faqs } from '@/lib/data';
import SectionHeading from '@/components/ui/SectionHeading';
import Reveal from '@/components/ui/Reveal';

const ease = [0.16, 1, 0.3, 1] as const;

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading index="06" label="FAQ" id="faq-title" title={['Questions,', '*answered.*']} className="mb-0!" />
        </div>
        <ul className="border-b border-line lg:col-span-7">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal as="li" key={f.q} index={i} className="relative">
                <span aria-hidden="true" className="draw-x absolute inset-x-0 top-0 h-px bg-line-strong" />
                <h3>
                  <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`faq-${i}`}
                    className="group flex w-full items-center justify-between gap-6 py-8 text-left text-xl font-medium tracking-[-0.03em] md:text-[1.75rem]">
                    <span className={`transition-[color,transform] duration-700 ease-out-expo group-hover:translate-x-2 ${isOpen ? 'text-fg' : 'text-fg/70 group-hover:text-fg'}`}>{f.q}</span>
                    <span aria-hidden="true" className={`relative grid size-11 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,transform] duration-700 ease-out-expo ${
                      isOpen ? 'rotate-180 border-coral bg-coral' : 'border-line-strong group-hover:border-fg'}`}>
                      <span className={`absolute h-px w-4 transition-colors ${isOpen ? 'bg-ink' : 'bg-fg'}`} />
                      <span className={`absolute h-4 w-px transition-[transform,background-color] duration-700 ease-out-expo ${isOpen ? 'scale-y-0 bg-ink' : 'bg-fg'}`} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`faq-${i}`} key="a"
                      initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                      transition={{ duration: 0.7, ease }} className="overflow-hidden">
                      <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.7, ease, delay: 0.05 }}
                        className="max-w-xl pb-8 text-lg leading-relaxed text-muted">{f.a}</motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
