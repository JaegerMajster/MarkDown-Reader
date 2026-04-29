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
- instaluje aplikacje jako `MarkDown Reader`,
- rejestruje aplikacje jako przegladarke plikow Markdown.

Rejestrowane rozszerzenia:

- `.md`,
- `.markdown`,
- `.mdown`,
- `.mkdn`.

## Aktualizacje instalatora

Instalator NSIS rozpoznaje poprzednia instalacje po stabilnym `appId` aplikacji. Tego identyfikatora nie nalezy zmieniac po pierwszym publicznym wydaniu:

```json
"appId": "pl.local.markdown-reader"
```

Przed zbudowaniem nowego instalatora nalezy podbic `version` w `package.json`. Dzieki temu instalator jest traktowany jako nowsza wersja tej samej aplikacji i aktualizuje istniejaca instalacje zamiast sugerowac osobna kopie.

Konfiguracja instalatora nie pozwala zmieniac katalogu instalacji podczas zwyklej instalacji/aktualizacji. Jezeli potrzebna jest calkowicie czysta instalacja, najpierw odinstaluj aplikacje z Windows, a potem uruchom nowy instalator.

Publiczny asset w GitHub Releases ma nazwe:

```text
MarkDown.Reader.Setup.<version>.exe
```

## Wersja portable

```powershell
npm run portable:win
```

Ta wersja nie wymaga instalacji.

Publiczny asset w GitHub Releases ma nazwe:

```text
MarkDown.Reader.<version>.exe
```

## Paczka Microsoft Store

```powershell
npm run store:win
```

Ta komenda buduje paczke `appx` przeznaczona do procesu publikacji w Microsoft Store. Dla Store paczka nie musi byc podpisana lokalnym certyfikatem; Store podpisuje ja podczas procesu publikacji.

Przed finalnym uploadem trzeba upewnic sie, ze wartosci `Package/Identity/Name` i `Package/Identity/Publisher` z Partner Center zgadzaja sie z manifestem paczki. Szczegoly sa w [Microsoft Store](microsoft-store.md).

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

## Weryfikacja podpisow

Przed publikacja publicznego release sprawdz podpisy plikow:

```powershell
npm run verify:signatures
```

Jezeli wynik pokazuje `NotSigned`, Windows Smart App Control moze zablokowac aplikacje na komputerach uzytkownikow. Szczegoly sa w [Podpisywanie Windows](windows-code-signing.md).
