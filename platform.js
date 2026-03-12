// 实时时间更新
function updateTime() {
    const now = new Date();
    const timeString = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }).replace(/\//g, '-');
    document.getElementById('currentTime').textContent = timeString;
}

// 任务计时器
let missionStartTime = Date.now() - (2 * 3600 + 15 * 60 + 32) * 1000;
function updateMissionTimer() {
    const elapsed = Date.now() - missionStartTime;
    const hours = Math.floor(elapsed / 3600000);
    const minutes = Math.floor((elapsed % 3600000) / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    
    const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    document.getElementById('missionTimer').textContent = timeString;
}

setInterval(updateTime, 1000);
setInterval(updateMissionTimer, 1000);
updateTime();
updateMissionTimer();

// 初始化地图
let mainMap, miniMap;
let droneMarker, targetMarkers = [];
let flightPath;

function initMaps() {
    // 主地图
    mainMap = L.map('mainMap').setView([39.9042, 116.4074], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(mainMap);

    // 小地图
    miniMap = L.map('miniMap').setView([39.9042, 116.4074], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(miniMap);

    // 添加无人机标记
    const droneIcon = L.divIcon({
        className: 'drone-map-marker',
        html: '<div style="background: #00a8e8; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,168,232,0.8);"></div>',
        iconSize: [20, 20]
    });

    droneMarker = L.marker([39.9042, 116.4074], { icon: droneIcon }).addTo(mainMap);
    droneMarker.bindPopup('<b>搜救-01号</b><br>飞行模态<br>高度: 45m');

    // 添加目标标记
    const targetIcon = L.divIcon({
        className: 'target-map-marker',
        html: '<div style="background: #dc3545; width: 16px; height: 16px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 8px rgba(220,53,69,0.8);"></div>',
        iconSize: [16, 16]
    });

    const target1 = L.marker([39.9038, 116.4082], { icon: targetIcon }).addTo(mainMap);
    target1.bindPopup('<b>疑似人员 #1</b><br>置信度: 95%');
    targetMarkers.push(target1);

    // 添加飞行路径
    const pathCoords = [
        [39.9042, 116.4074],
        [39.9040, 116.4078],
        [39.9038, 116.4082],
        [39.9036, 116.4086]
    ];
    flightPath = L.polyline(pathCoords, {
        color: '#ffc107',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 5'
    }).addTo(mainMap);

    // 添加搜索区域
    const searchArea = L.circle([39.9042, 116.4074], {
        color: '#00a8e8',
        fillColor: '#00a8e8',
        fillOpacity: 0.1,
        radius: 500
    }).addTo(mainMap);
}

// 模拟无人机位置更新
function updateDronePosition() {
    if (droneMarker) {
        const currentPos = droneMarker.getLatLng();
        const newLat = currentPos.lat + (Math.random() - 0.5) * 0.0001;
        const newLng = currentPos.lng + (Math.random() - 0.5) * 0.0001;
        droneMarker.setLatLng([newLat, newLng]);
        
        // 更新飞行路径
        const pathCoords = flightPath.getLatLngs();
        pathCoords.push([newLat, newLng]);
        if (pathCoords.length > 20) pathCoords.shift();
        flightPath.setLatLngs(pathCoords);
    }
}

setInterval(updateDronePosition, 2000);

// 初始化视频画布
function initVideoCanvas() {
    const canvases = ['mainVideo', 'thermalVideo', 'drone2Video'];
    
    canvases.forEach(id => {
        const canvas = document.getElementById(id);
        if (canvas) {
            const ctx = canvas.getContext('2d');
            const parent = canvas.parentElement;
            canvas.width = parent.clientWidth;
            canvas.height = parent.clientHeight;
            
            // 绘制模拟视频帧
            if (id === 'mainVideo') {
                drawMainVideo(ctx, canvas.width, canvas.height);
            } else if (id === 'thermalVideo') {
                drawThermalVideo(ctx, canvas.width, canvas.height);
            } else {
                drawOfflineVideo(ctx, canvas.width, canvas.height);
            }
        }
    });
}

function drawMainVideo(ctx, width, height) {
    // 模拟森林场景
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#87CEEB');
    gradient.addColorStop(0.6, '#228B22');
    gradient.addColorStop(1, '#006400');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // 添加噪点模拟视频质感
    for (let i = 0; i < 1000; i++) {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
        ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2);
    }
    
    // 绘制十字准星
    ctx.strokeStyle = 'rgba(0, 168, 232, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 20, height / 2);
    ctx.lineTo(width / 2 + 20, height / 2);
    ctx.moveTo(width / 2, height / 2 - 20);
    ctx.lineTo(width / 2, height / 2 + 20);
    ctx.stroke();
    
    // 绘制目标框
    ctx.strokeStyle = '#dc3545';
    ctx.lineWidth = 3;
    ctx.strokeRect(width * 0.6, height * 0.4, 80, 100);
    ctx.fillStyle = '#dc3545';
    ctx.font = '14px Arial';
    ctx.fillText('目标 95%', width * 0.6, height * 0.4 - 5);
}

function drawThermalVideo(ctx, width, height) {
    // 热成像效果
    const gradient = ctx.createRadialGradient(width * 0.6, height * 0.5, 20, width * 0.6, height * 0.5, 100);
    gradient.addColorStop(0, '#ff0000');
    gradient.addColorStop(0.3, '#ff7f00');
    gradient.addColorStop(0.6, '#ffff00');
    gradient.addColorStop(1, '#0000ff');
    
    ctx.fillStyle = '#000033';
    ctx.fillRect(0, 0, width, height);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // 热源标记
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.strokeRect(width * 0.55, height * 0.4, 60, 80);
    ctx.fillStyle = '#ff0000';
    ctx.font = '12px Arial';
    ctx.fillText('36.5°C', width * 0.55, height * 0.4 - 5);
}

function drawOfflineVideo(ctx, width, height) {
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#666';
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('信号丢失', width / 2, height / 2);
}

// 动画更新视频
function animateVideos() {
    initVideoCanvas();
}

setInterval(animateVideos, 100);

// 绘制仪表盘
function drawGauge(canvasId, value, max, label, color) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 45;
    
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制背景圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#2a3544';
    ctx.lineWidth = 8;
    ctx.stroke();
    
    // 绘制进度圆
    const angle = (value / max) * 2 * Math.PI - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, angle);
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // 绘制数值
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(value), centerX, centerY);
}

// 更新仪表盘
let altitude = 45;
let speed = 12;

function updateGauges() {
    // 模拟数据变化
    altitude += (Math.random() - 0.5) * 2;
    altitude = Math.max(0, Math.min(100, altitude));
    
    speed += (Math.random() - 0.5) * 1;
    speed = Math.max(0, Math.min(30, speed));
    
    drawGauge('altitudeGauge', altitude, 100, '高度', '#00a8e8');
    drawGauge('speedGauge', speed, 30, '速度', '#28a745');
}

setInterval(updateGauges, 1000);

// 无人机切换
document.querySelectorAll('.drone-item').forEach(item => {
    item.addEventListener('click', function() {
        document.querySelectorAll('.drone-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        
        const droneName = this.querySelector('.drone-name').textContent;
        console.log('切换到:', droneName);
    });
});

// 控制按钮事件
document.querySelectorAll('.control-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const action = this.querySelector('span:last-child').textContent;
        console.log('执行操作:', action);
        
        // 添加日志
        addLog('info', `执行操作: ${action}`);
    });
});

// 添加日志
function addLog(type, message) {
    const logContainer = document.querySelector('.message-log');
    const logItem = document.createElement('div');
    logItem.className = `log-item ${type}`;
    
    const now = new Date();
    const timeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    
    logItem.innerHTML = `
        <span class="log-time">${timeString}</span>
        <span class="log-message">${message}</span>
    `;
    
    logContainer.insertBefore(logItem, logContainer.firstChild);
    
    // 限制日志数量
    if (logContainer.children.length > 20) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

// 模拟日志生成
const logMessages = [
    { type: 'info', message: '正在扫描区域...' },
    { type: 'success', message: '数据传输正常' },
    { type: 'info', message: '电池状态良好' },
    { type: 'warning', message: '风速增大，请注意' }
];

setInterval(() => {
    const randomLog = logMessages[Math.floor(Math.random() * logMessages.length)];
    addLog(randomLog.type, randomLog.message);
}, 15000);

// 滑块控制
document.querySelectorAll('.control-slider').forEach(slider => {
    const valueSpan = slider.nextElementSibling;
    slider.addEventListener('input', function() {
        const value = this.value;
        const label = this.previousElementSibling.textContent;
        
        if (label.includes('云台')) {
            valueSpan.textContent = `${value}°`;
        } else if (label.includes('变焦')) {
            valueSpan.textContent = `${value}x`;
        }
    });
});

// 目标定位
document.querySelectorAll('.target-item .btn-small').forEach(btn => {
    btn.addEventListener('click', function() {
        const targetName = this.parentElement.querySelector('.target-name').textContent;
        console.log('定位目标:', targetName);
        addLog('info', `正在定位: ${targetName}`);
        
        // 地图居中到目标
        if (targetMarkers.length > 0) {
            mainMap.setView(targetMarkers[0].getLatLng(), 15);
        }
    });
});

// 视频控制按钮
document.querySelectorAll('.video-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const title = this.getAttribute('title');
        if (title) {
            console.log('视频操作:', title);
            addLog('info', `视频操作: ${title}`);
        }
    });
});

// 地图工具按钮
document.querySelectorAll('.map-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.map-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        
        const title = this.getAttribute('title');
        console.log('地图工具:', title);
    });
});

// 底部功能按钮
document.querySelectorAll('.footer-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const action = this.textContent.trim();
        console.log('功能:', action);
        addLog('info', `打开功能: ${action}`);
    });
});

// 模拟实时数据更新
function updateRealtimeData() {
    const dataRows = document.querySelectorAll('.realtime-data .data-value');
    
    if (dataRows.length >= 6) {
        // 高度
        dataRows[0].textContent = `${(45 + Math.random() * 2).toFixed(1)} m`;
        // 速度
        dataRows[1].textContent = `${(12 + Math.random() * 1).toFixed(1)} m/s`;
        // GPS精度
        dataRows[2].textContent = `±${(0.8 + Math.random() * 0.2).toFixed(1)} m`;
        // 风速
        dataRows[3].textContent = `${(3.2 + Math.random() * 0.5).toFixed(1)} m/s`;
        // 温度
        dataRows[4].textContent = `${(18.5 + Math.random() * 0.5).toFixed(1)} °C`;
        // 湿度
        dataRows[5].textContent = `${Math.round(65 + Math.random() * 2)} %`;
    }
}

setInterval(updateRealtimeData, 2000);

// 模拟电池消耗
let batteryLevel = 85;
function updateBattery() {
    batteryLevel -= 0.1;
    if (batteryLevel < 20) batteryLevel = 100;
    
    const batteryBar = document.querySelector('.status-item .progress-fill');
    const batteryValue = document.querySelector('.status-item .status-value');
    
    if (batteryBar && batteryValue) {
        batteryBar.style.width = `${batteryLevel}%`;
        batteryValue.textContent = `${Math.round(batteryLevel)}%`;
        
        // 更新颜色
        if (batteryLevel > 50) {
            batteryBar.style.background = '#28a745';
        } else if (batteryLevel > 20) {
            batteryBar.style.background = '#ffc107';
        } else {
            batteryBar.style.background = '#dc3545';
        }
        
        // 更新剩余时间
        const hours = Math.floor(batteryLevel / 25);
        const minutes = Math.round((batteryLevel % 25) * 2.4);
        const timeText = batteryBar.parentElement.nextElementSibling;
        if (timeText) {
            timeText.textContent = `剩余飞行时间: 约 ${hours}小时${minutes}分`;
        }
    }
}

setInterval(updateBattery, 5000);

// 窗口大小调整
window.addEventListener('resize', () => {
    if (mainMap) mainMap.invalidateSize();
    if (miniMap) miniMap.invalidateSize();
    initVideoCanvas();
});

// 页面加载完成后初始化
window.addEventListener('load', () => {
    initMaps();
    initVideoCanvas();
    updateGauges();
    
    console.log('三栖搜救无人机实时监控指挥平台已启动');
    addLog('success', '系统初始化完成');
    addLog('info', '开始执行搜救任务');
});

// 键盘快捷键
document.addEventListener('keydown', (e) => {
    // Ctrl + Space: 紧急停止
    if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        addLog('warning', '执行紧急停止！');
        console.log('紧急停止');
    }
    
    // Ctrl + R: 返航
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        addLog('info', '执行返航指令');
        console.log('返航');
    }
    
    // Ctrl + M: 模态切换
    if (e.ctrlKey && e.key === 'm') {
        e.preventDefault();
        addLog('info', '切换作业模态');
        console.log('模态切换');
    }
});

// 全屏功能
function toggleFullscreen(element) {
    if (!document.fullscreenElement) {
        element.requestFullscreen().catch(err => {
            console.log(`全屏错误: ${err.message}`);
        });
    } else {
        document.exitFullscreen();
    }
}

// 为视频容器添加双击全屏
document.querySelectorAll('.video-display').forEach(display => {
    display.addEventListener('dblclick', function() {
        toggleFullscreen(this.parentElement);
    });
});

// 性能监控
let frameCount = 0;
let lastTime = Date.now();

function monitorPerformance() {
    frameCount++;
    const currentTime = Date.now();
    
    if (currentTime - lastTime >= 1000) {
        const fps = frameCount;
        frameCount = 0;
        lastTime = currentTime;
        
        // 可以在这里显示FPS或其他性能指标
        // console.log('FPS:', fps);
    }
    
    requestAnimationFrame(monitorPerformance);
}

monitorPerformance();

// 数据导出功能
function exportMissionData() {
    const data = {
        mission: document.getElementById('missionName').textContent,
        duration: document.getElementById('missionTimer').textContent,
        timestamp: new Date().toISOString(),
        drone: {
            altitude: altitude,
            speed: speed,
            battery: batteryLevel
        },
        targets: []
    };
    
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mission_data_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    addLog('success', '任务数据已导出');
}

// WebSocket连接模拟（实际使用时连接真实服务器）
function initWebSocket() {
    // const ws = new WebSocket('ws://your-server:port');
    // ws.onmessage = (event) => {
    //     const data = JSON.parse(event.data);
    //     // 处理实时数据
    // };
    
    console.log('WebSocket连接已建立（模拟）');
}

initWebSocket();
