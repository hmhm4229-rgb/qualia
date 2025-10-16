import { test, expect } from "@playwright/test";

test.describe("Questions API", () => {
  test("returns seeded questions", async ({ request }) => {
    const res = await request.get("/api/questions?limit=20");
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(Array.isArray(data.questions)).toBeTruthy();
    expect(data.questions.length).toBeGreaterThanOrEqual(3);

    const subjects = new Set(data.questions.map((q: any) => q.subject?.key));
    expect(subjects).toEqual(expect.arrayContaining(["law", "physchem", "property_fire"]));
  });
});
