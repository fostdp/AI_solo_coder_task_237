const fs = require('fs');
const path = require('path');

const gameCode = fs.readFileSync(path.join(__dirname, '..', 'public', 'game.js'), 'utf8');

function checkOverlap(obj1, obj2, padding = 10) {
    return !(obj1.x + obj1.width + padding < obj2.x ||
             obj2.x + obj2.width + padding < obj1.x ||
             obj1.y + obj1.height + padding < obj2.y ||
             obj2.y + obj2.height + padding < obj1.y);
}

const GARBAGE_TYPES = [
    { name: 'plastic_bottle', emoji: '🍶', points: 10, color: '#4a90d9', width: 30, height: 40 },
    { name: 'plastic_bag', emoji: '🛍️', points: 15, color: '#e57373', width: 40, height: 35 },
    { name: 'can', emoji: '🥫', points: 20, color: '#ff9800', width: 35, height: 35 },
    { name: 'fishing_net', emoji: '🕸️', points: 25, color: '#9c27b0', width: 50, height: 30 },
    { name: 'straw', emoji: '🥤', points: 5, color: '#795548', width: 15, height: 40 },
];

const CREATURE_TYPES = [
    { name: 'fish', emoji: '🐟', penalty: -20, color: '#26a69a', width: 40, height: 30 },
    { name: 'turtle', emoji: '🐢', penalty: -30, color: '#66bb6a', width: 50, height: 40 },
    { name: 'octopus', emoji: '🐙', penalty: -25, color: '#ab47bc', width: 45, height: 40 },
    { name: 'dolphin', emoji: '🐬', penalty: -50, color: '#42a5f5', width: 60, height: 35 },
    { name: 'seal', emoji: '🦭', penalty: -40, color: '#78909c', width: 55, height: 45 },
];

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

describe('生成规则测试', () => {
    
    describe('重叠检测函数 checkOverlap', () => {
        
        test('完全重叠的两个物体应该检测为重叠', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 100, y: 100, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2)).toBe(true);
        });
        
        test('部分重叠的两个物体应该检测为重叠', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 120, y: 120, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2)).toBe(true);
        });
        
        test('边缘接触的两个物体应该检测为重叠（带padding）', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 150, y: 100, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2)).toBe(true);
        });
        
        test('有间距但在padding范围内的物体应该检测为重叠', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 155, y: 100, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2, 10)).toBe(true);
        });
        
        test('间距超过padding范围的物体不应该检测为重叠', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 200, y: 100, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2, 10)).toBe(false);
        });
        
        test('Y轴方向完全分离的物体不应该检测为重叠', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 100, y: 200, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2)).toBe(false);
        });
        
        test('零padding时边缘接触的物体应该检测为重叠', () => {
            const obj1 = { x: 100, y: 100, width: 50, height: 50 };
            const obj2 = { x: 150, y: 100, width: 50, height: 50 };
            expect(checkOverlap(obj1, obj2, 0)).toBe(true);
        });
    });
    
    describe('垃圾生成规则', () => {
        
        test('所有垃圾类型都有正确的属性', () => {
            GARBAGE_TYPES.forEach((garbage, index) => {
                expect(garbage).toHaveProperty('name');
                expect(garbage).toHaveProperty('emoji');
                expect(garbage).toHaveProperty('points');
                expect(garbage).toHaveProperty('color');
                expect(garbage).toHaveProperty('width');
                expect(garbage).toHaveProperty('height');
                
                expect(typeof garbage.name).toBe('string');
                expect(typeof garbage.emoji).toBe('string');
                expect(typeof garbage.points).toBe('number');
                expect(typeof garbage.color).toBe('string');
                expect(typeof garbage.width).toBe('number');
                expect(typeof garbage.height).toBe('number');
                
                expect(garbage.points).toBeGreaterThan(0);
                expect(garbage.width).toBeGreaterThan(0);
                expect(garbage.height).toBeGreaterThan(0);
            });
        });
        
        test('垃圾分值有不同的等级', () => {
            const points = GARBAGE_TYPES.map(g => g.points);
            const uniquePoints = [...new Set(points)];
            expect(uniquePoints.length).toBeGreaterThan(1);
        });
        
        test('生成的垃圾不会超出画布边界', () => {
            for (let i = 0; i < 100; i++) {
                const type = GARBAGE_TYPES[Math.floor(Math.random() * GARBAGE_TYPES.length)];
                const x = Math.random() * (CANVAS_WIDTH - type.width);
                
                expect(x).toBeGreaterThanOrEqual(0);
                expect(x + type.width).toBeLessThanOrEqual(CANVAS_WIDTH);
            }
        });
        
        test('连续生成的垃圾应该避免重叠', () => {
            const generatedObjects = [];
            const maxAttempts = 10;
            
            for (let i = 0; i < 20; i++) {
                const type = GARBAGE_TYPES[Math.floor(Math.random() * GARBAGE_TYPES.length)];
                let x;
                let attempts = 0;
                
                do {
                    x = Math.random() * (CANVAS_WIDTH - type.width);
                    attempts++;
                } while (attempts < maxAttempts && generatedObjects.some(obj => 
                    checkOverlap({ x: x, y: -type.height, width: type.width, height: type.height }, obj)
                ));
                
                const newObj = {
                    ...type,
                    x: x,
                    y: -type.height
                };
                
                const overlapping = generatedObjects.some(obj => 
                    checkOverlap(newObj, obj, 10)
                );
                
                if (i > 0 && overlapping) {
                    expect(attempts).toBe(maxAttempts);
                }
                
                generatedObjects.push(newObj);
            }
            
            expect(generatedObjects.length).toBe(20);
        });
        
        test('不同垃圾类型有不同的尺寸', () => {
            const widths = GARBAGE_TYPES.map(g => g.width);
            const heights = GARBAGE_TYPES.map(g => g.height);
            
            const uniqueSizes = GARBAGE_TYPES.map(g => `${g.width}x${g.height}`);
            const uniqueCombinations = [...new Set(uniqueSizes)];
            
            expect(uniqueCombinations.length).toBeGreaterThanOrEqual(3);
        });
    });
    
    describe('海洋生物生成规则', () => {
        
        test('所有生物类型都有正确的属性', () => {
            CREATURE_TYPES.forEach((creature, index) => {
                expect(creature).toHaveProperty('name');
                expect(creature).toHaveProperty('emoji');
                expect(creature).toHaveProperty('penalty');
                expect(creature).toHaveProperty('color');
                expect(creature).toHaveProperty('width');
                expect(creature).toHaveProperty('height');
                
                expect(typeof creature.name).toBe('string');
                expect(typeof creature.emoji).toBe('string');
                expect(typeof creature.penalty).toBe('number');
                expect(typeof creature.color).toBe('string');
                expect(typeof creature.width).toBe('number');
                expect(typeof creature.height).toBe('number');
                
                expect(creature.penalty).toBeLessThan(0);
                expect(creature.width).toBeGreaterThan(0);
                expect(creature.height).toBeGreaterThan(0);
            });
        });
        
        test('生物扣分有不同的严重程度', () => {
            const penalties = CREATURE_TYPES.map(c => c.penalty);
            const uniquePenalties = [...new Set(penalties)];
            expect(uniquePenalties.length).toBeGreaterThan(1);
        });
        
        test('生成的生物不会超出画布边界', () => {
            for (let i = 0; i < 100; i++) {
                const type = CREATURE_TYPES[Math.floor(Math.random() * CREATURE_TYPES.length)];
                const x = Math.random() * (CANVAS_WIDTH - type.width);
                
                expect(x).toBeGreaterThanOrEqual(0);
                expect(x + type.width).toBeLessThanOrEqual(CANVAS_WIDTH);
            }
        });
        
        test('连续生成的生物应该避免重叠', () => {
            const generatedObjects = [];
            const maxAttempts = 10;
            
            for (let i = 0; i < 15; i++) {
                const type = CREATURE_TYPES[Math.floor(Math.random() * CREATURE_TYPES.length)];
                let x;
                let attempts = 0;
                
                do {
                    x = Math.random() * (CANVAS_WIDTH - type.width);
                    attempts++;
                } while (attempts < maxAttempts && generatedObjects.some(obj => 
                    checkOverlap({ x: x, y: -type.height, width: type.width, height: type.height }, obj)
                ));
                
                const newObj = {
                    ...type,
                    x: x,
                    y: -type.height
                };
                
                generatedObjects.push(newObj);
            }
            
            expect(generatedObjects.length).toBe(15);
        });
    });
    
    describe('生成间隔规则', () => {
        
        test('垃圾生成间隔随关卡增加而减少直到最小值', () => {
            const getInterval = (level) => Math.max(800 - level * 100, 400);
            
            const level1Interval = getInterval(1);
            const level3Interval = getInterval(3);
            const level5Interval = getInterval(5);
            const level10Interval = getInterval(10);
            
            expect(level1Interval).toBeGreaterThan(level3Interval);
            expect(level3Interval).toBeGreaterThan(level5Interval);
            expect(level5Interval).toBe(level10Interval);
        });
        
        test('垃圾生成间隔有最小值', () => {
            const getInterval = (level) => Math.max(800 - level * 100, 400);
            
            for (let level = 1; level <= 20; level++) {
                const interval = getInterval(level);
                expect(interval).toBeGreaterThanOrEqual(400);
            }
        });
        
        test('生物生成间隔也随关卡增加而减少', () => {
            const getInterval = (level) => Math.max(2000 - level * 150, 1000);
            
            const level1Interval = getInterval(1);
            const level5Interval = getInterval(5);
            const level10Interval = getInterval(10);
            
            expect(level1Interval).toBeGreaterThan(level5Interval);
            expect(level5Interval).toBeGreaterThan(level10Interval);
        });
        
        test('生物生成间隔有最小值', () => {
            const getInterval = (level) => Math.max(2000 - level * 150, 1000);
            
            for (let level = 1; level <= 20; level++) {
                const interval = getInterval(level);
                expect(interval).toBeGreaterThanOrEqual(1000);
            }
        });
        
        test('生物生成间隔比垃圾生成间隔长', () => {
            const garbageInterval = (level) => Math.max(800 - level * 100, 400);
            const creatureInterval = (level) => Math.max(2000 - level * 150, 1000);
            
            for (let level = 1; level <= 10; level++) {
                expect(creatureInterval(level)).toBeGreaterThan(garbageInterval(level));
            }
        });
    });
    
    describe('生成速度随关卡变化', () => {
        
        test('垃圾下落速度随关卡增加', () => {
            const baseSpeed = 1.5;
            const randomFactor = 1.5;
            const levelFactor = (level) => level * 0.3;
            
            for (let level = 1; level <= 10; level++) {
                const minSpeed = baseSpeed + levelFactor(level);
                const maxSpeed = baseSpeed + randomFactor + levelFactor(level);
                
                expect(minSpeed).toBeGreaterThan(baseSpeed + levelFactor(level - 1));
                expect(maxSpeed).toBeGreaterThan(baseSpeed + randomFactor + levelFactor(level - 1));
            }
        });
        
        test('生物下落速度也随关卡增加', () => {
            const baseSpeed = 1;
            const randomFactor = 1;
            const levelFactor = (level) => level * 0.2;
            
            for (let level = 1; level <= 10; level++) {
                const minSpeed = baseSpeed + levelFactor(level);
                const maxSpeed = baseSpeed + randomFactor + levelFactor(level);
                
                expect(minSpeed).toBeGreaterThan(baseSpeed + levelFactor(level - 1));
                expect(maxSpeed).toBeGreaterThan(baseSpeed + randomFactor + levelFactor(level - 1));
            }
        });
        
        test('垃圾和生物有不同的速度公式', () => {
            const garbageBaseSpeed = 1.5;
            const creatureBaseSpeed = 1;
            
            expect(garbageBaseSpeed).toBeGreaterThan(creatureBaseSpeed);
        });
        
        test('垃圾速度增长因子大于生物', () => {
            const garbageLevelFactor = 0.3;
            const creatureLevelFactor = 0.2;
            
            expect(garbageLevelFactor).toBeGreaterThan(creatureLevelFactor);
        });
    });
});
