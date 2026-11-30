'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Icon from '@/components/ui/Icon';

type Tok = [string, 'k' | 'a' | 's' | 't' | 'c' | 'p' | 'f' | 'n'];
// Syntax theme built from the brand palette: coral / stone / paper on ink
const cls: Record<Tok[1], string> = {
  k: 'text-coral',                 // keyword
  a: 'text-[#ff9a8d]',             // annotation (light coral)
  s: 'text-stone',                 // string
  t: 'text-paper font-semibold',   // type
  c: 'text-muted/80 italic',       // comment
  p: 'text-paper/75',              // plain
  f: 'text-[#f9b4aa]',             // function
  n: 'text-coral',                 // number
};

const files: Record<string, { lang: string; lines: Tok[][]; run: string[] }> = {
  'OrderController.java': {
    lang: 'java',
    lines: [
      [['@RestController', 'a']],
      [['@RequestMapping', 'a'], ['(', 'p'], ['"/api/v1/orders"', 's'], [')', 'p']],
      [['public class ', 'k'], ['OrderController', 't'], [' {', 'p']],
      [],
      [['  private final ', 'k'], ['OrderService', 't'], [' orders;', 'p']],
      [],
      [['  @PostMapping', 'a']],
      [['  public ', 'k'], ['ResponseEntity', 't'], ['<', 'p'], ['Order', 't'], ['> ', 'p'], ['create', 'f'], ['(', 'p']],
      [['      @Valid @RequestBody ', 'a'], ['CreateOrder', 't'], [' req,', 'p']],
      [['      @RequestHeader', 'a'], ['(', 'p'], ['"Idempotency-Key"', 's'], [') ', 'p'], ['String', 't'], [' key) {', 'p']],
      [['    // safe to retry: same key → same order', 'c']],
      [['    return ', 'k'], ['ResponseEntity', 't'], ['.', 'p'], ['status', 'f'], ['(', 'p'], ['201', 'n'], [')', 'p']],
      [['        .', 'p'], ['body', 'f'], ['(orders.', 'p'], ['place', 'f'], ['(req, key));', 'p']],
      [['  }', 'p']],
      [['}', 'p']],
    ],
    run: ['$ curl -X POST /api/v1/orders -H "Idempotency-Key: 7f3a"', 'HTTP/1.1 201 Created', '{ "id": "ord_9x2k", "status": "PLACED" }'],
  },
  'OrderService.java': {
    lang: 'java',
    lines: [
      [['@Service', 'a']],
      [['public class ', 'k'], ['OrderService', 't'], [' {', 'p']],
      [],
      [['  @Transactional', 'a']],
      [['  @Cacheable', 'a'], ['(', 'p'], ['"orders"', 's'], [')', 'p']],
      [['  public ', 'k'], ['Order', 't'], [' ', 'p'], ['place', 'f'], ['(', 'p'], ['CreateOrder', 't'], [' req, ', 'p'], ['String', 't'], [' key) {', 'p']],
      [['    var ', 'k'], ['order = repo.', 'p'], ['findByKey', 'f'], ['(key)', 'p']],
      [['        .', 'p'], ['orElseGet', 'f'], ['(() -> repo.', 'p'], ['save', 'f'], ['(', 'p'], ['Order', 't'], ['.', 'p'], ['from', 'f'], ['(req, key)));', 'p']],
      [['    // async fan-out: billing, stock, email', 'c']],
      [['    kafka.', 'p'], ['send', 'f'], ['(', 'p'], ['"order.placed"', 's'], [', order.', 'p'], ['id', 'f'], ['(), order);', 'p']],
      [['    return ', 'k'], ['order;', 'p']],
      [['  }', 'p']],
      [['}', 'p']],
    ],
    run: ['▶ OrderServiceTest', '✓ placesOrderOnce (42 ms)', '✓ retryWithSameKeyIsIdempotent (18 ms)', '✓ publishesOrderPlacedEvent (25 ms)'],
  },
  'application.yml': {
    lang: 'yaml',
    lines: [
      [['spring', 't'], [':', 'p']],
      [['  datasource', 't'], [':', 'p']],
      [['    url', 't'], [': ', 'p'], ['jdbc:postgresql://db:5432/orders', 's']],
      [['  data.redis', 't'], [':', 'p']],
      [['    host', 't'], [': ', 'p'], ['redis', 's']],
      [['  kafka', 't'], [':', 'p']],
      [['    bootstrap-servers', 't'], [': ', 'p'], ['kafka:9092', 's']],
      [['    producer.acks', 't'], [': ', 'p'], ['all', 's']],
      [['resilience4j.retry', 't'], [':', 'p']],
      [['  instances.payments', 't'], [':', 'p']],
      [['    max-attempts', 't'], [': ', 'p'], ['3', 'n']],
      [['    wait-duration', 't'], [': ', 'p'], ['200ms', 's']],
    ],
    run: ['$ docker compose up -d', '✓ postgres   healthy', '✓ redis      healthy', '✓ kafka      healthy', '✓ api        started on :8080'],
  },
};
const names = Object.keys(files);

/** Interactive editor mockup: switch tabs, press Run (or wait) to see output. */
export default function CodeEditor() {
  const [active, setActive] = useState(names[0]!);
  const [ran, setRan] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const file = files[active]!;

  // Auto-cycle tabs while the editor is on screen and untouched
  useEffect(() => {
    if (reduce || paused) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; });
    if (ref.current) io.observe(ref.current);
    const runT = setTimeout(() => visible && setRan(true), 2600);
    const nextT = setTimeout(() => {
      if (!visible) return;
      setRan(false);
      setActive((a) => names[(names.indexOf(a) + 1) % names.length]!);
    }, 6500);
    return () => { clearTimeout(runT); clearTimeout(nextT); io.disconnect(); };
  }, [active, paused, reduce]);

  const select = (n: string) => { setPaused(true); setRan(false); setActive(n); };

  return (
    <div ref={ref} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      className="window ink relative">
      {/* Title bar */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-3">
        <div className="dots" aria-hidden="true"><i /><i /><i /></div>
        <div role="tablist" aria-label="Source files" className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
          {names.map((n) => (
            <button key={n} role="tab" aria-selected={n === active} onClick={() => select(n)}
              className={`relative shrink-0 rounded-lg px-3 py-1.5 font-mono text-[11px] transition-colors ${n === active ? 'text-fg' : 'text-muted hover:text-fg'}`}>
              {n === active && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-md border-b-2 border-coral bg-subtle" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <span className="relative">{n}</span>
            </button>
          ))}
        </div>
        <button onClick={() => { setPaused(true); setRan(true); }}
          className="flex shrink-0 items-center gap-1.5 rounded-md bg-coral px-3 py-1 font-mono text-[11px] font-semibold text-ink transition-transform hover:scale-105 active:scale-95">
          <Icon name="play" size={11} /> Run
        </button>
      </div>

      {/* Code: fixed height so switching tabs never shifts layout */}
      <div role="tabpanel" aria-label={active} className="relative h-[19.5rem] overflow-x-auto overflow-y-hidden px-1 [scrollbar-width:thin] py-4 font-mono text-[12px] leading-[1.25rem] sm:text-[12.5px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.pre key={active} className="m-0" exit={{ opacity: 0, transition: { duration: 0.15 } }}>
            {file.lines.map((line, i) => (
              <motion.div key={i} className="flex"
                initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.045, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                <span className="w-9 shrink-0 select-none pr-3 text-right text-muted/45">{i + 1}</span>
                <code className="whitespace-pre">
                  {line.map(([t, k], j) => <span key={j} className={cls[k]}>{t}</span>)}
                  {i === file.lines.length - 1 && <span className="caret" />}
                </code>
              </motion.div>
            ))}
          </motion.pre>
        </AnimatePresence>
      </div>

      {/* Output */}
      <div className="h-[7.5rem] border-t border-line bg-subtle/40 px-4 py-3 font-mono text-[11px] leading-5">
        <p className="mb-1 flex items-center gap-2 text-muted"><span className="pulse-dot scale-75" /> TERMINAL</p>
        <AnimatePresence mode="wait">
          {ran ? (
            <motion.div key={active + '-out'} initial="h" animate="v" exit={{ opacity: 0 }} variants={{ v: { transition: { staggerChildren: 0.18 } } }}>
              {file.run.map((l, i) => (
                <motion.p key={i} variants={{ h: { opacity: 0, y: 4 }, v: { opacity: 1, y: 0 } }}
                  className={`truncate ${i === 0 ? 'text-paper' : 'text-coral'}`}>{l}</motion.p>
              ))}
            </motion.div>
          ) : (
            <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-muted/60">Press Run ▸</motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
