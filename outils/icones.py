#!/usr/bin/env python3
"""Convertit pour Android les icônes Material Symbols des maquettes (docs/maquettes/sources/icones).

  python3 outils/icones.py            refait celles que l'appli a déjà, à leur place
  python3 outils/icones.py map undo   en ajoute à la vraie appli
"""
import pathlib
import re
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
DESSINS = RACINE / 'docs/maquettes/sources/icones'
APPLI = RACINE / 'app/src'
MODELE = '''<?xml version="1.0" encoding="utf-8"?>
<!-- Material Symbols, licence Apache 2.0. Fait par outils/icones.py : ne pas modifier à la main. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="960"
    android:viewportHeight="960">
    <group android:translateY="960">
        <path
            android:fillColor="#FF000000"
            android:pathData="{}" />
    </group>
</vector>
'''


def main():
    nouvelles = {APPLI / 'main/res/drawable' / f"ic_{nom.replace('-', '_')}.xml" for nom in sys.argv[1:]}
    for fichier in sorted({*APPLI.glob('*/res/drawable/ic_*.xml'), *nouvelles}):
        nom = fichier.stem.removeprefix('ic_').replace('_plein', '-plein')
        svg = (DESSINS / f'{nom}.svg').read_text(encoding='utf-8')
        if 'viewBox="0 -960 960 960"' not in svg or svg.count('<path') != 1:
            sys.exit(f'{nom}.svg : dessin inattendu')
        trace = re.search(r' d="([^"]+)"', svg)[1]
        fichier.write_text(MODELE.format(trace), encoding='utf-8')
        print(fichier.relative_to(APPLI))


if __name__ == '__main__':
    main()
