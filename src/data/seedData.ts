import { CategoryItem, Solution } from '../types/fixvault';

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { label: 'Windows', color: '#2563EB', isDefault: true },
  { label: 'Network', color: '#059669', isDefault: true },
  { label: 'Printers', color: '#D97706', isDefault: true },
  { label: 'Security', color: '#DC2626', isDefault: true },
  { label: 'Scripts', color: '#7C3AED', isDefault: true },
  { label: 'Linux', color: '#EA580C', isDefault: true },
  { label: 'Video Surveillance', color: '#0891B2', isDefault: true },
];

export const SEED_SOLUTIONS: Solution[] = [
  {
    id: 'sol-win-dns-01',
    title: 'Résoudre une perte de connexion après changement DNS ou VPN',
    category: 'Windows',
    tags: ['dns', 'winsock', 'vpn', 'windows11'],
    problem:
      'Le poste indique « Pas d’accès Internet » ou certains domaines internes ne résolvent plus après la déconnexion d’un tunnel VPN client.',
    solution:
      'Purger le cache de résolution DNS, réinitialiser le catalogue Winsock et renouveler le bail DHCP.\n\n### Procédure recommandée\n1. Ouvrir un terminal **PowerShell** ou **CMD** en tant qu’administrateur.\n2. Exécuter les commandes de purge et de réinitialisation réseau ci-dessous.\n3. Redémarrer la carte réseau ou le poste si la table de routage reste figée.',
    commands: [
      'ipconfig /flushdns',
      'netsh winsock reset',
      'netsh int ip reset',
      'ipconfig /release && ipconfig /renew',
    ],
    created_at: '2026-11-28T09:15:00.000Z',
  },
  {
    id: 'sol-prt-spooler-02',
    title: 'Débloquer une file d’impression bloquée sur erreur 0x0000011b',
    category: 'Printers',
    tags: ['spooler', 'smb', 'imprimante', 'rpc'],
    problem:
      'Impossible d’imprimer sur une imprimante partagée Windows suite à une mise à jour cumulative : erreur `0x0000011b` ou document figé dans la file d’attente.',
    solution:
      'Vider manuellement le dossier du spouleur puis ajuster la clé de registre `RpcAuthnLevelPrivacyEnabled` sur le serveur d’impression si les pilotes ne supportent pas RPC over SMB renforcé.\n\n### Étapes\n1. Arrêter le service **Spouleur d’impression**.\n2. Supprimer les fichiers temporaires dans `C:\\Windows\\System32\\spool\\PRINTERS`.\n3. Appliquer le correctif registre si nécessaire et relancer le service.',
    commands: [
      'net stop spooler',
      'del /Q /F /S "%systemroot%\\System32\\spool\\PRINTERS\\*.*"',
      'reg add "HKLM\\System\\CurrentControlSet\\Control\\Print" /v RpcAuthnLevelPrivacyEnabled /t REG_DWORD /d 0 /f',
      'net start spooler',
    ],
    created_at: '2026-11-25T14:40:00.000Z',
  },
  {
    id: 'sol-net-vlan-03',
    title: 'Diagnostiquer une boucle réseau ou perte de paquets sur switch L2',
    category: 'Network',
    tags: ['vlan', 'stp', 'ping', 'arp', 'switch'],
    problem:
      'Latence intermittente supérieure à 200 ms sur un sous-réseau local et saturation soudaine des ports d’accès.',
    solution:
      'Identifier l’interface génératrice de tempête de broadcast en inspectant les compteurs d’erreurs et la table ARP locale, puis vérifier l’état **Spanning Tree (STP)** sur l’équipement.\n\n- Isoler le port présentant un taux anormal de trames multicast/broadcast.\n- Activer **BPDU Guard** sur les ports d’accès utilisateurs.',
    commands: [
      'arp -a',
      'ping -n 50 192.168.10.1',
      'tracert -d 192.168.10.1',
    ],
    created_at: '2026-11-21T11:05:00.000Z',
  },
  {
    id: 'sol-lin-nginx-04',
    title: 'Libérer de l’espace disque saturé par les journaux systemd et Docker',
    category: 'Linux',
    tags: ['systemd', 'docker', 'disk', 'journalctl', 'ubuntu'],
    problem:
      'La partition racine `/` atteint 100 % d’occupation et empêche le démarrage des conteneurs ou l’écriture de fichiers de configuration.',
    solution:
      'Auditer l’occupation par répertoire, réduire la rétention des journaux `systemd-journald` à 500 Mo et nettoyer les images Docker inutilisées sans toucher aux volumes actifs.\n\n> Vérifier au préalable qu’aucun conteneur critique arrêté ne doit être conservé avant le prune.',
    commands: [
      'df -hT',
      'du -sh /var/log/* | sort -hr | head -n 10',
      'sudo journalctl --vacuum-size=500M',
      'docker system df && docker image prune -a --filter "until=168h"',
    ],
    created_at: '2026-11-18T16:20:00.000Z',
  },
  {
    id: 'sol-sec-bitlocker-05',
    title: 'Vérifier l’état BitLocker et sauvegarder la clé de récupération dans AD',
    category: 'Security',
    tags: ['bitlocker', 'tpm', 'ad', 'chiffrement'],
    problem:
      'Un poste portable redémarre sur l’écran bleu de récupération BitLocker après une mise à jour BIOS/UEFI et la clé est introuvable dans l’annuaire.',
    solution:
      'Avant toute mise à jour firmware, contrôler l’état du module TPM, suspendre temporairement la protection BitLocker pour un redémarrage et forcer la sauvegarde de la clé de récupération vers Active Directory.',
    commands: [
      'manage-bde -status C:',
      'manage-bde -protectors -get C:',
      'manage-bde -protectors -adbackup C: -id {GUID}',
    ],
    created_at: '2026-11-15T08:50:00.000Z',
  },
  {
    id: 'sol-scr-ad-inactive-06',
    title: 'Lister les comptes Active Directory inactifs depuis plus de 90 jours',
    category: 'Scripts',
    tags: ['powershell', 'active-directory', 'audit', 'csv'],
    problem:
      'Besoin de générer un export propre des comptes utilisateurs actifs dans AD qui ne se sont pas authentifiés depuis plus de 90 jours pour revue de sécurité.',
    solution:
      'Utiliser le module `ActiveDirectory` avec `Search-ADAccount` pour filtrer uniquement les comptes activés et exporter le résultat en UTF-8 vers un fichier CSV horodaté.',
    commands: [
      'Import-Module ActiveDirectory',
      'Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object {$_.Enabled -eq $true} | Select-Object Name, SamAccountName, LastLogonDate | Export-Csv "C:\\Temp\\AD_Inactifs.csv" -NoTypeInformation -Encoding UTF8',
    ],
    created_at: '2026-11-10T10:30:00.000Z',
  },
  {
    id: 'sol-cam-rtsp-07',
    title: 'Tester un flux RTSP de caméra IP et diagnostiquer un écran noir NVR',
    category: 'Video Surveillance',
    tags: ['rtsp', 'onvif', 'nvr', 'ffmpeg', 'hikvision'],
    problem:
      'Une caméra PoE répond au ping mais affiche « Flux vidéo perdu » ou écran noir dans l’interface du NVR.',
    solution:
      'Tester directement le flux RTSP primaire et secondaire avec `ffprobe` ou `VLC` pour isoler un problème de codec (H.265 non supporté) ou de port TCP 554 bloqué.\n\n1. Vérifier la synchronisation NTP entre la caméra et le NVR.\n2. Basculer temporairement le sous-flux en **H.264** si le lecteur web ne décode pas H.265.',
    commands: [
      'ffprobe -rtsp_transport tcp -i "rtsp://admin:MOTDEPASSE@192.168.50.24:554/Streaming/Channels/101"',
      'Test-NetConnection -ComputerName 192.168.50.24 -Port 554',
    ],
    created_at: '2026-11-05T13:10:00.000Z',
  },
  {
    id: 'sol-win-dism-08',
    title: 'Réparer l’image système Windows corrompue après échec Windows Update',
    category: 'Windows',
    tags: ['dism', 'sfc', 'windows-update', 'corruption'],
    problem:
      'Les mises à jour Windows échouent en boucle avec les codes `0x800f081f` ou `0x80073712` et certains composants système ne répondent plus.',
    solution:
      'Réparer d’abord le magasin de composants avec **DISM**, puis lancer une vérification complète des fichiers protégés avec **SFC**, et enfin purger le cache `SoftwareDistribution`.',
    commands: [
      'DISM /Online /Cleanup-Image /RestoreHealth',
      'sfc /scannow',
      'net stop wuauserv && net stop bits',
    ],
    created_at: '2026-11-01T17:45:00.000Z',
  },
  {
    id: 'sol-win-m365-auth-09',
    title: 'Débloquer Outlook / Microsoft 365 coincé en boucle d’authentification',
    category: 'Windows',
    tags: ['outlook', 'm365', 'entra', 'sso', 'dsregcmd'],
    problem:
      'Outlook ou Teams redemande en boucle le mot de passe ou affiche une fenêtre blanche MFA sans aboutir à la connexion.',
    solution:
      'Vérifier l’état de jonction **Entra ID / Hybrid Join**, purger les jetons obsolètes dans le Gestionnaire d’identification Windows et réinitialiser le broker d’authentification `AAD.BrokerPlugin`.\n\n1. Fermer complètement Outlook et Teams.\n2. Vérifier l’état SSO avec `dsregcmd /status` (`AzureAdJoined : YES`).\n3. Supprimer les entrées `MicrosoftOffice16_Data` dans le coffre d’identifiants et relancer Outlook.',
    commands: [
      'dsregcmd /status',
      'cmdkey /list | findstr /i "MicrosoftOffice16"',
      'powershell -Command "Get-AppxPackage Microsoft.AAD.BrokerPlugin | Reset-AppxPackage"',
    ],
    created_at: '2026-11-29T10:20:00.000Z',
  },
  {
    id: 'sol-win-ntp-10',
    title: 'Corriger une dérive d’horloge et resynchroniser NTP sur un poste Active Directory',
    category: 'Windows',
    tags: ['ntp', 'w32tm', 'kerberos', 'ad', 'horloge'],
    problem:
      'Des erreurs d’authentification Kerberos ou de connexion VPN surviennent à cause d’un décalage horaire supérieur à 5 minutes avec le contrôleur de domaine.',
    solution:
      'Vérifier la source temps active (`NT5DS` pour un poste membre du domaine) et forcer une resynchronisation immédiate avec le contrôleur PDC.\n\n- Si la source affiche `Local CMOS Clock`, reconfigurer la hiérarchie domaine avec `/syncfromflags:domhier`.',
    commands: [
      'w32tm /query /status',
      'w32tm /query /source',
      'w32tm /config /syncfromflags:domhier /update',
      'w32tm /resync /force',
    ],
    created_at: '2026-11-27T08:40:00.000Z',
  },
  {
    id: 'sol-win-port-pid-11',
    title: 'Identifier quel processus occupe un port TCP ou bloque un service',
    category: 'Windows',
    tags: ['port', 'netstat', 'pid', 'diagnostic', 'processus'],
    problem:
      'Une application métier ou un serveur web local refuse de démarrer en indiquant que le port TCP (ex. 80, 443, 8080) est déjà utilisé.',
    solution:
      'Repérer le **PID** attaché au port en écoute via `netstat` ou PowerShell `Get-NetTCPConnection`, puis identifier le nom exact de l’exécutable responsable avant de décider de l’arrêter.',
    commands: [
      'netstat -ano | findstr :8080',
      'tasklist /FI "PID eq 1234"',
      'powershell -Command "Get-NetTCPConnection -LocalPort 8080 | Select-Object LocalAddress,LocalPort,State,@{N=\'Process\';E={(Get-Process -Id $_.OwningProcess).ProcessName}}"',
    ],
    created_at: '2026-11-24T15:10:00.000Z',
  },
  {
    id: 'sol-net-port-dns-12',
    title: 'Tester l’ouverture d’un port TCP, la résolution DNS et le routage sans outil tiers',
    category: 'Network',
    tags: ['dns', 'tcp', 'firewall', 'powershell', 'routage'],
    problem:
      'Un utilisateur signale qu’un service distant est inaccessible, sans savoir s’il s’agit d’un blocage pare-feu, d’un échec DNS ou d’une panne serveur.',
    solution:
      'Valider la chaîne réseau de bout en bout :\n1. Résolution de nom vers un serveur DNS précis (`1.1.1.1` ou DNS interne).\n2. Ouverture effective du port TCP cible (443, 3389, 5432, etc.).\n3. Vérification de l’en-tête HTTP/TLS avec `curl.exe`.',
    commands: [
      'powershell -Command "Resolve-DnsName intranet.entreprise.local"',
      'powershell -Command "Test-NetConnection -ComputerName 192.168.10.25 -Port 443 -InformationLevel Detailed"',
      'curl.exe -Iv https://intranet.entreprise.local',
    ],
    created_at: '2026-11-26T11:30:00.000Z',
  },
  {
    id: 'sol-net-rogue-dhcp-13',
    title: 'Détecter un serveur DHCP pirate (Rogue DHCP) ou un épuisement de bail',
    category: 'Network',
    tags: ['dhcp', 'ip', 'switch', 'broadcast', 'lan'],
    problem:
      'Des postes obtiennent une adresse IP incohérente (ex. `192.168.1.x` au lieu du plan d’adressage d’entreprise) ou restent en APIPA `169.254.x.x`.',
    solution:
      'Identifier l’adresse du serveur DHCP qui a attribué le bail via `ipconfig /all` (Windows) ou un scan broadcast `nmap`, puis localiser l’adresse MAC correspondante dans la table MAC du switch pour couper le port fautif.\n\n> En prévention, activer **DHCP Snooping** en marquant uniquement les ports uplink vers le vrai serveur DHCP comme *trusted*.',
    commands: [
      'ipconfig /all | findstr /i "DHCP"',
      'nmap --script broadcast-dhcp-discover',
      'arp -a',
    ],
    created_at: '2026-11-22T09:50:00.000Z',
  },
  {
    id: 'sol-prt-wsd-tcp-14',
    title: 'Fiabiliser une imprimante réseau passant souvent « Hors ligne » (WSD vers TCP/IP)',
    category: 'Printers',
    tags: ['wsd', 'tcpip', 'imprimante', 'snmp', 'hors-ligne'],
    problem:
      'Une imprimante installée automatiquement sous Windows apparaît régulièrement « Hors connexion » alors qu’elle répond parfaitement au ping.',
    solution:
      'Le protocole de découverte **WSD** est sujet aux coupures de broadcast et changements d’état veille. Remplacer le port WSD par un **port TCP/IP standard** sur IP fixe et désactiver l’interrogation d’état SNMP si le pilote bloque.\n\n1. Fixer l’adresse IP de l’imprimante (réservation DHCP).\n2. Créer un port `Standard TCP/IP Port` dans les propriétés de l’imprimante.\n3. Décocher **État SNMP activé** dans la configuration du port si le problème persiste.',
    commands: [
      'powershell -Command "Get-Printer | Select-Object Name, PortName, PrinterStatus"',
      'powershell -Command "Add-PrinterPort -Name \'IP_192.168.20.50\' -PrinterHostAddress \'192.168.20.50\'"',
      'powershell -Command "Set-Printer -Name \'Imprimante_Compta\' -PortName \'IP_192.168.20.50\'"',
    ],
    created_at: '2026-11-20T16:15:00.000Z',
  },
  {
    id: 'sol-sec-ssl-check-15',
    title: 'Inspecter la date d’expiration et la chaîne d’un certificat SSL/TLS',
    category: 'Security',
    tags: ['ssl', 'tls', 'certificat', 'openssl', 'https'],
    problem:
      'Un navigateur ou un client API rejette une connexion HTTPS avec une erreur de certificat expiré ou d’autorité intermédiaire manquante.',
    solution:
      'Interroger directement le serveur avec `openssl s_client` pour vérifier les dates `notBefore` / `notAfter`, le sujet (SAN) et la présence complète des certificats intermédiaires.',
    commands: [
      'openssl s_client -connect app.entreprise.fr:443 -servername app.entreprise.fr </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates',
      'openssl s_client -showcerts -connect app.entreprise.fr:443 </dev/null',
    ],
    created_at: '2026-11-19T14:05:00.000Z',
  },
  {
    id: 'sol-sec-audit-local-16',
    title: 'Auditer rapidement les administrateurs locaux et connexions en écoute sur Windows',
    category: 'Security',
    tags: ['audit', 'securite', 'administrateurs', 'hardening', 'powershell'],
    problem:
      'Besoin de vérifier rapidement qu’aucun compte non autorisé n’a été ajouté au groupe Administrateurs local ou qu’un service suspect n’écoute pas sur le réseau.',
    solution:
      'Lister les membres du groupe `Administrateurs`, contrôler les ports ouverts en état `Listen` avec les processus associés, et inspecter les tâches planifiées récemment créées.',
    commands: [
      'powershell -Command "Get-LocalGroupMember -Group \'Administrateurs\'"',
      'powershell -Command "Get-NetTCPConnection -State Listen | Select-Object LocalAddress,LocalPort,OwningProcess | Sort-Object LocalPort"',
      'schtasks /query /fo TABLE /nh | findstr /v "Microsoft"',
    ],
    created_at: '2026-11-17T09:20:00.000Z',
  },
  {
    id: 'sol-scr-uptime-service-17',
    title: 'Vérifier l’uptime et forcer le redémarrage d’un service bloqué en état « Stopping »',
    category: 'Scripts',
    tags: ['powershell', 'service', 'uptime', 'windows-server', 'pid'],
    problem:
      'Un service Windows reste figé sur l’état « Arrêt en cours » (`StopPending`) dans `services.msc`, rendant le redémarrage impossible sans redémarrer le serveur.',
    solution:
      'Récupérer le **PID** du service via CIM/WMI (`Win32_Service`), tuer le processus bloqué avec `Stop-Process -Force`, puis relancer proprement le service.',
    commands: [
      'powershell -Command "(Get-CimInstance Win32_OperatingSystem).LastBootUpTime"',
      'sc queryex NomDuService',
      'taskkill /F /PID 1234 && net start NomDuService',
    ],
    created_at: '2026-11-14T11:45:00.000Z',
  },
  {
    id: 'sol-lin-systemd-debug-18',
    title: 'Diagnostiquer un service Linux systemd en erreur et vérifier les ports ouverts',
    category: 'Linux',
    tags: ['systemd', 'journalctl', 'ss', 'debug', 'linux'],
    problem:
      'Un service (`nginx`, `postgresql`, `docker`, etc.) échoue au démarrage ou ne répond plus sur son port d’écoute.',
    solution:
      'Inspecter le code de sortie via `systemctl status`, lire les 100 dernières lignes du journal dédié avec `journalctl`, et vérifier que le socket est bien lié à l’interface attendue via `ss`.',
    commands: [
      'sudo systemctl status nginx --no-pager -l',
      'sudo journalctl -u nginx -xe -n 100 --no-pager',
      'sudo ss -tulpn | grep -E "80|443"',
    ],
    created_at: '2026-11-12T17:10:00.000Z',
  },
  {
    id: 'sol-lin-ssh-tunnel-19',
    title: 'Accéder à une interface d’administration interne via tunnel SSH (ProxyJump)',
    category: 'Linux',
    tags: ['ssh', 'tunnel', 'bastion', 'proxyjump', 'reseau'],
    problem:
      'Besoin d’accéder de façon chiffrée à une interface web interne (Proxmox, iDRAC, phpMyAdmin) non exposée sur Internet en passant par un serveur bastion SSH.',
    solution:
      'Utiliser le transfert de port local `-L` combiné à `-J` (ProxyJump) pour rediriger un port local de votre poste vers l’équipement cible à travers le bastion.',
    commands: [
      'ssh -J admin@bastion.entreprise.fr -L 8443:192.168.100.10:443 admin@192.168.100.1',
      'ssh -N -L 5432:127.0.0.1:5432 admin@serveur-db.interne',
    ],
    created_at: '2026-11-08T10:00:00.000Z',
  },
  {
    id: 'sol-cam-poe-budget-20',
    title: 'Diagnostiquer une caméra IP qui redémarre la nuit (budget PoE et infra-rouge)',
    category: 'Video Surveillance',
    tags: ['poe', 'switch', 'ir', 'camera', 'nvr'],
    problem:
      'Une ou plusieurs caméras IP fonctionnent correctement en journée mais se déconnectent ou rebootent en boucle dès la tombée de la nuit.',
    solution:
      'À la tombée de la nuit, l’allumage des LED **infrarouges (IR)** double la consommation électrique (passage de ~4 W à 10-12 W). Si le budget PoE global du switch est saturé ou que le câble dépasse 100 m / présente un mauvais sertissage, le port coupe l’alimentation.\n\n1. Vérifier la consommation PoE cumulée sur le switch.\n2. Contrôler le câblage RJ45 (paires 4-5 et 7-8 indispensables en PoE+ 802.3at).\n3. Limiter la puissance IR ou répartir les caméras sur un second switch PoE.',
    commands: [
      'ping -t 192.168.50.24',
      'arp -a | findstr "192.168.50"',
    ],
    created_at: '2026-11-03T18:30:00.000Z',
  },
];
