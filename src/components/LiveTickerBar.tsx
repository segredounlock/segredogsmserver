import { ShoppingCart } from 'lucide-react';

const tickerItems = [
  { username: 'grupou', product: 'AMEX 374769 - 07/2033', price: 'R$ 12.00', time: '23d' },
  { username: 'Leo152020', product: 'AMEX 374769 - 07/2033', price: 'R$ 12.00', time: '24d' },
  { username: 'robinho4784', product: 'AMEX 379363 - 12/2028', price: 'R$ 10.00', time: '24d' },
  { username: 'tocha98', product: 'AMEX 377481 - 01/2030', price: 'R$ 12.00', time: '24d' },
  { username: 'Carlos M.', product: 'Samsung Galaxy S24 Unlock', price: 'R$ 15.00', time: '1h' },
  { username: 'Ana P.', product: 'iPhone 15 iCloud Remove', price: 'R$ 45.00', time: '2h' },
  { username: 'Pedro S.', product: 'Motorola Network Unlock', price: 'R$ 8.00', time: '3h' },
  { username: 'Maria L.', product: 'LG Unlock Code', price: 'R$ 6.00', time: '5h' },
  { username: 'João R.', product: 'Huawei FRP Bypass', price: 'R$ 20.00', time: '6h' },
  { username: 'Lucas F.', product: 'Xiaomi Mi Unlock', price: 'R$ 10.00', time: '8h' },
];

// Duplicate for seamless loop
const allItems = [...tickerItems, ...tickerItems];

export const LiveTickerBar = () => {
  return (
    <div className="bg-card/80 backdrop-blur border-b border-border/50 overflow-hidden">
      <div className="flex items-center h-9">
        {/* LIVE badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-destructive/20 border-r border-border/50 shrink-0 h-full">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
          </span>
          <span className="text-[11px] font-bold text-destructive tracking-wide">LIVE</span>
        </div>

        {/* Scrolling marquee */}
        <div className="flex-1 overflow-hidden relative">
          <div className="flex animate-marquee whitespace-nowrap">
            {allItems.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 mx-6 shrink-0">
                <ShoppingCart className="h-3 w-3 text-muted-foreground shrink-0" />
                <span className="text-xs font-semibold">{item.username}</span>
                <span className="text-xs text-muted-foreground">comprou {item.product}</span>
                <span className="text-xs font-bold text-destructive">{item.price}</span>
                <span className="text-[10px] text-muted-foreground/50">• {item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
