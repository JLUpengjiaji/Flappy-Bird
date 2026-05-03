// 获取DOM元素
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const finalScoreElement = document.getElementById('finalScore');
const highScoreElement = document.getElementById('highScore');

// 游戏状态
const GameState = {
    START: 'start',
    PLAYING: 'playing',
    GAMEOVER: 'gameover'
};

let gameState = GameState.START;
let score = 0;
let highScore = localStorage.getItem('flappyBirdHighScore') || 0;

// 游戏参数
const GRAVITY = 0.5;
const JUMP_STRENGTH = -10;
const BASE_PIPE_SPEED = 3;
const PIPE_SPAWN_INTERVAL = 1500;
const PIPE_GAP = 160;
const PIPE_WIDTH = 60;
const GROUND_HEIGHT = 80;

// 小鸟对象
const bird = {
    x: 80,
    y: 250,
    width: 40,
    height: 30,
    velocity: 0,
    rotation: 0
};

// 水管数组
let pipes = [];
let lastPipeSpawnTime = 0;
let gameSpeed = BASE_PIPE_SPEED;

// 背景滚动
let backgroundOffset = 0;
const BACKGROUND_SPEED = 1;

// 云朵数组（装饰用）
let clouds = [];

// 初始化云朵
function initClouds() {
    clouds = [];
    for (let i = 0; i < 5; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * (canvas.height - GROUND_HEIGHT - 200) + 50,
            width: Math.random() * 60 + 40,
            speed: Math.random() * 0.5 + 0.2
        });
    }
}

// 重置游戏
function resetGame() {
    bird.y = 250;
    bird.velocity = 0;
    bird.rotation = 0;
    pipes = [];
    score = 0;
    gameSpeed = BASE_PIPE_SPEED;
    lastPipeSpawnTime = 0;
    backgroundOffset = 0;
    initClouds();
}

// 跳跃函数
function jump() {
    if (gameState === GameState.PLAYING) {
        bird.velocity = JUMP_STRENGTH;
    }
}

// 开始游戏
function startGame() {
    resetGame();
    gameState = GameState.PLAYING;
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    lastPipeSpawnTime = Date.now();
}

// 游戏结束
function endGame() {
    gameState = GameState.GAMEOVER;
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('flappyBirdHighScore', highScore);
    }
    
    // 显示结束界面
    finalScoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    gameOverScreen.classList.remove('hidden');
}

// 生成水管
function spawnPipe() {
    const minHeight = 80;
    const maxHeight = canvas.height - GROUND_HEIGHT - PIPE_GAP - minHeight;
    const topPipeHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    
    pipes.push({
        x: canvas.width,
        topHeight: topPipeHeight,
        bottomY: topPipeHeight + PIPE_GAP,
        passed: false,
        width: PIPE_WIDTH
    });
}

// 绘制云朵
function drawCloud(cloud) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(cloud.x, cloud.y, cloud.width * 0.3, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.width * 0.3, cloud.y - cloud.width * 0.1, cloud.width * 0.4, 0, Math.PI * 2);
    ctx.arc(cloud.x + cloud.width * 0.6, cloud.y, cloud.width * 0.35, 0, Math.PI * 2);
    ctx.fill();
}

// 绘制背景
function drawBackground() {
    // 天空渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height - GROUND_HEIGHT);
    gradient.addColorStop(0, '#71c5cf');
    gradient.addColorStop(1, '#87CEEB');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height - GROUND_HEIGHT);
    
    // 绘制云朵
    clouds.forEach(cloud => {
        drawCloud(cloud);
    });
}

// 绘制地面
function drawGround() {
    // 地面主体
    ctx.fillStyle = '#d9b36f';
    ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, GROUND_HEIGHT);
    
    // 地面顶部草地
    ctx.fillStyle = '#6ebc4a';
    ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, 10);
    
    // 像素化草地细节
    ctx.fillStyle = '#5ca83a';
    for (let i = 0; i < canvas.width; i += 20) {
        const offset = (i + backgroundOffset) % 20;
        ctx.fillRect(i, canvas.height - GROUND_HEIGHT, 10, 3);
    }
    
    // 地面纹理
    ctx.fillStyle = '#c9a35f';
    for (let i = 0; i < canvas.width; i += 30) {
        for (let j = canvas.height - GROUND_HEIGHT + 20; j < canvas.height; j += 20) {
            const offset = (j - (canvas.height - GROUND_HEIGHT)) % 2;
            ctx.fillRect(i + (offset * 15), j, 15, 3);
        }
    }
}

// 绘制小鸟
function drawBird() {
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    
    // 根据速度计算旋转角度
    bird.rotation = Math.min(Math.max(bird.velocity * 3, -30), 90) * Math.PI / 180;
    ctx.rotate(bird.rotation);
    
    // 小鸟身体（像素风格）
    // 主体
    ctx.fillStyle = '#f7dc6f';
    ctx.fillRect(-bird.width / 2, -bird.height / 2, bird.width, bird.height);
    
    // 轮廓
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(-bird.width / 2, -bird.height / 2, bird.width, bird.height);
    
    // 眼睛
    ctx.fillStyle = '#fff';
    ctx.fillRect(5, -8, 12, 12);
    ctx.fillStyle = '#000';
    ctx.fillRect(10, -5, 6, 6);
    
    // 喙
    ctx.fillStyle = '#ff9800';
    ctx.beginPath();
    ctx.moveTo(bird.width / 2, 0);
    ctx.lineTo(bird.width / 2 + 15, -5);
    ctx.lineTo(bird.width / 2 + 15, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 翅膀（简单的矩形）
    const wingOffset = Math.sin(Date.now() / 100) * 5;
    ctx.fillStyle = '#e6c83f';
    ctx.fillRect(-bird.width / 2, -5, 15, 15 + wingOffset);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(-bird.width / 2, -5, 15, 15 + wingOffset);
    
    ctx.restore();
}

// 绘制水管
function drawPipe(pipe) {
    // 上水管
    // 主体
    ctx.fillStyle = '#6ebc4a';
    ctx.fillRect(pipe.x, 0, pipe.width, pipe.topHeight);
    
    // 上水管边框
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(pipe.x, 0, pipe.width, pipe.topHeight);
    
    // 上水管顶部突出部分
    const pipeCapHeight = 30;
    const pipeCapWidth = pipe.width + 10;
    ctx.fillStyle = '#5ca83a';
    ctx.fillRect(pipe.x - 5, pipe.topHeight - pipeCapHeight, pipeCapWidth, pipeCapHeight);
    ctx.strokeRect(pipe.x - 5, pipe.topHeight - pipeCapHeight, pipeCapWidth, pipeCapHeight);
    
    // 水管内部细节（像素风格）
    ctx.fillStyle = '#7fc85f';
    for (let i = 10; i < pipe.topHeight - pipeCapHeight - 10; i += 40) {
        ctx.fillRect(pipe.x + 10, i, pipe.width - 20, 5);
    }
    
    // 下水管
    ctx.fillStyle = '#6ebc4a';
    ctx.fillRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - GROUND_HEIGHT - pipe.bottomY);
    
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeRect(pipe.x, pipe.bottomY, pipe.width, canvas.height - GROUND_HEIGHT - pipe.bottomY);
    
    // 下水管底部突出部分
    ctx.fillStyle = '#5ca83a';
    ctx.fillRect(pipe.x - 5, pipe.bottomY, pipeCapWidth, pipeCapHeight);
    ctx.strokeRect(pipe.x - 5, pipe.bottomY, pipeCapWidth, pipeCapHeight);
    
    // 水管内部细节
    ctx.fillStyle = '#7fc85f';
    for (let i = pipe.bottomY + pipeCapHeight + 10; i < canvas.height - GROUND_HEIGHT - 10; i += 40) {
        ctx.fillRect(pipe.x + 10, i, pipe.width - 20, 5);
    }
}

// 绘制分数
function drawScore() {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    
    // 像素风格的文字阴影
    ctx.fillStyle = '#000';
    ctx.fillText(score, canvas.width / 2 + 3, 23);
    ctx.fillText(score, canvas.width / 2 - 3, 23);
    ctx.fillText(score, canvas.width / 2, 20 + 3);
    ctx.fillText(score, canvas.width / 2, 20 - 3);
    
    ctx.fillStyle = '#fff';
    ctx.fillText(score, canvas.width / 2, 20);
}

// 更新游戏
function update() {
    if (gameState !== GameState.PLAYING) return;
    
    // 更新小鸟
    bird.velocity += GRAVITY;
    bird.y += bird.velocity;
    
    // 更新云朵
    clouds.forEach(cloud => {
        cloud.x -= cloud.speed;
        if (cloud.x + cloud.width < 0) {
            cloud.x = canvas.width;
            cloud.y = Math.random() * (canvas.height - GROUND_HEIGHT - 200) + 50;
        }
    });
    
    // 更新背景偏移
    backgroundOffset += BACKGROUND_SPEED;
    
    // 生成水管
    const currentTime = Date.now();
    if (currentTime - lastPipeSpawnTime > PIPE_SPAWN_INTERVAL / (1 + score * 0.05)) {
        spawnPipe();
        lastPipeSpawnTime = currentTime;
    }
    
    // 更新水管位置
    pipes.forEach(pipe => {
        pipe.x -= gameSpeed;
        
        // 计分逻辑
        if (!pipe.passed && pipe.x + pipe.width < bird.x) {
            pipe.passed = true;
            score++;
            
            // 随着分数增加，游戏速度加快
            if (score % 5 === 0) {
                gameSpeed += 0.5;
            }
        }
    });
    
    // 移除超出屏幕的水管
    pipes = pipes.filter(pipe => pipe.x + pipe.width > 0);
    
    // 碰撞检测
    // 检测地面和顶部碰撞
    if (bird.y + bird.height > canvas.height - GROUND_HEIGHT || bird.y < 0) {
        endGame();
        return;
    }
    
    // 检测与水管碰撞
    for (const pipe of pipes) {
        // 简单的矩形碰撞检测
        const birdLeft = bird.x + 5;
        const birdRight = bird.x + bird.width - 5;
        const birdTop = bird.y + 5;
        const birdBottom = bird.y + bird.height - 5;
        
        const pipeLeft = pipe.x;
        const pipeRight = pipe.x + pipe.width;
        const pipeTopBottom = pipe.topHeight;
        const pipeBottomTop = pipe.bottomY;
        
        // 检查是否在水管的x范围内
        if (birdRight > pipeLeft && birdLeft < pipeRight) {
            // 检查是否碰到上水管或下水管
            if (birdTop < pipeTopBottom || birdBottom > pipeBottomTop) {
                endGame();
                return;
            }
        }
    }
}

// 渲染游戏
function render() {
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景
    drawBackground();
    
    // 绘制地面
    drawGround();
    
    // 绘制水管
    pipes.forEach(pipe => {
        drawPipe(pipe);
    });
    
    // 绘制小鸟
    drawBird();
    
    // 游戏中显示分数
    if (gameState === GameState.PLAYING) {
        drawScore();
    }
}

// 游戏主循环
function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// 事件监听器
// 开始按钮
startBtn.addEventListener('click', startGame);

// 重新开始按钮
restartBtn.addEventListener('click', startGame);

// 键盘事件（空格键）
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === GameState.START) {
            startGame();
        } else if (gameState === GameState.GAMEOVER) {
            startGame();
        } else {
            jump();
        }
    }
});

// 鼠标点击事件
canvas.addEventListener('click', (e) => {
    e.preventDefault();
    if (gameState === GameState.START) {
        startGame();
    } else if (gameState === GameState.GAMEOVER) {
        startGame();
    } else {
        jump();
    }
});

// 触摸事件（支持移动端）
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameState === GameState.START) {
        startGame();
    } else if (gameState === GameState.GAMEOVER) {
        startGame();
    } else {
        jump();
    }
});

// 初始化云朵
initClouds();

// 启动游戏循环
gameLoop();

// 更新结束界面的最高分显示
highScoreElement.textContent = highScore;