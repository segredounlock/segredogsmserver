import { useState, useMemo, useRef } from 'react';
import { formatDateBR } from '@/shared/lib/brazil-time';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Badge } from '@/shared/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { Input } from '@/shared/components/ui/input';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar';
import { ProfileAvatar } from '@/shared/components/ProfileAvatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog';
import { Label } from '@/shared/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import {
  Search, Users, Eye, Shield, Wallet, Package, UserCog, DollarSign, TrendingUp, TrendingDown,
  Crown, ChevronLeft, ChevronRight, ArrowUpDown, Mail, Calendar, Hash, Phone,
  MoreVertical, Pencil, Trash2, UserPlus, RotateCcw, Clock, UserCheck, Camera, AlertTriangle,
} from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { toast } from 'sonner';
import { useLanguage } from '@/shared/i18n/LanguageContext';
import { VerificationBadge, BADGE_CONFIG, BadgeType } from '@/shared/components/VerificationBadge';
import { Star } from 'lucide-react';

const ITEMS_PER_PAGE = 10;

const roleBadgeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; color: string }> = {
  admin: { label: 'Super Admin', variant: 'destructive', color: 'text-red-400' },
  reseller: { label: 'Revendedor', variant: 'default', color: 'text-amber-400' },
  user: { label: 'Viewer', variant: 'secondary', color: 'text-muted-foreground' },
};

export const AdminCustomers = () => {
  const { user: currentUser } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [phoneFilter, setPhoneFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'orders' | 'balance'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState<'credit' | 'debit'>('credit');
  const [balanceDesc, setBalanceDesc] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{ id: string; name: string } | null>(null);

  // ── Queries ──
  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['admin', 'customers'],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: balances = [] } = useQuery({
    queryKey: ['admin', 'balances'],
    queryFn: async () => {
      const { data, error } = await supabase.from('user_balances').select('*');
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

  const { data: userOrders = [] } = useQuery({
    queryKey: ['admin', 'user-orders', selectedUser],
    queryFn: async () => {
      if (!selectedUser) return [];
      const { data, error } = await supabase.from('orders').select('*').eq('user_id', selectedUser).order('created_at', { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!selectedUser,
  });

  const { data: userTransactions = [] } = useQuery({
    queryKey: ['admin', 'user-transactions', selectedUser],
    queryFn: async () => {
      if (!selectedUser) return [];
      const { data, error } = await supabase.from('balance_transactions').select('*').eq('user_id', selectedUser).order('created_at', { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!selectedUser,
  });

  // ── Mutations ──
  const changeRoleMutation = useMutation({
    mutationFn: async ({ userId, newRole }: { userId: string; newRole: string }) => {
      await supabase.from('user_roles').delete().eq('user_id', userId);
      const { error } = await supabase.from('user_roles').insert({ user_id: userId, role: newRole as any });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'roles'] });
      toast.success('Função alterada com sucesso');
    },
    onError: (err: any) => toast.error('Erro ao alterar função: ' + err.message),
  });

  const changeBadgeMutation = useMutation({
    mutationFn: async ({ userId, badge }: { userId: string; badge: string | null }) => {
      const { error } = await supabase.from('profiles').update({ badge } as any).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Selo alterado com sucesso');
    },
    onError: (err: any) => toast.error('Erro ao alterar selo: ' + err.message),
  });

  const adjustBalanceMutation = useMutation({
    mutationFn: async ({ userId, amount, type, description }: { userId: string; amount: number; type: string; description: string }) => {
      const { data, error } = await supabase.rpc('adjust_balance', {
        p_user_id: userId, p_amount: amount, p_type: type,
        p_description: description || `${type === 'credit' ? 'Crédito' : 'Débito'} manual pelo admin`,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'balances'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'user-transactions', selectedUser] });
      setBalanceAmount('');
      setBalanceDesc('');
      toast.success(`Saldo atualizado! Novo saldo: R$ ${Number(data.balance_after).toFixed(2)}`);
    },
    onError: (err: any) => toast.error('Erro: ' + err.message),
  });

  const updateProfileMutation = useMutation({
    mutationFn: async ({ userId, data }: { userId: string; data: Record<string, any> }) => {
      const { error } = await supabase.from('profiles').update(data).eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Perfil atualizado');
    },
    onError: (err: any) => toast.error('Erro: ' + err.message),
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: async ({ userId, file }: { userId: string; file: File }) => {
      const ext = file.name.split('.').pop();
      const path = `${userId}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
      const avatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
      const { error: updateError } = await supabase.from('profiles')
        .update({ avatar_url: avatarUrl } as any)
        .eq('user_id', userId);
      if (updateError) throw updateError;
      return avatarUrl;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      toast.success('Foto de perfil atualizada');
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      // Delete dependent rows first (no cascade defined)
      await supabase.from('user_roles').delete().eq('user_id', userId);
      await supabase.from('user_balances').delete().eq('user_id', userId);
      await supabase.from('favorite_services').delete().eq('user_id', userId);
      const { error } = await supabase.from('profiles').delete().eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'customers'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'balances'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'roles'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'customer-order-counts'] });
      setUserToDelete(null);
      toast.success('Usuário excluído com sucesso');
    },
    onError: (err: any) => toast.error('Erro ao excluir usuário: ' + err.message),
  });

  // ── Helpers ──
  const getRoles = (userId: string) => roles.filter((r) => r.user_id === userId).map((r) => r.role);
  const getBalance = (userId: string) => balances.find((b) => b.user_id === userId)?.balance || 0;

  // ── Filtering, Sorting, Pagination ──
  const processedProfiles = useMemo(() => {
    let list = [...profiles];

    if (search) {
      const s = search.toLowerCase();
      list = list.filter(p => p.display_name?.toLowerCase().includes(s) || p.email?.toLowerCase().includes(s));
    }
    if (emailFilter) {
      list = list.filter(p => p.email?.toLowerCase().includes(emailFilter.toLowerCase()));
    }
    if (phoneFilter) {
      list = list.filter(p => (p as any).phone?.includes(phoneFilter));
    }
    if (nameFilter) {
      list = list.filter(p => p.display_name?.toLowerCase().includes(nameFilter.toLowerCase()));
    }
    if (filterRole !== 'all') {
      list = list.filter(p => getRoles(p.user_id).includes(filterRole as any));
    }

    list.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'name': cmp = (a.display_name || '').localeCompare(b.display_name || ''); break;
        case 'date': cmp = new Date(a.created_at).getTime() - new Date(b.created_at).getTime(); break;
        case 'orders': cmp = ((orderCounts as any)[a.user_id] || 0) - ((orderCounts as any)[b.user_id] || 0); break;
        case 'balance': cmp = getBalance(a.user_id) - getBalance(b.user_id); break;
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });

    return list;
  }, [profiles, search, emailFilter, phoneFilter, nameFilter, filterRole, sortBy, sortDir, roles, orderCounts, balances]);

  const totalPages = Math.ceil(processedProfiles.length / ITEMS_PER_PAGE);
  const paginatedProfiles = processedProfiles.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const selectedProfile = profiles.find((p) => p.user_id === selectedUser);
  const selectedRoles = selectedUser ? getRoles(selectedUser) : [];
  const selectedBalance = selectedUser ? getBalance(selectedUser) : 0;

  const handleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
  };

  const handleAdjustBalance = () => {
    const amount = parseFloat(balanceAmount);
    if (!selectedUser || isNaN(amount) || amount <= 0) {
      toast.error('Valor inválido');
      return;
    }
    adjustBalanceMutation.mutate({ userId: selectedUser, amount, type: balanceType, description: balanceDesc });
  };

  const resetFilters = () => {
    setSearch(''); setEmailFilter(''); setPhoneFilter(''); setNameFilter('');
    setFilterRole('all'); setPage(1);
  };

  // ── Stats ──
  const totalBalance = balances.reduce((s, b) => s + Number(b.balance), 0);
  const adminCount = roles.filter(r => r.role === 'admin').length;
  const resellerCount = roles.filter(r => r.role === 'reseller').length;

  // Recently added (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentlyAdded = profiles.filter(p => new Date(p.created_at) > thirtyDaysAgo).length;

  const startItem = (page - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(page * ITEMS_PER_PAGE, processedProfiles.length);

  const hasActiveFilters = !!(search || filterRole !== 'all');
  const totalOrders = Object.values(orderCounts as Record<string, number>).reduce((s, n) => s + n, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Gestão de Usuários</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie usuários, saldos, funções e selos</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-0 bg-card/80 relative overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <div className="h-7 w-7 rounded-lg bg-primary/15 flex items-center justify-center">
                <Users className="h-3.5 w-3.5 text-primary" />
              </div>
              Total Usuários
            </div>
            <p className="text-2xl md:text-3xl font-bold">{profiles.length.toLocaleString('pt-BR')}</p>
            {recentlyAdded > 0 && (
              <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> +{recentlyAdded} em 30 dias
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <div className="h-7 w-7 rounded-lg bg-red-500/15 flex items-center justify-center">
                <Shield className="h-3.5 w-3.5 text-red-400" />
              </div>
              Admins / Revend.
            </div>
            <p className="text-2xl md:text-3xl font-bold">
              {adminCount}
              <span className="text-muted-foreground/60 mx-1.5 text-xl">/</span>
              <span className="text-amber-400">{resellerCount}</span>
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">Equipe & parceiros</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <div className="h-7 w-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
              </div>
              Saldo Total
            </div>
            <p className="text-2xl md:text-3xl font-bold font-mono text-emerald-400">
              R$ {totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">Saldo da plataforma</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
              <div className="h-7 w-7 rounded-lg bg-amber-500/15 flex items-center justify-center">
                <Package className="h-3.5 w-3.5 text-amber-400" />
              </div>
              Pedidos Totais
            </div>
            <p className="text-2xl md:text-3xl font-bold">{totalOrders.toLocaleString('pt-BR')}</p>
            <p className="text-[11px] text-muted-foreground mt-1">Acumulado geral</p>
          </CardContent>
        </Card>
      </div>

      {/* Search + Sort + Filters */}
      <Card className="border-0 bg-card/80">
        <CardContent className="p-3 md:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, email ou telefone..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="bg-muted/50 border-border/50 pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select value={`${sortBy}:${sortDir}`} onValueChange={(v) => {
                const [col, dir] = v.split(':') as [typeof sortBy, typeof sortDir];
                setSortBy(col); setSortDir(dir);
              }}>
                <SelectTrigger className="bg-muted/50 border-border/50 flex-1 sm:w-[200px] sm:flex-none">
                  <ArrowUpDown className="h-3.5 w-3.5 mr-1 text-muted-foreground" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date:desc">Mais recentes</SelectItem>
                  <SelectItem value="date:asc">Mais antigos</SelectItem>
                  <SelectItem value="name:asc">Nome A-Z</SelectItem>
                  <SelectItem value="name:desc">Nome Z-A</SelectItem>
                  <SelectItem value="balance:desc">Maior saldo</SelectItem>
                  <SelectItem value="balance:asc">Menor saldo</SelectItem>
                  <SelectItem value="orders:desc">Mais pedidos</SelectItem>
                  <SelectItem value="orders:asc">Menos pedidos</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant={showFilters || filterRole !== 'all' ? 'default' : 'outline'}
                size="sm"
                className="gap-1.5 shrink-0"
                onClick={() => setShowFilters(s => !s)}
              >
                <UserCog className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Filtros</span>
                {filterRole !== 'all' && <Badge variant="secondary" className="h-4 px-1 text-[10px]">1</Badge>}
              </Button>
            </div>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-border/30">
              <div>
                <Label className="text-[11px] font-semibold mb-1 block text-muted-foreground">Função</Label>
                <Select value={filterRole} onValueChange={(v) => { setFilterRole(v); setPage(1); }}>
                  <SelectTrigger className="bg-muted/50 border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as funções</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="reseller">Revendedor</SelectItem>
                    <SelectItem value="user">Usuário</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-muted-foreground">
                {processedProfiles.length} resultado{processedProfiles.length !== 1 ? 's' : ''} encontrado{processedProfiles.length !== 1 ? 's' : ''}
              </p>
              <Button variant="ghost" size="sm" className="gap-1.5 h-7 text-xs text-muted-foreground" onClick={resetFilters}>
                <RotateCcw className="h-3 w-3" /> Limpar
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* User cards grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : paginatedProfiles.length === 0 ? (
        <Card className="border-0 bg-card/80">
          <CardContent className="p-12 text-center">
            <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">Nenhum usuário encontrado.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {paginatedProfiles.map((profile) => {
            const userRoles = getRoles(profile.user_id);
            const primaryRole = userRoles[0] || 'user';
            const roleConfig = roleBadgeMap[primaryRole] || roleBadgeMap.user;
            const userBalance = getBalance(profile.user_id);
            const userOrderCount = (orderCounts as any)[profile.user_id] || 0;
            const isAdmin = primaryRole === 'admin';
            const isReseller = primaryRole === 'reseller';

            return (
              <Card
                key={profile.id}
                className="border border-border/40 bg-card/80 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer group"
                onClick={() => setSelectedUser(profile.user_id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <ProfileAvatar
                      src={(profile as any).avatar_url}
                      fallback={(profile.display_name || 'U').slice(0, 1).toUpperCase()}
                      className="h-11 w-11 shrink-0 ring-2 ring-border/30"
                      fallbackClassName="bg-muted text-muted-foreground text-sm font-bold"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-sm truncate flex items-center gap-1.5">
                            {profile.display_name || 'Sem nome'}
                            <VerificationBadge badge={(profile as any).badge as BadgeType} size="sm" />
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{profile.email || '—'}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-mono font-bold text-sm text-emerald-400">
                            R$ {Number(userBalance).toFixed(2)}
                          </p>
                          <p className="text-[11px] text-muted-foreground flex items-center justify-end gap-1">
                            <Package className="h-3 w-3" /> {userOrderCount} ped.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 h-5 gap-1 border-0 ${
                              isAdmin ? 'bg-red-500/15 text-red-400'
                              : isReseller ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-muted/60 text-muted-foreground'
                            }`}
                          >
                            {isAdmin ? <Crown className="h-2.5 w-2.5" /> : <UserCheck className="h-2.5 w-2.5" />}
                            {roleConfig.label}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground/70 truncate">
                            · {formatDateBR(profile.created_at)}
                          </span>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 -mr-1 opacity-60 group-hover:opacity-100">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenuItem onClick={() => setSelectedUser(profile.user_id)}>
                              <Eye className="h-4 w-4 mr-2" /> Ver detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSelectedUser(profile.user_id)}>
                              <Wallet className="h-4 w-4 mr-2" /> Ajustar saldo
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSelectedUser(profile.user_id)}>
                              <UserCog className="h-4 w-4 mr-2" /> Mudar função
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setSelectedUser(profile.user_id)}>
                              <Star className="h-4 w-4 mr-2" /> Trocar selo
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-400 focus:text-red-400 focus:bg-red-500/10"
                              disabled={profile.user_id === currentUser?.id}
                              onClick={() => setUserToDelete({
                                id: profile.user_id,
                                name: profile.display_name || profile.email || 'usuário',
                              })}
                            >
                              <Trash2 className="h-4 w-4 mr-2" /> Excluir usuário
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <p className="text-xs text-muted-foreground">
            Mostrando <span className="font-semibold text-foreground">{startItem}</span> a <span className="font-semibold text-foreground">{endItem}</span> de <span className="font-semibold text-foreground">{processedProfiles.length}</span> resultados
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="h-8 gap-1" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="h-3.5 w-3.5" /> Anterior
            </Button>
            <div className="px-3 text-xs text-muted-foreground">
              Página <span className="font-semibold text-foreground">{page}</span> de <span className="font-semibold text-foreground">{totalPages}</span>
            </div>
            <Button variant="outline" size="sm" className="h-8 gap-1" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
              Próxima <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* ── User Detail Dialog ── */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="relative group">
                <ProfileAvatar
                  src={(selectedProfile as any)?.avatar_url}
                  fallback={(selectedProfile?.display_name || 'U').slice(0, 1).toUpperCase()}
                  className="h-14 w-14"
                  fallbackClassName="bg-muted text-muted-foreground text-xl font-bold"
                />
                <button
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*,video/mp4,image/gif';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file && selectedUser) {
                        uploadAvatarMutation.mutate({ userId: selectedUser, file });
                      }
                    };
                    input.click();
                  }}
                >
                  <Camera className="h-5 w-5 text-white" />
                </button>
              </div>
              <div>
                <p className="text-lg flex items-center gap-1.5">
                  {selectedProfile?.display_name || 'Usuário'}
                  <VerificationBadge badge={(selectedProfile as any)?.badge as BadgeType} size="md" />
                </p>
                <p className="text-sm text-muted-foreground font-normal">{selectedProfile?.email}</p>
              </div>
            </DialogTitle>
          </DialogHeader>

          {selectedProfile && (
            <Tabs defaultValue="info" className="mt-2">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="info" className="text-xs">Perfil</TabsTrigger>
                <TabsTrigger value="badge" className="text-xs">Selo</TabsTrigger>
                <TabsTrigger value="balance" className="text-xs">Saldo</TabsTrigger>
                <TabsTrigger value="orders" className="text-xs">Pedidos</TabsTrigger>
                <TabsTrigger value="role" className="text-xs">Função</TabsTrigger>
              </TabsList>

              {/* ── Info Tab ── */}
              <TabsContent value="info" className="space-y-4 mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Hash className="h-3 w-3" /> ID</Label>
                    <p className="text-sm font-mono bg-muted/50 rounded-lg px-3 py-2 break-all">{selectedProfile.user_id}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> Email</Label>
                    <p className="text-sm bg-muted/50 rounded-lg px-3 py-2">{selectedProfile.email}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Telefone</Label>
                    <Input
                      defaultValue={(selectedProfile as any).phone || ''}
                      placeholder="Adicionar telefone"
                      className="bg-muted/50 border-0"
                      onBlur={(e) => {
                        const val = e.target.value;
                        if (val !== ((selectedProfile as any).phone || '')) {
                          updateProfileMutation.mutate({ userId: selectedProfile.user_id, data: { phone: val || null } });
                        }
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> Cadastro</Label>
                    <p className="text-sm bg-muted/50 rounded-lg px-3 py-2">{formatDateBR(selectedProfile.created_at)}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Wallet className="h-3 w-3" /> Saldo Atual</Label>
                    <p className="text-sm font-mono font-bold text-emerald-400 bg-muted/50 rounded-lg px-3 py-2">R$ {Number(selectedBalance).toFixed(2)}</p>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground flex items-center gap-1"><Package className="h-3 w-3" /> Total Pedidos</Label>
                    <p className="text-sm bg-muted/50 rounded-lg px-3 py-2">{(orderCounts as any)[selectedUser!] || 0}</p>
                  </div>
                </div>
              </TabsContent>

              {/* ── Badge Tab ── */}
              <TabsContent value="badge" className="space-y-4 mt-4">
                <Card className="border border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Star className="h-4 w-4 text-primary" />
                      Selo de Verificação
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Selo atual</Label>
                      <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
                        {(selectedProfile as any)?.badge ? (
                          <>
                            <VerificationBadge badge={(selectedProfile as any).badge as BadgeType} size="md" />
                            <span className="text-sm font-medium">{BADGE_CONFIG[(selectedProfile as any).badge as keyof typeof BADGE_CONFIG]?.label || 'Nenhum'}</span>
                          </>
                        ) : (
                          <span className="text-sm text-muted-foreground">Nenhum selo atribuído</span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Escolher selo</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant={(selectedProfile as any)?.badge === null || !(selectedProfile as any)?.badge ? 'default' : 'outline'}
                          className="text-sm justify-start gap-2"
                          disabled={changeBadgeMutation.isPending}
                          onClick={() => changeBadgeMutation.mutate({ userId: selectedUser!, badge: null })}
                        >
                          ❌ Nenhum
                        </Button>
                        {(Object.entries(BADGE_CONFIG) as [string, typeof BADGE_CONFIG[keyof typeof BADGE_CONFIG]][]).map(([key, config]) => {
                          const isActive = (selectedProfile as any)?.badge === key;
                          return (
                            <Button
                              key={key}
                              variant={isActive ? 'default' : 'outline'}
                              className={`text-sm justify-start gap-2 ${isActive ? '' : 'opacity-70'}`}
                              disabled={changeBadgeMutation.isPending}
                              onClick={() => changeBadgeMutation.mutate({ userId: selectedUser!, badge: key })}
                            >
                              <VerificationBadge badge={key as BadgeType} size="sm" animate={false} />
                              {config.label}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── Balance Tab ── */}
              <TabsContent value="balance" className="space-y-4 mt-4">
                <Card className="border border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-emerald-400" />
                      Ajustar Saldo
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-muted/30">
                      <span className="text-sm text-muted-foreground">Saldo atual:</span>
                      <span className="text-lg font-mono font-bold text-emerald-400">R$ {Number(selectedBalance).toFixed(2)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Tipo</Label>
                        <Select value={balanceType} onValueChange={(v) => setBalanceType(v as 'credit' | 'debit')}>
                          <SelectTrigger className="bg-muted/50 border-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="credit">
                              <span className="flex items-center gap-1.5"><TrendingUp className="h-3 w-3 text-emerald-400" /> Crédito</span>
                            </SelectItem>
                            <SelectItem value="debit">
                              <span className="flex items-center gap-1.5"><TrendingDown className="h-3 w-3 text-red-400" /> Débito</span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Valor (R$)</Label>
                        <Input type="number" step="0.01" min="0.01" placeholder="0.00" value={balanceAmount} onChange={(e) => setBalanceAmount(e.target.value)} className="bg-muted/50 border-0 font-mono" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Descrição (opcional)</Label>
                      <Textarea placeholder="Ex: Bônus de boas-vindas" value={balanceDesc} onChange={(e) => setBalanceDesc(e.target.value)} className="bg-muted/50 border-0 resize-none" rows={2} />
                    </div>
                    <Button onClick={handleAdjustBalance} disabled={adjustBalanceMutation.isPending} className="w-full">
                      {adjustBalanceMutation.isPending ? 'Processando...' : `Aplicar ${balanceType === 'credit' ? 'Crédito' : 'Débito'}`}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Últimas Movimentações</CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {userTransactions.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-6">Sem movimentações</p>
                    ) : (
                      <div className="divide-y divide-border/50">
                        {userTransactions.map((tx) => (
                          <div key={tx.id} className="flex items-center justify-between px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${tx.type === 'credit' ? 'bg-emerald-500/15' : 'bg-red-500/15'}`}>
                                {tx.type === 'credit' ? <TrendingUp className="h-4 w-4 text-emerald-400" /> : <TrendingDown className="h-4 w-4 text-red-400" />}
                              </div>
                              <div>
                                <p className="text-sm font-medium">{tx.description || (tx.type === 'credit' ? 'Crédito' : 'Débito')}</p>
                                <p className="text-xs text-muted-foreground">{formatDateBR(tx.created_at)}</p>
                              </div>
                            </div>
                            <span className={`font-mono font-bold text-sm ${tx.type === 'credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                              {tx.type === 'credit' ? '+' : '-'}R$ {Number(tx.amount).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── Orders Tab ── */}
              <TabsContent value="orders" className="mt-4">
                <Card className="border border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Package className="h-4 w-4 text-amber-400" />
                      Pedidos Recentes ({(orderCounts as any)[selectedUser!] || 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    {userOrders.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-6">Nenhum pedido</p>
                    ) : (
                      <div className="divide-y divide-border/50">
                        {userOrders.map((order) => (
                          <div key={order.id} className="px-4 py-3 space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium truncate flex-1">{order.service_name}</p>
                              <Badge
                                variant={order.status === 'completed' ? 'default' : order.status === 'pending' ? 'secondary' : 'destructive'}
                                className="text-xs ml-2 shrink-0"
                              >
                                {order.status === 'completed' ? 'Concluído' : order.status === 'pending' ? 'Pendente' : order.status === 'processing' ? 'Processando' : order.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              {order.imei && <span>IMEI: {order.imei}</span>}
                              <span>{formatDateBR(order.created_at)}</span>
                            </div>
                            {order.result && (
                              <p className="text-xs bg-muted/30 rounded-lg px-3 py-2 mt-1 font-mono break-all">{order.result}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── Role Tab ── */}
              <TabsContent value="role" className="space-y-4 mt-4">
                <Card className="border border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <UserCog className="h-4 w-4 text-purple-400" />
                      Atribuir Funções
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-xs">Função atual</Label>
                      <div className="flex gap-2">
                        {selectedRoles.map(r => {
                          const cfg = roleBadgeMap[r] || roleBadgeMap.user;
                          return <Badge key={r} variant={cfg.variant}>{cfg.label}</Badge>;
                        })}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Nova função</Label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['user', 'reseller', 'admin'] as const).map((role) => {
                          const cfg = roleBadgeMap[role];
                          const isCurrentRole = selectedRoles.includes(role);
                          const isSelf = selectedUser === currentUser?.id;
                          return (
                            <Button
                              key={role}
                              variant={isCurrentRole ? 'default' : 'outline'}
                              className={`text-sm ${isCurrentRole ? '' : 'opacity-70'}`}
                              disabled={isCurrentRole || (isSelf && role !== 'admin') || changeRoleMutation.isPending}
                              onClick={() => changeRoleMutation.mutate({ userId: selectedUser!, newRole: role })}
                            >
                              {cfg.label}
                            </Button>
                          );
                        })}
                      </div>
                      {selectedUser === currentUser?.id && (
                        <p className="text-xs text-amber-400 mt-2">⚠️ Você não pode rebaixar sua própria função.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Delete confirmation ── */}
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-full bg-red-500/15 flex items-center justify-center">
                <AlertTriangle className="h-5 w-5 text-red-400" />
              </div>
              Excluir usuário?
            </AlertDialogTitle>
            <AlertDialogDescription className="pt-2">
              Tem certeza que deseja excluir <span className="font-semibold text-foreground">{userToDelete?.name}</span>?
              <br />
              Esta ação <span className="font-semibold text-red-400">não pode ser desfeita</span>. O perfil, saldo, funções e favoritos serão removidos permanentemente.
              <br />
              <span className="text-xs text-muted-foreground/80 block mt-2">
                Os pedidos e transações antigas serão preservados para fins de auditoria.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteUserMutation.isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-500 hover:bg-red-600 text-white"
              disabled={deleteUserMutation.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (userToDelete) deleteUserMutation.mutate(userToDelete.id);
              }}
            >
              {deleteUserMutation.isPending ? 'Excluindo...' : 'Sim, excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
