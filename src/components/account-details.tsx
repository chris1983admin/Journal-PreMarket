
'use client';

import { TradingAccount, Trade, Withdrawal } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { PhaseProgress } from './phase-progress';
import { TrendingUp, DollarSign, FlaskConical, History, BookOpen, PlusCircle, Trash2, ChevronDown, ChevronRight, Landmark, ShieldCheck, ShieldAlert, ArrowLeft, CalendarDays } from 'lucide-react';
import { Button } from './ui/button';
import { NewTradeDialog } from './new-trade-dialog';
import { useAccounts } from '@/hooks/use-accounts';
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
import React, { useState } from 'react';
import Image from 'next/image';
import { NewWithdrawalDialog } from './new-withdrawal-dialog';
import Link from 'next/link';
import { JournalCalendar } from './journal-calendar';

const StatCard = ({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {icon}
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
        </CardContent>
    </Card>
);

const AccountTypeIcon = ({ type }: { type: string }) => {
    const className = "h-4 w-4 text-muted-foreground";
    switch(type) {
        case 'Challenge': return <TrendingUp className={className} />;
        case 'Real': return <DollarSign className={className} />;
        case 'Demo': return <FlaskConical className={className} />;
        default: return null;
    }
}

const TradeRow = ({ trade, accountId, onDelete }: { trade: Trade, accountId: string, onDelete: (accountId: string, tradeId: string) => void }) => {
    const [isOpen, setIsOpen] = useState(false);
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

    return (
      <React.Fragment>
        <TableRow>
            <TableCell>
                <Button variant="ghost" size="sm" className="w-9 p-0" onClick={() => setIsOpen(!isOpen)}>
                  {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  <span className="sr-only">{isOpen ? 'Ocultar' : 'Mostrar'} detalles</span>
                </Button>
            </TableCell>
            <TableCell>{format(new Date(trade.date), 'PP', { locale: es })}</TableCell>
            <TableCell className="font-medium">{trade.ticker}</TableCell>
            <TableCell>
              <Badge
                variant={trade.operationType === 'buy' ? 'secondary' : 'default'}
                className={trade.operationType === 'buy' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
              >
                {trade.operationType.toUpperCase()}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant={trade.resultType === 'TP' ? 'default' : 'destructive'}>
                {trade.resultType}
              </Badge>
            </TableCell>
            <TableCell
              className={`text-right font-semibold ${trade.resultType === 'TP' ? 'text-green-600' : 'text-red-600'}`}
            >
              {trade.resultType === 'TP' ? '+' : '-'}
              {formatCurrency(trade.resultUSD)}
            </TableCell>
            <TableCell className="text-right">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Eliminar Operación?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción es permanente y ajustará el saldo de tu cuenta. ¿Estás seguro de que quieres eliminar esta operación?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(accountId, trade.id)}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Sí, eliminar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </TableCell>
        </TableRow>
        {isOpen && (
            <TableRow>
              <TableCell colSpan={7} className="p-4 bg-muted/50">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <h4 className="font-semibold">Detalles de la Operación</h4>
                        <p className="text-sm"><strong>Precio de Entrada:</strong> {trade.entryPrice}</p>
                        <p className="text-sm"><strong>Precio de Salida:</strong> {trade.exitPrice}</p>
                        <p className="text-sm"><strong>Tamaño:</strong> {trade.size}</p>
                      </div>
      
                      {trade.notes && (
                        <div className="space-y-2">
                          <h4 className="font-semibold">Notas</h4>
                          <p className="text-sm whitespace-pre-wrap">{trade.notes}</p>
                        </div>
                      )}
      
                      {trade.image && (
                        <div className="space-y-2">
                          <h4 className="font-semibold">Imagen Adjunta</h4>
                          <div className="relative w-full aspect-video rounded-md overflow-hidden border">
                            <Image
                              src={trade.image}
                              alt={`Operación ${trade.ticker}`}
                              fill={true}
                              style={{objectFit: 'contain'}}
                            />
                          </div>
                        </div>
                      )}
                    </div>
              </TableCell>
            </TableRow>
        )}
      </React.Fragment>
    );
}

export function AccountDetails({ account }: { account: TradingAccount }) {
  const { deleteTrade, loading } = useAccounts();
  const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  const profit = account.currentBalance - account.initialCapital;
  const profitPercentage = (profit / account.initialCapital) * 100;
  
  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <Link href="/dashboard" passHref>
          <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver al Panel
          </Button>
      </Link>
      <header className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 pt-4">
           <div>
              <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                  <AccountTypeIcon type={account.type}/>
                  {account.name}
              </h1>
              <p className="text-muted-foreground">
                  Creada el {format(new Date(account.creationDate), 'PPP', { locale: es })}
              </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-center">
              <Badge variant={account.type === 'Challenge' ? 'secondary' : 'default'}>{account.type}</Badge>
              <Badge variant={account.status === 'Funded' ? 'default' : 'destructive'} className='bg-accent text-accent-foreground'>{account.status}</Badge>
          </div>
      </header>
      
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Balance Actual" value={formatCurrency(account.currentBalance)} icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} />
            <StatCard title="Capital Inicial" value={formatCurrency(account.initialCapital)} icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} />
            <StatCard title="Ganancia/Pérdida Neta" value={formatCurrency(profit)} icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />} />
            <StatCard title="Retorno" value={`${profitPercentage.toFixed(2)}%`} icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />} />
        </div>

        {account.type === 'Challenge' && (
            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><ShieldCheck className="text-green-500" />Parámetros de Riesgo</CardTitle></CardHeader>
                    <CardContent className="text-sm space-y-2">
                        <p><strong>Límite de Riesgo Diario:</strong> {account.dailyRisk}%</p>
                        <p><strong>Límite de Riesgo Total:</strong> {account.totalRisk}%</p>
                    </CardContent>
                </Card>
                <Card className="md:col-span-2">
                    <CardHeader><CardTitle className="text-base flex items-center gap-2"><ShieldAlert className="text-yellow-500" />Objetivos de Fase</CardTitle></CardHeader>
                    <CardContent>
                        <PhaseProgress account={account} />
                    </CardContent>
                </Card>
            </div>
        )}

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><BookOpen />Diario de Operaciones</CardTitle>
                <div className="flex items-center gap-2">
                    <NewWithdrawalDialog accountId={account.id}>
                        <Button size="sm" variant="outline">
                            <Landmark className="mr-2 h-4 w-4" />
                            Nuevo Retiro
                        </Button>
                    </NewWithdrawalDialog>
                    <NewTradeDialog accountId={account.id}>
                        <Button size="sm">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Nueva Operación
                        </Button>
                    </NewTradeDialog>
                </div>
            </CardHeader>
            <CardContent>
                {account.trades.length > 0 ? (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]"></TableHead>
                            <TableHead>Fecha</TableHead>
                            <TableHead>Ticker</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Resultado</TableHead>
                            <TableHead className="text-right">Monto ($)</TableHead>
                            <TableHead className="text-right w-[50px]">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {account.trades.map((trade) => (
                           <TradeRow key={trade.id} trade={trade} accountId={account.id} onDelete={deleteTrade} />
                        ))}
                    </TableBody>
                </Table>
                 ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No hay operaciones registradas todavía.</p>
                )}
            </CardContent>
        </Card>
      
        <div className="grid gap-4 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2"><History/>Historial de Estados</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Estado</TableHead>
                                <TableHead className="text-right">Fecha</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {account.statusHistory.map((entry, index) => (
                                <TableRow key={index}>
                                    <TableCell>{entry.status}</TableCell>
                                    <TableCell className="text-right">{format(new Date(entry.date), 'PPp', { locale: es })}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2"><Landmark/>Historial de Retiros</CardTitle>
                </CardHeader>
                <CardContent>
                    {account.withdrawals && account.withdrawals.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Monto</TableHead>
                                    <TableHead className="text-right">Fecha</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {account.withdrawals.map((withdrawal) => (
                                    <TableRow key={withdrawal.id}>
                                        <TableCell className="font-semibold">{formatCurrency(withdrawal.amount)}</TableCell>
                                        <TableCell className="text-right">{format(new Date(withdrawal.date), 'PPp', { locale: es })}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No hay retiros registrados.</p>
                    )}
                </CardContent>
            </Card>
        </div>

         {account.notes && (
                 <Card>
                    <CardHeader><CardTitle className="text-base">Notas</CardTitle></CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{account.notes}</p>
                    </CardContent>
                </Card>
            )}

        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    <CalendarDays />
                    Calendario de Rendimiento
                </CardTitle>
            </CardHeader>
            <CardContent>
                <JournalCalendar trades={account.trades} loading={loading} />
            </CardContent>
        </Card>
    </div>
  );
}

    