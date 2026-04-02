import { Layout } from '@/components/Layout';
import { ShieldCheck } from 'lucide-react';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <h3 className="text-foreground font-bold text-sm mb-1.5">{title}</h3>
    <div className="space-y-1 text-sm text-muted-foreground">{children}</div>
  </div>
);

const Terms = () => {
  return (
    <Layout>
      <div className="container max-w-2xl py-8 px-4 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-heading font-bold text-foreground">
              Termos de Uso e Responsabilidade
            </h1>
            <p className="text-xs text-muted-foreground">Última atualização: Abril 2026</p>
          </div>
        </div>

        <div className="space-y-5 text-sm text-muted-foreground">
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
              <li>Utilizar as ferramentas apenas em equipamentos próprios ou com autorização expressa e documentada do proprietário;</li>
              <li>Estar ciente de que o uso indevido pode configurar crime (art. 154-A do Código Penal e Lei 12.737/2012).</li>
            </ul>
          </div>

          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-destructive font-bold text-xs">
              ⚠️ Não nos responsabilizamos pelo uso incorreto ou ilegal das ferramentas após a compra.
            </p>
          </div>

          {/* Responsabilidade */}
          <div className="rounded-xl border border-border p-4 space-y-2">
            <h3 className="text-sm font-bold text-primary flex items-center gap-2">🚀 Responsabilidade do Usuário</h3>
            <p>Ao realizar qualquer compra ou uso dos serviços:</p>
            <p className="font-bold text-foreground text-xs">QUALQUER PROBLEMA POSTERIOR NÃO É DE NOSSA RESPONSABILIDADE.</p>
            <ul className="space-y-1">
              <li className="flex items-center gap-2">❌ Erros ou falhas da ferramenta.</li>
              <li className="flex items-center gap-2">❌ Uso incorreto ou operação inadequada.</li>
              <li className="flex items-center gap-2">❌ Problemas no PC, sistema ou configurações.</li>
            </ul>
          </div>

          {/* Política de Reembolso */}
          <div className="rounded-xl border-l-4 border-amber-500 bg-amber-500/5 p-4 space-y-2">
            <h3 className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase">💰 POLÍTICA DE REEMBOLSO</h3>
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

          {/* Obrigações */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
            <h3 className="text-xs font-bold text-amber-400 flex items-center gap-2 uppercase">📋 Obrigações Imediatas</h3>
            <p>Ao utilizar nossos serviços, você confirma que:</p>
            <ol className="space-y-1.5 list-decimal list-inside">
              <li><strong className="text-foreground">Exigiu a Nota Fiscal nominal</strong> do consumidor final que comprove a aquisição legítima</li>
              <li><strong className="text-foreground">Verificou o IMEI</strong> em bancos de dados públicos de dispositivos roubados/furtados</li>
              <li><strong className="text-foreground">Manteve arquivada</strong> toda a documentação comprobatória por <strong className="text-foreground">no mínimo 5 anos</strong></li>
            </ol>
          </div>

          {/* Consequências */}
          <div className="rounded-xl border border-border p-4 space-y-2">
            <h3 className="text-xs font-bold text-destructive flex items-center gap-2 uppercase">⚖️ Consequências Legais</h3>
            <ul className="space-y-1">
              <li>• <strong className="text-foreground">Penal:</strong> 3-10 anos + multa</li>
              <li>• <strong className="text-foreground">Civil:</strong> Indenização + custos</li>
              <li>• <strong className="text-foreground">Admin:</strong> Fechamento + perda de licenças</li>
            </ul>
          </div>

          {/* Aviso Legal */}
          <div>
            <h2 className="text-foreground font-bold mb-1">📝 Aviso Legal</h2>
            <p>Este site <strong className="text-foreground">não apoia serviços ilegais</strong>, como desbloqueio de iCloud, remoção de FRP ou alteração de IMEI.</p>
            <p className="mt-1">O uso das ferramentas sem comprovação de propriedade é proibido e de responsabilidade do comprador.</p>
          </div>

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
              ⚠ <strong className="text-foreground">Recomendação:</strong> não use o dinheiro do seu cliente final diretamente.
            </div>
          </Section>

          <Section title="5. Uso Correto">
            <p className="mb-1">É proibido utilizar a plataforma para:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Desbloquear aparelhos de procedência ilícita;</li>
              <li>Adulterar identificadores ou burlar sistemas de segurança.</li>
            </ul>
            <p className="mt-1 text-destructive font-semibold text-xs">Qualquer violação acarretará bloqueio imediato e possível denúncia às autoridades.</p>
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

          <p className="text-center text-[10px] text-muted-foreground pt-4">
            Termos de Uso v1.0 — Segredo GSM Server
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Terms;
