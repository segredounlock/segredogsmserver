import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import bannerImei from '@/assets/banner-imei.jpg';
import bannerServer from '@/assets/banner-server.jpg';
import bannerTools from '@/assets/banner-tools.jpg';

const categories = [
  {
    title: 'Serviços IMEI',
    desc: 'Desbloqueio via IMEI para todas as marcas e operadoras',
    cta: 'Ver Serviços',
    image: bannerImei,
    accentColor: 'from-primary/90',
  },
  {
    title: 'Servidor & Ativação',
    desc: 'FRP Remove, iCloud, ativação e serviços de servidor',
    cta: 'Explorar',
    image: bannerServer,
    accentColor: 'from-success/90',
  },
  {
    title: 'Ferramentas & Créditos',
    desc: 'Créditos, aluguel e ferramentas profissionais',
    cta: 'Acessar',
    image: bannerTools,
    accentColor: 'from-warning/90',
  },
];

const CategoryBanners = () => {
  const navigate = useNavigate();

  return (
    <section className="py-10 md:py-14 -mt-10 relative z-10">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {categories.map((cat, i) => (
            <motion.button
              key={i}
              onClick={() => navigate('/services')}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-2xl h-[180px] md:h-[200px] text-left group"
            >
              {/* Background image */}
              <img
                src={cat.image}
                alt={cat.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />

              {/* Dark overlay + gradient */}
              <div className="absolute inset-0 bg-black/50" />
              <div className={`absolute inset-0 bg-gradient-to-t ${cat.accentColor} via-transparent to-transparent opacity-30`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              {/* Content */}
              <div className="relative z-10 h-full flex flex-col justify-end p-5 md:p-6">
                <h3 className="font-heading text-lg md:text-xl font-bold text-white tracking-tight">
                  {cat.title}
                </h3>
                <p className="text-xs text-white/60 mt-1 leading-relaxed max-w-[90%]">
                  {cat.desc}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                  <span>{cat.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* Border glow on hover */}
              <div className="absolute inset-0 rounded-2xl border border-white/0 group-hover:border-white/15 transition-colors" />
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryBanners;
