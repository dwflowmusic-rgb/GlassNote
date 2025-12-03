const crypto = require('crypto');

/**
 * O md4 algorithm não é mais suportado no OpenSSL 3.0+.
 * Esta configuração é necessária para compatibilidade com Node.js 22 e projetos antigos.
 */
const crypto_orig_createHash = crypto.createHash;
crypto.createHash = algorithm => crypto_orig_createHash(algorithm == 'md4' ? 'sha256' : algorithm);

module.exports = {
  css: {
    loaderOptions: {
      css: {
        // options here will be passed to css-loader
      },
      less: {
        javascriptEnabled: true
      }
    }
  },
  configureWebpack: {
  },
  pluginOptions: {
    electronBuilder: {}
  }
};
