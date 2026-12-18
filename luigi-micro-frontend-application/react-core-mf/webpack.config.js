const CopyWebpackPlugin = require('copy-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');

const path = require('path');
module.exports = function (webpackEnv) {
  const isEnvProduction = webpackEnv === 'production';
  return {
    entry: './src/index.js',
    output: {
      publicPath: '/',
      path: isEnvProduction ? path.join(__dirname, '/build') : undefined,
      pathinfo: !isEnvProduction,
      filename: 'static/js/bundle.[name].js',
      // There are also additional JS chunk files if you use code splitting.
      chunkFilename: 'static/js/[name].chunk.js',
      globalObject: 'this'
    },
    plugins: [
      // copy luigi core resources to runtime directory
      new CopyWebpackPlugin({
        patterns: [
          {
            context: 'public',
            to: 'index.html',
            from: 'index.html'
          },
          {
            context: 'public',
            to: 'sampleapp.html',
            from: 'sampleapp.html'
          },
          {
            context: 'public',
            to: 'luigi-config.js',
            from: 'luigi-config.js'
          },
          {
            from: 'node_modules/@luigi-project/core',
            to: './luigi-core'
          }
        ]
      })
    ],
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { targets: 'defaults' }],
                ['@babel/preset-react', { runtime: 'automatic' }]
              ]
            }
          }
        },
        {
          test: /\.(css)$/,
          use: ['style-loader', 'css-loader'],
        },
      ]
    },
    devServer: {
      historyApiFallback: true,
      hot: true,
      port: 3000,
      open: true
    },
    optimization: {
      minimize: true,
      // todo: Remove after renaming luigi core map files
      minimizer: [
        new TerserPlugin({
          exclude: /\.svelte\.map\.js$/
        })
      ]
    },
    devtool: !isEnvProduction ? 'inline-source-map' : false,
    // Change accordingly on prodcuciton
    performance: {
      hints: false,
      maxEntrypointSize: 512000,
      maxAssetSize: 512000
    }
  };
};
