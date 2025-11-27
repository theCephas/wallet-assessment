import request from "supertest";

const api = () => request(global.__TEST_SERVER__);

describe("Auth / Register", () => {
  it("should create a new user and return faux token", async () => {
    const res = await api()
      .post("/auth/register")
      .send({ name: "Test User", email: "test@example.com" });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("id");
    expect(res.body).toHaveProperty("fauxToken");
    expect(res.body.walletBalance).toBe(0);
  });

  it("should validate required fields", async () => {
    const res = await api().post("/auth/register").send({});

    expect(res.status).toBe(400);
  });
});
