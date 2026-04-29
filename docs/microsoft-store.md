# Microsoft Store

## Cel

Microsoft Store jest darmowa sciezka dystrybucji dla indywidualnego developera, ktora moze ominac problem niepodpisanych plikow `.exe`. Dla paczek AppX/MSIX przeznaczonych do Store lokalny podpis nie jest wymagany, bo Store podpisuje aplikacje w procesie publikacji.

## Pierwsza konfiguracja w Partner Center

1. Wejdz do Partner Center.
2. Utworz nowa aplikacje.
3. Zarezerwuj nazwe aplikacji, np. `MarkDown Reader`.
4. W sekcji identity/package identity odczytaj wartosci:
   - `Package/Identity/Name`,
   - `Package/Identity/Publisher`,
   - `PublisherDisplayName`.

Te wartosci sa krytyczne. Jezeli paczka AppX ma inna identity niz aplikacja zarezerwowana w Partner Center, upload moze zostac odrzucony.

## Build testowy

```powershell
npm run store:win
```

Wynik pojawi sie w katalogu `release`.

Jezeli build przerwie sie bledem `0x800700e1`, lokalny Microsoft Defender zablokowal jeden z plikow Electron podczas pakowania. W naszych testach dotyczylo to `ffmpeg.dll` w `release/win-unpacked`. To jest blokada lokalnego antywirusa podczas budowania, a nie blad kodu aplikacji.

Mozliwe obejscia developerskie:

- dodac katalog projektu albo `release/win-unpacked` do wykluczen Defendera na czas budowania,
- w historii ochrony Windows Security oznaczyc wykrycie jako dozwolone, jesli dotyczy naszego lokalnego builda,
- budowac paczke Store w czystej maszynie wirtualnej albo w pipeline CI,
- usunac katalog `release/win-unpacked` po nieudanym buildzie i sprobowac ponownie po odblokowaniu pliku.

Nie traktuj tych obejsc jako rekomendacji dla uzytkownikow koncowych. To tylko sposob na przygotowanie paczki developerskiej.

## Identity aplikacji

Wartosci z Partner Center dla tej aplikacji:

```text
Package/Identity/Name: HawkmoonSoftware.MarkDownReaderbyHawkmoon
Package/Identity/Publisher: CN=92A08443-5A99-461F-B9E9-760655266DE8
Package/Properties/PublisherDisplayName: Hawkmoon Software
```

Te wartosci sa wpisane w `package.json` w sekcji `build.appx`.

## Upload

W Partner Center utworz submission i przejdz do sekcji packages. Microsoft rekomenduje paczki upload typu `.msixupload` albo `.appxupload`, ale akceptowane typy obejmuja rowniez `.appx` i `.appxbundle`. Jezeli Partner Center odrzuci surowy `.appx`, trzeba bedzie przygotowac wariant upload package przez Visual Studio albo MSIX Packaging Tool.

## Listing dla MarkDown Reader

Rekomendowane wartosci:

- Product name: `MarkDown Reader by Hawkmoon`
- Publisher name: `Hawkmoon Software`
- Category: `Developer tools` albo `Productivity`
- Pricing: `Free`
- Website URL: `https://github.com/JaegerMajster/MarkDown-Reader`
- Support URL: `https://github.com/JaegerMajster/MarkDown-Reader/issues`
- Privacy policy URL: `https://github.com/JaegerMajster/MarkDown-Reader/blob/main/PRIVACY.md`

Krotki opis:

```text
Dark desktop Markdown reader with a VS Code-style folder explorer, table of contents, file search, and local-first document preview.
```

Opis prywatnosci:

```text
The app reads local files selected by the user and does not collect, transmit, sell, or share personal data.
```

## Wazne roznice wobec GitHub Releases

- `npm run dist:win` tworzy klasyczny instalator `.exe` dla GitHub Releases.
- `npm run portable:win` tworzy wersje portable `.exe`.
- `npm run store:win` tworzy paczke AppX do procesu Microsoft Store.

Store nie zastapi GitHuba jako miejsca kodu zrodlowego. Najlepszy uklad:

- GitHub: kod, issues, changelog, release dla technicznych uzytkownikow.
- Microsoft Store: instalacja dla zwyklych uzytkownikow Windows.
