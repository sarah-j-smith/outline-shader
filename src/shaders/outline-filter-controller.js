//  The Controller holds the settings. It's what you add to a filter list.
export class OutlineController extends Phaser.Filters.Controller
{
    constructor (camera)
    {
        super(camera, 'FilterOutline');

        this.thickness = 6;
        this.color = [ 1, 0.85, 0.2 ];

        //  Every Controller starts with a padding override of zero.
        //  Null hands the padding to getPadding below.
        this.setPaddingOverride(null);
    }

    getPadding ()
    {
        const override = this.paddingOverride;

        if (override)
        {
            this.currentPadding.setTo(override.x, override.y, override.width, override.height);

            return override;
        }

        const padding = this.currentPadding;
        const size = Math.ceil(this.thickness);

        padding.left = -size;
        padding.top = -size;
        padding.right = size;
        padding.bottom = size;

        return padding;
    }
}