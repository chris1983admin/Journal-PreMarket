'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return; // No hacer nada mientras carga
    }
    if (user) {
      router.replace('/dashboard'); // Si hay usuario, ir al dashboard
    } else {
      router.replace('/login'); // Si no hay usuario, ir al login
    }
  }, [user, loading, router]);

  // Muestra un loader mientras se determina el estado y se redirige
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
