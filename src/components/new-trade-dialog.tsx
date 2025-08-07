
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
import { newTradeSchema } from '@/lib/schemas';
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
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

type NewTradeFormValues = z.infer<typeof newTradeSchema>;

export function NewTradeDialog({ accountId, children }: { accountId: string, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { addTrade } = useAccounts();
  const { toast } = useToast();

  const form = useForm<NewTradeFormValues>({
    resolver: zodResolver(newTradeSchema),
    defaultValues: {
      ticker: '',
      entryPrice: 0,
      exitPrice: 0,
      size: 1,
      operationType: 'buy',
      resultType: 'TP',
      resultUSD: 0,
      notes: '',
      image: undefined,
    },
  });

  const onSubmit = async (data: NewTradeFormValues) => {
    setIsSubmitting(true);
    try {
        let imageDataUrl: string | undefined = undefined;
        if (data.image && data.image.length > 0) {
            const file = data.image[0];
            const reader = new FileReader();
            imageDataUrl = await new Promise((resolve, reject) => {
                reader.onload = (e) => resolve(e.target?.result as string);
                reader.onerror = (e) => reject(e);
                reader.readAsDataURL(file);
            });
        }

        await addTrade(accountId, {
            ...data,
            image: imageDataUrl,
        });
        
        toast({
            title: "Operación Registrada",
            description: `La operación en ${data.ticker} ha sido añadida a tu diario.`,
        });
        setIsOpen(false);
        form.reset();
        setImagePreview(null);
    } catch(error: any) {
        toast({
            title: "Error al Registrar Operación",
            description: error.message || "No se pudo añadir la operación.",
            variant: "destructive"
        })
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      form.setValue('image', e.target.files as FileList);
    } else {
        setImagePreview(null);
        form.setValue('image', undefined);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (isSubmitting) return;
        setIsOpen(open);
        if (!open) {
            form.reset();
            setImagePreview(null);
        }
    }}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Registrar Nueva Operación</DialogTitle>
          <DialogDescription>
            Añade los detalles de tu operación. El saldo de la cuenta se actualizará automáticamente.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="ticker"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ticker</FormLabel>
                    <FormControl>
                      <Input placeholder="EURUSD, BTCUSDT" {...field} disabled={isSubmitting} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="operationType" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Tipo de Operación</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>
                                  <SelectItem value="buy">Buy</SelectItem>
                                  <SelectItem value="sell">Sell</SelectItem>
                              </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={form.control} name="resultType" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Tipo de Resultado</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                              <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                              <SelectContent>
                                  <SelectItem value="TP">Take Profit (TP)</SelectItem>
                                  <SelectItem value="SL">Stop Loss (SL)</SelectItem>
                              </SelectContent>
                          </Select>
                          <FormMessage />
                      </FormItem>
                  )} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="entryPrice" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Precio Entrada</FormLabel>
                          <FormControl><Input type="number" step="any" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={form.control} name="exitPrice" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Precio Salida</FormLabel>
                          <FormControl><Input type="number" step="any" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                      </FormItem>
                  )} />
              </div>

               <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="size" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Tamaño</FormLabel>
                          <FormControl><Input type="number" step="any" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                      </FormItem>
                  )} />
                  <FormField control={form.control} name="resultUSD" render={({ field }) => (
                      <FormItem>
                          <FormLabel>Resultado ($)</FormLabel>
                          <FormControl><Input type="number" step="any" placeholder="ej. 500" {...field} disabled={isSubmitting}/></FormControl>
                          <FormMessage />
                      </FormItem>
                  )} />
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notas (Opcional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Reflexiones, estrategia, emociones..." {...field} disabled={isSubmitting}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="image"
                render={() => (
                  <FormItem>
                    <FormLabel>Imagen (Opcional)</FormLabel>
                    <FormControl>
                      <Input 
                        type="file" 
                        accept="image/*"
                        onChange={handleImageChange}
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {imagePreview && (
                  <div className="mt-4">
                      <FormLabel>Vista Previa</FormLabel>
                      <div className="mt-2 relative w-full aspect-video rounded-md overflow-hidden border">
                          <Image src={imagePreview} alt="Vista previa de la imagen" fill={true} style={{ objectFit: 'contain' }} />
                      </div>
                  </div>
              )}
              
              <DialogFooter className="sticky bottom-0 bg-background pt-4">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Guardar Operación
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
