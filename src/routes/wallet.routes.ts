import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import {
  fundWalletController,
  withdrawController,
  transferController,
  transactionsController,
} from "../controllers/wallet.controller";

const router = Router();

router.post("/fund", authMiddleware, fundWalletController);
router.post("/withdraw", authMiddleware, withdrawController);
router.post("/transfer", authMiddleware, transferController);
router.get("/transactions", authMiddleware, transactionsController);

export default router;
