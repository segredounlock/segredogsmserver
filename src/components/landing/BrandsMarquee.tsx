import brandsRow1 from '@/assets/brands-row-1.png';
import brandsRow2 from '@/assets/brands-row-2.png';
import brandsRow3 from '@/assets/brands-row-3.png';

const images = [brandsRow1, brandsRow2, brandsRow3];

const BrandsMarquee = () => {
  return (
    <div
      className="relative overflow-hidden rounded-xl border border-border/40 bg-card/60 backdrop-blur-sm py-3 md:py-4"
      aria-label="Marcas e ferramentas suportadas"
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
      }}
    >
      <div className="flex w-max animate-marquee" style={{ animationDuration: '45s' }}>
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
            {images.map((src, i) => (
              <img
                key={`${dup}-${i}`}
                src={src}
                alt=""
                draggable={false}
                loading="lazy"
                className="h-12 md:h-16 w-auto object-contain pr-12 opacity-95"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrandsMarquee;
