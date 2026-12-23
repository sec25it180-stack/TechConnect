const prisma = require("./db");

async function testConnection() {
  try {
    await prisma.$connect();
    console.log("PRISMA CONNECTED SUCCESSFULLY");
  } catch (error) {
    console.log("ERROR:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();