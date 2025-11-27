import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import {
  fundWallet,
  withdrawFromWallet,
  transferBetweenUsers,
  getTransactionsForUser,
} from "../services/wallet.service";

export async function fundWalletController(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { amount } = req.body;
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be a positive number" });
    }

    const updatedUser = await fundWallet(
      req.user._id!.toString(),
      parsedAmount
    );
    return res.status(200).json({
      walletBalance: updatedUser.walletBalance,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  }
}

export async function withdrawController(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { amount } = req.body;
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const parsedAmount = Number(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res
        .status(400)
        .json({ message: "Amount must be a positive number" });
    }

    const updatedUser = await withdrawFromWallet(
      req.user._id!.toString(),
      parsedAmount
    );

    return res.status(200).json({
      walletBalance: updatedUser.walletBalance,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  }
}

export async function transferController(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    const { toUserId, amount } = req.body;
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const parsedAmount = Number(amount);
    if (!toUserId) {
      return res.status(400).json({ message: "toUserId is required" });
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ message: "Amount must be positive" });
    }

    const result = await transferBetweenUsers(
      req.user._id!.toString(),
      toUserId,
      parsedAmount
    );

    return res.status(200).json({
      from: {
        id: result.from._id,
        walletBalance: result.from.walletBalance,
      },
      to: {
        id: result.to._id,
        walletBalance: result.to.walletBalance,
      },
    });
  } catch (err: any) {
    console.error(err);
    return res.status(400).json({ message: err.message });
  }
}

export async function transactionsController(
  req: AuthenticatedRequest,
  res: Response
) {
  try {
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const txs = await getTransactionsForUser(req.user._id!.toString());
    return res.status(200).json(txs);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: "Internal server error" });
  }
}
