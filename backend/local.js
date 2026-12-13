import { randomBytes } from "node:crypto";
process.env.DEMO = "1";
process.env.JWT_SECRET = randomBytes(48).toString("hex");
process.env.ADMIN_EMAIL = "studio@example.com";
process.env.ADMIN_PASSWORD = "FormaDemo123";
await import("./server.js");
