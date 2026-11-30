import Link from 'next/link';
import SplitText from '@/components/ui/SplitText';

export default function NotFound() {
  return (
    <section className="container-x relative grid min-h-[85svh] place-items-center overflow-hidden text-center">
      <div aria-hidden="true" className="orb orb-drift top-1/4 left-1/3 h-[30rem] w-[30rem]" />
      <div className="relative">
        <p className="eyebrow justify-center">Error 404</p>
        <SplitText as="h1" onLoad lines={['This page', 'went *missing.*']} className="mt-6 text-[clamp(3rem,10vw,8rem)] leading-[0.9] font-medium tracking-[-0.06em]" />
        <p className="fade-load mx-auto mt-8 max-w-sm text-lg text-muted" style={{ ['--d' as string]: '.5s' }}>The link may be broken, or the page may have moved.</p>
        <Link href="/" className="fade-load btn btn-primary mt-10" style={{ ['--d' as string]: '.65s' }}>Back home</Link>
      </div>
    </section>
  );
}
