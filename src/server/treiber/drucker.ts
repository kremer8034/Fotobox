/**
 * Drucker-Anbindung.
 *
 * Windows kann aus Node heraus nicht ohne Weiteres dialogfrei drucken. Deshalb
 * geht der Druck ueber einen Druckhelfer in der Windows-PowerShell (siehe
 * drucker-windows.ts); in Tests und in der Entwicklung schreibt der
 * Mock-Drucker Dateien. Die Schnittstelle trennt beides vom uebrigen Code.
 */

export type DruckerZustand =
  | 'bereit'
  | 'papier-leer'
  | 'offline'
  | 'klappe'
  | 'unbekannt';

/** Zustaende, in denen ein neuer Auftrag nur haengen bliebe. */
export function druckerBlockiert(zustand: DruckerZustand): boolean {
  return zustand === 'papier-leer' || zustand === 'offline' || zustand === 'klappe';
}

export interface DruckerStatus {
  zustand: DruckerZustand;
  meldung?: string;
  /**
   * Auftraege, die schon beim Betriebssystem liegen, aber noch nicht gedruckt
   * sind. Unter Windows kehrt der Druckbefehl zurueck, sobald der Auftrag in
   * der Windows-Warteschlange liegt - nicht, wenn das Blatt draussen ist.
   */
  auftraegeBeimSystem?: number;
}

export interface DruckerTreiber {
  readonly name: string;
  pruefe(): Promise<DruckerStatus>;
  /** Druckt die PDF-Datei. Wirft bei Fehlschlag, damit der Auftrag in der
   *  Warteschlange stehen bleibt statt still verloren zu gehen. Kann eine
   *  Zeile zurueckgeben, die ins Protokoll gehoert (etwa das gewaehlte Papier). */
  drucke(pdfPfad: string, kopien: number): Promise<string | void>;
}
