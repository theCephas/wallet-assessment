import { ObjectId } from "mongodb";
import { findUserById, updateUserBalance, User } from "../models/user.model";
import {
  logTransaction,
  getUserTransactions,
  Transaction,
} from "../models/transaction.model";

export async function fundWallet(
  userId: string,
  amount: number
): Promise<User> {
  if (amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const user = await findUserById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  const newBalance = user.walletBalance + amount;
  await updateUserBalance(userId, newBalance);

  await logTransaction({
    type: "FUND",
    amount,
    fromUser: null,
    toUser: new ObjectId(userId),
    status: "SUCCESS",
  });

  return { ...user, walletBalance: newBalance };
}

export async function withdrawFromWallet(
  userId: string,
  amount: number
): Promise<User> {
  if (amount <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  const user = await findUserById(userId);
  if (!user) throw new Error("User not found");

  if (user.walletBalance < amount) {
    throw new Error("Insufficient balance");
  }

  const newBalance = user.walletBalance - amount;
  await updateUserBalance(userId, newBalance);

  await logTransaction({
    type: "WITHDRAW",
    amount,
    fromUser: new ObjectId(userId),
    toUser: null,
    status: "SUCCESS",
  });

  return { ...user, walletBalance: newBalance };
}

export async function transferBetweenUsers(
  fromUserId: string,
  toUserId: string,
  amount: number
): Promise<{ from: User; to: User }> {
  if (amount <= 0) throw new Error("Amount must be greater than zero");
  if (fromUserId === toUserId) throw new Error("Cannot transfer to same user");

  const fromUser = await findUserById(fromUserId);
  const toUser = await findUserById(toUserId);

  if (!fromUser || !toUser) {
    throw new Error("User not found");
  }

  if (fromUser.walletBalance < amount) {
    throw new Error("Insufficient balance");
  }

  const fromNewBalance = fromUser.walletBalance - amount;
  const toNewBalance = toUser.walletBalance + amount;

  await updateUserBalance(fromUserId, fromNewBalance);
  await updateUserBalance(toUserId, toNewBalance);

  await logTransaction({
    type: "TRANSFER",
    amount,
    fromUser: new ObjectId(fromUserId),
    toUser: new ObjectId(toUserId),
    status: "SUCCESS",
  });

  return {
    from: { ...fromUser, walletBalance: fromNewBalance },
    to: { ...toUser, walletBalance: toNewBalance },
  };
}

export async function getTransactionsForUser(
  userId: string
): Promise<Transaction[]> {
  return getUserTransactions(userId);
}
