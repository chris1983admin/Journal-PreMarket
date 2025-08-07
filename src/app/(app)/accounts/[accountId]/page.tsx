'use client';

import { useAccounts } from '@/hooks/use-accounts';
import { AccountDetails } from '@/components/account-details';
import { useParams } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function AccountPage() {
  const { accountId } = useParams();
  const { getAccountById, loading } = useAccounts();

  if (loading) {
    return <div className="p-4">Cargando detalles de la cuenta...</div>;
  }
  
  const account = getAccountById(accountId as string);

  if (!account) {
    return (
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            Cuenta no encontrada. Puede haber sido eliminada o no tienes permiso para verla.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return <AccountDetails account={account} />;
}
