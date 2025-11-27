import { createUser, User } from "../models/user.model";

export async function registerUser(name: string, email: string): Promise<User> {
  return createUser(name, email);
}
