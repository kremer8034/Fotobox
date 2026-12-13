import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { KALIBRIERUNG_GRENZEN as GRENZEN } from '../../shared/typen.js';

interface Geraet {
  datenpfad: string;
  druckerName: string;
  digicamcontrolPfad: string;
  speicherWarnungGb: number;
  besitzerPinGesetzt: boolean;
  mail: Mail | null;
  mailPasswortGesetzt: boolean;
  lanAdresse: string | null;
  hardware: string;
  kamera: { iso: string; blende: string; verschlusszeit: string };
  kalibrierung: {
    versatzXMm: number;
    versatzYMm: number;
    skalierungXProzent: number;
    skalierungYProzent: number;
  };
}

interface Mail {
  host: string;
  port: number;
  benutzer: string;
  absender: string;
}

const KAMERA_BESCHRIFTUNG = {
  iso: 'ISO',
  blende: 'Blende',
  verschlusszeit: 'Verschlusszeit',
} as const;

/**
 * Geraeteeinstellungen.
 *
 * Sie gehoeren zur Fotobox, nicht zur Veranstaltung: einmal einrichten und nie
 * wieder anfassen. Deshalb stehen Druckkalibrierung, Kameraprofil und PIN auch
 * nicht in den Einstellungen einer Veranstaltung.
 */
export function GeraetSeite() {
  const [geraet, setzeGeraet] = useState<Geraet | null>(null);
  const [pin, setzePin] = useState('');
  const [meldung, setzeMeldung] = useState<string | null>(null);
  // Zuruecksetzen erst nach Rueckfrage: Ein versehentlicher Tipper loeschte
  // sonst Werte, an denen man eine Viertelstunde justiert hat.
  const [rueckfrage, setzeRueckfrage] = useState(false);

  useEffect(() => {
    void lade();
  }, []);

  if (!geraet) return <p>Einen Moment…</p>;
  const k = geraet.kalibrierung;

  return (
    <>
      <h1 style={{ marginTop: 0 }}>Gerät</h1>
      {meldung && <p style={{ color: 'var(--akzent)' }}>{meldung}</p>}

      <div className="karte">
        <h2>Überblick</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)' }}>
          Datenpfad: <code>{geraet.datenpfad}</code>
          <br />
          Netzwerkadresse: <code>{geraet.lanAdresse ?? 'keine gefunden'}</code>
          <br />
          Hardware: {geraet.hardware === 'echt' ? 'digiCamControl und Windows-Druck' : 'Mock (Entwicklung)'}
        </p>
      </div>

      <div className="karte">
        <h2>Drucker</h2>
        <div className="zeile">
          <DruckerWahl
            gewaehlt={geraet.druckerName}
            beiWahl={(name) => void speichere({ druckerName: name })}
          />
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--schrift-leise)', marginBottom: 0 }}>
          Gedruckt wird direkt über Windows: Die Fotobox wählt im Treiber das Papier 6 × 4 Zoll (10 × 15) und
          legt das Bild quer bis an die Kante. Randlos und das ICC-Farbprofil von DNP werden einmalig im
          Windows-Treiber eingestellt. Ohne Profil treffen Thermosublimationsdrucker Hauttöne und Rot spürbar daneben.
        </p>
      </div>

      <Papiervorrat />

      <DruckWarteschlange />

      <div className="karte">
        <h2>Druckkalibrierung</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)', marginTop: 0 }}>
          Randloser Druck überzeichnet den Rand leicht, und jeder Drucker tut das ein bisschen
          anders. Erst das Testbild drucken, dann an den Millimeterskalen ablesen, wie viel fehlt
          oder übersteht, und die Werte hier eintragen. Die PDF-Seite bleibt immer exakt
          152,4 × 101,6 mm — nur das eingebettete Bild wird verschoben.
        </p>
        <div className="zeile">
          <Wert
            name="Versatz waagerecht (mm)"
            wert={k.versatzXMm}
            min={GRENZEN.versatzMm.min}
            max={GRENZEN.versatzMm.max}
            schritt={GRENZEN.versatzMm.schritt}
            beiWechsel={(v) => void speichere({ kalibrierung: { ...k, versatzXMm: v } })}
          />
          <Wert
            name="Versatz senkrecht (mm)"
            wert={k.versatzYMm}
            min={GRENZEN.versatzMm.min}
            max={GRENZEN.versatzMm.max}
            schritt={GRENZEN.versatzMm.schritt}
            beiWechsel={(v) => void speichere({ kalibrierung: { ...k, versatzYMm: v } })}
          />
          <Wert
            name="Skalierung waagerecht (%)"
            wert={k.skalierungXProzent}
            min={GRENZEN.skalierungProzent.min}
            max={GRENZEN.skalierungProzent.max}
            schritt={GRENZEN.skalierungProzent.schritt}
            beiWechsel={(v) => void speichere({ kalibrierung: { ...k, skalierungXProzent: v } })}
          />
          <Wert
            name="Skalierung senkrecht (%)"
            wert={k.skalierungYProzent}
            min={GRENZEN.skalierungProzent.min}
            max={GRENZEN.skalierungProzent.max}
            schritt={GRENZEN.skalierungProzent.schritt}
            beiWechsel={(v) => void speichere({ kalibrierung: { ...k, skalierungYProzent: v } })}
          />
        </div>
        <div className="zeile">
          <button className="knopf knopf--neben" onClick={() => void kalibrierdruck()}>
            Kalibrier-Testbild drucken
          </button>
          {!rueckfrage && (
            <button className="knopf knopf--neben" onClick={() => setzeRueckfrage(true)}>
              Zurücksetzen …
            </button>
          )}
        </div>
        {rueckfrage && (
          <div className="warnkasten" role="alertdialog">
            <p style={{ margin: 0 }}>
              <strong>Wirklich zurücksetzen?</strong> Die eingestellten Werte (Versatz {zahl(k.versatzXMm)} /{' '}
              {zahl(k.versatzYMm)} mm, Skalierung {zahl(k.skalierungXProzent)} / {zahl(k.skalierungYProzent)} %)
              gehen verloren und stehen danach wieder auf 0 mm und 100 %.
            </p>
            <div className="zeile" style={{ marginTop: '0.8rem' }}>
              <button className="knopf" onClick={() => setzeRueckfrage(false)}>
                Nein, Werte behalten
              </button>
              <button
                className="knopf knopf--neben knopf--gefahr"
                onClick={() => {
                  setzeRueckfrage(false);
                  void speichere({
                    kalibrierung: {
                      versatzXMm: 0,
                      versatzYMm: 0,
                      skalierungXProzent: 100,
                      skalierungYProzent: 100,
                    },
                  });
                }}
              >
                Ja, zurücksetzen
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="karte">
        <h2>Kamera</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)', marginTop: 0 }}>
          Mit LED-Dauerlicht lohnt der M-Modus mit festen Werten: Die Bilder bleiben über den ganzen
          Abend gleich hell, und die Vorschau entspricht dem Ergebnis. Beim Speichern schickt die Fotobox
          die Werte über digiCamControl an die Kamera – dafür muss das Moduswahlrad der 600D auf „M“
          stehen. Die Kamera behält sie danach selbst, auch nach dem Ausschalten. Steht das Rad auf
          Automatik, P, Av oder Tv, entscheidet die Kamera selbst, und diese Werte bleiben wirkungslos.
        </p>
        <div className="zeile">
          {(['iso', 'blende', 'verschlusszeit'] as const).map((feld) => (
            <div className="feld feld--klein" key={feld}>
              {/* Die Schluesselnamen standen vorher unveraendert als Beschriftung
                  auf dem Schirm - "iso" und "verschlusszeit" klein geschrieben. */}
              <label>{KAMERA_BESCHRIFTUNG[feld]}</label>
              <input
                value={geraet.kamera[feld]}
                onChange={(e) => setzeGeraet({ ...geraet, kamera: { ...geraet.kamera, [feld]: e.target.value } })}
                onBlur={() => void speichere({ kamera: geraet.kamera })}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="karte">
        <h2>Besitzer-PIN</h2>
        <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)', marginTop: 0 }}>
          {geraet.besitzerPinGesetzt
            ? 'Gesetzt. Sie öffnet Verwaltung, „Kiosk schließen“ und Herunterfahren.'
            : 'Noch nicht gesetzt — ohne sie lässt sich keine Veranstaltung starten.'}{' '}
          Es gibt bewusst keine ausgelieferte Standard-PIN.
        </p>
        <div className="zeile">
          <div className="feld feld--klein">
            <label>Neue PIN (4–8 Ziffern)</label>
            {/* Nur Ziffern, wie bei der Betreuer-PIN: Mehr kann das Tastenfeld am Kiosk nicht eingeben. */}
            <input
              type="password"
              inputMode="numeric"
              autoComplete="new-password"
              maxLength={8}
              value={pin}
              onChange={(e) => setzePin(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <button
            className="knopf knopf--neben"
            disabled={!/^\d{4,8}$/.test(pin)}
            onClick={() => void speichere({ besitzerPin: pin }).then((ok) => ok && setzePin(''))}
          >
            PIN setzen
          </button>
        </div>
      </div>

      <MailKarte
        mail={geraet.mail}
        passwortGesetzt={geraet.mailPasswortGesetzt}
        beiSpeichern={(teil) => speichere(teil)}
      />

      <SoftwareKarte />

      <div className="karte">
        <h2>Speicher</h2>
        <div className="feld feld--klein">
          <label>Warnschwelle (GB)</label>
          <input
            type="number"
            min={0}
            value={geraet.speicherWarnungGb}
            onChange={(e) => setzeGeraet({ ...geraet, speicherWarnungGb: Number(e.target.value) })}
            onBlur={() => void speichere({ speicherWarnungGb: geraet.speicherWarnungGb })}
          />
        </div>
      </div>
    </>
  );

  async function lade() {
    setzeGeraet(await api.hole<Geraet>('/api/admin/geraet'));
  }

  /**
   * Speichern - und eine Ablehnung des Servers auch zeigen. Vorher blieb sie
   * unbemerkt: Eine falsche Eingabe (etwa ein Absender ohne Mailadresse)
   * wurde nicht gespeichert, und auf dem Schirm stand gar nichts.
   */
  async function speichere(teil: Record<string, unknown>): Promise<boolean> {
    let antwort: { kameraHinweis?: string } | undefined;
    try {
      antwort = await api.aendere<{ kameraHinweis?: string }>('/api/admin/geraet', teil);
    } catch (fehler) {
      setzeMeldung(`Nicht gespeichert: ${fehler instanceof Error ? fehler.message : 'unbekannter Fehler'}`);
      await lade().catch(() => undefined);
      return false;
    }
    await lade();
    if (antwort?.kameraHinweis) {
      setzeMeldung(antwort.kameraHinweis);
      return true;
    }
    setzeMeldung('Gespeichert.');
    setTimeout(() => setzeMeldung(null), 1500);
    return true;
  }

  async function kalibrierdruck() {
    await api.sende('/api/admin/geraet/kalibrierdruck', { preset: '10x15-quer' });
    setzeMeldung('Testbild in der Warteschlange. Es zählt nicht in den Auslagenersatz.');
  }
}

interface VorratAntwort {
  vorrat: {
    rest: number;
    gesamt: number | null;
    zustand: string | null;
    gelesen: string;
    nachgerechnet: boolean;
  } | null;
  hinweis: string | null;
}

/**
 * Der Papiervorrat, wie ihn der DNP-Drucker selbst zaehlt - dieselbe Zahl wie
 * "Media Remaining" in DNPs PrinterInfo. Vorher gab es nur den eigenen Zaehler,
 * der nach jeder neuen Rolle von Hand auf 700 gesetzt werden musste.
 */
function Papiervorrat() {
  const [stand, setzeStand] = useState<VorratAntwort | null>(null);
  const [liest, setzeLiest] = useState(false);

  useEffect(() => {
    const lade = () => api.hole<VorratAntwort>('/api/admin/drucker/vorrat').then(setzeStand).catch(() => undefined);
    void lade();
    const takt = setInterval(() => void lade(), 15_000);
    return () => clearInterval(takt);
  }, []);

  async function jetztLesen() {
    setzeLiest(true);
    try {
      setzeStand(await api.sende<VorratAntwort>('/api/admin/drucker/vorrat', {}));
    } finally {
      setzeLiest(false);
    }
  }

  if (!stand) return null;
  const v = stand.vorrat;
  return (
    <div className="karte">
      <h2>Papiervorrat laut Drucker</h2>
      {v ? (
        <>
          <div className="zeile" style={{ alignItems: 'baseline' }}>
            <div className={`kennzahl${v.rest < 50 ? ' kennzahl--warnung' : ' kennzahl--gut'}`}>
              <span className="kennzahl__wert">{v.rest}</span>
              <span className="kennzahl__name">Blatt übrig{v.gesamt ? ` von ${v.gesamt}` : ''}</span>
            </div>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)', marginBottom: 0 }}>
            Gelesen um{' '}
            {new Date(v.gelesen).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
            {v.zustand ? ` · Drucker: ${v.zustand}` : ''}
            {v.nachgerechnet ? ' · seitdem gedruckte Blatt abgezogen, der Drucker wird wieder gefragt, sobald er ruht' : ''}
          </p>
        </>
      ) : (
        <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)', marginTop: 0 }}>
          {stand.hinweis ?? 'Noch nicht gelesen.'} Solange zeigen Übersicht und Servicemenü den Papierstand als
          „unbekannt“.
        </p>
      )}
      {v && stand.hinweis && (
        <p style={{ fontSize: '0.82rem', color: 'var(--warnung)', marginBottom: 0 }}>{stand.hinweis}</p>
      )}
      <div className="zeile" style={{ marginTop: '0.6rem' }}>
        <button className="knopf knopf--neben" disabled={liest} onClick={() => void jetztLesen()}>
          {liest ? 'Frage den Drucker …' : 'Jetzt vom Drucker lesen'}
        </button>
      </div>
      <p style={{ fontSize: '0.78rem', color: 'var(--schrift-leise)', marginBottom: 0 }}>
        Die Fotobox fragt den Drucker über DNPs Programm PrinterInfo (CspStat.dll) – dieselbe Zahl wie dort unter
        „Media Remaining“. Gefragt wird nur, wenn gerade nichts gedruckt wird, sonst kann der Drucker hängen bleiben.
      </p>
    </div>
  );
}

interface DruckZustand {
  angehalten: boolean;
  letzterFehler: string | null;
  drucker: { zustand: string; meldung?: string; auftraegeBeimSystem?: number } | null;
  offen: number;
  auftraege: {
    id: string;
    veranstaltung: string;
    quelle: string;
    status: string;
    kopien: number;
    angefordert: string;
    fehlertext: string | null;
  }[];
}

const AUFTRAG_STATUS: Record<string, string> = {
  wartend: 'wartet',
  laeuft: 'wird gesendet',
  gedruckt: 'an Windows übergeben',
  fehlgeschlagen: 'fehlgeschlagen',
  verworfen: 'verworfen',
};

const QUELLE: Record<string, string> = {
  kiosk: 'Kiosk',
  galerie: 'Galerie',
  servicemenue: 'Servicemenü',
  testdruck: 'Testdruck',
};

/**
 * Was gerade in der Druckwarteschlange passiert. Vorher stand nur "Testbild in
 * der Warteschlange" da - ob die Schleife nach einem Fehldruck angehalten war
 * oder bei Windows noch Auftraege klemmten, sah man nirgends.
 */
function DruckWarteschlange() {
  const [zustand, setzeZustand] = useState<DruckZustand | null>(null);
  const [meldung, setzeMeldung] = useState<string | null>(null);

  async function lade() {
    try {
      setzeZustand(await api.hole<DruckZustand>('/api/admin/druck/zustand'));
    } catch {
      // Beim naechsten Takt wieder.
    }
  }

  useEffect(() => {
    void lade();
    const takt = setInterval(() => void lade(), 3000);
    return () => clearInterval(takt);
  }, []);

  if (!zustand) return null;
  const beiWindows = zustand.drucker?.auftraegeBeimSystem ?? 0;

  return (
    <div className="karte">
      <h2>Druckwarteschlange</h2>
      {zustand.angehalten && (
        <p style={{ color: 'var(--warnung)' }}>
          <strong>Angehalten nach einem Fehldruck.</strong>{' '}
          {zustand.letzterFehler ? `Meldung: „${zustand.letzterFehler}“.` : ''} Nach dem
          Beheben auf „Fortsetzen“ tippen.
        </p>
      )}
      {beiWindows >= 2 && (
        <p style={{ color: 'var(--warnung)' }}>
          Bei Windows liegen noch {beiWindows} Aufträge für diesen Drucker. Solange dort zwei oder mehr warten,
          schickt die Fotobox nichts nach. In Windows unter Einstellungen → Drucker → {'„'}Druckwarteschlange
          öffnen{'“'} nachsehen und hängende Aufträge abbrechen.
        </p>
      )}
      <p style={{ fontSize: '0.82rem', margin: '0 0 0.6rem' }}>
        Wartend bei der Fotobox: <strong>{zustand.offen}</strong> · Bei Windows: <strong>{beiWindows}</strong>
        {zustand.drucker?.meldung ? ` · Windows: ${zustand.drucker.meldung}` : ''}
      </p>
      <div className="zeile">
        <button
          className="knopf knopf--neben"
          onClick={async () => {
            const a = await api.sende<{ wartend: number }>('/api/admin/druck/fortsetzen', {});
            setzeMeldung(`Fortgesetzt – ${a.wartend} Auftrag/Aufträge warten auf den Druck.`);
            void lade();
          }}
        >
          Fortsetzen (Fehldrucke nachholen)
        </button>
        <button
          className="knopf knopf--neben"
          disabled={zustand.offen === 0}
          onClick={async () => {
            if (!window.confirm('Alle wartenden Aufträge verwerfen? Sie werden nicht mehr gedruckt.')) return;
            const a = await api.sende<{ verworfen: number }>('/api/admin/druck/verwerfen', {});
            setzeMeldung(`${a.verworfen} Auftrag/Aufträge verworfen.`);
            void lade();
          }}
        >
          Wartende verwerfen
        </button>
      </div>
      {meldung && <p style={{ color: 'var(--akzent)', fontSize: '0.82rem' }}>{meldung}</p>}
      {zustand.auftraege.length > 0 && (
        <table className="liste" style={{ marginTop: '0.6rem', fontSize: '0.78rem' }}>
          <thead>
            <tr>
              <th>Zeit</th>
              <th>Veranstaltung</th>
              <th>Quelle</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {zustand.auftraege.map((a) => (
              <tr key={a.id}>
                <td>{new Date(a.angefordert).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td>{a.veranstaltung}</td>
                <td>{QUELLE[a.quelle] ?? a.quelle}</td>
                <td style={{ color: a.status === 'fehlgeschlagen' ? 'var(--warnung)' : undefined }}>
                  {AUFTRAG_STATUS[a.status] ?? a.status}
                  {a.fehlertext ? ` – ${a.fehlertext}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

interface GefundenerDrucker {
  name: string;
  treiber: string;
  anschluss: string;
  offline: boolean;
  dnp: boolean;
}

/**
 * Drucker aus einer Liste waehlen statt den Windows-Namen abzutippen. Ein
 * Zeichen daneben hiess vorher "Der Drucker meldet sich gerade nicht", obwohl
 * er bereitstand. Der DNP-Drucker steht oben und ist markiert.
 */
function DruckerWahl({ gewaehlt, beiWahl }: { gewaehlt: string; beiWahl: (name: string) => void }) {
  const [liste, setzeListe] = useState<GefundenerDrucker[] | null>(null);
  const [fehler, setzeFehler] = useState<string | null>(null);
  const [zustand, setzeZustand] = useState<string | null>(null);

  async function suche() {
    setzeListe(null);
    setzeFehler(null);
    try {
      const antwort = await api.hole<{ drucker: GefundenerDrucker[]; fehler: string | null }>('/api/admin/drucker/liste');
      setzeListe(antwort.drucker);
      setzeFehler(antwort.fehler);
    } catch (f) {
      setzeListe([]);
      setzeFehler(f instanceof Error ? f.message : String(f));
    }
  }

  async function holeZustand() {
    try {
      const s = await api.hole<{ drucker: string }>('/api/admin/status');
      setzeZustand(s.drucker);
    } catch {
      setzeZustand(null);
    }
  }

  useEffect(() => {
    void suche();
  }, []);
  // Nach einem Wechsel dauert es einen Moment, bis der neue Drucker gefragt ist.
  useEffect(() => {
    setzeZustand(null);
    const zeitgeber = setTimeout(() => void holeZustand(), 2500);
    return () => clearTimeout(zeitgeber);
  }, [gewaehlt]);

  const vorhanden = liste?.some((d) => d.name === gewaehlt) ?? true;

  return (
    <div className="feld" style={{ flex: 1 }}>
      <label htmlFor="drucker-wahl">Drucker</label>
      <div className="zeile" style={{ flexWrap: 'nowrap' }}>
        <select
          id="drucker-wahl"
          style={{ flex: 1 }}
          value={gewaehlt}
          disabled={liste === null}
          onChange={(e) => beiWahl(e.target.value)}
        >
          {liste === null && <option value={gewaehlt}>Drucker werden gesucht …</option>}
          {liste !== null && !gewaehlt && <option value="">– bitte auswählen –</option>}
          {liste !== null && gewaehlt && !vorhanden && (
            <option value={gewaehlt}>{gewaehlt} (in Windows nicht gefunden)</option>
          )}
          {liste?.map((d) => (
            <option key={d.name} value={d.name}>
              {d.dnp ? '★ ' : ''}
              {d.name}
              {d.treiber && d.treiber !== d.name ? ` – ${d.treiber}` : ''}
              {d.offline ? ' (offline)' : ''}
            </option>
          ))}
        </select>
        <button className="knopf knopf--neben" type="button" onClick={() => void suche()}>
          Neu suchen
        </button>
      </div>
      <p style={{ fontSize: '0.78rem', margin: '0.4rem 0 0' }}>
        {fehler ? (
          <span style={{ color: 'var(--warnung)' }}>Die Druckerliste ließ sich nicht abfragen: {fehler}</span>
        ) : liste !== null && gewaehlt && !vorhanden ? (
          <span style={{ color: 'var(--warnung)' }}>
            „{gewaehlt}“ gibt es in Windows nicht. Bitte den Drucker aus der Liste wählen.
          </span>
        ) : liste !== null && !gewaehlt ? (
          <span style={{ color: 'var(--warnung)' }}>Noch kein Drucker gewählt.</span>
        ) : zustand ? (
          <span style={{ color: zustand === 'bereit' ? 'var(--gut)' : 'var(--warnung)' }}>
            {zustand === 'bereit' ? 'Drucker meldet sich bereit.' : 'Drucker meldet sich nicht bereit – eingeschaltet, Papier drin, USB-Kabel?'}
          </span>
        ) : (
          <span style={{ color: 'var(--schrift-leise)' }}>★ = DNP-Fotodrucker</span>
        )}
      </p>
    </div>
  );
}

/**
 * Der Postausgangsserver fuer "Foto per E-Mail".
 *
 * Das Passwortfeld ist immer leer: Das gespeicherte Passwort verlaesst den
 * Server nie, auch nicht in die Verwaltung. Leer lassen heisst "unveraendert".
 */
function MailKarte({
  mail,
  passwortGesetzt,
  beiSpeichern,
}: {
  mail: Mail | null;
  passwortGesetzt: boolean;
  beiSpeichern: (teil: Record<string, unknown>) => Promise<boolean>;
}) {
  const [entwurf, setzeEntwurf] = useState<Mail>(
    mail ?? { host: '', port: 587, benutzer: '', absender: '' },
  );
  const [passwort, setzePasswort] = useState('');
  const [testAn, setzeTestAn] = useState('');
  const [ergebnis, setzeErgebnis] = useState<string | null>(null);
  const feld = (name: keyof Mail, text: string, art = 'text') => (
    <div className="feld">
      <label>{text}</label>
      <input
        type={art}
        value={entwurf[name]}
        onChange={(e) =>
          setzeEntwurf({ ...entwurf, [name]: art === 'number' ? Number(e.target.value) : e.target.value })
        }
      />
    </div>
  );

  return (
    <div className="karte">
      <h2>E-Mail-Versand</h2>
      <p style={{ fontSize: '0.82rem', color: 'var(--schrift-leise)', marginTop: 0 }}>
        Nötig für „Foto per E-Mail". Nimm ein <strong>eigenes Konto für die Fotobox</strong> und
        dort ein <strong>App-Passwort</strong> — nie das Passwort deines privaten Postfachs: Es liegt
        auf der Box. Die Verbindung ist immer verschlüsselt (Port 465 oder 587).
      </p>
      <div className="zeile">
        {feld('host', 'Postausgangsserver, etwa smtp.gmail.com')}
        {feld('port', 'Port', 'number')}
      </div>
      <div className="zeile">
        {feld('benutzer', 'Benutzername')}
        <div className="feld">
          <label>Passwort {passwortGesetzt ? '(gespeichert — leer lassen zum Behalten)' : ''}</label>
          <input
            type="password"
            autoComplete="new-password"
            value={passwort}
            onChange={(e) => setzePasswort(e.target.value)}
          />
        </div>
      </div>
      {feld('absender', 'Absender, etwa Fotobox <fotobox@example.de> – oder nur „Fotobox“, wenn der Benutzername die Mailadresse ist')}
      <div className="zeile">
        <button
          className="knopf"
          disabled={!entwurf.host || !entwurf.absender}
          onClick={() =>
            void beiSpeichern({ mail: entwurf, ...(passwort ? { mailPasswort: passwort } : {}) }).then(
              (ok) => ok && setzePasswort(''),
            )
          }
        >
          Speichern
        </button>
        {mail && (
          <button className="knopf knopf--neben" onClick={() => void beiSpeichern({ mail: null })}>
            Zugang entfernen
          </button>
        )}
      </div>
      {mail && (
        <div className="zeile" style={{ marginTop: '1rem' }}>
          <div className="feld">
            <label>Testmail an</label>
            <input type="email" value={testAn} onChange={(e) => setzeTestAn(e.target.value)} />
          </div>
          <button className="knopf knopf--neben" disabled={!testAn} onClick={() => void testmail()}>
            Testmail senden
          </button>
        </div>
      )}
      {ergebnis && <p style={{ marginBottom: 0 }}>{ergebnis}</p>}
    </div>
  );

  async function testmail() {
    setzeErgebnis('Wird verschickt …');
    try {
      await api.sende('/api/admin/geraet/testmail', { an: testAn });
      setzeErgebnis('Die Testmail ist raus. Schau ins Postfach.');
    } catch (fehler) {
      setzeErgebnis(fehler instanceof Error ? fehler.message : 'Hat nicht geklappt.');
    }
  }
}

function Wert({
  name,
  wert,
  min,
  max,
  schritt,
  beiWechsel,
}: {
  name: string;
  wert: number;
  min: number;
  max: number;
  schritt: number;
  beiWechsel: (wert: number) => void;
}) {
  return (
    <div className="feld feld--klein">
      <label>{name}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={schritt}
        value={wert}
        onChange={(e) => beiWechsel(Number(e.target.value))}
      />
    </div>
  );
}

interface UpdateInfo {
  aktuell: string;
  neueste: string | null;
  neuerVerfuegbar: boolean;
  titel: string | null;
  hinweise: string | null;
  veroeffentlicht: string | null;
  setup: { name: string; groesse: number } | null;
}

interface UpdateStand {
  phase: 'bereit' | 'laedt' | 'prueft' | 'startet' | 'rueckfrage' | 'gestartet' | 'simuliert' | 'fehler';
  version: string | null;
  geladen: number;
  gesamt: number;
  meldung: string | null;
  datei: string | null;
  aktuell: string;
}

/**
 * Software-Update. Gesucht und installiert wird nur auf Knopfdruck; die Box
 * schaut nie von selbst nach. Ohne Internet geht dasselbe per USB-Stick: die
 * Setup-Datei der neuen Version auf der Box starten.
 */
function SoftwareKarte() {
  const [stand, setzeStand] = useState<UpdateStand | null>(null);
  const [info, setzeInfo] = useState<UpdateInfo | null>(null);
  const [meldung, setzeMeldung] = useState<string | null>(null);
  const [sucht, setzeSucht] = useState(false);
  // Mit welcher Version das Update begann - daran erkennt die Seite, dass die
  // neue Version laeuft.
  const vorher = useRef<string | null>(null);
  const [beobachten, setzeBeobachten] = useState(false);

  useEffect(() => {
    void api.hole<UpdateStand>('/api/admin/update/stand').then((s) => {
      setzeStand(s);
      if (['laedt', 'prueft', 'startet', 'rueckfrage', 'gestartet'].includes(s.phase)) {
        vorher.current = s.aktuell;
        setzeBeobachten(true);
      }
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!beobachten) return;
    const uhr = setInterval(() => {
      api
        .hole<UpdateStand>('/api/admin/update/stand')
        .then((s) => {
          setzeStand(s);
          if (vorher.current && s.aktuell !== vorher.current) {
            setzeMeldung(`Fertig - die Fotobox läuft jetzt mit Version ${s.aktuell}.`);
            setzeInfo(null);
            setzeBeobachten(false);
          } else if (s.phase === 'fehler' || s.phase === 'simuliert') {
            setzeBeobachten(false);
          }
        })
        // Keine Antwort: Der Installer hat den Server beendet und tauscht
        // gerade die Dateien aus.
        .catch(() => setzeMeldung('Die Fotobox wird gerade aktualisiert und startet gleich neu …'));
    }, 1500);
    return () => clearInterval(uhr);
  }, [beobachten]);

  const laeuft = stand !== null && ['laedt', 'prueft', 'startet', 'rueckfrage'].includes(stand.phase);
  const prozent = stand && stand.gesamt > 0 ? Math.min(100, Math.round((stand.geladen / stand.gesamt) * 100)) : 0;

  return (
    <div className="karte">
      <h2>Software</h2>
      <p style={{ marginTop: 0 }}>
        Installiert: <strong>Version {stand?.aktuell ?? '…'}</strong>
      </p>
      <div className="zeile">
        <button className="knopf knopf--neben" disabled={sucht || laeuft} onClick={() => void suche()}>
          {sucht ? 'Suche …' : 'Nach Updates suchen'}
        </button>
      </div>

      {info && !info.neuerVerfuegbar && (
        <p>{info.neueste ? `Das ist die neueste Version (${info.neueste}).` : 'Es ist noch keine Version veröffentlicht.'}</p>
      )}

      {info?.neuerVerfuegbar && (
        <div style={{ marginTop: '0.8rem' }}>
          <p style={{ margin: 0 }}>
            <strong>Version {info.neueste}</strong> ist verfügbar
            {info.veroeffentlicht && ` (veröffentlicht am ${new Date(info.veroeffentlicht).toLocaleDateString('de-DE')})`}
            {info.setup && `, ${Math.round(info.setup.groesse / 1024 / 1024)} MB`}.
          </p>
          {info.hinweise && (
            <pre
              style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                fontSize: '0.82rem',
                maxHeight: '12rem',
                overflow: 'auto',
                background: 'var(--flaeche-2, rgba(127,127,127,0.1))',
                padding: '0.6rem',
                borderRadius: '0.4rem',
              }}
            >
              {info.hinweise}
            </pre>
          )}
          <button className="knopf" disabled={laeuft || beobachten} onClick={() => void installiere()}>
            Jetzt installieren
          </button>
        </div>
      )}

      {stand && stand.phase === 'laedt' && <p>Wird geladen … {prozent} %</p>}
      {stand && stand.phase === 'prueft' && <p>Prüfsumme wird kontrolliert …</p>}
      {stand && ['rueckfrage', 'gestartet', 'simuliert', 'fehler'].includes(stand.phase) && stand.meldung && !meldung && (
        <p
          style={{
            color: stand.phase === 'fehler' ? 'var(--fehler, #c33)' : stand.phase === 'rueckfrage' ? 'var(--akzent)' : undefined,
            fontWeight: stand.phase === 'rueckfrage' ? 700 : undefined,
          }}
        >
          {stand.meldung}
        </p>
      )}
      {/* Ausweg, falls die Rueckfrage nicht erscheint oder abgelehnt wurde. */}
      {stand?.datei && ['rueckfrage', 'fehler'].includes(stand.phase) && (
        <div style={{ marginBottom: '0.6rem' }}>
          <button className="knopf knopf--neben" onClick={() => void vonHand()}>
            Setup von Hand starten
          </button>
          <p style={{ fontSize: '0.78rem', color: 'var(--schrift-leise)' }}>
            Öffnet den Ordner mit der schon geladenen und geprüften Setup-Datei. Dort die markierte Datei
            doppelklicken und mit „Ja“ bestätigen.
          </p>
        </div>
      )}
      {meldung && <p>{meldung}</p>}

      <p style={{ fontSize: '0.78rem', color: 'var(--schrift-leise)', marginBottom: 0 }}>
        Ohne Internet: die Datei „Fotobox-Setup-…exe“ der neuen Version per USB-Stick auf die Box bringen und
        doppelklicken. Fotos, Veranstaltungen und Einstellungen bleiben dabei erhalten; die Datenbank wird
        vorher gesichert.
      </p>
    </div>
  );

  async function vonHand() {
    try {
      const a = await api.sende<{ datei: string; geoeffnet: boolean }>('/api/admin/update/von-hand', {});
      setzeMeldung(
        a.geoeffnet
          ? `Der Ordner ist offen (ggf. in der Taskleiste). Datei: ${a.datei}`
          : `Die Setup-Datei liegt hier: ${a.datei}`,
      );
    } catch (fehler) {
      setzeMeldung(fehler instanceof Error ? fehler.message : 'Hat nicht geklappt.');
    }
  }

  async function suche() {
    setzeSucht(true);
    setzeMeldung(null);
    try {
      setzeInfo(await api.sende<UpdateInfo>('/api/admin/update/pruefen', {}));
    } catch (fehler) {
      setzeMeldung(fehler instanceof Error ? fehler.message : 'Die Suche hat nicht geklappt.');
    } finally {
      setzeSucht(false);
    }
  }

  async function installiere() {
    if (
      !window.confirm(
        `Version ${info?.neueste} jetzt installieren?\n\n` +
          'Die Fotobox wird dafür kurz beendet (Kiosk und Server) und startet danach von selbst neu. ' +
          'Windows fragt einmal nach Administratorrechten - bitte mit „Ja“ bestätigen.\n\n' +
          'Nicht während einer laufenden Feier.',
      )
    ) {
      return;
    }
    setzeMeldung(null);
    try {
      vorher.current = stand?.aktuell ?? null;
      await api.sende('/api/admin/update/installieren', {});
      setzeBeobachten(true);
    } catch (fehler) {
      setzeMeldung(fehler instanceof Error ? fehler.message : 'Das Update ließ sich nicht starten.');
    }
  }
}

/** Zahl mit deutschem Komma, etwa 1,2 statt 1.2. */
function zahl(wert: number): string {
  return wert.toLocaleString('de-DE', { maximumFractionDigits: 1 });
}
