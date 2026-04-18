import { useRef } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Smartphone } from 'lucide-react';
import { LiveTickerBar } from '@/components/LiveTickerBar';
import promo1 from '@/assets/promo-banner-1.jpeg';
import promo2 from '@/assets/promo-banner-2.webp';

interface PromoSlide {
  image: string;
  alt: string;
  link: string;
}

const slides: PromoSlide[] = [
  { image: promo1, alt: 'Entrega Super Rápida - Alugue sua Box', link: '/services' },
  { image: promo2, alt: 'Remova Conta Xiaomi - Clique em IMEI', link: '/services' },
];

const PromoBannersCarousel = () => {
  const navigate = useNavigate();
  const autoplay = useRef(
    Autoplay({ delay: 4500, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="py-6 md:py-10"
      aria-label="Promoções em destaque"
    >
      <div className="container">
        {/* Live ticker above banner */}
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-border/40 bg-card/60 backdrop-blur-sm px-3 py-1.5 shadow-sm">
          <div className="flex items-center gap-1.5 shrink-0 pr-2 border-r border-border/40">
            <Smartphone className="h-4 w-4 text-primary animate-pulse drop-shadow-[0_0_4px_hsl(var(--primary)/0.6)]" />
            <span className="text-[11px] text-primary font-bold uppercase tracking-wider">Live</span>
          </div>
          <div className="flex-1 min-w-0 -my-1.5">
            <LiveTickerBar />
          </div>
        </div>
        <Carousel
          opts={{ loop: true, align: 'start' }}
          plugins={[autoplay.current]}
          className="w-full"
        >
          <CarouselContent>
            {slides.map((slide, i) => (
              <CarouselItem key={i}>
                <button
                  onClick={() => navigate(slide.link)}
                  className="block w-full overflow-hidden rounded-2xl border border-border/40 shadow-card group"
                  aria-label={slide.alt}
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    loading="lazy"
                    className="w-full h-auto object-cover aspect-[1907/470] transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </motion.section>
  );
};

export default PromoBannersCarousel;
