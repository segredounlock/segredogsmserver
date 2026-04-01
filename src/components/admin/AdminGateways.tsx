import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Settings2, RefreshCw } from 'lucide-react';

interface Gateway {
  id: string;
  name: string;
  slug: string;
  icon: string;
  iconColor: string;
  active: boolean;
  connected: boolean;
  minDeposit: number;
  methods: string[];
}

const defaultGateways: Gateway[] = [
  { id: '1', name: 'Mercado Pago', slug: 'mercadopago', icon: '💳', iconColor: 'text-blue-400', active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
  { id: '2', name: 'EFI (Gerencianet)', slug: 'efi', icon: '🔮', iconColor: 'text-purple-400', active: false, connected: false, minDeposit: 2, methods: ['PIX', 'Boleto'] },
  { id: '3', name: 'PagSeguro', slug: 'pagseguro', icon: '🟢', iconColor: 'text-green-400', active: false, connected: false, minDeposit: 5, methods: ['PIX', 'Boleto', 'Cartão'] },
  { id: '4', name: 'Stripe', slug: 'stripe', icon: '⚡', iconColor: 'text-violet-400', active: false, connected: false, minDeposit: 5, methods: ['PIX', 'Cartão'] },
  { id: '5', name: 'PixGo (Depix)', slug: 'pixgo', icon: '🟩', iconColor: 'text-emerald-400', active: true, connected: true, minDeposit: 10, methods: ['PIX'] },
  { id: '6', name: 'Binance Pay', slug: 'binancepay', icon: '₿', iconColor: 'text-yellow-400', active: false, connected: false, minDeposit: 1, methods: ['USDT', 'BTC', 'ETH', 'BNB'] },
  { id: '7', name: 'NOWPayments', slug: 'nowpayments', icon: '🪙', iconColor: 'text-cyan-400', active: false, connected: false, minDeposit: 60, methods: ['USDT', 'BTC', 'ETH', 'BNB'] },
  { id: '8', name: 'PushyPay', slug: 'pushypay', icon: '🚀', iconColor: 'text-red-400', active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
  { id: '9', name: 'PayPix', slug: 'paypix', icon: '💰', iconColor: 'text-orange-400', active: false, connected: false, minDeposit: 10, methods: ['PIX'] },
  { id: '10', name: 'MisticPay', slug: 'misticpay', icon: '⚡', iconColor: 'text-pink-400', active: false, connected: false, minDeposit: 5, methods: ['PIX'] },
];

export const AdminGateways = () => {
  const [gateways, setGateways] = useState<Gateway[]>(defaultGateways);

  const toggleActive = (id: string) => {
    setGateways(prev => prev.map(g => g.id === id ? { ...g, active: !g.active } : g));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">💳 Gateways de Pagamento</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure os gateways de pagamento disponíveis para seus clientes</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {gateways.map(gw => (
          <Card key={gw.id} className={`border-0 shadow-sm transition-all ${gw.active ? 'ring-1 ring-destructive/50' : ''}`}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{gw.icon}</span>
                  <div>
                    <p className="font-semibold text-sm">{gw.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{gw.slug}</p>
                  </div>
                </div>
                <Badge variant={gw.active ? 'destructive' : 'secondary'} className="text-[10px]">
                  {gw.active ? 'Ativo' : 'Inativo'}
                </Badge>
              </div>

              {gw.connected && (
                <div className="flex items-center gap-2 text-xs text-emerald-400">
                  <div className="h-2 w-2 rounded-full bg-emerald-400" />
                  Conectado
                  <RefreshCw className="h-3 w-3 ml-auto cursor-pointer hover:text-emerald-300" />
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Depósito mínimo: <span className="font-bold text-foreground">R$ {gw.minDeposit.toFixed(2)}</span>
              </p>

              <div className="flex flex-wrap gap-1">
                {gw.methods.map(m => (
                  <Badge key={m} variant="outline" className="text-[10px] px-2 py-0">{m}</Badge>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Ativar Gateway</span>
                <Switch checked={gw.active} onCheckedChange={() => toggleActive(gw.id)} />
              </div>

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
