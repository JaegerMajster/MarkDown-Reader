# Hawkmoon Software Publishing

## Cel

Ten dokument jest bazowa lista zasad dla aplikacji open source publikowanych jako Hawkmoon Software. Ma pomagac przechodzic przez Microsoft Store i unikac powtarzalnych problemow z podpisami, privacy policy, identyfikatorami paczek oraz dokumentacja.

## Zasady marki

- Publisher/display name: `Hawkmoon Software`.
- Kod zrodlowy kazdej aplikacji powinien byc publiczny na GitHubie.
- Kazda aplikacja powinna miec README, privacy policy, changelog/release notes i support przez GitHub Issues.
- Jezeli aplikacja nie zbiera danych, napisz to wprost w privacy policy.
- Nie dodawaj telemetry, analytics ani reklam bez swiadomej decyzji i aktualizacji privacy policy.

## Minimalny zestaw plikow w kazdym repo

- `README.md`,
- `PRIVACY.md`,
- `LICENSE`,
- `docs/build-and-release.md`,
- `docs/microsoft-store.md`,
- `docs/windows-code-signing.md`,
- `docs/release-notes.md`,
- `.gitignore`.

## Minimalne pola `package.json`

```json
{
  "author": "Hawkmoon Software",
  "license": "MIT",
  "homepage": "https://github.com/<owner>/<repo>#readme",
  "repository": {
    "type": "git",
    "url": "https://github.com/<owner>/<repo>.git"
  },
  "bugs": {
    "url": "https://github.com/<owner>/<repo>/issues"
  }
}
```

## Microsoft Store checklist

Przed submission:

- nazwa aplikacji zarezerwowana w Partner Center,
- `Package/Identity/Name` wpisane w konfiguracje AppX/MSIX,
- `Package/Identity/Publisher` wpisane w konfiguracje AppX/MSIX,
- `PublisherDisplayName` ustawione na `Hawkmoon Software`,
- privacy policy URL publicznie dostepny,
- support URL publicznie dostepny,
- opis aplikacji bez obietnic, ktorych aplikacja nie spelnia,
- screenshoty aktualnej wersji,
- kategoria dobrana do faktycznego zastosowania,
- rating/age questionnaire wypelniony zgodnie z funkcjami,
- aplikacja uruchamia sie bez dodatkowych recznych krokow,
- brak zbednej sieci, telemetry i reklam, jezeli aplikacja ich nie potrzebuje.

## Rekomendowane URL-e dla Store listing

Dla tej aplikacji:

- Website: `https://github.com/JaegerMajster/MarkDown-Reader`
- Support: `https://github.com/JaegerMajster/MarkDown-Reader/issues`
- Privacy policy: `https://github.com/JaegerMajster/MarkDown-Reader/blob/main/PRIVACY.md`

W przyszlosci warto utworzyc prosta strone organizacyjna Hawkmoon Software, np. GitHub Pages, i uzywac stabilnych URL-i:

- `https://hawkmoon-software.github.io/<app>/`
- `https://hawkmoon-software.github.io/<app>/privacy`
- `https://github.com/<owner>/<repo>/issues`

## Release checklist

Przed publikacja:

1. Podbij `version`.
2. Zaktualizuj `docs/release-notes.md`.
3. Zbuduj paczki:

```powershell
npm run dist:win
npm run portable:win
npm run store:win
```

4. Sprawdz podpisy buildow `.exe`:

```powershell
npm run verify:signatures
```

5. Dla GitHub Releases zalacz tylko pliki dla uzytkownika koncowego.
6. Dla Microsoft Store uzyj paczki AppX/MSIX zgodnej z identity z Partner Center.

## Rzeczy, ktore zwiekszaja szanse akceptacji

- jasny opis jednej glownej funkcji aplikacji,
- brak ukrytych instalatorow i downloaderow,
- brak automatycznego pobierania wykonywalnych plikow,
- brak nieudokumentowanego zbierania danych,
- poprawny privacy policy URL,
- poprawny support URL,
- mozliwosc uruchomienia aplikacji przez reviewera bez zakladania konta,
- UI zgodne z deklarowanymi funkcjami,
- zgodnosc nazwy, ikony i publishera miedzy Store a aplikacja.

## Czego nie da sie zagwarantowac

Nie da sie zagwarantowac akceptacji kazdej aplikacji. Microsoft Store review moze odrzucic aplikacje z powodow polityk, nazwy, opisu, privacy URL, zawartosci, problemow technicznych albo zachowania aplikacji w sandboxie Store. Ten dokument minimalizuje ryzyko, ale nie usuwa review.
