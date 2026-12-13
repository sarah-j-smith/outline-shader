export const ASSET_KEYS = Object.freeze({
  LOGO: 'LOGO',
  MAP: 'MAP',
  PLAYER: 'PLAYER'
});

export const IMAGE_ASSETS = [
  {
    assetKey: ASSET_KEYS.LOGO,
    path: 'assets/images/logo.png',
  },
  {
    assetKey: ASSET_KEYS.PLAYER,
    path: 'assets/images/player.png',
  },
];

export const MAP_ASSETS = [
  {
    assetKey: ASSET_KEYS.MAP,
    path: 'assets/maps/map.json'
  }
]