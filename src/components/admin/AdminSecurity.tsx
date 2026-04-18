import { Card, CardContent } from '@/shared/components/ui/card';
import { InfoCard } from '@/shared/components/ui/info-card';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Shield, Users, Key, Lock } from 'lucide-react';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const roleBadgeColor: Record<string, string> = {
  admin: 'bg-destructive/10 text-destructive border-destructive/20',
  user: 'bg-primary/10 text-primary border-primary/20',
  reseller: 'bg-warning/10 text-warning border-warning/20',
};

export const AdminSecurity = () => {
  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['admin', 'user_roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_roles')
        .select('*');
      if (error) throw error;
      return data;
    },
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ['admin', 'profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const adminCount = roles.filter(r => r.role === 'admin').length;
  const userCount = roles.filter(r => r.role === 'user').length;
  const resellerCount = roles.filter(r => r.role === 'reseller').length;

  const stats = [
    { icon: Shield, label: 'Admins', value: String(adminCount), color: 'hsl(var(--destructive))', bgColor: 'hsl(var(--destructive) / 0.12)' },
    { icon: Users, label: 'Usuários', value: String(userCount), color: 'hsl(var(--primary))', bgColor: 'hsl(var(--primary) / 0.12)' },
    { icon: Key, label: 'Revendedores', value: String(resellerCount), color: 'hsl(var(--stat-orange))', bgColor: 'hsl(var(--stat-orange) / 0.12)' },
    { icon: Lock, label: 'Total Perfis', value: String(profiles.length), color: 'hsl(var(--stat-teal))', bgColor: 'hsl(var(--stat-teal) / 0.12)' },
  ];

  // Merge roles with profiles
  const roleWithProfile = roles.map(r => {
    const profile = profiles.find(p => p.user_id === r.user_id);
    return { ...r, email: profile?.email || r.user_id.slice(0, 8), name: profile?.display_name || '—' };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold md:text-3xl">Segurança & RBAC</h1>
        <p className="text-sm text-muted-foreground mt-1">Controle de acesso e permissões de usuários</p>
      </div>
      <InfoCard
        title="Controle de Acesso (RBAC)"
        color="red"
        lines={[
          '🔐 <strong>Roles:</strong> Admin, Usuário e Revendedor — cada perfil com permissões distintas.',
          '🛡️ <strong>Segurança:</strong> Políticas RLS protegem dados por nível de acesso no backend.',
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: stat.bgColor }}>
                <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <h3 className="font-heading text-lg font-semibold mb-4">Roles de Usuários</h3>
          {isLoading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : roleWithProfile.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">Nenhuma role configurada.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>User ID</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleWithProfile.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-sm">{r.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs ${roleBadgeColor[r.role] || ''}`}>{r.role}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{r.user_id.slice(0, 12)}...</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
