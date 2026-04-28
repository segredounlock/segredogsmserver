import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/components/ui/dialog';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Badge } from '@/shared/components/ui/badge';
import { Loader2, Search, Check, Trash2, ImageIcon, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface GalleryFile {
  path: string;       // full path inside bucket, e.g. "column_banner/abc.png"
  name: string;       // file name only
  folder: string;     // top-level folder ("" if at root)
  url: string;        // public URL
  createdAt: string | null;
  size: number | null;
}

const KNOWN_FOLDERS = ['hero_carousel', 'category_banner', 'column_banner', 'banner', 'popup', 'slide'];

const FOLDER_LABELS: Record<string, string> = {
  hero_carousel: 'Hero',
  category_banner: 'Categoria',
  column_banner: 'Coluna',
  banner: 'Topo',
  popup: 'Popup',
  slide: 'Slide',
  '': 'Raiz',
};

interface Props {
  open: boolean;
  onClose: () => void;
  currentUrl?: string | null;
  onSelect: (url: string) => void;
}

export const BannerGalleryDialog = ({ open, onClose, currentUrl, onSelect }: Props) => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState<string>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data: files = [], isLoading, refetch, isFetching } = useQuery({
    queryKey: ['banner-gallery'],
    enabled: open,
    queryFn: async (): Promise<GalleryFile[]> => {
      const all: GalleryFile[] = [];

      // List root + each known subfolder
      const foldersToScan = ['', ...KNOWN_FOLDERS];

      for (const folder of foldersToScan) {
        const { data, error } = await supabase
          .storage
          .from('banners')
          .list(folder, {
            limit: 200,
            sortBy: { column: 'created_at', order: 'desc' },
          });
        if (error) continue;
        for (const item of data || []) {
          // Skip pseudo-folders (have id null) when listing root
          if (!item.name || item.name.startsWith('.')) continue;
          if (item.id === null) continue; // it's a folder placeholder
          // Filter only image files
          if (!/\.(png|jpe?g|webp|gif|avif|svg)$/i.test(item.name)) continue;
          const path = folder ? `${folder}/${item.name}` : item.name;
          const { data: pub } = supabase.storage.from('banners').getPublicUrl(path);
          all.push({
            path,
            name: item.name,
            folder,
            url: pub.publicUrl,
            createdAt: item.created_at ?? null,
            size: (item.metadata as any)?.size ?? null,
          });
        }
      }

      // Dedupe by path
      const seen = new Set<string>();
      return all.filter(f => (seen.has(f.path) ? false : (seen.add(f.path), true)));
    },
  });

  const filtered = useMemo(() => {
    return files.filter(f => {
      if (folderFilter !== 'all' && f.folder !== folderFilter) return false;
      if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [files, folderFilter, search]);

  const folderCounts = useMemo(() => {
    const map: Record<string, number> = { all: files.length };
    for (const f of files) map[f.folder] = (map[f.folder] || 0) + 1;
    return map;
  }, [files]);

  const handleConfirm = () => {
    const url = selected || currentUrl;
    if (!url) {
      toast.error('Selecione uma imagem');
      return;
    }
    onSelect(url);
    setSelected(null);
    onClose();
  };

  const handleDelete = async (file: GalleryFile, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Excluir "${file.name}" do storage?\n\nEssa ação é permanente. Banners que ainda usam essa imagem ficarão quebrados.`)) return;
    setDeleting(file.path);
    const { error } = await supabase.storage.from('banners').remove([file.path]);
    setDeleting(null);
    if (error) {
      toast.error(`Falha ao excluir: ${error.message}`);
      return;
    }
    toast.success('Imagem excluída do storage');
    if (selected === file.url) setSelected(null);
    queryClient.invalidateQueries({ queryKey: ['banner-gallery'] });
  };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-5xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" />
            Galeria de Imagens do Banner
            <Badge variant="secondary" className="ml-2 text-[10px]">
              {files.length} {files.length === 1 ? 'imagem' : 'imagens'}
            </Badge>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="ml-auto h-7 gap-1.5 text-xs"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
              Recarregar
            </Button>
          </DialogTitle>
        </DialogHeader>

        {/* Search + folder filter */}
        <div className="space-y-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome de arquivo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-8 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              variant={folderFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setFolderFilter('all')}
            >
              Todos ({folderCounts.all || 0})
            </Button>
            {KNOWN_FOLDERS.map(f => (
              <Button
                key={f}
                type="button"
                variant={folderFilter === f ? 'default' : 'outline'}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setFolderFilter(f)}
                disabled={!folderCounts[f]}
              >
                {FOLDER_LABELS[f]} ({folderCounts[f] || 0})
              </Button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto -mx-2 px-2">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">Carregando imagens do storage...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-2 text-center">
              <ImageIcon className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                {files.length === 0 ? 'Nenhuma imagem no storage ainda.' : 'Nenhuma imagem corresponde ao filtro.'}
              </p>
              {files.length === 0 && (
                <p className="text-xs text-muted-foreground/70">Faça upload de uma imagem para começar.</p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 py-1">
              {filtered.map(file => {
                const isCurrent = currentUrl === file.url;
                const isSelected = selected === file.url;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelected(file.url)}
                    className={`group relative aspect-video rounded-lg overflow-hidden border-2 transition-all bg-muted ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/40'
                        : isCurrent
                        ? 'border-emerald-500/60'
                        : 'border-border/40 hover:border-primary/40'
                    }`}
                    title={`${file.name}${file.size ? ` • ${formatSize(file.size)}` : ''}`}
                  >
                    <img
                      src={file.url}
                      alt={file.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                      }}
                    />

                    {/* Folder badge */}
                    <span className="absolute top-1 left-1 text-[9px] font-semibold bg-black/60 text-white px-1.5 py-0.5 rounded backdrop-blur-sm">
                      {FOLDER_LABELS[file.folder] || file.folder || 'Raiz'}
                    </span>

                    {/* Current/selected badge */}
                    {(isSelected || isCurrent) && (
                      <span
                        className={`absolute top-1 right-1 h-5 w-5 rounded-full flex items-center justify-center text-white ${
                          isSelected ? 'bg-primary' : 'bg-emerald-500'
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}

                    {/* Filename overlay */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-1.5">
                      <p className="text-[10px] text-white truncate text-left">{file.name}</p>
                    </div>

                    {/* Delete button (hover) */}
                    <button
                      type="button"
                      onClick={(e) => handleDelete(file, e)}
                      disabled={deleting === file.path}
                      className="absolute bottom-1 right-1 h-6 w-6 rounded-md bg-red-500/90 hover:bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center disabled:opacity-50"
                      title="Excluir do storage"
                    >
                      {deleting === file.path ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </button>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleConfirm} disabled={!selected} className="gap-2">
            <Check className="h-4 w-4" />
            Usar imagem selecionada
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
