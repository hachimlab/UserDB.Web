// API基础URL
const API_BASE_URL = 'https://udbapi.hachimlab.top';

// DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 首页搜索表单处理
    const searchForm = document.getElementById('search-form');
    if (searchForm) {
        searchForm.addEventListener('submit', function(e) {
            const searchInput = document.getElementById('search-input');
            if (!searchInput.value.trim()) {
                e.preventDefault();
                alert('请输入搜索内容');
            }
        });
        
        // 从API获取账号数量
        fetchAccountCount();
    }

    // 搜索结果页处理
    const searchQuery = getUrlParameter('q');
    if (searchQuery && document.getElementById('search-results')) {
        document.getElementById('search-input').value = searchQuery;
        displaySearchResults(searchQuery);
    }

    // 提交账号页表单处理
    const submitForm = document.getElementById('submit-form');
    if (submitForm) {
        submitForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const submitInput = document.getElementById('submit-input');
            const userId = submitInput.value.trim();
            
            if (!userId) {
                alert('请输入用户ID');
                return;
            }
            
            // 验证ID是否为纯数字
            if (!/^\d+$/.test(userId)) {
                alert('用户ID必须为纯数字');
                return;
            }
            
            // 调用添加用户API
            addUser(userId);
        });
    }

    // 更新按钮处理
    const updateBtn = document.querySelector('.update-btn');
    if (updateBtn) {
        updateBtn.addEventListener('click', function() {
            const submitInput = document.getElementById('submit-input');
            const userId = submitInput.value.trim();
            
            if (!userId) {
                alert('请输入用户ID');
                return;
            }
            
            // 验证ID是否为纯数字
            if (!/^\d+$/.test(userId)) {
                alert('用户ID必须为纯数字');
                return;
            }
            
            // 调用更新用户API
            updateUser(userId);
        });
    }
});

// 获取URL参数
function getUrlParameter(name) {
    name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
    const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    const results = regex.exec(location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

// 显示搜索结果
function displaySearchResults(query) {
    const resultsContainer = document.getElementById('search-results');
    const resultsCount = document.querySelector('.results-count');
    const searchBtn = document.querySelector('.search-btn');
    
    // 显示加载状态
    resultsContainer.innerHTML = '<div class="no-results"><div class="no-results-icon">🔄</div><h2>搜索中...</h2></div>';
    resultsCount.textContent = '查找到0个用户';
    
    // 如果有搜索按钮，禁用它
    if (searchBtn) {
        searchBtn.disabled = true;
        searchBtn.textContent = '搜索中...';
    }
    
    // 调用搜索API
    fetch(`${API_BASE_URL}/search?nickname=${encodeURIComponent(query)}`)
        .then(response => {
            // 即使返回404，也要解析JSON响应
            return response.json();
        })
        .then(data => {
            // 清空之前的结果
            resultsContainer.innerHTML = '';
            
            if (data.status === 'ok') {
                // 更新结果数量
                resultsCount.textContent = `查找到${data.user}个用户`;
                
                if (data.user === 0) {
                    // 显示无结果
                    resultsContainer.innerHTML = `
                        <div class="no-results">
                            <div class="no-results-icon">⚠️</div>
                            <h2>没有找到昵称包含"${query}"的用户</h2>
                            <p><a href="submit.html" class="add-user-link">没有找到想要的？点击此处添加</a></p>
                        </div>
                    `;
                } else {
                    // 显示结果列表
                    data.items.forEach(user => {
                        const userCard = document.createElement('div');
                        userCard.className = 'user-card';
                        userCard.innerHTML = `
                            <div class="user-avatar"><img src="${user.avatar.trim()}" alt="${user.nickname}" width="70" height="70"></div>
                            <div class="user-info">
                                <div class="user-name">
                                    ${user.nickname} (${user.id})
                                    <span class="user-gender user-gender-${user.sex}">${user.sex === 0 ? '♀' : user.sex === 1 ? '♂' : ''}</span>
                                </div>
                                ${user.description ? `<div class="user-description">${user.description}</div>` : ''}
                                <div class="user-stats">
                                    <span>收藏数: ${user.collectionTimes}</span>
                                    <span>被再创作: ${user.forkedTimes}</span>
                                    <span>点赞数: ${user.praiseTimes}</span>
                                    <span>浏览数: ${user.viewTimes}</span>
                                    <span>关注数: ${user.attention_total}</span>
                                    <span>粉丝数: ${user.fans_total}</span>
                                    ${user.work_shop_name ? `<span>工作室: ${user.work_shop_name}</span>` : ''}
                                </div>
                            </div>
                        `;
                        
                        // 添加点击事件，在新窗口中打开用户社区页面
                        userCard.addEventListener('click', () => {
                            window.open(`https://shequ.codemao.cn/user/${user.id}`, '_blank');
                        });
                        
                        resultsContainer.appendChild(userCard);
                    });
                }
            } else if (data.status === 'not found') {
                // 显示无结果
                resultsContainer.innerHTML = `
                    <div class="no-results">
                        <div class="no-results-icon">⚠️</div>
                        <h2>没有找到昵称包含"${query}"的用户</h2>
                        <p><a href="submit.html" class="add-user-link">没有找到想要的？点击此处添加</a></p>
                    </div>
                `;
                resultsCount.textContent = '查找到0个用户';
            } else {
                // 显示错误信息
                resultsContainer.innerHTML = `
                    <div class="no-results">
                        <div class="no-results-icon">❌</div>
                        <h2>搜索失败，请稍后重试</h2>
                        <p>错误信息: ${data.message || '未知错误'}</p>
                    </div>
                `;
                resultsCount.textContent = '查找到0个用户';
            }
        })
        .catch(error => {
            console.error('搜索失败:', error);
            resultsContainer.innerHTML = `
                <div class="no-results">
                    <div class="no-results-icon">❌</div>
                    <h2>网络错误，请检查网络连接</h2>
                    <p>请确保您的网络连接正常，然后重试</p>
                </div>
            `;
            resultsCount.textContent = '查找到0个用户';
        })
        .finally(() => {
            // 恢复按钮状态
            if (searchBtn) {
                searchBtn.disabled = false;
                searchBtn.textContent = '搜索';
            }
        });
}

// 刷新数据按钮处理
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('refresh-btn')) {
        // 这里的点击事件会被onclick属性覆盖
        // 主要用于处理没有onclick属性的情况
        alert('数据刷新中...');
    }
});



// 从API获取账号数量
function fetchAccountCount() {
    const statsElement = document.querySelector('.stats');
    if (!statsElement) return;
    
    // 显示加载状态
    statsElement.textContent = '正在获取账号数量...';

    fetch(`${API_BASE_URL}/status`)
        .then(response => {
            if (!response.ok) {
                throw new Error('网络请求失败');
            }
            return response.json();
        })
        .then(data => {
            if (data.status === 'ok') {
                statsElement.textContent = `当前已收集${data.total_users}个账号`;
            } else {
                statsElement.textContent = '获取账号数量失败';
            }
        })
        .catch(error => {
            console.error('获取账号数量失败:', error);
            statsElement.textContent = '获取账号数量失败';
        });
}

// 添加用户
function addUser(userId) {
    const submitInput = document.getElementById('submit-input');
    const submitBtn = document.querySelector('.submit-btn');
    const updateBtn = document.querySelector('.update-btn');
    
    // 显示加载状态
    const originalSubmitText = submitBtn.textContent;
    submitBtn.textContent = '提交中...';
    submitBtn.disabled = true;
    updateBtn.disabled = true;
    
    fetch(`${API_BASE_URL}/user/add?id=${userId}`)
        .then(response => {
            if (response.status === 409) {
                return { status: 'exist', message: '已收录过此用户' };
            } else if (response.status === 422) {
                return { status: 'edu', message: '此账号疑似EDU批量注册' };
            }
            return response.json();
        })
        .then(data => {
            if (data.status === 'ok') {
                alert('用户已收录');
                submitInput.value = '';
            } else if (data.status === 'exist') {
                alert('已收录过此用户');
                submitInput.value = '';
            } else if (data.status === 'edu') {
                alert('此账号疑似EDU批量注册，无法收录');
            } else {
                alert('操作失败，请稍后重试');
            }
        })
        .catch(error => {
            console.error('添加用户失败:', error);
            alert('网络错误，请检查网络连接');
        })
        .finally(() => {
            // 恢复按钮状态
            submitBtn.textContent = originalSubmitText;
            submitBtn.disabled = false;
            updateBtn.disabled = false;
        });
}

// 更新用户
function updateUser(userId) {
    const submitInput = document.getElementById('submit-input');
    const submitBtn = document.querySelector('.submit-btn');
    const updateBtn = document.querySelector('.update-btn');
    
    // 显示加载状态
    const originalUpdateText = updateBtn.textContent;
    updateBtn.textContent = '更新中...';
    submitBtn.disabled = true;
    updateBtn.disabled = true;
    
    fetch(`${API_BASE_URL}/user/update?id=${userId}`)
        .then(response => response.json())
        .then(data => {
            if (data.status === 'ok') {
                alert('用户数据已更新');
                submitInput.value = '';
            } else if (data.status === 'not found') {
                alert('找不到此用户');
            } else {
                alert('更新失败，请稍后重试');
            }
        })
        .catch(error => {
            console.error('更新用户失败:', error);
            alert('网络错误，请检查网络连接');
        })
        .finally(() => {
            // 恢复按钮状态
            updateBtn.textContent = originalUpdateText;
            submitBtn.disabled = false;
            updateBtn.disabled = false;
        });
}

// 导航链接激活状态处理
const navLinks = document.querySelectorAll('.nav-link');
if (navLinks.length > 0) {
    const currentPath = window.location.pathname;
    navLinks.forEach(link => {
        const linkPath = new URL(link.href).pathname;
        if (currentPath === linkPath) {
            link.classList.add('active');
        }
    });
}