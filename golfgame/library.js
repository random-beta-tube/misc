add_canvas_size_change_listener = obj => {
    obj.world_to_canvas_sf = game.game_to_real_scale_factor;
    document.addEventListener('canvas_size_changed', e => {
        obj.world_to_canvas_sf = e.detail.new_sf;
    });
}
io_manager = {
    mouse_x: -1,
    mouse_y: -1,
    init: function (canvas){
        add_canvas_size_change_listener(this);
        canvas.addEventListener('mousemove', e => {
            this.mouse_x = e.offsetX / this.world_to_canvas_sf;
            this.mouse_y = e.offsetY / this.world_to_canvas_sf;
        });
        canvas.addEventListener('click', e => {
            scene_manager.pass_function('on_click', this.mouse_x, this.mouse_y);
        })
    }
}
scene_manager = {
    current_scene_name: null,
    get current_scene() {return this.scenes.get(this.current_scene_name);},
    scenes: new Map(),
    add_scene: function (scene){
        const name = scene.name;
        this.scenes.set(name, scene);
    },
    tick: function (dt, timestamp){
        if (this.current_scene_name === null) return;
        if (!this.current_scene_name in this.scenes) return;
        this.current_scene.tick(dt, timestamp);
        this.current_scene.draw();
    },
    change_scene: function (name){
        if (!name in this.scenes) throw new Error ("Scene not defined");
        this.current_scene_name = name;
    },
    pass_function: function (func_name, ...args){
        this.current_scene[func_name](...args);
    }
}
class Scene extends EventTarget{
    constructor(name){
        super();
        this.name = name;
        this.objects = [];
    }
    add_object(obj){
        this.objects.push(obj);
    }
    tick(dt, timestamp){
        this.objects.forEach(e => e.tick(dt, timestamp));
    }
    draw(){
        this.objects.forEach(e => e.draw());
    }
    on_click(...args){
        this.objects.forEach(e => e.on_click(...args))
    }
}
class VisibleObject extends EventTarget{
    constructor(is_cached, ctx, x=0, y=0, world_to_canvas_sf=1, scale_factor=1, angle=0){
        super();
        this.is_cached = is_cached
        this.is_ready = false;
        this.parent_ctx = ctx;
        
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.world_to_canvas_space_sf = world_to_canvas_sf;
        this.scale_adjustment_factor = 1; //for scaling down cached stuff
        this.scale_factor = scale_factor;
        
        if (is_cached){
            this.scale_adjustment_factor = scale_factor * world_to_canvas_sf;
            this.create_sub_canvas();
        }

        document.addEventListener('canvas_size_changed', e => {
            this.world_to_canvas_space_sf = e.detail.new_sf;
        });
    }
    create_sub_canvas(){
        this.subcanvas = document.createElement('canvas');
        this.subctx = this.subcanvas.getContext('2d');
    }
    draw() {
        if (!this.is_ready) return null
        let effective_sf = this.world_to_canvas_space_sf * this.scale_factor / this.scale_adjustment_factor;
        this.parent_ctx.save();
        this.parent_ctx.translate(this.x * this.world_to_canvas_space_sf, this.y * this.world_to_canvas_space_sf);
        this.parent_ctx.rotate(this.angle);
        this.parent_ctx.scale(effective_sf, effective_sf);
        this.draw_in_world_space();
        this.parent_ctx.restore();
    }
    draw_in_world_space(){
        throw new Error ('draw_in_world_space() not defined')
    }
    tick() {return null}
    get effective_sf() {return this.world_to_canvas_space_sf * this.scale_factor}
    on_click() {return null}
    
}
class ImageWrapper extends VisibleObject{
    constructor(file, ...args){
        super(true, ...args);
        this.img = new Image();
        this.img.src = file;
        this.is_ready = false;
        this.img.onload = () => {
            this.nat_width = this.img.naturalWidth || 300;
            this.nat_height = this.img.naturalHeight || 300;
            this.subcanvas.width = this.nat_width * this.effective_sf;
            this.subcanvas.height = this.nat_height * this.effective_sf;
            requestAnimationFrame (() => {
                this.subctx.drawImage(this.img, 0, 0, this.subcanvas.width, this.subcanvas.height);
                this.is_ready = true;
            });
        }
    }
    draw_in_world_space(){
        this.parent_ctx.drawImage(this.subcanvas, this.subcanvas.width / -2, this.subcanvas.height / -2);
    }
}
class Button extends VisibleObject{
    constructor(width, height, text, func, ...args){
        super(false, ...args);
        this.width = width;
        this.height = height;
        this.text = text;
        this.is_ready = true;
        this.on_click_function = func;
    }
    draw_in_world_space(){
        this.parent_ctx.translate(-this.width/2, -this.height/2) //centre

        this.parent_ctx.beginPath();
        this.parent_ctx.roundRect(0, this.height * 0.1, this.width, this.height * 0.9, Math.min(this.width, this.height) * 0.1);
        this.parent_ctx.fillStyle = "#008d00";
        this.parent_ctx.fill();

        this.parent_ctx.beginPath();
        this.parent_ctx.roundRect(0, 0, this.width, this.height * 0.9, Math.min(this.width, this.height) * 0.1);
        this.parent_ctx.fillStyle = "#0ab80a";
        this.parent_ctx.fill();
        
        this.parent_ctx.beginPath();
        this.parent_ctx.roundRect(0, 0, this.width, this.height, Math.min(this.width, this.height) * 0.1);

        this.parent_ctx.lineWidth = 1;
        this.parent_ctx.strokeStyle = "#000000";
        this.parent_ctx.stroke();

        this.parent_ctx.translate(this.width/2, this.height/2) //done with centre.

        this.parent_ctx.font = "bold 14px Arial";
        this.parent_ctx.fillStyle = "#ffffff";
        this.parent_ctx.textAlign = "center";
        this.parent_ctx.textBaseline = "middle";
        this.parent_ctx.fillText(this.text, 0, 0, this.width);
    }
    on_click(mx, my){
        let w = this.width * this.scale_factor;
        let h = this.height * this.scale_factor;
        if (this.x-w/2 < io_manager.mouse_x && io_manager.mouse_x < this.x+w/2 && this.y-h/2 < io_manager.mouse_y && io_manager.mouse_y < this.y+h/2){
            this.on_click_function();
        };
    }
}