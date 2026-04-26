# Opis projektu

## Cel

MarkDown Reader to prosta desktopowa aplikacja do wygodnego czytania dokumentacji zapisanej w Markdown. Ma dzialac lokalnie, szybko otwierac foldery z dokumentami i renderowac pliki w ciemnym, skupionym interfejsie.

## Zakres MVP

- otwieranie dowolnego folderu z dysku,
- wyswietlanie drzewa folderow i obslugiwanych plikow,
- wybor pliku z eksploratora,
- renderowanie Markdown do HTML,
- przewijanie tylko tresci dokumentu,
- stale widoczne menu boczne i gorna belka,
- kontrolki okna: minimalizacja, maksymalizacja, zamkniecie,
- budowanie instalatora Windows.

## Obslugiwane pliki

Aplikacja pokazuje i otwiera pliki z rozszerzeniami:

- `.md`,
- `.markdown`,
- `.mdown`,
- `.mkdn`,
- `.txt`.

## Decyzje produktowe

Interfejs jest celowo oszczedny. Aplikacja nie jest edytorem, tylko czytnikiem, wiec priorytetem sa:

- szybki wybor folderu,
- czytelny podglad,
- niska liczba rozpraszajacych elementow,
- zachowanie podobne do narzedzi developerskich.

## Pomysly na dalszy rozwoj

- wyszukiwarka w aktualnym folderze,
- spis tresci generowany z naglowkow,
- historia ostatnio otwieranych folderow,
- zapamietywanie ostatniego pliku,
- obsluga lokalnych obrazow z dokumentow Markdown,
- motywy kolorystyczne,
- skojarzenie aplikacji z plikami `.md` w Windows.
