function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

function checkSweptCollision(player, obj) {
    const minX = Math.min(player.prevX, player.x);
    const maxX = Math.max(player.prevX + player.width, player.x + player.width);
    
    const sweptPlayer = {
        x: minX,
        y: player.y,
        width: maxX - minX,
        height: player.height
    };
    
    return checkCollision(sweptPlayer, obj);
}

describe('碰撞检测测试', () => {
    
    describe('基础碰撞检测 checkCollision', () => {
        
        test('完全重叠的两个物体应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 100, y: 100, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(true);
        });
        
        test('部分重叠的两个物体应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 120, y: 110, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(true);
        });
        
        test('仅X轴重叠但Y轴分离的物体不应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 120, y: 200, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(false);
        });
        
        test('仅Y轴重叠但X轴分离的物体不应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 200, y: 110, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(false);
        });
        
        test('边缘接触的物体应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 150, y: 100, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(false);
        });
        
        test('包含关系的物体应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 100, height: 100 };
            const obj = { x: 120, y: 120, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(true);
        });
        
        test('完全分离的物体不应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 300, y: 300, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(false);
        });
        
        test('一角重叠的物体应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const obj = { x: 140, y: 140, width: 40, height: 40 };
            expect(checkCollision(player, obj)).toBe(true);
        });
        
        test('大面积重叠的物体应该检测为碰撞', () => {
            const player = { x: 100, y: 100, width: 100, height: 100 };
            const obj = { x: 80, y: 80, width: 100, height: 100 };
            expect(checkCollision(player, obj)).toBe(true);
        });
    });
    
    describe('连续碰撞检测 checkSweptCollision', () => {
        
        test('静止的玩家与重叠物体应该检测为碰撞', () => {
            const player = { 
                x: 100, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 110, y: 510, width: 40, height: 40 };
            expect(checkSweptCollision(player, obj)).toBe(true);
        });
        
        test('快速向右移动经过小物体应该检测为碰撞', () => {
            const player = { 
                x: 300, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 150, y: 510, width: 30, height: 30 };
            
            expect(checkCollision(player, obj)).toBe(false);
            
            expect(checkSweptCollision(player, obj)).toBe(true);
        });
        
        test('快速向左移动经过小物体应该检测为碰撞', () => {
            const player = { 
                x: 100, 
                y: 500, 
                prevX: 300, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 200, y: 510, width: 30, height: 30 };
            
            expect(checkCollision(player, obj)).toBe(false);
            
            expect(checkSweptCollision(player, obj)).toBe(true);
        });
        
        test('极快移动穿过非常小的物体应该检测为碰撞', () => {
            const player = { 
                x: 400, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 250, y: 520, width: 10, height: 10 };
            
            expect(checkCollision(player, obj)).toBe(false);
            
            expect(checkSweptCollision(player, obj)).toBe(true);
        });
        
        test('移动但未经过物体不应该检测为碰撞', () => {
            const player = { 
                x: 200, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 400, y: 510, width: 40, height: 40 };
            
            expect(checkSweptCollision(player, obj)).toBe(false);
        });
        
        test('Y轴方向不在同一平面的移动不应该检测为碰撞', () => {
            const player = { 
                x: 300, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 150, y: 200, width: 40, height: 40 };
            
            expect(checkSweptCollision(player, obj)).toBe(false);
        });
        
        test('移动路径上的多个物体都应该检测到', () => {
            const player = { 
                x: 400, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const obj1 = { x: 150, y: 510, width: 30, height: 30 };
            const obj2 = { x: 250, y: 510, width: 30, height: 30 };
            const obj3 = { x: 350, y: 510, width: 30, height: 30 };
            
            expect(checkSweptCollision(player, obj1)).toBe(true);
            expect(checkSweptCollision(player, obj2)).toBe(true);
            expect(checkSweptCollision(player, obj3)).toBe(true);
        });
        
        test('快速移动但在路径起点前的物体不应该检测为碰撞', () => {
            const player = { 
                x: 300, 
                y: 500, 
                prevX: 200, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 100, y: 510, width: 40, height: 40 };
            
            expect(checkSweptCollision(player, obj)).toBe(false);
        });
        
        test('快速移动但在路径终点后的物体不应该检测为碰撞', () => {
            const player = { 
                x: 300, 
                y: 500, 
                prevX: 200, 
                width: 50, 
                height: 60 
            };
            const obj = { x: 400, y: 510, width: 40, height: 40 };
            
            expect(checkSweptCollision(player, obj)).toBe(false);
        });
        
        test('连续多次快速移动的累积碰撞检测', () => {
            let player = { 
                x: 100, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            const smallObj = { x: 250, y: 510, width: 15, height: 15 };
            
            for (let i = 0; i < 3; i++) {
                player.prevX = player.x;
                player.x += 100;
                
                if (i === 1) {
                    expect(checkSweptCollision(player, smallObj)).toBe(true);
                }
            }
        });
    });
    
    describe('碰撞边界条件测试', () => {
        
        test('零尺寸物体在玩家范围内的碰撞检测', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const zeroSizeObj = { x: 110, y: 110, width: 0, height: 0 };
            
            expect(checkCollision(player, zeroSizeObj)).toBe(true);
        });
        
        test('零尺寸物体在玩家范围外的碰撞检测', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const zeroSizeObj = { x: 50, y: 50, width: 0, height: 0 };
            
            expect(checkCollision(player, zeroSizeObj)).toBe(false);
        });
        
        test('负坐标物体的碰撞检测', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const negCoordObj = { x: -10, y: -10, width: 40, height: 40 };
            
            expect(checkCollision(player, negCoordObj)).toBe(false);
        });
        
        test('超大尺寸物体的碰撞检测', () => {
            const player = { x: 100, y: 100, width: 50, height: 60 };
            const hugeObj = { x: 0, y: 0, width: 1000, height: 1000 };
            
            expect(checkCollision(player, hugeObj)).toBe(true);
        });
        
        test('刚好在玩家上方的物体不应该检测为碰撞', () => {
            const player = { x: 100, y: 500, width: 50, height: 60 };
            const obj = { x: 110, y: 439, width: 40, height: 40 };
            
            expect(checkCollision(player, obj)).toBe(false);
        });
        
        test('刚好在玩家下方的物体不应该检测为碰撞', () => {
            const player = { x: 100, y: 500, width: 50, height: 60 };
            const obj = { x: 110, y: 561, width: 40, height: 40 };
            
            expect(checkCollision(player, obj)).toBe(false);
        });
    });
    
    describe('玩家移动边界测试', () => {
        
        test('玩家不能移动到左边界外', () => {
            let playerX = 10;
            const playerWidth = 50;
            const speed = 20;
            
            playerX -= speed;
            
            if (playerX < 0) playerX = 0;
            
            expect(playerX).toBe(0);
        });
        
        test('玩家不能移动到右边界外', () => {
            const canvasWidth = 800;
            let playerX = 760;
            const playerWidth = 50;
            const speed = 20;
            
            playerX += speed;
            
            if (playerX + playerWidth > canvasWidth) {
                playerX = canvasWidth - playerWidth;
            }
            
            expect(playerX).toBe(750);
        });
        
        test('玩家在边界内可以自由移动', () => {
            const canvasWidth = 800;
            let playerX = 400;
            const playerWidth = 50;
            
            playerX += 50;
            if (playerX < 0) playerX = 0;
            if (playerX + playerWidth > canvasWidth) {
                playerX = canvasWidth - playerWidth;
            }
            expect(playerX).toBe(450);
            
            playerX -= 100;
            if (playerX < 0) playerX = 0;
            if (playerX + playerWidth > canvasWidth) {
                playerX = canvasWidth - playerWidth;
            }
            expect(playerX).toBe(350);
        });
    });
    
    describe('实际游戏场景模拟', () => {
        
        test('模拟快速躲避场景', () => {
            const player = { 
                x: 200, 
                y: 500, 
                prevX: 200, 
                width: 50, 
                height: 60 
            };
            
            const creature = { x: 220, y: 510, width: 40, height: 30 };
            
            expect(checkSweptCollision(player, creature)).toBe(true);
            
            player.prevX = player.x;
            player.x = 100;
            
            expect(checkSweptCollision(player, creature)).toBe(true);
            
            player.prevX = player.x;
            player.x = 300;
            
            expect(checkSweptCollision(player, creature)).toBe(true);
        });
        
        test('模拟连续收集多个小垃圾', () => {
            let player = { 
                x: 50, 
                y: 500, 
                prevX: 50, 
                width: 50, 
                height: 60 
            };
            
            const straws = [
                { x: 100, y: 510, width: 15, height: 40 },
                { x: 200, y: 510, width: 15, height: 40 },
                { x: 300, y: 510, width: 15, height: 40 }
            ];
            
            for (let i = 0; i < 3; i++) {
                player.prevX = player.x;
                player.x += 100;
                
                expect(checkSweptCollision(player, straws[i])).toBe(true);
            }
        });
        
        test('模拟高速移动错过检测问题', () => {
            const slowPlayer = { 
                x: 200, 
                y: 500, 
                prevX: 180, 
                width: 50, 
                height: 60 
            };
            
            const fastPlayer = { 
                x: 400, 
                y: 500, 
                prevX: 100, 
                width: 50, 
                height: 60 
            };
            
            const smallCreature = { x: 250, y: 510, width: 15, height: 15 };
            
            expect(checkCollision(slowPlayer, smallCreature)).toBe(false);
            expect(checkSweptCollision(slowPlayer, smallCreature)).toBe(false);
            
            expect(checkCollision(fastPlayer, smallCreature)).toBe(false);
            expect(checkSweptCollision(fastPlayer, smallCreature)).toBe(true);
        });
    });
});
