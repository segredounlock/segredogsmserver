import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { PromoBanner } from '@/features/banners/components/PromoBanner';
import { PopupBanner } from '@/features/banners/components/PopupBanner';
import { SlideBanner } from '@/features/banners/components/SlideBanner';

export interface BannerRow {
  id: string;
  position: number;
  type: string;
  title: string;
  subtitle: string;
  link: string;
  icon_url: string | null;
  image_url: string | null;
  enabled: boolean;
  accent_color: string;
}

export const WelcomeBanners = () => {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try {
      const stored = sessionStorage.getItem('dismissed-banners');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  useEffect(() => {
    supabase
      .from('banners')
      .select('*')
      .eq('enabled', true)
      .order('position')
      .then(({ data }) => {
        if (data) setBanners(data as BannerRow[]);
      });
  }, []);

  const dismiss = useCallback((id: string) => {
    setDismissed(prev => {
      const next = new Set(prev);
      next.add(id);
      sessionStorage.setItem('dismissed-banners', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const activeBanners = banners.filter(b => !dismissed.has(b.id));
  const topBanners = activeBanners.filter(b => b.type === 'banner');
  const slideBanners = activeBanners.filter(b => b.type === 'slide');
  const popupBanners = activeBanners.filter(b => b.type === 'popup');

  if (activeBanners.length === 0) return null;

  return (
    <>
      <div className="space-y-3">
        {slideBanners.length > 0 && (
          <SlideBanner
            items={slideBanners.map(b => ({
              id: b.id,
              title: b.title,
              subtitle: b.subtitle,
              link: b.link || undefined,
              icon_url: b.icon_url || b.image_url || undefined,
              accentColor: b.accent_color,
            }))}
            onDismiss={dismiss}
          />
        )}

        {topBanners.map(b => (
          <PromoBanner
            key={b.id}
            title={b.title}
            subtitle={b.subtitle}
            link={b.link || undefined}
            icon_url={b.icon_url || b.image_url || undefined}
            accentColor={b.accent_color}
            visible
            onClose={() => dismiss(b.id)}
          />
        ))}
      </div>

      {popupBanners.length > 0 && (
        <PopupBanner
          title={popupBanners[0].title}
          subtitle={popupBanners[0].subtitle}
          link={popupBanners[0].link || undefined}
          icon_url={popupBanners[0].icon_url || popupBanners[0].image_url || undefined}
          accentColor={popupBanners[0].accent_color}
          visible
          onClose={() => dismiss(popupBanners[0].id)}
        />
      )}
    </>
  );
};
