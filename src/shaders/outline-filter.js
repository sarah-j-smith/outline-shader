
//  The render node runs the shader. The renderer makes one, the first time a Controller asks for it.
export class FilterOutline extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader
{
    constructor (manager)
    {
        super('FilterOutline', manager, 'outline_frag');
    }

    setupUniforms (controller, drawingContext)
    {
        const programManager = this.programManager;

        programManager.setUniform('uResolution', [ drawingContext.width, drawingContext.height ]);
        programManager.setUniform('uThickness', controller.thickness);
        programManager.setUniform('uColor', controller.color);
    }
}