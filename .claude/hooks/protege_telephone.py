#!/usr/bin/env python3
"""Refuse les commandes qui désinstalleraient VeloGo, ou effaceraient des données, sur un vrai téléphone.

Claude Code lance ce script avant chaque commande (voir .claude/settings.json).
Code de sortie 2 : commande refusée, et le texte écrit sur stderr dit pourquoi à Claude.

Ce qui passe : la version d'essai (fr.velogo.mobile.essai) et les émulateurs nommés dans la commande
(adb -s emulator-5554, adb -e, ANDROID_SERIAL=emulator-5554, --serial emulator-5554).
Dans le doute, la commande est refusée. Limite : le script lit la commande, pas le contenu d'un fichier de script.
Après une modification : python3 .claude/hooks/test_protege_telephone.py
"""
import json
import re
import shlex
import sys

ESSAI = re.compile(r'fr\.velogo\.mobile\.essai(\.test)?')
VELOGO = re.compile(r'fr\.velogo\.(app|mobile)(?!\.essai|\w)')
PERTE = re.compile(r'uninstall|clear-app-state|\b(pm|package)\b\W{0,6}clear\b', re.I)
PAQUET = re.compile(r'[A-Za-z]\w*(\.[A-Za-z]\w*)+')
ARCHIVE = re.compile(r'\.(apk|apks|aab|ipa|zip)$', re.I)
SEPARATEURS = {';', ';;', '&&', '||', '|', '|&', '&', '(', ')'}
# Ces outils lisent ou citent du texte : y trouver « adb uninstall » ne lance rien.
LECTEURS = {'grep', 'rg', 'git', 'gh', 'echo', 'printf', 'cat', 'sed', 'awk', 'less', 'head', 'tail', 'ls', 'wc', 'diff'}
RELAIS = {'sh', 'bash', 'zsh', 'dash', 'eval', 'xargs'}
ENVELOPPES = {'sudo', 'env', 'timeout', 'nohup', 'time', 'nice', 'command', 'exec', 'do', 'then', 'else', '!', '{'}
EFFACEMENT = re.compile(
    r'--wipe_data|\bwipe\b|\btestharness\b|MASTER_CLEAR|FACTORY_RESET|\bremove-user\b'
    r'|\bsm (partition|format|forget)\b|\bcontent delete\b')
CONSEIL = ("Si c'est vraiment voulu, explique à la personne ce qui serait perdu et laisse-la lancer la commande "
           "elle-même. Pour la version d'essai, écris fr.velogo.mobile.essai en entier ; pour un émulateur, nomme-le "
           "(adb -s emulator-5554 …).")


def mots(texte):
    """Découpe une ligne de commande en mots, séparateurs compris."""
    texte = texte.replace('\\\n', ' ').replace('\n', ' ; ').replace('`', ' ')
    try:
        lecteur = shlex.shlex(texte, posix=True, punctuation_chars=True)
        lecteur.whitespace_split = True
        lecteur.commenters = ''
        return list(lecteur)
    except ValueError:  # guillemet jamais refermé
        return [m for m in re.split(r'[\s"\']+', texte) if m]


def segments(texte):
    """Les commandes d'une ligne, séparées par ; && || | …"""
    courant, tous = [], []
    for mot in mots(texte):
        if mot in SEPARATEURS:
            tous.append(courant)
            courant = []
        else:
            courant.append(mot)
    return [s for s in tous + [courant] if s]


def aplatit(segment):
    """Ouvre les textes entre guillemets : adb shell "pm clear x" devient adb, shell, pm, clear, x."""
    plat = []
    for mot in segment:
        plat += aplatit([m for m in mots(mot) if m not in SEPARATEURS and m != mot]) if re.search(r'\s', mot) else [mot]
    return plat


def outil(mot):
    """Le nom nu d'un programme : /opt/sdk/adb donne adb, agent-device@0.22.12 donne agent-device."""
    return re.sub(r'(\.(exe|bat)|@[\w.-]+)$', '', mot.rsplit('/', 1)[-1])


def premier(segment):
    """Le programme lancé, sans les réglages (X=y) ni les enveloppes (sudo, timeout 60 …)."""
    for mot in segment:
        nom = outil(mot)
        if not (re.match(r'\w+=', mot) or nom in ENVELOPPES or mot.startswith('-') or re.fullmatch(r'\d+[smh]?', mot)):
            return nom
    return ''


def emulateur(segment, partout):
    """Vrai si la commande désigne un émulateur, faux si elle désigne un appareil ou ne dit rien."""
    for i, mot in enumerate(segment):
        suivant = segment[i + 1] if i + 1 < len(segment) else ''
        if mot in ('-s', '--serial'):
            return suivant.startswith('emulator-')
        if re.match(r'(ANDROID_SERIAL|--serial)=', mot):
            return mot.split('=', 1)[1].startswith('emulator-')
        if outil(mot) == 'adb' and suivant in ('-e', '-d'):
            return suivant == '-e'
    return partout


def cibles_permises(suite):
    """Vrai si tout ce que la commande vise est la version d'essai (et qu'elle vise bien quelque chose)."""
    cibles = [m for m in suite if (PAQUET.fullmatch(m) and not ARCHIVE.search(m)) or re.search(r'[$*{}]', m)]
    return bool(cibles) and all(ESSAI.fullmatch(c) for c in cibles)


def chemin_permis(chemin):
    propre = '..' not in chemin and '$' not in chemin
    return propre and (chemin.startswith('/data/local/tmp/') or '/fr.velogo.mobile.essai/' in chemin + '/')


def controle_adb(m):
    for verbe in ('uninstall', 'clear'):
        if verbe in m and (verbe == 'uninstall' or 'pm' in m or 'package' in m):
            if not cibles_permises(m[m.index(verbe) + 1:]):
                return 'elle retire une appli du téléphone ou efface ses données'
    dans_essai = 'run-as' in m and cibles_permises(m[m.index('run-as') + 1:m.index('run-as') + 2])
    verbe = next((v for v in ('rm', 'mv', 'find') if v in m and (v != 'find' or '-delete' in m)), None)
    if verbe and not dans_essai:
        debut = m.index(verbe)
        chemins = [c for c in m[debut + 1:] if '/' in c or '*' in c or '$' in c]
        if not chemins or not all(chemin_permis(c) for c in chemins):
            return 'elle supprime ou déplace des fichiers du téléphone'
    if EFFACEMENT.search(' '.join(m)):
        return 'elle efface le téléphone ou une partie de ses données'
    return None


def controle_agent_device(m):
    for verbe in ('uninstall', 'reinstall', 'clear-app-state'):
        if verbe in m and not cibles_permises(m[m.index(verbe) + 1:]):
            return "elle retire une appli du téléphone ou efface ses données (par agent-device)"
    return None


def controle_gradle(m):
    for tache in m[1:]:
        if re.search(r'uninstall|connected\w*(test|check|coverage)|deviceandroidtest|devicecheck', tache, re.I):
            if 'essai' not in tache.lower():
                return ("cette tâche Gradle désinstalle l'appli du téléphone branché, parfois seulement à la fin des "
                        "tests ; choisis la variante d'essai")
    return None


def controle_fastboot(m):
    return None if len(m) > 1 and m[1] in ('devices', 'getvar', 'help', '--version') else 'fastboot peut effacer le téléphone'


CONTROLES = {'adb': controle_adb, 'pm': controle_adb, 'agent-device': controle_agent_device,
             'gradlew': controle_gradle, 'gradle': controle_gradle, 'fastboot': controle_fastboot}


def refus(commande):
    """La raison du refus, ou None si la commande peut passer."""
    tous = segments(commande)
    series = re.findall(r'\bANDROID_SERIAL=["\']?([^\s"\';&|]*)', commande)
    partout = (bool(re.search(r'\bexport\s+ANDROID_SERIAL=', commande)) and 'unset' not in commande
               and all(s.startswith('emulator-') for s in series))
    relais = any(premier(s) in RELAIS for s in tous)
    for segment in tous:
        if premier(segment) in LECTEURS and not relais:
            continue
        plat = aplatit(segment)
        if emulateur(plat, partout):
            continue
        for i, mot in enumerate(plat):
            controle = CONTROLES.get(outil(mot))
            raison = controle(plat[i:]) if controle else None
            if raison:
                return raison
        texte = ' '.join(plat)
        if VELOGO.search(texte) and PERTE.search(texte):  # filet : VeloGo et un verbe de perte, quelle que soit l'écriture
            return 'elle vise VeloGo et pourrait la désinstaller ou effacer ses données'
    return None


def refus_mcp(nom, entree):
    """Même contrôle quand agent-device est branché comme serveur MCP."""
    verbe = nom.rsplit('__', 1)[-1].replace('_', '-')
    texte = json.dumps(entree, ensure_ascii=False)
    if verbe in ('uninstall', 'reinstall') or 'clear-app-state' in texte or verbe == 'clear-app-state':
        valeurs = re.findall(r'"([^"]*)"', texte)
        if not any(v.startswith('emulator-') for v in valeurs) and not cibles_permises(valeurs):
            return "elle retire une appli du téléphone ou efface ses données (par agent-device)"
    return None


def main():
    try:
        demande = json.load(sys.stdin)
        nom, entree = demande.get('tool_name', ''), demande.get('tool_input') or {}
        raison = refus_mcp(nom, entree) if nom.startswith('mcp__') else refus(entree.get('command', ''))
    except Exception as erreur:  # un contrôle en panne ne doit rien laisser passer
        raison = f'le contrôle est en panne ({erreur})'
    if raison:
        print(f'REFUSÉ par la protection du téléphone : {raison}. {CONSEIL}', file=sys.stderr)
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
