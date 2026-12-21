import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const updates: [number, string, number][] = [
  [1, 'laptop', 1],
  [2, 'pc', 2],
  [3, 'man-hinh', 3],
  [4, 'mainboard', 4],
  [5, 'cpu', 5],
  [6, 'vga', 6],
  [7, 'ram', 7],
  [8, 'o-cung', 8],
  [9, 'case', 9],
  [10, 'tan-nhiet', 10],
  [11, 'nguon', 11],
  [12, 'ban-phim', 12],
  [13, 'chuot', 13],
  [14, 'ghe', 14],
  [15, 'tai-nghe', 15],
  [16, 'loa', 16],
  [17, 'console', 17],
  [18, 'phu-kien', 18],
  [19, 'thiet-bi-van-phong', 19],
  [20, 'sac-du-phong', 20],
  [21, 'thiet-bi-mang', 21],
];

async function main() {
  for (const [id] of updates) {
    await prisma.category.update({
      where: { id },
      data: { slug: `tmp_cat_${id}` },
    });
  }
  for (const [id, slug, sortOrder] of updates) {
    await prisma.category.update({
      where: { id },
      data: { slug, sortOrder },
    });
  }
  console.log('UPDATED_CATEGORIES_OK');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
