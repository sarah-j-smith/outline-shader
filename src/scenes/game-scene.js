import Phaser from '../lib/phaser.js';
import { SCENE_KEYS } from '../common/scene-keys.js';
import {ASSET_KEYS, MAP_ASSETS} from '../common/assets.js';
import NavMesh from "../navmesh/index.js";
import {NavRect} from "../navmesh/navrect.js";

export class GameScene extends Phaser.Scene {

  /** @type {NavMesh} */
  #nav;

  /** @type {Phaser.GameObjects.Sprite} */
  #player;

  /** @type {Phaser.GameObjects.PathFollower} */
  #pathFollower;

  #navDebug = false;

  #graphics;

  #text;

  /** @type {Phaser.Tweens.Tween} */
  #playerOscillate;

  /** @type {NavRect[]} */
  #navRects;

  constructor() {
    super({
      key: SCENE_KEYS.GAME_SCENE,
    });
    this.#navRects = [];
  }

  /**
   * @public
   * Tied to the Phaser Scene lifecycle. Will run one time after the PRELOAD
   * logic is finished. Runs each time the Phaser Scene restarts.
   * @returns {void}
   */
  create() {
    // show image we loaded in the preload scene
    const width = this.scale.width / 8;
    const height = this.scale.height / 8;
    this.add.image(this.scale.width / 2, this.scale.height / 2, ASSET_KEYS.LOGO);

    // The easy way to make a nav mesh is to position rects with Tiled, in an object layer
    const map = this.add.tilemap(ASSET_KEYS.MAP);
    this.#navRects = /** @type {NavRect[]} */ map.createFromObjects('nav',
        { type: 'NavRect', ignoreTileset: true, classType: NavRect });
    const polyPoints = this.#navRects.map(n => n.asPolygon());
    this.#nav = new NavMesh(polyPoints);

    this.#player = this.add.sprite(30, 30, ASSET_KEYS.PLAYER);

    this.input.on('pointerdown', this.handleClick, this);

    this.#text = this.add.text(this.scale.width / 2, 20, "space: debug-on - click near edges to navigate", { fontFamily: 'Arial', fontSize: 10, color: "#aaffaa", strokeThickness: 2, stroke: "#000000" });
    this.#text.setOrigin(0.5);

    this.input.keyboard.on('keydown-SPACE', (event) => {
      if (this.#navDebug) {
        this.#graphics?.clear();
        this.#navDebug = false;
      } else {
        this.#navDebug = true;
        this.drawDebug();
      }
    });
  }

  drawDebug() {
    this.#graphics?.clear();
    /** @type {Phaser.GameObjects.Graphics} */
    const g= this.#graphics ?? this.add.graphics({
        fillStyle: { alpha: 0.2, color: 0x3333ff },
        lineStyle: { alpha: 0.8, color: 0x3333ff },
      });
    for (const rect of this.#navRects) {
      g.fillRectShape(rect.toPhaserRect());
      g.strokeRect(rect.x, rect.y, rect.width, rect.height);
    }
    this.#graphics = g;
  }

  handleClick(pointer) {
    if (this.#nav.isPointInMesh(pointer)) {
      const puck = this.#player ?? this.#pathFollower;
      const path = this.#nav.findPath(puck, pointer);
      const pathToFollow = this.createFollowPath(path, puck.x, puck.y, pointer.x, pointer.y);
      if (this.#graphics && this.#navDebug) {
        this.#graphics.lineStyle (2, 0xffcccc, 0xffffff);
        pathToFollow?.draw(this.#graphics);
      }
      const followConfig = {
        duration: pathToFollow.getLength() * 8,
        onComplete: () => {
          this.#playerOscillate?.stop();
          this.#playerOscillate?.destroy();
          this.#pathFollower.setRotation(0);
        }
      };
      if (pathToFollow) {
        if (this.#pathFollower) {
          this.#pathFollower.setPath(pathToFollow, followConfig);
        } else {
          this.#pathFollower = this.add.follower(pathToFollow, 0, 0, ASSET_KEYS.PLAYER);
          this.#player?.destroy();
          this.#player = undefined;
          this.#pathFollower.startFollow(followConfig);
        }
      }
      this.#playerOscillate = this.tweens.add({
        targets: this.#pathFollower,
        angle: { from: -45, to: 45 },
        duration: 800,
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1
      });
    }
  }

  /**
   * Calculate a Phaser path from the navigation data.
   * @param {{x: number, y: number}[]} path
   * @param {number} ox origin-x: the start of the path x-co-oardinate
   * @param {number} oy origin-y: the start of the path y-co-oardinate
   * @param {number} x destination-x: the end goal of the path x-co-oardinate
   * @param {number} y destination-y: the end goal of the path y-co-oardinate
   * @return {Phaser.Curves.Path} A phaser path from origin to destination
   */
  createFollowPath(path, ox, oy, x, y) {
    const followPath = this.add.path(ox, oy);
    if (path && Array.isArray(path) && path.length > 0) {
      let pt = path.shift();
      for (let el of path) {
        const ln = new Phaser.Curves.Line([pt.x, pt.y, el.x, el.y]);
        followPath.add(ln);
        pt.x = el.x;
        pt.y = el.y;
        if (this.#navDebug) {
          ln.draw(this.#graphics);
        }
      }
      return followPath;
    }
  }
}
