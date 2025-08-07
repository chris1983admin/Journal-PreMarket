
'use client';
import { useAccounts } from "@/hooks/use-accounts";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rocket, TrendingUp, DollarSign, FlaskConical, Trash2 } from "lucide-react";
import { TradingAccount } from "@/lib/types";
import { Button } from "@/components/ui/button";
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
import { useToast } from "@/hooks/use-toast";
import { PnlBarChart } from "@/components/pnl-barchart";
import { CapitalPieChart } from "@/components/capital-piechart";


const AccountTypeIcon = ({ type, className }: { type: string, className?: string }) => {
    const defaultClassName = "h-6 w-6";
    switch(type) {
        case 'Challenge': return <TrendingUp className={className || defaultClassName} />;
        case 'Real': return <DollarSign className={className || defaultClassName} />;
        case 'Demo': return <FlaskConical className={className || defaultClassName} />;
        default: return null;
    }
}

const AccountCard = ({ account }: { account: TradingAccount }) => {
    const router = useRouter();
    const { deleteAccount } = useAccounts();
    const { toast } = useToast();
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        deleteAccount(account.id);
        toast({
            title: "Cuenta Eliminada",
            description: `La cuenta "${account.name}" ha sido eliminada.`,
            variant: "destructive",
        })
    }

    return (
        <Card 
            className="flex flex-col justify-between hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => router.push(`/accounts/${account.id}`)}
        >
            <div>
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                             <CardTitle className="text-xl flex items-center gap-2">
                                <AccountTypeIcon type={account.type} className="h-5 w-5 text-muted-foreground" />
                                {account.name}
                            </CardTitle>
                            <CardDescription>{account.type}</CardDescription>
                        </div>
                        <Badge variant={account.status === 'Funded' ? 'default' : 'secondary'}>{account.status}</Badge>
                    </div>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-muted-foreground">Balance</p>
                        <p className="font-semibold">{formatCurrency(account.currentBalance)}</p>
                    </div>
                    <div>
                        <p className="text-muted-foreground">Capital Inicial</p>
                        <p className="font-semibold">{formatCurrency(account.initialCapital)}</p>
                    </div>
                </CardContent>
            </div>
            <CardFooter className="flex justify-end p-4">
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" onClick={(e) => e.stopPropagation()}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                        <AlertDialogHeader>
                            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción no se puede deshacer. Esto eliminará permanentemente la cuenta
                                "{account.name}".
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                                Sí, eliminar cuenta
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
        </Card>
    );
};


export default function DashboardPage() {
    const { accounts, loading } = useAccounts();

    if (loading) {
        return <div className="flex h-full items-center justify-center p-4"><p>Cargando cuentas...</p></div>
    }

    if (accounts.length === 0) {
        return (
            <div className="flex h-full items-center justify-center bg-background p-4">
                <Card className="w-full max-w-lg text-center">
                    <CardHeader>
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
                            <Rocket className="h-8 w-8" />
                        </div>
                        <CardTitle className="text-2xl">Bienvenido a Tu Panel</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">
                            Aún no tienes ninguna cuenta de trading. Haz clic en 'Nueva Cuenta' en la barra lateral para empezar.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
            {accounts.length > 0 && (
                <div>
                    <h2 className="text-2xl font-bold tracking-tight mb-4">Estadísticas Globales</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Ganancia/Pérdida por Cuenta</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <PnlBarChart accounts={accounts} />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Distribución de Capital</CardTitle>
                            </CardHeader>
                            <CardContent>
                               <CapitalPieChart accounts={accounts} />
                            </CardContent>
                        </Card>
                    </div>
                </div>
            )}
            
            <div>
                <h1 className="text-3xl font-bold tracking-tight mb-6">Mis Cuentas</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {accounts.map(account => (
                        <AccountCard key={account.id} account={account} />
                    ))}
                </div>
            </div>
        </div>
    );
}
