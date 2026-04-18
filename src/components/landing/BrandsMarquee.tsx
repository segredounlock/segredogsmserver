import brandsRow1 from '@/assets/brands-row-1.png';
import brandsRow2 from '@/assets/brands-row-2.png';
import brandsRow3 from '@/assets/brands-row-3.png';

const rows = [
  { src: brandsRow1, alt: 'Marcas suportadas — Samsung, DT Pro, iR, TR Tools Pro, iCloud', duration: '40s', reverse: false },
  { src: brandsRow2, alt: 'Marcas suportadas — Octoplus, Z3X, Xiaomi, UnlockTool', duration: '50s', reverse: true },
  { src: brandsRow3, alt: 'Marcas suportadas — Norton, Cheetah, Orion, Borneo, Honor', duration: '45s', reverse: false },
];

const BrandsMarquee = () => {
  return (
    <section
      className="py-6 md:py-10 border-y border-border/40 bg-muted/20"
      aria-label="Marcas e ferramentas suportadas"
    >
      <div className="container space-y-4">
        <p className="text-center text-xs uppercase tracking-[0.2em] text-muted-foreground font-semibold">
          Marcas e ferramentas suportadas
        </p>

        <div className="space-y-3">
          {rows.map((row, i) => (
            <div
              key={i}
              className="relative overflow-hidden"
              style={{
                maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              }}
            >
              <div
                className="flex w-max"
                style={{
                  animation: `marquee ${row.duration} linear infinite`,
                  animationDirection: row.reverse ? 'reverse' : 'normal',
                }}
              >
                {[0, 1].map((dup) => (
                  <img
                    key={dup}
                    src={row.src}
                    alt={dup === 0 ? row.alt : ''}
                    aria-hidden={dup === 1}
                    className="h-12 md:h-16 w-auto shrink-0 object-contain pr-12 opacity-90"
                    loading="lazy"
                    draggable={false}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BrandsMarquee;
