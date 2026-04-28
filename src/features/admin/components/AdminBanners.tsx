import { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Switch } from '@/shared/components/ui/switch';
import { Label } from '@/shared/components/ui/label';
import { Badge } from '@/shared/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/components/ui/dialog';
import {
  Image as ImageIcon, Flag, MessageCircle, Monitor, Save, X, Plus, Trash2,
  Upload, Loader2, ArrowUp, ArrowDown, Pencil, Calendar, Users, ExternalLink, LayoutGrid,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { InfoCard } from '@/shared/components/ui/info-card';
import { BannerGalleryDialog } from './BannerGalleryDialog';
import bannerImei from '@/assets/banner-imei.jpg';
import bannerServer from '@/assets/banner-server.jpg';
import bannerTools from '@/assets/banner-tools.jpg';

// Fallback images shown in admin thumbnail when category_banner has no custom image_url.
// Order matches the position used in ServiceGrid: 1=imei, 2=file/server, 3=tools.
const categoryFallback = (position: number): string | null => {
  if (position === 1) return bannerImei;
  if (position === 2) return bannerServer;
  if (position === 3) return bannerTools;
  return null;
};

type BannerType = 'hero_carousel' | 'category_banner' | 'column_banner' | 'banner' | 'popup' | 'slide';

interface BannerRow {
  id: string;
  position: number;
  type: string;
  title: string;
  subtitle: string;
  link: string;
  icon_url: string | null;
  image_url: string | null;
  cta_text: string | null;
  enabled: boolean;
  accent_color: string;
  start_date: string | null;
  end_date: string | null;
  target_audience: string;
}

const TYPE_META: Record<BannerType, { label: string; icon: typeof Flag; size: string; description: string }> = {
  hero_carousel: { label: 'Hero Carrossel', icon: ImageIcon, size: '1280×320', description: 'Banner grande do carrossel principal da home' },
  category_banner: { label: 'Banner Categoria', icon: LayoutGrid, size: '1200×540', description: 'Banners exibidos na landing acima de cada grupo de serviços. Escolha a categoria (IMEI, Servidor ou Aluguel) ao editar — vários banners na mesma categoria viram carrossel automático.' },
  column_banner: { label: 'Banner Coluna', icon: LayoutGrid, size: '600×300', description: 'Mini-banner exibido no topo de cada coluna de serviços (IMEI, Servidor, Aluguel). Vários banners na mesma categoria viram carrossel automático.' },
  banner: { label: 'Banner Topo', icon: Flag, size: '1200×120', description: 'Faixa fina no topo das páginas' },
  popup: { label: 'Pop-up Central', icon: MessageCircle, size: '600×600', description: 'Modal centralizado de boas-vindas' },
  slide: { label: 'Slide Animado', icon: Monitor, size: '1280×200', description: 'Carrossel rotativo discreto' },
};

const COLORS = [
  { value: 'green', bg: 'bg-emerald-500' },
  { value: 'red', bg: 'bg-red-500' },
  { value: 'yellow', bg: 'bg-yellow-500' },
  { value: 'cyan', bg: 'bg-cyan-500' },
  { value: 'purple', bg: 'bg-purple-500' },
  { value: 'pink', bg: 'bg-pink-500' },
];

const AUDIENCES = [
  { value: 'all', label: 'Todos' },
  { value: 'logged_in', label: 'Logados' },
  { value: 'guests', label: 'Visitantes' },
];

const emptyBanner = (type: BannerType, position: number): Partial<BannerRow> => ({
  type,
  position,
  title: 'Novo banner',
  subtitle: '',
  link: '/services',
  cta_text: 'Saiba mais',
  enabled: false,
  accent_color: 'red',
  target_audience: 'all',
  image_url: null,
  icon_url: null,
  start_date: null,
  end_date: null,
});

export const AdminBanners = () => {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<BannerType>('hero_carousel');
  const [editing, setEditing] = useState<Partial<BannerRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('banners').select('*').order('position');
    if (error) toast.error('Erro ao carregar banners');
    else setBanners((data as BannerRow[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = banners.filter(b => b.type === activeTab);

  const openNew = () => {
    setEditing(emptyBanner(activeTab, filtered.length + 1));
  };

  // Extract storage path from a public banners URL, or null if URL is external/invalid
  const extractBannerPath = (url: string | null | undefined): string | null => {
    if (!url) return null;
    const marker = '/storage/v1/object/public/banners/';
    const idx = url.indexOf(marker);
    if (idx === -1) return null;
    return url.slice(idx + marker.length).split('?')[0];
  };

  const deleteOldImage = async (oldUrl: string | null | undefined) => {
    const oldPath = extractBannerPath(oldUrl);
    if (!oldPath) return false;
    try {
      const { error } = await supabase.storage.from('banners').remove([oldPath]);
      if (error) {
        console.warn('[banners] failed to delete old image:', error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.warn('[banners] delete old image threw:', e);
      return false;
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const oldUrl = editing?.image_url;
      const oldPath = extractBannerPath(oldUrl);
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();

      // Stable path per banner: reuse the same file path so new uploads OVERWRITE the old one.
      // - Existing banner: derive stable id from old path (if it follows the new convention) or banner id.
      // - New banner (no id yet): generate a stable random id once and reuse on subsequent edits.
      let stableId: string;
      if (editing?.id) {
        stableId = editing.id;
      } else if (oldPath) {
        // Try to extract previous stable id from old path "<tab>/<id>.<ext>"
        const base = oldPath.split('/').pop()?.split('.')[0];
        stableId = base || `new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      } else {
        stableId = `new-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      }

      const path = `${activeTab}/${stableId}.${ext}`;

      // Upsert: replaces the file at the same path if it exists (no orphans).
      const { error } = await supabase.storage
        .from('banners')
        .upload(path, file, { upsert: true, cacheControl: '3600', contentType: file.type });
      if (error) throw error;

      // If extension changed (e.g. .jpg → .png), the old file lives at a different path — clean it up.
      if (oldPath && oldPath !== path) {
        await deleteOldImage(oldUrl);
      }

      const { data } = supabase.storage.from('banners').getPublicUrl(path);
      // Cache-buster so the browser refetches the new image even though the URL path is the same.
      const bustedUrl = `${data.publicUrl}?v=${Date.now()}`;
      setEditing(prev => prev ? { ...prev, image_url: bustedUrl } : prev);
      toast.success('Imagem enviada e substituída!');
    } catch (err: any) {
      toast.error(err.message || 'Falha no upload');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);

    // If editing existing banner and image_url changed, delete the old one from bucket
    let oldImageToDelete: string | null = null;
    if (editing.id) {
      const original = banners.find(b => b.id === editing.id);
      if (original && original.image_url && original.image_url !== editing.image_url) {
        oldImageToDelete = original.image_url;
      }
    }

    const payload = {
      type: editing.type!,
      position: editing.position ?? 1,
      title: editing.title || '',
      subtitle: editing.subtitle || '',
      link: editing.link || '',
      cta_text: editing.cta_text || null,
      icon_url: editing.icon_url || null,
      image_url: editing.image_url || null,
      enabled: editing.enabled ?? false,
      accent_color: editing.accent_color || 'red',
      target_audience: editing.target_audience || 'all',
      start_date: editing.start_date || null,
      end_date: editing.end_date || null,
    };
    const { error } = editing.id
      ? await supabase.from('banners').update(payload).eq('id', editing.id)
      : await supabase.from('banners').insert(payload);
    setSaving(false);
    if (error) {
      toast.error('Erro ao salvar: ' + error.message);
    } else {
      toast.success('Banner salvo!');
      if (oldImageToDelete) await deleteOldImage(oldImageToDelete);
      setEditing(null);
      load();
    }
  };

  const toggleEnabled = async (b: BannerRow) => {
    const { error } = await supabase.from('banners').update({ enabled: !b.enabled }).eq('id', b.id);
    if (error) toast.error('Erro ao atualizar');
    else { toast.success(b.enabled ? 'Desativado' : 'Ativado'); load(); }
  };

  const move = async (b: BannerRow, dir: -1 | 1) => {
    const sorted = [...filtered].sort((a, c) => a.position - c.position);
    const idx = sorted.findIndex(x => x.id === b.id);
    const swap = sorted[idx + dir];
    if (!swap) return;
    await Promise.all([
      supabase.from('banners').update({ position: swap.position }).eq('id', b.id),
      supabase.from('banners').update({ position: b.position }).eq('id', swap.id),
    ]);
    load();
  };
  const duplicate = async (b: BannerRow) => {
    const { id, ...rest } = b;
    const { error } = await supabase.from('banners').insert({
      ...rest,
      title: b.title + ' (cópia)',
      enabled: false,
      position: filtered.length + 1,
    });
    if (error) toast.error('Erro ao duplicar');
    else { toast.success('Banner duplicado'); load(); }
  };

  const remove = async (b: BannerRow) => {
    if (!confirm(`Excluir banner "${b.title}"?`)) return;
    const { error } = await supabase.from('banners').delete().eq('id', b.id);
    if (error) toast.error('Erro ao excluir');
    else {
      // Best-effort: also delete its image from the bucket
      await deleteOldImage(b.image_url);
      toast.success('Banner excluído');
      load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl flex items-center gap-2">
            🚩 Central de Banners
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gerencie todos os banners promocionais do site em um só lugar
          </p>
        </div>
        <Button onClick={openNew} className="gap-2">
          <Plus className="h-4 w-4" /> Adicionar Banner
        </Button>
      </div>

      <InfoCard
        title="Tipos de Banner"
        color="purple"
        lines={[
          '🖼️ <strong>Hero Carrossel (1280×320):</strong> banner grande no topo da home',
          '🚩 <strong>Banner Topo (1200×120):</strong> faixa fina de aviso',
          '💬 <strong>Pop-up (600×600):</strong> modal central de boas-vindas',
          '🎞️ <strong>Slide (1280×200):</strong> carrossel rotativo discreto',
        ]}
      />

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as BannerType)}>
        <TabsList className="w-full justify-start overflow-x-auto h-auto flex-wrap">
          {(Object.keys(TYPE_META) as BannerType[]).map(t => {
            const Icon = TYPE_META[t].icon;
            const count = banners.filter(b => b.type === t).length;
            return (
              <TabsTrigger key={t} value={t} className="gap-1.5 text-xs">
                <Icon className="h-3.5 w-3.5" /> {TYPE_META[t].label}
                {count > 0 && <Badge variant="secondary" className="ml-1 h-4 px-1.5 text-[10px]">{count}</Badge>}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {(Object.keys(TYPE_META) as BannerType[]).map(t => (
          <TabsContent key={t} value={t} className="space-y-3 mt-4">
            <Card className="border-dashed border-primary/30 bg-primary/5">
              <CardContent className="p-3 text-xs text-muted-foreground flex items-center justify-between flex-wrap gap-2">
                <span>{TYPE_META[t].description}</span>
                <Badge variant="outline" className="text-[10px]">Tamanho ideal: {TYPE_META[t].size}</Badge>
              </CardContent>
            </Card>

            {loading ? (
              <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : filtered.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="p-10 text-center text-muted-foreground">
                  <ImageIcon className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Nenhum banner deste tipo</p>
                  <Button onClick={openNew} variant="outline" size="sm" className="mt-4 gap-2">
                    <Plus className="h-3 w-3" /> Criar primeiro
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filtered.sort((a, b) => a.position - b.position).map((b, i) => (
                <Card key={b.id} className="overflow-hidden">
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="w-24 h-16 shrink-0 rounded-md overflow-hidden bg-muted flex items-center justify-center">
                      {(() => {
                        const fallback = b.type === 'category_banner' ? categoryFallback(b.position) : null;
                        const src = b.image_url || fallback;
                        if (src) return <img src={src} alt={b.title} className="w-full h-full object-cover" />;
                        if (b.icon_url) return <img src={b.icon_url} alt={b.title} className="w-10 h-10 object-contain" />;
                        return <ImageIcon className="h-6 w-6 text-muted-foreground/50" />;
                      })()}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold truncate">{b.title || 'Sem título'}</p>
                        <Badge variant={b.enabled ? 'default' : 'secondary'} className="text-[10px] h-4">
                          {b.enabled ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{b.subtitle || '—'}</p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                        <ExternalLink className="h-2.5 w-2.5" /> {b.link || '/'}
                        {b.start_date && <><Calendar className="h-2.5 w-2.5 ml-2" /> agendado</>}
                        {b.target_audience !== 'all' && <><Users className="h-2.5 w-2.5 ml-2" /> {AUDIENCES.find(a => a.value === b.target_audience)?.label}</>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Switch checked={b.enabled} onCheckedChange={() => toggleEnabled(b)} />
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(b, -1)} disabled={i === 0}>
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => move(b, 1)} disabled={i === filtered.length - 1}>
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(b)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicate(b)} title="Duplicar">
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => remove(b)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Edit/Create dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editing?.id ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editing?.id ? 'Editar Banner' : 'Novo Banner'} —{' '}
              {editing && TYPE_META[editing.type as BannerType]?.label}
            </DialogTitle>
          </DialogHeader>

          {editing && (
            <div className="space-y-4 py-2">
              {/* Image upload */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold">
                  🖼️ Imagem do Banner <span className="text-muted-foreground">({TYPE_META[editing.type as BannerType]?.size})</span>
                </Label>
                <div className="flex items-center gap-3">
                  <div className="w-32 h-20 rounded-md overflow-hidden bg-muted flex items-center justify-center shrink-0">
                    {(() => {
                      const fallback = editing.type === 'category_banner' ? categoryFallback(editing.position ?? 0) : null;
                      const src = editing.image_url || fallback;
                      return src
                        ? <img
                            key={src}
                            src={src}
                            alt="preview"
                            className="w-full h-full object-cover"
                            onError={() => toast.error('Falha ao carregar imagem — verifique a URL')}
                          />
                        : <ImageIcon className="h-6 w-6 text-muted-foreground/40" />;
                    })()}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading} className="gap-2 w-full">
                      {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                      {uploading ? 'Enviando...' : 'Enviar imagem'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setGalleryOpen(true)}
                      disabled={uploading}
                      className="gap-2 w-full"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Escolher da galeria
                    </Button>
                    <Input
                      placeholder="ou cole uma URL"
                      value={editing.image_url || ''}
                      onChange={(e) => setEditing({ ...editing, image_url: e.target.value || null })}
                      className="text-xs h-8"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Título</Label>
                  <Input value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Texto do botão (CTA)</Label>
                  <Input value={editing.cta_text || ''} onChange={(e) => setEditing({ ...editing, cta_text: e.target.value })} placeholder="Saiba mais" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Subtítulo</Label>
                <Input value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </div>

              {(editing.type === 'category_banner' || editing.type === 'column_banner') && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold flex items-center gap-1">
                    <LayoutGrid className="h-3 w-3" /> Categoria de destino
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'imei', label: '📱 IMEI', link: '/services?cat=imei' },
                      { key: 'file', label: '🖥️ Servidor', link: '/services?cat=file' },
                      { key: 'tools', label: '🔧 Ferramentas', link: '/services?cat=tools' },
                    ].map(c => {
                      const active = editing.link === c.link;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setEditing({ ...editing, link: c.link })}
                          className={`py-2 rounded-lg text-xs font-medium transition-all ${
                            active ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                          }`}
                        >
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    Múltiplos banners ativos na mesma categoria viram um carrossel automático na landing.
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Link de destino</Label>
                <Input value={editing.link || ''} onChange={(e) => setEditing({ ...editing, link: e.target.value })} placeholder="/services ou https://..." />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">URL do ícone (opcional)</Label>
                <Input value={editing.icon_url || ''} onChange={(e) => setEditing({ ...editing, icon_url: e.target.value || null })} placeholder="128×128 PNG transparente" />
              </div>

              {/* Color */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Cor de destaque</Label>
                <div className="flex gap-2">
                  {COLORS.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setEditing({ ...editing, accent_color: c.value })}
                      className={`h-8 w-8 rounded-full ${c.bg} transition-all ${
                        editing.accent_color === c.value ? 'ring-2 ring-offset-2 ring-offset-background ring-foreground scale-110' : 'opacity-60 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Audience */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold flex items-center gap-1"><Users className="h-3 w-3" /> Público-alvo</Label>
                <div className="grid grid-cols-3 gap-2">
                  {AUDIENCES.map(a => (
                    <button
                      key={a.value}
                      type="button"
                      onClick={() => setEditing({ ...editing, target_audience: a.value })}
                      className={`py-2 rounded-lg text-xs font-medium transition-all ${
                        editing.target_audience === a.value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Schedule */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center gap-1"><Calendar className="h-3 w-3" /> Início</Label>
                  <Input
                    type="datetime-local"
                    value={editing.start_date ? editing.start_date.slice(0, 16) : ''}
                    onChange={(e) => setEditing({ ...editing, start_date: e.target.value ? new Date(e.target.value).toISOString() : null })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold flex items-center gap-1"><Calendar className="h-3 w-3" /> Fim</Label>
                  <Input
                    type="datetime-local"
                    value={editing.end_date ? editing.end_date.slice(0, 16) : ''}
                    onChange={(e) => setEditing({ ...editing, end_date: e.target.value ? new Date(e.target.value).toISOString() : null })}
                  />
                </div>
              </div>

              {/* Enabled */}
              <div className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                <div>
                  <p className="text-sm font-medium">Banner ativo</p>
                  <p className="text-[10px] text-muted-foreground">Visível para os usuários no site</p>
                </div>
                <Switch checked={editing.enabled || false} onCheckedChange={(v) => setEditing({ ...editing, enabled: v })} />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setEditing(null)}>
              <X className="h-4 w-4" /> Cancelar
            </Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {saving ? 'Salvando...' : 'Salvar Banner'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BannerGalleryDialog
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        currentUrl={editing?.image_url || null}
        onSelect={(url) => setEditing(prev => prev ? { ...prev, image_url: url } : prev)}
      />
    </div>
  );
};
