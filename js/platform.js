'use strict';
// Poki SDK hook points. The game works without the SDK; later, call PokiSDK inside these.
const Platform={
  loadingDone(){/* PokiSDK.gameLoadingFinished() */},
  gameplayStart(){/* PokiSDK.gameplayStart() */},
  gameplayStop(){/* PokiSDK.gameplayStop() */},
  async commercialBreak(){/* await PokiSDK.commercialBreak() */}
};
