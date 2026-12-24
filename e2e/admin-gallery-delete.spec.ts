import { expect, Page, test } from "@playwright/test";

const adminEmail = process.env.E2E_ADMIN_EMAIL ?? "";
const adminPassword = process.env.E2E_ADMIN_PASSWORD ?? "";

const createDataImage = (label: string) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='180'><rect width='320' height='180' fill='%23e5e7eb'/><text x='10' y='40' fill='%231f2937' font-size='16'>${encodeURIComponent(label)}</text></svg>`;

const addGalleryImage = async (page: Page, imageLabel: string) => {
  await page.getByRole("button", { name: "이미지 추가" }).click();

  const testImage = createDataImage(imageLabel);
  await page.getByPlaceholder("이미지 URL 또는 업로드").fill(testImage);
  await page.getByRole("button", { name: "추가" }).click();
};

test.describe("admin gallery delete", () => {
  test.skip(!adminEmail || !adminPassword, "E2E admin credentials are not configured");

  test("removes an image without showing a false empty-image error", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("이메일").fill(adminEmail);
    await page.getByLabel("비밀번호").fill(adminPassword);
    await page.getByRole("button", { name: "로그인" }).click();

    await expect(page).toHaveURL(/\/admin\/programs/);

    await page.goto("/admin/gallery");
    await expect(page.getByRole("heading", { name: "갤러리 관리" })).toBeVisible();

    const cards = page.getByTestId("admin-gallery-card");
    const beforeCount = await cards.count();

    if (beforeCount < 2) {
      await addGalleryImage(page, `admin-e2e-${Date.now()}-seed`);
      await expect(cards).toHaveCount(beforeCount + 1, { timeout: 15000 });
      await addGalleryImage(page, `admin-e2e-${Date.now()}-seed`);
      await expect(cards).toHaveCount(Math.max(beforeCount + 2, 2), { timeout: 15000 });
    }

    const currentCount = await cards.count();

    const latestCard = cards.last();
    await latestCard.hover();
    await latestCard.getByTestId("admin-gallery-delete-button").click();

    const deleteDialog = page.getByRole("dialog", { name: "이미지 삭제" });
    await expect(deleteDialog).toBeVisible();
    await deleteDialog.getByRole("button", { name: "삭제" }).click();

    await expect(deleteDialog).toBeHidden();
    await expect(cards).toHaveCount(currentCount - 1, { timeout: 15000 });
    await expect(page.getByTestId("admin-gallery-empty")).toHaveCount(0);
    await expect(page.getByText(/사진이 없습니다/)).toHaveCount(0);
  });
});
