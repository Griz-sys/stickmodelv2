// Set a user's password directly in the database (uses DATABASE_URL from .env).
//
//   node scripts/set-password.js                         -> lists admin accounts
//   node scripts/set-password.js <email> <new-password>  -> sets that user's password

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const [email, password] = process.argv.slice(2);

  if (!email) {
    const admins = await prisma.user.findMany({
      where: { role: 'admin' },
      select: { email: true, name: true },
    });
    console.log('Admin accounts:');
    admins.forEach((a) => console.log(`  ${a.email}  (${a.name})`));
    console.log('\nUsage: node scripts/set-password.js <email> <new-password>');
    return;
  }

  if (!password || password.length < 6) {
    console.error('Password must be at least 6 characters.');
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });
  if (!user) {
    console.error(`No user found with email ${email}`);
    process.exitCode = 1;
    return;
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(password, 10) },
  });
  console.log(`Password updated for ${user.email} (${user.role}).`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
