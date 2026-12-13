import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dateiZeit, holeDb, oeffneDb, schliesseDb } from '../db/index.js';
import { schreibeGeraet } from '../db/geraet.js';
import { legeEingebauteFilterAn } from '../fach/filter.js';
import { legeStandardvorlagenAn } from '../fach/vorlagen.js';
import { aktualisiereEvent, erstelleEvent, holeEvent, merkeBetreuerPin, setzeStatus } from '../fach/events.js';
import { loescheAusgabeEndgueltig, starteSitzung, stelleFertig, verbucheFoto } from '../fach/sitzungen.js';
import { warteAufNeueDatei } from '../fach/aufnahme.js';
import { MockKamera } from '../treiber/kamera-mock.js';
import { eventpfade, wurzelpfade } from '../fach/pfade.js';
import { uebergebeAufDatentraeger } from '../fach/uebergabe.js';
import { erzeugeKurzanleitung, schreibeKurzanleitung, schreibePortalAushang } from '../fach/unterlagen.js';
import { hashePin } from '../fach/pin.js';
import { drosselGreift, pruefeAdresse } from '../fach/email.js';
import { KALIBRIERUNG_VORGABE, type Veranstaltung } from '../../shared/typen.js';

let wurzel: ReturnType<typeof wurzelpfade>;
let datenpfad: string;
let event: Veranstaltung;

beforeAll(async () => {
  datenpfad = mkdtempSync(join(tmpdir(), 'fotobox-uebergabe-'));
  wurzel = wurzelpfade(datenpfad);
  oeffneDb(wurzel.db);
  schreibeGeraet({ datenpfad });
  legeEingebauteFilterAn();
  legeStandardvorlagenAn();

  const roh = erstelleEvent({ name: 'Übergabe Test', datum: '2026-09-12' }, wurzel.events);
  event = aktualisiereEvent(roh.id, {
    einstellungen: { vorlagen: ['standard-1-quer'], galerieAktiv: true },
  });
  setzeStatus(event.id, 'startbereit');
  event = setzeStatus(event.id, 'aktiv');

  // Eine echte Sitzung, damit im Ordner auch etwas liegt.
  const pfade = eventpfade(event.ordner, false);
  const kamera = new MockKamera();
  await kamera.setzeZielordner(pfade.originale);
  const sitzung = starteSitzung(event, 'standard-1-quer');
  const wartet = warteAufNeueDatei(pfade.originale, { zeitlimitMs: 10_000 });
  await kamera.ausloesen();
  await verbucheFoto(sitzung, event, await wartet, 1);
  await stelleFertig(sitzung, event, null, {
    lutOrdner: wurzel.luts,
    vorlagenOrdner: wurzel.vorlagen,
    kalibrierung: KALIBRIERUNG_VORGABE,
  });
});

afterAll(() => schliesseDb());

describe('Uebergabe an den Gastgeber', () => {
  it('kopiert vollstaendig und bestaetigt erst nach geprueftem Marker', async () => {
    // Liegen auf der Box (Abrechnung, aeltere Version) - gehen aber nicht mit.
    writeFileSync(join(event.ordner, 'auslagen.csv'), 'datum;anzahl');
    writeFileSync(join(event.ordner, 'galerie.html'), '<!doctype html>');
    const ziel = mkdtempSync(join(tmpdir(), 'fotobox-stick-'));
    const ergebnis = await uebergebeAufDatentraeger(event, ziel);

    expect(ergebnis.geprueft).toBe(true);
    expect(ergebnis.dateien).toBeGreaterThan(0);

    const kopie = join(ziel, readdirSync(ziel)[0]!);
    // Nur die Fotos - die Unterlagen der Box bleiben auf der Box.
    expect(existsSync(join(event.ordner, 'event.json'))).toBe(true);
    expect(existsSync(join(kopie, 'event.json'))).toBe(false);
    expect(existsSync(join(kopie, 'auslagen.csv'))).toBe(false);
    expect(existsSync(join(kopie, 'galerie.html'))).toBe(false);
    expect(readdirSync(join(kopie, '01_originale'))).toHaveLength(1);
    expect(readdirSync(join(kopie, '03_layouts'))).toHaveLength(1);

    // Lesbare Namen: Beginn der Aufnahme, Original und Layout gehoeren zusammen.
    const { gestartet } = holeDb()
      .prepare('SELECT gestartet FROM sitzungen WHERE event_id = ? AND ist_test = 0 ORDER BY gestartet LIMIT 1')
      .get(event.id) as { gestartet: string };
    const zeit = dateiZeit(gestartet);
    expect(zeit).toMatch(/^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/);
    expect(readdirSync(join(kopie, '01_originale'))).toEqual([`${zeit}_1.jpg`]);
    expect(readdirSync(join(kopie, '02_bearbeitet'))).toEqual([`${zeit}_1.jpg`]);
    expect(readdirSync(join(kopie, '03_layouts'))).toEqual([`${zeit}.jpg`]);
    // Auf der Box bleibt alles, wie es war.
    expect(readdirSync(join(event.ordner, '03_layouts'))[0]).not.toBe(`${zeit}.jpg`);

    // Der Cache gehoert nicht zur Uebergabe - und die Druckdateien auch nicht:
    // Sie sind nur die Layouts als PDF.
    expect(existsSync(join(kopie, '.cache'))).toBe(false);
    expect(readdirSync(join(event.ordner, '04_druck')).length).toBeGreaterThan(0);
    expect(existsSync(join(kopie, '04_druck'))).toBe(false);
    // Und die Markerdatei raeumt sich selbst wieder weg.
    expect(readdirSync(kopie).some((n) => n.endsWith('.chk'))).toBe(false);
  });

  it('laesst geloeschte Fotos und den Probelauf weg - und prueft trotzdem vollstaendig', async () => {
    // Ein zweiter Durchgang, dessen Bild der Gast am Ergebnis geloescht hat.
    const pfade = eventpfade(event.ordner, false);
    const kamera = new MockKamera();
    await kamera.setzeZielordner(pfade.originale);
    const sitzung = starteSitzung(event, 'standard-1-quer');
    const wartet = warteAufNeueDatei(pfade.originale, { zeitlimitMs: 10_000 });
    await kamera.ausloesen();
    await verbucheFoto(sitzung, event, await wartet, 1);
    const weg = await stelleFertig(sitzung, event, null, {
      lutOrdner: wurzel.luts,
      vorlagenOrdner: wurzel.vorlagen,
      kalibrierung: KALIBRIERUNG_VORGABE,
    });
    await loescheAusgabeEndgueltig(weg.id, event.ordner);
    // Endgueltig: Auf der Box liegt keine Datei dieses Durchgangs mehr.
    for (const ordner of ['01_originale', '02_bearbeitet', '03_layouts', '04_druck']) {
      const pfad = join(event.ordner, ordner);
      if (existsSync(pfad)) expect(readdirSync(pfad).some((n) => n.startsWith(sitzung.id)), ordner).toBe(false);
    }
    // Und ein Testfoto vom Aufbau.
    mkdirSync(join(event.ordner, '_probelauf', '01_originale'), { recursive: true });
    writeFileSync(join(event.ordner, '_probelauf', '01_originale', 'test.jpg'), 'jpeg');

    const ziel = mkdtempSync(join(tmpdir(), 'fotobox-stick-'));
    const ergebnis = await uebergebeAufDatentraeger(event, ziel);
    expect(ergebnis.geprueft).toBe(true);

    const kopie = join(ziel, readdirSync(ziel)[0]!);
    expect(existsSync(join(kopie, '_probelauf'))).toBe(false);
    for (const ordner of ['01_originale', '03_layouts']) {
      // Genau das, was auf der Box liegt - der geloeschte Durchgang fehlt.
      expect(readdirSync(join(kopie, ordner)).length, ordner).toBe(readdirSync(join(event.ordner, ordner)).length);
    }
  });

  it('benennt zwei Aufnahmen aus derselben Sekunde verschieden', async () => {
    const pfade = eventpfade(event.ordner, false);
    const kamera = new MockKamera();
    await kamera.setzeZielordner(pfade.originale);
    const sitzungen = [];
    for (let i = 0; i < 2; i += 1) {
      const sitzung = starteSitzung(event, 'standard-1-quer');
      const wartet = warteAufNeueDatei(pfade.originale, { zeitlimitMs: 10_000 });
      await kamera.ausloesen();
      await verbucheFoto(sitzung, event, await wartet, 1);
      await stelleFertig(sitzung, event, null, {
        lutOrdner: wurzel.luts,
        vorlagenOrdner: wurzel.vorlagen,
        kalibrierung: KALIBRIERUNG_VORGABE,
      });
      sitzungen.push(sitzung);
    }
    const gleich = '2026-12-11T19:15:03.000Z';
    for (const sitzung of sitzungen) {
      holeDb().prepare('UPDATE sitzungen SET gestartet = ? WHERE id = ?').run(gleich, sitzung.id);
    }

    const ziel = mkdtempSync(join(tmpdir(), 'fotobox-stick-'));
    const ergebnis = await uebergebeAufDatentraeger(event, ziel);
    expect(ergebnis.geprueft).toBe(true);

    const kopie = join(ziel, readdirSync(ziel)[0]!);
    const zeit = dateiZeit(gleich);
    const layouts = readdirSync(join(kopie, '03_layouts'));
    expect(layouts).toContain(`${zeit}.jpg`);
    expect(layouts).toContain(`${zeit}b.jpg`);
    const originale = readdirSync(join(kopie, '01_originale'));
    expect(originale).toContain(`${zeit}_1.jpg`);
    expect(originale).toContain(`${zeit}b_1.jpg`);
    // Nichts ueberschrieben: so viele Dateien wie auf der Box.
    expect(layouts.length).toBe(readdirSync(join(event.ordner, '03_layouts')).length);
  });
});

describe('Unterlagen', () => {
  it('erzeugt die Kurzanleitung mit der PIN', async () => {
    const pfad = await schreibeKurzanleitung(event, { betreuerPin: '1234', telefon: '0170 1234567' });
    const inhalt = readFileSync(pfad, 'latin1');
    expect(inhalt.startsWith('%PDF')).toBe(true);
    expect(inhalt.length).toBeGreaterThan(1000);
    // A4 hoch und genau eine Seite - vorher rutschte die Fusszeile auf eine fast leere zweite.
    expect(inhalt).toMatch(/\/MediaBox \[0 0 595\.28 841\.89\]/);
    expect(inhalt.match(/\/Type \/Page\b/g)).toHaveLength(1);
  });

  it('bleibt auf einer Seite, auch mit Galerie und langem Namen', async () => {
    const pfad = await schreibeKurzanleitung(
      { ...event, name: 'Goldene Hochzeit von Maria-Theresa und Friedrich-Wilhelm Mustermann' },
      { betreuerPin: '87654321', telefon: '0170 1234567', galerieUrl: 'http://192.168.8.2:8787/g/abc', wlanName: 'Fotobox' },
    );
    expect(readFileSync(pfad, 'latin1').match(/\/Type \/Page\b/g)).toHaveLength(1);
  });

  it('Aushang fuer jede Feier: Anleitung fuers offene WLAN, genau ein QR-Code als Rueckfall, eine Seite', async () => {
    for (const name of ['Fotobox-Fotos', undefined]) {
      const pfad = await schreibePortalAushang(datenpfad, name);
      const inhalt = readFileSync(pfad, 'latin1');
      expect(inhalt).toMatch(/\/MediaBox \[0 0 595\.28 841\.89\]/);
      expect(inhalt.match(/\/Type \/Page\b/g)).toHaveLength(1);
      // Kein WLAN-Code (Kamera-Umweg) - genau ein QR-Code: der Rueckfall zur Box.
      // (Jeder Code ist ein Bild mit Maske - gezaehlt wird die Maske.)
      expect(inhalt.match(/\/SMask/g)).toHaveLength(1);
    }
  });

  it('Kurzanleitung ohne Eingaben: nimmt die gemerkte Betreuer-PIN - ohne sie ein klarer Hinweis', async () => {
    const ohne = await erzeugeKurzanleitung(holeEvent(event.id)!);
    expect('fehler' in ohne && ohne.fehler).toContain('Betreuer-PIN');

    // Nur der Hash, keine lesbare PIN (gesetzt vor dieser Version): neu setzen lassen.
    aktualisiereEvent(event.id, { betreuerPinHash: await hashePin('4711') });
    const alt = await erzeugeKurzanleitung(holeEvent(event.id)!);
    expect('fehler' in alt && alt.fehler).toContain('neu setzen');

    merkeBetreuerPin(event.id, '4711');
    const neu = await erzeugeKurzanleitung(holeEvent(event.id)!);
    expect('pfad' in neu && readFileSync(neu.pfad, 'latin1').startsWith('%PDF')).toBe(true);
    // Die PIN steht nicht in der Kopie der Veranstaltung im Ordner (geht mit der Uebergabe raus).
    expect(readFileSync(join(event.ordner, 'event.json'), 'utf8')).not.toContain('4711');
  });
});

describe('E-Mail-Schutz', () => {
  it('nimmt nur brauchbare Adressen an', () => {
    expect(pruefeAdresse('gast@example.com')).toBe(true);
    expect(pruefeAdresse('kein-at-zeichen')).toBe(false);
    expect(pruefeAdresse('a@b')).toBe(false);
    expect(pruefeAdresse(`${'x'.repeat(300)}@example.com`)).toBe(false);
  });

  it('bremst nach fuenf Adressen je Minute', () => {
    const kennung = `test-${Math.random()}`;
    for (let i = 0; i < 5; i += 1) expect(drosselGreift(kennung)).toBe(false);
    expect(drosselGreift(kennung)).toBe(true);
  });
});
