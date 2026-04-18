import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toast } from 'sonner';

export interface FavoriteService {
  id: string;
  user_id: string;
  service_external_id: string;
  service_name: string;
  service_type: string;
  credit: number | null;
  extra_data: any;
  created_at: string;
}

export function useFavorites() {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favorites', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('favorite_services')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as FavoriteService[];
    },
    enabled: !!user,
  });

  const addFavorite = useMutation({
    mutationFn: async (service: { external_id: string; name: string; service_type: string; credit: number | null; extra_data: any }) => {
      const { error } = await supabase.from('favorite_services').insert({
        user_id: user!.id,
        service_external_id: service.external_id,
        service_name: service.name,
        service_type: service.service_type,
        credit: service.credit,
        extra_data: service.extra_data,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['favorites'] });
      toast.success('Adicionado aos favoritos ⭐');
    },
    onError: () => toast.error('Erro ao favoritar'),
  });

  const removeFavorite = useMutation({
    mutationFn: async (serviceExternalId: string) => {
      const { error } = await supabase
        .from('favorite_services')
        .delete()
        .eq('user_id', user!.id)
        .eq('service_external_id', serviceExternalId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['favorites'] });
      toast.success('Removido dos favoritos');
    },
    onError: () => toast.error('Erro ao remover favorito'),
  });

  const isFavorite = (externalId: string) => favorites.some(f => f.service_external_id === externalId);

  const toggleFavorite = (service: { external_id: string; name: string; service_type: string; credit: number | null; extra_data: any }) => {
    if (isFavorite(service.external_id)) {
      removeFavorite.mutate(service.external_id);
    } else {
      addFavorite.mutate(service);
    }
  };

  return { favorites, isLoading, isFavorite, toggleFavorite, addFavorite, removeFavorite };
}
