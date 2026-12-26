#!/usr/bin/env python3
"""Essai de la protection du téléphone, sans téléphone : python3 .claude/hooks/test_protege_telephone.py"""
import json
import pathlib
import subprocess
import sys

SCRIPT = pathlib.Path(__file__).with_name('protege_telephone.py')

REFUSEES = [
    'adb uninstall fr.velogo.app',
    'adb uninstall fr.velogo.mobile',
    'adb -s R58N123ABC uninstall fr.velogo.app',
    'adb -d uninstall fr.velogo.app',
    '/opt/android/platform-tools/adb uninstall -k fr.velogo.app',
    'adb shell pm uninstall --user 0 fr.velogo.app',
    'adb shell "pm uninstall fr.velogo.app"',
    "adb shell 'pm clear fr.velogo.app'",
    'adb shell pm clear fr.velogo.mobile',
    'adb shell cmd package uninstall fr.velogo.app',
    'adb shell cmd package clear fr.velogo.app',
    'cd app && adb uninstall fr.velogo.app',
    'adb devices; adb uninstall fr.velogo.app',
    'P=fr.velogo.app; adb uninstall $P',
    'adb uninstall "$(cat id.txt)"',
    'echo fr.velogo.app | xargs adb uninstall',
    'echo "adb uninstall fr.velogo.app" | sh',
    'bash -c "adb uninstall fr.velogo.app"',
    'sudo timeout 60 adb uninstall fr.velogo.app',
    'for p in fr.velogo.app; do adb uninstall $p; done',
    'adb uninstall fr.velogo.mobile.essai && adb uninstall fr.velogo.app',
    'adb -s emulator-5554 uninstall fr.velogo.app; adb uninstall fr.velogo.app',
    'adb shell <<EOF\npm uninstall fr.velogo.app\nEOF',
    'adb \\\n  uninstall \\\n  fr.velogo.app',
    '`which adb` uninstall fr.velogo.app; adb uninstall fr.velogo.app',
    'adb uninstall com.autre.appli',
    'adb shell rm -rf /sdcard/Android/data/fr.velogo.app/files',
    'adb shell rm -rf /sdcard/Android/data/*',
    'adb shell rm /sdcard/DCIM/Camera/photo.jpg',
    'adb shell rm -rf /data/local/tmp/../../data/fr.velogo.app',
    'adb shell find /sdcard -name "*.gpx" -delete',
    'adb shell run-as fr.velogo.app rm -rf files',
    'adb shell recovery --wipe_data',
    'adb shell cmd testharness enable',
    'adb shell am broadcast -a android.intent.action.MASTER_CLEAR',
    'adb shell content delete --uri content://media/external/file',
    'fastboot -w',
    'fastboot erase userdata',
    './gradlew uninstallAll',
    './gradlew :app:uninstallGithubRelease',
    './gradlew connectedAndroidTest',
    './gradlew connectedCheck',
    'agent-device uninstall fr.velogo.app --platform android',
    'agent-device reinstall fr.velogo.mobile app.apk --platform android',
    'npx -y agent-device@0.22.12 uninstall fr.velogo.app',
    'agent-device settings clear-app-state fr.velogo.app',
    'agent-device settings clear-app-state',
    'bash -c \'adb shell "pm uninstall fr.velogo.app"\'',
    'ANDROID_SERIAL=emulator-5554 true; adb uninstall fr.velogo.app',
    'export ANDROID_SERIAL=emulator-5554; unset ANDROID_SERIAL; adb uninstall fr.velogo.app',
    'adb -s "$SERIE" uninstall fr.velogo.app',
    'adb uninstall appli',
    'adb shell pm uninstall fr.velogo.mobile.essai fr.velogo.app',
    'adb shell su -c "rm -rf /data/data/fr.velogo.app"',
    'adb shell mv /sdcard/Android/data/fr.velogo.app /sdcard/ailleurs',
    'python3 -c "import subprocess; subprocess.run([\'adb\', \'uninstall\', \'fr.velogo.app\'])"',
    './gradlew :app:connectedGithubEssaiAndroidTest :app:connectedGithubReleaseAndroidTest',
    # Ouvrir, arrêter ou modifier l'ancienne appli ou la vraie
    'adb shell am start -n fr.velogo.app/.MainActivity',
    'adb -d shell am start -n fr.velogo.mobile/.MainActivity',
    'adb shell am force-stop fr.velogo.app',
    'adb -s TELEPHONE-FACTICE shell am force-stop fr.velogo.app',
    'adb shell monkey -p fr.velogo.app 1',
    'adb shell pm disable-user --user 0 fr.velogo.app',
    'adb shell pm suspend fr.velogo.app',
    'adb shell pm revoke fr.velogo.app android.permission.ACCESS_FINE_LOCATION',
    'adb shell cmd package suspend fr.velogo.app',
    'adb shell cmd appops set fr.velogo.app POST_NOTIFICATION deny',
    'adb shell settings put secure enabled_accessibility_services fr.velogo.app/.Service',
    'adb shell run-as fr.velogo.app ls',
    'adb shell "dumpsys package fr.velogo.app; am force-stop fr.velogo.app"',
    'adb shell dumpsys package fr.velogo.app && adb shell am force-stop fr.velogo.app',
    'P=fr.velogo.app; adb shell am force-stop $P',
    'for p in fr.velogo.app; do adb shell am force-stop $p; done',
    'echo fr.velogo.app | xargs adb shell am force-stop',
    'bash -c "adb shell am force-stop fr.velogo.app"',
    'adb shell <<EOF\nam force-stop fr.velogo.app\nEOF',
    'adb shell kill $(adb shell pidof fr.velogo.app)',
    'adb push faux.gpx /sdcard/Android/data/fr.velogo.app/files/',
    'agent-device open fr.velogo.app',
    'agent-device open fr.velogo.mobile --platform android',
    'agent-device close fr.velogo.app',
    'npx -y agent-device@0.22.12 open fr.velogo.app --relaunch',
    'adb shell cmd activity force-stop fr.velogo.app',
    'adb shell am start -a android.intent.action.DELETE -d package:fr.velogo.app',
    'adb shell am instrument -w fr.velogo.app.test/androidx.test.runner.AndroidJUnitRunner',
    'adb shell dumpsys deviceidle whitelist -fr.velogo.app',
    'android run --apks=app.apk --activity=fr.velogo.app/.MainActivity',
    'adb -s emulator-5554 shell getprop && adb shell am force-stop fr.velogo.app',
    'adb shell input tap 540 1200 && adb shell am force-stop fr.velogo.app',
    # Une commande sans danger placée devant, dans les mêmes guillemets, ne cache pas la suivante
    'adb shell "dumpsys package fr.velogo.app; cmd activity force-stop fr.velogo.app"',
    'adb shell "input tap 540 1200; am force-stop fr.velogo.app"',
    'adb shell "run-as fr.velogo.mobile.essai ls; rm -rf /sdcard/Download"',
    'bash -c "adb -s emulator-5554 shell getprop; adb shell am force-stop fr.velogo.app"',
    'bash -c "adb -s emulator-5554 shell getprop; adb uninstall fr.velogo.app"',
    # Agir sur toutes les applis d'un coup, VeloGo comprise
    'adb shell monkey 500',
    'adb shell am kill-all',
    'adb shell pm reset-permissions',
    'adb shell cmd appops reset',
    # La commande suit un « $( … ); » ou un « ( … ); » : shlex en fait un seul mot, « ); »
    'V=$(adb shell dumpsys package fr.velogo.app | grep versionName); adb uninstall fr.velogo.app',
    "SERIE=$(adb devices | awk 'NR==2{print $1}'); adb -s $SERIE shell am force-stop fr.velogo.app",
    'M=$(adb -s emulator-5554 shell getprop ro.product.model); adb uninstall fr.velogo.app',
    '(cd app && ls); adb uninstall fr.velogo.app',
    'diff <(adb shell pm clear fr.velogo.app) /dev/null',
    # Un # entre guillemets n'est pas un commentaire : la suite de la ligne compte
    'V="$(git log --grep "Corrige #12")"; adb uninstall fr.velogo.app',
    'echo "a \\\n b"; git commit -m "Corrige #12"; adb uninstall fr.velogo.app',
    'cat > note.txt <<\'EOF\'\nl\'appli\nEOF\ngit commit -m "Corrige l\'essai #12"; adb uninstall fr.velogo.app',
    'ligne=${ligne%% #*}; adb uninstall fr.velogo.app',
    'cat <<EOF\n# $(adb uninstall fr.velogo.app)\nEOF',
    # Et un vrai commentaire ne compte pas
    '# export ANDROID_SERIAL=emulator-5554\n./gradlew uninstallAll',
    "# l'essai : export ANDROID_SERIAL=emulator-5554\n./gradlew uninstallAll",
    'ls # note \\\nadb uninstall fr.velogo.app',
    # Des parenthèses dans un texte, à l'intérieur d'un $( … )
    'echo "Fait : $(adb shell "cmd activity force-stop fr.velogo.app; echo \'(ok)\'")"',
    # Un guillemet jamais refermé
    'echo "essai&&adb uninstall fr.velogo.app',
    # Dans un $( … ), ou à côté d'une lecture ou d'un émulateur entre les mêmes guillemets
    'echo "Résultat : $(adb uninstall fr.velogo.app)"',
    "adb -s $(adb devices | awk 'NR==2{print $1}') shell run-as fr.velogo.app rm -rf files",
    'adb shell "dumpsys package fr.velogo.app | grep versionName; cmd activity force-stop fr.velogo.app"',
    'NOTE="a; b" adb uninstall fr.velogo.app',
    'echo "l\'appli : $(adb uninstall fr.velogo.app), c\'est fait"',
    'git commit -m "Refuse `adb uninstall fr.velogo.app`"',
    # Le nom vient d'une recherche ou d'une variable
    'for p in $(adb shell pm list packages | grep velogo | cut -d: -f2); do adb shell am force-stop $p; done',
    'P=fr.velogo.app; adb push faux.gpx /sdcard/Android/data/$P/files/',
    # adb par une variable, ou nourri par son entrée
    'ADB=/opt/android/platform-tools/adb; $ADB shell run-as fr.velogo.app rm -rf files',
    'echo "am force-stop fr.velogo.app" | adb shell',
    "adb shell <<'EOF'\ncmd activity force-stop fr.velogo.app\nEOF",
    "adb shell <<'EOF' > journal.txt\ncmd activity force-stop fr.velogo.app\nEOF",
    'adb shell sh <<EOF | tee journal.txt\nrm -rf /sdcard/Download\nEOF',
    'adb shell < commandes.txt',
    'adb -s emulator-5554 shell <<EOF\necho $(adb uninstall fr.velogo.app)\nEOF',
    # Choisir un émulateur dans un texte ou dans une parenthèse ne vaut pas pour la suite
    "cat > essai.sh <<'EOF'\nexport ANDROID_SERIAL=emulator-5554\nEOF\n./gradlew uninstallAll",
    'echo "export ANDROID_SERIAL=emulator-5554" >> notes.txt; ./gradlew uninstallAll',
    '(export ANDROID_SERIAL=emulator-5554 && ./gradlew connectedCheck); adb shell am force-stop fr.velogo.app',
    'export ANDROID_SERIAL=emulator-5554; ./gradlew test; export ANDROID_SERIAL=R58N123ABC; ./gradlew uninstallAll',
    'export ANDROID_SERIAL=emulator-5554; X=$(export ANDROID_SERIAL=R58N123ABC; ./gradlew uninstallAll)',
    # Une parenthèse seule, dans un « case », ferme le $( trop tôt
    'V=$(case a in a) echo b;; esac | cat); adb uninstall fr.velogo.app',
    # Des apostrophes dans les commentaires
    "ls app # l'APK\nadb uninstall fr.velogo.app # retire l'appli",
    # --device et --serial ne disent rien à adb : l'appareil branché recevrait la commande
    'adb uninstall fr.velogo.app --device emulator-5554',
    'adb shell pm clear fr.velogo.app --serial emulator-5554',
    # Gradle installerait une autre version que l'essai
    './gradlew :app:installGithubRelease',
    # Gradle comprend les noms abrégés : uGE vaut uninstallGithubEssai
    './gradlew uGE',
    './gradlew :app:uA',
    './gradlew UGE',
    './gradlew unGiEs',
    './gradlew cGEAT',
    './gradlew :app:conAT',
    './gradlew iGR',
    './gradlew jvmTest insGR',
    './gradlew dC',
    './gradlew connectedC',
    './gradlew :app:deviceC',
]

# Permises seulement si la personne répond oui : la question est posée à chaque fois
DEMANDEES = [
    'adb install -r app-github-essai.apk',
    'adb shell input swipe 500 1500 500 500 400',
    'adb shell input tap 540 1200',
    'adb -d shell input keyevent KEYCODE_BACK',
    'adb -s TELEPHONE-FACTICE shell input text bonjour',
    'adb shell "input swipe 500 1500 500 300"',
    'adb shell sendevent /dev/input/event2 3 57 0',
    'adb shell "dumpsys window; input tap 540 1200"',
    'adb shell getprop \\; input tap 540 1200',
    'adb shell <<EOF\ninput tap 540 1200\nEOF',
    'bash -c "adb -s emulator-5554 install essai.apk; adb install essai.apk"',
    'adb install essai.apk',
    'adb -s TELEPHONE-FACTICE install -r app/build/outputs/apk/essai.apk',
    'adb shell pm install /data/local/tmp/essai.apk',
    'adb -s emulator-5554 install essai.apk && adb install essai.apk',
    'android install essai.apk',
    'android run --apks=essai.apk',
    'android input tap Démarrer',
    '/opt/android/cli/android --sdk=/opt/android/sdk run --device=TELEPHONE-FACTICE essai.apk',
    'APK=$(ls -t app/build/outputs/apk/github/essai/*.apk | head -1); adb install -r "$APK"',
    'adb shell "input tap 540 1200; dumpsys window | grep mCurrentFocus"',
    "timeout 60 bash -c 'adb -s emulator-5554 wait-for-device; adb shell input tap 540 1200'",
    'adb shell monkey -p fr.velogo.mobile.essai 500',
    'adb shell monkey -p fr.velogo.mobile.essai 500 2>&1',
    'adb shell /system/bin/input tap 540 1200',
    'echo "$(git log --grep "Corrige #12")"; adb shell input tap 540 1200',
    './gradlew :app:installGithubEssai',
    # Perdre les sorties de « VeloGo essai » : la retirer, la vider, effacer ses fichiers
    'adb uninstall fr.velogo.mobile.essai',
    'adb -s TELEPHONE-FACTICE uninstall fr.velogo.mobile.essai',
    'adb shell cmd package uninstall -k fr.velogo.mobile.essai',
    'adb shell pm uninstall fr.velogo.mobile.essai fr.velogo.mobile.essai.test',
    'adb shell pm clear fr.velogo.mobile.essai',
    'adb shell pm clear --user 0 fr.velogo.mobile.essai',
    'adb shell "pm clear fr.velogo.mobile.essai"',
    'adb shell run-as fr.velogo.mobile.essai rm -rf files/cartes',
    'adb shell run-as fr.velogo.mobile.essai sh -c "rm databases/sorties.db"',
    'adb shell run-as fr.velogo.mobile.essai mv databases/sorties.db cache/',
    'adb shell run-as fr.velogo.mobile.essai find files -name "*.gpx" -delete',
    'adb shell rm -rf /sdcard/Android/data/fr.velogo.mobile.essai/files/cartes',
    'adb shell /system/bin/rm -rf /sdcard/Android/data/fr.velogo.mobile.essai/files',
    'agent-device uninstall fr.velogo.mobile.essai --platform android',
    'agent-device reinstall fr.velogo.mobile.essai app.apk --platform android',
    'agent-device settings clear-app-state fr.velogo.mobile.essai',
    'npx -y agent-device@0.22.12 uninstall fr.velogo.mobile.essai',
    'adb -s emulator-5554 uninstall fr.velogo.mobile.essai && adb uninstall fr.velogo.mobile.essai',
    'for v in uninstall; do adb $v fr.velogo.mobile.essai; done',
    './gradlew :app:uninstallGithubEssai',
    './gradlew :app:connectedGithubEssaiAndroidTest',
    './gradlew testGithubEssaiUnitTest connectedGithubEssaiAndroidTest',
    './gradlew :app:connectedGithubEssaiA',
    'adb shell run-as fr.velogo.mobile.essai truncate -s 0 databases/sorties.db',
    'adb shell truncate -s 0 /sdcard/Android/data/fr.velogo.mobile.essai/files/cartes/corse.pmtiles',
    # Le même filet que pour VeloGo : quelle que soit l'écriture
    'python3 -c "import subprocess; subprocess.run([\'adb\', \'uninstall\', \'fr.velogo.mobile.essai\'])"',
    "python3 - <<'EOF'\nimport os\nos.system('adb shell pm clear fr.velogo.mobile.essai')\nEOF",
]

PERMISES = [
    'adb devices',
    'adb uninstall fr.velogo.mobile.essai.test',
    'adb -s emulator-5554 uninstall fr.velogo.mobile',
    'adb -s emulator-5554 uninstall fr.velogo.mobile.essai',
    'adb -s emulator-5554 shell pm clear fr.velogo.mobile.essai',
    'adb -e uninstall fr.velogo.app',
    'ANDROID_SERIAL=emulator-5554 ./gradlew connectedAndroidTest',
    'ANDROID_SERIAL=emulator-5554 ./gradlew connectedGithubEssaiAndroidTest',
    'export ANDROID_SERIAL=emulator-5554; ./gradlew connectedCheck',
    './gradlew testGithubEssaiUnitTest lint',
    './gradlew jvmTest :itineraire:test :app:verifyRoborazziGithubEssai lintPlayRelease assembleGithubEssai',
    './gradlew --console=plain :noyau:iosSimulatorArm64Test :noyau:compileAndroidDeviceTest dependencies init check clean',
    'ANDROID_SERIAL=emulator-5554 ./gradlew uGE',
    'python3 -c "import subprocess; subprocess.run([\'adb\', \'uninstall\', \'fr.velogo.mobile.essai.test\'])"',
    'adb shell rm /data/local/tmp/capture.png',
    'adb logcat -c && adb logcat -d',
    'adb shell dumpsys package fr.velogo.app',
    'adb shell am start -n fr.velogo.mobile.essai/.MainActivity',
    'adb push corse /sdcard/Android/data/fr.velogo.mobile.essai/files/corse',
    'adb shell ls -l /sdcard/Android/data/fr.velogo.mobile.essai/files/corse',
    'agent-device open fr.velogo.mobile.essai --platform android',
    'agent-device uninstall fr.velogo.mobile --serial emulator-5554',
    'agent-device uninstall fr.velogo.mobile.essai --serial emulator-5554',
    'fastboot devices',
    'git commit -m "Refuse adb uninstall fr.velogo.app"',
    'grep -rn "adb uninstall" docs',
    'echo "adb uninstall fr.velogo.app"',
    'pip uninstall requests',
    'npm uninstall agent-device',
    'rm -rf build',
    'git commit -m "Demande avant adb uninstall fr.velogo.mobile.essai"',
    'adb shell am force-stop fr.velogo.mobile.essai',
    'adb shell pm list packages | grep fr.velogo.app',
    'adb pull /sdcard/Android/data/fr.velogo.mobile.essai/files/journal.txt .',
    'adb exec-out screencap -p > capture.png',
    'mv capture.png docs/',
    # Lire l'ancienne appli ou la vraie, sans y toucher
    'adb shell pm path fr.velogo.app',
    'adb shell pm list packages fr.velogo.app',
    'adb shell cmd package list packages fr.velogo.app',
    'adb shell pidof fr.velogo.app',
    'adb logcat -d --pid=$(adb shell pidof fr.velogo.app)',
    'P=fr.velogo.app; adb shell dumpsys package $P',
    'adb shell dumpsys package fr.velogo.app | grep versionName',
    # Ouvrir et arrêter la version d'essai, et tout faire sur l'émulateur, restent libres
    'adb shell am start -n fr.velogo.mobile.essai/fr.velogo.mobile.MainActivity',
    'adb shell am instrument -w -e class fr.velogo.mobile.SortieTest fr.velogo.mobile.essai.test/androidx.test.runner.Runner',
    'adb shell dumpsys package fr.velogo.app && adb shell am force-stop fr.velogo.mobile.essai',
    'adb -s emulator-5554 shell am start -n fr.velogo.mobile/.MainActivity',
    'adb -s emulator-5554 shell am force-stop fr.velogo.app',
    'agent-device open fr.velogo.mobile --serial emulator-5554',
    'agent-device open fr.velogo.mobile.essai --relaunch',
    'git commit -m "Refuse adb shell am force-stop fr.velogo.app"',
    'adb shell cmd appops reset fr.velogo.mobile.essai',
    'adb shell dumpsys input',
    'adb shell "dumpsys package fr.velogo.app; am force-stop fr.velogo.mobile.essai"',
    'adb -s emulator-5554 shell "dumpsys window; input tap 540 1200"',
    'adb -s emulator-5554 shell input tap 540 1200',
    'adb -s emulator-5554 install essai.apk',
    'android run --device=emulator-5554 --activity=fr.velogo.mobile/.MainActivity app.apk',
    'android sdk install platform-tools',
    'android docs search "install an app"',
    'android emulator start velogo_a15',
    'adb shell monkey -p fr.velogo.mobile.essai -c android.intent.category.LAUNCHER 1',
    'adb shell monkey -p fr.velogo.mobile.essai -c android.intent.category.LAUNCHER 1 > /dev/null 2>&1',
    "adb -s emulator-5554 shell <<'EOF' > journal.txt\ncmd activity force-stop fr.velogo.mobile\nEOF",
    'adb shell dumpsys package com.android.shell',
    'git commit -m "Protège ; adb uninstall refusé"  # l\'essai',
    'adb -s emulator-5554 shell "wm size; input tap 540 1200"  # ouvre l\'onglet',
    'ligne=${ligne%% #*}; adb -s emulator-5554 shell "wm size; input tap 540 1200"',
    'adb -s emulator-5554 shell "wm size; input tap 1 1"; git commit -m "$(cat <<\'EOF\'\nÉcran de 6,5"\nEOF\n)"',
    '(export ANDROID_SERIAL=emulator-5554 && ./gradlew connectedCheck)',
    'export ANDROID_SERIAL=emulator-5554; BILAN=$(./gradlew connectedCheck)',
    "bash <<'EOF'\nexport ANDROID_SERIAL=emulator-5554\n./gradlew connectedCheck\nEOF",
    'adb shell ps -p "$(adb shell pidof fr.velogo.app)"',
    'adb shell pm dump fr.velogo.app',
    './gradlew :outils:installDist',
    'echo "Version : $(adb shell "dumpsys package fr.velogo.app | grep -E \'(versionName|lastUpdate)\'")"',
    'V=$(adb shell dumpsys package fr.velogo.app | grep versionName); echo "$V"',
    'adb shell "ps -A | grep fr.velogo.app"',
    'adb shell "am force-stop fr.velogo.mobile.essai; dumpsys package fr.velogo.app | grep versionName"',
    'adb shell am force-stop fr.velogo.mobile.essai  # jamais fr.velogo.app',
    'adb shell "getprop ro.product.model; getprop ro.build.version.release"',
    'ANDROID_SERIAL=emulator-5554 ./gradlew installGithubEssai',
    # Un texte pris tel quel par le terminal ne lance rien
    "git commit -m 'Refuse `adb uninstall fr.velogo.app`'",
    "git commit -m \"$(cat <<'EOF'\nRefuse `adb uninstall fr.velogo.app` (et l'arrêt)\nEOF\n)\"",
]

# Chaque mot des listes du script a son essai : en retirer un doit se voir ici
CITE = 'echo "adb uninstall fr.velogo.app"'
REFUSEES += [f'{CITE} | {m}' for m in ('bash', 'zsh', 'dash')] + [f'eval "$({CITE})"']
REFUSEES += [f'adb shell {m} fr.velogo.app grep' for m in 'am appops kill killall monkey pkill run-as settings'.split()]
REFUSEES += [f'agent-device {m} fr.velogo.app grep' for m in ('open', 'close')]
DEMANDEES += [f'android {m}' for m in ('device', 'layout', 'profiler', 'screen')]
PERMISES += [f'{m} "adb uninstall fr.velogo.app"' for m in 'awk cat diff gh head less ls printf rg sed tail wc'.split()]
PERMISES += [f'{m} {CITE}' for m in ('sudo', 'env A=1', 'timeout 5', 'nohup', 'time', 'nice', 'command', 'exec', '!')]
PERMISES += [f'if ls; then {CITE}; else {CITE}; fi', f'for i in 1 2; do {CITE}; done', f'{{ {CITE}; }}']

MCP = [
    (2, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.app', 'platform': 'android'}),
    (2, 'mcp__agent-device__reinstall', {'app': 'fr.velogo.mobile', 'path': 'app.apk'}),
    (2, 'mcp__agent-device__settings', {'setting': 'clear-app-state', 'app': 'fr.velogo.app'}),
    ('accord', 'mcp__agent-device__uninstall', {'app': 'fr.velogo.mobile.essai'}),
    ('accord', 'mcp__agent-device__reinstall', {'app': 'fr.velogo.mobile.essai', 'platform': 'android'}),
    ('accord', 'mcp__agent-device__settings', {'setting': 'clear-app-state', 'app': 'fr.velogo.mobile.essai'}),
    (0, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.mobile.essai', 'serial': 'emulator-5554'}),
    (0, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.mobile.essai.test'}),
    (0, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.app', 'serial': 'emulator-5554'}),
    (0, 'mcp__agent-device__snapshot', {'app': 'fr.velogo.app'}),
    (2, 'mcp__agent-device__open', {'app': 'fr.velogo.app', 'platform': 'android'}),
    (2, 'mcp__agent-device__close', {'app': 'fr.velogo.mobile'}),
    (0, 'mcp__agent-device__open', {'app': 'fr.velogo.mobile.essai'}),
    (0, 'mcp__agent-device__open', {'app': 'fr.velogo.mobile', 'serial': 'emulator-5554'}),
]


NOMS = {0: 'permise', 'accord': "soumise à l'accord de la personne", 2: 'refusée'}


def code(entree):
    """0 : permise, 'accord' : la question est posée à la personne, 2 : refusée."""
    fini = subprocess.run([sys.executable, str(SCRIPT)], input=entree, capture_output=True, text=True)
    if fini.returncode == 0 and fini.stdout:
        reponse = json.loads(fini.stdout)['hookSpecificOutput']
        return 'accord' if reponse['permissionDecision'] == 'ask' and reponse['permissionDecisionReason'] else 'inconnu'
    return fini.returncode


def main():
    cas = [(2, c, json.dumps({'tool_name': 'Bash', 'tool_input': {'command': c}})) for c in REFUSEES]
    cas += [('accord', c, json.dumps({'tool_name': 'Bash', 'tool_input': {'command': c}})) for c in DEMANDEES]
    cas += [(0, c, json.dumps({'tool_name': 'Bash', 'tool_input': {'command': c}})) for c in PERMISES]
    cas += [(attendu, f'{nom} {entree}', json.dumps({'tool_name': nom, 'tool_input': entree})) for attendu, nom, entree in MCP]
    cas += [(2, 'entrée illisible', 'pas du JSON')]
    rates = [(attendu, texte) for attendu, texte, entree in cas if code(entree) != attendu]
    for attendu, texte in rates:
        print(f'ÉCHEC, devait être {NOMS[attendu]} : {texte!r}')
    print(f'{len(cas) - len(rates)} cas réussis sur {len(cas)}')
    return 1 if rates else 0


if __name__ == '__main__':
    sys.exit(main())
