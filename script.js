// 游戏主逻辑
class SpaceDreamGame {
    constructor() {
        // 初始化游戏状态
        this.currentLevel = 'start';
        this.progress = 0;
        this.timer = null;
        this.seconds = 0;
        
        // 获取DOM元素
        this.screens = {
            start: document.getElementById('start-screen'),
            education: document.getElementById('education-level'),
            work: document.getElementById('work-level'),
            astronaut: document.getElementById('astronaut-level'),
            achievements: document.getElementById('achievements-level')
        };
        
        this.buttons = {
            start: document.getElementById('start-btn'),
            restart: document.getElementById('restart-btn')
        };
        
        this.modal = {
            container: document.getElementById('game-modal'),
            title: document.getElementById('modal-title'),
            body: document.getElementById('modal-body'),
            close: document.getElementById('modal-close'),
            submit: document.getElementById('modal-submit')
        };
        
        // 游戏挑战数据 - 全部改为互动型
        this.challenges = {
            education: {
                title: '学术旅程拼图',
                type: 'puzzle',
                description: '拖动时间节点完成桂海潮的学术旅程拼图',
                pieces: [
                    { id: 1, text: '北航本硕博连读', year: '2005-2014' },
                    { id: 2, text: '约克大学博士后', year: '2014-2016' },
                    { id: 3, text: '瑞尔森大学博士后', year: '2016-2017' }
                ]
            },
            work: {
                title: '科研成果收集',
                type: 'activity',
                description: '点击收集论文和专利，模拟科研工作过程',
                targets: 10,
                collected: 0
            },
            astronaut: {
                title: '航天员选拔测试',
                type: 'simulation',
                description: '通过平衡和反应测试，模拟航天员选拔过程',
                steps: 3
            },
            achievements: {
                title: '荣誉墙点亮',
                type: 'lightup',
                description: '点击点亮桂海潮的荣誉成就',
                achievements: [
                    { id: 1, name: '50余篇学术论文', icon: '📄' },
                    { id: 2, name: '30余篇SCI论文', icon: '🔬' },
                    { id: 3, name: '2项国家发明专利', icon: '💡' },
                    { id: 4, name: '英雄航天员称号', icon: '🏅' },
                    { id: 5, name: '青年五四奖章', icon: '🎖️' }
                ]
            }
        };
        
        // 初始化游戏
        this.init();
    }
    
    // 初始化游戏
    init() {
        // 绑定事件监听器
        this.buttons.start.addEventListener('click', () => this.goToLevel('education'));
        this.buttons.restart.addEventListener('click', () => this.restartGame());
        
        // 绑定模态框事件
        this.modal.close.addEventListener('click', () => this.closeModal());
        this.modal.submit.addEventListener('click', () => this.submitChallenge());
        
        // 绑定任务按钮事件
        document.querySelectorAll('.task-btn').forEach((btn, index) => {
            let challengeType;
            if (index === 0) challengeType = 'education';
            else if (index === 1) challengeType = 'work';
            else if (index === 2) challengeType = 'astronaut';
            else challengeType = 'achievements';
            
            btn.addEventListener('click', () => this.openChallenge(challengeType));
        });
        
        // 绑定下一关按钮事件
        document.querySelectorAll('.next-level-btn').forEach((btn, index) => {
            let nextLevel;
            if (index === 0) nextLevel = 'work';
            else if (index === 1) nextLevel = 'astronaut';
            else if (index === 2) nextLevel = 'achievements';
            
            btn.addEventListener('click', () => this.goToLevel(nextLevel));
        });
    }
    
    // 切换到指定关卡
    goToLevel(level) {
        // 隐藏所有屏幕
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        
        // 显示目标屏幕
        if (this.screens[level]) {
            this.screens[level].classList.add('active');
            this.currentLevel = level;
            
            // 重置进度和计时器
            this.resetLevel();
        }
    }
    
    // 重置关卡状态
    resetLevel() {
        // 重置进度条
        const progressBar = document.querySelector(`#${this.currentLevel}-level .progress`);
        if (progressBar) {
            progressBar.style.width = '0%';
            this.progress = 0;
        }
        
        // 重置计时器
        this.seconds = 0;
        const timeDisplay = document.querySelector(`#${this.currentLevel}-level .level-time`);
        if (timeDisplay) {
            timeDisplay.textContent = '00:00';
        }
        
        // 启动计时器
        if (this.timer) clearInterval(this.timer);
        this.timer = setInterval(() => this.updateTimer(), 1000);
    }
    
    // 更新计时器
    updateTimer() {
        this.seconds++;
        const minutes = Math.floor(this.seconds / 60).toString().padStart(2, '0');
        const secs = (this.seconds % 60).toString().padStart(2, '0');
        const timeDisplay = document.querySelector(`#${this.currentLevel}-level .level-time`);
        if (timeDisplay) {
            timeDisplay.textContent = `${minutes}:${secs}`;
        }
    }
    
    // 更新进度
    updateProgress(amount) {
        this.progress += amount;
        const progressBar = document.querySelector(`#${this.currentLevel}-level .progress`);
        if (progressBar) {
            // 确保进度不超过100%
            const newProgress = Math.min(this.progress, 100);
            progressBar.style.width = `${newProgress}%`;
            
            // 检查是否完成关卡
            if (newProgress >= 100) {
                this.completeLevel();
            }
        }
    }
    
    // 完成关卡
    completeLevel() {
        // 停止计时器
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        
        // 显示完成界面
        const levelContent = document.querySelector(`#${this.currentLevel}-level .level-content > div:not(.level-completion)`);
        const completionScreen = document.querySelector(`#${this.currentLevel}-level .level-completion`);
        
        if (levelContent && completionScreen) {
            levelContent.style.display = 'none';
            completionScreen.style.display = 'block';
        }
        
        // 播放完成动画效果
        this.playCompletionEffect();
    }
    
    // 播放完成效果
    playCompletionEffect() {
        // 创建庆祝效果元素
        const container = document.querySelector(`#${this.currentLevel}-level`);
        
        for (let i = 0; i < 20; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'absolute';
            confetti.style.width = `${Math.random() * 10 + 5}px`;
            confetti.style.height = `${Math.random() * 10 + 5}px`;
            confetti.style.background = ['#00bcd4', '#00ff7f', '#ff6b6b', '#ffd700'][Math.floor(Math.random() * 4)];
            confetti.style.borderRadius = '50%';
            confetti.style.left = `${Math.random() * 100}%`;
            confetti.style.top = `-20px`;
            confetti.style.opacity = '0.8';
            confetti.style.pointerEvents = 'none';
            confetti.style.animation = `falling ${Math.random() * 3 + 2}s ease-in-out forwards`;
            
            container.appendChild(confetti);
            
            // 自动移除
            setTimeout(() => {
                confetti.remove();
            }, 5000);
        }
        
        // 添加动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes falling {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 0.8;
                }
                100% {
                    transform: translateY(400px) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // 打开挑战模态框
    openChallenge(type) {
        const challenge = this.challenges[type];
        if (!challenge) return;
        
        // 设置模态框标题
        this.modal.title.textContent = challenge.title;
        
        // 根据挑战类型生成内容
        if (challenge.type === 'puzzle') {
            this.renderPuzzleChallenge(challenge);
        } else if (challenge.type === 'activity') {
            this.renderActivityChallenge(challenge);
        } else if (challenge.type === 'simulation') {
            this.renderSimulationChallenge(challenge);
        } else if (challenge.type === 'lightup') {
            this.renderLightUpChallenge(challenge);
        }
        
        // 显示模态框
        this.modal.container.style.display = 'flex';
    }
    
    // 渲染拼图挑战
    renderPuzzleChallenge(challenge) {
        let html = `
            <div class="puzzle-container">
                <p class="puzzle-description">${challenge.description}</p>
                <div class="puzzle-board">
                    <div class="puzzle-timeline">
                        <div class="timeline-line"></div>
                        ${challenge.pieces.map((piece, index) => `
                            <div class="timeline-slot" data-slot="${index}"></div>
                        `).join('')}
                    </div>
                    <div class="puzzle-pieces">
                        ${challenge.pieces.map((piece) => `
                            <div class="puzzle-piece" draggable="true" data-id="${piece.id}">
                                <span class="piece-year">${piece.year}</span>
                                <span class="piece-text">${piece.text}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="puzzle-status" id="puzzle-status">
                    请将右侧的时间节点拖到左侧的时间线上
                </div>
            </div>
        `;
        
        this.modal.body.innerHTML = html;
        this.addPuzzleStyles();
        this.initPuzzleChallenge(challenge);
    }
    
    // 添加拼图样式
    addPuzzleStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .puzzle-container {
                text-align: center;
            }
            .puzzle-description {
                margin-bottom: 20px;
                color: #b0e0e6;
            }
            .puzzle-board {
                display: flex;
                flex-direction: column;
                gap: 30px;
            }
            .puzzle-timeline {
                position: relative;
                padding: 20px 0;
            }
            .timeline-line {
                position: absolute;
                left: 50%;
                top: 0;
                bottom: 0;
                width: 2px;
                background: linear-gradient(to bottom, #00bcd4, transparent);
                transform: translateX(-50%);
            }
            .timeline-slot {
                width: 200px;
                height: 60px;
                margin: 20px auto;
                border: 2px dashed rgba(0, 188, 212, 0.5);
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            .timeline-slot.occupied {
                border-color: #00ff7f;
                background: rgba(0, 255, 127, 0.1);
            }
            .puzzle-pieces {
                display: flex;
                flex-wrap: wrap;
                gap: 15px;
                justify-content: center;
            }
            .puzzle-piece {
                background: linear-gradient(135deg, #00bcd4, #0097a7);
                color: white;
                padding: 10px 20px;
                border-radius: 10px;
                cursor: grab;
                transition: all 0.3s ease;
                min-width: 180px;
                box-shadow: 0 4px 10px rgba(0, 188, 212, 0.3);
            }
            .puzzle-piece:hover {
                transform: scale(1.05);
                box-shadow: 0 6px 20px rgba(0, 188, 212, 0.4);
            }
            .puzzle-piece:active {
                cursor: grabbing;
            }
            .puzzle-piece.dragging {
                opacity: 0.5;
                transform: scale(0.95);
            }
            .piece-year {
                display: block;
                font-weight: bold;
                margin-bottom: 5px;
            }
            .puzzle-status {
                margin-top: 20px;
                padding: 15px;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 10px;
                color: #00bcd4;
                font-weight: bold;
            }
        `;
        document.head.appendChild(style);
    }
    
    // 初始化拼图挑战
    initPuzzleChallenge(challenge) {
        const pieces = document.querySelectorAll('.puzzle-piece');
        const slots = document.querySelectorAll('.timeline-slot');
        const status = document.getElementById('puzzle-status');
        let draggedPiece = null;
        let placedPieces = 0;
        
        // 打乱拼图块顺序
        const puzzlePiecesContainer = document.querySelector('.puzzle-pieces');
        const piecesArray = Array.from(pieces);
        piecesArray.sort(() => Math.random() - 0.5);
        piecesArray.forEach(piece => puzzlePiecesContainer.appendChild(piece));
        
        // 设置拖放事件
        pieces.forEach(piece => {
            // 拖动开始
            piece.addEventListener('dragstart', (e) => {
                draggedPiece = piece;
                setTimeout(() => piece.classList.add('dragging'), 0);
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', piece.dataset.id);
            });
            
            // 拖动结束
            piece.addEventListener('dragend', () => {
                draggedPiece = null;
                piece.classList.remove('dragging');
            });
        });
        
        // 槽位事件
        slots.forEach((slot, index) => {
            // 拖动进入
            slot.addEventListener('dragover', (e) => {
                e.preventDefault();
                if (!slot.hasChildNodes()) {
                    slot.style.borderColor = '#00ff7f';
                }
            });
            
            // 拖动离开
            slot.addEventListener('dragleave', () => {
                if (!slot.hasChildNodes()) {
                    slot.style.borderColor = 'rgba(0, 188, 212, 0.5)';
                }
            });
            
            // 放置
            slot.addEventListener('drop', (e) => {
                e.preventDefault();
                slot.style.borderColor = 'rgba(0, 188, 212, 0.5)';
                
                if (!slot.hasChildNodes() && draggedPiece) {
                    // 克隆并放置拼图块
                    const clonedPiece = draggedPiece.cloneNode(true);
                    clonedPiece.classList.remove('dragging');
                    clonedPiece.draggable = false;
                    clonedPiece.style.cursor = 'default';
                    slot.appendChild(clonedPiece);
                    slot.classList.add('occupied');
                    
                    // 隐藏原拼图块
                    draggedPiece.style.display = 'none';
                    
                    placedPieces++;
                    
                    // 检查是否完成
                    if (placedPieces === challenge.pieces.length) {
                        status.textContent = '🎉 拼图完成！学术旅程已正确排序！';
                        status.style.background = 'rgba(0, 255, 127, 0.2)';
                        status.style.color = '#00ff7f';
                        
                        // 延迟后完成挑战
                        setTimeout(() => {
                            this.modal.container.style.display = 'none';
                            this.updateProgress(100);
                        }, 1500);
                    }
                }
            });
        });
    }
    
    // 渲染点亮挑战
    renderLightUpChallenge(challenge) {
        let html = `
            <div class="lightup-container">
                <p class="lightup-description">${challenge.description}</p>
                <div class="lightup-grid">
                    ${challenge.achievements.map((achievement) => `
                        <div class="lightup-item" data-id="${achievement.id}">
                            <div class="lightup-icon">${achievement.icon}</div>
                            <div class="lightup-name">${achievement.name}</div>
                        </div>
                    `).join('')}
                </div>
                <div class="lightup-progress" id="lightup-progress">
                    已点亮: 0/${challenge.achievements.length}
                </div>
            </div>
        `;
        
        this.modal.body.innerHTML = html;
        this.addLightUpStyles();
        this.initLightUpChallenge(challenge);
    }
    
    // 添加点亮样式
    addLightUpStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .lightup-container {
                text-align: center;
            }
            .lightup-description {
                margin-bottom: 20px;
                color: #b0e0e6;
            }
            .lightup-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 20px;
                margin-bottom: 20px;
            }
            .lightup-item {
                background: rgba(255, 255, 255, 0.05);
                border: 2px solid rgba(255, 255, 255, 0.1);
                border-radius: 15px;
                padding: 20px;
                cursor: pointer;
                transition: all 0.3s ease;
                opacity: 0.5;
            }
            .lightup-item:hover {
                transform: translateY(-5px);
                border-color: rgba(0, 188, 212, 0.5);
            }
            .lightup-item.lit {
                opacity: 1;
                background: linear-gradient(135deg, rgba(0, 188, 212, 0.2), rgba(0, 188, 212, 0.1));
                border-color: #00bcd4;
                box-shadow: 0 0 20px rgba(0, 188, 212, 0.3);
                animation: pulse 2s infinite;
            }
            .lightup-icon {
                font-size: 3rem;
                margin-bottom: 10px;
                transition: transform 0.3s ease;
            }
            .lightup-item.lit .lightup-icon {
                transform: scale(1.2) rotate(10deg);
            }
            .lightup-name {
                color: #fff;
                font-weight: bold;
            }
            .lightup-progress {
                padding: 15px;
                background: rgba(255, 255, 255, 0.05);
                border-radius: 10px;
                color: #00bcd4;
                font-weight: bold;
            }
            @keyframes pulse {
                0%, 100% {
                    box-shadow: 0 0 20px rgba(0, 188, 212, 0.3);
                }
                50% {
                    box-shadow: 0 0 30px rgba(0, 188, 212, 0.5);
                }
            }
            @media (max-width: 768px) {
                .lightup-grid {
                    grid-template-columns: repeat(2, 1fr);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // 初始化点亮挑战
    initLightUpChallenge(challenge) {
        const items = document.querySelectorAll('.lightup-item');
        const progress = document.getElementById('lightup-progress');
        let litCount = 0;
        
        items.forEach((item, index) => {
            item.addEventListener('click', () => {
                // 如果已经点亮则不处理
                if (item.classList.contains('lit')) return;
                
                // 点亮项目
                item.classList.add('lit');
                litCount++;
                
                // 更新进度
                progress.textContent = `已点亮: ${litCount}/${challenge.achievements.length}`;
                
                // 添加点击动画效果
                const particleCount = 10;
                for (let i = 0; i < particleCount; i++) {
                    const particle = document.createElement('div');
                    particle.style.position = 'absolute';
                    particle.style.width = `${Math.random() * 5 + 3}px`;
                    particle.style.height = `${Math.random() * 5 + 3}px`;
                    particle.style.background = '#00bcd4';
                    particle.style.borderRadius = '50%';
                    particle.style.left = `${50 + Math.random() * 10 - 5}%`;
                    particle.style.top = `${50 + Math.random() * 10 - 5}%`;
                    particle.style.pointerEvents = 'none';
                    particle.style.animation = `particle-explode ${Math.random() * 0.5 + 0.5}s forwards`;
                    item.appendChild(particle);
                    
                    // 自动移除
                    setTimeout(() => particle.remove(), 1000);
                }
                
                // 检查是否全部点亮
                if (litCount === challenge.achievements.length) {
                    progress.textContent = '🎉 所有荣誉已点亮！';
                    progress.style.background = 'rgba(0, 255, 127, 0.2)';
                    progress.style.color = '#00ff7f';
                    
                    // 延迟后完成挑战
                    setTimeout(() => {
                        this.modal.container.style.display = 'none';
                        this.updateProgress(100);
                    }, 1500);
                }
            });
        });
        
        // 添加粒子爆炸动画样式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes particle-explode {
                0% {
                    transform: translate(0, 0);
                    opacity: 1;
                }
                100% {
                    transform: translate(
                        calc(${Math.random() * 100 - 50}px), 
                        calc(${Math.random() * 100 - 50}px)
                    );
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // 渲染活动挑战
    renderActivityChallenge(challenge) {
        let html = `
            <div class="activity-container">
                <p class="activity-description">${challenge.description}</p>
                <div class="activity-stats">
                    <span id="collected-count">收集: 0</span>
                    <span id="target-count">目标: ${challenge.targets}</span>
                </div>
                <div class="activity-area" id="activity-area">
                    <!-- 动态生成的目标元素 -->
                </div>
            </div>
        `;
        
        this.modal.body.innerHTML = html;
        this.addActivityStyles();
        
        // 初始化活动区域
        this.initActivityArea(challenge);
    }
    
    // 添加活动样式
    addActivityStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .activity-container {
                text-align: center;
            }
            .activity-description {
                margin-bottom: 20px;
                color: #b0e0e6;
            }
            .activity-stats {
                display: flex;
                justify-content: space-between;
                margin-bottom: 20px;
                font-weight: bold;
                color: #00bcd4;
            }
            .activity-area {
                width: 100%;
                height: 200px;
                background: rgba(255,255,255,0.05);
                border-radius: 10px;
                position: relative;
                overflow: hidden;
                cursor: pointer;
            }
            .activity-target {
                position: absolute;
                width: 30px;
                height: 30px;
                background: rgba(0,255,127,0.7);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                cursor: pointer;
                animation: float 2s infinite ease-in-out;
                transition: all 0.3s ease;
            }
            .activity-target:hover {
                transform: scale(1.1);
                background: rgba(0,255,127,0.9);
            }
            @keyframes float {
                0%, 100% {
                    transform: translateY(0);
                }
                50% {
                    transform: translateY(-10px);
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // 初始化活动区域
    initActivityArea(challenge) {
        const activityArea = document.getElementById('activity-area');
        const collectedCount = document.getElementById('collected-count');
        challenge.collected = 0;
        
        // 生成目标元素
        const createTarget = () => {
            if (challenge.collected >= challenge.targets) return;
            
            const target = document.createElement('div');
            target.classList.add('activity-target');
            target.textContent = '📄';
            
            // 随机位置
            target.style.left = `${Math.random() * (activityArea.offsetWidth - 30)}px`;
            target.style.top = `${Math.random() * (activityArea.offsetHeight - 30)}px`;
            
            // 随机动画延迟
            target.style.animationDelay = `${Math.random() * 2}s`;
            
            // 点击收集
            target.addEventListener('click', (e) => {
                e.stopPropagation();
                challenge.collected++;
                collectedCount.textContent = `收集: ${challenge.collected}`;
                
                // 移除目标并添加爆炸效果
                const explosion = document.createElement('div');
                explosion.style.position = 'absolute';
                explosion.style.left = target.style.left;
                explosion.style.top = target.style.top;
                explosion.style.width = '60px';
                explosion.style.height = '60px';
                explosion.style.background = 'radial-gradient(circle, rgba(0,255,127,0.7) 0%, rgba(0,255,127,0) 70%)';
                explosion.style.borderRadius = '50%';
                explosion.style.animation = 'explode 0.5s forwards';
                
                activityArea.appendChild(explosion);
                target.remove();
                
                // 自动移除爆炸效果
                setTimeout(() => explosion.remove(), 500);
                
                // 检查是否完成
                if (challenge.collected >= challenge.targets) {
                    setTimeout(() => {
                        this.modal.container.style.display = 'none';
                        this.updateProgress(100);
                    }, 500);
                } else {
                    // 创建新目标
                    setTimeout(createTarget, Math.random() * 1000 + 500);
                }
            });
            
            activityArea.appendChild(target);
            
            // 自动移除未收集的目标
            setTimeout(() => {
                if (activityArea.contains(target)) {
                    target.remove();
                    createTarget();
                }
            }, 3000);
        };
        
        // 初始生成一些目标
        for (let i = 0; i < 3; i++) {
            setTimeout(createTarget, i * 500);
        }
    }
    
    // 渲染模拟挑战
    renderSimulationChallenge(challenge) {
        let html = `
            <div class="simulation-container">
                <p class="simulation-description">${challenge.description}</p>
                <div class="simulation-step" id="simulation-step">第1步：平衡测试</div>
                <div class="simulation-area" id="simulation-area">
                    <div class="balance-bar">
                        <div class="balance-indicator" id="balance-indicator"></div>
                    </div>
                </div>
            </div>
        `;
        
        this.modal.body.innerHTML = html;
        this.addSimulationStyles();
        
        // 初始化模拟测试
        this.initSimulation(challenge);
    }
    
    // 添加模拟样式
    addSimulationStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .simulation-container {
                text-align: center;
            }
            .simulation-description {
                margin-bottom: 20px;
                color: #b0e0e6;
            }
            .simulation-step {
                font-weight: bold;
                color: #00bcd4;
                margin-bottom: 20px;
            }
            .simulation-area {
                width: 100%;
                height: 200px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: rgba(255,255,255,0.05);
                border-radius: 10px;
            }
            .balance-bar {
                width: 80%;
                height: 20px;
                background: rgba(255,255,255,0.1);
                border-radius: 10px;
                position: relative;
                overflow: hidden;
            }
            .balance-indicator {
                width: 20%;
                height: 100%;
                background: linear-gradient(90deg, #00bcd4, #00ff7f);
                border-radius: 10px;
                position: absolute;
                left: 40%;
                transition: left 0.1s ease;
            }
        `;
        document.head.appendChild(style);
    }
    
    // 初始化模拟测试
    initSimulation(challenge) {
        const indicator = document.getElementById('balance-indicator');
        const stepText = document.getElementById('simulation-step');
        let currentStep = 1;
        let position = 40;
        let direction = 1;
        let stabilityCount = 0;
        
        // 平衡测试动画
        const balanceInterval = setInterval(() => {
            // 随机移动指示器
            position += (Math.random() * 3 - 1.5) * direction;
            
            // 边界检查
            if (position <= 0) {
                position = 0;
                direction = 1;
            } else if (position >= 80) {
                position = 80;
                direction = -1;
            }
            
            indicator.style.left = `${position}%`;
            
            // 检查是否稳定在中间区域
            if (position >= 35 && position <= 45) {
                stabilityCount++;
            } else {
                stabilityCount = 0;
            }
            
            // 如果稳定时间足够，完成当前步骤
            if (stabilityCount > 30) {
                currentStep++;
                
                if (currentStep > challenge.steps) {
                    clearInterval(balanceInterval);
                    this.modal.container.style.display = 'none';
                    this.updateProgress(100);
                } else {
                    stepText.textContent = `第${currentStep}步：反应测试`;
                    stabilityCount = 0;
                    
                    // 第二步骤：反应测试
                    if (currentStep === 2) {
                        this.startReactionTest();
                    }
                }
            }
        }, 50);
    }
    
    // 开始反应测试
    startReactionTest() {
        const simulationArea = document.getElementById('simulation-area');
        simulationArea.innerHTML = `
            <div class="reaction-area">
                <div id="reaction-target" class="reaction-target">点击我！</div>
                <p id="reaction-hint" class="reaction-hint">准备...</p>
            </div>
        `;
        
        const target = document.getElementById('reaction-target');
        const hint = document.getElementById('reaction-hint');
        
        // 添加反应测试样式
        const style = document.createElement('style');
        style.textContent = `
            .reaction-area {
                position: relative;
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .reaction-target {
                width: 80px;
                height: 80px;
                background: rgba(255,107,107,0.5);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
                cursor: pointer;
                opacity: 0;
                transition: all 0.3s ease;
            }
            .reaction-target.active {
                opacity: 1;
                background: rgba(255,107,107,0.9);
            }
            .reaction-hint {
                position: absolute;
                bottom: 20px;
                color: #00bcd4;
            }
        `;
        document.head.appendChild(style);
        
        // 随机时间后显示目标
        setTimeout(() => {
            hint.textContent = '点击红色目标！';
            target.classList.add('active');
            
            // 点击目标完成测试
            target.addEventListener('click', () => {
                hint.textContent = '反应迅速！准备下一步...';
                target.classList.remove('active');
                
                setTimeout(() => {
                    // 第三步骤：综合测试
                    this.startFinalTest();
                }, 1000);
            });
        }, Math.random() * 3000 + 2000);
    }
    
    // 开始最终测试
    startFinalTest() {
        const simulationArea = document.getElementById('simulation-area');
        const stepText = document.getElementById('simulation-step');
        
        stepText.textContent = '第3步：综合测试';
        
        simulationArea.innerHTML = `
            <div class="final-test">
                <p>模拟太空任务成功完成！</p>
                <button class="btn-primary" id="complete-test">完成测试</button>
            </div>
        `;
        
        // 添加最终测试样式
        const style = document.createElement('style');
        style.textContent = `
            .final-test {
                text-align: center;
            }
            .final-test p {
                color: #00ff7f;
                font-size: 1.2rem;
                margin-bottom: 30px;
            }
        `;
        document.head.appendChild(style);
        
        // 绑定完成按钮事件
        document.getElementById('complete-test').addEventListener('click', () => {
            this.modal.container.style.display = 'none';
            this.updateProgress(100);
        });
    }
    
    // 提交挑战答案
    submitChallenge() {
        // 对于互动型挑战，直接完成当前挑战
        const activeChallenge = this.challenges[this.currentLevel];
        if (activeChallenge) {
            this.modal.container.style.display = 'none';
            
            // 根据不同类型的挑战提供反馈
            if (activeChallenge.type === 'puzzle') {
                alert('学术旅程拼图挑战完成！');
            } else if (activeChallenge.type === 'activity') {
                alert('科研成果收集挑战完成！');
            } else if (activeChallenge.type === 'simulation') {
                alert('航天员选拔测试挑战完成！');
            } else if (activeChallenge.type === 'lightup') {
                alert('荣誉墙点亮挑战完成！');
            }
            
            // 更新进度
            this.updateProgress(100);
        }
    }
    
    // 关闭模态框
    closeModal() {
        this.modal.container.style.display = 'none';
    }
    
    // 重新开始游戏
    restartGame() {
        // 停止计时器
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
        
        // 重置所有关卡状态
        document.querySelectorAll('.level-completion').forEach(screen => {
            screen.style.display = 'none';
        });
        
        document.querySelectorAll('.level-content > div:not(.level-completion)').forEach(content => {
            content.style.display = 'block';
        });
        
        // 返回开始界面
        this.goToLevel('start');
    }
}

// 页面加载完成后初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    const game = new SpaceDreamGame();
    
    // 添加动画效果样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes explode {
            0% {
                transform: scale(0);
                opacity: 1;
            }
            100% {
                transform: scale(1);
                opacity: 0;
            }
        }
        
        /* 演讲模式提示样式 */
        .presentation-tip {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: rgba(0, 188, 212, 0.2);
            border: 1px solid #00bcd4;
            border-radius: 10px;
            padding: 15px;
            color: #00bcd4;
            font-size: 0.9rem;
            max-width: 300px;
            backdrop-filter: blur(10px);
            z-index: 999;
            animation: slide-in 0.5s ease-out;
        }
        
        @keyframes slide-in {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        /* 添加演讲模式提示 */
        .presentation-tip::before {
            content: '💡 演讲提示';
            display: block;
            font-weight: bold;
            margin-bottom: 5px;
        }
    `;
    document.head.appendChild(style);
    
    // 添加演讲模式提示
    setTimeout(() => {
        const tip = document.createElement('div');
        tip.classList.add('presentation-tip');
        tip.innerHTML = '点击任务按钮开始互动挑战，所有挑战均为互动形式，适合演讲展示。使用鼠标点击、拖拽等操作完成挑战。';
        document.body.appendChild(tip);
        
        // 3秒后自动隐藏提示
        setTimeout(() => {
            tip.style.transition = 'all 0.5s ease-out';
            tip.style.opacity = '0';
            tip.style.transform = 'translateX(100%)';
            setTimeout(() => tip.remove(), 500);
        }, 5000);
    }, 2000);
});