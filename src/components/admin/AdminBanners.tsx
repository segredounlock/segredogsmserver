import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Info, Zap, Flag, MessageCircle, Monitor, Save, ChevronDown, ExternalLink, X, AlertTriangle, Rocket } from 'lucide-react';
import { toast } from 'sonner';
import { type BannerConfig, getBannerConfig, saveBannerConfig } from '@/components/WelcomeBanners';
import { motion, AnimatePresence } from 'framer-motion';

type BannerType = 'top' | 'popup' | 'slide';

interface ExtendedBanner extends BannerConfig {
  bannerType?: BannerType;
  subtitle?: string;
  linkUrl?: string;
}

const MAX_BANNERS = 3;

const bannerTypeLabels: Record<BannerType, { label: string; icon: typeof Flag }> = {
  top: { label: 'Banner Topo', icon: Flag },
  popup: { label: 'Pop-up Central', icon: MessageCircle },
  slide: { label: 'Slide Animado', icon: Monitor },
};

const iconMap = {
  warning: AlertTriangle,
  chat: MessageCircle,
  rocket: Rocket,
};

const colorMap: Record<string, { border: string; iconBg: string; iconColor: string; accent: string; glow: string }> = {
  yellow: { border: 'border-yellow-500/30', iconBg: 'bg-yellow-500/15', iconColor: 'text-yellow-500', accent: 'bg-gradient-to-r from-yellow-500 to-yellow-500/50', glow: 'shadow-[0_0_15px_rgba(234,179,8,0.15)]' },
  cyan: { border: 'border-cyan-400/30', iconBg: 'bg-cyan-400/15', iconColor: 'text-cyan-400', accent: 'bg-gradient-to-r from-cyan-400 to-cyan-400/50', glow: 'shadow-[0_0_15px_rgba(34,211,238,0.15)]' },
  green: { border: 'border-emerald-400/30', iconBg: 'bg-emerald-400/15', iconColor: 'text-emerald-400', accent: 'bg-gradient-to-r from-emerald-400 to-emerald-400/50', glow: 'shadow-[0_0_15px_rgba(16,185,129,0.15)]' },
  red: { border: 'border-red-400/30', iconBg: 'bg-red-400/15', iconColor: 'text-red-400', accent: 'bg-gradient-to-r from-red-400 to-red-400/50', glow: 'shadow-[0_0_15px_rgba(248,113,113,0.15)]' },
  purple: { border: 'border-purple-400/30', iconBg: 'bg-purple-400/15', iconColor: 'text-purple-400', accent: 'bg-gradient-to-r from-purple-400 to-purple-400/50', glow: 'shadow-[0_0_15px_rgba(167,139,250,0.15)]' },
};

export const AdminBanners = () => {
  const [banners, setBanners] = useState<ExtendedBanner[]>([]);
  const [openBanners, setOpenBanners] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loaded = getBannerConfig() as ExtendedBanner[];
    setBanners(loaded.map(b => ({ ...b, bannerType: b.bannerType || 'slide', subtitle: b.subtitle || b.message, linkUrl: b.linkUrl || '' })));
    if (loaded.length > 0) setOpenBanners(new Set([loaded[0].id]));
  }, []);

  const handleSave = () => {
    saveBannerConfig(banners.map(b => ({ ...b, message: b.subtitle || b.message })));
    sessionStorage.removeItem('dismissed-banners');
    toast.success('Banners salvos com sucesso!');
  };

  const addBanner = () => {
    if (banners.length >= MAX_BANNERS) { toast.error(`Máximo de ${MAX_BANNERS} banners`); return; }
    const newId = `banner-${Date.now()}`;
    setBanners(prev => [...prev, {
      id: newId, enabled: true, icon: 'rocket', title: 'Novo Banner',
      message: 'Subtítulo do banner...', accentColor: 'green',
      bannerType: 'slide', subtitle: 'Subtítulo do banner...', linkUrl: '',
    }]);
    setOpenBanners(prev => new Set(prev).add(newId));
  };

  const removeBanner = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
  };

  const update = (id: string, field: string, value: any) => {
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
                <strong>Tipos:</strong> Banner (estático), Popup (abre ao entrar) e Slide (carrossel rotativo).
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                🖼️ <strong>Ícone:</strong> imagem opcional exibida ao lado do texto do banner.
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
            const Icon = iconMap[banner.icon] || AlertTriangle;
            const colors = colorMap[banner.accentColor] || colorMap.green;

            return (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Card className={`border-0 shadow-card overflow-hidden ${colors.glow}`}>
                  {/* Collapsed header */}
                  <button
                    onClick={() => toggleOpen(banner.id)}
                    className="flex items-center justify-between w-full p-4 text-left hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${colors.iconBg}`}>
                        {banner.bannerType === 'slide' ? <Monitor className={`h-4 w-4 ${colors.iconColor}`} /> :
                         banner.bannerType === 'popup' ? <MessageCircle className={`h-4 w-4 ${colors.iconColor}`} /> :
                         <Flag className={`h-4 w-4 ${colors.iconColor}`} />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">
                          Banner {i + 1} — {bannerTypeLabels[banner.bannerType || 'slide'].label}
                        </p>
                        <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                          {banner.icon === 'rocket' ? '🚀' : banner.icon === 'chat' ? '💬' : '⚠️'} {banner.title}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        className={`text-[10px] ${banner.enabled ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-muted text-muted-foreground'}`}
                      >
                        👁 {banner.enabled ? 'On' : 'Off'}
                      </Badge>
                      <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {/* Expanded content */}
                  {isOpen && (
                    <CardContent className="pt-0 pb-4 px-4 space-y-4 border-t border-border/50">
                      {/* Banner Type */}
                      <div className="space-y-2 pt-3">
                        <Label className="text-xs font-semibold">Tipo do Banner</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {(['top', 'popup', 'slide'] as BannerType[]).map(type => {
                            const { label, icon: TypeIcon } = bannerTypeLabels[type];
                            const active = banner.bannerType === type;
                            return (
                              <button
                                key={type}
                                onClick={() => update(banner.id, 'bannerType', type)}
                                className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${
                                  active
                                    ? 'bg-emerald-500 text-white shadow-lg'
                                    : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                                }`}
                              >
                                <TypeIcon className="h-3.5 w-3.5" />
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
                          value={banner.subtitle || banner.message}
                          onChange={(e) => { update(banner.id, 'subtitle', e.target.value); update(banner.id, 'message', e.target.value); }}
                          placeholder="Subtítulo do banner"
                          className="bg-muted/50 border-0"
                        />
                      </div>

                      {/* Link */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">🔗 Link</Label>
                        <Input
                          value={banner.linkUrl || ''}
                          onChange={(e) => update(banner.id, 'linkUrl', e.target.value)}
                          placeholder="https://..."
                          className="bg-muted/50 border-0"
                        />
                      </div>

                      {/* Icon & Color row */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label className="text-xs font-semibold">😎 Ícone</Label>
                          <div className="flex gap-2">
                            {(['warning', 'chat', 'rocket'] as const).map(ic => (
                              <button
                                key={ic}
                                onClick={() => update(banner.id, 'icon', ic)}
                                className={`flex h-10 w-10 items-center justify-center rounded-lg transition-all ${
                                  banner.icon === ic ? 'bg-primary text-white ring-2 ring-primary/50' : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                                }`}
                              >
                                {ic === 'warning' ? '⚠️' : ic === 'chat' ? '💬' : '🚀'}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-semibold">🎨 Cor</Label>
                          <div className="flex gap-2">
                            {(['yellow', 'cyan', 'green', 'red', 'purple'] as const).map(c => (
                              <button
                                key={c}
                                onClick={() => update(banner.id, 'accentColor', c)}
                                className={`h-8 w-8 rounded-full transition-all ${
                                  c === 'yellow' ? 'bg-yellow-500' :
                                  c === 'cyan' ? 'bg-cyan-400' :
                                  c === 'green' ? 'bg-emerald-400' :
                                  c === 'red' ? 'bg-red-400' : 'bg-purple-400'
                                } ${banner.accentColor === c ? 'ring-2 ring-white/50 scale-110' : 'opacity-60 hover:opacity-80'}`}
                              />
                            ))}
                          </div>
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

                      {/* Save individual */}
                      <Button onClick={handleSave} className="w-full gap-2 bg-emerald-500 hover:bg-emerald-600 text-white">
                        <Save className="h-4 w-4" /> Salvar Banner
                      </Button>

                      {/* Preview */}
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Pré-visualização</p>

                        {/* Banner Topo preview */}
                        {banner.bannerType === 'top' && (
                          <div className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card ${colors.glow}`}>
                            <div className={`absolute top-0 left-0 right-0 h-0.5 ${colors.accent}`} />
                            <div className={`absolute top-0 left-0 bottom-0 w-0.5 ${colors.accent}`} />
                            <div className="p-3 flex gap-3 items-center">
                              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
                                <Icon className={`h-5 w-5 ${colors.iconColor}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-heading font-bold">{banner.title} 🔑</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{banner.subtitle || banner.message}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <MessageCircle className="h-4 w-4 text-muted-foreground" />
                                <X className="h-4 w-4 text-destructive" />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Pop-up Central preview */}
                        {banner.bannerType === 'popup' && (
                          <div className="flex flex-col items-center">
                            <div className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card ${colors.glow} max-w-xs w-full text-center p-5`}>
                              <div className="flex justify-center mb-3">
                                <Flag className="h-8 w-8 text-destructive" />
                              </div>
                              <p className="text-sm font-heading font-bold">{banner.title}</p>
                              <p className="text-xs text-muted-foreground mt-1.5">{banner.subtitle || banner.message}</p>
                              {banner.linkUrl && (
                                <div className="mt-3">
                                  <span className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-emerald-500 text-white text-xs font-medium">
                                    Acessar agora
                                  </span>
                                </div>
                              )}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-2">Este banner abrirá como pop-up central</p>
                          </div>
                        )}

                        {/* Slide Animado preview */}
                        {banner.bannerType === 'slide' && (
                          <div className={`relative overflow-hidden rounded-xl border ${colors.border} bg-card shadow-card ${colors.glow}`}>
                            <div className={`absolute top-0 left-0 right-0 h-0.5 ${colors.accent}`} />
                            <div className={`absolute top-0 left-0 bottom-0 w-0.5 ${colors.accent}`} />
                            <div className="p-3 flex gap-3 items-start">
                              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
                                <Icon className={`h-5 w-5 ${colors.iconColor}`} />
                              </div>
                              <div className="flex-1 min-w-0 pr-6">
                                <p className="text-sm font-heading font-bold">{banner.title}</p>
                                <p className="text-xs text-muted-foreground mt-1">{banner.subtitle || banner.message}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                <X className="h-4 w-4 text-destructive" />
                              </div>
                            </div>
                            {/* Slide indicator dots */}
                            <div className="flex justify-center gap-1.5 pb-2">
                              <div className={`h-1.5 w-4 rounded-full ${colors.accent}`} />
                              <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
                              <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
                            </div>
                          </div>
                        )}
                      </div>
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
