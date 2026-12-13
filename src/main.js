import Phaser from './lib/phaser.js';
import { Example } from './scenes/shader-scene.js';
import {CONFIG} from "./common/config.js";

/** @type {Phaser.Types.Core.GameConfig} */
const config = {
  scale: { mode: Phaser.Scale.FIT },
  type: Phaser.WEBGL,
  width: CONFIG.GAME_WIDTH,
  height: CONFIG.GAME_HEIGHT,
  backgroundColor: '#1a1e2e',
  parent: 'game-container',
};

const game = new Phaser.Game(config);

game.scene.add('shader_demo', Example);
game.scene.start('shader_demo');
