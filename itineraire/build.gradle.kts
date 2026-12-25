import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.kotlin.jvm)
}

// Une seule entrée : « calcule ce trajet ». Changer de moteur sur iPhone ne touchera rien d'autre.
kotlin {
    compilerOptions.jvmTarget = JvmTarget.JVM_17
}

java {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
}

// Le long trajet n'est essayé que si VELOGO_CORSE dit où sont ses données : Gradle refait les tests quand elle change.
tasks.test {
    inputs.property("corse", providers.environmentVariable("VELOGO_CORSE")).optional(true)
}

dependencies {
    api(project(":noyau"))
    implementation(project(":itineraire:brouter"))
    implementation(libs.coroutines.core)
    testImplementation(libs.junit)
    testImplementation(libs.coroutines.test)
}
