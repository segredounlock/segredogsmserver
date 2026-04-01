import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Settings2, RefreshCw, CreditCard } from 'lucide-react';

interface Gateway {
  id: string;
  name: string;
  slug: string;
  icon: string;
  iconBg: string;
  active: boolean;
  connected: boolean;
  minDeposit: number;
  methods: string[];
}

const defaultGateways: Gateway[] = [
  { id: '1', name: 'Mercado Pago', slug: 'mercadopago', icon: '💳', iconBg: 'bg-blue-500/20', active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
  { id: '2', name: 'EFI (Gerencianet)', slug: 'efi', icon: '🔮', iconBg: 'bg-purple-500/20', active: false, connected: false, minDeposit: 2, methods: ['PIX', 'Boleto'] },
  { id: '3', name: 'PagSeguro', slug: 'pagseguro', icon: '🟢', iconBg: 'bg-green-500/20', active: false, connected: false, minDeposit: 5, methods: ['PIX', 'Boleto', 'Cartão'] },
  { id: '4', name: 'Stripe', slug: 'stripe', icon: '⚡', iconBg: 'bg-violet-500/20', active: false, connected: false, minDeposit: 5, methods: ['PIX', 'Cartão'] },
  { id: '5', name: 'PixGo (Depix)', slug: 'pixgo', icon: '🟩', iconBg: 'bg-emerald-500/20', active: true, connected: true, minDeposit: 10, methods: ['PIX'] },
  { id: '6', name: 'Binance Pay', slug: 'binancepay', icon: '₿', iconBg: 'bg-yellow-500/20', active: false, connected: false, minDeposit: 1, methods: ['USDT', 'BTC', 'ETH', 'BNB'] },
  { id: '7', name: 'NOWPayments', slug: 'nowpayments', icon: '🪙', iconBg: 'bg-cyan-500/20', active: false, connected: false, minDeposit: 60, methods: ['USDT', 'BTC', 'ETH', 'BNB'] },
  { id: '8', name: 'PushyPay', slug: 'pushypay', icon: '🚀', iconBg: 'bg-red-500/20', active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
  { id: '9', name: 'PayPix', slug: 'paypix', icon: '💰', iconBg: 'bg-orange-500/20', active: false, connected: false, minDeposit: 10, methods: ['PIX'] },
  { id: '10', name: 'MisticPay', slug: 'misticpay', icon: '⚡', iconBg: 'bg-pink-500/20', active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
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
            <CardContent className="p-5 space-y-4">
              {/* Header: icon + name + badge */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${gw.iconBg} text-xl`}>
                    {gw.icon}
                  </div>
                  <div>
                    <p className="font-heading font-semibold text-sm leading-tight">{gw.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{gw.slug}</p>
                  </div>
                </div>
                <Badge
                  variant={gw.active ? 'destructive' : 'secondary'}
                  className="text-[10px] shrink-0"
                >
                  {gw.active ? 'Ativo' : 'Inativo'}
                </Badge>
              </div>

              {/* Connection status */}
              {gw.connected && (
                <div className="flex items-center gap-2 text-xs">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_1px_rgba(52,211,153,0.5)]" />
                  <span className="text-emerald-400 font-medium">Conectado</span>
                  <RefreshCw className="h-3.5 w-3.5 ml-auto text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
                </div>
              )}

              {/* Min deposit */}
              <p className="text-xs text-muted-foreground">
                Depósito mínimo: <span className="font-bold text-foreground">R$ {gw.minDeposit.toFixed(2)}</span>
              </p>

              {/* Payment methods */}
              <div className="flex flex-wrap gap-1.5">
                {gw.methods.map(m => (
                  <Badge key={m} variant="outline" className="text-[10px] px-2.5 py-0.5 rounded-full">{m}</Badge>
                ))}
              </div>

              {/* Toggle */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-muted-foreground">Ativar Gateway</span>
                <Switch checked={gw.active} onCheckedChange={() => toggleActive(gw.id)} />
              </div>

              {/* Config button */}
              <Button variant="outline" size="sm" className="w-full gap-2 text-xs">
                <Settings2 className="h-3.5 w-3.5" /> Configurar
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
