import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("home navbar shows Dashboard CTA for authenticated users", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  const hero = readFileSync("components/ui/hero-section-5.tsx", "utf8");

  assert.match(page, /import \{ getCurrentUser \} from "\.\.\/lib\/auth\/current-user"/);
  assert.match(page, /export default async function Home\(\)/);
  assert.match(page, /const user = await getCurrentUser\(\)/);
  assert.match(page, /<HeroSection user=\{user\} whatsappHref=\{whatsappLink\(heroMessage\)\} \/>/);
  assert.match(hero, /href=\{user \? "\/dashboard" : "\/login"\}/);
  assert.match(hero, /\{user \? "Dashboard" : "Login"\}/);
});
