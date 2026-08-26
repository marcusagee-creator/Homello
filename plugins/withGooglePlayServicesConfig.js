const { withProjectBuildGradle } = require("@expo/config-plugins");

const withGooglePlayServicesConfig = (config) => {
  console.log("[withGooglePlayServicesConfig] Applying Android build.gradle fixes...");
  return withProjectBuildGradle(config, (config) => {
    if (config.modResults.language === "groovy") {
      console.log("[withGooglePlayServicesConfig] Updating Groovy build.gradle...");
      config.modResults.contents = updateBuildGradle(config.modResults.contents);
    } else {
      console.warn(`[withGooglePlayServicesConfig] Unsupported build.gradle language: ${config.modResults.language}`);
    }
    return config;
  });
};

function updateBuildGradle(buildGradle) {
  const startMarker = "// homello-google-auth-fix-start";
  const endMarker = "// homello-google-auth-fix-end";

  if (!buildGradle.includes("allprojects {")) {
    console.error("[withGooglePlayServicesConfig] Could not find allprojects block in build.gradle");
    return buildGradle;
  }

  console.log("[withGooglePlayServicesConfig] Injecting resolutionStrategy for play-services-auth:21.2.0");
  const resolutionStrategy = `
    ${startMarker}
    configurations.all {
        resolutionStrategy {
            // Force stable version of Google Play Services Auth to fix D8 bytecode corruption in 21.5.0
            force 'com.google.android.gms:play-services-auth:21.2.0'
            // Force stable androidx.core versions to maintain compatibility with compileSdk 35
            // Version 1.17.0+ requires compileSdk 36, which triggers AAPT2 color resource crashes in this environment
            force 'androidx.core:core:1.15.0'
            force 'androidx.core:core-ktx:1.15.0'
        }
    }
    ${endMarker}
`;

  const existingBlock = new RegExp(
    `${startMarker}[\\s\\S]*?${endMarker}`,
    "m"
  );

  if (existingBlock.test(buildGradle)) {
    console.log("[withGooglePlayServicesConfig] Updating existing fix block...");
    return buildGradle.replace(existingBlock, resolutionStrategy.trimEnd());
  }

  console.log("[withGooglePlayServicesConfig] Creating new fix block...");
  return buildGradle.replace(
    "allprojects {",
    `allprojects {${resolutionStrategy}`
  );
}

module.exports = withGooglePlayServicesConfig;
