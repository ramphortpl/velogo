package btools.router;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Ajout de VeloGo (voir README.md) : donne à lire ce que BRouter garde pour son paquet, les consignes et les attributs des voies.
 */
public final class LectureVeloGo {

  private LectureVeloGo() {
  }

  /** Un changement de direction. */
  public static final class Consigne {
    /** Rang du point où il a lieu, dans la trace. */
    public final int rang;
    /** Une des constantes de VoiceHint : 2 pour « tourner à gauche », 13 pour un giratoire… */
    public final int commande;
    /** Numéro de la sortie d'un giratoire ; négatif si l'on y tourne à gauche, 0 ailleurs. */
    public final int sortie;

    private Consigne(VoiceHint consigne) {
      rang = consigne.indexInTrack;
      commande = consigne.cmd;
      sortie = consigne.roundaboutExit;
    }
  }

  /** Les consignes, dans l'ordre du trajet. Le profil doit les demander, avec turnInstructionMode. */
  public static List<Consigne> consignes(OsmTrack trace) {
    if (trace.voiceHints == null) {
      return Collections.emptyList();
    }
    List<Consigne> consignes = new ArrayList<>();
    for (VoiceHint consigne : trace.voiceHints.list) {
      consignes.add(new Consigne(consigne));
    }
    return consignes;
  }

  /** La longueur en mètres, depuis le point précédent. */
  public static int metres(OsmPathElement point) {
    return point.message == null ? 0 : point.message.linkdist;
  }

  /** Les attributs OpenStreetMap de la voie suivie jusqu'à ce point : « highway=residential surface=asphalt », ou null. */
  public static String voie(OsmPathElement point) {
    return point.message == null ? null : point.message.wayKeyValues;
  }
}
