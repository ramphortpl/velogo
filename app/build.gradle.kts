import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.roborazzi)
}

// Le numéro de la version : celui de la fabrication sur GitHub ; sur l'ordinateur, le nombre d'envois du dépôt. Il ne doit jamais
// baisser : Android refuserait la mise à jour, et il faudrait désinstaller « VeloGo essai », avec ses sorties.
val numero = providers.environmentVariable("GITHUB_RUN_NUMBER")
    .orElse(providers.exec { commandLine("git", "rev-list", "--count", "HEAD") }.standardOutput.asText)
    .map { it.trim().toInt() }

android {
    namespace = "fr.velogo.mobile"
    compileSdk {
        version = release(37) { minorApiLevel = 1 }
    }

    defaultConfig {
        applicationId = "fr.velogo.mobile"
        minSdk = 26
        targetSdk = 37
        versionCode = numero.get()
        versionName = "0.2.${numero.get()}" // le mineur suit les jalons
    }

    flavorDimensions += "distribution"
    productFlavors {
        create("github") { dimension = "distribution" }
        create("play") { dimension = "distribution" }
    }

    buildTypes {
        // La vraie appli. Seul GitHub la signe : ici, elle sort sans signature.
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "regles-r8.pro")
        }
        // « VeloGo essai », à côté de la vraie sur le téléphone : la même, signée par cet ordinateur.
        create("essai") {
            initWith(getByName("release"))
            applicationIdSuffix = ".essai"
            versionNameSuffix = "-essai"
            signingConfig = signingConfigs.getByName("debug")
            matchingFallbacks += "release"
        }
    }
    testBuildType = "essai"

    // Le petit morceau de Corte, dans « VeloGo essai » seulement.
    sourceSets.getByName("essai").assets.directories.add(rootDir.resolve("fabrique/corte").path)

    buildFeatures.compose = true

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    androidResources.localeFilters += "fr"

    testOptions.unitTests {
        isIncludeAndroidResources = true
        all {
            it.maxHeapSize = "2g"
            it.maxParallelForks = 3
            it.systemProperty("robolectric.pixelCopyRenderMode", "hardware") // les images de Roborazzi
            it.systemProperty("robolectric.windowManager.useRequestedSize", "true") // une fenêtre a sa vraie largeur
        }
    }

    lint {
        warningsAsErrors = true
        // Les versions sont choisies dans docs/PLAN.md : une nouvelle sortie ne doit pas arrêter la fabrication.
        disable += listOf("GradleDependency", "NewerVersionAvailable", "AndroidGradlePluginVersion")
        // À retirer avec l'icône provisoire, quand docs/logo aura les deux images.
        disable += "MonochromeLauncherIcon"
    }
}

androidComponents {
    // L'APK se télécharge depuis GitHub : ses bibliothèques y sont compressées. Google Play compresse lui-même ce qu'il envoie.
    onVariants(selector().withFlavor("distribution" to "github")) { it.packaging.jniLibs.useLegacyPackaging = true }
    // Deux types suffisent : la vraie appli et l'essai.
    beforeVariants(selector().withBuildType("debug")) { it.enable = false }
    // Le code des deux distributions est le même : le tester une fois suffit. Un écran qui diffère prend la distribution en paramètre.
    // Au jalon 3, leurs autorisations ne seront plus les mêmes (PARITE 2.1) : AutorisationsTest devra lire aussi celles de « play ».
    beforeVariants(selector().withFlavor("distribution" to "play")) { it.hostTests.values.forEach { tests -> tests.enable = false } }
}

kotlin.compilerOptions.jvmTarget = JvmTarget.JVM_17

dependencies {
    implementation(project(":itineraire"))
    implementation(project(":noyau"))

    implementation(platform(libs.compose.bom))
    implementation(libs.activity.compose)
    implementation(libs.compose.foundation)
    implementation(libs.compose.material3)
    implementation(libs.compose.ui)
    implementation(libs.lifecycle.viewmodel.navigation3)
    implementation(libs.navigation3.runtime)
    implementation(libs.navigation3.ui)
    implementation(libs.serialization.core)
    implementation(libs.splashscreen)

    testImplementation(platform(libs.compose.bom))
    testImplementation(libs.compose.ui.test)
    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    testImplementation(libs.roborazzi)
}
