import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const updates: [number, string, number, string][] = [
  [1, 'laptop', 1, 'fa-solid fa-laptop'],
  [2, 'pc', 2, 'fa-solid fa-desktop'],
  [3, 'man-hinh', 3, 'fa-solid fa-display'],
  [4, 'mainboard', 4, 'fa-solid fa-microchip'],
  [5, 'cpu', 5, 'fa-solid fa-microchip'],
  [6, 'vga', 6, 'fa-solid fa-vr-cardboard'],
  [7, 'ram', 7, 'fa-solid fa-memory'],
  [8, 'o-cung', 8, 'fa-solid fa-hard-drive'],
  [9, 'case', 9, 'fa-solid fa-server'],
  [10, 'tan-nhiet', 10, 'fa-solid fa-fan'],
  [11, 'nguon', 11, 'fa-solid fa-bolt'],
  [12, 'ban-phim', 12, 'fa-solid fa-keyboard'],
  [13, 'chuot', 13, 'fa-solid fa-computer-mouse'],
  [14, 'ghe', 14, 'fa-solid fa-chair'],
  [15, 'tai-nghe', 15, 'fa-solid fa-headphones'],
  [16, 'loa', 16, 'fa-solid fa-volume-high'],
  [17, 'console', 17, 'fa-solid fa-gamepad'],
  [18, 'phu-kien', 18, 'fa-solid fa-plug'],
  [19, 'thiet-bi-van-phong', 19, 'fa-solid fa-print'],
  [20, 'sac-du-phong', 20, 'fa-solid fa-battery-full'],
  [21, 'thiet-bi-mang', 21, 'fa-solid fa-wifi'],
];

async function main() {
  for (const [id] of updates) {
    await prisma.category.update({
      where: { id },
      data: { slug: `tmp_cat_${id}` },
    });
  }
  for (const [id, slug, sortOrder, icon] of updates) {
    await prisma.category.update({
      where: { id },
      data: { slug, sortOrder, icon },
    });
  }

  // Clean up synthetic Model-L* junk products that were randomly placed in wrong categories
  const junkProducts = await prisma.product.findMany({
    where: { name: { contains: 'Model-L' } },
    select: { id: true, name: true },
  });

  let deletedCount = 0;
  let archivedCount = 0;
  for (const prod of junkProducts) {
    try {
      await prisma.product.delete({ where: { id: prod.id } });
      deletedCount++;
    } catch {
      await prisma.product.update({
        where: { id: prod.id },
        data: { status: 'ARCHIVED' },
      });
      archivedCount++;
    }
  }

  console.log(
    `SYNC_OK: categories=${updates.length}, junkDeleted=${deletedCount}, junkArchived=${archivedCount}`,
  );
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
