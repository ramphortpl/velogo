pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode = RepositoriesMode.FAIL_ON_PROJECT_REPOS
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
    }
}

rootProject.name = "VeloGo"

include(":noyau") // les calculs, communs avec l'iPhone
include(":donnees") // la base de données, commune avec l'iPhone
include(":itineraire") // « calcule ce trajet »
include(":itineraire:brouter") // le moteur d'itinéraire, copié de BRouter
include(":app") // les écrans et tout ce qui dépend d'Android
