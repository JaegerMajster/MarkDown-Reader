# MarkDown Reader

Desktopowa aplikacja Windows do czytania plikow Markdown w ciemnym interfejsie. Projekt jest zbudowany w Electronie i dziala jak normalna aplikacja: mozna ja zainstalowac, uruchamiac z menu Start oraz przypiac do paska zadan.

## Funkcje

- renderowanie plikow `.md`, `.markdown`, `.mdown`, `.mkdn` i `.txt`,
- lewy eksplorator folderow w stylu VS Code,
- wybor dowolnego folderu z dysku,
- ciemny interfejs z przytwierdzonym sidebarem i gorna belka,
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
