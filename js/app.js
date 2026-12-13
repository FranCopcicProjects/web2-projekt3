const BRICK_WIDTH = 75;
const BRICK_HEIGHT = 20;
const NO_OF_BRICKS = 50;
const VERTICAL_GAP = 15;
const HORIZONTAL_GAP = 30;
const BALL_SPEED = 1;


var canvas = document.getElementById("myCanvas");
var ctx = canvas.getContext("2d");
makeStartScreen();

document.addEventListener("keydown", (event) =>{
    if(event.code === "Space"){
        startGame();
        bricks = generateBricks();
        drawBricks(bricks);
        [paddle, ball] = generatePaddleAndBall();
        drawPaddleAndBall(paddle, ball);
    }
});

function makeStartScreen(){
    //first text
    ctx.font = "bold 36px Verdana";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "white"
    ctx.fillText("BREAKOUT", 540, 320);

    //second text
    ctx.font = "italic bold 18px Verdana";
    ctx.textBaseline = "top";
    ctx.textAlign = "center";
    ctx.fillStyle = "white"
    ctx.fillText("Press SPACE to begin", 540, 348);
}

function startGame(){
    ctx.clearRect(0, 0, 1080, 640);
}

function generateBricks(){
    const bricks = []
    var colors = ["rgb(153, 51, 0)", "rgb(255, 0, 0)", "rgb(255, 153, 204)", "rgb(0, 255, 0)", "rgb(255, 255, 153)"];
    let verticalPos = 100;
    for(let c of colors){
        let horizontalPos = 0;
        verticalPos = verticalPos + VERTICAL_GAP;
        for(let i = 0; i < 10; i = i + 1){
            horizontalPos = horizontalPos + HORIZONTAL_GAP;
            bricks.push({
                x: horizontalPos,
                y: verticalPos,
                width: BRICK_WIDTH,
                height: BRICK_HEIGHT,
                color: c,
                active: true
            });
            horizontalPos = horizontalPos + BRICK_WIDTH;
        }
        verticalPos = verticalPos + BRICK_HEIGHT;
    }

    return bricks;
}

function drawBricks(bricks){
    for(let brick of bricks){
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
        add3Deffect(brick);
    }
}

function add3Deffect(brick){
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        //top
        ctx.fillRect(brick.x, brick.y, brick.width, 3);
        //left
        ctx.fillRect(brick.x, brick.y + 3, 3, brick.height - 6);

        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        //bottom
        ctx.fillRect(brick.x, brick.y + brick.height - 3, brick.width, 3);
        //right
        ctx.fillRect(brick.x + brick.width - 3, brick.y + 3, 3, brick.height - 6);
}

function drawPaddleAndBall(paddle, ball){
    ctx.fillStyle = "white";
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    add3Deffect(paddle);


    ctx.fillStyle = "white";
    ctx.fillRect(ball.x, ball.y, ball.width, ball.height);
    add3Deffect(ball);
}

function generatePaddleAndBall(){
    paddle = {
        x: 540 - 50,
        y: 600,
        width: 100,
        height: 30
    };
    ball = {
        x: 540 - 15,
        y: 570,
        width: 30,
        height: 30
    };
    return [paddle, ball];
}