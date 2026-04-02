import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Scale, ShieldAlert, FileWarning, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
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
        .update({ terms_accepted_at: new Date().toISOString() } as any)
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
        className="fixed inset-0 z-[100] flex items-center justify-center bg-background/95 backdrop-blur-md p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-lg my-8"
        >
          {/* Header */}
          <div className="rounded-t-2xl bg-destructive p-5 text-center">
            <div className="flex items-center justify-center gap-2">
              <AlertTriangle className="h-7 w-7 text-destructive-foreground" />
              <h1 className="text-xl font-heading font-bold text-destructive-foreground">
                LEIA COM ATENÇÃO — TERMOS OBRIGATÓRIOS
              </h1>
            </div>
          </div>

          <div className="rounded-b-2xl border border-border bg-card shadow-2xl space-y-4 p-5">
            {/* Aviso crítico */}
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4">
              <div className="flex items-center gap-2 mb-2">
                <ShieldAlert className="h-5 w-5 text-destructive" />
                <h2 className="text-sm font-bold text-destructive uppercase">
                  Aviso Crítico de Responsabilidade
                </h2>
              </div>
              <p className="text-sm text-muted-foreground">
                Este site comercializa ferramentas de uso{' '}
                <strong className="text-foreground">EXCLUSIVAMENTE TÉCNICO</strong> e{' '}
                <strong className="text-foreground">PROFISSIONAL</strong>.
              </p>
            </div>

            {/* Responsabilidade */}
            <div className="rounded-xl border border-border p-4 space-y-3">
              <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2">
                🚀 Responsabilidade do Usuário
              </h3>
              <p className="text-sm text-muted-foreground">
                Ao realizar qualquer uma das ações abaixo:
              </p>
              <p className="text-sm font-bold text-foreground">
                QUALQUER PROBLEMA POSTERIOR NÃO É DE NOSSA RESPONSABILIDADE.
              </p>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">❌ Erros ou falhas da ferramenta.</li>
                <li className="flex items-center gap-2">❌ Uso incorreto ou operação inadequada.</li>
                <li className="flex items-center gap-2">❌ Problemas no PC, sistema ou configurações.</li>
              </ul>
            </div>

            {/* Sem reembolso */}
            <div className="rounded-xl border-l-4 border-destructive bg-destructive/5 p-4 space-y-2">
              <h3 className="text-sm font-bold text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                ATENÇÃO: NÃO EXISTE REEMBOLSO
              </h3>
              <p className="text-sm text-muted-foreground">
                Mesmo que você não consiga usar ou o procedimento não funcione,{' '}
                <strong className="text-foreground">NÃO TEM VOLTA.</strong>
              </p>
              <p className="text-sm font-bold text-destructive flex items-center gap-2">
                🔒 USE POR SUA CONTA E RISCO
              </p>
            </div>

            {/* Implicações legais */}
            <div className="rounded-xl border border-border p-4 space-y-2">
              <h3 className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                <Scale className="h-4 w-4" />
                Implicações Legais
              </h3>
              <p className="text-sm text-muted-foreground">
                A equipe se exime de qualquer responsabilidade civil ou criminal pelo uso indevido.
              </p>
            </div>

            {/* Obrigações */}
            <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-4 space-y-2">
              <h3 className="text-sm font-bold text-yellow-500 flex items-center gap-2">
                <FileWarning className="h-4 w-4" />
                Obrigações Imediatas
              </h3>
              <p className="text-sm text-muted-foreground">
                Ao clicar em <strong className="text-foreground">'Entendi e Concordo'</strong>, você confirma que:
              </p>
              <ol className="space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
                <li>
                  <strong className="text-foreground">Exigiu a Nota Fiscal nominal</strong> do consumidor final que comprove a aquisição legítima
                </li>
                <li>
                  <strong className="text-foreground">Verificou o IMEI</strong> em bancos de dados públicos de dispositivos roubados/furtados
                </li>
                <li>
                  <strong className="text-foreground">Manteve arquivada</strong> toda a documentação comprobatória por{' '}
                  <strong className="text-foreground">no mínimo 5 anos</strong>
                </li>
              </ol>
            </div>

            {/* Consequências */}
            <div className="rounded-xl border border-border p-4 space-y-2">
              <h3 className="text-sm font-bold text-destructive flex items-center gap-2">
                ⚠️ Consequências
              </h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• <strong className="text-foreground">Penal:</strong> 3-10 anos + multa</li>
                <li>• <strong className="text-foreground">Civil:</strong> Indenização + custos</li>
                <li>• <strong className="text-foreground">Admin:</strong> Fechamento + perda de licenças</li>
              </ul>
            </div>

            {/* Checkbox */}
            <div
              className={`rounded-xl border-2 p-4 transition-colors cursor-pointer ${
                checked
                  ? 'border-primary bg-primary/5'
                  : 'border-border'
              }`}
              onClick={() => setChecked(!checked)}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  checked={checked}
                  onCheckedChange={(v) => setChecked(!!v)}
                  className="mt-0.5"
                />
                <div>
                  <p className="text-sm font-bold text-foreground">
                    Li, compreendi e ACEITO todos os termos acima.
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Declaro que compreendo as consequências legais e me comprometo a verificar a origem lícita de todos os dispositivos.
                  </p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-2 pt-2">
              <Button
                onClick={handleAccept}
                disabled={!checked || loading}
                className="w-full h-12 text-base font-bold bg-gradient-to-r from-primary to-blue-600"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full" />
                    Processando...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    Entendi e Concordo
                  </span>
                )}
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Protocolo de Blindagem Legal B2B v1.0
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
