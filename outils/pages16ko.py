#!/usr/bin/env python3
"""Vérifie que les bibliothèques natives d'une appli marchent sur les téléphones à pages mémoire de 16 Ko, comme Google l'exige.

  python3 outils/pages16ko.py appli.apk appli.aab

L'en-tête de chaque bibliothèque 64 bits doit demander des morceaux alignés sur 16 Ko. Une bibliothèque rangée sans compression
doit aussi commencer au début d'une page : Android la lit alors sans la copier.
"""
import re
import struct
import sys
import zipfile

PAGE = 16384
BIBLIOTHEQUE = re.compile(r'(?:.*/)?lib/(arm64-v8a|x86_64)/[^/]+\.so')
A_CHARGER = 1  # PT_LOAD : un morceau de la bibliothèque qu'Android met en mémoire


def alignements(so):
    """L'alignement de chaque morceau à charger, lu dans l'en-tête ELF."""
    if so[:6] != b'\x7fELF\x02\x01':
        raise ValueError("ce n'est pas une bibliothèque 64 bits")
    table, taille, nombre = struct.unpack_from('<Q', so, 32)[0], *struct.unpack_from('<HH', so, 54)
    morceaux = [struct.unpack_from('<IIQQQQQQ', so, table + i * taille) for i in range(nombre)]
    return [m[7] for m in morceaux if m[0] == A_CHARGER]


def debut(appli, info):
    """Où commence le contenu d'un fichier rangé dans l'appli, après son en-tête."""
    appli.fp.seek(info.header_offset + 26)
    nom, plus = struct.unpack('<HH', appli.fp.read(4))
    return info.header_offset + 30 + nom + plus


def controle(chemin):
    """Les défauts trouvés, et le nombre de bibliothèques lues."""
    defauts, lues = [], 0
    with zipfile.ZipFile(chemin) as appli:
        for info in appli.infolist():
            if not BIBLIOTHEQUE.fullmatch(info.filename):
                continue
            lues += 1
            try:
                trouves = alignements(appli.read(info))
            except (ValueError, struct.error) as erreur:
                defauts.append(f'{info.filename} : illisible ({erreur})')
                continue
            if not trouves or any(a < PAGE or a % PAGE for a in trouves):
                defauts.append(f'{info.filename} : alignée sur {min(trouves, default=0)} octets, il en faut {PAGE}')
            elif info.compress_type == zipfile.ZIP_STORED and debut(appli, info) % PAGE:
                defauts.append(f"{info.filename} : non compressée, et pas au début d'une page")
    return defauts or ([] if lues else ['aucune bibliothèque native : rien à vérifier, est-ce le bon fichier ?']), lues


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    bon = True
    for chemin in sys.argv[1:]:
        defauts, lues = controle(chemin)
        for defaut in defauts:
            print(f'{chemin} : {defaut}', file=sys.stderr)
        if not defauts:
            print(f"{chemin} : {lues} bibliothèque{'s' if lues > 1 else ''} 64 bits, pages de 16 Ko : bon")
        bon = bon and not defauts
    return 0 if bon else 1


if __name__ == '__main__':
    sys.exit(main())
