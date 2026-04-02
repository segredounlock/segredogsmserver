import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Info, Zap, Flag, MessageCircle, Monitor, Save, ChevronDown, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';

type BannerType = 'banner' | 'popup' | 'slide';

interface BannerRow {
  id: string;
  position: number;
  type: string;
  title: string;
  subtitle: string;
  link: string;
  icon_url: string | null;
  enabled: boolean;
  accent_color: string;
}

const colorOptions = [
  { value: 'yellow', bg: 'bg-yellow-500' },
  { value: 'cyan', bg: 'bg-cyan-400' },
  { value: 'green', bg: 'bg-emerald-400' },
  { value: 'red', bg: 'bg-red-400' },
  { value: 'purple', bg: 'bg-purple-400' },
];

const MAX_BANNERS = 3;

const bannerTypeLabels: Record<BannerType, { label: string; icon: typeof Flag }> = {
  banner: { label: 'Banner Topo', icon: Flag },
  popup: { label: 'Pop-up Central', icon: MessageCircle },
  slide: { label: 'Slide Animado', icon: Monitor },
};

export const AdminBanners = () => {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [openBanners, setOpenBanners] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    loadBanners();
  }, []);

  const loadBanners = async () => {
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .order('position');
    if (data) {
      setBanners(data as BannerRow[]);
      if (data.length > 0) setOpenBanners(new Set([data[0].id]));
    }
    if (error) toast.error('Erro ao carregar banners');
  };

  const handleSave = async (banner: BannerRow) => {
    setSaving(banner.id);
    const { error } = await supabase
      .from('banners')
      .update({
        type: banner.type,
        title: banner.title,
        subtitle: banner.subtitle,
        link: banner.link,
        icon_url: banner.icon_url,
        enabled: banner.enabled,
        accent_color: banner.accent_color,
      })
      .eq('id', banner.id);

    setSaving(null);
    if (error) {
      toast.error('Erro ao salvar banner');
    } else {
      toast.success('Banner salvo com sucesso!');
    }
  };

  const addBanner = async () => {
    if (banners.length >= MAX_BANNERS) {
      toast.error(`Máximo de ${MAX_BANNERS} banners`);
      return;
    }
    const { data, error } = await supabase
      .from('banners')
      .insert({ position: banners.length + 1, type: 'banner', title: 'Novo Banner', subtitle: 'Subtítulo...' })
      .select()
      .single();

    if (data) {
      setBanners(prev => [...prev, data as BannerRow]);
      setOpenBanners(prev => new Set(prev).add(data.id));
    }
    if (error) toast.error('Erro ao criar banner');
  };

  const removeBanner = async (id: string) => {
    const { error } = await supabase.from('banners').delete().eq('id', id);
    if (!error) {
      setBanners(prev => prev.filter(b => b.id !== id));
      toast.success('Banner removido');
    } else {
      toast.error('Erro ao remover');
    }
  };

  const update = (id: string, field: keyof BannerRow, value: any) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const toggleOpen = (id: string) => {
    setOpenBanners(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Info card */}
      <Card className="border-emerald-500/20 bg-emerald-500/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-400">Banners Promocionais</p>
              <p className="text-xs text-muted-foreground mt-1">
                <Zap className="inline h-3 w-3 mr-1" />
                <strong>Tipos:</strong> Banner (estático), Popup (modal central) e Slide (carrossel rotativo).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-bold flex items-center gap-2">
          <Zap className="h-5 w-5 text-warning" />
          🚩 Banners Promocionais
        </h2>
        <span className="text-sm text-muted-foreground">Máx. {MAX_BANNERS} banners</span>
      </div>

      {/* Banner list */}
      <div className="space-y-4">
        <AnimatePresence>
          {banners.map((banner, i) => {
            const isOpen = openBanners.has(banner.id);
            const TypeIcon = bannerTypeLabels[(banner.type as BannerType) || 'banner']?.icon || Flag;

            return (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Card className="border-0 shadow-card overflow-hidden">
                  {/* Header */}
                  <button
                    onClick={() => toggleOpen(banner.id)}
                    className="flex items-center justify-between w-full p-4 text-left hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
                        <TypeIcon className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">
                          Banner {i + 1} — {bannerTypeLabels[(banner.type as BannerType) || 'banner']?.label}
                        </p>
                        <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                          {banner.title || 'Sem título'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={`text-[10px] ${banner.enabled ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-muted text-muted-foreground'}`}>
                        👁 {banner.enabled ? 'On' : 'Off'}
                      </Badge>
                      <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {/* Content */}
                  {isOpen && (
                    <CardContent className="pt-0 pb-4 px-4 space-y-4 border-t border-border/50">
                      {/* Type selector */}
                      <div className="space-y-2 pt-3">
                        <Label className="text-xs font-semibold">Tipo do Banner</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {(['banner', 'popup', 'slide'] as BannerType[]).map(type => {
                            const { label, icon: TIcon } = bannerTypeLabels[type];
                            const active = banner.type === type;
                            return (
                              <button
                                key={type}
                                onClick={() => update(banner.id, 'type', type)}
                                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${
                                  active ? 'bg-emerald-500 text-white shadow-lg' : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                                }`}
                              >
                                <TIcon className="h-3.5 w-3.5" />
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Title */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">📝 Título</Label>
                        <Input
                          value={banner.title}
                          onChange={(e) => update(banner.id, 'title', e.target.value)}
                          placeholder="Título do banner"
                          className="bg-muted/50 border-0"
                        />
                      </div>

                      {/* Subtitle */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">📋 Subtítulo</Label>
                        <Input
                          value={banner.subtitle}
                          onChange={(e) => update(banner.id, 'subtitle', e.target.value)}
                          placeholder="Subtítulo do banner"
                          className="bg-muted/50 border-0"
                        />
                      </div>

                      {/* Link */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">🔗 Link</Label>
                        <Input
                          value={banner.link}
                          onChange={(e) => update(banner.id, 'link', e.target.value)}
                          placeholder="https://..."
                          className="bg-muted/50 border-0"
                        />
                      </div>

                      {/* Icon URL */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">🖼️ URL do Ícone (opcional)</Label>
                        <Input
                          value={banner.icon_url || ''}
                          onChange={(e) => update(banner.id, 'icon_url', e.target.value || null)}
                          placeholder="https://... (imagem do ícone)"
                          className="bg-muted/50 border-0"
                        />
                      </div>

                      {/* Accent Color */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">🎨 Cor do Banner</Label>
                        <div className="flex gap-2">
                          {colorOptions.map(c => (
                            <button
                              key={c.value}
                              onClick={() => update(banner.id, 'accent_color', c.value)}
                              className={`h-8 w-8 rounded-full transition-all ${c.bg} ${
                                banner.accent_color === c.value ? 'ring-2 ring-white/50 scale-110' : 'opacity-60 hover:opacity-80'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* On/Off + Delete */}
                      <div className="flex items-center justify-between pt-2 border-t border-border/30">
                        <div className="flex items-center gap-2">
                          <Switch checked={banner.enabled} onCheckedChange={(v) => update(banner.id, 'enabled', v)} />
                          <Label className="text-xs">{banner.enabled ? 'Ativo' : 'Desativado'}</Label>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => removeBanner(banner.id)} className="text-destructive text-xs gap-1">
                          <X className="h-3 w-3" /> Remover
                        </Button>
                      </div>

                      {/* Save */}
                      <Button
                        onClick={() => handleSave(banner)}
                        disabled={saving === banner.id}
                        className="w-full gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"
                      >
                        <Save className="h-4 w-4" />
                        {saving === banner.id ? 'Salvando...' : 'Salvar Banner'}
                      </Button>
                    </CardContent>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Add button */}
      {banners.length < MAX_BANNERS && (
        <Button variant="outline" onClick={addBanner} className="w-full gap-2 border-dashed">
          + Adicionar Banner ({banners.length}/{MAX_BANNERS})
        </Button>
      )}
    </div>
  );
};
