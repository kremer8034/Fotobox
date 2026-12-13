import { execFile } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import { promisify } from 'node:util';
import { dateiZeit, holeDb } from '../db/index.js';
import type { Veranstaltung } from '../../shared/typen.js';

const fuehreAus = promisify(execFile);

/**
 * Uebergabe des Event-Ordners an den Gastgeber.
 *
 * Nach dem Vorbild von Move2USB wird erst nach verifizierter Kopie Vollzug
 * gemeldet: Eine Markerdatei muss auf dem Ziel ankommen, und die Zahl der
 * Dateien muss stimmen. Sonst hat man am Ende einen Stick, auf dem die Haelfte
 * fehlt - und merkt es erst zu Hause.
 */

export interface Uebergabeergebnis {
  ziel: string;
  dateien: number;
  bytes: number;
  geprueft: boolean;
  meldung: string;
}

/**
 * Der Gastgeber bekommt nur die Fotos: 01_originale, 02_bearbeitet und
 * 03_layouts - dazu 05_gaestebuch mit dem Gaestebuch-PDF (die Verwaltung
 * erzeugt es vorher frisch) und den Gruessen. Nicht mit gehen der
 * Zwischenspeicher, der Probelauf (Testfotos vom Aufbau), die Druckdateien
 * (nur die Layouts als PDF - jedes Bild doppelt) und die Unterlagen der Box:
 * event.json und auslagen.csv bleiben fuer die eigene Abrechnung auf der Box;
 * eine galerie.html aus aelteren Versionen ebenso. Auch keine halb
 * geschriebene Zwischendatei (*.tmp), falls eine Erzeugung abbrach. Vom Gast
 * geloeschte Fotos gibt es gar nicht mehr; vom Betreuer aus der Galerie
 * genommene gehen bewusst mit.
 */
const AUSGELASSENE_ORDNER = ['.cache', '_probelauf', '04_druck'];
const AUSGELASSENE_DATEIEN = ['event.json', 'auslagen.csv', 'galerie.html'];
const AUSGELASSENE_MUSTER = ['*.tmp'];

/** Die Fotos gehen einzeln und unter lesbaren Namen raus, siehe uebergabeNamen. */
const FOTO_ORDNER = ['01_originale', '02_bearbeitet', '03_layouts'];

function ausgelassen(name: string, istOrdner: boolean): boolean {
  if (istOrdner) return AUSGELASSENE_ORDNER.includes(name);
  return AUSGELASSENE_DATEIEN.includes(name) || name.endsWith('.tmp');
}

export async function uebergebeAufDatentraeger(
  event: Veranstaltung,
  zielWurzel: string,
): Promise<Uebergabeergebnis> {
  const quelle = event.ordner;
  const ziel = join(zielWurzel, basename(quelle));
  await mkdir(ziel, { recursive: true });

  // Markerdatei vor dem Kopieren anlegen; sie muss nachher drueben auftauchen.
  const marker = `kopie_${randomUUID()}.chk`;
  const markerInhalt = new Date().toISOString();
  await writeFile(join(quelle, marker), markerInhalt, 'utf8');

  try {
    await kopiereOrdner(quelle, ziel);
    await kopiereFotos(quelle, ziel, uebergabeNamen(event.id));

    const markerZiel = join(ziel, marker);
    const markerAngekommen =
      existsSync(markerZiel) && (await readFile(markerZiel, 'utf8')) === markerInhalt;

    const quelleDateien = await zaehleDateien(quelle);
    const zielDateien = await zaehleDateien(ziel);
    const geprueft = markerAngekommen && zielDateien.anzahl >= quelleDateien.anzahl;

    return {
      ziel,
      dateien: zielDateien.anzahl,
      bytes: zielDateien.bytes,
      geprueft,
      meldung: geprueft
        ? `${zielDateien.anzahl} Dateien übertragen und geprüft.`
        : 'Die Kopie ist unvollständig. Bitte den Datenträger prüfen und erneut versuchen.',
    };
  } finally {
    // Marker auf beiden Seiten wieder aufraeumen.
    await unlink(join(quelle, marker)).catch(() => undefined);
    await unlink(join(ziel, marker)).catch(() => undefined);
  }
}

/**
 * Lesbare Dateinamen fuer den Gastgeber. Auf der Box heissen die Fotos nach
 * ihrer Sitzung (0c16e364-3bde-..._1.jpg) - eindeutig, aber niemand sieht
 * ihnen an, wann sie entstanden. Bei der Uebergabe bekommen sie den Beginn
 * der Aufnahme als Namen: 2026-12-11_20-15-03_1.jpg ist das erste Foto,
 * 2026-12-11_20-15-03.jpg das fertige Layout dazu. So sortiert schon der
 * Dateiname nach der Zeit, und Original, bearbeitetes Foto und Layout
 * gehoeren sichtbar zusammen - wie vorher ueber die Kennung.
 *
 * Liefert je Fotoordner: Name auf der Box -> Name beim Gastgeber. Was nicht
 * in der Datenbank steht, behaelt seinen Namen.
 */
export function uebergabeNamen(eventId: string): Map<string, Map<string, string>> {
  const db = holeDb();
  const namen = new Map(FOTO_ORDNER.map((ordner) => [ordner, new Map<string, string>()]));
  const original = namen.get('01_originale')!;
  const bearbeitet = namen.get('02_bearbeitet')!;
  const layouts = namen.get('03_layouts')!;

  const sitzungen = db
    .prepare('SELECT id, gestartet FROM sitzungen WHERE event_id = ? AND ist_test = 0 ORDER BY gestartet, id')
    .all(eventId) as { id: string; gestartet: string }[];
  const stamm = new Map<string, string>();
  const vergeben = new Set<string>();
  for (const sitzung of sitzungen) {
    // Zwei Aufnahmen in derselben Sekunde gibt es kaum - ueberschreiben
    // duerfen sie sich trotzdem nicht: die zweite heisst ..._20-15-03b.
    const zeit = dateiZeit(sitzung.gestartet);
    let name = zeit;
    for (let n = 1; vergeben.has(name); n += 1) name = `${zeit}${String.fromCharCode(97 + n)}`;
    vergeben.add(name);
    stamm.set(sitzung.id, name);
  }

  const fotos = db
    .prepare(
      `SELECT f.sitzung_id, f.ebene_index, f.pfad_original, f.pfad_bearbeitet
       FROM fotos f JOIN sitzungen s ON s.id = f.sitzung_id WHERE s.event_id = ?`,
    )
    .all(eventId) as { sitzung_id: string; ebene_index: number; pfad_original: string; pfad_bearbeitet: string | null }[];
  for (const foto of fotos) {
    const name = stamm.get(foto.sitzung_id);
    if (!name) continue;
    original.set(basename(foto.pfad_original), `${name}_${foto.ebene_index}${extname(foto.pfad_original)}`);
    if (foto.pfad_bearbeitet) {
      bearbeitet.set(basename(foto.pfad_bearbeitet), `${name}_${foto.ebene_index}${extname(foto.pfad_bearbeitet)}`);
    }
  }

  const ausgaben = db
    .prepare(
      `SELECT a.sitzung_id, a.pfad_layout
       FROM ausgaben a JOIN sitzungen s ON s.id = a.sitzung_id WHERE s.event_id = ? ORDER BY a.erstellt`,
    )
    .all(eventId) as { sitzung_id: string; pfad_layout: string }[];
  const schonDa = new Set<string>();
  for (const ausgabe of ausgaben) {
    const name = stamm.get(ausgabe.sitzung_id);
    if (!name) continue;
    // Eine Sitzung hat normalerweise genau ein Layout. Falls nicht: -2, -3.
    let neu = name;
    for (let n = 2; schonDa.has(neu); n += 1) neu = `${name}-${n}`;
    schonDa.add(neu);
    layouts.set(basename(ausgabe.pfad_layout), `${neu}${extname(ausgabe.pfad_layout)}`);
  }
  return namen;
}

/** Unter Windows uebernimmt robocopy, sonst wird von Hand kopiert - jeweils ohne die Fotos. */
async function kopiereOrdner(quelle: string, ziel: string): Promise<void> {
  if (process.platform === 'win32') {
    try {
      // /E alle Unterordner, /XD Ordner und /XF Dateien auslassen, /R:2 zwei Wiederholungen.
      await fuehreAus(
        'robocopy',
        [
          quelle,
          ziel,
          '/E',
          '/XD',
          ...AUSGELASSENE_ORDNER,
          ...FOTO_ORDNER,
          '/XF',
          ...AUSGELASSENE_DATEIEN,
          ...AUSGELASSENE_MUSTER,
          '/R:2',
          '/W:2',
          '/NFL',
          '/NDL',
          '/NJH',
          '/NJS',
        ],
        { timeout: 30 * 60_000, windowsHide: true },
      );
    } catch (fehler) {
      // robocopy meldet Erfolg mit Rueckgabewerten unter 8. Das laesst execFile
      // als Fehler durchgehen, obwohl alles gut ging.
      const code = (fehler as { code?: number }).code ?? 16;
      if (code >= 8) throw new Error(`robocopy meldet einen Fehler (Code ${code}).`);
    }
    return;
  }
  await kopiereRekursiv(quelle, ziel, FOTO_ORDNER);
}

async function kopiereRekursiv(quelle: string, ziel: string, auchAuslassen: string[] = []): Promise<void> {
  await mkdir(ziel, { recursive: true });
  for (const eintrag of await readdir(quelle, { withFileTypes: true })) {
    if (ausgelassen(eintrag.name, eintrag.isDirectory())) continue;
    if (eintrag.isDirectory() && auchAuslassen.includes(eintrag.name)) continue;
    const von = join(quelle, eintrag.name);
    const nach = join(ziel, eintrag.name);
    if (eintrag.isDirectory()) await kopiereRekursiv(von, nach);
    else await kopiereDatei(von, nach);
  }
}

/** Die Fotoordner Datei fuer Datei, unter dem Namen aus uebergabeNamen. */
async function kopiereFotos(
  quelle: string,
  ziel: string,
  namen: Map<string, Map<string, string>>,
): Promise<void> {
  for (const ordner of FOTO_ORDNER) {
    const von = join(quelle, ordner);
    if (!existsSync(von)) continue;
    const nach = join(ziel, ordner);
    await mkdir(nach, { recursive: true });
    const umbenannt = namen.get(ordner);
    for (const eintrag of await readdir(von, { withFileTypes: true })) {
      if (ausgelassen(eintrag.name, eintrag.isDirectory())) continue;
      if (eintrag.isDirectory()) await kopiereRekursiv(join(von, eintrag.name), join(nach, eintrag.name));
      else await kopiereDatei(join(von, eintrag.name), join(nach, umbenannt?.get(eintrag.name) ?? eintrag.name));
    }
  }
}

/** Wie robocopy /R:2 /W:2: Ein Stick, der kurz haengt, bekommt zwei weitere Versuche. */
async function kopiereDatei(von: string, nach: string): Promise<void> {
  for (let versuch = 1; ; versuch += 1) {
    try {
      await copyFile(von, nach);
      return;
    } catch (fehler) {
      if (versuch >= 3) throw fehler;
      await new Promise((weiter) => setTimeout(weiter, 2000));
    }
  }
}

/** Zaehlt, was uebergeben werden soll - mit denselben Auslassungen wie die Kopie. */
async function zaehleDateien(ordner: string): Promise<{ anzahl: number; bytes: number }> {
  let anzahl = 0;
  let bytes = 0;
  const gehe = async (pfad: string): Promise<void> => {
    for (const eintrag of await readdir(pfad, { withFileTypes: true })) {
      if (ausgelassen(eintrag.name, eintrag.isDirectory())) continue;
      const voll = join(pfad, eintrag.name);
      if (eintrag.isDirectory()) await gehe(voll);
      else {
        anzahl += 1;
        bytes += (await stat(voll)).size;
      }
    }
  };
  await gehe(ordner);
  return { anzahl, bytes };
}

/** Nur zur Sicherheit: Pruefsumme einer Datei, falls einmal genauer verglichen werden soll. */
export async function pruefsumme(pfad: string): Promise<string> {
  return createHash('sha256').update(await readFile(pfad)).digest('hex');
}
