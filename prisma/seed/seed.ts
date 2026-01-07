import { hash } from 'bcrypt';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const password = 'password';
  const hashPassword = await hash(password, 10);

  const user = await prisma.user.createMany({
    data: [
      {
        email: 'tes1@gmail.com',
        username: 'tes1',
        password: hashPassword,
      },
      {
        email: 'tes2@gmail.com',
        username: 'tes2',
        password: hashPassword,
      },
      {
        email: 'tes3@gmail.com',
        username: 'tes3',
        password: hashPassword,
      },
    ],
  });

  const category = await prisma.category.createMany({
    data: [{ name: 'Action' }, { name: 'MMORPG' }, { name: 'Puzzle' }],
  });

  console.log(user, category);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
