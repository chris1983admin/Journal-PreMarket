'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { newWithdrawalSchema } from '@/lib/schemas';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useAccounts } from '@/hooks/use-accounts';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

type NewWithdrawalFormValues = z.infer<typeof newWithdrawalSchema>;

export function NewWithdrawalDialog({ accountId, children }: { accountId: string, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const { addWithdrawal } = useAccounts();
  const { toast } = useToast();

  const form = useForm<NewWithdrawalFormValues>({
    resolver: zodResolver(newWithdrawalSchema),
    defaultValues: {
      amount: 0,
    },
  });

  const onSubmit = async (data: NewWithdrawalFormValues) => {
    try {
      await addWithdrawal(accountId, data.amount);
      toast({
          title: "Retiro Registrado",
          description: `Se ha registrado el retiro y el saldo de la cuenta ha sido reiniciado.`,
      });
      setIsOpen(false);
      form.reset();
    } catch (error: any) {
       toast({
          title: "Error al Registrar Retiro",
          description: error.message || "No se pudo registrar el retiro.",
          variant: 'destructive'
      });
    }
  };

  const isSubmitting = form.formState.isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Nuevo Retiro</DialogTitle>
          <DialogDescription>
            Introduce el monto del retiro. Esto guardará el registro y reiniciará el saldo de tu cuenta al capital inicial.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Monto del Retiro ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="1000" {...field} disabled={isSubmitting}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)} disabled={isSubmitting}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Registrar y Reiniciar Saldo
                </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
