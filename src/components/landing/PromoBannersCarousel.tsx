import { useRef, useEffect, useState } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import BrandsMarquee from '@/components/landing/BrandsMarquee';
import { supabase } from '@/integrations/supabase/client';
import promo1 from '@/assets/promo-banner-1.jpeg';
import promo2 from '@/assets/promo-banner-2.webp';

interface PromoSlide {
  image: string;
  alt: string;
  link: string;
}

const fallbackSlides: PromoSlide[] = [
  { image: promo1, alt: 'Entrega Super Rápida - Alugue sua Box', link: '/services' },
  { image: promo2, alt: 'Remova Conta Xiaomi - Clique em IMEI', link: '/services' },
];

const PromoBannersCarousel = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState<PromoSlide[]>(fallbackSlides);
  const autoplay = useRef(
    Autoplay({ delay: 4500, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  useEffect(() => {
    supabase
      .from('banners')
      .select('image_url, title, link')
      .eq('type', 'hero_carousel')
      .eq('enabled', true)
      .order('position')
      .then(({ data }) => {
        const fromDb = (data || [])
          .filter(b => !!b.image_url)
          .map(b => ({
            image: b.image_url as string,
            alt: b.title || 'Promoção',
            link: b.link || '/services',
          }));
        if (fromDb.length > 0) setSlides(fromDb);
      });
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative pt-6 pb-2 md:pt-10 md:pb-3"
      aria-label="Promoções em destaque"
    >
      <div className="container space-y-3">
        <BrandsMarquee />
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
                    className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
      <div className="absolute bottom-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent z-[10] shadow-[0_0_8px_hsl(var(--primary))]" />
    </motion.section>
  );
};

export default PromoBannersCarousel;
