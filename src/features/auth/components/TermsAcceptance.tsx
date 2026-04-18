import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toast } from 'sonner';


export const TermsAcceptance = ({ onAccepted }: { onAccepted: () => void }) => {
  const { user } = useAuth();
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    if (!checked || !user) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ terms_accepted_at: new Date().toISOString() })
        .eq('user_id', user.id);
      if (error) throw error;
      onAccepted();
    } catch {
      toast.error('Erro ao salvar aceitação. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[100] bg-background/95 backdrop-blur-md flex items-center justify-center p-3"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl overflow-hidden flex flex-col"
          style={{ maxHeight: 'calc(100dvh - 2rem)' }}
        >
          {/* Header */}
          <div className="bg-primary/10 border-b border-border px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-base font-heading font-bold text-foreground">
                Termos de Uso e Responsabilidade
              </h1>
              <p className="text-xs text-muted-foreground">Leia antes de continuar</p>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain -webkit-overflow-scrolling-touch">
            <div className="px-5 py-4 space-y-5 text-sm text-muted-foreground">
              {/* Aviso inicial */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                <p className="font-bold text-amber-400 text-xs uppercase mb-2">
                  ⚠️ IMPORTANTE — USO RESPONSÁVEL DAS FERRAMENTAS
                </p>
                <p>
                  As ferramentas vendidas neste site são destinadas exclusivamente para uso técnico
                  autorizado, por profissionais de manutenção e assistência técnica.
                </p>
              </div>

              <div>
                <p className="mb-2">Ao adquirir qualquer produto, o comprador declara:</p>
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Ser maior de 18 anos;</li>
                  <li>
                    Utilizar as ferramentas apenas em equipamentos próprios ou com autorização
                    expressa e documentada do proprietário;
                  </li>
                  <li>
                    Estar ciente de que o uso indevido pode configurar crime (art. 154-A do Código
                    Penal e Lei 12.737/2012).
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-destructive font-bold text-xs">
                  ⚠️ Não nos responsabilizamos pelo uso incorreto ou ilegal das ferramentas após a compra.
                </p>
              </div>

              {/* Responsabilidade do Usuário */}
              <div className="rounded-xl border border-border p-4 space-y-2">
                <h3 className="text-sm font-bold text-primary flex items-center gap-2">
                  🚀 Responsabilidade do Usuário
                </h3>
                <p>Ao realizar qualquer compra ou uso dos serviços:</p>
                <p className="font-bold text-foreground text-xs">
                  QUALQUER PROBLEMA POSTERIOR NÃO É DE NOSSA RESPONSABILIDADE.
                </p>
                <ul className="space-y-1">
                  <li className="flex items-center gap-2">❌ Erros ou falhas da ferramenta.</li>
                  <li className="flex items-center gap-2">❌ Uso incorreto ou operação inadequada.</li>
                  <li className="flex items-center gap-2">❌ Problemas no PC, sistema ou configurações.</li>
                </ul>
              </div>

              {/* Política de Reembolso */}
              <div className="rounded-xl border-l-4 border-amber-500 bg-amber-500/5 p-4 space-y-2">
                <h3 className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase">
                  💰 POLÍTICA DE REEMBOLSO
                </h3>
                <p>
                  Quando aplicável dentro das regras da plataforma, o reembolso será realizado{' '}
                  <strong className="text-foreground">exclusivamente em créditos na plataforma</strong> para reutilização do saldo.
                </p>
                <ul className="space-y-1 text-xs">
                  <li className="flex items-start gap-2">✅ <span>Reembolso em <strong className="text-foreground">créditos</strong> quando dentro das regras</span></li>
                  <li className="flex items-start gap-2">❌ <span><strong className="text-foreground">Não realizamos devoluções em dinheiro</strong></span></li>
                </ul>
                <p className="font-bold text-amber-400 text-xs">🔒 USE COM RESPONSABILIDADE</p>
              </div>

              {/* Obrigações Imediatas */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
                <h3 className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase">
                  📋 Obrigações Imediatas
                </h3>
                <p>Ao clicar em <strong className="text-foreground">'Entendi e Concordo'</strong>, você confirma que:</p>
                <ol className="space-y-1.5 list-decimal list-inside">
                  <li><strong className="text-foreground">Exigiu a Nota Fiscal nominal</strong> do consumidor final que comprove a aquisição legítima</li>
                  <li><strong className="text-foreground">Verificou o IMEI</strong> em bancos de dados públicos de dispositivos roubados/furtados</li>
                  <li><strong className="text-foreground">Manteve arquivada</strong> toda a documentação comprobatória por <strong className="text-foreground">no mínimo 5 anos</strong></li>
                </ol>
              </div>

              {/* Consequências */}
              <div className="rounded-xl border border-border p-4 space-y-2">
                <h3 className="text-xs font-bold text-destructive flex items-center gap-2 uppercase">
                  ⚖️ Consequências Legais
                </h3>
                <ul className="space-y-1">
                  <li>• <strong className="text-foreground">Penal:</strong> 3-10 anos + multa</li>
                  <li>• <strong className="text-foreground">Civil:</strong> Indenização + custos</li>
                  <li>• <strong className="text-foreground">Admin:</strong> Fechamento + perda de licenças</li>
                </ul>
              </div>

              {/* Aviso Legal */}
              <div>
                <h2 className="text-foreground font-bold mb-1">📝 Aviso Legal</h2>
                <p>
                  Este site <strong className="text-foreground">não apoia serviços ilegais</strong>,
                  como desbloqueio de iCloud, remoção de FRP ou alteração de IMEI.
                </p>
                <p className="mt-1">
                  O uso das ferramentas sem comprovação de propriedade é proibido e de responsabilidade do comprador.
                </p>
              </div>

              {/* Seções */}
              <Section title="1. Sobre os Serviços">
                <p>Fornecemos ferramentas digitais, suporte e serviços de desbloqueio para dispositivos móveis.</p>
                <p>Atendemos exclusivamente clientes que buscam soluções confiáveis e autorizadas.</p>
              </Section>

              <Section title="2. Responsabilidade do Cliente">
                <ul className="space-y-1 list-disc list-inside">
                  <li>Os serviços são automáticos e dependem exclusivamente das informações fornecidas pelo cliente.</li>
                  <li>Ao utilizar a plataforma, você declara que possui autorização legal sobre o aparelho.</li>
                  <li>Informações incorretas, incompletas ou de aparelhos de origem ilícita não são de nossa responsabilidade.</li>
                </ul>
              </Section>

              <Section title="3. Pagamentos">
                <ul className="space-y-1 list-disc list-inside">
                  <li>Aceitamos pagamentos via <strong className="text-foreground">Pix</strong> e <strong className="text-foreground">Binance Pay</strong>.</li>
                  <li>Após confirmação, o valor é convertido em <strong className="text-foreground">créditos na plataforma</strong> para uso imediato.</li>
                </ul>
              </Section>

              <Section title="4. Cancelamentos e Créditos">
                <ul className="space-y-1 list-disc list-inside">
                  <li>Caso um serviço não seja entregue por motivos internos, o valor será convertido em créditos na plataforma.</li>
                  <li><strong className="text-foreground">Não realizamos devoluções em dinheiro.</strong></li>
                </ul>
                <div className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-2 text-xs">
                  ⚠ <strong className="text-foreground">Recomendação:</strong> não use o dinheiro do seu cliente final diretamente. Em caso de cancelamento, o valor ficará disponível apenas em créditos.
                </div>
              </Section>

              <Section title="5. Uso Correto">
                <p className="mb-1">É proibido utilizar a plataforma para:</p>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Desbloquear aparelhos de procedência ilícita;</li>
                  <li>Adulterar identificadores ou burlar sistemas de segurança.</li>
                </ul>
                <p className="mt-1 text-destructive font-semibold text-xs">
                  Qualquer violação acarretará bloqueio imediato e possível denúncia às autoridades.
                </p>
              </Section>

              <Section title="6. Limites de Responsabilidade">
                <ul className="space-y-1 list-disc list-inside">
                  <li>O Segredo GSM Server atua como intermediário entre clientes e soluções especializadas.</li>
                  <li>Não nos responsabilizamos por mau uso, informações falsas ou danos em aparelhos.</li>
                </ul>
              </Section>

              <Section title="7. Alterações dos Termos">
                <p>Os termos podem ser alterados a qualquer momento. Recomendamos verificar sempre a versão atualizada antes de novos pedidos.</p>
              </Section>

              <Section title="8. Suporte">
                <p>Para dúvidas ou suporte, entre em contato pelo nosso canal oficial dentro da plataforma.</p>
              </Section>

              <Section title="9. Status do Pedido">
                <ul className="space-y-1.5">
                  <li className="flex items-start gap-2">
                    <span className="shrink-0 h-2 w-2 rounded-full bg-amber-400 mt-1.5" />
                    <span><strong className="text-foreground">Ação de espera</strong> → sob análise da equipe (pode ser cancelado).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="shrink-0 h-2 w-2 rounded-full bg-primary mt-1.5" />
                    <span><strong className="text-foreground">Em processo</strong> → enviado para execução, não pode ser cancelado.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="shrink-0 h-2 w-2 rounded-full bg-emerald-400 mt-1.5" />
                    <span><strong className="text-foreground">Sucesso</strong> → pedido concluído, com instruções ou resultado disponível.</span>
                  </li>
                </ul>
              </Section>
            </div>
          </div>

          {/* Footer sticky */}
          <div className="shrink-0 border-t border-border bg-card px-5 py-4 space-y-3">
            <div
              className={`rounded-xl border-2 p-3 transition-colors cursor-pointer ${
                checked ? 'border-primary bg-primary/5' : 'border-border'
              }`}
              onClick={() => setChecked(!checked)}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(v) => setChecked(!!v)}
                  className="mt-0.5"
                />
                <p className="text-xs text-foreground font-medium leading-relaxed">
                  Li, compreendi e <strong>ACEITO</strong> todos os termos de uso e responsabilidade acima.
                </p>
              </div>
            </div>

            <Button
              onClick={handleAccept}
              disabled={!checked || loading}
              className="w-full h-11 text-sm font-bold"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
                  Processando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Entendi e Concordo
                </span>
              )}
            </Button>

            <p className="text-center text-[10px] text-muted-foreground">
              Termos de Uso v1.0 — Segredo GSM Server
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h3 className="text-foreground font-bold text-sm mb-1.5">{title}</h3>
    <div className="space-y-1 text-sm text-muted-foreground">{children}</div>
  </div>
);
