const { withPodfile } = require("@expo/config-plugins");

function ensureModularHeaders(podfileContents) {
  if (podfileContents.includes("use_modular_headers!")) {
    return podfileContents;
  }

  const targetLine = "target 'Homello' do";
  if (podfileContents.includes(targetLine)) {
    return podfileContents.replace(
      targetLine,
      `${targetLine}\n  use_modular_headers!`
    );
  }

  return `use_modular_headers!\n${podfileContents}`;
}

module.exports = function withModularHeaders(config) {
  return withPodfile(config, (config) => {
    config.modResults.contents = ensureModularHeaders(config.modResults.contents);
    return config;
  });
};
