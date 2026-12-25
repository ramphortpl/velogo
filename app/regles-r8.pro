# Le code est public : garder les vrais noms rend un rapport de plantage lisible.
-dontobfuscate

# BRouter crée des classes par leur nom.
-keep class btools.** { *; }
