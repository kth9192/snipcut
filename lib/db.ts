import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";
import ws from "ws";

neonConfig.webSocketConstructor = ws;
const connectionString = `${process.env.DATABASE_URL}`;

const hostname = URL.canParse(connectionString)
  ? new URL(connectionString).hostname
  : null;

if (hostname === "localhost" || hostname === "127.0.0.1") {
  neonConfig.wsProxy = () => "localhost:8081/v1?address=postgres:5432";
  neonConfig.useSecureWebSocket = false;
  neonConfig.pipelineConnect = false;
}

// Prisma 7: 어댑터가 연결 풀을 직접 관리 → PoolConfig 객체를 전달
const adapter = new PrismaNeon({ connectionString });
const client = new PrismaClient({ adapter });

export default client;
