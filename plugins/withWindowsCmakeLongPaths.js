const { withAppBuildGradle } = require("@expo/config-plugins");

const BEGIN = "// BEGIN windows-cmake-long-paths";
const END = "// END windows-cmake-long-paths";

const GRADLE_SNIPPET = `
        ${BEGIN}
        // Android SDK CMake 3.22 ships Ninja 1.10, which fails on Windows paths > 260 chars
        // (react-native-keyboard-controller codegen object files). Use a long-path-aware Ninja.
        externalNativeBuild {
            cmake {
                def ninjaDir = new File(rootDir, "ninja")
                def ninjaExe = new File(ninjaDir, "ninja.exe")
                if (!ninjaExe.exists()) {
                    ninjaDir.mkdirs()
                    def ninjaZip = new File(ninjaDir, "ninja-win.zip")
                    ant.get(src: "https://github.com/ninja-build/ninja/releases/download/v1.13.2/ninja-win.zip", dest: ninjaZip)
                    ant.unzip(src: ninjaZip, dest: ninjaDir)
                    ninjaZip.delete()
                }
                def ninjaPath = ninjaExe.absolutePath.replace("\\\\", "/")
                arguments "-DCMAKE_MAKE_PROGRAM=\${ninjaPath}", "-DCMAKE_OBJECT_PATH_MAX=1024"
            }
        }
        ${END}
`;

function replaceMarkedBlock(contents) {
  const startIdx = contents.indexOf(BEGIN);
  const endIdx = contents.indexOf(END);
  if (startIdx === -1 || endIdx === -1) {
    return null;
  }
  const endAt = endIdx + END.length;
  return contents.slice(0, startIdx) + GRADLE_SNIPPET.trim() + contents.slice(endAt);
}

function stripLegacyObjectPathMaxBlock(contents) {
  return contents.replace(
    /\s*\/\/ Keep Ninja object paths under Windows MAX_PATH \(260\)\.\s*externalNativeBuild \{\s*cmake \{\s*arguments "-DCMAKE_OBJECT_PATH_MAX=240"\s*\}\s*\}/m,
    "",
  );
}

function applySnippet(contents) {
  const replaced = replaceMarkedBlock(contents);
  if (replaced) {
    return replaced;
  }

  const next = stripLegacyObjectPathMaxBlock(contents);
  if (!next.includes("defaultConfig {")) {
    return next;
  }

  return next.replace(/defaultConfig \{/, `defaultConfig {${GRADLE_SNIPPET}`);
}

module.exports = function withWindowsCmakeLongPaths(config) {
  return withAppBuildGradle(config, (config) => {
    if (config.modResults.language !== "groovy") {
      return config;
    }
    config.modResults.contents = applySnippet(config.modResults.contents);
    return config;
  });
};
