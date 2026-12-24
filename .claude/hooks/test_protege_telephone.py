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
]

PERMISES = [
    'adb devices',
    'adb install -r app-github-essai.apk',
    'adb uninstall fr.velogo.mobile.essai',
    'adb uninstall fr.velogo.mobile.essai.test',
    'adb shell pm clear fr.velogo.mobile.essai',
    'adb shell "pm clear fr.velogo.mobile.essai"',
    'adb -s emulator-5554 uninstall fr.velogo.mobile',
    'adb -e uninstall fr.velogo.app',
    'ANDROID_SERIAL=emulator-5554 ./gradlew connectedAndroidTest',
    'export ANDROID_SERIAL=emulator-5554; ./gradlew connectedCheck',
    './gradlew :app:connectedGithubEssaiAndroidTest',
    './gradlew :app:uninstallGithubEssai',
    './gradlew testGithubEssaiUnitTest lint',
    'adb shell rm /data/local/tmp/capture.png',
    'adb shell run-as fr.velogo.mobile.essai rm -rf files/cartes',
    'adb shell rm -rf /sdcard/Android/data/fr.velogo.mobile.essai/files/cartes',
    'adb shell input swipe 500 1500 500 500 400',
    'adb logcat -c && adb logcat -d',
    'adb shell dumpsys package fr.velogo.app',
    'adb shell am start -n fr.velogo.mobile.essai/.MainActivity',
    'agent-device open fr.velogo.mobile.essai --platform android',
    'agent-device reinstall fr.velogo.mobile.essai app.apk --platform android',
    'agent-device settings clear-app-state fr.velogo.mobile.essai',
    'agent-device uninstall fr.velogo.mobile --serial emulator-5554',
    'fastboot devices',
    'git commit -m "Refuse adb uninstall fr.velogo.app"',
    'grep -rn "adb uninstall" docs',
    'echo "adb uninstall fr.velogo.app"',
    'pip uninstall requests',
    'npm uninstall agent-device',
    'rm -rf build',
    'adb shell pm clear --user 0 fr.velogo.mobile.essai',
    'adb shell am force-stop fr.velogo.mobile.essai',
    'adb shell pm list packages | grep fr.velogo.app',
    'adb pull /sdcard/Android/data/fr.velogo.mobile.essai/files/journal.txt .',
    'adb exec-out screencap -p > capture.png',
    'mv capture.png docs/',
]

MCP = [
    (2, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.app', 'platform': 'android'}),
    (2, 'mcp__agent-device__reinstall', {'app': 'fr.velogo.mobile', 'path': 'app.apk'}),
    (2, 'mcp__agent-device__settings', {'setting': 'clear-app-state', 'app': 'fr.velogo.app'}),
    (0, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.mobile.essai'}),
    (0, 'mcp__agent-device__uninstall', {'app': 'fr.velogo.app', 'serial': 'emulator-5554'}),
    (0, 'mcp__agent-device__snapshot', {'app': 'fr.velogo.app'}),
]


def code(entree):
    return subprocess.run([sys.executable, str(SCRIPT)], input=entree, capture_output=True, text=True).returncode


def main():
    cas = [(2, c, json.dumps({'tool_name': 'Bash', 'tool_input': {'command': c}})) for c in REFUSEES]
    cas += [(0, c, json.dumps({'tool_name': 'Bash', 'tool_input': {'command': c}})) for c in PERMISES]
    cas += [(attendu, f'{nom} {entree}', json.dumps({'tool_name': nom, 'tool_input': entree})) for attendu, nom, entree in MCP]
    cas += [(2, 'entrée illisible', 'pas du JSON')]
    rates = [(attendu, texte) for attendu, texte, entree in cas if code(entree) != attendu]
    for attendu, texte in rates:
        print(f"ÉCHEC, devait être {'refusée' if attendu else 'permise'} : {texte!r}")
    print(f'{len(cas) - len(rates)} cas réussis sur {len(cas)}')
    return 1 if rates else 0


if __name__ == '__main__':
    sys.exit(main())
