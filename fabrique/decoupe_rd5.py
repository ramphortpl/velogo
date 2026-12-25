#!/usr/bin/env python3
"""Découpe les données d'itinéraire de BRouter en carrés d'un degré.

brouter.de les publie par dalles de 5° (« E5_N40.rd5 »). VeloGo les lit par carrés d'un degré (« dalle-E9_N42.rd5 ») : une région
ne télécharge que ce qui la concerne. Un carré garde le format d'origine ; les 24 autres y sont simplement vides.

  python3 fabrique/decoupe_rd5.py E9_N42 E8_N42 --vers dossier           lit sur brouter.de les seuls morceaux utiles
  python3 fabrique/decoupe_rd5.py E9_N42 --de E5_N40.rd5 --vers dossier  lit une dalle déjà téléchargée
  python3 fabrique/decoupe_rd5.py E9_N42 --zone 9.12,42.28,9.18,42.32 --vers dossier
                                                                         ne garde que ce coin du carré : pour les tests

Le format, lu dans btools.mapaccess.PhysicalFile et OsmFile :
  - 200 octets : pour chacun des 25 carrés, la fin de son bloc (48 bits) et le numéro des données (16 bits) ;
  - les 25 blocs : un index de 32 × 32 positions, puis autant de « micro-caches », un par petite case ;
  - au bout : date, contrôle de l'en-tête, contrôle de l'index de chaque bloc, type d'altitude.
"""
import argparse
import pathlib
import re
import struct
import sys
import urllib.request
import zlib

SITE = 'https://brouter.de/brouter/segments4/'
CASES = 32  # par degré, dans chaque sens
ENTETE, INDEX, PIED = 200, CASES * CASES * 4, 8 + 26 * 4 + 1
FIN = (1 << 48) - 1


def controle(octets):
    """La somme de contrôle de BRouter : le CRC-32 classique, sans son inversion finale."""
    return zlib.crc32(octets) ^ 0xFFFFFFFF


def lit_fichier(chemin):
    def lis(debut, taille):
        with open(chemin, 'rb') as fichier:
            fichier.seek(debut)
            return fichier.read(taille)
    return lis


def lit_en_ligne(adresse):
    def lis(debut, taille):
        demande = urllib.request.Request(adresse, headers={'Range': f'bytes={debut}-{debut + taille - 1}'})
        with urllib.request.urlopen(demande, timeout=60) as reponse:
            if reponse.status != 206:
                raise ValueError(f'{adresse} ne sait pas envoyer un morceau de fichier')
            return reponse.read()
    return lis


def nom(lon, lat):
    return f"{'W' if lon < 0 else 'E'}{abs(lon)}_{'S' if lat < 0 else 'N'}{abs(lat)}"


def lit_nom(texte):
    trouve = re.fullmatch(r'([EW])(\d+)_([NS])(\d+)', texte)
    if not trouve:
        raise ValueError(f'{texte} : un carré s\'écrit comme E9_N42')
    return int(trouve[2]) * (-1 if trouve[1] == 'W' else 1), int(trouve[4]) * (-1 if trouve[3] == 'S' else 1)


def dalle_de(lon, lat):
    """La dalle de 5° qui contient ce carré."""
    return nom(lon - lon % 5, lat - lat % 5)


def garde_la_zone(bloc, lon, lat, zone):
    """Ne garde que les micro-caches qui touchent la zone (ouest, sud, est, nord) ; les autres deviennent vides."""
    ouest, sud, est, nord = zone
    fins = struct.unpack(f'>{CASES * CASES}i', bloc[:INDEX])
    nouvelles, corps, debut = [], b'', INDEX
    for rang, fin in enumerate(fins):
        case_lat, case_lon = divmod(rang, CASES)
        dedans = (lon + case_lon / CASES < est and lon + (case_lon + 1) / CASES > ouest
                  and lat + case_lat / CASES < nord and lat + (case_lat + 1) / CASES > sud)
        corps += bloc[debut:fin] if dedans else b''
        nouvelles.append(INDEX + len(corps))
        debut = fin
    return struct.pack(f'>{CASES * CASES}i', *nouvelles) + corps


def decoupe(lis, lon, lat, zone=None):
    """Le fichier d'un carré d'un degré, ou None s'il n'a aucune donnée (en mer)."""
    entete = lis(0, ENTETE)
    reperes = struct.unpack('>25Q', entete)
    fins, versions = [r & FIN for r in reperes], [r >> 48 for r in reperes]
    pied = lis(fins[24], PIED)
    if struct.unpack('>I', pied[8:12])[0] != controle(entete) ^ 2:
        raise ValueError('en-tête abîmé, ou format inconnu')
    rang = lon % 5 * 5 + lat % 5
    debut = fins[rang - 1] if rang else ENTETE
    if fins[rang] == debut:
        return None
    bloc = lis(debut, fins[rang] - debut)
    if len(bloc) != fins[rang] - debut or struct.unpack('>25I', pied[12:112])[rang] != controle(bloc[:INDEX]):
        raise ValueError(f'carré {nom(lon, lat)} abîmé')
    if zone:
        bloc = garde_la_zone(bloc, lon, lat, zone)
    fin = ENTETE + len(bloc)
    entete = struct.pack('>25Q', *[v << 48 | (fin if i >= rang else ENTETE) for i, v in enumerate(versions)])
    controles = [controle(bloc[:INDEX]) if i == rang else 0 for i in range(25)]
    return entete + bloc + pied[:8] + struct.pack('>26I', controle(entete) ^ 2, *controles) + pied[112:]


def numero(fichier):
    """Le numéro de table des données, à comparer à celui de lookups.dat : (11, 2) pour 11.2."""
    premier, deuxieme = struct.unpack('>2Q', fichier[:16])
    return premier >> 48, deuxieme >> 48


def main():
    lecteur = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    lecteur.add_argument('carres', nargs='+', help='par exemple E9_N42')
    lecteur.add_argument('--vers', type=pathlib.Path, required=True, help='dossier où ranger les carrés')
    lecteur.add_argument('--de', type=pathlib.Path, help='dalle de 5° déjà téléchargée ; sinon, brouter.de')
    lecteur.add_argument('--zone', type=lambda t: tuple(map(float, t.split(','))), help='ouest,sud,est,nord')
    choix = lecteur.parse_args()
    choix.vers.mkdir(parents=True, exist_ok=True)
    for texte in choix.carres:
        lon, lat = lit_nom(texte)
        lis = lit_fichier(choix.de) if choix.de else lit_en_ligne(f'{SITE}{dalle_de(lon, lat)}.rd5')
        fichier = decoupe(lis, lon, lat, choix.zone)
        if fichier is None:
            print(f'{texte} : aucune donnée, rien à écrire')
            continue
        (choix.vers / f'dalle-{nom(lon, lat)}.rd5').write_bytes(fichier)
        print(f'{texte} : {len(fichier) / 1000:.0f} Ko, données {".".join(map(str, numero(fichier)))}')


if __name__ == '__main__':
    sys.exit(main())
