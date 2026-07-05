import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("homepage renders the reusable shadcn hero with auth and WhatsApp wiring", () => {
  const page = readFileSync("app/page.tsx", "utf8");

  assert.match(page, /import \{ HeroSection \} from "\.\.\/components\/ui\/hero-section-5"/);
  assert.match(page, /const user = await getCurrentUser\(\)/);
  assert.match(page, /<HeroSection\s+user=\{user\}\s+whatsappHref=\{whatsappLink\(heroMessage\)\}\s*\/>/);
  assert.doesNotMatch(page, /<nav className="sticky top-0/);
});

test("hero component uses local Meka Asia assets and preserves required CTAs", () => {
  const hero = readFileSync("components/ui/hero-section-5.tsx", "utf8");

  assert.match(hero, /'use client'/);
  assert.match(hero, /export function HeroSection/);
  assert.match(hero, /type HeroSectionProps/);
  assert.match(hero, /user: \{ id: string; role: string \} \| null/);
  assert.match(hero, /href=\{user \? "\/dashboard" : "\/login"\}/);
  assert.match(hero, /\{user \? "Dashboard" : "Login"\}/);
  assert.match(hero, /href=\{whatsappHref\}/);
  assert.match(hero, /Dream home in Lombok/);
  assert.match(hero, /Konsultasi via WhatsApp/);
  assert.match(hero, /<video/);
  assert.match(hero, /autoPlay/);
  assert.match(hero, /muted/);
  assert.match(hero, /playsInline/);
  assert.match(hero, /\/hero\/hero-video\.mp4/);
  assert.doesNotMatch(hero, /\/hero\/architectural-blocks-hero\.png/);
  assert.doesNotMatch(hero, /Selected portfolio|Green Tamarin|Berdiri|Award/);
  assert.match(hero, /\/brand\/meka-asia-logo-new\.png/);
  assert.match(hero, /\/logos\/green-asia-marquee\.png/);
  assert.doesNotMatch(hero, /tailark|Build 10x Faster|dna-video|html\.tailus\.io|nvidia\.svg/);
});

test("homepage portfolio cards keep Green Asia and Polinesia last", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  const projectsSource = page.match(/const projects = \[([\s\S]*?)\];/)?.[1];
  assert.ok(projectsSource);
  const projectNames = Array.from(projectsSource.matchAll(/name: "([^"]+)"/g), (match) => match[1]);

  assert.deepEqual(projectNames, ["Living Asia", "Green Tamarin", "Lavida", "Melanesia", "Green Asia", "Polinesia"]);
});

test("shadcn UI dependency files exist at the default ui path", () => {
  for (const path of [
    "lib/utils.ts",
    "components/ui/button.tsx",
    "components/ui/infinite-slider.tsx",
    "components/ui/progressive-blur.tsx",
  ]) {
    assert.equal(existsSync(path), true, `${path} should exist`);
  }

  assert.match(readFileSync("components/ui/button.tsx", "utf8"), /@radix-ui\/react-slot/);
  assert.match(readFileSync("components/ui/button.tsx", "utf8"), /class-variance-authority/);
  assert.match(readFileSync("components/ui/infinite-slider.tsx", "utf8"), /react-use-measure/);
  assert.match(readFileSync("components/ui/infinite-slider.tsx", "utf8"), /speedOnHover/);
  assert.match(readFileSync("components/ui/progressive-blur.tsx", "utf8"), /motion\/react/);
});
