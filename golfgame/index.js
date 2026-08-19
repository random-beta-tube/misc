const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const game_width = 1920;
const game_height = 1080;
const aspect_ratio = game_width / game_height;

function configure_canvas(){
    let internal_width = window.innerWidth;
    let internal_height = window.innerHeight;

    let window_width, window_height;
    if (internal_width/internal_height > aspect_ratio){
        window_height = internal_height;
        window_width = window_height * aspect_ratio;
    } else {
        window_width = internal_width;
        window_height = window_width / aspect_ratio;
    }
    canvas.setAttribute("width", window_width);
    canvas.setAttribute("height", window_height);
    ctx.fillRect(0,0,window_width,window_height);
}

function game_loop(dt){
    configure_canvas();
    requestAnimationFrame(game_loop);
}
requestAnimationFrame(game_loop);