import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Save, Megaphone } from 'lucide-react';
import { toast } from 'sonner';
import { type BannerConfig, getBannerConfig, saveBannerConfig } from '@/components/WelcomeBanners';

export const AdminBanners = () => {
  const [banners, setBanners] = useState<BannerConfig[]>([]);

  useEffect(() => {
    setBanners(getBannerConfig());
  }, []);

  const handleSave = () => {
    saveBannerConfig(banners);
    // Clear dismissed so users see updated banners
    sessionStorage.removeItem('dismissed-banners');
    toast.success('Banners salvos com sucesso!');
  };

  const addBanner = () => {
    setBanners(prev => [...prev, {
      id: `banner-${Date.now()}`,
      enabled: true,
      icon: 'rocket',
      title: 'Novo Banner',
      message: 'Mensagem do banner...',
      accentColor: 'green',
    }]);
  };

  const removeBanner = (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
  };

  const updateBanner = (id: string, field: keyof BannerConfig, value: any) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-warning" />
            Banners Flutuantes
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure os banners de aviso exibidos no dashboard dos clientes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={addBanner} className="gap-2">
            <Plus className="h-4 w-4" /> Novo Banner
          </Button>
          <Button size="sm" onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" /> Salvar
          </Button>
        </div>
      </div>

      {banners.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Megaphone className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">Nenhum banner configurado</p>
            <Button variant="outline" size="sm" className="mt-3 gap-2" onClick={addBanner}>
              <Plus className="h-4 w-4" /> Criar primeiro banner
            </Button>
          </CardContent>
        </Card>
      )}

      {banners.map((banner, i) => (
        <Card key={banner.id} className="border-0 shadow-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                Banner #{i + 1}
                <Badge variant={banner.enabled ? 'default' : 'secondary'} className="text-[10px]">
                  {banner.enabled ? 'Ativo' : 'Inativo'}
                </Badge>
              </CardTitle>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Ativo</Label>
                  <Switch
                    checked={banner.enabled}
                    onCheckedChange={(v) => updateBanner(banner.id, 'enabled', v)}
                  />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeBanner(banner.id)} className="text-destructive h-8 w-8">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs">Título</Label>
                <Input
                  value={banner.title}
                  onChange={(e) => updateBanner(banner.id, 'title', e.target.value)}
                  placeholder="Título do banner"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs">Ícone</Label>
                  <Select value={banner.icon} onValueChange={(v) => updateBanner(banner.id, 'icon', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="warning">⚠️ Aviso</SelectItem>
                      <SelectItem value="chat">💬 Chat</SelectItem>
                      <SelectItem value="rocket">🚀 Novidade</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Cor</Label>
                  <Select value={banner.accentColor} onValueChange={(v) => updateBanner(banner.id, 'accentColor', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yellow">🟡 Amarelo</SelectItem>
                      <SelectItem value="cyan">🔵 Ciano</SelectItem>
                      <SelectItem value="green">🟢 Verde</SelectItem>
                      <SelectItem value="red">🔴 Vermelho</SelectItem>
                      <SelectItem value="purple">🟣 Roxo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Mensagem</Label>
              <Textarea
                value={banner.message}
                onChange={(e) => updateBanner(banner.id, 'message', e.target.value)}
                placeholder="Texto do banner..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
