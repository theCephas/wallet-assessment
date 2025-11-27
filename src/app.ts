import express from "express";
import authRoutes from "./routes/auth.routes";
import walletRoutes from "./routes/wallet.routes";

const app = express();

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/wallet", walletRoutes);

export default app;
