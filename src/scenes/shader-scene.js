import {OutlineController} from "../shaders/outline-filter-controller.js";
import {FilterOutline} from "../shaders/outline-filter.js";
import {CONFIG} from "../common/config.js";

export class Example extends Phaser.Scene
{
    preload ()
    {
        this.load.image('logo', 'assets/images/logo.png');
        this.load.glsl('outline_frag', 'src/shaders/outline.frag');
    }

    create ()
    {
        //  Register the filter's render node once. A restarted Scene finds it already there.
        const renderNodes = this.renderer.renderNodes;

        if (!renderNodes.hasNode('FilterOutline'))
        {
            renderNodes.addNodeConstructor('FilterOutline', FilterOutline);
        }

        this.logo = this.add.image(CONFIG.GAME_WIDTH/2, CONFIG.GAME_HEIGHT/2, 'logo').enableFilters();

        /** @type {Phaser.Filters.Controller} */
        const filterController = new OutlineController(this.logo.filterCamera);
        this.outline = this.logo.filters.internal.add(filterController);

        //  Words

        const style = { fontFamily: 'Arial', fontSize: 16, color: '#ffffff' };

        this.add.text(CONFIG.GAME_WIDTH/2, 26, 'A custom Filter', { fontFamily: 'Arial Black', fontSize: 24, color: '#ffe066' }).setOrigin(0.5);
        this.add.text(CONFIG.GAME_WIDTH/2, 84, 'Filter on an Image', style).setOrigin(0.5);

        const infoStyle = { ...style, align: 'center' };

        this.filterInfo = this.add.text(CONFIG.GAME_WIDTH/2, 486, '', infoStyle).setOrigin(0.5, 0);

        this.add.text(400, 566, 'LEFT / RIGHT thickness   P padding   or click', { fontFamily: 'Arial', fontSize: 14, color: '#a0a8c0' }).setOrigin(0.5);

        //  Controls

        const keyboard = this.input.keyboard;

        keyboard.on('keydown-S', () => this.toggleScanlines());
        keyboard.on('keydown-UP', () => this.setRipples(this.ripples + 1));
        keyboard.on('keydown-DOWN', () => this.setRipples(this.ripples - 1));
        keyboard.on('keydown-LEFT', () => this.setThickness(this.outline.thickness - 1));
        keyboard.on('keydown-RIGHT', () => this.setThickness(this.outline.thickness + 1));
        keyboard.on('keydown-P', () => this.togglePadding());

        this.logo.setInteractive().on('pointerup', () => this.togglePadding());

        this.showInfo();
    }

    setThickness (value)
    {
        this.outline.thickness = Phaser.Math.Clamp(value, 0, 12);

        this.showInfo();
    }

    togglePadding ()
    {
        if (this.outline.paddingOverride)
        {
            this.outline.setPaddingOverride(null);
        }
        else
        {
            //  No arguments sets the padding to zero
            this.outline.setPaddingOverride();
        }

        this.showInfo();
    }

    showInfo ()
    {
        this.filterInfo.setText([
            `Thickness: ${this.outline.thickness}px`,
            `Padding: ${this.outline.paddingOverride ? 'none' : 'automatic'}`
        ]);
    }
}

