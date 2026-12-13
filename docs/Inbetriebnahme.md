# Inbetriebnahme

Diese Anleitung führt von der leeren Festplatte bis zur einsatzbereiten Box.
Sie ist nach dem Prinzip aufgebaut: **erst das Riskante, dann das Bequeme.**
Kamera und Drucker sind die einzigen Stellen, an denen wirklich etwas
schiefgehen kann — deshalb kommen sie zuerst, und zwar einzeln.

Plane für den ersten Durchgang zwei bis drei Stunden ein. Danach ist die
Vorbereitung einer Veranstaltung eine Sache von zehn Minuten.

---

## Teil 1 — Software auf den PC

### 1.1 Setup-Datei installieren

`Fotobox-Setup-<Version>.exe` von
[github.com/kremer8034/fotobox/releases](https://github.com/kremer8034/fotobox/releases)
laden (oder per USB-Stick mitbringen), doppelklicken, SmartScreen mit
„Weitere Informationen → Trotzdem ausführen“ bestätigen, UAC „Ja“,
„Installieren“.

Das Setup legt das Programm nach `C:\Program Files\Fotobox` (mit eigenem
Node.js), den Datenordner nach `C:\Users\Public\Fotobox-Daten`,
richtet den Autostart für den angemeldeten Benutzer ein, legt die
Firewall-Freigabe für Port 8787 (für alle Netzwerkprofile; offen nur bei eingeschalteter Galerie) an, schaltet
Energiesparen am Netzteil und das selektive USB-Energiesparen ab (damit die
Kamera erreichbar bleibt), unterdrückt Update-Neustarts bei angemeldeten
Benutzern und schaltet die Touch-Gesten ab, mit denen Gäste den Kiosk
wegwischen könnten (ab dem nächsten Neustart). Einzelheiten: [Installation und Updates](Installation-und-Updates.md).

**Die Box braucht dafür kein Internet.**

### 1.2 Zusatzprogramm digiCamControl

Das einzige, was das Setup nicht mitbringt:

| Programm | Wofür | Woher |
|---|---|---|
| digiCamControl | Kamera auslösen und Live-View | digicamcontrol.com/download |

Fehlt es, bietet die letzte Seite des Setups den Download an.

### 1.3 Läuft es?

Nach „Fertigstellen“ öffnet sich die Verwaltung im Browser. Als Erstes unter
**Gerät** die Besitzer-PIN setzen — ab dem nächsten Windows-Start geht der
Kiosk im Vollbild auf. Unter *Gerät → Software* steht die installierte
Version. Wenn die Verwaltung erscheint, ist die Software fertig und der Rest
ist Hardware.

---

## Teil 2 — Die Kamera

Der heikelste Teil. Bitte einzeln durchgehen und nicht überspringen: Wenn hier
etwas klemmt, findest du es so in Minuten statt in Stunden.

### 2.1 Vorbereiten

- **Netzteil mit Dummy-Akku** einsetzen, nicht den Akku. Dauerhafter Live-View
  zieht einen 600D-Akku in etwa einer Stunde leer.
- Objektiv auf **manuellen Fokus**, scharfstellen auf die Stelle, wo die Gäste
  stehen. Der Kontrast-Autofokus der 600D ist im Live-View träge.
- **M-Modus** mit festen Werten für ISO, Blende und Zeit. Mit LED-Dauerlicht
  bleiben die Bilder so den ganzen Abend gleich hell.
- **Automatische Abschaltung der Kamera aus:** Menü → gelber Schraubenschlüssel
  (Einstellung 1) → „Auto.Abschalt.“ → **Aus**. Ab Werk schläft die 600D nach
  einer Minute ohne Bedienung ein. Die Box schaltet den Live-View im Leerlauf
  ab (Vorgabe: nach zehn Minuten). Danach schläft die Kamera, und der nächste
  Gast steht vor „Die Kamera macht sich bereit“, oft ohne Fehlermeldung, denn
  digiCamControl hält sie noch für verbunden. Genau das passiert typisch zu
  Beginn einer Feier, wenn die Box nach dem Aufbau eine Weile steht.
- SD-Karte drin lassen — sie ist die zweite Sicherung.
- USB-Kabel an einen **rückseitigen** Port des PCs, nicht an einen langen
  passiven Hub.

### 2.2 digiCamControl allein testen

Kamera einschalten, digiCamControl starten. Die 600D muss in der Geräteliste
erscheinen.

- **Erscheint sie nicht:** Kamera aus und wieder an, anderes USB-Kabel,
  anderer Port. Prüfen, dass Canons „EOS Utility" *nicht* mitläuft — die beiden
  streiten sich um die Kamera.

In digiCamControl unter *File → Settings → Webserver* **„Benutze Webserver"**
und **„Interaktion über Webserver erlauben"** anhaken, Port **5513**, danach
das Programm einmal ganz schließen. Ohne den zweiten Haken antwortet
digiCamControl, führt aber keine Befehle aus. Der Webserver lauscht nur auf
IPv4 – im Browser deshalb `127.0.0.1` statt `localhost` verwenden.

### 2.3 Live-View und Auslösen prüfen

Bei laufendem digiCamControl im Browser aufrufen:

```
http://127.0.0.1:5513/?CMD=LiveViewWnd_Show
http://127.0.0.1:5513/liveview.jpg
```

Die zweite Adresse muss ein Bild zeigen. Dann:

```
http://127.0.0.1:5513/?CMD=Capture
```

Die Kamera muss auslösen.

- **Live-View kommt nicht:** In digiCamControl von Hand das Live-View-Fenster
  öffnen. Geht es dort auch nicht, liegt es an Kamera oder Kabel, nicht an
  unserer Software.
- **`liveview.jpg` liefert nichts:** Webserver wirklich eingeschaltet? Programm
  nach dem Einschalten neu gestartet?

### 2.4 Zusammenspiel mit der Fotobox

Fotobox-Server starten, Verwaltung öffnen, unter **Gerät** nachsehen: Die
Kamera muss als *bereit* gemeldet sein.

---

## Teil 3 — Der Drucker

### 3.1 Treiber einstellen

Im Windows-Treiber des DS-RX1HS einmalig setzen:

- **randlos**
- **Papierformat 10 × 15** (das ist 4 × 6 Zoll)
- **ICC-Farbprofil von DNP.** Ohne Profil treffen Thermosublimationsdrucker
  Hauttöne und Rot spürbar daneben. Das ist der billigste Qualitätsgewinn im
  ganzen Aufbau.

Den Streifenmodus brauchst du nicht — die Software druckt volle Blätter.

### 3.2 Trocken testen

In der Verwaltung unter **Gerät → Drucker** den Drucker aus der Liste wählen.
Dann zuerst auf **„Microsoft Print to PDF"** drucken lassen: So siehst du, ob
der Weg funktioniert, ohne Papier zu verbrauchen. Jeder Auftrag muss danach
kurz in der Windows-Druckerwarteschlange auftauchen; scheitert er, steht der
Grund unter **Gerät → Druckwarteschlange**.

### 3.3 Kalibrieren

Jetzt der einzige Ausdruck, der wirklich nötig ist:

1. *Gerät → Drucker → Kalibrier-Testbild drucken.*
2. Am Ausdruck an allen vier Rändern ablesen, wie viele Millimeter fehlen
   oder überstehen. Der rote Rahmen ist die Sollkante.
3. Die Werte unter **Druckkalibrierung** eintragen: Versatz in Millimetern,
   Skalierung in Prozent.
4. Zur Gegenprobe noch einmal drucken — jetzt muss die Sollkante rundum
   gleichmäßig sitzen.

Ein absichtlich gesetzter Versatz von 1,0 mm muss sich auf dem Ausdruck als
genau 1 mm zeigen. Tut er das nicht, skaliert irgendwo doch der Treiber.

---

## Teil 4 — Die erste Veranstaltung

1. **Besitzer-PIN vergeben** unter *Gerät*. Ohne sie startet keine
   Veranstaltung, und eine ausgelieferte Standard-PIN gibt es bewusst nicht.
2. **Veranstaltung anlegen** unter *Veranstaltungen*.
3. **Vorlagen freigeben.** Fünf Standardvorlagen sind dabei; eigene baust du im
   Vorlagen-Editor. Aus Canva: als PNG exportieren, im Editor über
   „Bild aus Datei" einfügen, Foto-Ebenen darüber setzen.
4. **Layout-Testdruck** aus dem Editor: Prüft die Proportionen mit Platzhaltern
   statt echter Fotos.
5. **Zeiten prüfen** unter *Ablauf & Töne*. Die Vorgaben sind ein guter
   Startpunkt; nach dem ersten Event weißt du, was du ändern willst.
6. **Betreuer-PIN setzen** — die bekommt der Gastgeber.
7. **Kurzanleitung erzeugen** (Veranstaltung → Übergabe): Sie kommt in die
   Box; die Betreuer-PIN setzt die Fotobox selbst ein. Den Aushang für die
   Gäste gibt es einmal für alle Feiern unter **„WLAN & Portal“**.
8. **Startbereit-Check** laufen lassen. Erst wenn alles grün ist, auf *aktiv*
   schalten.

### Probelauf statt Blindflug

Schalte vor Ort den **Probelauf** ein und mache drei bis vier komplette
Durchgänge. Diese Sitzungen zählen weder in den Auslagenersatz noch in die
Galerie und landen in `_probelauf/`. So testest du Licht, Layout und Druck in
Ruhe, ohne die Zahlen zu verfälschen. Danach Probelauf aus — und los.

---

## Teil 5 — Der Störungstest

Bitte **einmal vor dem ersten echten Einsatz** durchspielen. Es ist der
wichtigste Test überhaupt, weil die Box meistens ohne dich beim Kunden steht.

Jeweils mitten in einer laufenden Sitzung:

| Was du tust | Was passieren muss |
|---|---|
| Kamera-USB abziehen | Freundlicher Hinweis, keine Fehlermeldung. Nach dem Einstecken geht es weiter. |
| Drucker ausschalten | „Dein Foto ist gespeichert…", der Auftrag bleibt in der Warteschlange. |
| Druckerklappe öffnen | Wie oben, mit passendem Text. |
| Im Task-Manager den Prozess „Node.js“ (node.exe) beenden | Startet nach wenigen Sekunden selbst neu, Event und Zähler unversehrt. (Das minimierte Fenster „Fotobox Server“ dagegen nicht schließen: Darin läuft die Neustart-Schleife selbst.) |
| Stromstecker ziehen | Nach dem Einschalten fährt die Box in den Kiosk zurück. |
| Mit drei Fingern nach unten wischen, vom linken und vom rechten Bildschirmrand hereinwischen | Nichts passiert, der Kiosk bleibt im Vollbild. Erst nach einem Neustart seit der Installation. |
| Vom unteren Bildschirmrand hereinwischen | Sollte nichts passieren. Erscheint doch Startmenü oder Taskleiste, kann Windows 11 diese Geste nicht per Einstellung abschalten – dann bitte melden. |

Damit der letzte Punkt funktioniert, im BIOS **„nach Stromrückkehr
einschalten"** aktivieren.

Nach dem Wiedereinschalten des Druckers im Servicemenü **„Papier gewechselt —
weiter drucken"** wählen. Die wartenden Aufträge laufen dann durch.

---

## Wenn etwas nicht geht

| Beobachtung | Wahrscheinliche Ursache |
|---|---|
| Oberfläche winzig oder riesig | Windows-Anzeigeskalierung steht nicht auf 100 % |
| Kamera „meldet sich nicht" | digiCamControl läuft nicht, oder EOS Utility hat die Kamera belegt |
| Live-View schwarz | Live-View in digiCamControl nicht gestartet, oder Objektivdeckel drauf |
| Live-Bild da, aber kein Foto | Grund steht in der Verwaltung unter dem Status und im Protokoll („Die Kamera hat nicht ausgelöst …“). Meist: Objektiv auf AF statt MF, Speicherkarte voll, gesperrt oder nicht drin. Ohne erkennbaren Grund startet die Box digiCamControl nach zwei Fehlschüssen selbst neu |
| „Die Kamera macht sich bereit" bleibt stehen | Kamera eingeschlafen: an der Kamera die automatische Abschaltung auf **Aus** stellen; Auslöser kurz antippen weckt sie |
| Druck kommt nicht | Grund unter Gerät → Druckwarteschlange ansehen; meist ist der falsche Drucker gewählt |
| Ausdruck beschnitten | Kalibrierung fehlt (Gerät → Druckkalibrierung), oder im DNP-Treiber ist eine Skalierung statt randlos eingestellt |
| Galerie am Handy nicht erreichbar | Galerie im Event nicht eingeschaltet, oder Handy hängt in einem anderen WLAN |
| Weiße Seite im Browser | Oberfläche fehlt im Programmordner — das Setup noch einmal ausführen (bei einer Installation aus dem Quelltext: `npm run build`) |

Bei Störungen hilft der Bildschirm **„Was ist los?"**: über das Schloss oben
rechts erreichbar, ohne PIN. Er zeigt im Klartext, was die Box gerade meldet.
