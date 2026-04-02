import { useState, useMemo, useRef } from 'react';
import { formatDateBR } from '@/lib/brazil-time';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search, Users, Eye, Shield, Wallet, Package, UserCog, DollarSign, TrendingUp, TrendingDown,
  Crown, ChevronLeft, ChevronRight, ArrowUpDown, Mail, Calendar, Hash, Phone,
  MoreVertical, Pencil, Trash2, UserPlus, RotateCcw, Clock, UserCheck, Camera,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useLanguage } from '@/i18n/LanguageContext';
import { VerificationBadge, BADGE_CONFIG, BadgeType } from '@/components/VerificationBadge';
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
    onError: (err: any) => toast.error('Erro ao enviar foto: ' + err.message),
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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold md:text-3xl">Gestão de Usuários</h1>
          <p className="text-sm text-muted-foreground mt-1">Gerencie usuários e seus acessos</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Users className="h-4 w-4" />
                Total Usuários
              </div>
              <MoreVertical className="h-3.5 w-3.5 text-muted-foreground/50" />
            </div>
            <p className="text-3xl font-bold">{profiles.length.toLocaleString('pt-BR')}</p>
            <Users className="h-12 w-12 text-muted-foreground/10 absolute bottom-2 right-2" />
          </CardContent>
        </Card>
        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <UserCheck className="h-4 w-4" />
                Com Funções
              </div>
              <MoreVertical className="h-3.5 w-3.5 text-muted-foreground/50" />
            </div>
            <p className="text-3xl font-bold">{roles.length.toLocaleString('pt-BR')}</p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <UserPlus className="h-4 w-4" />
                Novos (30 dias)
              </div>
              <MoreVertical className="h-3.5 w-3.5 text-muted-foreground/50" />
            </div>
            <p className="text-3xl font-bold">{recentlyAdded}</p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-card/80">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-4 w-4" />
                Saldo Total
              </div>
              <MoreVertical className="h-3.5 w-3.5 text-muted-foreground/50" />
            </div>
            <p className="text-3xl font-bold font-mono">R$ {totalBalance.toFixed(0)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search & Filters */}
      <Card className="border-0 bg-card/80">
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label className="text-xs font-semibold mb-1.5 block">Buscar</Label>
              <Input placeholder="Buscar usuários..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="bg-muted/50 border-border/50" />
            </div>
            <div>
              <Label className="text-xs font-semibold mb-1.5 block">Email</Label>
              <Input placeholder="Filtrar por email" value={emailFilter} onChange={(e) => { setEmailFilter(e.target.value); setPage(1); }} className="bg-muted/50 border-border/50" />
            </div>
            <div>
              <Label className="text-xs font-semibold mb-1.5 block">Telefone</Label>
              <Input placeholder="Filtrar por telefone" value={phoneFilter} onChange={(e) => { setPhoneFilter(e.target.value); setPage(1); }} className="bg-muted/50 border-border/50" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold mb-1.5 block">Nome</Label>
              <Input placeholder="Buscar por nome" value={nameFilter} onChange={(e) => { setNameFilter(e.target.value); setPage(1); }} className="bg-muted/50 border-border/50" />
            </div>
            <div className="flex items-end gap-2">
              <Select value={filterRole} onValueChange={(v) => { setFilterRole(v); setPage(1); }}>
                <SelectTrigger className="bg-muted/50 border-border/50 flex-1">
                  <SelectValue placeholder="Filtrar função" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas funções</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="reseller">Revendedor</SelectItem>
                  <SelectItem value="user">Usuário</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="gap-1.5 shrink-0" onClick={() => setPage(1)}>
                <Search className="h-3.5 w-3.5" /> Filtrar
              </Button>
              <Button variant="ghost" size="sm" className="gap-1.5 shrink-0 text-muted-foreground" onClick={resetFilters}>
                <RotateCcw className="h-3.5 w-3.5" /> Limpar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : paginatedProfiles.length === 0 ? (
            <p className="text-muted-foreground text-center py-12">Nenhum usuário encontrado.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/30">
                    <TableHead className="font-semibold text-foreground">
                      <button onClick={() => handleSort('name')} className="flex items-center gap-1 hover:text-primary transition-colors">
                        Nome <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </TableHead>
                    <TableHead className="hidden md:table-cell font-semibold text-foreground">Email</TableHead>
                    <TableHead className="hidden lg:table-cell font-semibold text-foreground">Telefone</TableHead>
                    <TableHead className="hidden sm:table-cell font-semibold text-foreground">
                      <button onClick={() => handleSort('date')} className="flex items-center gap-1 hover:text-primary transition-colors">
                        Data Cadastro <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </TableHead>
                    <TableHead className="font-semibold text-foreground text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedProfiles.map((profile) => {
                    const userRoles = getRoles(profile.user_id);
                    const primaryRole = userRoles[0] || 'user';
                    const roleConfig = roleBadgeMap[primaryRole] || roleBadgeMap.user;
                    return (
                      <TableRow key={profile.id} className="hover:bg-muted/20 border-b border-border/20">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 shrink-0">
                              {(profile as any).avatar_url && (
                                <AvatarImage src={(profile as any).avatar_url} alt={profile.display_name || ''} />
                              )}
                              <AvatarFallback className="bg-muted text-muted-foreground text-xs font-bold">
                                {(profile.display_name || 'U').slice(0, 1).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate flex items-center gap-1.5">
                                {profile.display_name || '—'}
                                <VerificationBadge badge={(profile as any).badge as BadgeType} size="sm" />
                              </p>
                              <Badge variant={roleConfig.variant} className="text-[10px] mt-0.5 px-1.5 py-0">
                                {roleConfig.label}
                              </Badge>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground hidden md:table-cell">
                          {profile.email || '—'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground hidden lg:table-cell">
                          {(profile as any).phone || '—'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground hidden sm:table-cell whitespace-nowrap">
                          {formatDateBR(profile.created_at)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs gap-1 text-muted-foreground hover:text-foreground"
                              onClick={() => setSelectedUser(profile.user_id)}
                            >
                              <Eye className="h-3.5 w-3.5" /> View
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setSelectedUser(profile.user_id)}>
                                  <Pencil className="h-4 w-4 mr-2" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => setSelectedUser(profile.user_id)}>
                                  <UserCog className="h-4 w-4 mr-2" /> Atribuir Funções
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 0 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border/30">
              <p className="text-xs text-muted-foreground">
                Mostrando {startItem} a {endItem} de {processedProfiles.length} resultados
              </p>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="sm" className="text-xs" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                  Previous
                </Button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? 'default' : 'ghost'}
                      size="sm"
                      className={`h-8 w-8 text-xs ${page === pageNum ? 'bg-primary text-primary-foreground' : ''}`}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                <Button variant="ghost" size="sm" className="text-xs" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── User Detail Dialog ── */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <div className="relative group">
                <Avatar className="h-14 w-14">
                  {(selectedProfile as any)?.avatar_url && (
                    <AvatarImage src={(selectedProfile as any).avatar_url} alt={selectedProfile?.display_name || ''} />
                  )}
                  <AvatarFallback className="bg-muted text-muted-foreground text-xl font-bold">
                    {(selectedProfile?.display_name || 'U').slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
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
    </div>
  );
};
