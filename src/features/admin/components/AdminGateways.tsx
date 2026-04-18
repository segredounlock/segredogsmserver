import { useState } from 'react';
import { InfoCard } from '@/shared/components/ui/info-card';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Switch } from '@/shared/components/ui/switch';
import { Settings2, RefreshCw, CreditCard } from 'lucide-react';
import {
  AnimatedMercadoPago,
  AnimatedEfi,
  AnimatedPagSeguro,
  AnimatedStripe,
  AnimatedPixGo,
  AnimatedBinance,
  AnimatedNowPayments,
  AnimatedPushyPay,
  AnimatedPayPix,
  AnimatedMisticPay,
} from '@/features/admin/components/animated/AnimatedGatewayIcons';

interface Gateway {
  id: string;
  name: string;
  slug: string;
  IconComponent: React.ComponentType<{ size?: number; className?: string }>;
  active: boolean;
  connected: boolean;
  minDeposit: number;
  methods: string[];
}

const defaultGateways: Gateway[] = [
  { id: '1', name: 'Mercado Pago', slug: 'mercadopago', IconComponent: AnimatedMercadoPago, active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
  { id: '2', name: 'EFI (Gerencianet)', slug: 'efi', IconComponent: AnimatedEfi, active: false, connected: false, minDeposit: 2, methods: ['PIX', 'Boleto'] },
  { id: '3', name: 'PagSeguro', slug: 'pagseguro', IconComponent: AnimatedPagSeguro, active: false, connected: false, minDeposit: 5, methods: ['PIX', 'Boleto', 'Cartão'] },
  { id: '4', name: 'Stripe', slug: 'stripe', IconComponent: AnimatedStripe, active: false, connected: false, minDeposit: 5, methods: ['PIX', 'Cartão'] },
  { id: '5', name: 'PixGo (Depix)', slug: 'pixgo', IconComponent: AnimatedPixGo, active: true, connected: true, minDeposit: 10, methods: ['PIX'] },
  { id: '6', name: 'Binance Pay', slug: 'binancepay', IconComponent: AnimatedBinance, active: false, connected: false, minDeposit: 1, methods: ['USDT', 'BTC', 'ETH', 'BNB'] },
  { id: '7', name: 'NOWPayments', slug: 'nowpayments', IconComponent: AnimatedNowPayments, active: false, connected: false, minDeposit: 60, methods: ['USDT', 'BTC', 'ETH', 'BNB'] },
  { id: '8', name: 'PushyPay', slug: 'pushypay', IconComponent: AnimatedPushyPay, active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
  { id: '9', name: 'PayPix', slug: 'paypix', IconComponent: AnimatedPayPix, active: false, connected: false, minDeposit: 10, methods: ['PIX'] },
  { id: '10', name: 'MisticPay', slug: 'misticpay', IconComponent: AnimatedMisticPay, active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
];

export const AdminGateways = () => {
  const [gateways, setGateways] = useState<Gateway[]>(defaultGateways);

  const toggleActive = (id: string) => {
    setGateways(prev => prev.map(g => g.id === id ? { ...g, active: !g.active } : g));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <CreditCard className="h-7 w-7 text-destructive" />
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Gateways de Pagamento</h1>
          <p className="text-sm text-muted-foreground">Configure os gateways de pagamento disponíveis para seus clientes</p>
        </div>
      </div>
      <InfoCard
        title="Gateways de Pagamento"
        color="purple"
        lines={[
          '💳 <strong>Pagamentos:</strong> Ative/desative gateways para recebimento via PIX, boleto, cartão e cripto.',
          '⚙️ <strong>Configuração:</strong> Clique em "Configurar" para inserir credenciais de cada gateway.',
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {gateways.map(gw => (
          <Card
            key={gw.id}
            className={`border shadow-sm transition-all duration-300 ${
              gw.active
                ? 'border-destructive/40 shadow-[0_0_20px_-5px_hsl(var(--destructive)/0.25)]'
                : 'border-border/50 hover:border-border'
            }`}
          >
            <CardContent className="p-6 space-y-5">
              {/* Header: animated icon + name + badge */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <gw.IconComponent size={48} />
                  <div>
                    <p className="font-heading font-semibold text-base leading-tight">{gw.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{gw.slug}</p>
                  </div>
                </div>
                <Badge
                  variant={gw.active ? 'destructive' : 'secondary'}
                  className="text-xs shrink-0"
                >
                  {gw.active ? 'Ativo' : 'Inativo'}
                </Badge>
              </div>

              {/* Connection status */}
              {gw.connected && (
                <div className="flex items-center gap-2 text-sm">
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_1px_rgba(52,211,153,0.5)]" />
                  <span className="text-emerald-400 font-medium">Conectado</span>
                  <RefreshCw className="h-4 w-4 ml-auto text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
                </div>
              )}

              {/* Min deposit */}
              <p className="text-sm text-muted-foreground">
                Depósito mínimo: <span className="font-bold text-foreground">R$ {gw.minDeposit.toFixed(2)}</span>
              </p>

              {/* Payment methods */}
              <div className="flex flex-wrap gap-2">
                {gw.methods.map(m => (
                  <Badge key={m} variant="outline" className="text-xs px-3 py-1 rounded-full">{m}</Badge>
                ))}
              </div>

              {/* Toggle */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-sm text-muted-foreground">Ativar Gateway</span>
                <Switch checked={gw.active} onCheckedChange={() => toggleActive(gw.id)} />
              </div>

              {/* Config button */}
              <Button variant="outline" size="default" className="w-full gap-2 text-sm">
                <Settings2 className="h-4 w-4" /> Configurar
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
