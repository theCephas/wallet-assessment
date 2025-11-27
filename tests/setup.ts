import { MongoMemoryReplSet } from "mongodb-memory-server";
import { connectToDatabase, disconnectFromDatabase } from "../src/config/db";
import app from "../src/app";
import { Server } from "http";
import net from "node:net";

jest.setTimeout(30000);

let mongoServer: MongoMemoryReplSet;
let server: Server;

declare global {
  var __TEST_SERVER__: Server;
}

async function getLocalPort(): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const listener = net.createServer();
    listener.on("error", reject);
    listener.listen(0, "127.0.0.1", () => {
      const address = listener.address();
      listener.close();
      if (typeof address === "object" && address) {
        resolve(address.port);
      } else {
        reject(new Error("Could not determine local port"));
      }
    });
  });
}

beforeAll(async () => {
  const mongoPort = await getLocalPort();
  mongoServer = await MongoMemoryReplSet.create({
    replSet: { storageEngine: "wiredTiger", count: 1, ip: "127.0.0.1" },
    instanceOpts: [{ port: mongoPort }],
  });
  await mongoServer.waitUntilRunning();
  const uri = mongoServer.getUri();
  await connectToDatabase(uri);
  server = app.listen(0, "127.0.0.1");
  global.__TEST_SERVER__ = server;
});

afterAll(async () => {
  if (server?.listening) {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
  await disconnectFromDatabase();
  if (mongoServer.state !== "stopped") {
    await mongoServer.stop();
  }
});
