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
    "connections-ok", "edge-ok", "backup-ok", "test", "daily",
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
EVENT_ACTIONS["edge-remind"] = EVENT_ACTIONS["edge-failed"]
EVENT_ACTIONS["backlog"] = EVENT_ACTIONS["edge-failed"]
EVENT_ACTIONS["backup-failed"] = EVENT_ACTIONS["backup-stale"]
EVENT_ACTIONS["service"] = EVENT_ACTIONS["local-service"]

RUNBOOK_ROOT = "https://github.com/techfreaque/next-vibe/blob/main/ha/"
FAILOVER_RUNBOOK = RUNBOOK_ROOT + "README.md#manual-commands-on-s2"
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
        elif label == NEXT_STEP[index]:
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
    marker = marker or ("[unbottled HA DRILL]" if drill else "[unbottled HA]")
    actions = EVENT_ACTIONS.get(event, ACTION_COPY[event in RECOVERY_EVENTS])
    body = f"{title}\n\n{NEXT_STEP[index]}\n{actions[index]}"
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
    msg["Message-ID"] = make_msgid(domain=sender.rsplit("@", 1)[-1])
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
