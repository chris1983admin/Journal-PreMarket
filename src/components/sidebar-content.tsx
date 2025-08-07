
'use client';

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent as Content,
  SidebarSeparator,
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { useAccounts } from '@/hooks/use-accounts';
import { LogOut, PlusCircle, TrendingUp, DollarSign, FlaskConical, LayoutDashboard, Settings } from 'lucide-react';
import { NewAccountDialog } from './new-account-dialog';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Skeleton } from './ui/skeleton';

const AccountIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'Challenge':
      return <TrendingUp className="h-4 w-4" />;
    case 'Real':
      return <DollarSign className="h-4 w-4" />;
    case 'Demo':
      return <FlaskConical className="h-4 w-4" />;
    default:
      return null;
  }
};

export function SidebarContent() {
  const { user, logout } = useAuth();
  const { accounts, loading } = useAccounts();
  const pathname = usePathname();

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center justify-between">
            <div className="text-left">
                <h1 className="text-2xl font-bold text-primary tracking-tight">PreMarket</h1>
                <p className="text-sm text-muted-foreground">Community</p>
            </div>
        </div>
        <div className="flex items-center gap-3 mt-4">
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{user?.name}</span>
            <span className="text-xs text-muted-foreground">{user?.email}</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <Content>
        <SidebarMenu>
          {loading && (
            <>
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </>
          )}
          {!loading && accounts.map((account) => (
            <SidebarMenuItem key={account.id}>
              <Link href={`/accounts/${account.id}`} passHref>
                <SidebarMenuButton
                  isActive={pathname === `/accounts/${account.id}`}
                  className="w-full justify-start"
                >
                  <AccountIcon type={account.type} />
                  <span>{account.name}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </Content>
      <SidebarSeparator />
      <SidebarFooter>
        <NewAccountDialog>
            <SidebarMenuButton variant="ghost" className="w-full justify-start">
                <PlusCircle /> Nueva Cuenta
            </SidebarMenuButton>
        </NewAccountDialog>
        <SidebarMenu>
            <SidebarMenuItem>
                <Link href="/dashboard" passHref>
                    <SidebarMenuButton variant="ghost" className="w-full justify-start" isActive={pathname === '/dashboard'}>
                        <LayoutDashboard /> Mis Cuentas
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/settings" passHref>
                    <SidebarMenuButton variant="ghost" className="w-full justify-start" isActive={pathname === '/settings'}>
                        <Settings /> Configuración
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
             <SidebarMenuItem>
                <SidebarMenuButton variant="ghost" onClick={logout} className="w-full justify-start">
                    <LogOut /> Cerrar Sesión
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
