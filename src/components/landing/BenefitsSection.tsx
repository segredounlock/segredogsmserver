import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Zap, Shield, Headphones, DollarSign, ArrowRight, CheckCircle, Smartphone, Signal } from 'lucide-react';

const BenefitsSection = () => {
  const { t } = useLanguage();

  const features = [
    { icon: Zap, title: t('landing.features.fast.title'), desc: t('landing.features.fast.desc'), hsl: '38 92% 50%' },
    { icon: Shield, title: t('landing.features.safe.title'), desc: t('landing.features.safe.desc'), hsl: '142 76% 36%' },
    { icon: Headphones, title: t('landing.features.support.title'), desc: t('landing.features.support.desc'), hsl: '0 85% 55%' },
    { icon: DollarSign, title: t('landing.features.price.title'), desc: t('landing.features.price.desc'), hsl: '200 80% 50%' },
  ];

  return (
    <>
      {/* Welcome / About section — KF style (below services) */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.03] to-transparent" />

        <div className="container relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left — Illustration area */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative flex items-center justify-center"
            >
              <div className="relative">
                {/* Decorative glow */}
                <div className="absolute -inset-8 bg-primary/5 rounded-3xl blur-2xl" />

                {/* Phone mockup area */}
                <div className="relative bg-card/40 border border-border/15 rounded-3xl p-8 md:p-12">
                  <div className="flex flex-col items-center gap-5">
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <Smartphone className="h-24 w-24 text-primary/30" />
                    </motion.div>
                    <motion.div
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    >
                      <Signal className="h-12 w-12 text-success/25" />
                    </motion.div>
                    <div className="grid grid-cols-3 gap-3 mt-4 w-full">
                      {['500+', '24/7', '10k+'].map((val, i) => (
                        <div key={i} className="text-center p-3 bg-white/[0.03] rounded-xl border border-white/[0.05]">
                          <p className="font-heading text-lg font-bold text-primary">{val}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5">
                            {i === 0 ? 'Serviços' : i === 1 ? 'Online' : 'Clientes'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right — Text */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">
                Bem-vindo à sua plataforma GSM
              </h2>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed max-w-md">
                Oferecemos centenas de serviços profissionais de desbloqueio, ativação e ferramentas digitais. 
                Tudo em uma única plataforma, com entrega rápida e suporte dedicado.
              </p>

              <div className="mt-8 space-y-4">
                {features.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-4 group"
                  >
                    <div
                      className="h-10 w-10 shrink-0 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
                      style={{ background: `hsl(${f.hsl} / 0.1)` }}
                    >
                      <f.icon className="h-5 w-5" style={{ color: `hsl(${f.hsl})` }} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold">{f.title}</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{f.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.1),transparent_50%)]" />
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <div className="container relative z-10 py-16 md:py-20">
          <div className="max-w-xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                Pronto para desbloquear?
              </h2>
              <p className="text-white/45 mt-4 mb-8 text-sm leading-relaxed max-w-md mx-auto">
                Cadastre-se gratuitamente e acesse centenas de serviços profissionais.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Button
                size="lg"
                className="bg-white text-primary hover:bg-white/90 font-bold px-10 h-12 shadow-2xl gap-2 rounded-xl text-sm w-full sm:w-auto"
                asChild
              >
                <Link to="/signup">
                  Criar Conta Grátis <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 px-10 h-12 rounded-xl text-sm w-full sm:w-auto"
                asChild
              >
                <Link to="/login">Fazer Login</Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.25 }}
              className="mt-8 flex items-center justify-center gap-6 flex-wrap"
            >
              {['Cadastro gratuito', 'Sem mensalidade', 'Suporte 24/7'].map((text, i) => (
                <div key={i} className="flex items-center gap-1.5 text-white/30">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span className="text-[10px] font-medium">{text}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
};

export default BenefitsSection;
