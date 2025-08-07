'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { AccountProvider } from '@/contexts/account-context';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { SidebarContent } from '@/components/sidebar-content';
import { Loader2 } from 'lucide-react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Si no está cargando y no hay usuario, redirige al login.
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Mientras se verifica el estado de autenticación, muestra un loader.
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Si no hay usuario después de cargar, no renderiza nada para evitar un parpadeo
  // antes de que la redirección del useEffect surta efecto.
  if (!user) {
    return null;
  }

  // Si hay un usuario, renderiza el layout de la aplicación.
  return (
    <AccountProvider>
      <SidebarProvider>
        <Sidebar>
          <SidebarContent />
        </Sidebar>
        <SidebarInset>
            <div className="p-4">
              <SidebarTrigger />
            </div>
            {children}
        </SidebarInset>
      </SidebarProvider>
    </AccountProvider>
  );
}
