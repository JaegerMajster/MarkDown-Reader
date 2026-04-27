# Architektura

## Przeglad

Aplikacja jest klasyczna aplikacja Electron z podzialem na trzy warstwy:

- proces glowny Electron,
- preload z bezpiecznym API,
- renderer HTML/CSS/JavaScript.

## Proces glowny

Plik: `src/main.js`

Odpowiada za:

- tworzenie okna aplikacji,
- wybor folderu przez systemowy dialog,
- czytanie drzewa katalogow,
- czytanie tresci plikow,
- otwieranie linkow zewnetrznych w systemowej przegladarce,
- systemowe akcje okna: minimalizacja, maksymalizacja i zamkniecie.
- obsluge pliku przekazanego przez Windows przy otwieraniu dokumentu Markdown.

Proces glowny nie renderuje UI. Udostepnia funkcje rendererowi przez IPC.

## Preload

Plik: `src/preload.js`

Odpowiada za:

- wystawienie kontrolowanego API `window.markdownReader`,
- renderowanie Markdown przez `marked`,
- podstawowe czyszczenie HTML przed wstawieniem do DOM,
- przekazywanie akcji okna do procesu glownego.

Renderer nie ma bezposredniego dostepu do Node.js ani Electron API.

## Renderer

Pliki:

- `src/renderer/index.html`,
- `src/renderer/app.js`,
- `src/renderer/styles.css`.

Odpowiada za:

- eksplorator plikow,
- stan wybranego folderu i pliku,
- zapamietywanie ostatniej sesji w `localStorage`,
- renderowanie podgladu dokumentu,
- generowanie spisu tresci z naglowkow dokumentu,
- wyszukiwanie w aktualnym pliku,
- otwieranie dokumentu przekazanego przez integracje systemowa,
- layout aplikacji,
- obsluge przyciskow UI.

## Layout

Glowny layout jest zamkniety w wysokosci `100vh`. `body`, `app-shell`, `sidebar` i `reader` maja zablokowany overflow, a przewijanie odbywa sie tylko w `.content-wrap`. Dzieki temu sidebar, gorna belka i prawy panel spisu tresci pozostaja stale widoczne.

## Bezpieczenstwo

Wazne decyzje:

- `contextIsolation: true`,
- `nodeIntegration: false`,
- renderer korzysta tylko z API wystawionego w preload,
- linki HTTP/HTTPS sa otwierane przez `shell.openExternal`,
- HTML z Markdown przechodzi przez proste czyszczenie blokujace skrypty, event handlery i `javascript:` URL.

W przyszlosci warto zastapic wlasny sanitizer biblioteka typu DOMPurify, jesli aplikacja bedzie otwierac dokumenty z niezaufanych zrodel.
