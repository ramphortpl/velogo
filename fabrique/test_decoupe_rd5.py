#!/usr/bin/env python3
"""Essai de la découpe sur une dalle inventée. À lancer après une modification : python3 fabrique/test_decoupe_rd5.py"""
import struct
import unittest

import decoupe_rd5 as d


def dalle(blocs, versions=(11, 2)):
    """Une dalle de 5° avec ces blocs : {rang du carré: {rang de la case: octets}}."""
    corps, fins, controles = b'', [], []
    for rang in range(25):
        if rang in blocs:
            caches, positions = b'', []
            for case in range(d.CASES ** 2):
                caches += blocs[rang].get(case, b'')
                positions.append(d.INDEX + len(caches))
            index = struct.pack(f'>{d.CASES ** 2}i', *positions)
            corps += index + caches
        controles.append(d.controle(index) if rang in blocs else 0)
        fins.append(d.ENTETE + len(corps))
    entete = struct.pack('>25Q', *[(versions[1] if i == 1 else versions[0]) << 48 | fin for i, fin in enumerate(fins)])
    return entete + corps + struct.pack('>q26I', 1234, d.controle(entete) ^ 2, *controles) + b'\x03'


def lit(octets):
    return lambda debut, taille: octets[debut:debut + taille]


class Decoupe(unittest.TestCase):
    def setUp(self):
        # Le carré E9_N42 a le rang 22 ; ses cases 0 (coin sud-ouest) et 1023 (coin nord-est) sont remplies.
        self.dalle = dalle({5: {3: b'ailleurs'}, 22: {0: b'sud-ouest', 1023: b'nord-est'}})

    def test_un_carre_seul(self):
        carre = d.decoupe(lit(self.dalle), 9, 42)
        self.assertEqual(carre, dalle({22: {0: b'sud-ouest', 1023: b'nord-est'}}))
        self.assertEqual(d.numero(carre), (11, 2))

    def test_un_carre_redecoupe_reste_le_meme(self):
        carre = d.decoupe(lit(self.dalle), 9, 42)
        self.assertEqual(d.decoupe(lit(carre), 9, 42), carre)

    def test_un_coin_du_carre(self):
        carre = d.decoupe(lit(self.dalle), 9, 42, zone=(9.0, 42.0, 9.01, 42.01))
        self.assertEqual(carre, dalle({22: {0: b'sud-ouest'}}))

    def test_en_mer(self):
        self.assertIsNone(d.decoupe(lit(self.dalle), 7, 41))

    def test_fichier_abime(self):
        debut_du_carre = self.dalle.index(b'ailleurs') + len(b'ailleurs')
        for rang in (1, debut_du_carre):  # dans l'en-tête, puis dans l'index du carré
            abimee = bytearray(self.dalle)
            abimee[rang] ^= 0xFF
            with self.assertRaises(ValueError):
                d.decoupe(lit(bytes(abimee)), 9, 42)

    def test_noms(self):
        self.assertEqual((d.dalle_de(9, 42), d.dalle_de(-1, 47), d.dalle_de(-5, 48)), ('E5_N40', 'W5_N45', 'W5_N45'))
        self.assertEqual((d.lit_nom('W5_N48'), d.nom(-5, 48)), ((-5, 48), 'W5_N48'))


if __name__ == '__main__':
    unittest.main()
