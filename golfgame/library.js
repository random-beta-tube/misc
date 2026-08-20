class ImageWrapper extends EventTarget{
    constructor(file, ctx, x=0, y=0, scale_factor=1, angle=0){
        super()
        this.img = new Image();
        this.img.src = file;
        this.is_ready = false;
        
        this.subcanvas = document.createElement('canvas')
        this.subctx = this.subcanvas.getContext('2d')
        this.parent_ctx = ctx;

        this.x = x;
        this.y = y;
        this.angle = 0;
        this.world_to_canvas_space_sf = scale_factor;
        this.init_scale_factor = scale_factor;
        this.scale_factor = 1;

        document.addEventListener('canvas_size_changed', e => {
            this.world_to_canvas_space_sf = e.detail.new_sf;
        });
        this.img.onload = () => {
            this.nat_width = this.img.naturalWidth || 300;
            this.nat_height = this.img.naturalHeight || 300;
            this.subcanvas.width = this.nat_width * scale_factor
            this.subcanvas.height = this.nat_height * scale_factor
            requestAnimationFrame (() => {
                this.subctx.drawImage(this.img, 0, 0, this.nat_width * scale_factor, this.nat_height * scale_factor);
                this.is_ready = true;
            })
        }
    }
    draw(){
        if (!this.is_ready) return null
        let effective_sf = this.world_to_canvas_space_sf * this.scale_factor / this.init_scale_factor;
        this.parent_ctx.save();
        this.parent_ctx.translate(this.x * this.world_to_canvas_space_sf, this.y * this.world_to_canvas_space_sf);
        this.parent_ctx.rotate(this.angle);
        this.parent_ctx.scale(effective_sf, effective_sf);
        this.parent_ctx.drawImage(this.subcanvas, this.subcanvas.width / -2, this.subcanvas.height / -2);
        this.parent_ctx.restore();
    }
}