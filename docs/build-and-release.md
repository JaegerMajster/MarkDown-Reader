# Budowanie i wydania

## Wymagania

- Windows,
- Node.js,
- npm.

## Instalacja zaleznosci

```powershell
npm install
```

## Tryb developerski

```powershell
npm run dev
```

## Instalator Windows

```powershell
npm run dist:win
```

Wynik pojawi sie w katalogu `release`.

Instalator:

- pozwala wybrac katalog instalacji,
- tworzy skrot w menu Start,
- tworzy skrot na pulpicie,
- instaluje aplikacje jako `MarkDown Reader`.

Publiczny asset w GitHub Releases ma nazwe:

```text
MarkDown.Reader.Setup.0.1.0.exe
```

## Wersja portable

```powershell
npm run portable:win
```

Ta wersja nie wymaga instalacji.

Publiczny asset w GitHub Releases ma nazwe:

```text
MarkDown.Reader.0.1.0.exe
```

## Ikona

Ikona jest generowana przez:

```powershell
npm run make:icon
```

Skrypt zapisuje plik `build/icon.ico`, ktory jest uzywany przez Electron i electron-builder.

## Pliki ignorowane

Do repozytorium nie powinny trafiac:

- `node_modules/`,
- `release/`,
- `dist/`,
- logi.

Te sciezki sa wpisane w `.gitignore`.

## Publikacja release

Wydania sa publikowane na GitHubie:

```text
https://github.com/JaegerMajster/MarkDown-Reader/releases
```

Do release nalezy dolaczac tylko pliki dla uzytkownika koncowego, czyli instalator i wersje portable. Pliki `builder-debug.yml`, `builder-effective-config.yaml` oraz `.blockmap` nie sa wymagane do zwyklego pobrania aplikacji.
