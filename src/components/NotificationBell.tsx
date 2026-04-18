import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ShoppingCart, Wallet, CheckCircle, Info } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { useLanguage } from '@/shared/i18n/LanguageContext';

interface Notification {
  id: number;
  type: 'order' | 'balance' | 'success' | 'info';
  titleKey: string;
  time: string;
}

const notifIcons = {
  order: { icon: ShoppingCart, color: 'text-primary' },
  balance: { icon: Wallet, color: 'text-success' },
  success: { icon: CheckCircle, color: 'text-success' },
  info: { icon: Info, color: 'text-warning' },
};

const demoNotifications: Notification[] = [
  { id: 1, type: 'success', titleKey: 'notif.orderCompleted', time: '2 min' },
  { id: 2, type: 'balance', titleKey: 'notif.depositConfirmed', time: '15 min' },
  { id: 3, type: 'order', titleKey: 'notif.orderProcessing', time: '1h' },
  { id: 4, type: 'info', titleKey: 'notif.newServicesAvailable', time: '3h' },
];

export const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const unreadCount = demoNotifications.length;

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        className="relative text-muted-foreground hover:text-foreground"
        onClick={() => setOpen(!open)}
      >
        <motion.div
          animate={unreadCount > 0 ? {
            rotate: [0, 15, -15, 12, -12, 8, -8, 0],
          } : {}}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            repeatDelay: 3,
            ease: 'easeInOut',
          }}
        >
          <Bell className="h-4 w-4" />
        </motion.div>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-destructive text-[9px] font-bold text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-10 z-50 w-72 rounded-xl border bg-popover shadow-lg overflow-hidden"
            >
              <div className="p-3 border-b">
                <p className="text-sm font-heading font-semibold">Notificações</p>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {demoNotifications.map((n) => {
                  const { icon: Icon, color } = notifIcons[n.type];
                  return (
                    <div key={n.id} className="flex items-start gap-3 p-3 hover:bg-muted/50 transition-colors border-b border-border/30 last:border-0">
                      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${color}`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-relaxed">{t(n.titleKey as any)}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
