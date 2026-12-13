// Una sola copia de three (spec 04): @react-three/fiber/native hace require('three'), que da three.cjs;
// ese archivo llama a process.emitWarning (no existe en React Native) y además sería una segunda copia
// de three junto a la de nuestros import. Se fuerza la versión ES para todos.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'three') {
    return context.resolveRequest(
      { ...context, isESMImport: true, unstable_conditionNames: ['import', 'react-native'] },
      moduleName,
      platform,
    );
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
