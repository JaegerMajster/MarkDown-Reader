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
- zapamietywanie ostatnio otwartego folderu i pliku,
- prawy panel ze spisem tresci,
- podswietlanie aktywnej sekcji w trakcie przewijania,
- wyszukiwanie w aktualnie otwartym pliku,
- skojarzenie aplikacji z plikami Markdown w Windows,
- aktualizowanie istniejacej instalacji przy kolejnych wersjach instalatora,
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

- obsluga lokalnych obrazow z dokumentow Markdown,
- motywy kolorystyczne,
- obsluga zakladek dla kilku otwartych dokumentow.
