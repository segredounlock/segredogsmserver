import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/layout/DashboardLayout';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';
import { Heart, Smartphone, Star, Loader2 } from 'lucide-react';
import { useFavorites } from '@/features/services/hooks/useFavorites';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { InfoCard } from '@/shared/components/ui/info-card';

const USD_TO_BRL = 5.0;

const Favorites = () => {
  const { favorites, isLoading, removeFavorite } = useFavorites();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleOrder = (fav: typeof favorites[0]) => {
    const params = new URLSearchParams({
      serviceId: fav.service_external_id,
      serviceName: fav.service_name,
      credit: String(fav.credit || '0'),
      time: fav.extra_data?.TIME || fav.extra_data?.DELIVERYTIME || '',
      type: fav.service_type,
    });
    navigate(`/place-order?${params.toString()}`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-5 md:space-y-8">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl flex items-center gap-2">
            <Heart className="h-6 w-6 text-pink-500" />
            Favoritos
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Seus serviços favoritos para acesso rápido
          </p>
        </div>

        <InfoCard
          title="Acesso Rápido"
          color="red"
          lines={[
            '⭐ Favorite serviços na página de <strong>Loja</strong> clicando no ícone de coração.',
            '🚀 Aqui você pede serviços com apenas um clique!',
          ]}
        />

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : favorites.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="flex flex-col items-center gap-4 py-12">
              <div className="h-16 w-16 rounded-full bg-pink-500/10 flex items-center justify-center">
                <Star className="h-8 w-8 text-pink-500" />
              </div>
              <div className="text-center">
                <p className="font-medium">Nenhum favorito ainda</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Vá até a Loja e favorite os serviços que você mais usa!
                </p>
              </div>
              <Button onClick={() => navigate('/services')} className="gap-2">
                <Smartphone className="h-4 w-4" /> Ir para Loja
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {favorites.map((fav) => {
              const usd = (fav.credit ?? 0).toFixed(2);
              const brl = ((fav.credit ?? 0) * USD_TO_BRL).toFixed(2);
              const deliveryTime = fav.extra_data?.TIME || fav.extra_data?.DELIVERYTIME || '';
              return (
                <Card key={fav.id} className="border-0 shadow-sm">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => removeFavorite.mutate(fav.service_external_id)}
                        className="mt-0.5 shrink-0"
                      >
                        <Heart className="h-5 w-5 text-pink-500 fill-pink-500" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium leading-snug break-words">{fav.service_name}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {deliveryTime && (
                            <span className="text-[11px] text-muted-foreground">{deliveryTime}</span>
                          )}
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0">
                            {fav.service_type.toUpperCase()}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pl-8">
                      <div>
                        <span className="text-sm font-bold text-primary">$ {usd} USD</span>
                        <span className="text-[11px] text-muted-foreground ml-2">R$ {brl} BRL</span>
                      </div>
                      <Button size="sm" onClick={() => handleOrder(fav)} className="text-xs h-8 px-4">
                        Pedir Agora
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Favorites;
