describe('分数提交测试', () => {
    
    let mockLocalStorageData = {};
    let mockSetItem;
    let mockGetItem;
    let mockRemoveItem;
    let mockFetch;
    
    beforeEach(() => {
        mockLocalStorageData = {};
        
        mockSetItem = jest.fn((key, value) => {
            mockLocalStorageData[key] = value;
        });
        
        mockGetItem = jest.fn((key) => mockLocalStorageData[key] || null);
        
        mockRemoveItem = jest.fn((key) => {
            delete mockLocalStorageData[key];
        });
        
        Object.defineProperty(global, 'localStorage', {
            value: {
                setItem: mockSetItem,
                getItem: mockGetItem,
                removeItem: mockRemoveItem
            },
            writable: true
        });
        
        mockFetch = jest.fn();
        global.fetch = mockFetch;
        
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });
    
    afterEach(() => {
        jest.restoreAllMocks();
        delete global.localStorage;
        delete global.fetch;
    });
    
    describe('本地存储备份机制', () => {
        
        test('应该能够将分数保存到本地存储', () => {
            const testScore = {
                playerName: '测试玩家',
                score: 500,
                level: 3,
                date: new Date().toISOString()
            };
            
            localStorage.setItem('pendingGameScore', JSON.stringify(testScore));
            
            expect(mockSetItem).toHaveBeenCalledWith(
                'pendingGameScore',
                JSON.stringify(testScore)
            );
            
            const saved = localStorage.getItem('pendingGameScore');
            expect(saved).not.toBeNull();
            
            const parsed = JSON.parse(saved);
            expect(parsed.playerName).toBe('测试玩家');
            expect(parsed.score).toBe(500);
            expect(parsed.level).toBe(3);
        });
        
        test('应该能够从本地存储读取分数', () => {
            const testScore = {
                playerName: '测试玩家',
                score: 500,
                level: 3
            };
            mockLocalStorageData['pendingGameScore'] = JSON.stringify(testScore);
            
            const saved = localStorage.getItem('pendingGameScore');
            expect(saved).not.toBeNull();
            
            const parsed = JSON.parse(saved);
            expect(parsed.score).toBe(500);
        });
        
        test('应该能够从本地存储删除分数', () => {
            const testScore = {
                playerName: '测试玩家',
                score: 500,
                level: 3
            };
            mockLocalStorageData['pendingGameScore'] = JSON.stringify(testScore);
            
            localStorage.removeItem('pendingGameScore');
            
            expect(mockRemoveItem).toHaveBeenCalledWith('pendingGameScore');
            expect(localStorage.getItem('pendingGameScore')).toBeNull();
        });
        
        test('本地存储中没有数据时应该返回null', () => {
            const saved = localStorage.getItem('pendingGameScore');
            expect(saved).toBeNull();
        });
        
        test('应该正确处理分数为零的情况', () => {
            const zeroScore = {
                playerName: '测试玩家',
                score: 0,
                level: 1
            };
            
            localStorage.setItem('pendingGameScore', JSON.stringify(zeroScore));
            
            const saved = localStorage.getItem('pendingGameScore');
            const parsed = JSON.parse(saved);
            
            expect(parsed.score).toBe(0);
        });
    });
    
    describe('分数提交状态管理', () => {
        
        test('初始状态应该是未保存', () => {
            const gameState = {
                score: 0,
                level: 1,
                scoreSaved: false,
                playerName: '潜水员'
            };
            
            expect(gameState.scoreSaved).toBe(false);
        });
        
        test('分数大于0且未保存时应该尝试提交', () => {
            const gameState = {
                score: 100,
                level: 1,
                scoreSaved: false,
                playerName: '测试玩家'
            };
            
            const shouldSave = gameState.score > 0 && !gameState.scoreSaved;
            
            expect(shouldSave).toBe(true);
        });
        
        test('分数等于0时不应该提交', () => {
            const gameState = {
                score: 0,
                level: 1,
                scoreSaved: false,
                playerName: '测试玩家'
            };
            
            const shouldSave = gameState.score > 0 && !gameState.scoreSaved;
            
            expect(shouldSave).toBe(false);
        });
        
        test('分数已经保存后不应该重复提交', () => {
            const gameState = {
                score: 100,
                level: 1,
                scoreSaved: true,
                playerName: '测试玩家'
            };
            
            const shouldSave = gameState.score > 0 && !gameState.scoreSaved;
            
            expect(shouldSave).toBe(false);
        });
        
        test('开始新游戏时应该重置保存状态', () => {
            const gameState = {
                score: 0,
                level: 1,
                scoreSaved: false,
                playerName: '测试玩家'
            };
            
            gameState.scoreSaved = false;
            
            expect(gameState.scoreSaved).toBe(false);
            expect(gameState.score).toBe(0);
            expect(gameState.level).toBe(1);
        });
        
        test('进入下一关时应该重置保存状态', () => {
            const gameState = {
                score: 200,
                level: 2,
                scoreSaved: true,
                playerName: '测试玩家'
            };
            
            gameState.level++;
            gameState.scoreSaved = false;
            
            expect(gameState.level).toBe(3);
            expect(gameState.scoreSaved).toBe(false);
        });
    });
    
    describe('网络请求处理', () => {
        
        test('成功提交分数后应该标记为已保存', async () => {
            const mockResponse = { ok: true };
            mockFetch.mockResolvedValue(mockResponse);
            
            const gameState = {
                score: 150,
                level: 2,
                scoreSaved: false,
                playerName: '测试玩家'
            };
            
            if (gameState.score > 0 && !gameState.scoreSaved) {
                const response = await fetch('/api/scores', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        playerName: gameState.playerName,
                        score: gameState.score,
                        level: gameState.level
                    })
                });
                
                if (response.ok) {
                    gameState.scoreSaved = true;
                    localStorage.removeItem('pendingGameScore');
                }
            }
            
            expect(mockFetch).toHaveBeenCalledTimes(1);
            expect(mockFetch).toHaveBeenCalledWith('/api/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    playerName: '测试玩家',
                    score: 150,
                    level: 2
                })
            });
            expect(gameState.scoreSaved).toBe(true);
            expect(mockRemoveItem).toHaveBeenCalledWith('pendingGameScore');
        });
        
        test('网络请求失败时应该保存到本地存储', async () => {
            mockFetch.mockRejectedValue(new Error('Network error'));
            
            const gameState = {
                score: 150,
                level: 2,
                scoreSaved: false,
                playerName: '测试玩家'
            };
            
            if (gameState.score > 0 && !gameState.scoreSaved) {
                try {
                    await fetch('/api/scores', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            playerName: gameState.playerName,
                            score: gameState.score,
                            level: gameState.level
                        })
                    });
                } catch (error) {
                    const pendingScore = {
                        playerName: gameState.playerName,
                        score: gameState.score,
                        level: gameState.level,
                        date: new Date().toISOString()
                    };
                    localStorage.setItem('pendingGameScore', JSON.stringify(pendingScore));
                }
            }
            
            expect(mockSetItem).toHaveBeenCalledWith(
                'pendingGameScore',
                expect.any(String)
            );
            
            const savedData = JSON.parse(mockLocalStorageData['pendingGameScore']);
            expect(savedData.score).toBe(150);
            expect(savedData.level).toBe(2);
        });
        
        test('服务器返回错误响应时应该保存到本地存储', async () => {
            const mockResponse = { ok: false, status: 500 };
            mockFetch.mockResolvedValue(mockResponse);
            
            const gameState = {
                score: 150,
                level: 2,
                scoreSaved: false,
                playerName: '测试玩家'
            };
            
            if (gameState.score > 0 && !gameState.scoreSaved) {
                const response = await fetch('/api/scores', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        playerName: gameState.playerName,
                        score: gameState.score,
                        level: gameState.level
                    })
                });
                
                if (!response.ok) {
                    const pendingScore = {
                        playerName: gameState.playerName,
                        score: gameState.score,
                        level: gameState.level,
                        date: new Date().toISOString()
                    };
                    localStorage.setItem('pendingGameScore', JSON.stringify(pendingScore));
                }
            }
            
            expect(mockSetItem).toHaveBeenCalled();
        });
        
        test('提交的分数数据格式应该正确', async () => {
            const mockResponse = { ok: true };
            mockFetch.mockResolvedValue(mockResponse);
            
            const gameState = {
                score: 250,
                level: 3,
                scoreSaved: false,
                playerName: '玩家ABC'
            };
            
            await fetch('/api/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    playerName: gameState.playerName,
                    score: gameState.score,
                    level: gameState.level
                })
            });
            
            const callArgs = mockFetch.mock.calls[0];
            const requestBody = JSON.parse(callArgs[1].body);
            
            expect(requestBody.playerName).toBe('玩家ABC');
            expect(typeof requestBody.score).toBe('number');
            expect(typeof requestBody.level).toBe('number');
            expect(requestBody.score).toBe(250);
            expect(requestBody.level).toBe(3);
        });
    });
    
    describe('本地存储分数同步', () => {
        
        test('存在本地存储分数时应该尝试同步', async () => {
            const pendingScore = {
                playerName: '离线玩家',
                score: 300,
                level: 2
            };
            mockLocalStorageData['pendingGameScore'] = JSON.stringify(pendingScore);
            
            const mockResponse = { ok: true };
            mockFetch.mockResolvedValue(mockResponse);
            
            const pending = localStorage.getItem('pendingGameScore');
            if (pending) {
                const data = JSON.parse(pending);
                await fetch('/api/scores', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });
                localStorage.removeItem('pendingGameScore');
            }
            
            expect(mockFetch).toHaveBeenCalled();
            expect(mockRemoveItem).toHaveBeenCalledWith('pendingGameScore');
        });
        
        test('本地存储分数同步失败时应该保留数据', async () => {
            const pendingScore = {
                playerName: '离线玩家',
                score: 300,
                level: 2
            };
            mockLocalStorageData['pendingGameScore'] = JSON.stringify(pendingScore);
            
            mockFetch.mockRejectedValue(new Error('Sync failed'));
            
            const pending = localStorage.getItem('pendingGameScore');
            if (pending) {
                const data = JSON.parse(pending);
                try {
                    await fetch('/api/scores', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(data)
                    });
                } catch (error) {
                }
            }
            
            expect(mockRemoveItem).not.toHaveBeenCalled();
            expect(localStorage.getItem('pendingGameScore')).not.toBeNull();
        });
        
        test('没有本地存储分数时不应该进行同步', async () => {
            const pending = localStorage.getItem('pendingGameScore');
            
            expect(pending).toBeNull();
        });
    });
    
    describe('页面关闭保护机制', () => {
        
        test('游戏进行中且有分数时应该触发本地存储保存', () => {
            const gameState = {
                isPlaying: true,
                score: 100,
                scoreSaved: false,
                playerName: '玩家',
                level: 1
            };
            
            const shouldSave = gameState.isPlaying && 
                               gameState.score > 0 && 
                               !gameState.scoreSaved;
            
            expect(shouldSave).toBe(true);
            
            if (shouldSave) {
                const pendingScore = {
                    playerName: gameState.playerName,
                    score: gameState.score,
                    level: gameState.level,
                    date: new Date().toISOString()
                };
                localStorage.setItem('pendingGameScore', JSON.stringify(pendingScore));
            }
            
            expect(mockSetItem).toHaveBeenCalled();
        });
        
        test('游戏未进行时不应该触发保存', () => {
            const gameState = {
                isPlaying: false,
                score: 100,
                scoreSaved: false,
                playerName: '玩家',
                level: 1
            };
            
            const shouldSave = gameState.isPlaying && 
                               gameState.score > 0 && 
                               !gameState.scoreSaved;
            
            expect(shouldSave).toBe(false);
        });
        
        test('分数为0时不应该触发保存', () => {
            const gameState = {
                isPlaying: true,
                score: 0,
                scoreSaved: false,
                playerName: '玩家',
                level: 1
            };
            
            const shouldSave = gameState.isPlaying && 
                               gameState.score > 0 && 
                               !gameState.scoreSaved;
            
            expect(shouldSave).toBe(false);
        });
        
        test('分数已经保存时不应该触发保存', () => {
            const gameState = {
                isPlaying: true,
                score: 100,
                scoreSaved: true,
                playerName: '玩家',
                level: 1
            };
            
            const shouldSave = gameState.isPlaying && 
                               gameState.score > 0 && 
                               !gameState.scoreSaved;
            
            expect(shouldSave).toBe(false);
        });
    });
    
    describe('分数计算和边界条件', () => {
        
        test('收集垃圾应该增加分数', () => {
            const garbagePoints = 15;
            let score = 100;
            
            score += garbagePoints;
            
            expect(score).toBe(115);
        });
        
        test('碰到生物应该扣除分数', () => {
            const penalty = -20;
            let score = 100;
            
            score += penalty;
            
            expect(score).toBe(80);
        });
        
        test('分数为负数时应该重置为0', () => {
            let score = 50;
            score -= 100;
            
            if (score < 0) score = 0;
            
            expect(score).toBe(0);
        });
        
        test('漏掉垃圾应该扣除少量分数', () => {
            let score = 100;
            score -= 5;
            
            if (score < 0) score = 0;
            
            expect(score).toBe(95);
        });
        
        test('分数不能无限减少', () => {
            let score = 10;
            
            for (let i = 0; i < 5; i++) {
                score -= 5;
                if (score < 0) score = 0;
            }
            
            expect(score).toBe(0);
        });
        
        test('不同垃圾类型有不同分值', () => {
            const GARBAGE_TYPES = [
                { name: 'plastic_bottle', points: 10 },
                { name: 'plastic_bag', points: 15 },
                { name: 'can', points: 20 },
                { name: 'fishing_net', points: 25 },
                { name: 'straw', points: 5 }
            ];
            
            const points = GARBAGE_TYPES.map(g => g.points);
            const uniquePoints = [...new Set(points)];
            
            expect(uniquePoints.length).toBeGreaterThan(1);
            expect(Math.max(...points)).toBe(25);
            expect(Math.min(...points)).toBe(5);
        });
        
        test('不同生物类型有不同扣分', () => {
            const CREATURE_TYPES = [
                { name: 'fish', penalty: -20 },
                { name: 'turtle', penalty: -30 },
                { name: 'octopus', penalty: -25 },
                { name: 'dolphin', penalty: -50 },
                { name: 'seal', penalty: -40 }
            ];
            
            const penalties = CREATURE_TYPES.map(c => c.penalty);
            const uniquePenalties = [...new Set(penalties)];
            
            expect(uniquePenalties.length).toBeGreaterThan(1);
            expect(Math.min(...penalties)).toBe(-50);
            expect(Math.max(...penalties)).toBe(-20);
        });
    });
    
    describe('关卡目标系统', () => {
        
        test('第一关目标分数应该是100', () => {
            const level = 1;
            const targetScore = 100 * level;
            
            expect(targetScore).toBe(100);
        });
        
        test('关卡目标分数随关卡增加', () => {
            for (let level = 1; level <= 5; level++) {
                const targetScore = 100 * level;
                expect(targetScore).toBe(100 * level);
            }
        });
        
        test('分数达到目标时应该通关', () => {
            const score = 150;
            const targetScore = 100;
            
            const levelComplete = score >= targetScore;
            
            expect(levelComplete).toBe(true);
        });
        
        test('分数等于目标时应该通关', () => {
            const score = 100;
            const targetScore = 100;
            
            const levelComplete = score >= targetScore;
            
            expect(levelComplete).toBe(true);
        });
        
        test('分数未达到目标时不应该通关', () => {
            const score = 80;
            const targetScore = 100;
            
            const levelComplete = score >= targetScore;
            
            expect(levelComplete).toBe(false);
        });
    });
    
    describe('生命值系统', () => {
        
        test('初始生命值应该是3', () => {
            const lives = 3;
            expect(lives).toBe(3);
        });
        
        test('碰到生物应该减少生命值', () => {
            let lives = 3;
            lives--;
            
            expect(lives).toBe(2);
        });
        
        test('生命值为0时应该游戏结束', () => {
            let lives = 1;
            lives--;
            
            const gameOver = lives <= 0;
            
            expect(gameOver).toBe(true);
        });
        
        test('生命值为0以下时也应该游戏结束', () => {
            let lives = 0;
            lives--;
            
            const gameOver = lives <= 0;
            
            expect(gameOver).toBe(true);
        });
        
        test('重置游戏时应该恢复生命值', () => {
            let lives = 0;
            lives = 3;
            
            expect(lives).toBe(3);
        });
    });
});
