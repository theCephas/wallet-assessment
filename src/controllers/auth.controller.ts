import { Request, Response } from "express";
import { registerUser } from "../services/user.service";

export async function registerController(req: Request, res: Response) {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const user = await registerUser(name, email);

    return res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      fauxToken: user.fauxToken,
      walletBalance: user.walletBalance,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}
