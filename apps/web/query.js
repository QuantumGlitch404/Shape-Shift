const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
db.token.findMany().then(t => { console.log(t); process.exit(0); });
