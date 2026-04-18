import { useState, useMemo } from 'react';
import { DashboardLayout } from '@/layout/DashboardLayout';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/components/ui/accordion';
import { Search, User, Store, ShoppingBag, Wallet, LifeBuoy, Shield, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface FAQItem {
  q: string;
  a: string;
  category: string;
}

const faqData: FAQItem[] = [
  // Conta
  { category: 'conta', q: 'Como criar minha conta?', a: 'Clique em "Cadastrar" na tela de login, preencha seu e-mail e senha. Você receberá um e-mail de confirmação — clique no link para ativar sua conta.' },
  { category: 'conta', q: 'Esqueci minha senha, e agora?', a: 'Na tela de login, clique em "Esqueceu a senha?" e digite seu e-mail. Enviaremos um link para redefinir sua senha.' },
  { category: 'conta', q: 'Como alterar meus dados?', a: 'Acesse seu perfil clicando no ícone de avatar no canto superior direito. Lá você pode alterar nome, telefone e foto.' },
  { category: 'conta', q: 'Minha conta é segura?', a: 'Sim! Usamos criptografia de ponta a ponta, verificação de senhas vazadas (HIBP), e autenticação segura. Seus dados nunca são compartilhados.' },

  // Serviços
  { category: 'servicos', q: 'O que é IMEI?', a: 'IMEI é o número de identificação único do seu celular. Para encontrar, digite *#06# no discador do aparelho. É necessário para serviços de desbloqueio.' },
  { category: 'servicos', q: 'Quais serviços estão disponíveis?', a: 'Oferecemos desbloqueio de operadora (unlock), verificação de IMEI, e outros serviços. Acesse a página "Serviços" para ver todos os disponíveis.' },
  { category: 'servicos', q: 'Quanto tempo leva um serviço?', a: 'O tempo varia por serviço. Alguns são instantâneos (minutos), outros podem levar de 1 a 7 dias. O prazo estimado aparece na descrição de cada serviço.' },
  { category: 'servicos', q: 'E se meu pedido for rejeitado?', a: 'Se um pedido for rejeitado, o valor é devolvido automaticamente ao seu saldo. Verifique se o IMEI e o serviço estavam corretos antes de tentar novamente.' },

  // Pedidos
  { category: 'pedidos', q: 'Como fazer um pedido?', a: 'Vá em "Serviços", escolha o serviço desejado, preencha o IMEI do aparelho e confirme. O pedido aparecerá em "Meus Pedidos".' },
  { category: 'pedidos', q: 'Onde vejo meus pedidos?', a: 'Clique em "Pedidos" no menu inferior ou lateral. Lá você verá todos os pedidos com status atualizado em tempo real.' },
  { category: 'pedidos', q: 'O que significam os status?', a: 'Pendente = aguardando processamento. Processando = em andamento. Concluído = pronto! Rejeitado/Cancelado = não foi possível completar.' },

  // Saldo
  { category: 'saldo', q: 'Como adicionar saldo?', a: 'Acesse "Saldo" e clique no botão "+". Escolha o valor e a forma de pagamento. O saldo é creditado após confirmação do pagamento.' },
  { category: 'saldo', q: 'Posso pedir reembolso?', a: 'Saldo não utilizado pode ser reembolsado. Entre em contato pelo suporte com o motivo do pedido de reembolso.' },
  { category: 'saldo', q: 'Onde vejo meu extrato?', a: 'Acesse "Transações" no menu. Lá estão listadas todas as movimentações: créditos, débitos, reembolsos e comissões.' },

  // Suporte
  { category: 'suporte', q: 'Como falar com o suporte?', a: 'Clique em "Suporte" no menu ou use a assistente Luna (ícone roxo no canto inferior). A Luna pode responder dúvidas e navegar pelo sistema com você.' },
  { category: 'suporte', q: 'A Luna pode me ajudar?', a: 'Sim! A Luna é nossa assistente com inteligência artificial. Ela pode verificar saldo, status de pedidos, explicar serviços e muito mais. Basta perguntar!' },
  { category: 'suporte', q: 'Qual o horário de atendimento?', a: 'A Luna está disponível 24/7. O suporte humano funciona em horário comercial (seg-sex, 9h-18h).' },
];

const categories = [
  { id: 'todos', label: 'Todos', icon: HelpCircle, color: 'text-primary' },
  { id: 'conta', label: 'Conta', icon: User, color: 'text-blue-400' },
  { id: 'servicos', label: 'Serviços', icon: Store, color: 'text-purple-400' },
  { id: 'pedidos', label: 'Pedidos', icon: ShoppingBag, color: 'text-warning' },
  { id: 'saldo', label: 'Saldo', icon: Wallet, color: 'text-success' },
  { id: 'suporte', label: 'Suporte', icon: LifeBuoy, color: 'text-cyan-400' },
];

const Help = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('todos');

  const filtered = useMemo(() => {
    return faqData.filter(item => {
      const matchesCategory = activeCategory === 'todos' || item.category === activeCategory;
      const matchesSearch = !search || item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6 w-full max-w-2xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
            <Shield className="h-3.5 w-3.5" /> Central de Ajuda
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold">Como podemos ajudar?</h1>
          <p className="text-sm text-muted-foreground">Encontre respostas rápidas para suas dúvidas</p>
        </motion.div>

        {/* Search */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar pergunta..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </motion.div>

        {/* Categories */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted'
              }`}
            >
              <cat.icon className="h-3.5 w-3.5" />
              {cat.label}
            </button>
          ))}
        </motion.div>

        {/* FAQ Accordion */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          {filtered.length === 0 ? (
            <Card className="border-0 shadow-card">
              <CardContent className="p-8 text-center">
                <HelpCircle className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Nenhuma pergunta encontrada. Tente outra busca ou fale com a Luna!</p>
              </CardContent>
            </Card>
          ) : (
            <Accordion type="multiple" className="space-y-2">
              {filtered.map((item, i) => {
                const cat = categories.find(c => c.id === item.category);
                return (
                  <AccordionItem key={i} value={`faq-${i}`} className="border-0">
                    <Card className="border-0 shadow-card overflow-hidden">
                      <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/30 text-left">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          {cat && <cat.icon className={`h-4 w-4 shrink-0 ${cat.color}`} />}
                          <span>{item.q}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4">
                        <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                          {item.a}
                        </p>
                      </AccordionContent>
                    </Card>
                  </AccordionItem>
                );
              })}
            </Accordion>
          )}
        </motion.div>

        {/* Footer CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card className="border-0 bg-primary/5 border-primary/20">
            <CardContent className="p-4 text-center space-y-2">
              <p className="text-sm font-medium">Não encontrou o que procurava?</p>
              <p className="text-xs text-muted-foreground">
                Fale com a <strong className="text-primary">Luna</strong> — nossa assistente IA — clicando no ícone roxo no canto inferior direito.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Help;
