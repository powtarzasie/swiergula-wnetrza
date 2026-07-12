# Obrazy wygenerowane — materiał demonstracyjny

**Wszystkie pliki w tym katalogu zostały wygenerowane modelem GPT Image 2 (Higgsfield)**
jako spójne stylistycznie makiety do prezentacji układu strony.

- NIE są to fotografie zrealizowanych zleceń i nie wolno ich tak przedstawiać.
- Oryginalne materiały marki (portret fotografa) znajdują się w `public/images/brand/`.
- Pliki źródłowe (pełna rozdzielczość) leżą w `assets-src/generated/`.

## Jak podmienić na prawdziwe fotografie

1. Wrzuć oryginalne zdjęcia (JPG/PNG, min. 2048 px szerokości) do `assets-src/generated/`
   pod tymi samymi nazwami (np. `s1-salon.png`) — zachowaj proporcje: 3:2, 2:3, 1:1 lub 16:9.
2. Uruchom `npm run images` — powstaną warianty AVIF/WebP/JPG we właściwych rozmiarach.
3. Szczegółowa instrukcja: strona `/guide` w uruchomionym serwisie.
