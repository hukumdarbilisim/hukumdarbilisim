const { withAppBuildGradle } = require("@expo/config-plugins");

/** Point the release build at the gitignored upload key in .signing/. */
function withReleaseSigning(config) {
  return withAppBuildGradle(config, (config) => {
    let src = config.modResults.contents;
    if (src.includes("signingConfigs.cataRelease") || src.includes("cataRelease {")) {
      return config;
    }
    const block = `
        cataRelease {
            def propsFile = rootProject.file("../.signing/keystore.properties")
            if (!propsFile.exists()) {
                throw new GradleException("Missing .signing/keystore.properties for the Cata Katalog upload key")
            }
            def props = new Properties()
            propsFile.withInputStream { props.load(it) }
            storeFile rootProject.file("../.signing/" + props.getProperty("storeFile"))
            storePassword props.getProperty("storePassword")
            keyAlias props.getProperty("keyAlias")
            keyPassword props.getProperty("keyPassword")
        }
`;
    src = src.replace("signingConfigs {\n        debug {", "signingConfigs {" + block + "\n        debug {");
    src = src.replace(
      `release {
            // Caution! In production, you need to generate your own keystore file.
            // see https://reactnative.dev/docs/signed-apk-android.
            signingConfig signingConfigs.debug`,
      `release {
            signingConfig signingConfigs.cataRelease`
    );
    if (!src.includes("signingConfigs.cataRelease")) {
      throw new Error("Could not attach the Cata Katalog release signing config");
    }
    config.modResults.contents = src;
    return config;
  });
}

module.exports = withReleaseSigning;
