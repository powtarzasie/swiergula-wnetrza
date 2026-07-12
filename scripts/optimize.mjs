/* Pipeline optymalizacji obrazów.
   Wejście:  assets-src/generated/*.{png,jpg}  (oryginały wygenerowane GPT Image 2)
             assets-src/brand/*.{png,jpg}      (oryginalne materiały marki, np. portret)
   Wyjście:  public/images/generated/  i  public/images/brand/
             — warianty AVIF / WebP / JPG w szerokościach 640, 1080, 1600, 2048
   Uruchomienie: npm run images */

import sharp from 'sharp';
import { readdir, mkdir, writeFile } from 'fs/promises';
import { join, parse } from 'path';

const WIDTHS = [640, 1080, 1600, 2048];
const JOBS = [
  { src: 'assets-src/generated', out: 'public/images/generated' },
  { src: 'assets-src/brand', out: 'public/images/brand' },
];

const manifest = {};

for (const job of JOBS) {
  await mkdir(job.out, { recursive: true });
  let files = [];
  try {
    files = (await readdir(job.src)).filter((f) => /\.(png|jpe?g)$/i.test(f));
  } catch {
    console.warn(`Pomijam ${job.src} — katalog nie istnieje.`);
    continue;
  }

  for (const file of files) {
    const name = parse(file).name;
    const input = sharp(join(job.src, file));
    const meta = await input.metadata();
    manifest[name] = { width: meta.width, height: meta.height, variants: [] };

    for (const w of WIDTHS) {
      if (w > meta.width) continue;
      const base = input.clone().resize({ width: w, withoutEnlargement: true });
      await base.clone().avif({ quality: 62 }).toFile(join(job.out, `${name}-${w}.avif`));
      await base.clone().webp({ quality: 78 }).toFile(join(job.out, `${name}-${w}.webp`));
      await base.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(join(job.out, `${name}-${w}.jpg`));
      manifest[name].variants.push(w);
    }
    /* jeżeli oryginał jest mniejszy niż 2048 — dodaj wariant w pełnym rozmiarze */
    if (meta.width < 2048 && !manifest[name].variants.includes(meta.width)) {
      const w = meta.width;
      await input.clone().avif({ quality: 62 }).toFile(join(job.out, `${name}-${w}.avif`));
      await input.clone().webp({ quality: 78 }).toFile(join(job.out, `${name}-${w}.webp`));
      await input.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(join(job.out, `${name}-${w}.jpg`));
      manifest[name].variants.push(w);
    }
    console.log(`✓ ${name} (${meta.width}×${meta.height}) → ${manifest[name].variants.join(', ')}`);
  }
}

await writeFile('assets-src/manifest.json', JSON.stringify(manifest, null, 2));
console.log('Zapisano assets-src/manifest.json');
