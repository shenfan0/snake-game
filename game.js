/**
 * 贪吃蛇游戏核心逻辑
 * 使用原生 JavaScript 实现，无外部依赖
 */

// ==================== 配置常量 ====================
const CONFIG = {
    GRID_SIZE: 20,        // 网格大小（像素）
    CANVAS_SIZE: 400,     // 画布大小（像素）
    INITIAL_SPEED: 150,   // 初始移动间隔（毫秒）
    MIN_SPEED: 80,        // 最快速度（毫秒）
    SPEED_DECREMENT: 5,   // 每吃一个食物减少的速度（毫秒）
    INITIAL_LENGTH: 3     // 蛇的初始长度
};

// 计算网格数量
const GRID_COUNT = CONFIG.CANVAS_SIZE / CONFIG.GRID_SIZE;

// ==================== Snake 类 ====================
class Snake {
    constructor() {
        this.reset();
    }

    reset() {
        // 蛇身体数组，索引 0 为蛇头
        this.body = [];
        const startX = Math.floor(GRID_COUNT / 2);
        const startY = Math.floor(GRID_COUNT / 2);

        // 初始化蛇身（水平排列）
        for (let i = CONFIG.INITIAL_LENGTH - 1; i >= 0; i--) {
            this.body.push({
                x: startX - i,
                y: startY
            });
        }

        // 初始方向（静止）
        this.direction = { x: 0, y: 0 };
        this.nextDirection = { x: 0, y: 0 };
        this.growing = false;
    }

    /**
     * 设置移动方向
     * 防止 180 度掉头
     */
    setDirection(x, y) {
        // 不能直接反向
        if (this.direction.x + x === 0 && this.direction.y + y === 0) {
            return;
        }
        this.nextDirection = { x, y };
    }

    /**
     * 移动蛇
     * @returns {Object} 蛇头新位置
     */
    move() {
        // 更新实际方向
        this.direction = { ...this.nextDirection };

        if (this.direction.x === 0 && this.direction.y === 0) {
            return { ...this.body[0] };
        }

        const head = this.body[0];
        const newHead = {
            x: head.x + this.direction.x,
            y: head.y + this.direction.y
        };

        // 添加到身体前端
        this.body.unshift(newHead);

        // 如果不增长，移除尾部
        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }

        return newHead;
    }

    /**
     * 标记蛇需要增长（吃到食物时）
     */
    grow() {
        this.growing = true;
    }

    /**
     * 检查是否撞到自己
     * @param {Object} head 蛇头位置
     * @returns {boolean}
     */
    checkSelfCollision(head) {
        for (let i = 1; i < this.body.length; i++) {
            if (this.body[i].x === head.x && this.body[i].y === head.y) {
                return true;
            }
        }
        return false;
    }

    /**
     * 检查是否撞墙
     * @param {Object} pos 位置
     * @returns {boolean}
     */
    checkWallCollision(pos) {
        return pos.x < 0 || pos.x >= GRID_COUNT || pos.y < 0 || pos.y >= GRID_COUNT;
    }

    /**
     * 渲染蛇
     * @param {CanvasRenderingContext2D} ctx
     */
    draw(ctx) {
        this.body.forEach((segment, index) => {
            const x = segment.x * CONFIG.GRID_SIZE;
            const y = segment.y * CONFIG.GRID_SIZE;
            const size = CONFIG.GRID_SIZE - 2;

            // 蛇头颜色更亮
            if (index === 0) {
                ctx.fillStyle = '#00ff88';
                ctx.shadowColor = '#00ff88';
                ctx.shadowBlur = 15;
            } else {
                // 蛇身渐变
                const gradient = 1 - (index / this.body.length) * 0.5;
                ctx.fillStyle = `rgba(0, 255, 136, ${gradient})`;
                ctx.shadowColor = '#00ff88';
                ctx.shadowBlur = 5;
            }

            // 绘制圆角矩形
            this.roundRect(ctx, x + 1, y + 1, size, size, 5);
            ctx.fill();
        });

        // 重置阴影
        ctx.shadowBlur = 0;
    }

    /**
     * 绘制圆角矩形辅助方法
     */
    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }
}

// ==================== Food 类 ====================
class Food {
    constructor() {
        this.position = { x: 0, y: 0 };
        this.color = '#ff6b6b';
    }

    /**
     * 随机生成食物位置
     * @param {Array} snakeBody 蛇身体数组
     */
    spawn(snakeBody) {
        let validPosition = false;

        while (!validPosition) {
            this.position = {
                x: Math.floor(Math.random() * GRID_COUNT),
                y: Math.floor(Math.random() * GRID_COUNT)
            };

            // 检查是否在蛇身上
            validPosition = !snakeBody.some(
                segment => segment.x === this.position.x && segment.y === this.position.y
            );
        }
    }

    /**
     * 渲染食物
     * @param {CanvasRenderingContext2D} ctx
     */
    draw(ctx) {
        const x = this.position.x * CONFIG.GRID_SIZE + CONFIG.GRID_SIZE / 2;
        const y = this.position.y * CONFIG.GRID_SIZE + CONFIG.GRID_SIZE / 2;
        const radius = CONFIG.GRID_SIZE / 2 - 3;

        // 发光效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.fillStyle = this.color;

        // 绘制圆形食物
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();

        // 内部高光
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(x - 2, y - 2, radius / 3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ==================== Game 类 ====================
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // 绑定 DOM 元素
        this.currentScoreEl = document.getElementById('currentScore');
        this.highScoreEl = document.getElementById('highScore');
        this.overlay = document.getElementById('overlay');
        this.overlayTitle = document.getElementById('overlayTitle');
        this.overlayMessage = document.getElementById('overlayMessage');
        this.startBtn = document.getElementById('startBtn');

        // 游戏状态
        this.snake = new Snake();
        this.food = new Food();
        this.score = 0;
        this.highScore = this.loadHighScore();
        this.isRunning = false;
        this.isGameOver = false;
        this.gameLoop = null;
        this.speed = CONFIG.INITIAL_SPEED;

        // 初始化
        this.init();
    }

    /**
     * 初始化游戏
     */
    init() {
        this.highScoreEl.textContent = this.highScore;
        this.setupEventListeners();
        this.draw();
    }

    /**
     * 设置事件监听
     */
    setupEventListeners() {
        // 键盘控制
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // 开始按钮
        this.startBtn.addEventListener('click', () => {
            if (this.isGameOver) {
                this.restart();
            } else {
                this.start();
            }
        });
    }

    /**
     * 处理键盘输入
     */
    handleKeyPress(e) {
        // 防止方向键滚动页面
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
            e.preventDefault();
        }

        // 空格键开始/重新开始
        if (e.key === ' ' && !this.isRunning) {
            if (this.isGameOver) {
                this.restart();
            } else {
                this.start();
            }
            return;
        }

        if (!this.isRunning) return;

        // 方向控制（方向键和 WASD）
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.snake.setDirection(0, -1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.snake.setDirection(0, 1);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.snake.setDirection(-1, 0);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.snake.setDirection(1, 0);
                break;
        }
    }

    /**
     * 开始游戏
     */
    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.isGameOver = false;
        this.speed = CONFIG.INITIAL_SPEED;

        // 隐藏覆盖层
        this.overlay.classList.add('hidden');

        // 开始游戏循环
        this.lastTime = 0;
        this.gameLoop = requestAnimationFrame((timestamp) => this.update(timestamp));
    }

    /**
     * 游戏循环
     */
    update(timestamp) {
        if (!this.isRunning) return;

        const deltaTime = timestamp - this.lastTime;

        if (deltaTime >= this.speed) {
            this.lastTime = timestamp - (deltaTime % this.speed);
            this.tick();
        }

        if (this.isRunning) {
            this.gameLoop = requestAnimationFrame((t) => this.update(t));
        }
    }

    /**
     * 游戏逻辑更新（每帧）
     */
    tick() {
        // 移动蛇
        const newHead = this.snake.move();

        // 检查碰撞
        if (this.snake.checkWallCollision(newHead)) {
            this.gameOver('撞墙了！');
            return;
        }

        if (this.snake.checkSelfCollision(newHead)) {
            this.gameOver('撞到自己了！');
            return;
        }

        // 检查是否吃到食物
        if (newHead.x === this.food.position.x && newHead.y === this.food.position.y) {
            this.snake.grow();
            this.score += 10;
            this.currentScoreEl.textContent = this.score;

            // 更新最高分
            if (this.score > this.highScore) {
                this.highScore = this.score;
                this.highScoreEl.textContent = this.highScore;
                this.saveHighScore(this.highScore);
            }

            // 加快速度
            this.speed = Math.max(CONFIG.MIN_SPEED, this.speed - CONFIG.SPEED_DECREMENT);

            // 生成新食物
            this.food.spawn(this.snake.body);
        }

        // 渲染
        this.draw();
    }

    /**
     * 渲染游戏画面
     */
    draw() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格背景（可选，增加视觉效果）
        this.drawGrid();

        // 绘制食物
        this.food.draw(this.ctx);

        // 绘制蛇
        this.snake.draw(this.ctx);
    }

    /**
     * 绘制网格背景
     */
    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= GRID_COUNT; i++) {
            const pos = i * CONFIG.GRID_SIZE;

            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(pos, 0);
            this.ctx.lineTo(pos, this.canvas.height);
            this.ctx.stroke();

            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, pos);
            this.ctx.lineTo(this.canvas.width, pos);
            this.ctx.stroke();
        }
    }

    /**
     * 游戏结束
     */
    gameOver(reason) {
        this.isRunning = false;
        this.isGameOver = true;
        cancelAnimationFrame(this.gameLoop);

        // 显示结束画面
        this.overlayTitle.textContent = '游戏结束';
        this.overlayMessage.innerHTML = `${reason}<br>最终得分：${this.score}`;
        this.startBtn.textContent = '重新开始';
        this.overlay.classList.remove('hidden');
    }

    /**
     * 重新开始游戏
     */
    restart() {
        this.snake.reset();
        this.food.spawn(this.snake.body);
        this.score = 0;
        this.currentScoreEl.textContent = '0';
        this.speed = CONFIG.INITIAL_SPEED;
        this.isGameOver = false;

        // 重新开始
        this.start();
    }

    /**
     * 从 localStorage 加载最高分
     */
    loadHighScore() {
        const saved = localStorage.getItem('snakeHighScore');
        return saved ? parseInt(saved, 10) : 0;
    }

    /**
     * 保存最高分到 localStorage
     */
    saveHighScore(score) {
        localStorage.setItem('snakeHighScore', score.toString());
    }
}

// ==================== 启动游戏 ====================
// 等待 DOM 加载完成
document.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
