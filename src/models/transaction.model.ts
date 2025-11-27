import { ObjectId, ClientSession } from "mongodb";
import { getDb } from "../config/db";

export type TransactionType = "FUND" | "TRANSFER" | "WITHDRAW";

export interface Transaction {
  _id?: ObjectId;
  type: TransactionType;
  amount: number;
  fromUser?: ObjectId | null;
  toUser?: ObjectId | null;
  status: "SUCCESS" | "FAILED";
  createdAt: Date;
}

function transactionsCollection() {
  return getDb().collection<Transaction>("transactions");
}

export async function logTransaction(
  data: Omit<Transaction, "_id" | "createdAt">,
  session?: ClientSession
): Promise<void> {
  const doc: Transaction = {
    ...data,
    createdAt: new Date(),
  };

  if (session) {
    await transactionsCollection().insertOne(doc, { session });
  } else {
    await transactionsCollection().insertOne(doc);
  }
}

export async function getUserTransactions(
  userId: string
): Promise<Transaction[]> {
  const oid = new ObjectId(userId);
  return transactionsCollection()
    .find({
      $or: [{ fromUser: oid }, { toUser: oid }],
    })
    .sort({ createdAt: -1 })
    .toArray();
}
