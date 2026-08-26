const fs = require("fs");
const path = require("path");

const DEV_CLIENT_PLUGIN = [
  "expo-dev-client",
  {
    launchMode: "most-recent",
  },
];

function withExistingGoogleServicesFile(platformConfig, filename) {
  if (!platformConfig) return platformConfig;
  const filePath = path.resolve(__dirname, filename);
  if (fs.existsSync(filePath)) {
    return { ...platformConfig, googleServicesFile: `./${filename}` };
  }
  const { googleServicesFile, ...rest } = platformConfig;
  return rest;
}

module.exports = ({ config }) => {
  const appEnv = process.env.HOMELLO_APP_ENV || "development";
  const shouldIncludeDevClient = appEnv === "development";
  const plugins = [...(config.plugins || [])];

  if (shouldIncludeDevClient) {
    plugins.push(DEV_CLIENT_PLUGIN);
  }

  return {
    ...config,
    plugins,
    ios: withExistingGoogleServicesFile(config.ios, "GoogleService-Info.plist"),
    android: withExistingGoogleServicesFile(
      config.android,
      "google-services.json",
    ),
  };
};
