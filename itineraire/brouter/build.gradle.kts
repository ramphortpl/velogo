plugins {
    `java-library`
}

// Copie de BRouter : voir README.md. Ses avertissements ne sont pas les nôtres.
tasks.withType<JavaCompile>().configureEach {
    options.release = 11
    options.encoding = "UTF-8"
    options.compilerArgs.add("-Xlint:none")
}
