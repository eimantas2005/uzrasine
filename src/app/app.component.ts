import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { initializeApp } from 'firebase/app';
import { getDatabase, onValue, push, ref, remove, update } from 'firebase/database';

// Konfigūracija iš Firebase konsolės. databaseURL pridedamas Realtime Database adresui.
const firebaseConfig = {
  apiKey: 'AIzaSyATs076LGh-s9Q5Kc2blrwnFUSm5wL_gCY',
  authDomain: 'uzrasine-f94c1.firebaseapp.com',
  databaseURL: 'https://uzrasine-f94c1-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'uzrasine-f94c1',
  storageBucket: 'uzrasine-f94c1.firebasestorage.app',
  messagingSenderId: '560021202850',
  appId: '1:560021202850:web:da34ee46fa54ef394ff4fb'
};

const programa = initializeApp(firebaseConfig);
const duomenuBaze = getDatabase(programa);
const uzrasuNuoroda = ref(duomenuBaze, 'uzrasai');

interface Uzrasas {
  id: string;
  pavadinimas: string;
  tekstas: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="langelis">
      <header class="antraste">
        <h1>Mano užrašai</h1>
        <p class="paaiskinimas">Užrašai saugomi Firebase duomenų bazėje.</p>
      </header>

      <form class="forma" (ngSubmit)="issaugotiUzrasa()">
        @if (redaguojamasId) {
          <p class="paaiskinimas">Redaguojate pasirinktą užrašą.</p>
        }

        <label for="pavadinimas">Pavadinimas</label>
        <input
          id="pavadinimas"
          name="pavadinimas"
          type="text"
          [(ngModel)]="pavadinimas"
          required>

        <label for="tekstas">Tekstas</label>
        <textarea
          id="tekstas"
          name="tekstas"
          rows="5"
          [(ngModel)]="tekstas"
          required></textarea>

        <div class="mygtukai">
          <button type="submit">{{ redaguojamasId ? 'Išsaugoti' : 'Pridėti' }}</button>
          @if (redaguojamasId) {
            <button type="button" class="atsaukti" (click)="atsaukti()">Atšaukti</button>
          }
        </div>
      </form>

      <p class="klaida" role="status">{{ klaida }}</p>

      <h2>Išsaugoti užrašai</h2>

      @if (kraunama) {
        <p class="tuscia">Kraunami užrašai...</p>
      } @else if (nuskaityta && uzrasai.length === 0) {
        <p class="tuscia">Užrašų dar nėra.</p>
      }

      <ul>
        @for (uzrasas of uzrasai; track uzrasas.id) {
          <li class="uzrasas" [class.aktyvus]="uzrasas.id === redaguojamasId">
            <h3>{{ uzrasas.pavadinimas }}</h3>
            <p>{{ uzrasas.tekstas }}</p>
            <div class="mygtukai">
              <button
                type="button"
                class="redaguoti"
                [attr.aria-label]="'Redaguoti užrašą: ' + uzrasas.pavadinimas"
                (click)="pradetiRedagavima(uzrasas)">
                Redaguoti
              </button>
              <button
                type="button"
                class="trinti"
                [attr.aria-label]="'Ištrinti užrašą: ' + uzrasas.pavadinimas"
                (click)="istrintiUzrasa(uzrasas.id)">
                Ištrinti
              </button>
            </div>
          </li>
        }
      </ul>
    </main>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
      padding: 32px 16px;
      box-sizing: border-box;
      background: #dce8df;
      color: #243028;
      font-family: Segoe UI, Arial, sans-serif;
      font-size: 16px;
      line-height: 1.5;
    }

    .langelis {
      max-width: 640px;
      margin: 0 auto;
      padding: 28px;
      background: #fbfaf6;
      border-radius: 12px;
      border: 1px solid #c5d2c8;
      box-shadow: 0 8px 24px rgba(40, 70, 50, 0.12);
    }

    .antraste {
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 3px solid #3f6f55;
    }

    h1 {
      margin: 0 0 8px;
      color: #2f5a43;
      font-size: 32px;
    }

    h2 {
      margin-top: 28px;
      font-size: 22px;
      color: #2f5a43;
    }

    .forma {
      padding: 18px;
      background: #eef5f0;
      border-radius: 8px;
    }

    label {
      display: block;
      margin-bottom: 6px;
      font-weight: bold;
    }

    input, textarea {
      width: 100%;
      box-sizing: border-box;
      margin-bottom: 16px;
      padding: 10px 12px;
      border: 1px solid #9fb5a6;
      border-radius: 6px;
      background: white;
      font: inherit;
    }

    textarea { resize: vertical; }

    .mygtukai {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    button {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      background: #3f6f55;
      color: white;
      font: inherit;
      cursor: pointer;
    }

    button:hover { background: #315744; }

    button:focus-visible, input:focus-visible, textarea:focus-visible {
      outline: 3px solid #6a87ed;
      outline-offset: 3px;
    }

    .paaiskinimas { margin: 0 0 12px; color: #5d6b62; font-size: 14px; }
    .antraste .paaiskinimas { margin: 0; }
    .klaida { color: #a32222; }
    .klaida:empty { display: none; }
    .tuscia { color: #5d6b62; }
    ul { list-style: none; padding: 0; margin: 0; }

    .uzrasas {
      margin-bottom: 12px;
      padding: 16px;
      border: 1px solid #e0d7c4;
      border-left: 6px solid #e0b35a;
      border-radius: 8px;
      background: #fff8e8;
      overflow-wrap: anywhere;
    }

    .uzrasas.aktyvus { outline: 2px solid #3f6f55; }
    .uzrasas h3 { margin: 0 0 8px; }
    .uzrasas p { margin: 0 0 12px; white-space: pre-wrap; }
    .redaguoti { background: #8a6a2f; }
    .redaguoti:hover { background: #6f5425; }
    .atsaukti { background: #5d6b62; }
    .atsaukti:hover { background: #46514a; }
    .trinti { background: #b92b35; }
    .trinti:hover { background: #96212a; }

    @media (max-width: 600px) {
      :host { padding: 16px 10px; }
      .langelis { padding: 16px; }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  pavadinimas = '';
  tekstas = '';
  klaida = '';
  kraunama = true;
  nuskaityta = false;
  redaguojamasId: string | null = null;
  uzrasai: Uzrasas[] = [];

  private atjungti?: () => void;

  constructor(private zona: NgZone) {}

  ngOnInit() {
    this.atjungti = onValue(uzrasuNuoroda, (snapshot) => {
      const sarasas: Uzrasas[] = [];

      snapshot.forEach((vaikas) => {
        const reiksme = vaikas.val();

        if (
          reiksme !== null &&
          typeof reiksme.pavadinimas === 'string' &&
          typeof reiksme.tekstas === 'string' &&
          vaikas.key !== null
        ) {
          sarasas.push({
            id: vaikas.key,
            pavadinimas: reiksme.pavadinimas,
            tekstas: reiksme.tekstas
          });
        }
      });

      this.zona.run(() => {
        this.uzrasai = sarasas;
        this.kraunama = false;
        this.nuskaityta = true;
      });
    }, () => {
      this.zona.run(() => {
        this.kraunama = false;
        this.klaida = 'Nepavyko nuskaityti užrašų. Duomenų bazės taisyklės turi leisti skaityti.';
      });
    });
  }

  ngOnDestroy() {
    this.atjungti?.();
  }

  async issaugotiUzrasa() {
    const pavadinimas = this.pavadinimas.trim();
    const tekstas = this.tekstas.trim();

    if (pavadinimas === '' || tekstas === '') {
      this.klaida = 'Įveskite pavadinimą ir tekstą.';
      return;
    }

    try {
      if (this.redaguojamasId) {
        await update(ref(duomenuBaze, `uzrasai/${this.redaguojamasId}`), { pavadinimas, tekstas });
      } else {
        await push(uzrasuNuoroda, { pavadinimas, tekstas });
      }

      this.pavadinimas = '';
      this.tekstas = '';
      this.redaguojamasId = null;
      this.klaida = '';
    } catch {
      this.klaida = 'Nepavyko išsaugoti užrašo. Duomenų bazės taisyklės turi leisti rašyti.';
    }
  }

  pradetiRedagavima(uzrasas: Uzrasas) {
    this.redaguojamasId = uzrasas.id;
    this.pavadinimas = uzrasas.pavadinimas;
    this.tekstas = uzrasas.tekstas;
    this.klaida = '';
  }

  atsaukti() {
    this.redaguojamasId = null;
    this.pavadinimas = '';
    this.tekstas = '';
    this.klaida = '';
  }

  async istrintiUzrasa(id: string) {
    try {
      await remove(ref(duomenuBaze, `uzrasai/${id}`));

      if (this.redaguojamasId === id) {
        this.atsaukti();
      }
    } catch {
      this.klaida = 'Nepavyko ištrinti užrašo. Duomenų bazės taisyklės turi leisti rašyti.';
    }
  }
}
