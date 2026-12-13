# Fotobox einrichten — Schritt für Schritt

Diese Anleitung setzt keinerlei Computerkenntnisse voraus. Jeder Schritt sagt,
was du tun sollst und was danach zu sehen sein muss. Wenn etwas anders aussieht
als beschrieben, steht am Ende jedes Teils, was dann zu tun ist.

**Zeit:** Für Teil A rechne mit 10 Minuten. Teil B bis D dauern noch
einmal ein bis zwei Stunden. Danach ist die Vorbereitung einer Veranstaltung
eine Sache von zehn Minuten.

**Das brauchst du:**

- den Fotobox-PC mit Windows 10 oder 11
- die Setup-Datei `Fotobox-Setup-….exe` (aus dem Internet oder per USB-Stick)
- die Canon EOS 600D mit USB-Kabel und Netzteil
- den DNP-Drucker mit USB-Kabel
- etwa 20 Blatt Papier zum Testen

---

# Teil A — Die Software auf den PC bringen

## Schritt 1: Die Setup-Datei herunterladen

1. Öffne am Fotobox-PC den Browser (Edge oder Chrome).
2. Gib diese Adresse ein:
   `https://github.com/kremer8034/fotobox/releases`
3. Beim obersten Eintrag (der neuesten Version) steht unten **„Assets“**.
   Klicke dort auf **`Fotobox-Setup-1.0.0.exe`** (die Nummer kann höher sein).
4. Der Browser lädt die Datei in den Ordner **Downloads**. Fragt er nach, ob du
   die Datei behalten willst: **„Behalten“**.

Die Datei ohne Internet an der Box? Lade sie an einem anderen PC herunter und
bring sie per USB-Stick mit — sie enthält alles, was die Box braucht.

## Schritt 2: Die Setup-Datei starten

Doppelklick auf `Fotobox-Setup-1.0.0.exe`. Jetzt kommen zwei Fragen von Windows:

**a) „Der Computer wurde durch Windows geschützt“** (blaues Fenster)
- Klicke auf den kleinen Text **„Weitere Informationen“**.
- Klicke dann auf **„Trotzdem ausführen“**.

Das erscheint, weil die Datei nicht mit einem gekauften Zertifikat signiert
ist — nicht, weil etwas nicht stimmt.

**b) „Möchten Sie zulassen, dass durch diese App Änderungen …“**
- Klicke auf **„Ja“**.

## Schritt 3: Durch den Assistenten klicken

1. **„Weiter“**.
2. Den Ordner vorschlagen lassen (`C:\Program Files\Fotobox`) → **„Weiter“**.
3. Den Haken **„Verknüpfungen auf dem Desktop anlegen“** setzen → **„Weiter“**.
4. **„Installieren“**. Das dauert etwa eine Minute.

## Schritt 4: Fertigstellen

Auf der letzten Seite stehen ein oder zwei Haken:

- **„Fotobox starten und die Verwaltung öffnen“** — angehakt lassen.
- **„digiCamControl herunterladen“** — erscheint nur, wenn das Kameraprogramm
  noch fehlt. Haken setzen, dann öffnet sich gleich die Download-Seite
  (siehe Schritt 5).

Klicke auf **„Fertigstellen“**. Nach ein paar Sekunden öffnet sich der Browser
mit einer dunklen Seite: links oben **„Fotobox“**, darunter Übersicht,
Veranstaltungen, Vorlagen, Filter, WLAN & Portal und Gerät. **Das ist die Verwaltung — die
Software ist installiert.**

## Schritt 5: digiCamControl (für die Kamera)

Die Fotobox braucht ein fremdes Programm, um die Kamera zu steuern. Das Setup
darf es nicht mitbringen, deshalb einmal von Hand:

1. Öffne im Browser: `https://digicamcontrol.com/download`
2. Lade die normale Version herunter (der große Knopf **„Download"**).
3. Doppelklick auf die heruntergeladene Datei, dann immer auf **„Weiter"** bzw.
   **„Next"** und am Ende **„Install"**.
4. **Wichtig:** Starte digiCamControl einmal.
   - Klicke oben auf **„File"**, dann **„Settings"**.
   - Klappe den Abschnitt **„Webserver"** auf.
   - Setze **beide** Haken:
     - **„Benutze Webserver"** (englisch „Use web server")
     - **„Interaktion über Webserver erlauben"** (englisch „Allow interaction
       via webserver") – ohne diesen Haken antwortet digiCamControl zwar, löst
       aber nicht aus und zeigt kein Livebild.
   - Der Port muss **5513** sein.
   - Unter den allgemeinen Einstellungen (ganz oben) **„Minimiert starten“**
     anhaken. Dann geht digiCamControl beim Start nicht im Vollbild über den
     Kiosk auf. Es läuft trotzdem im Hintergrund – das muss es auch, denn es
     steuert die Kamera.
   - Schließe digiCamControl ganz. Der Webserver startet erst beim nächsten
     Programmstart; die Fotobox startet digiCamControl dann selbst.

## Schritt 6: Drucken ohne Druckdialog — schon erledigt

Die Fotobox druckt direkt über Windows, ohne Zusatzprogramm. Sie wählt im
Treiber selbst das Papier 6 × 4 Zoll (10 × 15) und legt das Bild quer.

## Schritt 7: Was das Setup sonst noch erledigt hat

Du musst davon nichts tun — nur wissen, dass es passiert ist:

- **Autostart:** Beim Anmelden an Windows starten Fotobox-Server und Kiosk von
  selbst. Das Fenster des Servers liegt klein in der Taskleiste.
- **Energiesparen aus:** Bildschirm und PC schlafen am Netzteil nicht ein, und
  Windows legt den USB-Anschluss der Kamera nicht schlafen.
- **Keine Update-Neustarts**, solange jemand angemeldet ist.
- **Touch-Gesten aus**, mit denen Gäste den Kiosk verlassen könnten: das
  Wischen vom linken und rechten Bildschirmrand und die Drei- und
  Vier-Finger-Gesten (etwa „alle Fenster minimieren“). Das wirkt ab dem
  nächsten Neustart des PCs.
- **Firewall-Freigabe** für die Handy-Galerie (in jedem Netzwerkprofil – Windows 11 stuft neue WLANs als „öffentlich“ ein).
- **Desktop:** **„Fotobox starten“** (startet alles, was fehlt, und öffnet den
  Kiosk) und **„Fotobox Verwaltung“**.
- **Startmenü → Fotobox:** dieselben beiden, dazu „Fotobox beenden“,
  „Nur den Server starten“, Datenordner, Anleitungen.

Alle Fotos, Veranstaltungen und Einstellungen liegen in
`C:\Users\Public\Fotobox-Daten` — getrennt vom Programm. Deshalb bleiben
sie bei jedem Update erhalten.

## Schritt 8: Die Besitzer-PIN festlegen — sofort

In der Verwaltung links auf **Gerät**, dann bei **Besitzer-PIN** vier bis acht
Ziffern eintippen und speichern (mehr dazu in Schritt 17).

Das gehört an den Anfang, weil ab dem nächsten Windows-Start der Kiosk im
Vollbild aufgeht. Ohne PIN lässt sich das Schloss nicht öffnen; solange noch
keine PIN existiert, zeigt der Kiosk deshalb einen Knopf **„Einrichtung
fortsetzen“**, der zurück in die Verwaltung führt.

## Wenn in Teil A etwas nicht klappt

| Was du siehst | Was zu tun ist |
|---|---|
| Kein „Trotzdem ausführen“, nur „Nicht ausführen“ | Erst auf „Weitere Informationen“ klicken — dann erscheint der Knopf. |
| „Diese App kann auf dem PC nicht ausgeführt werden“ | Der PC hat ein 32-Bit-Windows oder Windows älter als 10. Die Fotobox braucht Windows 10/11 in 64 Bit. |
| Nach „Fertigstellen“ öffnet sich kein Browser | Startmenü → Fotobox → **„Fotobox Verwaltung“**. Kommt „Seite nicht erreichbar“: einen Moment warten und neu laden. |
| Die Verwaltung bleibt „nicht erreichbar“ | Desktop-Verknüpfung **„Fotobox Verwaltung“** noch einmal doppelklicken — sie startet den Server mit. |
| Beim Setup „Datei wird verwendet“ | Startmenü → Fotobox → „Fotobox beenden“, dann das Setup erneut starten. |

Später auf eine neue Version aktualisieren: siehe
[Installation und Updates](Installation-und-Updates.md) — aus der Verwaltung
mit einem Knopf, oder mit der neuen Setup-Datei per USB-Stick.

---

# Teil B — Die Kamera anschließen

Das ist die Stelle, an der am ehesten etwas hakt. Deshalb prüfen wir sie
einzeln, bevor die Fotobox ins Spiel kommt.

## Schritt 9: Kamera vorbereiten

1. **Netzteil einsetzen**, nicht den Akku. Der Akku wäre nach etwa einer Stunde
   leer, weil das Livebild dauerhaft läuft.
2. Am Objektiv den kleinen Schalter von **AF** auf **MF** stellen (manueller
   Fokus).
3. Stelle dich dorthin, wo später die Gäste stehen, und drehe am Objektivring,
   bis das Bild scharf ist.
4. Am Kameradrehrad **M** einstellen.
5. Die SD-Karte in der Kamera lassen — sie ist die zweite Sicherung.
6. USB-Kabel in die Kamera und in einen Anschluss **auf der Rückseite** des PCs
   (nicht vorne, nicht in einen Verteiler).
7. Kamera einschalten.
8. **Automatische Abschaltung aus** (einmalig, die Kamera merkt es sich): Menü →
   gelber Schraubenschlüssel (Einstellung 1) → „Auto.Abschalt.“ → **Aus**.
   Sonst schläft die Kamera ein, wenn die Box eine Weile nicht benutzt wird,
   und der nächste Gast kann nicht auslösen.

## Schritt 10: Prüfen, ob digiCamControl die Kamera sieht

1. Starte **digiCamControl**.
2. Links oben muss deine Kamera auftauchen, meist als „Canon EOS 600D".

**Wenn dort nichts steht:**
- Kamera aus- und wieder einschalten.
- Anderes USB-Kabel probieren.
- Prüfen, ob Canons Programm **„EOS Utility"** läuft — es streitet sich mit
  digiCamControl um die Kamera. Rechtsklick auf das Symbol unten rechts neben
  der Uhr → beenden.

## Schritt 11: Livebild und Auslösen prüfen

Diese drei Adressen gibst du nacheinander im Browser ein. digiCamControl muss
dabei laufen.

**Erste Adresse** — schaltet das Livebild ein:
```
http://127.0.0.1:5513/?CMD=LiveViewWnd_Show
```
An der Kamera muss der Spiegel hochklappen (es klackt), und in digiCamControl
öffnet sich ein Fenster mit dem Livebild.

**Zweite Adresse** — holt ein Einzelbild:
```
http://127.0.0.1:5513/liveview.jpg
```
Im Browser muss ein Foto von dem erscheinen, was die Kamera gerade sieht.

**Dritte Adresse** — löst aus:
```
http://127.0.0.1:5513/?CMD=Capture
```
Die Kamera muss auslösen.

**Wenn eine dieser Adressen nicht funktioniert**, liegt es an der Kamera oder an
digiCamControl — nicht an der Fotobox-Software. Gehe zurück zu Schritt 5 und
prüfe, ob in digiCamControl beide Webserver-Haken gesetzt sind, der Port
5513 eingetragen ist, und ob du das Programm danach neu gestartet hast.

## Schritt 12: Die Fotobox sieht die Kamera

1. Die Verwaltung öffnen: Desktop-Verknüpfung **„Fotobox Verwaltung“** (oder
   Startmenü → Fotobox). Läuft der Server nicht, startet die Verknüpfung ihn
   mit — das dauert dann ein paar Sekunden länger.
2. Links auf **„Gerät"** klicken.

Oben steht der Zustand. Die Kamera muss als **bereit** gemeldet sein.

---

# Teil C — Den Drucker einrichten

## Schritt 13: Den Windows-Treiber einstellen

1. Drucker einschalten und per USB anschließen.
2. Windows-Startknopf → **Einstellungen** (Zahnrad) → **Bluetooth und Geräte**
   → **Drucker und Scanner**.
3. Klicke deinen DNP-Drucker an, dann auf **„Druckeinstellungen"**.
4. Stelle dort ein:
   - Papierformat **10 × 15** (heißt manchmal 4 × 6)
   - **randlos** (englisch „borderless")
   - falls vorhanden: das **ICC-Farbprofil von DNP** auswählen
5. Notiere dir den **genauen Namen** des Druckers, wie er in der Liste steht.

Das Farbprofil ist keine Kleinigkeit: Ohne es treffen diese Drucker Hauttöne und
Rot spürbar daneben.

## Schritt 14: Den Drucker in der Fotobox eintragen

1. In der Verwaltung links auf **„Gerät"**.
2. Unter **Drucker** eintragen:
   - **Drucker**: in der Liste den aus Schritt 13 wählen (der DNP steht mit
     ★ oben)
3. Klicke einmal irgendwo daneben — es speichert von selbst.

**Papiervorrat direkt vom Drucker:** Ist DNPs Programm **PrinterInfo**
installiert (kostenlos bei DNP), liest die Fotobox den Vorrat selbst aus dem
Drucker – dieselbe Zahl wie dort unter „Media Remaining“. Sie steht unter
**Gerät → Papiervorrat laut Drucker**, in der Übersicht und im Servicemenü.
Selbst gezählt wird nicht mehr: Ohne PrinterInfo steht dort „unbekannt“.

## Schritt 15: Trocken testen (ohne Papier zu verbrauchen)

Bevor echtes Papier durchläuft, prüfen wir den Weg:

1. Wähle unter **Drucker** vorübergehend **`Microsoft Print to PDF`**.
2. Klicke auf **„Kalibrier-Testbild drucken"**.
3. Es öffnet sich ein Fenster, das nach einem Speicherort fragt. Speichere die
   Datei irgendwo und öffne sie.

Siehst du ein Bild mit Millimeterskalen an allen vier Rändern und einem roten
Rahmen, funktioniert der Druckweg. Wähle jetzt wieder den DNP-Drucker.

## Schritt 16: Kalibrieren — der einzige nötige Testdruck

Randloser Druck schneidet immer ein wenig vom Rand ab. Wie viel, ist bei jedem
Drucker anders. Das messen wir jetzt aus.

1. Klicke auf **„Kalibrier-Testbild drucken"**.
2. Nimm den Ausdruck und schau dir die vier Ränder an. Auf dem Bild ist ein
   **roter Rahmen** — das ist die Sollkante — und daneben eine
   Millimeter-Skala.
3. Lies ab: Wie viele Millimeter fehlen an jeder Seite?
4. Trage die Werte unter **Druckkalibrierung** ein:
   - Fehlt links mehr als rechts, verschiebe mit **Versatz waagerecht** nach
     rechts (positive Zahl).
   - Fehlt oben mehr als unten, verschiebe mit **Versatz senkrecht** nach unten.
   - Fehlt rundum gleich viel, erhöhe die **Skalierung** leicht.
5. Drucke das Testbild noch einmal. Jetzt muss der rote Rahmen rundum
   gleichmäßig sitzen.

Zwei bis drei Anläufe sind normal. Danach ist das für immer erledigt.

---

# Teil D — Die erste Veranstaltung

## Schritt 17: Deine PIN festlegen

1. In der Verwaltung links auf **„Gerät"**.
2. Weiter unten bei **Besitzer-PIN** eine vier- bis achtstellige Zahl eingeben.
3. Auf **„PIN setzen"** klicken.

**Merke dir diese Zahl.** Sie ist dein Zugang, wenn die Fotobox im gesperrten
Vollbild läuft. Ohne sie lässt sich keine Veranstaltung starten — eine
voreingestellte PIN gibt es aus gutem Grund nicht.

## Schritt 18: Veranstaltung anlegen

1. Links auf **„Veranstaltungen"**.
2. Namen eingeben (z. B. „Hochzeit Müller") und das Datum wählen.
3. Auf **„Anlegen"** klicken.

Du landest automatisch auf der Detailseite.

**Ab der zweiten Veranstaltung geht es schneller:**

- **Duplizieren:** In der Liste bei einer bisherigen Veranstaltung auf
  **„Duplizieren"** klicken, Namen und Datum anpassen, **„Anlegen"**. Die neue
  übernimmt alle Einstellungen (Vorlagen, Filter, Zeiten, Texte, Kopien,
  Limits) — aber keine Fotos, keine Zahlen, keine Galerie-Links und keine
  Betreuer-PIN.
- **Voreinstellung:** Auf der Detailseite einer gut eingestellten Veranstaltung
  unter **„Als Voreinstellung speichern"** einen Namen vergeben, etwa
  „Kinderparty" oder „Hochzeit". Beim Anlegen der nächsten dann unter
  **„Einstellungen"** auswählen. Speichern unter demselben Namen überschreibt;
  gelöscht wird eine Voreinstellung über das ✕ in der Liste.

## Schritt 19: Einstellen, was die Gäste dürfen

Die Detailseite hat oben Reiter:
- **Vorlagen & Filter:** Haken bei den Vorlagen setzen, die zur Auswahl stehen
  sollen. Fünf Standardvorlagen sind bereits dabei.
- **Aussehen & PIN:** die **Betreuer-PIN** setzen — die bekommt der Gastgeber.
  Sie öffnet nur die Handgriffe des Alltags, nicht die Verwaltung.
- **Ausgabe:** einstellen, ob gedruckt werden darf und wie viele Kopien
  höchstens. Dort stehen auch **Diashow** und **Gästebuch** (siehe unten
  „Diashow auf einem zweiten Bildschirm“ und „Das Gästebuch“).

## Schritt 20: Der Startbereit-Check

1. Auf der Detailseite (Reiter **Übersicht**) auf **„Jetzt prüfen"** klicken.

Es erscheint eine Liste. Jede Zeile hat ein Zeichen:
- **grünes ✓** — alles gut
- **gelbes !** — nur ein Hinweis, hält nicht auf
- **rotes ✗** — muss behoben werden

Arbeite die roten Zeilen ab. Der Text daneben sagt, was fehlt.

## Schritt 21: Losgehen

1. Auf der Detailseite (Reiter **Übersicht**) auf **„Als startbereit markieren"**
   klicken, dann auf **„Veranstaltung starten"**. Ohne Besitzer-PIN geht das
   nicht (Schritt 17).
2. Desktop-Verknüpfung **„Fotobox starten“** doppelklicken (oder Startmenü →
   Fotobox → „Fotobox starten“).

Der Bildschirm wird zum Vollbild und zeigt „Fotobox" mit einem großen Knopf
**„Foto starten"**. Das sehen deine Gäste.

## Schritt 22: Probelauf vor der echten Feier

Bevor die ersten Gäste kommen, mache drei oder vier komplette Durchgänge zur
Probe — mit echtem Druck, damit du Licht und Layout beurteilen kannst.

Damit diese Testbilder nicht mitgezählt werden:

1. In der Verwaltung auf die Detailseite der Veranstaltung.
2. Auf **„Probelauf einschalten"** klicken.
3. Deine Testdurchgänge machen.
4. Danach auf **„Probelauf ausschalten"** klicken.

Alles aus dem Probelauf zählt weder in die Abrechnung noch in die Gästegalerie.

## Wie du wieder aus dem Vollbild herauskommst

Im Vollbild gibt es kein sichtbares Menü — das ist Absicht, damit Gäste nichts
verstellen.

1. Tippe **oben rechts in die äußerste Ecke** des Bildschirms und **halte eine
   Sekunde gedrückt**, bis sich der Ring gefüllt hat. Kurzes Antippen tut nichts.
2. Ein Zahlenfeld erscheint. Gib deine Besitzer-PIN ein und tippe auf **OK**.
3. Du landest im Servicemenü, nicht auf dem Windows-Desktop. Dort kannst du
   zurück zum Kiosk, die Verwaltung öffnen oder mit **„Kiosk schließen"** zum
   Windows-Desktop wechseln.

Zurück ins Vollbild kommst du mit einem Doppelklick auf **„Fotobox starten“**
(Desktop oder Startmenü) — oder einfach mit dem nächsten Start des PCs.

## Foto per E-Mail (nur wenn die Box Internet hat)

Die Box kann Gästen ihr Foto per E-Mail schicken — aber nur, wenn sie am Abend
wirklich online ist. Im eigenen Reise-Router-WLAN ohne Internet erscheint der
Knopf gar nicht.

**Einmal einrichten** (Verwaltung → **Gerät** → **E-Mail-Versand**):

1. Lege dir ein **eigenes E-Mail-Konto nur für die Fotobox** an — nicht dein
   privates Postfach.
2. Erzeuge dort ein **App-Passwort** (bei Gmail: Google-Konto → Sicherheit →
   App-Passwörter). Das normale Passwort gehört hier nicht hin: Das
   App-Passwort liegt auf der Box, und wer den PC in der Hand hat, könnte es
   finden.
3. Postausgangsserver, Port (465 oder 587), Benutzername, App-Passwort und
   Absender eintragen, **Speichern**. Als Absender reicht ein Name wie
   „Fotobox“, wenn der Benutzername die Mailadresse ist – die Box macht
   daraus „Fotobox <adresse>“. Sonst Name und Adresse eintragen:
   `Fotobox <fotobox@example.de>`.
4. **Testmail senden** an dich selbst. Kommt sie an, passt alles.

Die Verbindung zum Mailserver ist immer verschlüsselt; ohne Verschlüsselung
verschickt die Box nichts.

**Je Veranstaltung** (Detailseite → Reiter **Ausgabe**): E-Mail einschalten,
Einwilligungstext prüfen und die Frist setzen, nach der die Adressen gelöscht
werden. Die Box löscht sie danach selbst. Darunter stehen alle erfassten
Adressen; bittet ein Gast um Löschung, reicht ein Klick auf **Löschen**.

Damit niemand die Box zum Verschicken von Massenmails missbraucht, gilt: auf der
Ergebnisseite nur das gerade fertig gewordene Foto, in der Galerie am
Touchscreen nur, was dort ohnehin jeder sieht; höchstens drei Mails je Adresse und Tag,
fünf Versuche je Minute, 200 Mails je Feier und Tag.

## Galerie öffnet sich beim WLAN-Beitritt (Test)

Ohne Portal verbinden sich die Gäste erst selbst mit dem WLAN der Box und
scannen dann den Galerie-Code am Startbildschirm. Mit dem **Captive Portal**
geht es ohne Code: Das WLAN der Fotobox ist offen,
die Gäste tippen es in ihren WLAN-Einstellungen an, und die Galerie öffnet
sich von selbst – wie die Anmeldeseite im Hotel. Das Handy bleibt dabei über
seine mobilen Daten online.

Warum ohne QR-Code: Per Kamera verbunden, wartet Android auf einen zweiten
Tipp („Im Netzwerk anmelden“), und das iPhone zeigt das Fenster erst, wenn
man die Kamera verlässt. In den WLAN-Einstellungen angetippt, öffnet es sich
bei beiden von selbst.

Gut zu wissen: Ein offenes WLAN kann jeder in Funkreichweite (etwa 20 bis
50 Meter) antippen und dann auch die Fotos sehen. Ins Internet kommt darüber
niemand – durch die Fotobox geht kein Internet.

Die Funktion ist ein **Test** und standardmäßig aus. Ausgeschaltet läuft die
Box genau wie bisher.

**Einrichten (einmal, an der Box):**

1. Verwaltung → **„WLAN & Portal“** → unter Selbstdiagnose **„Netzwerk für
   das Portal einrichten“**. Windows fragt nach Administratorrechten –
   zustimmen. Die Box hat jetzt am Kabel die feste Adresse 192.168.254.1.
2. Im Browser der Box `http://192.168.254.254` öffnen (die Einstellungen des
   Vonets; Benutzer und Passwort meist `admin`):
   - **LAN Settings → Basic Settings:** Connection Type **STATIC**, IP
     `192.168.254.254`, Maske `255.255.255.0`, Gateway und DNS
     `192.168.254.1`; **DHCP Server: Disable**. Ab jetzt verteilt die
     Fotobox die Adressen.
   - **WiFi Repeater → WiFi Security:** Security Mode **Disable** (offenes
     WLAN). Unter **Basic Settings** einen gut erkennbaren Namen eintragen,
     etwa „Fotobox-Fotos“.
   - **Apply**, dann den Vonets neu starten. Er ist danach unter
     `http://192.168.254.254` erreichbar.
3. Zurück auf **„WLAN & Portal“**: unter „WLAN des Vonets“ genau denselben
   Namen eintragen, **Speichern**. Er steht in der Anleitung auf
   Startbildschirm, Galerie und Aushang.
4. **„Erneut prüfen“**: Alle Zeilen der Selbstdiagnose sollten grün sein. Was
   noch fehlt, steht dort mit dem nächsten Handgriff. Meldet sie, dass ein
   Dienst den **Anschluss 80** hält (etwa „World Wide Web Publishing
   Service“): Windows-Taste → „Dienste“ öffnen, den genannten Dienst
   doppelklicken, **Beenden** und Starttyp **„Deaktiviert“**.
5. Ganz oben den Schalter **„Galerie öffnet sich beim WLAN-Beitritt“** auf
   **An** stellen.

**Ausprobieren:** Veranstaltung mit Galerie starten. Am Handy die
WLAN-Einstellungen öffnen und das Fotobox-WLAN antippen – die Galerie sollte
sich nach einigen Sekunden von selbst öffnen. Am Android-Handy dann „Aufs
Handy laden“, am iPhone das Foto gedrückt halten → „Zu Fotos hinzufügen“.
Tipp für den Test zu Hause: Beim eigenen Heim-WLAN vorher „Automatisch
verbinden“ ausschalten, sonst springt das Handy dorthin zurück.

**Abschalten:** Den Schalter oben auf **Aus** stellen – die Box läuft sofort
wieder wie bisher.

**Ganz zurück wie vorher:** Schalter aus, dann **„Zurücksetzen (wie vorher)“**.
Im Vonets unter „DHCP Server“ wieder **„Enable“** wählen und unter „WiFi
Security“ wieder ein Passwort setzen.

## Ein Foto aus der Galerie nehmen

Landet ein Foto in der Galerie, das dort nicht hingehört, kann der Gastgeber es
selbst herausnehmen:

1. Oben rechts in die Ecke tippen und eine Sekunde halten, Betreuer-PIN
   eingeben.
2. Im Servicemenü auf **„Galerie"** tippen.
3. Das Foto antippen und **„Aus der Galerie nehmen"** wählen.

Es verschwindet sofort von allen Handys und vom Bildschirm der Box. Gelöscht
ist es nicht: Mit **„Wieder zeigen"** kommt es zurück, und bei der Übergabe
liegt es im Ordner.

Die Handy-Galerie ist nur erreichbar, solange die Veranstaltung läuft. Nach dem
Abschließen zeigt der alte Link nichts mehr — auch nicht, wenn ein Gast ihn auf
der nächsten Feier wieder aufruft.

## Diashow auf einem zweiten Bildschirm

Die Fotos der Feier laufen als Diashow – neue Fotos kommen sofort an die
Reihe. Ab Werk ist sie **aus**; es gibt zwei getrennte Schalter unter
Veranstaltung → **Ausgabe** → **Diashow**: „Am Startbildschirm …“ und „Auf
einem zweiten Bildschirm“ (Beamer, Fernseher oder Monitor). Gezeigt wird nur, was auch in der Galerie steht: keine Testfotos aus
dem Probelauf und nichts, was aus der Galerie genommen wurde.

**Am Startbildschirm** läuft sie – eingeschaltet – von selbst, wenn eine Weile
niemand die Box benutzt – nach wie vielen Sekunden, steht im Feld darunter
(„Startet nach wie vielen Sekunden ohne Berührung?“, Vorgabe 60). Auf dem
zweiten Bildschirm läuft sie dagegen immer. Wie lange jedes Foto zu sehen ist,
gilt für beide („Wie viele Sekunden bleibt jedes Foto stehen?“, Vorgabe 7). Ein Tipp auf den
Bildschirm holt den Start zurück.

**Zweiter Bildschirm am HDMI-Anschluss der Box:**
1. Kabel anstecken. In Windows mit **Windows-Taste + P** „**Erweitern**“
   wählen – nicht „Duplizieren“, sonst zeigt der Beamer den Touchscreen.
2. In der Verwaltung: Veranstaltung → **Ausgabe** → **„Auf zweitem Bildschirm
   zeigen“**. Die Diashow öffnet sich dort im Vollbild.
3. Am Ende **„Diashow beenden“** – oder einfach das Kabel abziehen: Dann
   schließt die Box das Diashow-Fenster von selbst, damit es nicht auf den
   Touchscreen rutscht.

Zwei Windows-Einstellungen, einmal pro Beamer bzw. Fernseher:
- Der **Touchscreen bleibt Hauptanzeige** (Einstellungen → System → Anzeige →
  Touchscreen anklicken → „Als Hauptanzeige festlegen“). Die Diashow kommt
  immer auf den anderen Bildschirm.
- Landen Berührungen auf dem Beamer statt auf dem Touchscreen: Startmenü →
  „**Tablet PC-Einstellungen**“ → „Setup“ → „Toucheingabe“ und den Touchscreen
  antippen. Windows merkt sich das.

**Zweiter Bildschirm mit eigenem Browser im WLAN** (z. B. Smart-TV; nur mit „Galerie im
WLAN“): Das Gerät mit dem WLAN der Box verbinden und im Browser die Adresse
öffnen, die bei **Diashow** in der Verwaltung steht. Mit Captive Portal ist das
einfach `192.168.254.1/diashow`.

**Zweiter Bildschirm mit Raspberry Pi:** Ein Raspberry Pi am Fernseher oder
Beamer startet die Diashow beim Einschalten von selbst. Skript und Anleitung
liegen im Ordner [`raspberry-pi`](../raspberry-pi/ANLEITUNG.md).

## Das Gästebuch

Das **Gästebuch-PDF bekommt der Gastgeber bei jeder Übergabe** – auch, wenn
niemand etwas schreiben konnte. Dann ist es die Erinnerung an die Feier in
Albumform: ein Deckblatt und alle Fotos unter **„Momente des Abends“**.

Der Haken **„Gästebuch einschalten“** bei **Ausgabe** ist ab Werk **aus**.
Ist er gesetzt, steht nach dem Foto der Knopf **„Ins
Gästebuch schreiben“**. Die Gäste schreiben oder malen mit dem Finger einen
Gruß, wählen eine von vier Farben und tippen auf **„Ins Gästebuch“**.

- Den Gruß bekommt **nur der Gastgeber**. Er erscheint weder in der Galerie
  noch in der Diashow – das steht auch auf der Schreibseite.
- Je Foto gibt es einen Gruß; neu geschrieben ersetzt er den alten.
- Löscht die Gruppe ihr Foto, ist auch der Gruß weg.
- Wer zwei Minuten nichts schreibt, kommt ohne Speichern zurück.
- **Symbole** (eigener Schalter unter dem Gästebuch, ab Werk aus): Links neben
  dem Papier stehen neun Symbole – Herz, Ringe, Sektgläser, Torte, Geschenk,
  Luftballons, Blume, Sterne, Smiley. Mit dem Finger aufs Papier ziehen legt
  das Symbol genau dort ab (Antippen geht auch, dann landet es in der Mitte),
  in der gewählten Farbe. Danach lässt es sich weiter verschieben,
  „Rückgängig“ nimmt es wieder weg. Die Auswahl ist für jede Feier dieselbe.
- **Fotos ohne Gruß:** Nicht jede Gruppe schreibt etwas. Ihre Fotos stehen
  hinter den Grüßen unter **„Momente des Abends“**, sechs je Seite, in der
  Reihenfolge der Aufnahme. So bleiben die Grüße vorne beisammen, und das
  Buch wird nicht unnötig dick (300 Fotos sind rund 50 Seiten). Hinein kommt
  nur, was auch in der Galerie steht: kein Probelauf, nichts, was du aus der
  Galerie genommen hast.

Anschauen kannst du das Gästebuch jederzeit in der Verwaltung bei **Ausgabe**
→ **„Gästebuch ansehen“**. Bei der Übergabe kommt es als PDF mit auf den Stick
(Ordner `05_gaestebuch`): gestaltet wie ein Erinnerungsalbum – ein Deckblatt
mit je einem Foto aus Anfang, Höhepunkt und Ende der Feier, danach je Seite zwei Fotos als eingeklebte Sofortbilder
mit ihrem Gruß auf einer Briefkarte, dann die übrigen Fotos. Im Gästebuch stehen die fertigen
Layouts, so wie die Gäste sie auch ausgedruckt bekommen haben – im Querformat
wie im Hochformat.

**Drucken und binden:** Das Gästebuch ist **DIN A4 quer** – das druckt jeder
Drucker und jeder Copyshop. Links und rechts bleiben je 20 mm frei, oben und
unten 10 mm: Dort darf gelocht, gespiralt oder geklebt werden, ohne dass etwas
verschwindet – einseitig wie beidseitig gedruckt. Gebunden wird an der linken
(kurzen) Seite wie ein Fotoalbum. Zu Hause druckt der Drucker meist einen
schmalen weißen Rand um den Papierton; Rahmen und Inhalt liegen weit genug
innen.

## Wenn etwas ausfällt

Die Box ist dafür gebaut, allein beim Gastgeber zu stehen. Das meiste regelt
sie selbst:

- **Kamera abgesteckt oder ausgeschaltet:** Die Gäste lesen „Die Kamera meldet
  sich gerade nicht". Eine laufende Aufnahme wartet bis zu anderthalb Minuten,
  dass die Kamera zurückkommt, und macht dann weiter. Kommt sie nicht zurück,
  bittet die Box die Gruppe, gleich noch einmal zu starten.
- **Ein Foto klappt nicht** (etwa weil der Autofokus nicht greift): Die Box sagt
  „Gleich noch einmal!" und wiederholt das Foto — bis zu drei Versuche.
- **digiCamControl stürzt ab oder hängt:** Die Fotobox startet es selbst neu.
- **Papier leer, Drucker aus:** Die Fotos warten in der Warteschlange. Sobald
  neues Papier drin ist bzw. der Drucker wieder an ist, druckt die Box von
  selbst weiter.
- **Die Fotobox-Software stürzt ab:** `Fotobox starten` startet sie nach fünf
  Sekunden neu. Der Bildschirm zeigt so lange „Kleine Pause".
- **Der Browser wird geschlossen oder stürzt ab:** `Kiosk starten` öffnet ihn
  wieder.

Nur wenn Windows den Druckauftrag selbst ablehnt (etwa weil der Drucker in
Windows gelöscht wurde), hält die Warteschlange an. Den Grund zeigt die
Verwaltung unter **Gerät → Druckwarteschlange**. Dann im Servicemenü auf **„Papier gewechselt —
weiterdrucken"** tippen, nachdem die Ursache behoben ist.

Jeden Neustart der Software notiert die Box in `neustarts.txt` im Datenordner.
Was genau passiert ist, steht im Protokoll in der Verwaltung.

Auf dem Zahlenfeld gibt es außerdem den Knopf **„Was ist los?"**. Der braucht
keine PIN und zeigt in normalen Worten, was die Fotobox gerade meldet. Den darf
auch der Gastgeber benutzen.

---

# Nach der Veranstaltung

## Die Bilder dem Gastgeber geben

1. USB-Stick anstecken.
2. In der Verwaltung auf die Detailseite der Veranstaltung, Reiter **Übergabe**.
3. Bei **Übergabe an den Gastgeber** auf **„Ordner wählen …"** tippen und den
   Stick (oder einen Ordner, etwa in OneDrive) auswählen – oder den
   Laufwerksbuchstaben eintragen (z. B. `E:\`).
4. Auf **„Jetzt übergeben"** klicken.

Die Fotobox kopiert alles und prüft danach nach, ob wirklich alles angekommen
ist. Erst dann meldet sie Vollzug.

Auf dem Stick landen nur die Fotos: die Ordner `01_originale` (die
unveränderten Kamerabilder), `02_bearbeitet` (mit Filter) und `03_layouts`
(die fertigen Bilder, wie sie gedruckt wurden) – und immer `05_gaestebuch`
mit dem Gästebuch als PDF (und den Grüßen, falls Gäste geschrieben haben). Druckdateien, Testfotos und
die Unterlagen der Box – Auslagen und Einstellungen – bleiben auf der Box.

Die Fotos heißen nach dem Beginn der Aufnahme, z. B. `2026-12-11_20-15-03_1.jpg`
für das erste Foto und `2026-12-11_20-15-03.jpg` für das fertige Bild dazu. So
sieht man am Namen, wann ein Bild entstand, und der Ordner sortiert sich von
selbst nach der Zeit.

**Danach von der Box löschen:** Die Fotos gehören jetzt dem Gastgeber, nicht
der Box, die du weiterverleihst. Vorher die Abrechnung sichern: im Reiter
**Auslagen** die CSV-Datei herunterladen. Wenn der Stick geprüft ist: Veranstaltung
auf **„Abschließen"**, dann im Reiter **Übergabe** ganz unten **„Veranstaltung
löschen"**. Zur Sicherheit musst du den Namen der Feier eintippen — gelöscht ist
danach alles: Originale, Layouts und E-Mail-Adressen.

## Eigene Filter (LUTs) hinzufügen

Wer in Lightroom, Photoshop oder DaVinci Resolve einen eigenen Look hat, kann
ihn als **`.cube`-Datei** exportieren und in die Fotobox holen:

1. Verwaltung → **Filter** → **„LUT importieren (.cube)"**.
2. Die Datei wählen. Der neue Filter erscheint mit Vorschau in der Liste.
3. In der Veranstaltung unter **„Vorlagen & Filter"** anhaken — erst dann sehen
   ihn die Gäste.

## Was du bekommen hast

Auf derselben Seite steht unter **Auslagenersatz**, wie viele Ausdrucke gemacht
wurden und welcher Betrag sich daraus ergibt. Mit **„CSV herunterladen"**
bekommst du eine Datei, die sich mit Excel öffnen lässt.

---

# Häufige Fragen

**Muss der PC ins Internet?**
Nein. Die Setup-Datei lässt sich auch per USB-Stick mitbringen. Die Fotobox
läuft vollständig ohne Internet — Fotografieren, Filter, Drucken und die
Handy-Galerie brauchen keine Verbindung. Nur für Foto per E-Mail und für
„Nach Updates suchen“ muss die Box online sein.

**Alles ist winzig oder riesig auf dem Bildschirm.**
Windows-Startknopf → Einstellungen → System → Bildschirm → **Skalierung auf
100 %** stellen. Danach den Kiosk neu starten.

**Die Fotobox startet nach dem Einschalten des PCs nicht von allein.**
Das Setup richtet das ein. Prüfe, ob du dich am PC anmelden musst
— der Autostart greift erst nach der Anmeldung. Am besten die automatische
Anmeldung in Windows einschalten.

**Der Drucker hat mitten in der Feier kein Papier mehr.**
Neue Rolle einlegen. Dann oben rechts lange drücken, PIN eingeben und
**„Papier gewechselt — weiter drucken"** wählen. Bei einer ganz neuen Rolle
fragt **„Neue Rolle eingelegt"** den Vorrat gleich beim Drucker ab. Kein
einziges Foto geht dabei verloren —
die wartenden Ausdrucke laufen danach durch.

**Kann ich die Fotobox ohne mich verleihen?**
Ja, dafür ist sie gebaut. Auf der Detailseite der Veranstaltung unter
**Übergabe** auf **„Kurzanleitung erzeugen“** tippen – die Betreuer-PIN setzt
die Fotobox selbst ein, die Notfall-Telefonnummer merkt sie sich für alle
Veranstaltungen. Der Zettel kommt in die Box. Der Gastgeber kann damit Papier
wechseln und nachdrucken, aber nichts verstellen. Aufs eigene Handy lädt er
ihn über den kleinen Link „Für Betreuer: Kurzanleitung“ ganz unten in der
Handy-Galerie. Den Aushang für die Gäste gibt es unter **„WLAN & Portal“** –
einmal drucken, er passt für jede Feier.
