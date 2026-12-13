const BRICK_WIDTH = 75;
const BRICK_HEIGHT = 30;
const NO_OF_BRICKS = 50;
const VERTICAL_GAP = 15;
const HORIZONTAL_GAP = 30;
const BALL_SPEED = 1.2;
const PADDLE_SPEED = 30;

let currScore = 0;
//loading the highest score from local storage or using 0 if it does not exist
let maxScore = Number(localStorage.getItem("maxScore")) || 0;
let gameRunning = false;
var canvas = document.getElementById("myCanvas");
var ctx = canvas.getContext("2d");
//displaying the start screen
makeStartScreen();

//handling keyboard input
document.addEventListener("keydown", (event) =>{
    if(event.code === "Space" && !gameRunning){
        gameRunning = true;
        currScore = 0;
        //clearing the canvas and displaying the scores
        startGame();
        writeScore(currScore, maxScore);
        //generating and drawing bricks
        bricks = generateBricks();
        drawBricks(bricks);
        //generating and drawing the paddle and ball
        paddle = generatePaddle();
        ball = generateBall();
        drawPaddle(paddle);
        drawBall(ball);
        //starting the animation loop
        animate();
    }
    //moving paddle left
    if(event.code === "ArrowLeft" && paddle.x - PADDLE_SPEED >= 0){
        paddle.x = paddle.x - PADDLE_SPEED;
    }

    //moving paddle right
    if(event.code === "ArrowRight" && paddle.x + paddle.width + PADDLE_SPEED <= 1080){
        paddle.x = paddle.x + PADDLE_SPEED;
    }
});

//drawing the initial game screen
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
    //clearing the canvas before starting a new game
    ctx.clearRect(0, 0, 1080, 640);
}

//generating 50 bricks in 5 rows with different colors
function generateBricks(){
    const bricks = []
    var colors = ["rgb(153, 51, 0)", "rgb(255, 0, 0)", "rgb(255, 153, 204)", "rgb(0, 255, 0)", "rgb(255, 255, 153)"];
    let verticalPos = 100;
    //generating one row for each color
    for(let c of colors){
        let horizontalPos = 0;
        verticalPos = verticalPos + VERTICAL_GAP;
        //generating 10 bricks in each row with horizontal spacing
        for(let i = 0; i < 10; i = i + 1){
            horizontalPos = horizontalPos + HORIZONTAL_GAP;
            //creating a brick object with its position, dimensions, color and state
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

//drawing all bricks that have not been destroyed
function drawBricks(bricks){
    for(let brick of bricks){
        if(brick.active){
            ctx.fillStyle = brick.color;
            ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
            //adding a 3D effect to each active brick
            add3Deffect(brick);
        }
    }
}

//creating a 3D effect using lighter and darker edges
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

//drawing the paddle on the canvas
function drawPaddle(paddle){
    ctx.fillStyle = "white";
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    add3Deffect(paddle);
}

//drawing the ball on the canvas
function drawBall(ball){
    ctx.fillStyle = "white";
    ctx.fillRect(ball.x, ball.y, ball.width, ball.height);
    add3Deffect(ball);
}

//generating the paddle object at the bottom center of the canvas by default
function generatePaddle(x = 540 - 50){
    paddle = {
        x: x,
        y: 600,
        width: 100,
        height: 30
    };
    return paddle;
}

//generating the ball object directly above the paddle by default
function generateBall(x = 540 - 15, y = 570){
    ball = {
        x: x,
        y: y,
        width: 30,
        height: 30,
        //randomly selecting the initial horizontal direction
        dx: (Math.random() < 0.5 ? BALL_SPEED : - BALL_SPEED),
        dy: BALL_SPEED
    };
    return ball;
}

//main animation loop responsible for updating and drawing each frame
function animate(){
    ctx.clearRect(0, 0, 1080, 640);
    //saving the previous ball position to determine the collision side
    let previousX = ball.x;
    let previousY = ball.y;
    ball.x = ball.x + ball.dx;
    ball.y = ball.y - ball.dy;
    //checking collisions with bricks, canvas borders and paddle
    checkBrickCollision(previousX, previousY);
    checkWallCollision();
    checkPaddleCollison();
    //redrawing all game objects and scores after clearing the canvas
    drawBricks(bricks);
    drawPaddle(paddle);
    drawBall(ball);
    writeScore(currScore, maxScore);
    //checking whether the player has lost or won
    checkOutOfBounds();
    checkVictory();

    //requesting the next frame only while the game is running
    if(gameRunning){
        requestAnimationFrame(animate);
    }
}

//checking collisions with canvas borders and reversing the corresponding direction
function checkWallCollision(){
    //hit left
    if(ball.x <= 0){
        ball.dx = -ball.dx;
    }
    //hit right
    if(ball.x + ball.width >= 1080){
        ball.dx = -ball.dx;
    }
    //hit top
    if(ball.y <= 0){
        ball.dy = -ball.dy;
    }
}

//checking for collisions between the ball and paddle
function checkPaddleCollison(){
    //checking horizontal and vertical overlap, the ball must also be moving downwards
    if(ball.x < paddle.x + paddle.width 
        && ball.x + ball.width > paddle.x 
        && ball.y < paddle.y + paddle.height 
        && ball.y + ball.height > paddle.y
        && ball.dy < 0){
        //placing the ball above the paddle to prevent repeated collisions
        ball.y = paddle.y - ball.height;
        ball.dy = -ball.dy;
    }
}

//checking for collisions between the ball and bricks
function checkBrickCollision(previousX, previousY){
    for(let brick of bricks){
        //checking horizontal and vertical overlap between the ball and an active brick
        if(ball.x < brick.x + brick.width 
        && ball.x + ball.width > brick.x 
        && ball.y < brick.y + brick.height 
        && ball.y + ball.height > brick.y
        && brick.active){
            
            currScore = currScore + 1;
            //updating and saving the highest score if a new record is reached
            if(currScore > maxScore){
                maxScore = currScore;
                localStorage.setItem("maxScore", maxScore);
            }
            
            //marking the brick as not active so it is no longer drawn or checked
            brick.active = false;
            
            //using the previous ball position to check for a top or bottom collision
            let hitVertical = previousY + ball.height <= brick.y 
               || previousY >= brick.y + brick.height;
            //using the previous ball position to check for left or right collision
            let hitHorizontal = previousX + ball.width <= brick.x 
                || previousX >= brick.x + brick.width;

            //when having a corner collision increase the ball speed by 10 percent
            if(hitHorizontal && hitVertical){
                ball.dx = ball.dx * 1.1;
                ball.dy = ball.dy * 1.1;
            }    
            //reversing horizontal direction after a side collision
            if(hitHorizontal){
                ball.dx = -ball.dx;
            }
            //reversing vertical direction after a top or bottom collision
            if(hitVertical){
                ball.dy = -ball.dy;
            }
            break;
        }
    }
}

//displaying the current and maximum score on the canvas
function writeScore(currScore, maxScore){
    //current score in the upper left corner
    ctx.textAlign = "left";
    ctx.font = "18px Verdana";
    ctx.fillStyle = "white";
    ctx.fillText(`Score: ${currScore}`, 20, 20);

    //maximum score in the upper right corner
    ctx.textAlign = "right";
    ctx.font = "18px Verdana";
    ctx.fillStyle = "white";
    ctx.fillText(`MAX Score: ${maxScore}`, 1080 - 20, 20);
}

//checking whether the ball has left the bottom of the canvas
function checkOutOfBounds(){
    if(ball.y >= 640){
        //stopping the animation and clearing the canvas
        gameRunning = false;
        ctx.clearRect(0, 0, 1080, 640);
        //first text
        ctx.font = "bold 40px Verdana";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillStyle = "yellow"
        ctx.fillText("GAME OVER", 540, 320);

        //second text
        ctx.font = "italic bold 18px Verdana";
        ctx.textBaseline = "top";
        ctx.textAlign = "center";
        ctx.fillStyle = "white"
        ctx.fillText("Press SPACE to restart", 540, 348);
    }
}

//checking whether the player has destroyed all bricks
function checkVictory(){
    if(currScore === NO_OF_BRICKS){
        //stopping the animation and clearing the canvas
        gameRunning = false;
        ctx.clearRect(0, 0, 1080, 640);
        //first text
        ctx.font = "bold 40px Verdana";
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillStyle = "yellow"
        ctx.fillText("YOU WIN", 540, 320);

        //second text
        ctx.font = "italic bold 18px Verdana";
        ctx.textBaseline = "top";
        ctx.textAlign = "center";
        ctx.fillStyle = "white"
        ctx.fillText("Press SPACE to restart", 540, 348);
    }
}