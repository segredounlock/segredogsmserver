import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, Server, Wrench, ArrowRight } from 'lucide-react';

const categories = [
  {
    title: 'Serviços IMEI',
    desc: 'Desbloqueio via IMEI para todas as marcas e operadoras',
    icon: Smartphone,
    accentHsl: '0 85% 55%',
    iconColor: 'text-primary',
  },
  {
    title: 'Servidor / Arquivo',
    desc: 'FRP Remove, ativação e ferramentas de servidor',
    icon: Server,
    accentHsl: '142 76% 36%',
    iconColor: 'text-success',
  },
  {
    title: 'Ferramentas',
    desc: 'Créditos e aluguel de ferramentas profissionais',
    icon: Wrench,
    accentHsl: '38 92% 50%',
    iconColor: 'text-warning',
  },
];

const CategoryBanners = () => {
  const navigate = useNavigate();

  return (
    <section className="py-10 md:py-14">
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-5">
          {categories.map((cat, i) => (
            <motion.button
              key={i}
              onClick={() => navigate('/services')}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-2xl bg-card border border-border/30 p-6 md:p-7 text-left group transition-all duration-300 hover:shadow-xl hover:border-white/10"
              style={{
                boxShadow: `0 0 0 0 hsl(${cat.accentHsl} / 0)`,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 40px -12px hsl(${cat.accentHsl} / 0.25)`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 0 hsl(${cat.accentHsl} / 0)`;
              }}
            >
              {/* Top accent line */}
              <div
                className="absolute top-0 left-0 right-0 h-px"
                style={{ background: `linear-gradient(90deg, transparent, hsl(${cat.accentHsl} / 0.5), transparent)` }}
              />

              {/* Subtle corner glow */}
              <div
                className="absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(circle, hsl(${cat.accentHsl} / 0.1), transparent)` }}
              />

              <div className="relative z-10">
                <div
                  className="h-12 w-12 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: `hsl(${cat.accentHsl} / 0.1)` }}
                >
                  <cat.icon className={`h-5 w-5 ${cat.iconColor}`} />
                </div>
                <h3 className="font-heading text-[15px] font-bold mb-1.5 tracking-tight">{cat.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">{cat.desc}</p>
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                  <span>Explorar</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryBanners;
