#!/usr/bin/env python3
"""ha-mail: send one HA alert email over SMTPS (465).

Usage: ha-mail.py --event <key> <diagnostics|-> [--drill]
       ha-mail.py --render <key> <diagnostics|->

Credentials come from /etc/ha-failover/secrets.env (mode 600, root, never in
the repo): HA_MAIL_HOST, HA_MAIL_USER, HA_MAIL_PASSWORD, HA_MAIL_FROM,
HA_MAIL_TO (comma separated). Never prints the password. Exit 0 on send,
1 on failure (the watchdog logs it and retries on the next transition).
"""
import os
import smtplib
import socket
import ssl
import sys
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from html import escape

SECRETS = "/etc/ha-failover/secrets.env"
THREAD_DIR = os.environ.get("HA_STATE_DIR", "/var/lib/ha-failover")
# Standalone host counterpart to the app CLI enum. The app guard checks parity.
LANGUAGES = ("en", "de", "pl", "es", "fr", "it", "sk", "hi", "id", "pt")
COUNTRIES = (
    "GLOBAL "
    "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE "
    "BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD "
    "CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM "
    "DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF "
    "GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU "
    "ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN "
    "KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME "
    "MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA "
    "NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM "
    "PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI "
    "SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK "
    "TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI "
    "VN VU WF WS XK YE YT ZA ZM ZW "
).split()
EVENT_COPY = {
    'pg-role': (
        'Failover incomplete: verify PostgreSQL roles',
        'Failover unvollständig: PostgreSQL-Rollen prüfen',
        'Przełączenie nieukończone: sprawdź role PostgreSQL',
        'Conmutación incompleta: comprueba los roles de PostgreSQL',
        'Basculement incomplet : vérifiez les rôles PostgreSQL',
        'Failover incompleto: verifica i ruoli PostgreSQL',
        'Prepnutie nedokončené: over roly PostgreSQL',
        'फ़ेलओवर अधूरा है: PostgreSQL की भूमिकाएँ जाँचें',
        'Failover belum tuntas: periksa peran PostgreSQL',
        'Failover incompleto: verifique as funções do PostgreSQL',
    ),
    'app-primary': (
        'Server 2 database is primary; keep Server 1 fenced and recover the app on Server 2',
        'Datenbank auf Server 2 ist primär. Server 1 gesperrt lassen und App auf Server 2 wiederherstellen',
        'Baza na serwerze 2 jest główna. Pozostaw serwer 1 odcięty i przywróć aplikację na serwerze 2',
        'La base del servidor 2 es primaria. Mantén aislado el servidor 1 y recupera la aplicación en el servidor 2',
        'La base du serveur 2 est primaire. Gardez le serveur 1 isolé et rétablissez l’application sur le serveur 2',
        'Il database del server 2 è primario. Mantieni isolato il server 1 e ripristina l’app sul server 2',
        'Databáza na serveri 2 je primárna. Server 1 nechaj izolovaný a obnov aplikáciu na serveri 2',
        'सर्वर 2 का डेटाबेस प्राथमिक है। सर्वर 1 अलग रखें और सर्वर 2 पर ऐप बहाल करें',
        'Basis data server 2 sudah primer. Biarkan server 1 terisolasi dan pulihkan aplikasi di server 2',
        'O banco do servidor 2 é primário. Mantenha o servidor 1 isolado e recupere o aplicativo no servidor 2',
    ),
    'dns': (
        'Failover incomplete: keep Server 1 fenced and verify both DNS servers',
        'Failover unvollständig: Server 1 gesperrt lassen und beide DNS-Server prüfen',
        'Przełączenie nieukończone: pozostaw serwer 1 odcięty i sprawdź oba serwery DNS',
        'Conmutación incompleta: mantén aislado el servidor 1 y comprueba ambos servidores DNS',
        'Basculement incomplet : gardez le serveur 1 isolé et vérifiez les deux serveurs DNS',
        'Failover incompleto: mantieni isolato il server 1 e verifica entrambi i server DNS',
        'Prepnutie nedokončené: server 1 nechaj izolovaný a over oba servery DNS',
        'फ़ेलओवर अधूरा है: सर्वर 1 अलग रखें और दोनों DNS सर्वर जाँचें',
        'Failover belum tuntas: biarkan server 1 terisolasi dan periksa kedua server DNS',
        'Failover incompleto: mantenha o servidor 1 isolado e verifique os dois servidores DNS',
    ),
    'zone': (
        'A domain could not be pointed at the server that answers. The next try follows by itself',
        'Eine Domain ließ sich nicht auf den antwortenden Server umstellen. Der nächste Versuch folgt von selbst',
        'Nie udało się skierować domeny na działający serwer. Następna próba nastąpi sama',
        'No se pudo dirigir un dominio al servidor que responde. El siguiente intento se hace solo',
        'Impossible de diriger un domaine vers le serveur qui répond. La prochaine tentative se fera toute seule',
        'Impossibile puntare un dominio al server che risponde. Il prossimo tentativo parte da solo',
        'Doménu sa nepodarilo nasmerovať na server, ktorý odpovedá. Ďalší pokus prebehne sám',
        'डोमेन को चालू सर्वर पर नहीं भेजा जा सका। अगली कोशिश अपने आप होगी',
        'Domain tidak bisa diarahkan ke server yang aktif. Percobaan berikutnya berjalan sendiri',
        'Não foi possível apontar um domínio para o servidor que responde. A próxima tentativa acontece sozinha',
    ),
    'site-down': (
        'does not answer. Visitors are sent to its fallback address',
        'antwortet nicht. Besucher landen auf der Ausweichadresse',
        'nie odpowiada. Odwiedzający trafiają na adres zastępczy',
        'no responde. Las visitas van a la dirección alternativa',
        'ne répond pas. Les visiteurs arrivent sur l’adresse de secours',
        'non risponde. I visitatori vanno all’indirizzo di riserva',
        'neodpovedá. Návštevníci idú na náhradnú adresu',
        'जवाब नहीं दे रहा। आगंतुक वैकल्पिक पते पर भेजे जा रहे हैं',
        'tidak merespons. Pengunjung diarahkan ke alamat cadangan',
        'não responde. Os visitantes vão para o endereço alternativo',
    ),
    'site-ok': (
        'answers again',
        'antwortet wieder',
        'znów odpowiada',
        'vuelve a responder',
        'répond de nouveau',
        'risponde di nuovo',
        'opäť odpovedá',
        'फिर जवाब दे रहा है',
        'kembali merespons',
        'voltou a responder',
    ),
    'site-database': (
        'did not follow the database to Server 2',
        'ist der Datenbank nicht auf Server 2 gefolgt',
        'nie przeszło za bazą danych na serwer 2',
        'no siguió a la base de datos al servidor 2',
        'n’a pas suivi la base de données sur le serveur 2',
        'non ha seguito il database sul server 2',
        'neprešlo za databázou na server 2',
        'डेटाबेस के साथ सर्वर 2 पर नहीं गया',
        'tidak mengikuti basis data ke server 2',
        'não acompanhou o banco de dados para o servidor 2',
    ),
    'promoted': (
        'Failover complete: Server 2 is primary',
        'Failover abgeschlossen: Server 2 ist primär',
        'Przełączenie zakończone: serwer 2 jest główny',
        'Conmutación completada: el servidor 2 es primario',
        'Basculement terminé : le serveur 2 est primaire',
        'Failover completato: il server 2 è primario',
        'Prepnutie dokončené: server 2 je primárny',
        'फ़ेलओवर पूरा हुआ: सर्वर 2 प्राथमिक है',
        'Failover selesai: server 2 sudah primer',
        'Failover concluído: servidor 2 é o primário',
    ),
    'fenced': (
        'Server 1 is reachable and fenced',
        'Server 1 ist erreichbar und gesperrt',
        'Serwer 1 odpowiada i jest odcięty',
        'El servidor 1 responde y está aislado',
        'Le serveur 1 répond et reste isolé',
        'Il server 1 è raggiungibile ed è isolato',
        'Server 1 odpovedá a je izolovaný',
        'सर्वर 1 पहुँच में है और अलग रखा गया है',
        'Server 1 dapat dijangkau dan terisolasi',
        'O servidor 1 está acessível e isolado',
    ),
    'reachable': (
        'Server 1 responds again; no failover occurred',
        'Server 1 antwortet wieder. Kein Failover ausgelöst',
        'Serwer 1 znów odpowiada. Nie przełączono usług',
        'El servidor 1 vuelve a responder. No se activó la conmutación',
        'Le serveur 1 répond de nouveau. Aucun basculement n’a eu lieu',
        'Il server 1 risponde di nuovo. Nessun failover eseguito',
        'Server 1 opäť odpovedá. K prepnutiu nedošlo',
        'सर्वर 1 फिर जवाब दे रहा है। फ़ेलओवर नहीं हुआ',
        'Server 1 kembali merespons. Tidak terjadi failover',
        'O servidor 1 voltou a responder. Não houve failover',
    ),
    'replication-ok': (
        'PostgreSQL replication resumed',
        'PostgreSQL-Replikation läuft wieder',
        'Replikacja PostgreSQL została wznowiona',
        'Se reanudó la replicación de PostgreSQL',
        'La réplication PostgreSQL a repris',
        'La replica PostgreSQL è ripresa',
        'Replikácia PostgreSQL sa obnovila',
        'PostgreSQL प्रतिकृति फिर शुरू हुई',
        'Replikasi PostgreSQL kembali berjalan',
        'A replicação do PostgreSQL voltou a funcionar',
    ),
    'replication-down': (
        'PostgreSQL standby replication has stopped; failover risks data loss',
        'PostgreSQL-Standby repliziert nicht. Ein Failover kann zu Datenverlust führen',
        'Replikacja serwera zapasowego PostgreSQL nie działa. Przełączenie grozi utratą danych',
        'La réplica de PostgreSQL se ha detenido. Una conmutación podría perder datos',
        'La réplication PostgreSQL de secours est arrêtée. Un basculement risque de perdre des données',
        'La replica PostgreSQL di riserva è ferma. Il failover potrebbe causare perdite di dati',
        'Replikácia záložného PostgreSQL stojí. Pri prepnutí hrozí strata dát',
        'PostgreSQL स्टैंडबाय प्रतिकृति रुकी है। फ़ेलओवर में डेटा खो सकता है',
        'Replikasi PostgreSQL cadangan berhenti. Failover berisiko menghilangkan data',
        'A réplica de espera do PostgreSQL parou. O failover pode causar perda de dados',
    ),
    'unreachable': (
        'Server 2 cannot reach Server 1',
        'Server 2 erreicht Server 1 nicht',
        'Serwer 2 nie może połączyć się z serwerem 1',
        'El servidor 2 no puede acceder al servidor 1',
        'Le serveur 2 ne peut pas joindre le serveur 1',
        'Il server 2 non riesce a raggiungere il server 1',
        'Server 2 sa nevie spojiť so serverom 1',
        'सर्वर 2 से सर्वर 1 तक संपर्क नहीं हो रहा',
        'Server 2 tidak dapat menjangkau server 1',
        'O servidor 2 não consegue alcançar o servidor 1',
    ),
    'witness': (
        'The external witness blocked automatic failover',
        'Externer Zeuge hat automatisches Failover blockiert',
        'Zewnętrzny obserwator zablokował automatyczne przełączenie',
        'El testigo externo bloqueó la conmutación automática',
        'Le témoin externe a bloqué le basculement automatique',
        'Il testimone esterno ha bloccato il failover automatico',
        'Externý svedok zablokoval automatické prepnutie',
        'बाहरी निगरानी ने अपने-आप होने वाला फ़ेलओवर रोका',
        'Saksi eksternal memblokir failover otomatis',
        'A testemunha externa bloqueou o failover automático',
    ),
    'drill': (
        'Drill: failover conditions met; no changes made',
        'Übung: Bedingungen für Failover erfüllt. Keine Änderungen durchgeführt',
        'Ćwiczenie: spełniono warunki przełączenia. Nie wprowadzono zmian',
        'Simulación: se cumplen las condiciones de conmutación. No se hicieron cambios',
        'Exercice : les conditions de basculement sont réunies. Aucun changement effectué',
        'Esercitazione: condizioni di failover soddisfatte. Nessuna modifica apportata',
        'Cvičenie: podmienky prepnutia sú splnené. Zmeny sa nevykonali',
        'अभ्यास: फ़ेलओवर की शर्तें पूरी हुईं। कोई बदलाव नहीं किया गया',
        'Simulasi: syarat failover terpenuhi. Tidak ada perubahan',
        'Simulação: condições de failover atendidas. Nenhuma alteração feita',
    ),
    'fence-again': (
        'Fenced Server 1 stopped a running container again',
        'Gesperrter Server 1 hat einen laufenden Container erneut gestoppt',
        'Odcięty serwer 1 ponownie zatrzymał działający kontener',
        'El servidor 1 aislado volvió a detener un contenedor',
        'Le serveur 1 isolé a de nouveau arrêté un conteneur actif',
        'Il server 1 isolato ha fermato di nuovo un container attivo',
        'Izolovaný server 1 znovu zastavil bežiaci kontajner',
        'अलग रखे गए सर्वर 1 ने चालू कंटेनर फिर रोका',
        'Server 1 yang terisolasi kembali menghentikan kontainer aktif',
        'O servidor 1 isolado interrompeu novamente um contêiner em execução',
    ),
    'self-fenced': (
        'Server 1 fenced itself after Server 2 became primary',
        'Server 1 hat sich gesperrt, nachdem Server 2 primär wurde',
        'Serwer 1 odciął się po przejęciu roli głównej przez serwer 2',
        'El servidor 1 se aisló tras asumir el servidor 2 el rol primario',
        'Le serveur 1 s’est isolé après la promotion du serveur 2',
        'Il server 1 si è isolato dopo la promozione del server 2',
        'Server 1 sa izoloval po povýšení servera 2 na primárny',
        'सर्वर 2 के प्राथमिक बनते ही सर्वर 1 ने खुद को अलग किया',
        'Server 1 mengisolasi diri setelah server 2 menjadi primer',
        'O servidor 1 se isolou depois que o servidor 2 assumiu como primário',
    ),
    'ssh-down': (
        'Server 2 role probe over SSH failed',
        'SSH-Rollenprüfung von Server 2 fehlgeschlagen',
        'Sprawdzenie roli serwera 2 przez SSH nie powiodło się',
        'Falló la comprobación del rol del servidor 2 por SSH',
        'La vérification du rôle du serveur 2 par SSH a échoué',
        'Verifica del ruolo del server 2 via SSH non riuscita',
        'Overenie roly servera 2 cez SSH zlyhalo',
        'SSH से सर्वर 2 की भूमिका की जाँच विफल हुई',
        'Pemeriksaan peran server 2 lewat SSH gagal',
        'Falhou a verificação da função do servidor 2 via SSH',
    ),
    'ssh-ok': (
        'Server 2 role probe over SSH recovered',
        'SSH-Rollenprüfung von Server 2 funktioniert wieder',
        'Sprawdzenie roli serwera 2 przez SSH znów działa',
        'Se restableció la comprobación del rol del servidor 2 por SSH',
        'La vérification du rôle du serveur 2 par SSH fonctionne à nouveau',
        'La verifica del ruolo del server 2 via SSH è tornata operativa',
        'Overenie roly servera 2 cez SSH opäť funguje',
        'SSH से सर्वर 2 की भूमिका की जाँच फिर काम कर रही है',
        'Pemeriksaan peran server 2 lewat SSH pulih',
        'A verificação da função do servidor 2 via SSH voltou a funcionar',
    ),
    'wg-ok': (
        'WireGuard link recovered',
        'WireGuard-Verbindung wiederhergestellt',
        'Łącze WireGuard znów działa',
        'Se restableció el enlace WireGuard',
        'La liaison WireGuard est rétablie',
        'Collegamento WireGuard ripristinato',
        'Spojenie WireGuard je obnovené',
        'WireGuard कनेक्शन बहाल हुआ',
        'Koneksi WireGuard pulih',
        'A conexão WireGuard foi restabelecida',
    ),
    'wg-switch': (
        'WireGuard link failed; peer endpoint changed',
        'WireGuard-Verbindung ausgefallen. Gegenstelle gewechselt',
        'Łącze WireGuard nie działa. Zmieniono adres drugiego końca',
        'Falló el enlace WireGuard y se cambió el punto de conexión remoto',
        'La liaison WireGuard a échoué. Le point de connexion distant a changé',
        'Collegamento WireGuard interrotto. Endpoint remoto cambiato',
        'Spojenie WireGuard zlyhalo. Zmenila sa adresa druhej strany',
        'WireGuard कनेक्शन विफल हुआ। पीयर एंडपॉइंट बदला गया',
        'Koneksi WireGuard gagal. Endpoint peer diganti',
        'Falha na conexão WireGuard. O endpoint remoto foi trocado',
    ),
    'app-ok': (
        'Application responds again after self-heal',
        'App antwortet nach automatischer Wiederherstellung wieder',
        'Aplikacja znów odpowiada po automatycznej naprawie',
        'La aplicación vuelve a responder tras la recuperación automática',
        'L’application répond à nouveau après la récupération automatique',
        'L’app risponde di nuovo dopo il ripristino automatico',
        'Aplikácia po automatickej obnove opäť odpovedá',
        'अपने-आप हुई बहाली के बाद ऐप फिर जवाब दे रहा है',
        'Aplikasi kembali merespons setelah pemulihan otomatis',
        'O aplicativo voltou a responder após a recuperação automática',
    ),
    'app-blocked': (
        'Application unhealthy; automatic restart limit reached',
        'App gestört. Limit für automatische Neustarts erreicht',
        'Aplikacja nie działa. Wyczerpano limit automatycznych restartów',
        'Aplicación con fallos. Se alcanzó el límite de reinicios automáticos',
        'Application en panne. Limite des redémarrages automatiques atteinte',
        'App non operativa. Raggiunto il limite di riavvii automatici',
        'Aplikácia nefunguje. Limit automatických reštartov bol dosiahnutý',
        'ऐप ठीक से काम नहीं कर रहा। अपने-आप रीस्टार्ट की सीमा पूरी हुई',
        'Aplikasi bermasalah. Batas mulai ulang otomatis tercapai',
        'Aplicativo indisponível. Limite de reinícios automáticos atingido',
    ),
    'app-restarted': (
        'Watchdog restarted the application',
        'Wächter hat die App neu gestartet',
        'Monitor ponownie uruchomił aplikację',
        'El supervisor reinició la aplicación',
        'Le superviseur a redémarré l’application',
        'Il supervisore ha riavviato l’app',
        'Dohľad reštartoval aplikáciu',
        'निगरानी सेवा ने ऐप रीस्टार्ट किया',
        'Pengawas memulai ulang aplikasi',
        'O monitor reiniciou o aplicativo',
    ),
    'connections': (
        'PostgreSQL connections above threshold',
        'PostgreSQL-Verbindungen über dem Grenzwert',
        'Liczba połączeń PostgreSQL przekroczyła próg',
        'Las conexiones de PostgreSQL superaron el umbral',
        'Le nombre de connexions PostgreSQL dépasse le seuil',
        'Connessioni PostgreSQL oltre la soglia',
        'Počet pripojení PostgreSQL nad limitom',
        'PostgreSQL कनेक्शन सीमा से ऊपर हैं',
        'Koneksi PostgreSQL melewati ambang batas',
        'Conexões do PostgreSQL acima do limite',
    ),
    'connections-ok': (
        'PostgreSQL connections back within limits',
        'PostgreSQL-Verbindungen wieder unter dem Grenzwert',
        'Liczba połączeń PostgreSQL wróciła do normy',
        'Las conexiones de PostgreSQL volvieron a niveles normales',
        'Le nombre de connexions PostgreSQL est revenu à la normale',
        'Connessioni PostgreSQL rientrate nella norma',
        'Počet pripojení PostgreSQL sa vrátil do normálu',
        'PostgreSQL कनेक्शन फिर सामान्य सीमा में हैं',
        'Koneksi PostgreSQL kembali dalam batas normal',
        'Conexões do PostgreSQL voltaram ao normal',
    ),
    'test': (
        'Test of the HA mailer',
        'Test der HA-Mailzustellung',
        'Test poczty wysokiej dostępności',
        'Prueba de correo de alta disponibilidad',
        'Test de messagerie haute disponibilité',
        'Test della posta per l’alta disponibilità',
        'Test pošty vysokej dostupnosti',
        'उच्च उपलब्धता ईमेल की जाँच',
        'Uji email ketersediaan tinggi',
        'Teste de e-mail de alta disponibilidade',
    ),
    'edge-failed': (
        'Edge browser smoke test failed',
        'Browser-Schnelltest am Edge fehlgeschlagen',
        'Test przeglądarkowy węzła brzegowego nie powiódł się',
        'Falló la prueba básica en navegador del nodo perimetral',
        'Le test rapide du nœud périphérique dans le navigateur a échoué',
        'Test rapido nel browser sul nodo edge non riuscito',
        'Rýchly test hraničného uzla v prehliadači zlyhal',
        'एज का ब्राउज़र परीक्षण विफल हुआ',
        'Uji dasar browser untuk edge gagal',
        'O teste rápido no navegador do nó de borda falhou',
    ),
    'edge-remind': (
        'Edge browser smoke test still failing',
        'Browser-Schnelltest am Edge schlägt weiterhin fehl',
        'Test przeglądarkowy węzła brzegowego nadal nie działa',
        'Sigue fallando la prueba en navegador del nodo perimetral',
        'Le test du nœud périphérique échoue toujours',
        'Il test nel browser sul nodo edge continua a fallire',
        'Test hraničného uzla v prehliadači stále zlyháva',
        'एज का ब्राउज़र परीक्षण अब भी विफल है',
        'Uji browser untuk edge masih gagal',
        'O teste no navegador do nó de borda continua falhando',
    ),
    'edge-ok': (
        'Edge browser smoke test passes again',
        'Browser-Schnelltest am Edge wieder erfolgreich',
        'Test przeglądarkowy węzła brzegowego znów przechodzi',
        'La prueba en navegador del nodo perimetral vuelve a pasar',
        'Le test du nœud périphérique dans le navigateur réussit de nouveau',
        'Il test nel browser sul nodo edge è tornato a passare',
        'Test hraničného uzla v prehliadači opäť prešiel',
        'एज का ब्राउज़र परीक्षण फिर सफल रहा',
        'Uji browser untuk edge kembali lulus',
        'O teste no navegador do nó de borda voltou a passar',
    ),
    'backlog': (
        'HA report queue growing; check both delivery paths',
        'HA-Berichtswarteschlange wächst. Beide Zustellwege prüfen',
        'Kolejka raportów rośnie. Sprawdź obie ścieżki dostarczania',
        'Crece la cola de informes de alta disponibilidad. Comprueba ambas vías de entrega',
        'La file des rapports HA s’allonge. Vérifiez les deux voies d’envoi',
        'La coda dei report HA cresce. Controlla entrambi i percorsi di consegna',
        'Rad hlásení HA rastie. Over obe cesty doručenia',
        'उच्च उपलब्धता रिपोर्ट की कतार बढ़ रही है। डिलीवरी के दोनों रास्ते जाँचें',
        'Antrean laporan HA bertambah. Periksa kedua jalur pengiriman',
        'A fila de relatórios de HA está crescendo. Verifique as duas rotas de entrega',
    ),
    'service': (
        'HA monitoring service failed; inspect its systemd journal',
        'HA-Überwachungsdienst ausgefallen. Systemd-Journal prüfen',
        'Usługa monitorowania HA nie działa. Sprawdź dziennik systemd',
        'Falló el servicio de supervisión de alta disponibilidad. Consulta su registro de systemd',
        'Le service de surveillance HA a échoué. Consultez son journal systemd',
        'Il servizio di monitoraggio HA non è riuscito. Consulta il registro systemd',
        'Služba monitorovania HA zlyhala. Skontroluj jej denník systemd',
        'उच्च उपलब्धता निगरानी सेवा विफल हुई। उसका systemd जर्नल देखें',
        'Layanan pemantauan HA gagal. Periksa jurnal systemd',
        'O serviço de monitoramento de HA falhou. Consulte o registro do systemd',
    ),
    'postfix': (
        'Postfix queue exceeds its threshold',
        'Postfix-Warteschlange über dem Grenzwert',
        'Kolejka Postfix przekroczyła próg',
        'La cola de Postfix supera el umbral',
        'La file Postfix dépasse son seuil',
        'La coda Postfix supera la soglia',
        'Rad Postfix prekročil limit',
        'Postfix की कतार सीमा से ऊपर है',
        'Antrean Postfix melewati ambang batas',
        'A fila do Postfix excedeu o limite',
    ),
    'local-service': (
        'Workstation timer failed; inspect its systemd journal',
        'Timer auf dem Arbeitsplatzrechner fehlgeschlagen. Systemd-Journal prüfen',
        'Lokalny zegar nie uruchomił zadania. Sprawdź dziennik systemd',
        'Falló el temporizador del equipo. Consulta su registro de systemd',
        'Le minuteur du poste de travail a échoué. Consultez son journal systemd',
        'Timer della postazione non riuscito. Consulta il registro systemd',
        'Časovač na pracovnej stanici zlyhal. Skontroluj denník systemd',
        'वर्कस्टेशन का टाइमर विफल हुआ। उसका systemd जर्नल देखें',
        'Pewaktu di workstation gagal. Periksa jurnal systemd',
        'O temporizador da estação de trabalho falhou. Consulte o registro do systemd',
    ),
    'backup-failed': (
        'Backup failed',
        'Sicherung fehlgeschlagen',
        'Nie udało się wykonać kopii zapasowej',
        'Falló la copia de seguridad',
        'La sauvegarde a échoué',
        'Backup non riuscito',
        'Zálohovanie zlyhalo',
        'बैकअप विफल हुआ',
        'Pencadangan gagal',
        'O backup falhou',
    ),
    'backup-stale': (
        'Verified backup overdue',
        'Geprüfte Sicherung überfällig',
        'Brakuje aktualnej, zweryfikowanej kopii zapasowej',
        'Falta una copia de seguridad verificada reciente',
        'Sauvegarde vérifiée en retard',
        'Manca un backup verificato recente',
        'Overená záloha mešká',
        'सत्यापित बैकअप समय पर नहीं हुआ',
        'Cadangan terverifikasi terlambat',
        'Backup verificado atrasado',
    ),
    'backup-ok': (
        'Verified backup is current again',
        'Geprüfte Sicherung wieder aktuell',
        'Zweryfikowana kopia zapasowa znów jest aktualna',
        'La copia de seguridad verificada vuelve a estar al día',
        'La sauvegarde vérifiée est de nouveau à jour',
        'Il backup verificato è di nuovo aggiornato',
        'Overená záloha je opäť aktuálna',
        'सत्यापित बैकअप फिर से अपडेट है',
        'Cadangan terverifikasi kembali mutakhir',
        'O backup verificado está atualizado novamente',
    ),
    'daily': (
        'Daily report',
        'Tagesbericht',
        'Raport dzienny',
        'Informe diario',
        'Rapport quotidien',
        'Resoconto giornaliero',
        'Denný prehľad',
        'दैनिक रिपोर्ट',
        'Laporan harian',
        'Relatório diário',
    ),
    'details': (
        'Diagnostic details',
        'Diagnosedaten',
        'Dane diagnostyczne',
        'Datos de diagnóstico',
        'Données de diagnostic',
        'Dati diagnostici',
        'Diagnostické údaje',
        'जाँच का विवरण',
        'Rincian diagnostik',
        'Detalhes de diagnóstico',
    ),
}


RECOVERY_EVENTS = {
    "reachable", "replication-ok", "ssh-ok", "wg-ok", "app-ok",
    "connections-ok", "edge-ok", "site-ok", "backup-ok", "test", "daily",
}
ACTION_COPY = (
    (
        "Review the diagnostics and check the affected service.",
        "Prüfe die Diagnosedaten und den betroffenen Dienst.",
        "Sprawdź dane diagnostyczne i działanie usługi.",
        "Revisa el diagnóstico y comprueba el servicio afectado.",
        "Consultez le diagnostic et vérifiez le service concerné.",
        "Controlla la diagnostica e il servizio interessato.",
        "Skontrolujte diagnostiku a dotknutú službu.",
        "जाँच का ब्योरा देखें और प्रभावित सेवा की स्थिति जाँचें।",
        "Baca hasil diagnosis dan periksa layanan yang terdampak.",
        "Confira o diagnóstico e verifique o serviço afetado.",
    ),
    (
        "No action needed.",
        "Kein Handlungsbedarf.",
        "Nie trzeba nic robić.",
        "No hace falta intervenir.",
        "Aucune intervention requise.",
        "Non serve intervenire.",
        "Netreba zasahovať.",
        "कुछ करने की ज़रूरत नहीं है।",
        "Tidak perlu tindakan.",
        "Nenhuma ação necessária.",
    ),
)

EVENT_ACTIONS = {
    "edge-failed": (
        "Check the failing route on each edge. If it fails on only one edge, keep traffic on the healthy edge while checking the upstream.",
        "Prüfe die betroffene Route auf jedem Edge. Wenn nur ein Edge ausfällt, lass den Verkehr über den gesunden Edge laufen und untersuche den Upstream.",
        "Sprawdź niedziałającą trasę na każdym węźle brzegowym. Jeśli problem dotyczy tylko jednego węzła, kieruj ruch przez sprawny węzeł i sprawdź serwer źródłowy.",
        "Comprueba la ruta afectada en cada nodo de borde. Si solo falla uno, mantén el tráfico en el nodo sano mientras revisas el servidor de origen.",
        "Testez la route concernée sur chaque serveur de bord. Si un seul est en cause, maintenez le trafic sur le serveur sain pendant la vérification du serveur d’origine.",
        "Controlla la rotta interessata su ogni nodo edge. Se ne fallisce solo uno, mantieni il traffico sul nodo funzionante mentre verifichi il server a monte.",
        "Skontroluj chybnú trasu na každom okrajovom uzle. Ak zlyháva len jeden uzol, nechaj prevádzku na zdravom uzle a prever zdrojový server.",
        "हर एज पर असफल रूट जाँचें। अगर दिक्कत सिर्फ़ एक एज पर है, तो अपस्ट्रीम की जाँच करते समय ट्रैफ़िक ठीक एज पर रखें।",
        "Periksa rute yang gagal pada setiap edge. Jika hanya satu edge yang gagal, pertahankan trafik di edge yang sehat sambil memeriksa server upstream.",
        "Confira a rota afetada em cada nó de borda. Se a falha ocorrer em apenas um nó, mantenha o tráfego no nó saudável enquanto verifica o servidor de origem.",
    ),
    "postfix": (
        "Check the deferral reason for the oldest queued messages. Restore delivery before forcing a retry.",
        "Prüfe, warum die ältesten Nachrichten warten. Stelle die Zustellung wieder her, bevor du den Versand erneut erzwingst.",
        "Sprawdź powód odroczenia najstarszych wiadomości. Przywróć dostarczanie, zanim wymusisz ponowną próbę.",
        "Comprueba por qué se aplazaron los mensajes más antiguos. Restablece la entrega antes de forzar un reintento.",
        "Vérifiez pourquoi les messages les plus anciens sont différés. Rétablissez la livraison avant de forcer une nouvelle tentative.",
        "Controlla perché i messaggi più vecchi sono in coda. Ripristina la consegna prima di forzare un nuovo tentativo.",
        "Zisti, prečo najstaršie správy čakajú v rade. Pred vynútením ďalšieho pokusu obnov doručovanie.",
        "देखें कि कतार के सबसे पुराने संदेश क्यों रुके हैं। दोबारा भेजने पर ज़ोर देने से पहले डिलीवरी बहाल करें।",
        "Periksa alasan penundaan pesan tertua di antrean. Pulihkan pengiriman sebelum memaksa percobaan ulang.",
        "Confira por que as mensagens mais antigas foram adiadas. Restabeleça a entrega antes de forçar uma nova tentativa.",
    ),
    "backup-stale": (
        "Open the last backup run log. Resolve the failure, then verify the new recovery point.",
        "Öffne das Protokoll des letzten Backups. Behebe den Fehler und prüfe anschließend den neuen Wiederherstellungspunkt.",
        "Otwórz dziennik ostatniej kopii zapasowej. Usuń przyczynę awarii, a potem sprawdź nowy punkt odzyskiwania.",
        "Abre el registro de la última copia de seguridad. Corrige el fallo y después verifica el nuevo punto de recuperación.",
        "Ouvrez le journal de la dernière sauvegarde. Corrigez la panne, puis vérifiez le nouveau point de restauration.",
        "Apri il registro dell’ultimo backup. Risolvi il guasto, poi verifica il nuovo punto di ripristino.",
        "Otvor protokol posledného zálohovania. Odstráň príčinu zlyhania a potom over nový bod obnovy.",
        "आख़िरी बैकअप का लॉग खोलें। गड़बड़ी ठीक करें और फिर नया रिकवरी पॉइंट जाँचें।",
        "Buka log pencadangan terakhir. Atasi kegagalannya, lalu verifikasi titik pemulihan baru.",
        "Abra o registro do último backup. Corrija a falha e verifique o novo ponto de recuperação.",
    ),
    "local-service": (
        "Read the failed unit’s journal and fix the cause before rerunning its scheduled job.",
        "Lies das Journal der fehlgeschlagenen Unit und behebe die Ursache vor einem erneuten Lauf.",
        "Sprawdź dziennik jednostki i usuń przyczynę przed ponownym uruchomieniem zaplanowanego zadania.",
        "Revisa el diario de la unidad y corrige la causa antes de volver a ejecutar la tarea programada.",
        "Lisez le journal de l’unité en défaut et corrigez la cause avant de relancer la tâche planifiée.",
        "Leggi il registro dell’unità e correggi la causa prima di rieseguire l’attività pianificata.",
        "Prečítaj si žurnál zlyhanej jednotky a odstráň príčinu pred opätovným spustením úlohy.",
        "असफल यूनिट का जर्नल देखें। तय समय वाला काम फिर से चलाने से पहले वजह ठीक करें।",
        "Baca jurnal unit yang gagal dan perbaiki penyebabnya sebelum menjalankan ulang tugas terjadwal.",
        "Leia o diário da unidade que falhou e corrija a causa antes de executar a tarefa agendada novamente.",
    ),
    "zone": (
        "Check the DNS key and the A record of the domain at the DNS provider.",
        "Prüfe den DNS-Schlüssel und den A-Eintrag der Domain beim DNS-Anbieter.",
        "Sprawdź klucz DNS i rekord A domeny u dostawcy DNS.",
        "Comprueba la clave de DNS y el registro A del dominio en el proveedor de DNS.",
        "Vérifiez la clé DNS et l’enregistrement A du domaine chez le fournisseur DNS.",
        "Controlla la chiave DNS e il record A del dominio presso il provider DNS.",
        "Skontroluj kľúč DNS a záznam A domény u poskytovateľa DNS.",
        "DNS प्रदाता के यहाँ DNS कुंजी और डोमेन का A रिकॉर्ड जाँचें।",
        "Periksa kunci DNS dan data A domain di penyedia DNS.",
        "Confira a chave de DNS e o registro A do domínio no provedor de DNS.",
    ),
    "wg-switch": (
        "The link changes to another address by itself. Look only if no recovery mail follows within ten minutes.",
        "Die Verbindung wechselt von selbst auf eine andere Adresse. Sieh nur nach, wenn nach zehn Minuten keine Entwarnung kommt.",
        "Połączenie samo przechodzi na inny adres. Zajrzyj tam tylko wtedy, gdy po dziesięciu minutach nie przyjdzie mail o powrocie.",
        "La conexión cambia sola a otra dirección. Mira solo si en diez minutos no llega el aviso de recuperación.",
        "La liaison passe d’elle-même à une autre adresse. Ne regardez que si aucun mail de rétablissement n’arrive sous dix minutes.",
        "Il collegamento passa da solo a un altro indirizzo. Guarda solo se entro dieci minuti non arriva la mail di ripristino.",
        "Spojenie samo prejde na inú adresu. Pozri sa tam, len ak do desiatich minút nepríde správa o obnovení.",
        "कनेक्शन अपने आप दूसरे पते पर चला जाता है। दस मिनट में ठीक होने का मेल न आए, तभी देखें।",
        "Koneksi pindah sendiri ke alamat lain. Periksa hanya jika dalam sepuluh menit tidak ada email pemulihan.",
        "A ligação muda sozinha para outro endereço. Veja apenas se o aviso de recuperação não chegar em dez minutos.",
    ),
    "replication-down": (
        "Read the replication line on Server 2. If the link between the servers is fine, look at the PostgreSQL log of the standby.",
        "Lies die Replikationszeile auf Server 2. Ist die Verbindung zwischen den Servern in Ordnung, sieh ins PostgreSQL-Protokoll des Standbys.",
        "Przeczytaj wiersz replikacji na serwerze 2. Jeśli połączenie między serwerami działa, sprawdź dziennik PostgreSQL serwera zapasowego.",
        "Lee la línea de replicación en el servidor 2. Si la conexión entre servidores funciona, mira el registro de PostgreSQL de la réplica.",
        "Lisez la ligne de réplication sur le serveur 2. Si la liaison entre les serveurs fonctionne, ouvrez le journal PostgreSQL du serveur de secours.",
        "Leggi la riga della replica sul server 2. Se il collegamento tra i server funziona, guarda il log PostgreSQL della riserva.",
        "Prečítaj riadok replikácie na serveri 2. Ak je spojenie medzi servermi v poriadku, pozri sa do záznamu PostgreSQL zálohy.",
        "सर्वर 2 पर प्रतिकृति वाली पंक्ति पढ़ें। सर्वरों का आपसी कनेक्शन ठीक हो, तो स्टैंडबाय का PostgreSQL लॉग देखें।",
        "Baca baris replikasi di server 2. Jika koneksi antarserver baik, lihat log PostgreSQL di server cadangan.",
        "Leia a linha da replicação no servidor 2. Se a ligação entre os servidores estiver bem, veja o registro do PostgreSQL da réplica.",
    ),
    "ssh-down": (
        "Check from your own computer whether Server 2 answers. If it does, only the way between the servers is disturbed.",
        "Prüfe von deinem Rechner aus, ob Server 2 antwortet. Wenn ja, ist nur der Weg zwischen den Servern gestört.",
        "Sprawdź ze swojego komputera, czy serwer 2 odpowiada. Jeśli tak, zakłócona jest tylko droga między serwerami.",
        "Comprueba desde tu ordenador si el servidor 2 responde. Si responde, solo falla el camino entre los servidores.",
        "Vérifiez depuis votre ordinateur si le serveur 2 répond. Si oui, seul le chemin entre les serveurs est perturbé.",
        "Controlla dal tuo computer se il server 2 risponde. Se sì, è disturbato solo il percorso tra i server.",
        "Over zo svojho počítača, či server 2 odpovedá. Ak áno, narušená je len cesta medzi servermi.",
        "अपने कंप्यूटर से देखें कि सर्वर 2 जवाब देता है या नहीं। देता हो, तो दिक्कत सिर्फ़ सर्वरों के बीच के रास्ते में है।",
        "Periksa dari komputer Anda apakah server 2 menjawab. Jika ya, hanya jalur antarserver yang terganggu.",
        "Verifique no seu computador se o servidor 2 responde. Se responder, só o caminho entre os servidores está com problema.",
    ),
    "unreachable": (
        "Open the website. If it answers, set a hold on Server 2 so that nothing switches over while the line between the servers is down.",
        "Öffne die Website. Antwortet sie, setz auf Server 2 eine Sperre, damit nichts umschaltet, solange nur die Leitung zwischen den Servern steht.",
        "Otwórz stronę. Jeśli odpowiada, ustaw na serwerze 2 blokadę, aby nic się nie przełączyło, gdy przerwana jest tylko linia między serwerami.",
        "Abre la web. Si responde, pon una pausa en el servidor 2 para que nada conmute mientras solo falla la línea entre los servidores.",
        "Ouvrez le site. S’il répond, posez un blocage sur le serveur 2 pour que rien ne bascule tant que seule la ligne entre les serveurs est coupée.",
        "Apri il sito. Se risponde, metti un blocco sul server 2, così nulla commuta mentre è giù solo la linea tra i server.",
        "Otvor web. Ak odpovedá, nastav na serveri 2 pozastavenie, aby sa nič neprepínalo, kým vypadla len linka medzi servermi.",
        "वेबसाइट खोलें। वह चल रही हो, तो सर्वर 2 पर रोक लगाएँ, ताकि सिर्फ़ सर्वरों के बीच की लाइन बंद होने पर कुछ न बदले।",
        "Buka situsnya. Jika menjawab, pasang penahan di server 2 agar tidak ada yang berpindah selama hanya jalur antarserver yang putus.",
        "Abra o site. Se ele responder, coloque uma pausa no servidor 2 para que nada mude enquanto só a linha entre os servidores estiver fora.",
    ),
    "app-blocked": (
        "Read why the app does not start. The restart limit protects the server, so fix the cause before you start the app again.",
        "Lies nach, warum die App nicht startet. Das Limit für Neustarts schützt den Server: Behebe erst die Ursache, dann starte die App neu.",
        "Sprawdź, dlaczego aplikacja nie startuje. Limit restartów chroni serwer, więc najpierw usuń przyczynę, a potem uruchom aplikację.",
        "Lee por qué no arranca la aplicación. El límite de reinicios protege el servidor: corrige la causa antes de arrancarla de nuevo.",
        "Lisez pourquoi l’application ne démarre pas. La limite de redémarrages protège le serveur : corrigez la cause avant de la relancer.",
        "Leggi perché l’app non parte. Il limite di riavvii protegge il server: correggi la causa prima di riavviarla.",
        "Prečítaj si, prečo sa aplikácia nespustí. Limit reštartov chráni server, preto najprv odstráň príčinu a až potom ju spusti.",
        "पढ़ें कि ऐप क्यों शुरू नहीं हो रहा। रीस्टार्ट की सीमा सर्वर को बचाती है, इसलिए पहले वजह ठीक करें, फिर ऐप चलाएँ।",
        "Baca mengapa aplikasi tidak mau jalan. Batas mulai ulang melindungi server, jadi perbaiki penyebabnya dulu baru jalankan lagi.",
        "Leia por que o aplicativo não inicia. O limite de reinícios protege o servidor: corrija a causa antes de iniciar de novo.",
    ),
    "app-restarted": (
        "The app is running again. Find out why it stopped answering: the log of the minutes before the restart is kept.",
        "Die App läuft wieder. Finde heraus, warum sie nicht mehr antwortete: Das Protokoll der Minuten vor dem Neustart ist noch da.",
        "Aplikacja znowu działa. Ustal, dlaczego przestała odpowiadać: dziennik z minut przed restartem został zachowany.",
        "La aplicación funciona de nuevo. Averigua por qué dejó de responder: el registro de los minutos previos al reinicio se conserva.",
        "L’application fonctionne de nouveau. Cherchez pourquoi elle ne répondait plus : le journal des minutes précédentes est conservé.",
        "L’app funziona di nuovo. Scopri perché non rispondeva: il log dei minuti prima del riavvio è conservato.",
        "Aplikácia znova beží. Zisti, prečo prestala odpovedať: záznam z minút pred reštartom je uložený.",
        "ऐप फिर चल रहा है। पता करें कि उसने जवाब देना क्यों बंद किया: रीस्टार्ट से पहले के मिनटों का लॉग मौजूद है।",
        "Aplikasi sudah jalan lagi. Cari tahu mengapa sempat tidak menjawab: log beberapa menit sebelumnya masih tersimpan.",
        "O aplicativo voltou a funcionar. Descubra por que parou de responder: o registro dos minutos anteriores foi guardado.",
    ),
    "connections": (
        "The details name who holds the most connections. Restart that app if the number keeps rising.",
        "Die Einzelheiten nennen, wer die meisten Verbindungen hält. Starte diese App neu, wenn die Zahl weiter steigt.",
        "Szczegóły pokazują, kto trzyma najwięcej połączeń. Uruchom tę aplikację ponownie, jeśli ich liczba dalej rośnie.",
        "Los detalles dicen quién ocupa más conexiones. Reinicia esa aplicación si el número sigue subiendo.",
        "Les détails indiquent qui occupe le plus de connexions. Redémarrez cette application si leur nombre continue de monter.",
        "I dettagli dicono chi tiene più connessioni. Riavvia quell’app se il numero continua a salire.",
        "Podrobnosti uvádzajú, kto drží najviac spojení. Ak ich počet ďalej rastie, reštartuj túto aplikáciu.",
        "ब्योरे में लिखा है कि सबसे ज़्यादा कनेक्शन किसके पास हैं। संख्या बढ़ती रहे, तो उस ऐप को फिर से चालू करें।",
        "Rinciannya menyebut siapa yang memegang koneksi terbanyak. Mulai ulang aplikasi itu jika jumlahnya terus naik.",
        "Os detalhes dizem quem ocupa mais conexões. Reinicie esse aplicativo se o número continuar subindo.",
    ),
    "witness": (
        "Open the website. If it is down for everyone, promote Server 2 by hand. If it answers, do nothing.",
        "Öffne die Website. Ist sie für alle weg, stufe Server 2 von Hand hoch. Antwortet sie, tu nichts.",
        "Otwórz stronę. Jeśli nie działa u nikogo, przełącz ręcznie na serwer 2. Jeśli odpowiada, nic nie rób.",
        "Abre la web. Si no funciona para nadie, pasa el servidor 2 a primario a mano. Si responde, no hagas nada.",
        "Ouvrez le site. S’il est en panne pour tous, basculez vous-même sur le serveur 2. S’il répond, ne faites rien.",
        "Apri il sito. Se è giù per tutti, promuovi a mano il server 2. Se risponde, non fare nulla.",
        "Otvor web. Ak nefunguje nikomu, prepni ručne na server 2. Ak odpovedá, nerob nič.",
        "वेबसाइट खोलें। वह सबके लिए बंद हो, तो सर्वर 2 को ख़ुद प्राथमिक बनाएँ। चल रही हो, तो कुछ न करें।",
        "Buka situsnya. Jika mati untuk semua orang, jadikan server 2 primer secara manual. Jika menjawab, jangan lakukan apa pun.",
        "Abra o site. Se estiver fora do ar para todos, promova o servidor 2 manualmente. Se responder, não faça nada.",
    ),
    "promoted": (
        "Verify that the promoted node is serving traffic and that the previous primary stays fenced.",
        "Prüfe, ob der hochgestufte Knoten den Verkehr übernimmt und der alte Primärknoten isoliert bleibt.",
        "Sprawdź, czy przełączony węzeł obsługuje ruch, a poprzedni węzeł główny pozostaje odizolowany.",
        "Verifica que el nodo ascendido atiende el tráfico y que el anterior nodo principal sigue aislado.",
        "Vérifiez que le nœud promu traite le trafic et que l’ancien nœud primaire reste isolé.",
        "Verifica che il nodo promosso serva il traffico e che il precedente primario rimanga isolato.",
        "Over, či povýšený uzol obsluhuje prevádzku a či pôvodný primárny uzol zostáva izolovaný.",
        "देखें कि नया प्राथमिक नोड ट्रैफ़िक संभाल रहा है और पिछला प्राथमिक नोड अलग है।",
        "Pastikan node yang dipromosikan melayani trafik dan node primer sebelumnya tetap terisolasi.",
        "Verifique se o nó promovido está atendendo o tráfego e se o nó primário anterior continua isolado.",
    ),
}
EVENT_ACTIONS["site-down"] = (
    "Read the container log named below. A restart of that container touches no other site.",
    "Lies das unten genannte Container-Protokoll. Ein Neustart dieses Containers betrifft keine andere Seite.",
    "Przeczytaj wskazany niżej dziennik kontenera. Restart tego kontenera nie dotyka innych stron.",
    "Lee el registro del contenedor indicado abajo. Reiniciarlo no afecta a ningún otro sitio.",
    "Lisez le journal du conteneur indiqué ci-dessous. Le redémarrer ne touche aucun autre site.",
    "Leggi il registro del container indicato sotto. Riavviarlo non tocca altri siti.",
    "Prečítaj si denník kontajnera uvedený nižšie. Jeho reštart sa netýka iných stránok.",
    "नीचे दिए कंटेनर का लॉग देखें। उसे रीस्टार्ट करने से किसी और साइट पर असर नहीं पड़ता।",
    "Baca log kontainer di bawah. Memulai ulang kontainer itu tidak menyentuh situs lain.",
    "Leia o registro do contêiner indicado abaixo. Reiniciá-lo não afeta nenhum outro site.",
)
EVENT_ACTIONS["site-database"] = (
    "Run the command below on Server 2. The main site already runs there.",
    "Führe den Befehl unten auf Server 2 aus. Die Hauptseite läuft dort bereits.",
    "Uruchom poniższe polecenie na serwerze 2. Główna strona już tam działa.",
    "Ejecuta el comando de abajo en el servidor 2. El sitio principal ya funciona allí.",
    "Lancez la commande ci-dessous sur le serveur 2. Le site principal y tourne déjà.",
    "Esegui il comando qui sotto sul server 2. Il sito principale è già attivo lì.",
    "Spusti príkaz nižšie na serveri 2. Hlavná stránka tam už beží.",
    "नीचे दिया कमांड सर्वर 2 पर चलाएँ। मुख्य साइट वहाँ पहले से चल रही है।",
    "Jalankan perintah di bawah di server 2. Situs utama sudah berjalan di sana.",
    "Execute o comando abaixo no servidor 2. O site principal já roda lá.",
)
EVENT_ACTIONS["edge-remind"] = EVENT_ACTIONS["edge-failed"]
EVENT_ACTIONS["backlog"] = EVENT_ACTIONS["edge-failed"]
EVENT_ACTIONS["backup-failed"] = EVENT_ACTIONS["backup-stale"]
EVENT_ACTIONS["service"] = EVENT_ACTIONS["local-service"]

# What happens if nobody acts.
IF_NOTHING = {
    "wg-switch": (
        "The website keeps running. While the link is down, Server 2 falls behind and no switch-over is safe.",
        "Die Website läuft weiter. Solange die Verbindung fehlt, hinkt Server 2 hinterher und kein Umschalten ist sicher.",
        "Strona działa dalej. Dopóki nie ma połączenia, serwer 2 zostaje w tyle i żadne przełączenie nie jest bezpieczne.",
        "La web sigue funcionando. Mientras falte la conexión, el servidor 2 se queda atrás y ninguna conmutación es segura.",
        "Le site continue de fonctionner. Tant que la liaison manque, le serveur 2 prend du retard et aucun basculement n’est sûr.",
        "Il sito continua a funzionare. Finché manca il collegamento, il server 2 resta indietro e nessun passaggio è sicuro.",
        "Web beží ďalej. Kým spojenie chýba, server 2 zaostáva a žiadne prepnutie nie je bezpečné.",
        "वेबसाइट चलती रहती है। कनेक्शन न होने तक सर्वर 2 पीछे रहता है और बदलाव सुरक्षित नहीं है।",
        "Situs tetap berjalan. Selama koneksi putus, server 2 tertinggal dan perpindahan tidak aman.",
        "O site continua no ar. Enquanto a ligação faltar, o servidor 2 fica para trás e nenhuma troca é segura.",
    ),
    "replication-down": (
        "The website keeps running. If Server 1 fails now, everything since the last copied change is lost.",
        "Die Website läuft weiter. Fällt Server 1 jetzt aus, ist alles seit der letzten kopierten Änderung verloren.",
        "Strona działa dalej. Jeśli serwer 1 teraz padnie, przepadnie wszystko od ostatniej skopiowanej zmiany.",
        "La web sigue funcionando. Si el servidor 1 cae ahora, se pierde todo desde el último cambio copiado.",
        "Le site continue de fonctionner. Si le serveur 1 tombe maintenant, tout ce qui suit la dernière copie est perdu.",
        "Il sito continua a funzionare. Se il server 1 cade ora, si perde tutto dopo l’ultima modifica copiata.",
        "Web beží ďalej. Ak teraz vypadne server 1, stratí sa všetko od poslednej skopírovanej zmeny.",
        "वेबसाइट चलती रहती है। अभी सर्वर 1 बंद हुआ, तो आख़िरी कॉपी के बाद का सब कुछ खो जाएगा।",
        "Situs tetap berjalan. Jika server 1 mati sekarang, semua setelah perubahan terakhir yang tersalin akan hilang.",
        "O site continua no ar. Se o servidor 1 cair agora, perde-se tudo desde a última alteração copiada.",
    ),
    "ssh-down": (
        "The website keeps running on Server 1. If Server 2 is really down, nothing can take over from Server 1.",
        "Die Website läuft auf Server 1 weiter. Ist Server 2 wirklich weg, kann niemand für Server 1 einspringen.",
        "Strona działa dalej na serwerze 1. Jeśli serwer 2 naprawdę padł, nikt nie zastąpi serwera 1.",
        "La web sigue en el servidor 1. Si el servidor 2 está caído de verdad, nadie puede sustituir al servidor 1.",
        "Le site continue sur le serveur 1. Si le serveur 2 est vraiment en panne, rien ne peut remplacer le serveur 1.",
        "Il sito continua sul server 1. Se il server 2 è davvero giù, nessuno può sostituire il server 1.",
        "Web beží ďalej na serveri 1. Ak server 2 naozaj vypadol, nemá kto zastúpiť server 1.",
        "वेबसाइट सर्वर 1 पर चलती रहती है। सर्वर 2 सच में बंद हो, तो सर्वर 1 की जगह लेने वाला कोई नहीं।",
        "Situs tetap berjalan di server 1. Jika server 2 benar-benar mati, tidak ada yang bisa menggantikan server 1.",
        "O site continua no servidor 1. Se o servidor 2 caiu mesmo, nada pode assumir o lugar do servidor 1.",
    ),
    "unreachable": (
        "If the external witness cannot reach Server 1 either, Server 2 takes over by itself.",
        "Erreicht auch der externe Zeuge Server 1 nicht, übernimmt Server 2 von selbst.",
        "Jeśli zewnętrzny obserwator też nie dosięgnie serwera 1, serwer 2 sam przejmie pracę.",
        "Si el testigo externo tampoco llega al servidor 1, el servidor 2 toma el relevo solo.",
        "Si le témoin externe n’atteint pas non plus le serveur 1, le serveur 2 prend le relais tout seul.",
        "Se neanche il testimone esterno raggiunge il server 1, il server 2 subentra da solo.",
        "Ak sa na server 1 nedostane ani externý svedok, server 2 prevezme prevádzku sám.",
        "बाहरी निगरानी भी सर्वर 1 तक न पहुँचे, तो सर्वर 2 अपने आप काम संभाल लेता है।",
        "Jika saksi eksternal juga tidak menjangkau server 1, server 2 mengambil alih sendiri.",
        "Se a testemunha externa também não alcançar o servidor 1, o servidor 2 assume sozinho.",
    ),
    "app-blocked": (
        "The app stays down on this server until somebody starts it.",
        "Die App bleibt auf diesem Server aus, bis jemand sie startet.",
        "Aplikacja na tym serwerze nie ruszy, dopóki ktoś jej nie uruchomi.",
        "La aplicación sigue parada en este servidor hasta que alguien la arranque.",
        "L’application reste arrêtée sur ce serveur jusqu’à ce que quelqu’un la relance.",
        "L’app resta ferma su questo server finché qualcuno non la avvia.",
        "Aplikácia na tomto serveri stojí, kým ju niekto nespustí.",
        "जब तक कोई चालू न करे, ऐप इस सर्वर पर बंद रहेगा।",
        "Aplikasi tetap mati di server ini sampai ada yang menjalankannya.",
        "O aplicativo fica parado neste servidor até alguém o iniciar.",
    ),
    "app-restarted": (
        "Nothing breaks now. Without the cause it can happen again, and after a few restarts the watchdog stops trying.",
        "Jetzt passiert nichts. Ohne die Ursache kann es wieder passieren, und nach einigen Neustarts gibt der Wächter auf.",
        "Teraz nic się nie dzieje. Bez poznania przyczyny może się to powtórzyć, a po kilku restartach strażnik przestaje próbować.",
        "Ahora no pasa nada. Sin la causa puede repetirse, y tras varios reinicios el vigilante deja de intentarlo.",
        "Rien ne se passe pour l’instant. Sans la cause, cela peut revenir, et après quelques redémarrages la surveillance abandonne.",
        "Ora non succede nulla. Senza la causa può ripetersi, e dopo alcuni riavvii il controllo smette di provare.",
        "Teraz sa nič nedeje. Bez príčiny sa to môže zopakovať a po niekoľkých reštartoch to strážca vzdá.",
        "अभी कुछ नहीं बिगड़ता। वजह न मिली, तो यह फिर हो सकता है, और कुछ रीस्टार्ट के बाद निगरानी कोशिश छोड़ देती है।",
        "Sekarang tidak ada masalah. Tanpa penyebabnya ini bisa terulang, dan setelah beberapa kali pengawas berhenti mencoba.",
        "Agora nada quebra. Sem a causa pode acontecer de novo, e após alguns reinícios o vigia desiste.",
    ),
    "connections": (
        "At the limit PostgreSQL refuses new connections, and the website shows errors.",
        "Am Limit lehnt PostgreSQL neue Verbindungen ab, und die Website zeigt Fehler.",
        "Po dojściu do limitu PostgreSQL odrzuca nowe połączenia, a strona pokazuje błędy.",
        "En el límite, PostgreSQL rechaza conexiones nuevas y la web muestra errores.",
        "À la limite, PostgreSQL refuse les nouvelles connexions et le site affiche des erreurs.",
        "Al limite PostgreSQL rifiuta nuove connessioni e il sito mostra errori.",
        "Na hranici PostgreSQL odmietne nové spojenia a web ukazuje chyby.",
        "सीमा पर पहुँचते ही PostgreSQL नए कनेक्शन ठुकराता है और वेबसाइट पर त्रुटियाँ दिखती हैं।",
        "Di batasnya PostgreSQL menolak koneksi baru dan situs menampilkan galat.",
        "No limite, o PostgreSQL recusa novas conexões e o site mostra erros.",
    ),
    "witness": (
        "Nothing switches over by itself. If the website is down, it stays down.",
        "Von selbst schaltet nichts um. Ist die Website weg, bleibt sie weg.",
        "Nic samo się nie przełączy. Jeśli strona nie działa, tak zostanie.",
        "Nada conmuta solo. Si la web está caída, sigue caída.",
        "Rien ne bascule tout seul. Si le site est en panne, il le reste.",
        "Nulla commuta da solo. Se il sito è giù, resta giù.",
        "Samo sa nič neprepne. Ak web nefunguje, ostane tak.",
        "अपने आप कुछ नहीं बदलेगा। वेबसाइट बंद है, तो बंद ही रहेगी।",
        "Tidak ada yang berpindah sendiri. Jika situs mati, situs tetap mati.",
        "Nada muda sozinho. Se o site está fora do ar, continua fora.",
    ),
    "edge-failed": (
        "Visitors on the failing server keep getting the broken page. This check only reports, it takes no server out of service.",
        "Besucher auf dem betroffenen Server sehen weiter die kaputte Seite. Diese Prüfung meldet nur, sie nimmt keinen Server vom Netz.",
        "Odwiedzający na wadliwym serwerze nadal widzą zepsutą stronę. Ta kontrola tylko zgłasza problem i nie wyłącza żadnego serwera.",
        "Quien llega al servidor con el fallo sigue viendo la página rota. Esta comprobación solo avisa, no retira ningún servidor.",
        "Les visiteurs du serveur touché continuent de voir la page cassée. Ce contrôle signale seulement, il ne retire aucun serveur.",
        "Chi arriva sul server guasto continua a vedere la pagina rotta. Questo controllo avvisa soltanto, non toglie nessun server dal servizio.",
        "Návštevníci na chybnom serveri stále vidia pokazenú stránku. Táto kontrola len hlási, žiadny server neodstaví.",
        "ख़राब सर्वर पर आने वालों को टूटा हुआ पेज दिखता रहेगा। यह जाँच सिर्फ़ सूचना देती है, किसी सर्वर को नहीं हटाती।",
        "Pengunjung di server yang bermasalah tetap melihat halaman rusak. Pemeriksaan ini hanya melapor dan tidak menonaktifkan server mana pun.",
        "Quem cai no servidor com falha continua vendo a página quebrada. Esta verificação só avisa, não tira nenhum servidor do ar.",
    ),
}
IF_NOTHING["edge-remind"] = IF_NOTHING["edge-failed"]
IF_NOTHING_LABEL = (
    "If nobody acts", "Wenn niemand etwas tut", "Jeśli nikt nic nie zrobi", "Si nadie hace nada",
    "Si personne n’agit", "Se nessuno interviene", "Ak nikto nič neurobí", "अगर कोई कुछ न करे",
    "Jika tidak ada yang bertindak", "Se ninguém agir",
)

# Commands for the server the mail comes from, in the order of the step above them.
EVENT_COMMANDS = {
    "wg-switch": ("wg show",),
    "replication-down": ("ha-failover status",),
    "pg-role": ("ha-failover status",),
    "ssh-down": ("ha-failover status",),
    "unreachable": ("ha-failover hold 'line between the servers is down'", "ha-failover unhold"),
    "witness": ("ha-failover promote --dry-run", "ha-failover promote"),
    "app-blocked": ("ha-failover status",),
    "connections": ("ha-failover pg-conn-check",),
    "edge-failed": ("ha-edge-smoke test-run",),
    "edge-remind": ("ha-edge-smoke test-run",),
}

# Mails about one incident share a thread. The second value ends it.
THREADS = {
    "wg-switch": ("wg", False), "wg-ok": ("wg", True),
    "ssh-down": ("ssh", False), "ssh-ok": ("ssh", True),
    "replication-down": ("replication", False), "replication-ok": ("replication", True),
    "unreachable": ("primary", False), "witness": ("primary", False),
    "reachable": ("primary", True),
    "app-blocked": ("app", False), "app-ok": ("app", True),
    "connections": ("connections", False), "connections-ok": ("connections", True),
    "site-down": ("site", False), "site-ok": ("site", True),
    "edge-failed": ("edge", False), "edge-remind": ("edge", False), "edge-ok": ("edge", True),
    "backup-failed": ("backup", False), "backup-stale": ("backup", False), "backup-ok": ("backup", True),
}


def thread_of(event, message_id, directory):
    """The first mail of the incident, or None. Mail goes out without a state folder too."""
    if event not in THREADS:
        return None
    name, ends = THREADS[event]
    path = os.path.join(directory, f"mail-thread.{name}")
    try:
        if os.path.exists(path):
            with open(path, encoding="utf-8") as fh:
                first = fh.read().strip()
            if ends:
                os.unlink(path)
            return first or None
        if not ends:
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(message_id)
    except OSError as exc:
        print(f"ha-mail: no thread kept: {exc.strerror}", file=sys.stderr)
    return None

# A website beside the home site: the first line of the diagnostics names it.
SITE_EVENTS = {"site-down", "site-ok", "site-database"}
RUNBOOK_ROOT = "https://github.com/techfreaque/next-vibe/blob/main/ha/"
FAILOVER_RUNBOOK = RUNBOOK_ROOT + "README.md#failover-and-rejoin"
MONITORING_RUNBOOK = RUNBOOK_ROOT + "monitoring/README.md"
EVENT_RUNBOOKS = {
    "edge-failed": RUNBOOK_ROOT + "edge-smoke/README.md",
    "edge-remind": RUNBOOK_ROOT + "edge-smoke/README.md",
    "edge-ok": RUNBOOK_ROOT + "edge-smoke/README.md",
    "backlog": MONITORING_RUNBOOK,
    "service": MONITORING_RUNBOOK,
    "local-service": MONITORING_RUNBOOK,
    "backup-failed": MONITORING_RUNBOOK + "#verified-backups",
    "backup-stale": MONITORING_RUNBOOK + "#verified-backups",
    "backup-ok": MONITORING_RUNBOOK + "#verified-backups",
    "postfix": MONITORING_RUNBOOK + "#postfix-deferred-queue",
}
NEXT_STEP = (
    "What to do", "Nächster Schritt", "Następny krok", "Qué hacer",
    "Marche à suivre", "Cosa fare", "Ďalší krok", "आगे क्या करें",
    "Langkah berikutnya", "O que fazer",
)
RUNBOOK_LABEL = (
    "Open the runbook", "Betriebshandbuch öffnen", "Otwórz instrukcję operacyjną",
    "Abrir la guía operativa", "Ouvrir le guide d’exploitation", "Apri la guida operativa",
    "Otvoriť prevádzkovú príručku", "संचालन पुस्तिका खोलें", "Buka panduan operasional",
    "Abrir o guia de operações",
)


def render_operator_html(body, locale):
    """Render a host notice without application services or third-party packages."""
    language = escape(locale.partition("-")[0], quote=True)
    paragraphs = [part.strip() for part in body.strip().split("\n\n") if part.strip()]
    headline = escape(paragraphs[0]) if paragraphs else ""
    index = LANGUAGES.index(language)
    rows = []
    for part in paragraphs[1:]:
        label, _, value = part.partition("\n")
        if label == RUNBOOK_LABEL[index] and value in {FAILOVER_RUNBOOK, *EVENT_RUNBOOKS.values()}:
            row = (
                f'<a href="{escape(value, quote=True)}" style="display:inline-block;'
                'background:#17559b;color:#fff;padding:9px 14px;border-radius:6px">'
                f'{escape(label)}</a>'
            )
        elif label in (NEXT_STEP[index], IF_NOTHING_LABEL[index]):
            row = f"<strong>{escape(label)}</strong><br>{escape(value)}"
        else:
            row = escape(part)
        rows.append(
            '<p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0 0">'
            + row + "</p>"
        )
    return (
        f'<!doctype html><html lang="{language}"><head><meta charset="utf-8">'
        '<meta name="color-scheme" content="light dark">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<style>@media(prefers-color-scheme:dark){'
        '.surface{background:#111827!important;color:#eef4fb!important}'
        '.card{background:#1c283b!important}}</style></head>'
        '<body class="surface" style="background:#f1f5f9;color:#16233a;'
        'font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px 12px">'
        '<main class="card" style="max-width:600px;margin:auto;background:#fff;'
        'border-radius:12px;padding:24px 18px">'
        f'<h1 style="font-size:25px;line-height:1.25;margin:0">{headline}</h1>'
        f'{"".join(rows)}</main></body></html>'
    )


def set_operator_content(message, body, locale):
    message.set_content(body, cte="quoted-printable")
    message.add_alternative(render_operator_html(body, locale), subtype="html")
    message["Content-Language"] = locale.partition("-")[0]


def get_internal_mail_locale(env):
    locale = os.environ.get("VIBE_CLI_LOCALE", env.get("VIBE_CLI_LOCALE", "en-GLOBAL"))
    language, _, country = locale.partition("-")
    if language not in LANGUAGES or country not in COUNTRIES:
        raise ValueError("Invalid VIBE_CLI_LOCALE in HA mail configuration")
    return locale


def render_event(event, diagnostics, locale, drill=False, marker=None):
    index = LANGUAGES.index(locale.partition("-")[0])
    title = EVENT_COPY[event][index]
    if event in SITE_EVENTS:
        title = f"{diagnostics.strip().partition(chr(10))[0]}: {title}"
    marker = marker or ("[unbottled HA DRILL]" if drill else "[unbottled HA]")
    actions = EVENT_ACTIONS.get(event, ACTION_COPY[event in RECOVERY_EVENTS])
    body = f"{title}\n\n{NEXT_STEP[index]}\n{actions[index]}"
    for command in EVENT_COMMANDS.get(event, ()):
        body += f"\n$ {command}"
    if event in IF_NOTHING:
        body += f"\n\n{IF_NOTHING_LABEL[index]}\n{IF_NOTHING[event][index]}"
    if event != "daily":
        body += f"\n\n{RUNBOOK_LABEL[index]}\n{EVENT_RUNBOOKS.get(event, FAILOVER_RUNBOOK)}"
    if diagnostics.strip():
        body += f"\n\n{EVENT_COPY['details'][index]}:\n{diagnostics.rstrip()}"
    return f"{marker} {title}", body



def load(path):
    env = {}
    try:
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    except OSError as exc:
        print(f"ha-mail: cannot read {path}: {exc.strerror}", file=sys.stderr)
    return env


def main():
    if len(sys.argv) not in (4, 5) or sys.argv[1] not in ("--event", "--render"):
        print("usage: ha-mail.py --event|--render <key> <diagnostics|-> [--drill]", file=sys.stderr)
        return 2
    mode, event, diagnostics = sys.argv[1:4]
    if diagnostics == "-":
        diagnostics = sys.stdin.read()
    env = load(SECRETS) if mode == "--event" or os.path.isfile(SECRETS) else {}
    try:
        locale = get_internal_mail_locale(env)
        subject, body = render_event(event, diagnostics, locale, "--drill" in sys.argv[4:])
    except (ValueError, KeyError) as exc:
        print(f"ha-mail: invalid mail configuration: {exc}", file=sys.stderr)
        return 2
    if mode == "--render":
        msg = EmailMessage()
        msg["Subject"] = subject
        set_operator_content(msg, body, locale)
        sys.stdout.buffer.write(msg.as_bytes())
        return 0
    host = env.get("HA_MAIL_HOST")
    user = env.get("HA_MAIL_USER")
    password = env.get("HA_MAIL_PASSWORD")
    sender = env.get("HA_MAIL_FROM") or user
    to = [a.strip() for a in (env.get("HA_MAIL_TO") or "").split(",") if a.strip()]
    if not (host and user and password and to):
        print("ha-mail: HA_MAIL_HOST/USER/PASSWORD/TO missing in secrets.env", file=sys.stderr)
        return 1
    msg = EmailMessage()
    msg["From"] = f"unbottled HA ({socket.gethostname()}) <{sender}>"
    msg["To"] = ", ".join(to)
    msg["Subject"] = subject
    msg["Date"] = formatdate(localtime=False)
    message_id = make_msgid(domain=sender.rsplit("@", 1)[-1])
    msg["Message-ID"] = message_id
    first = None if "--drill" in sys.argv[4:] else thread_of(event, message_id, THREAD_DIR)
    if first:
        msg["In-Reply-To"] = first
        msg["References"] = first
    set_operator_content(msg, body, locale)
    try:
        with smtplib.SMTP_SSL(host, 465, context=ssl.create_default_context(), timeout=30) as s:
            s.login(user, password)
            s.send_message(msg)
    except (OSError, smtplib.SMTPException) as exc:
        print(f"ha-mail: send failed: {type(exc).__name__}", file=sys.stderr)
        return 1
    print("ha-mail: sent")
    return 0


if __name__ == "__main__":
    sys.exit(main())
