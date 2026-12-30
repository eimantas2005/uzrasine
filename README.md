# Mano užrašai

Paprasta Angular 19 ir TypeScript aplikacija. Ji sukurta pagal ankstesnio KMI projekto struktūrą.

## Paleidimas

1. Įdiekite Node.js 22 (kartu įdiegiamas npm).
2. Išarchyvuokite ZIP ir atidarykite aplanką `kmi` su Visual Studio Code.
3. Atidarykite terminalą tame aplanke ir paleiskite:

```sh
npm ci
npm start
```

4. Naršyklėje atidarykite `http://localhost:4200`.
5. Serverį sustabdysite terminale paspaudę Ctrl+C.

Projekto aplanko pavadinimas `kmi` paliktas iš ankstesnės užduoties.

## Kaip veikia

- Užrašai saugomi Firebase Realtime Database kelyje `uzrasai`.
- `ngOnInit()` klausosi duomenų bazės ir atnaujina sąrašą puslapyje.
- Įvedus pavadinimą ir tekstą, „Pridėti“ sukuria naują užrašą.
- „Redaguoti“ įkelia pasirinktą užrašą į formą, o „Išsaugoti“ atnaujina tą patį įrašą.
- „Atšaukti“ nutraukia redagavimą. „Ištrinti“ pašalina užrašą iš duomenų bazės.
- `[(ngModel)]` susieja formos laukus su komponento kintamaisiais.

Pagrindinis failas: `src/app/app.component.ts`. Jame yra Firebase konfigūracija, HTML šablonas, CSS ir TypeScript logika.

Firebase konsolėje Realtime Database taisyklės turi leisti skaityti ir rašyti kelią `uzrasai`.

## Kompiliavimas

```sh
npm run build
```

ZIP faile nėra `node_modules`, `.angular` ir `.git` aplankų. Priklausomybes atkuria `npm ci`.
