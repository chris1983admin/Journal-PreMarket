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
import { newAccountSchema } from '@/lib/schemas';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAccounts } from '@/hooks/use-accounts';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from './ui/textarea';
import { Loader2 } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

type NewAccountFormValues = z.infer<typeof newAccountSchema>;

export function NewAccountDialog({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addAccount } = useAccounts();
  const { toast } = useToast();

  const form = useForm<NewAccountFormValues>({
    resolver: zodResolver(newAccountSchema),
    defaultValues: {
      name: '',
      type: 'Challenge',
      initialCapital: 100000,
      phases: '2',
      phase1Target: 8,
      phase2Target: 5,
      phase3Target: 0,
      dailyRisk: 5,
      totalRisk: 10,
    },
  });

  const accountType = form.watch('type');
  const phases = form.watch('phases');

  const onSubmit = async (data: NewAccountFormValues) => {
    setIsSubmitting(true);
    try {
      await addAccount({
          name: data.name,
          type: data.type,
          initialCapital: data.initialCapital,
          phases: parseInt(data.phases ?? '2', 10),
          phase1Target: data.phase1Target ?? 0,
          phase2Target: data.phase2Target ?? 0,
          phase3Target: data.phase3Target ?? 0,
          dailyRisk: data.dailyRisk ?? 0,
          totalRisk: data.totalRisk ?? 0,
          notes: data.notes,
      });
      toast({
          title: "Cuenta Creada",
          description: `Tu nueva cuenta ${data.type} "${data.name}" ha sido creada exitosamente.`,
      });
      setIsOpen(false);
      form.reset();
    } catch (error: any) {
       toast({
          title: "Error al Crear Cuenta",
          description: error.message || "No se pudo crear la cuenta.",
          variant: 'destructive'
      });
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear Nueva Cuenta de Trading</DialogTitle>
          <DialogDescription>
            Rellena los detalles a continuación para añadir una nueva cuenta.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Cuenta</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un tipo de cuenta" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Challenge">Challenge</SelectItem>
                      <SelectItem value="Real">Real</SelectItem>
                      <SelectItem value="Demo">Demo</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre de la Cuenta</FormLabel>
                  <FormControl>
                    <Input placeholder="ej., FTMO Agosto 2025" {...field} disabled={isSubmitting} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="initialCapital"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Capital Inicial ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="100000" {...field} disabled={isSubmitting}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {accountType === 'Challenge' && (
              <>
                <FormField
                  control={form.control}
                  name="phases"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel>Número de Fases</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-4"
                          disabled={isSubmitting}
                        >
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl><RadioGroupItem value="1" /></FormControl>
                            <FormLabel className="font-normal">1 Fase</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl><RadioGroupItem value="2" /></FormControl>
                            <FormLabel className="font-normal">2 Fases</FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-2 space-y-0">
                            <FormControl><RadioGroupItem value="3" /></FormControl>
                            <FormLabel className="font-normal">3 Fases</FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  {phases === '1' || phases === '2' || phases === '3' ? (
                    <FormField control={form.control} name="phase1Target" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Objetivo Fase 1 (%)</FormLabel>
                          <FormControl><Input type="number" placeholder="8" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : null}
                   {phases === '2' || phases === '3' ? (
                    <FormField control={form.control} name="phase2Target" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Objetivo Fase 2 (%)</FormLabel>
                          <FormControl><Input type="number" placeholder="5" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : null}
                  {phases === '3' ? (
                     <FormField control={form.control} name="phase3Target" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Objetivo Fase 3 (%)</FormLabel>
                          <FormControl><Input type="number" placeholder="5" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ): null}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="dailyRisk" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Riesgo Diario (%)</FormLabel>
                            <FormControl><Input type="number" placeholder="5" {...field} disabled={isSubmitting}/></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField control={form.control} name="totalRisk" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Riesgo Total (%)</FormLabel>
                            <FormControl><Input type="number" placeholder="10" {...field} disabled={isSubmitting}/></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
              </>
            )}

            {(accountType === 'Real' || accountType === 'Demo') && (
                <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Notas (Opcional)</FormLabel>
                        <FormControl><Textarea placeholder="Cualquier nota sobre esta cuenta..." {...field} disabled={isSubmitting}/></FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
            )}
            
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Crear Cuenta
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
