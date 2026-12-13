import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Fastify, { type FastifyInstance } from 'fastify';
import { oeffneDb, schliesseDb } from '../db/index.js';
import { schreibeGeraet } from '../db/geraet.js';
import { legeEingebauteFilterAn } from '../fach/filter.js';
import { legeStandardvorlagenAn } from '../fach/vorlagen.js';
import { erstelleEvent, holeEvent, setzeStatus } from '../fach/events.js';
import { wurzelpfade } from '../fach/pfade.js';
import { hashePin } from '../fach/pin.js';
import { Betrieb } from '../betrieb.js';
import { registriereAdmin } from '../routen/admin.js';
import { beantworteFehler, schuetzeLokal } from '../sicherheit.js';
import type { Konfig } from '../konfig.js';

/*
 * Ohne Besitzer-PIN kommt am Kiosk niemand mehr in die Verwaltung, sobald
 * eine Veranstaltung laeuft. Der Startbereit-Check meldet das, liess sich
 * aber mit "Trotzdem weiter" uebergehen - deshalb prueft der Wechsel selbst.
 */

let lokal: FastifyInstance;
let wurzel: ReturnType<typeof wurzelpfade>;
const LOKAL = { host: 'localhost:8787', origin: 'http://localhost:8787' };

beforeAll(async () => {
  const datenpfad = mkdtempSync(join(tmpdir(), 'fotobox-starten-'));
  wurzel = wurzelpfade(datenpfad);
  oeffneDb(wurzel.db);
  schreibeGeraet({ datenpfad });
  legeEingebauteFilterAn();
  legeStandardvorlagenAn();
  const konfig: Konfig = { datenpfad, portLokal: 8787, portOeffentlich: 8787, echteHardware: false, webOrdner: 'dist/web' };
  const betrieb = new Betrieb({ echteHardware: false, mockDruckOrdner: join(datenpfad, 'mock') });
  lokal = Fastify();
  schuetzeLokal(lokal);
  beantworteFehler(lokal, () => undefined);
  registriereAdmin(lokal, betrieb, konfig);
});

afterAll(async () => {
  await lokal.close();
  schliesseDb();
});

describe('Veranstaltung starten', () => {
  it('geht nicht ohne Besitzer-PIN - und mit ihr schon', async () => {
    const event = erstelleEvent({ name: 'Sommerfest', datum: '2026-07-04' }, wurzel.events);
    setzeStatus(event.id, 'startbereit');
    const starte = () =>
      lokal.inject({
        method: 'POST',
        url: `/api/admin/events/${event.id}/status`,
        headers: LOKAL,
        payload: { status: 'aktiv' },
      });

    const ohne = await starte();
    expect(ohne.statusCode).toBe(409);
    expect(ohne.json().fehler).toMatch(/Besitzer-PIN/);
    expect(holeEvent(event.id)!.status).toBe('startbereit');

    schreibeGeraet({ besitzerPinHash: await hashePin('2468') });
    const mit = await starte();
    expect(mit.statusCode).toBe(200);
    expect(holeEvent(event.id)!.status).toBe('aktiv');
  });
});
