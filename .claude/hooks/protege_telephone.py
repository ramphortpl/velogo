#!/usr/bin/env python3
"""Refuse les commandes qui désinstalleraient VeloGo, y toucheraient, ou effaceraient des données, sur un vrai téléphone.

Claude Code lance ce script avant chaque commande (voir .claude/settings.json).
Code de sortie 2 : commande refusée, et le texte écrit sur stderr dit pourquoi à Claude.

Ce qui passe : la version d'essai (fr.velogo.mobile.essai), les émulateurs nommés dans la commande
(adb -s emulator-5554, adb -e, ANDROID_SERIAL=emulator-5554, --serial ou --device emulator-5554) et, pour l'ancienne appli et
la vraie, ce qui ne fait que lire (dumpsys, pidof, logcat, pm list, pm path).
Ce qui demande l'accord de la personne : toucher l'écran du téléphone (le script ne sait pas quelle appli est affichée) et y
installer une appli.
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
# L'ancienne appli ou la vraie, et pas une classe du code (fr.velogo.mobile.MainActivity). Ce qui les lit, ce qui les touche.
APPLI = re.compile(r'fr\.velogo\.(app|mobile)(\.test)?(?!\.?\w)')
OUTILS_APPLI = {'adb', 'pm', 'am', 'monkey', 'agent-device', 'android'}
LECTURES = {'dumpsys', 'pidof', 'logcat'}
LECTURES_PM = {'list', 'path', 'dump'}
LECTURES_MCP = {'snapshot', 'screenshot'}
GESTES = {'am', 'monkey', 'appops', 'deviceidle', 'settings', 'run-as', 'kill', 'pkill', 'killall', 'open', 'close'}
# Les commandes de l'outil android de Google qui agissent sur un appareil.
ANDROID_APPAREIL = {'run', 'install', 'input', 'layout', 'screen', 'profiler', 'device'}
TOUCHE = "elle ouvre, arrête ou modifie VeloGo (l'ancienne appli ou la vraie) sur le téléphone"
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


def une_a_une(segment):
    """Chaque commande des textes entre guillemets : adb shell "ls; pm clear x" donne adb shell ls, puis adb shell pm clear x."""
    toutes = []
    for i, mot in enumerate(segment):
        for dedans in segments(mot) if re.search(r'\s', mot) else []:
            if dedans != [mot]:
                toutes += [aplatit(segment[:i]) + c + aplatit(segment[i + 1:]) for c in une_a_une(dedans)]
    return toutes or [aplatit(segment)]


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
        if mot in ('-s', '--serial', '--device'):
            return suivant.startswith('emulator-')
        if re.match(r'(ANDROID_SERIAL|--serial|--device)=', mot):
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


def controle_velogo(m, commande, relais):
    """Sur le téléphone, l'ancienne appli et la vraie se lisent, mais ne s'ouvrent, ne s'arrêtent et ne changent pas."""
    texte = ' '.join(m)
    collectif = {'kill-all', 'reset-permissions'} & set(m)
    if collectif or (re.search(r'\bmonkey\b|\bappops reset\b', texte) and not ESSAI.search(texte)):
        return 'elle agit sur toutes les applis du téléphone, VeloGo comprise'
    verbes_pm = {b for a, b in zip(m, m[1:]) if a in ('pm', 'package') and re.fullmatch(r'[a-z][a-z-]*', b)}
    geste = GESTES & set(m) or verbes_pm - LECTURES_PM
    if APPLI.search(texte):
        return TOUCHE if geste or not (LECTURES & set(m) or verbes_pm) else None
    # Le nom peut arriver par une variable ($P) ou par xargs : il est alors ailleurs dans la commande.
    indirect = '$' in texte or (relais and not ESSAI.search(texte))
    return TOUCHE if geste and indirect and APPLI.search(commande) else None


def question(m):
    """Ce que la personne accepte elle-même, à chaque fois : un appui sur son écran, une appli installée."""
    noms = [outil(mot) for mot in m]
    if premier(m) in ('input', 'sendevent') or ('adb' in noms and {'input', 'sendevent'} & set(m) and 'dumpsys' not in m):
        return "elle touche l'écran de ton téléphone : regarde d'abord quelle appli est affichée"
    if 'adb' in noms and any(re.fullmatch(r'install(-[a-z-]+)?', mot) for mot in m):
        return 'elle installe une appli sur ton téléphone'
    if 'android' in noms:
        suite = m[noms.index('android') + 1:]
        if next((mot for mot in suite if not mot.startswith('-')), '') in ANDROID_APPAREIL:
            return "l'outil android agirait sur ton téléphone : y installer une appli, toucher ou lire l'écran"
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


def verdict(commande):
    """La raison du refus, puis ce qu'il faut demander à la personne (None, None : la commande peut passer)."""
    tous, a_demander = segments(commande), None
    series = re.findall(r'\bANDROID_SERIAL=["\']?([^\s"\';&|]*)', commande)
    partout = (bool(re.search(r'\bexport\s+ANDROID_SERIAL=', commande)) and 'unset' not in commande
               and all(s.startswith('emulator-') for s in series))
    relais = any(premier(s) in RELAIS for s in tous)
    for segment in tous:
        if premier(segment) in LECTEURS and not relais:
            continue
        entier = aplatit(segment)
        for m in [entier] + une_a_une(segment):
            if emulateur(m, partout):
                continue
            for i, mot in enumerate(m):
                controle = CONTROLES.get(outil(mot))
                raison = controle(m[i:]) if controle else None
                if not raison and outil(mot) in OUTILS_APPLI and m is not entier:
                    raison = controle_velogo(m[i:], commande, relais)
                if raison:
                    return raison, None
            texte = ' '.join(m)
            if VELOGO.search(texte) and PERTE.search(texte):  # filet : VeloGo et un verbe de perte, quelle que soit l'écriture
                return 'elle vise VeloGo et pourrait la désinstaller ou effacer ses données', None
            if m is not entier:
                a_demander = a_demander or question(m)
    return None, a_demander


def refus_mcp(nom, entree):
    """Même contrôle quand agent-device est branché comme serveur MCP."""
    verbe = nom.rsplit('__', 1)[-1].replace('_', '-')
    texte = json.dumps(entree, ensure_ascii=False)
    valeurs = re.findall(r'"([^"]*)"', texte)
    if any(v.startswith('emulator-') for v in valeurs):
        return None
    if verbe in ('uninstall', 'reinstall') or 'clear-app-state' in texte or verbe == 'clear-app-state':
        if not cibles_permises(valeurs):
            return "elle retire une appli du téléphone ou efface ses données (par agent-device)"
    if APPLI.search(texte) and verbe not in LECTURES_MCP:
        return TOUCHE + ' (par agent-device)'
    return None


def main():
    try:
        demande = json.load(sys.stdin)
        nom, entree = demande.get('tool_name', ''), demande.get('tool_input') or {}
        raison, a_demander = (refus_mcp(nom, entree), None) if nom.startswith('mcp__') else verdict(entree.get('command', ''))
    except Exception as erreur:  # un contrôle en panne ne doit rien laisser passer
        raison, a_demander = f'le contrôle est en panne ({erreur})', None
    if raison:
        print(f'REFUSÉ par la protection du téléphone : {raison}. {CONSEIL}', file=sys.stderr)
        return 2
    if a_demander:
        print(json.dumps({'hookSpecificOutput': {
            'hookEventName': 'PreToolUse', 'permissionDecision': 'ask',
            'permissionDecisionReason': f'Protection du téléphone : {a_demander}.'}}))
    return 0


if __name__ == '__main__':
    sys.exit(main())
