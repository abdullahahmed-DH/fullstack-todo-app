import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";

const prisma = new PrismaClient();

const USER_COUNT = 10;
const TODOS_PER_USER = 5;

async function main() {
  // Keep a stable, known user for logging in / testing.
  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: { name: "Alice", email: "alice@example.com" },
  });

  const users = [alice];

  for (let i = 0; i < USER_COUNT; i++) {
    const user = await prisma.user.create({
      data: {
        name: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
      },
    });
    users.push(user);
  }

  for (const user of users) {
    await prisma.todo.createMany({
      data: Array.from({ length: TODOS_PER_USER }, () => {
        const title = faker.lorem.sentence({ min: 3, max: 6 });
        return {
          title,
          slug: `${faker.helpers.slugify(title).toLowerCase()}-${faker.string.alphanumeric(6).toLowerCase()}`,
          body: faker.helpers.maybe(() => faker.lorem.paragraph(), {
            probability: 0.7,
          }),
          completed: faker.datatype.boolean(),
          authorId: user.id,
        };
      }),
    });
  }

  console.log(
    `Seeded ${users.length} users and ${users.length * TODOS_PER_USER} todos.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
