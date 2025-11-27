import { ObjectId } from "mongodb";
import { getDb } from "../config/db";

export interface User {
  _id?: ObjectId;
  name: string;
  email: string;
  fauxToken: string;
  walletBalance: number;
  createdAt: Date;
}

function usersCollection() {
  return getDb().collection<User>("users");
}

export async function createUser(name: string, email: string): Promise<User> {
  const fauxToken = generateFauxToken();
  const newUser: User = {
    name,
    email,
    fauxToken,
    walletBalance: 0,
    createdAt: new Date(),
  };

  const result = await usersCollection().insertOne(newUser);
  return { ...newUser, _id: result.insertedId };
}

export async function findUserByToken(token: string): Promise<User | null> {
  return usersCollection().findOne({ fauxToken: token });
}

export async function findUserById(id: string): Promise<User | null> {
  return usersCollection().findOne({ _id: new ObjectId(id) });
}

export async function updateUserBalance(
  userId: string,
  newBalance: number,
  session?: any
): Promise<void> {
  await usersCollection().updateOne(
    { _id: new ObjectId(userId) },
    { $set: { walletBalance: newBalance } },
    { session }
  );
}

function generateFauxToken(): string {
  return `token_${Math.random().toString(36).slice(2)}`;
}
