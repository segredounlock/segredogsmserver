import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Smartphone, Server, Wrench } from 'lucide-react';
import bannerImei from '@/assets/banner-imei.jpg';
import bannerServer from '@/assets/banner-server.jpg';
import bannerTools from '@/assets/banner-tools.jpg';

const categories = [
  {
    title: 'Serviços IMEI',
    desc: 'Desbloqueio via IMEI para todas as marcas e operadoras do mercado',
    cta: 'Ver Serviços',
    image: bannerImei,
    icon: Smartphone,
    accentHsl: '0 85% 55%',
    count: '200+',
  },
  {
    title: 'Servidor & Ativação',
    desc: 'FRP Remove, iCloud, ativação e serviços de servidor profissional',
    cta: 'Explorar',
    image: bannerServer,
    icon: Server,
    accentHsl: '142 76% 36%',
    count: '150+',
  },
  {
    title: 'Ferramentas & Créditos',
    desc: 'Créditos, aluguel e ferramentas profissionais para técnicos',
    cta: 'Acessar',
    image: bannerTools,
    icon: Wrench,
    accentHsl: '38 92% 50%',
    count: '50+',
  },
];

const CategoryBanners = () => {
  const navigate = useNavigate();

  return (
    <section className="py-8 md:py-12 -mt-16 relative z-10">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {categories.map((cat, i) => (
            <motion.button
              key={i}
              onClick={() => navigate('/services')}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-2xl h-[200px] md:h-[220px] text-left group"
            >
              {/* Background */}
              <img
                src={cat.image}
                alt={cat.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />

              {/* Overlays */}
              <div className="absolute inset-0 bg-black/55 group-hover:bg-black/45 transition-colors duration-500" />
              <div
                className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity"
                style={{ background: `linear-gradient(to top, hsl(${cat.accentHsl} / 0.6), transparent 50%)` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

              {/* Icon badge */}
              <div className="absolute top-4 right-4 z-10">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/10"
                  style={{ background: `hsl(${cat.accentHsl} / 0.15)` }}
                >
                  <cat.icon className="h-5 w-5 text-white/80" />
                </div>
              </div>

              {/* Count badge */}
              <div className="absolute top-4 left-5 z-10">
                <span className="text-[10px] font-bold tracking-wider text-white/50 uppercase">{cat.count} serviços</span>
              </div>

              {/* Content */}
              <div className="relative z-10 h-full flex flex-col justify-end p-5 md:p-6">
                <h3 className="font-heading text-xl md:text-[22px] font-bold text-white tracking-tight leading-tight">
                  {cat.title}
                </h3>
                <p className="text-[11px] text-white/50 mt-1.5 leading-relaxed max-w-[85%]">
                  {cat.desc}
                </p>
                <div className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold tracking-wide text-white/70 group-hover:text-white transition-colors uppercase">
                  <span>{cat.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform duration-300" />
                </div>
              </div>

              {/* Border glow */}
              <div
                className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-white/10 transition-colors duration-500"
                style={{ boxShadow: `inset 0 0 0 0 hsl(${cat.accentHsl} / 0)` }}
              />
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryBanners;
