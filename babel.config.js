module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      // d'autres plugins éventuels ici
      "react-native-reanimated/plugin", // <-- doit être le dernier
    ],
  };
};
