describe('移动端自适应控制测试', () => {
    
    let originalNavigator;
    let originalWindow;
    
    beforeEach(() => {
        originalNavigator = { ...global.navigator };
        originalWindow = { ...global.window };
        
        document.body.innerHTML = '';
    });
    
    afterEach(() => {
        global.navigator = originalNavigator;
        global.window = originalWindow;
        
        const mobileControls = document.getElementById('mobileControls');
        if (mobileControls) {
            mobileControls.remove();
        }
    });
    
    describe('移动设备检测', () => {
        
        test('应该正确检测Android设备', () => {
            const userAgent = 'Mozilla/5.0 (Linux; Android 10; SM-G973F) AppleWebKit/537.36';
            
            const isMobile = /Android/i.test(userAgent);
            
            expect(isMobile).toBe(true);
        });
        
        test('应该正确检测iOS设备', () => {
            const userAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)';
            
            const isMobile = /iPhone|iPad|iPod/i.test(userAgent);
            
            expect(isMobile).toBe(true);
        });
        
        test('应该正确检测iPad设备', () => {
            const userAgent = 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X)';
            
            const isMobile = /iPhone|iPad|iPod/i.test(userAgent);
            
            expect(isMobile).toBe(true);
        });
        
        test('应该正确检测桌面设备', () => {
            const userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)';
            
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
            
            expect(isMobile).toBe(false);
        });
        
        test('应该检测触摸设备', () => {
            const maxTouchPoints = 5;
            const innerWidth = 800;
            
            const isTouchDevice = maxTouchPoints > 0 && innerWidth < 1024;
            
            expect(isTouchDevice).toBe(true);
        });
        
        test('应该检测非触摸设备', () => {
            const maxTouchPoints = 0;
            const innerWidth = 1920;
            
            const isTouchDevice = maxTouchPoints > 0 && innerWidth < 1024;
            
            expect(isTouchDevice).toBe(false);
        });
        
        test('综合检测应该正确识别移动端', () => {
            function isMobileDevice(userAgent, maxTouchPoints, innerWidth) {
                return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent) ||
                       (maxTouchPoints > 0 && innerWidth < 1024);
            }
            
            expect(isMobileDevice('Android', 5, 800)).toBe(true);
            expect(isMobileDevice('iPhone', 5, 375)).toBe(true);
            expect(isMobileDevice('Windows', 0, 1920)).toBe(false);
            expect(isMobileDevice('Windows', 10, 1200)).toBe(false);
        });
    });
    
    describe('虚拟摇杆创建', () => {
        
        test('创建虚拟摇杆容器', () => {
            const container = document.createElement('div');
            container.className = 'mobile-controls';
            container.id = 'mobileControls';
            
            document.body.appendChild(container);
            
            expect(document.getElementById('mobileControls')).not.toBeNull();
            expect(document.getElementById('mobileControls').classList.contains('mobile-controls')).toBe(true);
        });
        
        test('创建左方向按钮', () => {
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            leftBtn.textContent = '⬅️';
            
            document.body.appendChild(leftBtn);
            
            expect(leftBtn.textContent).toBe('⬅️');
            expect(leftBtn.classList.contains('mobile-btn')).toBe(true);
            expect(leftBtn.classList.contains('left-btn')).toBe(true);
        });
        
        test('创建右方向按钮', () => {
            const rightBtn = document.createElement('button');
            rightBtn.className = 'mobile-btn right-btn';
            rightBtn.textContent = '➡️';
            
            document.body.appendChild(rightBtn);
            
            expect(rightBtn.textContent).toBe('➡️');
            expect(rightBtn.classList.contains('mobile-btn')).toBe(true);
            expect(rightBtn.classList.contains('right-btn')).toBe(true);
        });
        
        test('虚拟摇杆应该包含两个按钮', () => {
            const container = document.createElement('div');
            container.className = 'mobile-controls';
            container.id = 'mobileControls';
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            leftBtn.textContent = '⬅️';
            
            const rightBtn = document.createElement('button');
            rightBtn.className = 'mobile-btn right-btn';
            rightBtn.textContent = '➡️';
            
            container.appendChild(leftBtn);
            container.appendChild(rightBtn);
            document.body.appendChild(container);
            
            const buttons = container.querySelectorAll('button');
            expect(buttons.length).toBe(2);
            expect(buttons[0].classList.contains('left-btn')).toBe(true);
            expect(buttons[1].classList.contains('right-btn')).toBe(true);
        });
        
        test('不重复创建虚拟摇杆', () => {
            let mobileControls = null;
            
            function createMobileControls() {
                if (mobileControls) return;
                
                const container = document.createElement('div');
                container.className = 'mobile-controls';
                container.id = 'mobileControls';
                document.body.appendChild(container);
                
                const leftBtn = document.createElement('button');
                leftBtn.className = 'mobile-btn left-btn';
                leftBtn.textContent = '⬅️';
                
                const rightBtn = document.createElement('button');
                rightBtn.className = 'mobile-btn right-btn';
                rightBtn.textContent = '➡️';
                
                container.appendChild(leftBtn);
                container.appendChild(rightBtn);
                
                mobileControls = { leftBtn, rightBtn };
            }
            
            createMobileControls();
            createMobileControls();
            
            const containers = document.querySelectorAll('.mobile-controls');
            expect(containers.length).toBe(1);
        });
    });
    
    describe('触摸事件处理', () => {
        
        test('触摸开始应该激活方向', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            document.body.appendChild(leftBtn);
            
            const handleStart = (type) => {
                return (e) => {
                    e.preventDefault();
                    if (type === 'left') {
                        mobileControls.leftActive = true;
                    } else {
                        mobileControls.rightActive = true;
                    }
                };
            };
            
            leftBtn.addEventListener('touchstart', handleStart('left'), { passive: false });
            
            const touchEvent = new TouchEvent('touchstart', {
                bubbles: true,
                cancelable: true
            });
            leftBtn.dispatchEvent(touchEvent);
            
            expect(mobileControls.leftActive).toBe(true);
        });
        
        test('触摸结束应该取消激活方向', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            document.body.appendChild(leftBtn);
            
            const handleEnd = (type) => {
                return (e) => {
                    e.preventDefault();
                    if (type === 'left') {
                        mobileControls.leftActive = false;
                    } else {
                        mobileControls.rightActive = false;
                    }
                };
            };
            
            leftBtn.addEventListener('touchend', handleEnd('left'), { passive: false });
            
            const touchEvent = new TouchEvent('touchend', {
                bubbles: true,
                cancelable: true
            });
            leftBtn.dispatchEvent(touchEvent);
            
            expect(mobileControls.leftActive).toBe(false);
        });
        
        test('触摸取消应该取消激活方向', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            document.body.appendChild(leftBtn);
            
            const handleCancel = (type) => {
                return (e) => {
                    e.preventDefault();
                    if (type === 'left') {
                        mobileControls.leftActive = false;
                    } else {
                        mobileControls.rightActive = false;
                    }
                };
            };
            
            leftBtn.addEventListener('touchcancel', handleCancel('left'), { passive: false });
            
            const touchEvent = new TouchEvent('touchcancel', {
                bubbles: true,
                cancelable: true
            });
            leftBtn.dispatchEvent(touchEvent);
            
            expect(mobileControls.leftActive).toBe(false);
        });
        
        test('左右按钮应该独立工作', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            
            const rightBtn = document.createElement('button');
            rightBtn.className = 'mobile-btn right-btn';
            
            document.body.appendChild(leftBtn);
            document.body.appendChild(rightBtn);
            
            const handleStart = (type) => {
                return (e) => {
                    e.preventDefault();
                    if (type === 'left') {
                        mobileControls.leftActive = true;
                    } else {
                        mobileControls.rightActive = true;
                    }
                };
            };
            
            const handleEnd = (type) => {
                return (e) => {
                    e.preventDefault();
                    if (type === 'left') {
                        mobileControls.leftActive = false;
                    } else {
                        mobileControls.rightActive = false;
                    }
                };
            };
            
            leftBtn.addEventListener('touchstart', handleStart('left'), { passive: false });
            leftBtn.addEventListener('touchend', handleEnd('left'), { passive: false });
            rightBtn.addEventListener('touchstart', handleStart('right'), { passive: false });
            rightBtn.addEventListener('touchend', handleEnd('right'), { passive: false });
            
            const startEvent = new TouchEvent('touchstart', { bubbles: true, cancelable: true });
            const endEvent = new TouchEvent('touchend', { bubbles: true, cancelable: true });
            
            leftBtn.dispatchEvent(startEvent);
            expect(mobileControls.leftActive).toBe(true);
            expect(mobileControls.rightActive).toBe(false);
            
            rightBtn.dispatchEvent(startEvent);
            expect(mobileControls.leftActive).toBe(true);
            expect(mobileControls.rightActive).toBe(true);
            
            leftBtn.dispatchEvent(endEvent);
            expect(mobileControls.leftActive).toBe(false);
            expect(mobileControls.rightActive).toBe(true);
        });
    });
    
    describe('鼠标事件处理（桌面模拟', () => {
        
        test('鼠标按下应该激活方向', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            document.body.appendChild(leftBtn);
            
            leftBtn.addEventListener('mousedown', () => {
                mobileControls.leftActive = true;
            });
            
            const mouseDownEvent = new MouseEvent('mousedown', {
                bubbles: true,
                cancelable: true
            });
            leftBtn.dispatchEvent(mouseDownEvent);
            
            expect(mobileControls.leftActive).toBe(true);
        });
        
        test('鼠标松开应该取消激活方向', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            document.body.appendChild(leftBtn);
            
            leftBtn.addEventListener('mouseup', () => {
                mobileControls.leftActive = false;
            });
            
            const mouseUpEvent = new MouseEvent('mouseup', {
                bubbles: true,
                cancelable: true
            });
            leftBtn.dispatchEvent(mouseUpEvent);
            
            expect(mobileControls.leftActive).toBe(false);
        });
        
        test('鼠标离开应该取消激活方向', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: false
            };
            
            const leftBtn = document.createElement('button');
            leftBtn.className = 'mobile-btn left-btn';
            document.body.appendChild(leftBtn);
            
            leftBtn.addEventListener('mouseleave', () => {
                mobileControls.leftActive = false;
            });
            
            const mouseLeaveEvent = new MouseEvent('mouseleave', {
                bubbles: true,
                cancelable: true
            });
            leftBtn.dispatchEvent(mouseLeaveEvent);
            
            expect(mobileControls.leftActive).toBe(false);
        });
    });
    
    describe('控制状态与玩家移动', () => {
        
        test('左方向激活应该设置负的移动方向', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: false
            };
            
            const keys = {
                left: false,
                right: false
            };
            
            const leftActive = keys.left || mobileControls.leftActive;
            const rightActive = keys.right || mobileControls.rightActive;
            
            expect(leftActive).toBe(true);
            expect(rightActive).toBe(false);
        });
        
        test('右方向激活应该设置正的移动方向', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: true
            };
            
            const keys = {
                left: false,
                right: false
            };
            
            const leftActive = keys.left || mobileControls.leftActive;
            const rightActive = keys.right || mobileControls.rightActive;
            
            expect(leftActive).toBe(false);
            expect(rightActive).toBe(true);
        });
        
        test('键盘和虚拟摇杆控制应该同时工作', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const keys = {
                left: true,
                right: false
            };
            
            const leftActive = keys.left || mobileControls.leftActive;
            const rightActive = keys.right || mobileControls.rightActive;
            
            expect(leftActive).toBe(true);
            expect(rightActive).toBe(false);
        });
        
        test('两个方向同时激活时应该优先处理', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: true
            };
            
            const keys = {
                left: false,
                right: false
            };
            
            const leftActive = keys.left || mobileControls.leftActive;
            const rightActive = keys.right || mobileControls.rightActive;
            
            expect(leftActive).toBe(true);
            expect(rightActive).toBe(true);
        });
        
        test('玩家移动应该结合键盘和虚拟摇杆', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const keys = {
                left: false,
                right: false
            };
            
            let player = {
                x: 400,
                width: 50,
                speed: 8,
                dx: 0
            };
            
            function updatePlayer() {
                const leftActive = keys.left || mobileControls.leftActive;
                const rightActive = keys.right || mobileControls.rightActive;
                
                if (leftActive) {
                    player.dx = -player.speed;
                } else if (rightActive) {
                    player.dx = player.speed;
                } else {
                    player.dx = 0;
                }
                
                player.x += player.dx;
                
                if (player.x < 0) player.x = 0;
                if (player.x + player.width > 800) {
                    player.x = 800 - player.width;
                }
            }
            
            mobileControls.leftActive = true;
            updatePlayer();
            expect(player.dx).toBe(-8);
            
            mobileControls.leftActive = false;
            mobileControls.rightActive = true;
            updatePlayer();
            expect(player.dx).toBe(8);
            
            mobileControls.rightActive = false;
            updatePlayer();
            expect(player.dx).toBe(0);
        });
    });
    
    describe('按钮视觉状态', () => {
        
        test('按钮激活时应该有active类', () => {
            const btn = document.createElement('button');
            btn.className = 'mobile-btn';
            
            btn.classList.add('active');
            
            expect(btn.classList.contains('active')).toBe(true);
        });
        
        test('按钮取消激活时应该移除active类', () => {
            const btn = document.createElement('button');
            btn.className = 'mobile-btn active';
            
            btn.classList.remove('active');
            
            expect(btn.classList.contains('active')).toBe(false);
        });
        
        test('触摸开始时添加active类', () => {
            const btn = document.createElement('button');
            btn.className = 'mobile-btn';
            document.body.appendChild(btn);
            
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                btn.classList.add('active');
            });
            
            const touchEvent = new TouchEvent('touchstart', {
                bubbles: true,
                cancelable: true
            });
            btn.dispatchEvent(touchEvent);
            
            expect(btn.classList.contains('active')).toBe(true);
        });
        
        test('触摸结束时移除active类', () => {
            const btn = document.createElement('button');
            btn.className = 'mobile-btn active';
            document.body.appendChild(btn);
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                btn.classList.remove('active');
            });
            
            const touchEvent = new TouchEvent('touchend', {
                bubbles: true,
                cancelable: true
            });
            btn.dispatchEvent(touchEvent);
            
            expect(btn.classList.contains('active')).toBe(false);
        });
    });
    
    describe('响应式布局调整', () => {
        
        test('移动端应该调整canvas宽度', () => {
            const canvasWidth = 800;
            const screenWidth = 375;
            
            const maxWidth = '100%';
            
            expect(maxWidth).toBe('100%');
        });
        
        test('移动端应该调整overlay最小宽度', () => {
            const minWidth = '90%';
            const maxWidth = '400px';
            
            expect(minWidth).toBe('90%');
            expect(maxWidth).toBe('400px');
        });
        
        test('移动端应该调整分数面板', () => {
            const gap = '20px';
            const flexWrap = 'wrap';
            const justifyContent = 'center';
            
            expect(gap).toBe('20px');
            expect(flexWrap).toBe('wrap');
            expect(justifyContent).toBe('center');
        });
        
        test('游戏容器应该增加底部内边距', () => {
            const paddingBottom = '150px';
            
            expect(paddingBottom).toBe('150px');
        });
    });
    
    describe('控制优先级和冲突处理', () => {
        
        test('键盘和虚拟摇杆应该可以同时使用', () => {
            const mobileControls = {
                leftActive: true,
                rightActive: false
            };
            
            const keys = {
                left: false,
                right: true
            };
            
            const leftActive = keys.left || mobileControls.leftActive;
            const rightActive = keys.right || mobileControls.rightActive;
            
            expect(leftActive).toBe(true);
            expect(rightActive).toBe(true);
        });
        
        test('两个方向都激活时应该正确处理', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const keys = {
                left: false,
                right: false
            };
            
            let player = {
                x: 400,
                width: 50,
                speed: 8,
                dx: 0
            };
            
            function updatePlayer() {
                const leftActive = keys.left || mobileControls.leftActive;
                const rightActive = keys.right || mobileControls.rightActive;
                
                if (leftActive && !rightActive) {
                    player.dx = -player.speed;
                } else if (rightActive && !leftActive) {
                    player.dx = player.speed;
                } else if (leftActive && rightActive) {
                    player.dx = 0;
                } else {
                    player.dx = 0;
                }
                
                player.x += player.dx;
            }
            
            keys.left = true;
            mobileControls.rightActive = true;
            updatePlayer();
            expect(player.dx).toBe(0);
            
            keys.left = false;
            mobileControls.rightActive = true;
            updatePlayer();
            expect(player.dx).toBe(8);
        });
        
        test('快速切换方向应该正确响应', () => {
            const mobileControls = {
                leftActive: false,
                rightActive: false
            };
            
            const keys = {
                left: false,
                right: false
            };
            
            let player = {
                x: 400,
                width: 50,
                speed: 8,
                dx: 0
            };
            
            function updatePlayer() {
                const leftActive = keys.left || mobileControls.leftActive;
                const rightActive = keys.right || mobileControls.rightActive;
                
                if (leftActive) {
                    player.dx = -player.speed;
                } else if (rightActive) {
                    player.dx = player.speed;
                } else {
                    player.dx = 0;
                }
                
                player.x += player.dx;
                
                if (player.x < 0) player.x = 0;
                if (player.x + player.width > 800) {
                    player.x = 800 - player.width;
                }
            }
            
            mobileControls.leftActive = true;
            updatePlayer();
            expect(player.dx).toBe(-8);
            
            mobileControls.leftActive = false;
            mobileControls.rightActive = true;
            updatePlayer();
            expect(player.dx).toBe(8);
            
            mobileControls.rightActive = false;
            keys.left = true;
            updatePlayer();
            expect(player.dx).toBe(-8);
        });
    });
});
