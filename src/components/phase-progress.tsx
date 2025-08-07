'use client';

import { TradingAccount } from '@/lib/types';
import { Progress } from './ui/progress';
import { Button } from './ui/button';
import { useAccounts } from '@/hooks/use-accounts';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, Trophy } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function PhaseProgress({ account }: { account: TradingAccount }) {
  const { updateAccountStatus } = useAccounts();
  const { toast } = useToast();
  
  const profit = account.currentBalance - account.initialCapital;
  
  const handleUpdateStatus = (newStatus: "Phase2" | "Phase3" | "Funded") => {
    updateAccountStatus(account.id, newStatus);
    toast({
        title: `¡Fase Completada!`,
        description: `¡Felicidades! Has avanzado a ${newStatus}. Tu balance ha sido reiniciado.`,
    })
  }

  if (account.status === 'Funded') {
    return (
        <div className="flex flex-col items-center justify-center text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <Trophy className="h-12 w-12 text-green-500 mb-2"/>
            <h3 className="font-semibold text-lg">¡Cuenta FonDEADa!</h3>
            <p className="text-sm text-muted-foreground">Felicidades, has pasado el desafío.</p>
        </div>
    )
  }

  const targets = {
    Phase1: account.phase1Target,
    Phase2: account.phase2Target,
    Phase3: account.phase3Target,
  }

  if (account.status !== 'Phase1' && account.status !== 'Phase2' && account.status !== 'Phase3') return null;

  const currentTargetPercentage = targets[account.status];
  const targetAmount = account.initialCapital * (currentTargetPercentage / 100);
  const progress = (profit / targetAmount) * 100;
  const isTargetMet = profit >= targetAmount;

  const getNextStatus = (): "Phase2" | "Phase3" | "Funded" => {
    if (account.status === 'Phase1') {
      return account.phases === 2 || account.phases === 3 ? 'Phase2' : 'Funded';
    }
    if (account.status === 'Phase2') {
      return account.phases === 3 ? 'Phase3' : 'Funded';
    }
    // This case would be for Phase3
    return 'Funded';
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between mb-1 text-sm">
          <span className="font-medium">Progreso {account.status}</span>
          <span className="text-muted-foreground">
            {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(profit)} / {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(targetAmount)}
          </span>
        </div>
        <Progress value={progress > 100 ? 100 : progress} />
      </div>

      {isTargetMet && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button className="w-full" variant="default">
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Completar {account.status}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>¿Estás seguro de que quieres completar la {account.status}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta acción avanzará tu cuenta a la siguiente fase y reiniciará tu balance al capital inicial. Esta acción no se puede deshacer.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleUpdateStatus(getNextStatus())}>
                        Proceder
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
