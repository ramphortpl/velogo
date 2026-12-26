#!/usr/bin/env python3
"""Refuse les commandes qui désinstalleraient VeloGo, y toucheraient, ou effaceraient des données, sur un vrai téléphone.

Claude Code lance ce script avant chaque commande (voir .claude/settings.json).
Code de sortie 2 : commande refusée, et le texte écrit sur stderr dit pourquoi à Claude.

Ce qui passe : ouvrir, arrêter et lire la version d'essai (fr.velogo.mobile.essai), les émulateurs nommés dans la commande
(adb -s emulator-5554, adb -e, ANDROID_SERIAL=emulator-5554, --serial ou --device emulator-5554) et, pour l'ancienne appli et
la vraie, ce qui ne fait que lire (dumpsys, pidof, logcat, pm list, pm path).
Ce qui demande l'accord de la personne : toucher l'écran du téléphone (le script ne sait pas quelle appli est affichée), y
installer une appli, par adb, par l'outil android ou par Gradle (là, seulement la version d'essai : les autres sont refusées),
et retirer la version d'essai ou effacer ses données : elle contient de vraies sorties.
Dans le doute, la commande est refusée. Limites : le script lit la commande, pas le contenu d'un fichier de script ; et il ne
voit pas qu'un fichier de la version d'essai serait remplacé par un autre (cp, >, adb push).
Après une modification : python3 .claude/hooks/test_protege_telephone.py
"""
import functools
import json
import re
import shlex
import sys

ESSAI = re.compile(r'fr\.velogo\.mobile\.essai(\.test)?')
VELOGO = re.compile(r'fr\.velogo\.(app|mobile)(?!\.essai|\w)')
PERTE = re.compile(r'uninstall|clear-app-state|\b(pm|package)\b\W{0,6}clear\b', re.I)
# Ce qui ferait perdre les sorties de la version d'essai (pas de son appli de test) : la retirer, la vider, effacer ses fichiers.
ESSAI_SEULE = re.compile(r'fr\.velogo\.mobile\.essai(?!\.test|\w)')
PERTE_ESSAI = re.compile(
    PERTE.pattern + r'|\breinstall\b|(?<!\S)(\S*/)?(rm|rmdir|unlink|mv|truncate)(?!\S)|(?<!\S)-delete\b', re.I)
PAQUET = re.compile(r'[A-Za-z]\w*(\.[A-Za-z]\w*)+')
ARCHIVE = re.compile(r'\.(apk|apks|aab|ipa|zip)$', re.I)
SEPARATEUR = re.compile(r'[;|&()]+')  # shlex colle les suites : « ); » est un seul mot
# Ces outils lisent ou citent du texte : y trouver « adb uninstall » ne lance rien.
LECTEURS = {'grep', 'rg', 'git', 'gh', 'echo', 'printf', 'cat', 'sed', 'awk', 'less', 'head', 'tail', 'ls', 'wc', 'diff'}
RELAIS = {'sh', 'bash', 'zsh', 'dash', 'eval', 'xargs'}
ENVELOPPES = {'sudo', 'env', 'timeout', 'nohup', 'time', 'nice', 'command', 'exec', 'do', 'then', 'else', '!', '{'}
EFFACEMENT = re.compile(
    r'--wipe_data|\bwipe\b|\btestharness\b|MASTER_CLEAR|FACTORY_RESET|\bremove-user\b'
    r'|\bsm (partition|format|forget)\b|\bcontent delete\b')
# L'ancienne appli ou la vraie, et pas une classe du code (fr.velogo.mobile.MainActivity). Ce qui les lit, ce qui les touche.
APPLI = re.compile(r'fr\.velogo\.(app|mobile)(\.test)?(?!\.?\w)')
CHERCHE = re.compile(r'\b(grep|packages)\b[^|;&)]*velogo(?!\S*essai)')
OUTILS_APPLI = {'adb', 'pm', 'am', 'monkey', 'agent-device', 'android'}
LECTURES = {'dumpsys', 'pidof', 'logcat', 'ps', 'grep'}
LECTURES_PM = {'list', 'path', 'dump'}
LECTURES_MCP = {'snapshot', 'screenshot'}
GESTES = {'am', 'monkey', 'appops', 'deviceidle', 'settings', 'run-as', 'kill', 'pkill', 'killall', 'open', 'close'}
INSTALLE = re.compile(r'[:\w-]*\binstall(?!Dist)', re.I)  # tâches Gradle : installGithubEssai, :app:install…
DESINSTALLE = re.compile(r'uninstall|connected|deviceandroidtest|devicecheck|(^|:)device', re.I)
TACHES_DU_TELEPHONE = ('install', 'uninstall', 'connected', 'device')  # le premier mot de leur nom
# Les commandes de l'outil android de Google qui agissent sur un appareil.
ANDROID_APPAREIL = {'run', 'install', 'input', 'layout', 'screen', 'profiler', 'device'}
TOUCHE = "elle ouvre, arrête ou modifie VeloGo (l'ancienne appli ou la vraie) sur le téléphone"
VIDE_ESSAI = 'cette commande retire « VeloGo essai » de ton téléphone ou efface ses données : ses sorties seraient perdues'
CONSEIL = ("Si c'est vraiment voulu, explique à la personne ce qui serait perdu et laisse-la lancer la commande "
           "elle-même. Pour la version d'essai, écris fr.velogo.mobile.essai en entier ; pour un émulateur, nomme-le "
           "(adb -s emulator-5554 …).")


def prepare(texte):
    """Coupe une ligne en morceaux à juger chacun seul : les $( … ), les ` … `, les ( … ) et les textes <<EOF en sortent. Rien
    n'est jeté, sauf un commentaire qui ne peut rien cacher."""
    morceaux = []

    def message(m):  # $(cat <<EOF … EOF) : un texte, à sa place ; ses guillemets ne comptent pas
        corps = re.sub(r'["\'\\]|<<', ' ', m[3])
        return '\2\3cat ' + (corps.translate(str.maketrans('`$()', '\1\2\3\4')) if m[1] else corps) + '\4'

    def envoi(m):  # adb shell <<EOF … EOF : lu comme adb shell "…", et <<'EOF' comme adb shell '…'
        corps = m[5] or ''
        return m[1] + (shlex.quote(corps) if m[2] else '"' + re.sub(r'["\\]', r'\\\g<0>', corps) + '"') + m[4]

    def document(m):  # … <<EOF … EOF
        morceaux.extend(prepare(m[4] or ''))
        return f'<<{m[2]}{m[3]}'

    def lit(i, fin='', cite=False):
        """Lit comme le terminal, de i jusqu'au signe fin. Rend ce qui reste à sa place, et l'endroit où reprendre."""
        place, guillemet = '', False
        while i < len(texte) and (texte[i] != fin or guillemet and fin != '`'):
            signe, paire = texte[i], texte[i:i + 2]
            if signe == '\\':
                bout, i = paire, i + 2
            elif signe == "'" and not guillemet and not cite:
                bout = texte[i:texte.find("'", i + 1) + 1 or None]
                i += len(bout)
            elif paire == '$(' or signe == '`' or signe == '(' and not guillemet:
                bout, i = lit(i + (2 if signe == '$' else 1), '`' if signe == '`' else ')')
                morceaux.append(bout)
                bout = ' ; ' if signe == '(' else '$_'
            elif paire == '${':
                bout, i = lit(i + 2, '}', guillemet)
                bout = '${' + bout + '}'
            elif signe == '#' and not guillemet and fin != '}' and (place[-1:] or ' ') in ' \t\n;|&()':
                bout = re.compile('[^\n`]*' if fin == '`' else '[^\n]*').match(texte, i)[0]
                i += len(bout)
                if re.search(r'["\'`$\\{}()]', bout):  # mal lu, un # pourrait cacher une commande : la suite est jugée à part
                    morceaux.append(re.sub(r'["\'\\#]', ' ', bout))
                bout = ''
            else:
                guillemet ^= signe == '"'
                bout, i = signe, i + 1
            place += bout
        return place, i + 1

    texte = re.sub(r"""(\bshell\b[^\n;|&]*?)<<-?\s*(['"]?)(\w+)\2([^\n]*)\n(?:(.*?)\n)??\s*\3\b""", envoi, texte, flags=re.S)
    texte = re.sub(r"""\$\(cat <<-?\s*(['"]?)(\w+)\1(.*?\n)\s*\2\s*\)""", message, texte, flags=re.S)
    texte = re.sub(r"""(?<!<)<<-?\s*(['"]?)(\w+)\1([^\n]*)\n(?:(.*?)\n)??\s*\2\b""", document, texte, flags=re.S)
    morceaux.insert(0, lit(0)[0])
    return [m.translate(str.maketrans('\1\2\3\4', '`$()')) for m in morceaux]


@functools.cache  # les mêmes textes reviennent souvent
def mots(texte):
    """Découpe une ligne de commande en mots, séparateurs compris."""
    texte = texte.replace('\\\n', ' ').replace('\n', ' ; ').replace('`', ' ')
    try:
        lecteur = shlex.shlex(texte, posix=True, punctuation_chars=True)
        lecteur.whitespace_split = True
        lecteur.commenters = ''
        return list(lecteur)
    except ValueError:  # guillemet jamais refermé
        return re.findall(r'[;|&()]+|[^\s"\';|&()]+', texte)


def segments(texte):
    """Les commandes d'un morceau, séparées par ; && || | …"""
    courant, tous = [], []
    for mot in mots(texte):
        if SEPARATEUR.fullmatch(mot):
            tous.append(courant)
            courant = []
        else:
            courant.append(mot)
    return [s for s in tous + [courant] if s]


def aplatit(segment):
    """Ouvre les textes entre guillemets : adb shell "pm clear x" devient adb, shell, pm, clear, x."""
    plat = []
    for mot in segment:
        plat += aplatit([m for m in mots(mot) if not SEPARATEUR.fullmatch(m) and m != mot]) if re.search(r'\s', mot) else [mot]
    return plat


def une_a_une(segment):
    """Chaque commande des textes entre guillemets : adb shell "ls; pm clear x" donne adb shell ls, puis adb shell pm clear x."""
    toutes = []
    for i, mot in enumerate(segment):
        for dedans in [s for morceau in prepare(mot) for s in segments(morceau)] if re.search(r'\s', mot) else []:
            if dedans != [mot]:
                toutes += [aplatit(segment[:i]) + c + aplatit(segment[i + 1:]) for c in une_a_une(dedans)]
    return toutes or [aplatit(segment)]


def outil(mot):
    """Le nom nu d'un programme : /opt/sdk/adb donne adb, agent-device@0.22.12 donne agent-device."""
    nom = re.sub(r'(\.(exe|bat)|@[\w.-]+)$', '', mot.rsplit('/', 1)[-1])
    return 'adb' if re.fullmatch(r'\$\{?ADB\}?', nom, re.I) else nom


def premier(segment):
    """Le programme lancé, sans les réglages (X=y) ni les enveloppes (sudo, timeout 60 …)."""
    for mot in segment:
        nom = outil(mot)
        if not (re.match(r'\w+=', mot) or nom in ENVELOPPES or mot.startswith('-') or re.fullmatch(r'\d+[smh]?', mot)):
            return nom
    return ''


def emulateur(segment, partout):
    """Vrai si la commande désigne un émulateur, faux si elle désigne un appareil ou ne dit rien."""
    noms = [outil(mot) for mot in segment]
    if 'adb' in noms:  # adb ne lit que ce qui suit son nom : un « --serial » plus loin part au téléphone, sans effet
        option, serie = (segment[noms.index('adb') + 1:] + ['', ''])[:2]
        if option in ('-s', '-e', '-d'):
            return option == '-e' or option == '-s' and serie.startswith('emulator-')
    for mot, suivant in zip(segment, segment[1:] + ['']):
        if 'adb' not in noms and mot in ('-s', '--serial', '--device'):
            return suivant.startswith('emulator-')
        if re.match(r'ANDROID_SERIAL=' if 'adb' in noms else r'(ANDROID_SERIAL|--serial|--device)=', mot):
            return mot.split('=', 1)[1].startswith('emulator-')
    return partout


def exporte(morceau):
    """Vrai si une commande de ce morceau choisit l'appareil des suivantes : export ANDROID_SERIAL=…"""
    return any('export ANDROID_SERIAL=' in ' '.join(aplatit(s)) for s in segments(morceau) if premier(s) not in LECTEURS)


def cibles_permises(suite):
    """Vrai si tout ce que la commande vise est la version d'essai (et qu'elle vise bien quelque chose)."""
    cibles = [m for m in suite if (PAQUET.fullmatch(m) and not ARCHIVE.search(m)) or re.search(r'[$*{}]', m)]
    return bool(cibles) and all(ESSAI.fullmatch(c) for c in cibles)


def chemin_permis(chemin):
    propre = '..' not in chemin and '$' not in chemin
    return propre and (chemin.startswith('/data/local/tmp/') or '/fr.velogo.mobile.essai/' in chemin + '/')


def controle_adb(m):
    if re.search(r'(?<!\S)shell( -\w+)*( \d? ?(?!<<<)[<>].*)?$', ' '.join(m)):
        return 'elle donne à adb shell, par un tube ou un fichier, des commandes que ce script ne voit pas'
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
    lecture = (LECTURES & set(m) or verbes_pm) and not (GESTES & set(m) or verbes_pm - LECTURES_PM)
    # Le nom peut arriver par une variable ($P), par xargs ou par « grep velogo » : il est alors ailleurs dans la commande.
    ailleurs = ('$' in texte or relais) and not ESSAI.search(texte) and (APPLI.search(commande) or CHERCHE.search(commande))
    return TOUCHE if (APPLI.search(texte) or ailleurs) and not lecture else None


def question(m, commande):
    """Ce que la personne accepte elle-même, à chaque fois : un appui sur son écran, une appli installée, l'essai vidé."""
    noms, texte = [outil(mot) for mot in m], ' '.join(m)
    appui = re.search(r'(?<!\S)(/system/bin/)?(input|sendevent)(?!\S)', texte)
    # Un verbe de perte compte quelle que soit l'écriture. Il peut se cacher dans une variable (adb $V …) : il est alors ailleurs.
    outil_appli = OUTILS_APPLI & set(noms) and PERTE_ESSAI.search(commande if '$' in texte else texte)
    if ESSAI_SEULE.search(texte) and (outil_appli or PERTE.search(texte)):
        return VIDE_ESSAI
    if {'gradlew', 'gradle'} & set(noms) and any(DESINSTALLE.search(mot) for mot in m):
        return VIDE_ESSAI
    if premier(m) in ('input', 'sendevent') or ('adb' in noms and appui and 'dumpsys' not in m):
        return "cette commande touche l'écran de ton téléphone : regarde d'abord quelle appli est affichée"
    if 'monkey' in noms and not re.search(r'LAUNCHER 1\b|^[^<>]* 1$', texte):  # « 1 » ouvre l'appli, sans plus
        return "cette commande appuie au hasard sur l'écran de ton téléphone"
    if ('adb' in noms and any(re.fullmatch(r'install(-[a-z-]+)?', mot) for mot in m)) or (
            {'gradlew', 'gradle'} & set(noms) and any(INSTALLE.match(mot) for mot in m)):
        return 'cette commande installe une appli sur ton téléphone'
    if 'android' in noms:
        suite = m[noms.index('android') + 1:]
        if next((mot for mot in suite if not mot.startswith('-')), '') in ANDROID_APPAREIL:
            return "l'outil android agirait sur ton téléphone : y installer une appli, toucher ou lire l'écran"
    return None


def controle_gradle(m):
    for tache in m[1:]:
        if INSTALLE.match(tache) and 'essai' not in tache.lower():
            return "cette tâche Gradle installe sur le téléphone branché une autre version que l'essai"
        if DESINSTALLE.search(tache) and 'essai' not in tache.lower():
            return ("cette tâche Gradle désinstalle l'appli du téléphone branché, parfois seulement à la fin des "
                    "tests ; choisis la variante d'essai")
        # Gradle comprend « uGE » pour uninstallGithubEssai.
        debut = re.match('[A-Za-z]?[a-z]*', tache.rsplit(':', 1)[-1])[0].lower()
        if debut and any(mot.startswith(debut) and mot != debut for mot in TACHES_DU_TELEPHONE):
            return 'cette tâche Gradle est abrégée, et pourrait toucher au téléphone branché ; écris son nom en entier'
    return None


def controle_fastboot(m):
    return None if len(m) > 1 and m[1] in ('devices', 'getvar', 'help', '--version') else 'fastboot peut effacer le téléphone'


CONTROLES = {'adb': controle_adb, 'pm': controle_adb, 'agent-device': controle_agent_device,
             'gradlew': controle_gradle, 'gradle': controle_gradle, 'fastboot': controle_fastboot}


def verdict(commande):
    """La raison du refus, puis ce qu'il faut demander à la personne (None, None : la commande peut passer)."""
    morceaux = prepare(commande)
    tous = [(segment, morceau) for morceau in morceaux for segment in segments(morceau)]
    a_demander, commande = None, ' ; '.join(morceaux)
    series = re.findall(r'\bANDROID_SERIAL=["\']?([^\s"\';&|]*)', commande)
    emulateurs = 'unset' not in commande and all(s.startswith('emulator-') for s in series)
    exports = {morceau: emulateurs and (exporte(morceaux[0]) or exporte(morceau)) for morceau in morceaux}
    relais = any(premier(segment) in RELAIS for segment, _ in tous)
    for segment, morceau in tous:
        partout = exports[morceau]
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
                a_demander = a_demander or question(m, commande)
    return None, a_demander


def verdict_mcp(nom, entree):
    """Même contrôle, et mêmes réponses, quand agent-device est branché comme serveur MCP."""
    verbe = nom.rsplit('__', 1)[-1].replace('_', '-')
    texte = json.dumps(entree, ensure_ascii=False)
    valeurs = re.findall(r'"([^"]*)"', texte)
    if any(v.startswith('emulator-') for v in valeurs):
        return None, None
    if verbe in ('uninstall', 'reinstall') or 'clear-app-state' in texte or verbe == 'clear-app-state':
        if not cibles_permises(valeurs):
            return "elle retire une appli du téléphone ou efface ses données (par agent-device)", None
        return None, VIDE_ESSAI if ESSAI_SEULE.search(texte) else None
    if APPLI.search(texte) and verbe not in LECTURES_MCP:
        return TOUCHE + ' (par agent-device)', None
    return None, None


def main():
    try:
        demande = json.load(sys.stdin)
        nom, entree = demande.get('tool_name', ''), demande.get('tool_input') or {}
        raison, a_demander = verdict_mcp(nom, entree) if nom.startswith('mcp__') else verdict(entree.get('command', ''))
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
