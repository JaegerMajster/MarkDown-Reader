# Podpisywanie Windows

## Problem

Windows Smart App Control moze blokowac aplikacje, ktore sa nieznane, niepodpisane albo nie maja reputacji w uslugach Microsoft. Dotyczy to szczegolnie publicznie pobieranych plikow `.exe`.

W przypadku MarkDown Reader dotyczy to:

- instalatora `MarkDown Reader Setup <version>.exe`,
- wersji portable `MarkDown Reader <version>.exe`,
- glownego pliku aplikacji w `release/win-unpacked/MarkDown Reader.exe`,
- pomocniczych binariow pakowanych przez Electron.

## Jak sprawdzic podpis

```powershell
npm run verify:signatures
```

Albo recznie:

```powershell
Get-AuthenticodeSignature "release\MarkDown Reader Setup 0.2.0.exe"
Get-AuthenticodeSignature "release\MarkDown Reader 0.2.0.exe"
```

Status `NotSigned` oznacza, ze plik nie ma podpisu Authenticode.

## Docelowe rozwiazanie

Publiczne wydania dla Windows powinny byc podpisywane certyfikatem code signing wydanym przez zaufane CA. Dla najlepszej reputacji SmartScreen/Smart App Control najczesciej uzywa sie:

- EV Code Signing Certificate,
- albo uslugi typu Azure Trusted Signing, jezeli konto i organizacja spelniaja wymagania.

Samo podpisanie zwyklym certyfikatem OV pomaga, ale nowe pliki nadal moga potrzebowac czasu i pobran, zeby zbudowac reputacje. Pliki niepodpisane sa najbardziej narazone na blokade.

Alternatywa bez kupowania klasycznego certyfikatu to dystrybucja przez Microsoft Store. Dla paczek AppX/MSIX przeznaczonych do Store lokalny podpis nie jest wymagany, bo Store podpisuje pakiet podczas publikacji. Szczegoly sa w [Microsoft Store](microsoft-store.md).

## Konfiguracja electron-builder

Electron-builder potrafi podpisywac buildy Windows, jezeli srodowisko ma poprawnie skonfigurowany certyfikat. Najczesciej uzywane sa zmienne srodowiskowe:

```powershell
$env:CSC_LINK="C:\path\to\certificate.pfx"
$env:CSC_KEY_PASSWORD="haslo-do-certyfikatu"
npm run dist:win
npm run portable:win
```

Nie commituj certyfikatu `.pfx`, hasel ani tokenow do repozytorium.

## Co nie rozwiazuje problemu publicznie

- Self-signed certificate: moze pomoc lokalnie po recznym zaufaniu certyfikatowi, ale nie buduje publicznego zaufania dla innych uzytkownikow.
- Zmienianie nazwy pliku `.exe`: nie daje reputacji.
- Ponowne pakowanie tej samej aplikacji: kazdy nowy hash pliku zaczyna praktycznie od zera.
- Portable zamiast instalatora: portable tez jest plikiem `.exe` i tez moze byc zablokowany.

## Tymczasowe obejscia dla testow

Na wlasnym komputerze mozna:

- uruchamiac aplikacje z trybu developerskiego `npm run dev`,
- tymczasowo wylaczyc Smart App Control, jezeli system na to pozwala,
- testowac podpis self-signed po recznym dodaniu certyfikatu do zaufanych.

To sa obejscia developerskie, nie dobre rozwiazania dla publicznych release.
