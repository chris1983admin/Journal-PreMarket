'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { TradingAccount, AccountStatus, Trade, Withdrawal } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  Timestamp,
  orderBy,
  getDocs,
  deleteField
} from 'firebase/firestore';

interface AccountContextType {
  accounts: TradingAccount[];
  loading: boolean;
  getAccountById: (id: string) => TradingAccount | undefined;
  addAccount: (newAccountData: Omit<TradingAccount, 'id' | 'userId' | 'creationDate' | 'statusHistory' | 'status' | 'currentBalance' | 'trades' | 'withdrawals'>) => Promise<void>;
  updateAccountStatus: (accountId: string, newStatus: AccountStatus) => Promise<void>;
  deleteAccount: (accountId: string) => Promise<void>;
  addTrade: (accountId: string, tradeData: Omit<Trade, 'id' | 'accountId' | 'date'>) => Promise<void>;
  deleteTrade: (accountId: string, tradeId: string) => Promise<void>;
  addWithdrawal: (accountId: string, amount: number) => Promise<void>;
}

export const AccountContext = createContext<AccountContextType | undefined>(undefined);

export function AccountProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      setLoading(true);
      const accountsQuery = query(collection(db, 'users', user.id, 'accounts'));

      const unsubscribe = onSnapshot(accountsQuery, async (snapshot) => {
        const accountsData: TradingAccount[] = await Promise.all(snapshot.docs.map(async (doc) => {
          const accountData = doc.data();

          const tradesQuery = query(collection(db, 'users', user.id, 'accounts', doc.id, 'trades'), orderBy('date', 'desc'));
          const withdrawalsQuery = query(collection(db, 'users', user.id, 'accounts', doc.id, 'withdrawals'), orderBy('date', 'desc'));

          const [tradesSnapshot, withdrawalsSnapshot] = await Promise.all([
              getDocs(tradesQuery),
              getDocs(withdrawalsQuery)
          ]);
          
          const trades = tradesSnapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            date: (d.data().date as Timestamp).toDate(),
          })) as Trade[];

          const withdrawals = withdrawalsSnapshot.docs.map(d => ({
            id: d.id,
            ...d.data(),
            date: (d.data().date as Timestamp).toDate(),
          })) as Withdrawal[];
          
          return {
            id: doc.id,
            ...accountData,
            creationDate: (accountData.creationDate as Timestamp).toDate(),
            statusHistory: accountData.statusHistory.map((h: any) => ({ ...h, date: (h.date as Timestamp).toDate() })),
            trades: trades,
            withdrawals: withdrawals,
          } as TradingAccount;
        }));
        
        accountsData.sort((a, b) => (b.creationDate as Date).getTime() - (a.creationDate as Date).getTime());

        setAccounts(accountsData);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching accounts: ", error);
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      setAccounts([]);
      setLoading(false);
    }
  }, [user]);

  const getAccountById = (id: string) => {
    return accounts.find(acc => acc.id === id);
  };

  const addAccount = async (newAccountData: Omit<TradingAccount, 'id' | 'userId' | 'creationDate' | 'statusHistory' | 'status' | 'currentBalance' | 'trades' | 'withdrawals'>) => {
    if (!user) throw new Error("User not authenticated");
    
    const accountPayload: any = {
      ...newAccountData,
      userId: user.id,
      creationDate: new Date(),
      status: newAccountData.type === 'Challenge' ? 'Phase1' : 'Funded',
      statusHistory: [{ status: newAccountData.type === 'Challenge' ? 'Phase1' : 'Funded', date: new Date() }],
      currentBalance: newAccountData.initialCapital,
    };

    if (accountPayload.notes === undefined) {
      delete accountPayload.notes;
    }

    await addDoc(collection(db, 'users', user.id, 'accounts'), accountPayload);
  };
  
  const updateAccountStatus = async (accountId: string, newStatus: AccountStatus) => {
    if (!user) throw new Error("User not authenticated");
    const accountRef = doc(db, 'users', user.id, 'accounts', accountId);
    const account = getAccountById(accountId);
    if (!account) throw new Error("Account not found");

    const batch = writeBatch(db);
    batch.update(accountRef, {
      status: newStatus,
      currentBalance: account.initialCapital, // Reset balance
      statusHistory: [...account.statusHistory, { status: newStatus, date: new Date() }],
    });
    await batch.commit();
  };

  const deleteAccount = async (accountId: string) => {
    if (!user) throw new Error("User not authenticated");
    await deleteDoc(doc(db, 'users', user.id, 'accounts', accountId));
  };

  const addTrade = async (accountId: string, tradeData: Omit<Trade, 'id' | 'accountId' | 'date'>) => {
    if (!user) throw new Error("User not authenticated");
    
    const accountRef = doc(db, 'users', user.id, 'accounts', accountId);
    const tradesCollectionRef = collection(db, 'users', user.id, 'accounts', accountId, 'trades');
    const account = getAccountById(accountId);
    if(!account) throw new Error("Account not found");

    const newTrade = {
      ...tradeData,
      date: new Date(),
    };

    const balanceChange = tradeData.resultType === 'TP' ? tradeData.resultUSD : -tradeData.resultUSD;
    const newBalance = account.currentBalance + balanceChange;

    const batch = writeBatch(db);
    batch.set(doc(tradesCollectionRef), newTrade);
    batch.update(accountRef, { currentBalance: newBalance });
    await batch.commit();
  }

  const deleteTrade = async (accountId: string, tradeId: string) => {
    if (!user) throw new Error("User not authenticated");

    const accountRef = doc(db, 'users', user.id, 'accounts', accountId);
    const tradeRef = doc(db, 'users', user.id, 'accounts', accountId, 'trades', tradeId);
    const account = getAccountById(accountId);
    if(!account) throw new Error("Account not found");

    const tradeToDelete = account.trades.find(t => t.id === tradeId);
    if (!tradeToDelete) throw new Error("Trade not found");

    const balanceChange = tradeToDelete.resultType === 'TP' ? tradeToDelete.resultUSD : -tradeToDelete.resultUSD;
    const newBalance = account.currentBalance - balanceChange;
    
    const batch = writeBatch(db);
    batch.delete(tradeRef);
    batch.update(accountRef, { currentBalance: newBalance });
    await batch.commit();
  }

  const addWithdrawal = async (accountId: string, amount: number) => {
    if (!user) throw new Error("User not authenticated");
    const accountRef = doc(db, 'users', user.id, 'accounts', accountId);
    const withdrawalCollectionRef = collection(db, 'users', user.id, 'accounts', accountId, 'withdrawals');
    const account = getAccountById(accountId);
    if (!account) throw new Error("Account not found");

    const newWithdrawal = {
      amount: amount,
      date: new Date(),
    }

    const batch = writeBatch(db);
    batch.set(doc(withdrawalCollectionRef), newWithdrawal);
    batch.update(accountRef, { currentBalance: account.initialCapital });
    await batch.commit();
  }

  return (
    <AccountContext.Provider value={{ accounts, loading, getAccountById, addAccount, updateAccountStatus, deleteAccount, addTrade, deleteTrade, addWithdrawal }}>
      {children}
    </AccountContext.Provider>
  );
}
