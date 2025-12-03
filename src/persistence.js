// Stub temporário para manter compatibilidade com o código legado
// O App.vue agora usa localStorage diretamente, mas os repositories antigos
// ainda importam este arquivo.

const db = {
  defaults: () => db,
  write: () => db,
  get: () => ({ value: () => [] }), // Retorna array vazio para evitar erros de iteração
  set: () => db,
  find: () => ({ assign: () => db, write: () => db }),
  remove: () => ({ write: () => db }),
  push: () => ({ write: () => db }),
  _: { mixin: () => { } }
};

module.exports = {
  db
};
