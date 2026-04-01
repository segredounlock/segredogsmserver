import { ShoppingCart } from 'lucide-react';

const tickerItems = [
  { username: 'Carlos M.', product: 'Samsung Galaxy S24 Unlock', price: 'R$ 15.00', time: '1h' },
  { username: 'Ana P.', product: 'iPhone 15 Pro iCloud Remove', price: 'R$ 45.00', time: '2h' },
  { username: 'Pedro S.', product: 'Motorola Network Unlock', price: 'R$ 8.00', time: '3h' },
  { username: 'Maria L.', product: 'LG Unlock Code', price: 'R$ 6.00', time: '4h' },
  { username: 'João R.', product: 'Huawei FRP Bypass', price: 'R$ 20.00', time: '5h' },
  { username: 'Lucas F.', product: 'Xiaomi Mi Unlock', price: 'R$ 10.00', time: '6h' },
  { username: 'Bruna K.', product: 'Samsung S23 FRP Remove', price: 'R$ 18.00', time: '7h' },
  { username: 'Rafael D.', product: 'iPhone 14 Carrier Unlock', price: 'R$ 35.00', time: '8h' },
  { username: 'Juliana M.', product: 'Nokia Network Unlock', price: 'R$ 5.00', time: '10h' },
  { username: 'Thiago B.', product: 'OnePlus FRP Bypass', price: 'R$ 12.00', time: '12h' },
];

const allItems = [...tickerItems, ...tickerItems];

export const LiveTickerBar = () => {
  return (
    <div className="flex items-center h-full overflow-hidden">
      {/* LIVE badge */}
      <div className="flex items-center gap-1.5 px-3 shrink-0">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-destructive" />
        </span>
        <span className="text-[11px] font-bold text-destructive tracking-wide">LIVE</span>
      </div>

      <div className="h-4 w-px bg-border shrink-0" />

      {/* Scrolling marquee */}
      <div className="flex-1 overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {allItems.map((item, i) => (
            <div key={i} className="flex items-center gap-1.5 mx-5 shrink-0">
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
  );
};
