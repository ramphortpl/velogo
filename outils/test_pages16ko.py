#!/usr/bin/env python3
"""Essai de pages16ko.py, sur de petites applis inventées : python3 outils/test_pages16ko.py"""
import pathlib
import struct
import subprocess
import sys
import tempfile
import unittest
import zipfile

OUTIL = pathlib.Path(__file__).with_name('pages16ko.py')


def bibliotheque(alignement, bits=64):
    """Une bibliothèque réduite à ses en-têtes : une note, puis un morceau à charger, posé à cet alignement."""
    if bits == 64:
        entete = b'\x7fELF' + bytes([2, 1, 1]) + bytes(9) + struct.pack('<HHIQQQIHHHHHH', 3, 183, 1, 0, 64, 0, 0, 64, 56, 2, 0, 0, 0)
        note = struct.pack('<IIQQQQQQ', 4, 4, 0, 0, 0, 0, 0, 4)
        charge = struct.pack('<IIQQQQQQ', 1, 5, 0, 0, 0, 176, 176, alignement)
    else:
        entete = b'\x7fELF' + bytes([1, 1, 1]) + bytes(9) + struct.pack('<HHIIIIIHHHHHH', 3, 40, 1, 0, 52, 0, 0, 52, 32, 2, 0, 0, 0)
        note = struct.pack('<IIIIIIII', 4, 0, 0, 0, 0, 0, 4, 4)
        charge = struct.pack('<IIIIIIII', 1, 0, 0, 0, 116, 116, 5, alignement)
    return entete + note + charge


class Pages16KoTest(unittest.TestCase):
    def controle(self, *fichiers, decalage=None):
        """Range ces fichiers dans une appli. decalage : où commence le premier, qui n'est alors pas compressé."""
        with tempfile.TemporaryDirectory() as dossier:
            appli = pathlib.Path(dossier) / 'appli.apk'
            with zipfile.ZipFile(appli, 'w', zipfile.ZIP_DEFLATED) as zip_:
                for nom, contenu in fichiers:
                    info = zipfile.ZipInfo(nom)
                    info.compress_type = zipfile.ZIP_DEFLATED if decalage is None else zipfile.ZIP_STORED
                    if decalage is not None:
                        info.extra = bytes(decalage - 30 - len(nom))
                    zip_.writestr(info, contenu)
            return subprocess.run([sys.executable, str(OUTIL), str(appli)], capture_output=True, text=True)

    def test_une_bibliotheque_prete(self):
        fini = self.controle(('lib/arm64-v8a/liba.so', bibliotheque(16384)), ('base/lib/x86_64/liba.so', bibliotheque(65536)))
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn('2 bibliothèques', fini.stdout)

    def test_une_bibliotheque_faite_pour_4_ko(self):
        fini = self.controle(('lib/arm64-v8a/liba.so', bibliotheque(16384)), ('lib/arm64-v8a/libvieille.so', bibliotheque(4096)))
        self.assertEqual(fini.returncode, 1)
        self.assertIn('libvieille.so', fini.stderr)
        self.assertNotIn('liba.so', fini.stderr)

    def test_les_telephones_32_bits_ne_sont_pas_concernes(self):
        fini = self.controle(('lib/armeabi-v7a/liba.so', bibliotheque(4096, bits=32)), ('lib/arm64-v8a/liba.so', bibliotheque(16384)))
        self.assertEqual(fini.returncode, 0, fini.stderr)
        self.assertIn('1 bibliothèque ', fini.stdout)

    def test_une_bibliotheque_non_compressee_commence_au_debut_d_une_page(self):
        self.assertEqual(self.controle(('lib/arm64-v8a/liba.so', bibliotheque(16384)), decalage=16384).returncode, 0)
        fini = self.controle(('lib/arm64-v8a/liba.so', bibliotheque(16384)), decalage=4096)
        self.assertEqual(fini.returncode, 1)
        self.assertIn('liba.so', fini.stderr)

    def test_une_appli_sans_bibliotheque_ne_prouve_rien(self):
        fini = self.controle(('classes.dex', b'dex'))
        self.assertEqual(fini.returncode, 1)
        self.assertIn('aucune', fini.stderr)

    def test_un_fichier_so_qui_n_en_est_pas_un(self):
        fini = self.controle(('lib/arm64-v8a/liba.so', b'autre chose'))
        self.assertEqual(fini.returncode, 1)
        self.assertIn('liba.so', fini.stderr)


if __name__ == '__main__':
    unittest.main()
