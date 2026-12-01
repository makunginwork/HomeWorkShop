const { PrismaClient } = require('@prisma/client');
require('./_load-env')();

if (!process.env.DATABASE_URL) {
  console.error('❌ Missing DATABASE_URL in environment or .env');
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const pCount = await prisma.portfolio.count();
  const imgCount = await prisma.portfolioImage.count();
  const cCount = await prisma.category.count();
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true, slug: true, sortOrder: true },
  });
  const reviewsCount = await prisma.review.count();

  console.log('--- DATABASE STATUS ---');
  console.log(`Portfolios: ${pCount}`);
  console.log(`Portfolio Images: ${imgCount}`);
  console.log(`Reviews: ${reviewsCount}`);
  console.log(`Categories (${cCount}):`);
  categories.forEach((c) => console.log(`  [${c.sortOrder}] ${c.name} (${c.slug})`));
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
