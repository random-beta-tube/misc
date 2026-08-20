game = {
    game_width: 1000,
    game_height: 500,
    mouse_x: -1,
    mouse_y: -1,
    prev_window_width: 0,
    prev_window_height: 0,
    game_to_real_scale_factor: null,
    canvas: document.getElementById('game-canvas'),
    last_update: 0,
    get ctx() {return this.canvas.getContext('2d')},
    get aspect_ratio() {return this.game_width / this.game_height},

    configure_canvas(){
        let internal_width = window.innerWidth;
        let internal_height = window.innerHeight;
        let window_width, window_height;
        if (internal_width/internal_height > this.aspect_ratio){
            window_height = internal_height;
            window_width = window_height * this.aspect_ratio;
        } else {
            window_width = internal_width;
            window_height = window_width / this.aspect_ratio;
        }
        let sf = window_width / this.game_width
        if (sf == this.game_to_real_scale_factor) return null
        
        this.game_to_real_scale_factor = window_width / this.game_width;
        window_width = Math.floor(window_width);
        window_height = Math.floor(window_height);
        this.canvas.width = window_width;
        this.canvas.height = window_height;
        this.canvas.style.width = window_width + "px";
        this.canvas.style.height = window_height + "px";
        document.dispatchEvent(new CustomEvent('canvas_size_changed', {
            detail: {new_sf: this.game_to_real_scale_factor}
        }));
    },
    clear_screen(){
        this.ctx.fillStyle = "#666666";
        this.ctx.fillRect(0,0,this.game_width*this.game_to_real_scale_factor,this.game_height*this.game_to_real_scale_factor);
    },
    game_loop(timestamp){
        let dt = Math.min(timestamp - this.last_update, 100) / 1000;
        this.configure_canvas();
        this.clear_screen();

        this.img.x = 500 + 100*Math.sin(timestamp/1000);
        this.img.y = 250 + 100*Math.cos(timestamp/1000);
        this.img.angle = -timestamp / 1000;
        this.img.scale_factor = 1 + Math.sin(timestamp/500) / 4
        this.img.draw();
        this.btn.draw();

        this.last_update = timestamp;
        requestAnimationFrame(t => this.game_loop(t));
    },

    init(){
        this.configure_canvas();
        this.img = new ImageWrapper('./celtic.svg', this.ctx, 500, 250, this.game_to_real_scale_factor);
        this.btn = new Button(100, 50, "Singleplayer", this.ctx, 500, 250, this.game_to_real_scale_factor)
        this.canvas.addEventListener('mousemove', e => {
            this.mouse_x = e.offsetX / this.game_to_real_scale_factor;
            this.mouse_y = e.offsetY / this.game_to_real_scale_factor;
        });
        requestAnimationFrame(t => this.game_loop(t));
    },
}
game.init()