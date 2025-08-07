import { Timestamp } from "firebase/firestore";

export type User = {
  id: string;
  email: string;
  name: string;
};

export type AccountType = "Challenge" | "Real" | "Demo";
export type AccountStatus = "Phase1" | "Phase2" | "Phase3" | "Funded" | "Failed";

export type StatusHistoryEntry = {
  status: AccountStatus;
  date: Date | Timestamp;
};

export type OperationType = "buy" | "sell";
export type ResultType = "TP" | "SL";

export type Trade = {
  id: string;
  accountId: string;
  date: Date | Timestamp;
  ticker: string;
  entryPrice: number;
  exitPrice: number;
  size: number;
  operationType: OperationType;
  resultType: ResultType;
  resultUSD: number;
  notes?: string;
  image?: string;
};

export type Withdrawal = {
    id: string;
    accountId: string;
    date: Date | Timestamp;
    amount: number;
}

export type TradingAccount = {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  initialCapital: number;
  status: AccountStatus;
  phases: number;
  phase1Target: number;
  phase2Target: number;
  phase3Target: number;
  dailyRisk: number;
  totalRisk: number;
  currentBalance: number;
  statusHistory: StatusHistoryEntry[];
  creationDate: Date | Timestamp;
  notes?: string;
  trades: Trade[];
  withdrawals: Withdrawal[];
};
