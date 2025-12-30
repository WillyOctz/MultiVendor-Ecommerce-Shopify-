const { NxAppWebpackPlugin } = require('@nx/webpack/app-plugin');
const { join, resolve } = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  output: {
    path: join(__dirname, 'dist'),
  },
  plugins: [
    new NxAppWebpackPlugin({
      target: 'node',
      compiler: 'tsc',
      main: './src/main.ts',
      tsConfig: './tsconfig.app.json',
      optimization: false,
      outputHashing: 'none',
      generatePackageJson: true,
      assets: [ 
        {
          glob: '**/*',
          input: './src/assets',
          output: './assets'
        }
      ]
    }),
    new CopyPlugin({
      patterns: [
        { 
          from: 'src/assets/swagger-output.json',
          to: 'assets/swagger-output.json' 
        }
      ],
    }),
  ],
};