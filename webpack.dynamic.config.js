const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const HtmlInlineScriptWebpackPlugin = require("html-inline-script-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const webpack = require("webpack");
const { languages, versions } = require("./playable.config.js");

const babelInclude = [
  path.resolve(__dirname, "src"),
  path.resolve(__dirname, "builder"),
  path.resolve(__dirname, "node_modules/react"),
  path.resolve(__dirname, "node_modules/react-dom"),
  path.resolve(__dirname, "node_modules/scheduler"),
];

const projectName = path.basename(__dirname);
const baseName = projectName.replace(/_v1$/, ""); // 26Q1_playable_ad_notif_collage
const buildDir = "dist";

/**
 * Збірка по версіях × мовах.
 * dist/applovin/<lang>/: усі версії в одній папці мови; версія в імені файла.
 * en → <base>_<version>.html, інші → <base>_<version>_<lang>.html
 *
 * output.clean: false — кілька конфігів пишуть у ту саму папку; dist чиститься перед build у package.json.
 */
const common = {
  entry: path.resolve(__dirname, "src", "index.jsx"),
  resolve: { extensions: [".js", ".jsx"] },
  module: {
    rules: [
      {
        test: /\.(js|jsx|mjs)$/,
        include: babelInclude,
        use: {
          loader: "babel-loader",
          options: { cacheDirectory: true },
        },
      },
      { test: /\.css$/, use: ["style-loader", "css-loader"] },
      {
        test: /\.scss$/,
        use: ["style-loader", "css-loader", "sass-loader"],
      },
      {
        test: /\.(png|jpe?g|gif|svg|webp|woff2?|eot|ttf|otf)$/i,
        type: "asset/inline",
      },
    ],
  },
  mode: "production",
  devtool: false,
  optimization: {
    minimizer: [
      new TerserPlugin({
        extractComments: false,
        terserOptions: {
          ecma: 5,
          safari10: true,
        },
      }),
    ],
  },
  performance: { hints: false },
};

const configs = [];
for (const version of versions) {
  for (const language of languages) {
    configs.push({
      ...common,
      output: {
        path: path.resolve(__dirname, buildDir, "applovin", language),
        filename: "bundle.js",
        publicPath: "",
        clean: false,
      },
      plugins: [
        new HtmlWebpackPlugin({
          template: path.resolve(__dirname, "public", "index.html"),
          inject: "body",
          filename:
            language === "en"
              ? `${baseName}_${version}.html`
              : `${baseName}_${version}_${language}.html`,
        }),
        new HtmlInlineScriptWebpackPlugin({ scriptMatchPattern: [/bundle\.js$/] }),
        new webpack.DefinePlugin({
          language: JSON.stringify(language),
          version: JSON.stringify(version),
          buildVersion: JSON.stringify(process.env.BUILD_NETWORK || "applovin"),
        }),
      ],
    });
  }
}

module.exports = configs;
