import { useState } from 'react';
import { InfoCard } from '@/components/ui/info-card';
import { formatDateBR } from '@/lib/brazil-time';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const AdminCustomers = () => {
  const [search, setSearch] = useState('');

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['admin', 'customers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: orderCounts = {} } = useQuery({
    queryKey: ['admin', 'customer-order-counts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('orders').select('user_id');
      if (error) throw error;
      const counts: Record<string, number> = {};
      data.forEach((o) => { counts[o.user_id] = (counts[o.user_id] || 0) + 1; });
      return counts;
    },
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['admin', 'roles'],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_roles').select('*');
      if (error) throw error;
      return data;
    },
  });

  const getRoles = (userId: string) => roles.filter((r) => r.user_id === userId).map((r) => r.role);

  const filteredProfiles = profiles.filter((p) =>
    !search ||
    p.display_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <InfoCard
        title="Clientes Cadastrados"
        color="blue"
        lines={[
          '👥 <strong>Base de clientes:</strong> Veja todos os usuários registrados, seus pedidos e roles atribuídas.',
          '🔍 <strong>Busca:</strong> Filtre por nome ou email para encontrar clientes rapidamente.',
        ]}
      />
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Buscar por nome ou email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-muted/50 border-0" />
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="h-4 w-4" />
          <span><strong className="text-foreground">{profiles.length}</strong> clientes</span>
        </div>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredProfiles.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">Nenhum cliente encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="whitespace-nowrap">Nome</TableHead>
                    <TableHead className="whitespace-nowrap">Email</TableHead>
                    <TableHead className="whitespace-nowrap">Função</TableHead>
                    <TableHead className="whitespace-nowrap">Pedidos</TableHead>
                    <TableHead className="whitespace-nowrap">Cadastro</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProfiles.map((profile) => {
                    const userRoles = getRoles(profile.user_id);
                    const count = (orderCounts as Record<string, number>)[profile.user_id] || 0;
                    return (
                      <TableRow key={profile.id}>
                        <TableCell className="font-medium whitespace-nowrap">{profile.display_name || '—'}</TableCell>
                        <TableCell className="text-sm whitespace-nowrap">{profile.email || '—'}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {userRoles.length > 0 ? (
                              userRoles.map((role) => (
                                <Badge key={role} variant={role === 'admin' ? 'default' : 'secondary'} className="text-xs">
                                  {role === 'admin' ? 'Admin' : 'Usuário'}
                                </Badge>
                              ))
                            ) : (
                              <Badge variant="secondary" className="text-xs">Usuário</Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{count}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                          {formatDateBR(profile.created_at)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
