# MarkDown Reader

Desktopowa aplikacja Windows do czytania plikow Markdown w ciemnym interfejsie. Projekt jest zbudowany w Electronie i dziala jak normalna aplikacja: mozna ja zainstalowac, uruchamiac z menu Start oraz przypiac do paska zadan.

Projekt jest rozwijany jako open source przez **Hawkmoon Software**.

## Pobieranie

Gotowe pliki dla Windows sa dostepne w sekcji [GitHub Releases](https://github.com/JaegerMajster/MarkDown-Reader/releases).

Aktualne wydanie:

- [MarkDown.Reader.Setup.0.2.0.exe](https://github.com/JaegerMajster/MarkDown-Reader/releases/download/v0.2.0/MarkDown.Reader.Setup.0.2.0.exe) - instalator Windows; najlepszy wybor, jesli chcesz miec aplikacje w menu Start, przypiac ja do paska zadan i skojarzyc z plikami Markdown.
- [MarkDown.Reader.0.2.0.exe](https://github.com/JaegerMajster/MarkDown-Reader/releases/download/v0.2.0/MarkDown.Reader.0.2.0.exe) - wersja portable; uruchamiana bez instalacji.

## Funkcje

- renderowanie plikow `.md`, `.markdown`, `.mdown`, `.mkdn` i `.txt`,
- lewy eksplorator folderow w stylu VS Code,
- wybor dowolnego folderu z dysku,
- zapamietywanie ostatnio otwartego folderu i pliku,
- ciemny interfejs z przytwierdzonym sidebarem i gorna belka,
- prawy panel ze spisem tresci dokumentu,
- wyszukiwarka w aktualnie otwartym pliku,
- integracja instalatora Windows ze skojarzeniami plikow Markdown,
- aktualizacje istniejacej instalacji przez instalator Windows,
- obsluga podstawowego GitHub Flavored Markdown: tabele, listy zadan, bloki kodu, cytaty i linki,
- instalator Windows oraz wersja portable.

## Technologie

- Electron,
- JavaScript,
- HTML i CSS,
- marked,
- electron-builder.

## Uruchomienie developerskie

```powershell
npm install
npm run dev
```

## Budowanie aplikacji

Instalator Windows:

```powershell
npm run dist:win
```

Wersja portable:

```powershell
npm run portable:win
```

Pliki wynikowe trafiaja do katalogu `release`.

## Dokumentacja

- [Opis projektu](docs/project-overview.md)
- [Architektura](docs/architecture.md)
- [Budowanie i wydania](docs/build-and-release.md)
- [Microsoft Store](docs/microsoft-store.md)
- [Podpisywanie Windows](docs/windows-code-signing.md)
- [Prywatnosc](PRIVACY.md)
- [Hawkmoon Software Publishing](docs/hawkmoon-publishing.md)
- [Historia wydan](docs/release-notes.md)
