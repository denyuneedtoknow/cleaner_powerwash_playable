module.exports = {
  presets: [
    [
      "@babel/preset-env",
      {
        // Playable WebView (iOS/Android): без сирого сучасного синтаксису з node_modules
        targets: {
          ios: "12",
          safari: "12",
          chrome: "64",
          android: "64",
        },
        bugfixes: true,
      },
    ],
    [
      "@babel/preset-react",
      {
        runtime: "automatic",
      },
    ],
  ],
};
