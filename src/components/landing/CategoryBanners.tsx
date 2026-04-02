import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Smartphone, Server, Wrench, Crown } from 'lucide-react';

const categories = [
  {
    title: 'Serviços IMEI',
    desc: 'Desbloqueio via IMEI para todas as marcas',
    icon: Smartphone,
    gradient: 'from-primary/20 via-primary/10 to-transparent',
    borderColor: 'border-primary/30',
    iconColor: 'text-primary',
    iconBg: 'bg-primary/15',
  },
  {
    title: 'Servidor / Arquivo',
    desc: 'FRP, ativação e ferramentas de servidor',
    icon: Server,
    gradient: 'from-success/20 via-success/10 to-transparent',
    borderColor: 'border-success/30',
    iconColor: 'text-success',
    iconBg: 'bg-success/15',
  },
  {
    title: 'Ferramentas',
    desc: 'Créditos e aluguel de ferramentas profissionais',
    icon: Wrench,
    gradient: 'from-warning/20 via-warning/10 to-transparent',
    borderColor: 'border-warning/30',
    iconColor: 'text-warning',
    iconBg: 'bg-warning/15',
  },
];

const CategoryBanners = () => {
  const navigate = useNavigate();

  return (
    <section className="py-8">
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {categories.map((cat, i) => (
            <motion.button
              key={i}
              onClick={() => navigate('/services')}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              whileHover={{ scale: 1.02, y: -2 }}
              className={`relative overflow-hidden rounded-2xl border ${cat.borderColor} bg-card p-5 text-left group transition-all hover:shadow-lg`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-50`} />
              <div className="relative z-10 flex items-start gap-4">
                <div className={`h-12 w-12 rounded-xl ${cat.iconBg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                  <cat.icon className={`h-6 w-6 ${cat.iconColor}`} />
                </div>
                <div>
                  <p className="font-heading text-sm font-bold">{cat.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{cat.desc}</p>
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
