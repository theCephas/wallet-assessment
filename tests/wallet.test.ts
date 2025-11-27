import request from "supertest";

interface RegisteredUserResponse {
  id: string;
  name: string;
  email: string;
  fauxToken: string;
  walletBalance: number;
}

async function createUser(
  name: string,
  email: string
): Promise<RegisteredUserResponse> {
  const res = await request(global.__TEST_SERVER__)
    .post("/auth/register")
    .send({ name, email });

  return res.body;
}

describe("Wallet operations", () => {
  let userA: RegisteredUserResponse;
  let userB: RegisteredUserResponse;

  const api = () => request(global.__TEST_SERVER__);

  beforeAll(async () => {
    userA = await createUser("User A", "a@example.com");
    userB = await createUser("User B", "b@example.com");
  });

  it("should fund user A wallet", async () => {
    const res = await api()
      .post("/wallet/fund")
      .set("Authorization", `Bearer ${userA.fauxToken}`)
      .send({ amount: 1000 });

    expect(res.status).toBe(200);
    expect(res.body.walletBalance).toBe(1000);
  });

  it("should withdraw from user A wallet", async () => {
    const res = await api()
      .post("/wallet/withdraw")
      .set("Authorization", `Bearer ${userA.fauxToken}`)
      .send({ amount: 400 });

    expect(res.status).toBe(200);
    expect(res.body.walletBalance).toBe(600);
  });

  it("should not allow withdrawal beyond balance", async () => {
    const res = await api()
      .post("/wallet/withdraw")
      .set("Authorization", `Bearer ${userA.fauxToken}`)
      .send({ amount: 10000 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Insufficient balance/);
  });

  it("should transfer from user A to user B", async () => {
    // Fund A again to ensure enough balance
    await api()
      .post("/wallet/fund")
      .set("Authorization", `Bearer ${userA.fauxToken}`)
      .send({ amount: 500 });

    const transferRes = await api()
      .post("/wallet/transfer")
      .set("Authorization", `Bearer ${userA.fauxToken}`)
      .send({ toUserId: userB.id, amount: 300 });

    expect(transferRes.status).toBe(200);
    expect(transferRes.body.from.walletBalance).toBeGreaterThanOrEqual(0);
    expect(transferRes.body.to.walletBalance).toBeGreaterThanOrEqual(300);
  });

  it("should retrieve user A transactions", async () => {
    const res = await api()
      .get("/wallet/transactions")
      .set("Authorization", `Bearer ${userA.fauxToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
