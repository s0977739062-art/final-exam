document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreDisplay = document.getElementById('scoreDisplay');
    const startBtn = document.getElementById('startBtn');

    let score = 0;
    let isPlaying = false;

    // 彈珠物理屬性
    let ball = { x: 200, y: 400, vx: 0, vy: 0, radius: 7, speed: 5 };

    // 底部球拍 (Paddle) - Apple 圓角膠囊風格
    let paddle = { x: 150, y: 470, width: 90, height: 10 };

    // 幾何障礙物陣列 (Obstacles)
    let targets = [];
    const rows = 4;
    const cols = 5;

    function initTargets() {
        targets = [];
        for (let i = 0; i < rows; i++) {
            for (let j = 0; j < cols; j++) {
                targets.push({
                    x: j * 70 + 45,
                    y: i * 40 + 60,
                    radius: 16,
                    active: true,
                    // 蘋果標誌性的莫蘭迪灰色調
                    color: i % 2 === 0 ? '#e2e8f0' : '#cbd5e1' 
                });
            }
        }
    }

    // 監聽滑鼠控制球拍
    window.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const root = document.documentElement;
        const mouseX = e.clientX - rect.left - root.scrollLeft;
        
        // 將球拍中心對準滑鼠，並限制在畫布內
        paddle.x = mouseX - paddle.width / 2;
        if (paddle.x < 0) paddle.x = 0;
        if (paddle.x > canvas.width - paddle.width) paddle.x = canvas.width - paddle.width;
    });

    // 監聽鍵盤（備用方案）
    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' && paddle.x > 0) paddle.x -= 20;
        if (e.key === 'ArrowRight' && paddle.x < canvas.width - paddle.width) paddle.x += 20;
    });

    function launchBall() {
        if (isPlaying) return;
        isPlaying = true;
        score = 0;
        scoreDisplay.textContent = score;
        initTargets();
        
        // 給小球一個隨機向上的初速度向量
        ball.x = 200;
        ball.y = 350;
        ball.vx = (Math.random() * 4 - 2);
        ball.vy = -ball.speed;
        
        startBtn.textContent = '遊戲進行中';
        startBtn.classList.add('opacity-40', 'pointer-events-none');
        
        animate();
    }

    function moveBall() {
        ball.x += ball.vx;
        ball.y += ball.vy;

        // 左右牆壁碰撞
        if (ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) {
            ball.vx = -ball.vx;
            playTone(300, 0.05); // 撞牆低音
        }
        // 天花板碰撞
        if (ball.y - ball.radius < 0) {
            ball.vy = -ball.vy;
            playTone(300, 0.05);
        }

        // 底部漏接判斷 (Game Over)
        if (ball.y + ball.radius > canvas.height) {
            gameOver();
            return;
        }

        // 球拍 (Paddle) 碰撞檢測
        if (ball.y + ball.radius >= paddle.y && 
            ball.y - ball.radius <= paddle.y + paddle.height &&
            ball.x >= paddle.x && 
            ball.x <= paddle.x + paddle.width) {
            
            // 依據撞擊球拍的位置決定反彈角度（撞兩側彈得更斜，增加可玩性）
            let collidePoint = ball.x - (paddle.x + paddle.width / 2);
            collidePoint = collidePoint / (paddle.width / 2); // 歸一化為 -1 到 1
            
            let angle = collidePoint * (Math.PI / 3); // 最大反彈角 60 度
            
            ball.vx = ball.speed * Math.sin(angle);
            ball.vy = -ball.speed * Math.cos(angle);
            
            playTone(440, 0.08); // 擊球清脆音
        }

        // 幾何方塊目標碰撞檢測
        targets.forEach(target => {
            if (!target.active) return;

            let distX = ball.x - target.x;
            let distY = ball.y - target.y;
            let distance = Math.sqrt(distX * distX + distY * distY);

            // 圓形碰撞算法
            if (distance < ball.radius + target.radius) {
                target.active = false;
                score += 10;
                scoreDisplay.textContent = score;

                // 物理反射向量計算
                let nx = distX / distance;
                let ny = distY / distance;
                let dotProduct = ball.vx * nx + ball.vy * ny;
                
                ball.vx = ball.vx - 2 * dotProduct * nx;
                ball.vy = ball.vy - 2 * dotProduct * ny;

                playTone(600, 0.1); // 得分高音

                // 檢查是否全破關
                if (targets.every(t => !t.active)) {
                    setTimeout(() => { alert('完美的勝利！'); gameOver(); }, 100);
                }
            }
        });
    }

    function drawStage() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. 繪製幾何方塊
        targets.forEach(target => {
            if (!target.active) return;
            ctx.fillStyle = target.color;
            ctx.beginPath();
            ctx.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
            ctx.fill();
            // 細緻線條內框
            ctx.strokeStyle = 'rgba(0,0,0,0.05)';
            ctx.stroke();
        });

        // 2. 繪製彈珠（純黑固態幾何）
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        // 3. 繪製球拍（Apple 圓角膠囊）
        ctx.fillStyle = '#0071e3'; // 互動藍
        ctx.beginPath();
        ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 5);
        ctx.fill();
    }

    function animate() {
        if (!isPlaying) return;
        moveBall();
        drawStage();
        requestAnimationFrame(animate);
    }

    function gameOver() {
        isPlaying = false;
        clearInterval(gameInterval);
        alert(`遊戲結束。最終得分: ${score}`);
        startBtn.textContent = '再次發射';
        startBtn.classList.remove('opacity-40', 'pointer-events-none');
        resetStage();
    }

    function resetStage() {
        ball.x = 200; ball.y = 350; ball.vx = 0; ball.vy = 0;
        initTargets();
        drawStage();
    }

    // 內建 Web Audio API 音效合成器（無須外接音檔，完美防爆音 Bug）
    function playTone(freq, duration) {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            
            gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
            
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + duration);
        } catch(e) {}
    }

    startBtn.addEventListener('click', launchBall);
    resetStage();
});