class ImageWrapper{
    constructor(file, ctx, x, y, scale_factor){
        this.img = new Image();
        this.img.src = file;
        this.is_ready = false;
        this.img.onload = () => {
            requestAnimationFrame (() => {
                this.subcanvas = document.createElement('canvas')
                this.subctx = this.subcanvas.getContext('2d')
                this.parent_ctx = ctx;

                this.nat_width = this.img.naturalWidth || 300;
                this.nat_height = this.img.naturalHeight || 300;
                this.x = x;
                this.y = y;
                this.scale_factor = scale_factor;
                this.subctx.drawImage(this.img, 0, 0);
                this.is_ready = true;
            })
        }
    }
    draw(){
        this.parent_ctx.save(); 
        this.parent_ctx.scale(this.scale_factor, this.scale_factor)
        console.log(this.img.naturalWidth)
        this.parent_ctx.drawImage(this.subcanvas, this.x, this.y);
        this.parent_ctx.restore()
    }
}