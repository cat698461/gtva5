/**
 * app.js - 虚拟衣橱穿搭网站交互逻辑
 * 功能：服装管理、穿搭切换、收藏穿搭、IndexedDB 本地存储
 */

// ============================================================
// 全局状态
// ============================================================
const APP_STATE = {
    clothing: { hat: [], top: [], pants: [], shoes: [] },  // 所有服装数据
    currentIndex: { hat: 0, top: 0, pants: 0, shoes: 0 },  // 当前展示索引
    savedOutfits: [],   // 收藏的穿搭
    activeSection: 'outfit',  // 当前活动页面
    wardrobeFilter: 'all',    // 衣橱筛选类别
    dbReady: false
};

const DB_NAME = 'VirtualWardrobeDB';
const DB_VERSION = 1;
const STORE_CLOTHING = 'clothing';
const STORE_OUTFITS = 'savedOutfits';

let db = null;

// ============================================================
// IndexedDB 数据库操作
// ============================================================

/** 初始化 IndexedDB */
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            console.warn('IndexedDB 打开失败，使用 localStorage 备用方案');
            loadFromLocalStorage();
            resolve();
        };

        request.onupgradeneeded = (e) => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_CLOTHING)) {
                database.createObjectStore(STORE_CLOTHING, { keyPath: 'id' });
            }
            if (!database.objectStoreNames.contains(STORE_OUTFITS)) {
                database.createObjectStore(STORE_OUTFITS, { keyPath: 'id' });
            }
        };

        request.onsuccess = (e) => {
            db = e.target.result;
            APP_STATE.dbReady = true;
            resolve();
        };
    });
}

/** 保存单个服装到 IndexedDB */
function saveClothingToDB(item) {
    return new Promise((resolve, reject) => {
        if (!db) { saveToLocalStorage(); resolve(); return; }
        const tx = db.transaction(STORE_CLOTHING, 'readwrite');
        const store = tx.objectStore(STORE_CLOTHING);
        store.put(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => { saveToLocalStorage(); resolve(); };
    });
}

/** 从 IndexedDB 删除服装 */
function deleteClothingFromDB(id) {
    return new Promise((resolve, reject) => {
        if (!db) { saveToLocalStorage(); resolve(); return; }
        const tx = db.transaction(STORE_CLOTHING, 'readwrite');
        const store = tx.objectStore(STORE_CLOTHING);
        store.delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
    });
}

/** 从 IndexedDB 读取所有服装 */
function loadAllClothingFromDB() {
    return new Promise((resolve, reject) => {
        if (!db) { resolve([]); return; }
        const tx = db.transaction(STORE_CLOTHING, 'readonly');
        const store = tx.objectStore(STORE_CLOTHING);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
    });
}

/** 保存收藏穿搭到 IndexedDB */
function saveOutfitToDB(outfit) {
    return new Promise((resolve, reject) => {
        if (!db) { saveToLocalStorage(); resolve(); return; }
        const tx = db.transaction(STORE_OUTFITS, 'readwrite');
        const store = tx.objectStore(STORE_OUTFITS);
        store.put(outfit);
        tx.oncomplete = () => resolve();
        tx.onerror = () => { saveToLocalStorage(); resolve(); };
    });
}

/** 从 IndexedDB 删除收藏穿搭 */
function deleteOutfitFromDB(id) {
    return new Promise((resolve, reject) => {
        if (!db) { saveToLocalStorage(); resolve(); return; }
        const tx = db.transaction(STORE_OUTFITS, 'readwrite');
        const store = tx.objectStore(STORE_OUTFITS);
        store.delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
    });
}

/** 从 IndexedDB 读取所有收藏穿搭 */
function loadAllOutfitsFromDB() {
    return new Promise((resolve, reject) => {
        if (!db) { resolve([]); return; }
        const tx = db.transaction(STORE_OUTFITS, 'readonly');
        const store = tx.objectStore(STORE_OUTFITS);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result || []);
        request.onerror = () => resolve([]);
    });
}

// ============================================================
// localStorage 备用方案
// ============================================================

function saveToLocalStorage() {
    try {
        // 保存服装数据（不包含图片数据以节省空间）
        const clothingMeta = {};
        for (const type of ['hat', 'top', 'pants', 'shoes']) {
            clothingMeta[type] = APP_STATE.clothing[type].map(item => ({
                ...item,
                image: item.isDefault ? item.image : '[stored_in_idb]'
            }));
        }
        localStorage.setItem('wardrobe_clothing', JSON.stringify(clothingMeta));
        localStorage.setItem('wardrobe_outfits', JSON.stringify(APP_STATE.savedOutfits));
    } catch (e) {
        console.warn('localStorage 保存失败:', e);
    }
}

function loadFromLocalStorage() {
    try {
        const clothing = JSON.parse(localStorage.getItem('wardrobe_clothing'));
        if (clothing) {
            APP_STATE.clothing = clothing;
        }
        const outfits = JSON.parse(localStorage.getItem('wardrobe_outfits'));
        if (outfits) {
            APP_STATE.savedOutfits = outfits;
        }
    } catch (e) {
        console.warn('localStorage 读取失败:', e);
    }
}

/** 保存当前选择索引 */
function saveCurrentIndex() {
    localStorage.setItem('wardrobe_index', JSON.stringify(APP_STATE.currentIndex));
}

/** 读取当前选择索引 */
function loadCurrentIndex() {
    try {
        const idx = JSON.parse(localStorage.getItem('wardrobe_index'));
        if (idx) APP_STATE.currentIndex = idx;
    } catch (e) {}
}

// ============================================================
// 应用初始化
// ============================================================

async function initApp() {
    // 初始化数据库
    await initDB();

    // 从 IndexedDB 加载已保存的服装
    const savedClothing = await loadAllClothingFromDB();

    if (savedClothing.length > 0) {
        // 有保存的数据，按类别分类
        APP_STATE.clothing = { hat: [], top: [], pants: [], shoes: [] };
        for (const item of savedClothing) {
            if (APP_STATE.clothing[item.type]) {
                APP_STATE.clothing[item.type].push(item);
            }
        }
    } else {
        // 没有保存的数据，使用默认示例数据
        APP_STATE.clothing = JSON.parse(JSON.stringify(DEFAULT_CLOTHING_DATA));
        // 标记为默认数据
        for (const type of ['hat', 'top', 'pants', 'shoes']) {
            for (const item of APP_STATE.clothing[type]) {
                item.isDefault = true;
                await saveClothingToDB(item);
            }
        }
    }

    // 加载收藏穿搭
    const savedOutfits = await loadAllOutfitsFromDB();
    if (savedOutfits.length > 0) {
        APP_STATE.savedOutfits = savedOutfits;
    }

    // 加载当前选择索引
    loadCurrentIndex();

    // 确保索引在有效范围内
    for (const type of ['hat', 'top', 'pants', 'shoes']) {
        const len = APP_STATE.clothing[type].length;
        if (len === 0) {
            APP_STATE.currentIndex[type] = 0;
        } else if (APP_STATE.currentIndex[type] >= len) {
            APP_STATE.currentIndex[type] = 0;
        }
    }

    // 渲染界面
    renderOutfitDisplay();
    renderCurrentCombo();
    bindNavigationEvents();
    bindAddFormEvents();
    bindOutfitLayerEvents();

    showToast('欢迎来到虚拟衣橱！', 'info');
}

// ============================================================
// 页面导航
// ============================================================

function bindNavigationEvents() {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const section = tab.dataset.section;
            switchSection(section);
        });
    });
}

function switchSection(sectionName) {
    APP_STATE.activeSection = sectionName;

    // 更新导航标签
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.section === sectionName);
    });

    // 显示对应区域
    document.querySelectorAll('.section').forEach(sec => {
        sec.classList.toggle('active', sec.id === `section-${sectionName}`);
    });

    // 进入特定区域时刷新内容
    if (sectionName === 'wardrobe') {
        renderWardrobe();
    } else if (sectionName === 'saved') {
        renderSavedOutfits();
    } else if (sectionName === 'outfit') {
        renderOutfitDisplay();
        renderCurrentCombo();
    }
}

// ============================================================
// 穿搭展示区 渲染与交互
// ============================================================

function renderOutfitDisplay() {
    const container = document.getElementById('outfit-layers');
    if (!container) return;

    container.innerHTML = '';

    const types = ['hat', 'top', 'pants', 'shoes'];
    for (const type of types) {
        const items = APP_STATE.clothing[type];
        const idx = APP_STATE.currentIndex[type];
        const hasItems = items.length > 0;
        const currentItem = hasItems ? items[idx] : null;

        const layer = document.createElement('div');
        layer.className = 'outfit-layer';
        layer.dataset.type = type;

        const imgSrc = currentItem ? currentItem.image : PLACEHOLDER_IMAGES[type];
        const itemName = currentItem ? currentItem.name : '暂无' + TYPE_LABELS[type];
        const counter = hasItems ? `${idx + 1} / ${items.length}` : '0 / 0';

        layer.innerHTML = `
            <span class="layer-label">${TYPE_ICONS[type]} ${TYPE_LABELS[type]}</span>
            <button class="layer-btn layer-btn-prev" data-type="${type}" data-dir="prev" title="上一件">‹</button>
            <div class="layer-center">
                <div class="layer-image-wrap">
                    <img src="${imgSrc}" alt="${itemName}" draggable="false">
                </div>
                <div class="layer-info">
                    <div class="layer-name">${itemName}</div>
                    <div class="layer-counter">${counter}</div>
                </div>
            </div>
            <button class="layer-btn layer-btn-next" data-type="${type}" data-dir="next" title="下一件">›</button>
        `;

        container.appendChild(layer);
    }
}

/** 绑定穿搭层切换事件 */
function bindOutfitLayerEvents() {
    const container = document.getElementById('outfit-layers');
    if (!container) return;

    // 按钮点击
    container.addEventListener('click', (e) => {
        const btn = e.target.closest('.layer-btn');
        if (!btn) return;
        const type = btn.dataset.type;
        const dir = btn.dataset.dir;
        switchClothing(type, dir);
    });

    // 鼠标滚轮横向切换
    container.addEventListener('wheel', (e) => {
        const layer = e.target.closest('.outfit-layer');
        if (!layer) return;
        e.preventDefault();
        const type = layer.dataset.type;
        if (e.deltaX > 0 || e.deltaY > 0) {
            switchClothing(type, 'next');
        } else if (e.deltaX < 0 || e.deltaY < 0) {
            switchClothing(type, 'prev');
        }
    }, { passive: false });

    // 触摸滑动
    let touchStartX = 0;
    let touchType = '';

    container.addEventListener('touchstart', (e) => {
        const layer = e.target.closest('.outfit-layer');
        if (!layer) return;
        touchStartX = e.touches[0].clientX;
        touchType = layer.dataset.type;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
        if (!touchType) return;
        const touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 40) {
            switchClothing(touchType, diff > 0 ? 'next' : 'prev');
        }
        touchType = '';
    }, { passive: true });
}

/** 切换服装 */
function switchClothing(type, direction) {
    const items = APP_STATE.clothing[type];
    if (items.length === 0) return;

    let idx = APP_STATE.currentIndex[type];
    if (direction === 'next') {
        idx = (idx + 1) % items.length;
    } else {
        idx = (idx - 1 + items.length) % items.length;
    }
    APP_STATE.currentIndex[type] = idx;
    saveCurrentIndex();

    // 更新对应层的显示（带动画）
    const layer = document.querySelector(`.outfit-layer[data-type="${type}"]`);
    if (layer) {
        const img = layer.querySelector('.layer-image-wrap img');
        const name = layer.querySelector('.layer-name');
        const counter = layer.querySelector('.layer-counter');
        const imageWrap = layer.querySelector('.layer-image-wrap');

        const item = items[idx];
        const animClass = direction === 'next' ? 'slide-left' : 'slide-right';

        imageWrap.classList.remove('slide-left', 'slide-right');
        void imageWrap.offsetWidth; // 触发重排以重置动画
        imageWrap.classList.add(animClass);

        img.src = item.image;
        img.alt = item.name;
        name.textContent = item.name;
        counter.textContent = `${idx + 1} / ${items.length}`;
    }

    // 更新当前组合信息
    renderCurrentCombo();
}

/** 渲染当前穿搭组合信息 */
function renderCurrentCombo() {
    const container = document.getElementById('current-combo-list');
    if (!container) return;

    container.innerHTML = '';
    const types = ['hat', 'top', 'pants', 'shoes'];
    for (const type of types) {
        const items = APP_STATE.clothing[type];
        const idx = APP_STATE.currentIndex[type];
        const item = items.length > 0 ? items[idx] : null;

        const div = document.createElement('div');
        div.className = 'combo-item';
        div.innerHTML = `
            <span class="combo-icon">${TYPE_ICONS[type]}</span>
            <span class="combo-label">${TYPE_LABELS[type]}：</span>
            <span>${item ? item.name : '无'}</span>
        `;
        container.appendChild(div);
    }
}

// ============================================================
// 添加服装
// ============================================================

let addFormImageData = null;

function bindAddFormEvents() {
    const form = document.getElementById('add-clothing-form');
    if (!form) return;

    // 图片上传
    const fileInput = document.getElementById('clothing-image-input');
    const uploadArea = document.getElementById('image-upload-area');

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // 验证文件类型
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            showToast('请上传 JPG、PNG 或 WEBP 格式的图片', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            addFormImageData = ev.target.result;
            uploadArea.innerHTML = `<img src="${addFormImageData}" alt="预览">`;
            uploadArea.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    });

    // 提交表单
    const submitBtn = document.getElementById('btn-add-clothing');
    submitBtn.addEventListener('click', async () => {
        const name = document.getElementById('clothing-name').value.trim();
        const type = document.getElementById('clothing-type').value;
        const color = document.getElementById('clothing-color').value;
        const style = document.getElementById('clothing-style').value;
        const note = document.getElementById('clothing-note').value.trim();

        // 验证
        if (!name) { showToast('请输入服装名称', 'error'); return; }
        if (!type) { showToast('请选择服装类型', 'error'); return; }
        if (!color) { showToast('请选择服装颜色', 'error'); return; }
        if (!style) { showToast('请选择服装风格', 'error'); return; }

        // 如果没有上传图片，使用生成的 SVG
        const image = addFormImageData || generateClothingSVG(type, name, '#ccc', '#fafafa');

        const newItem = {
            id: 'item_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            name,
            type,
            color,
            style,
            note,
            image,
            isDefault: false
        };

        // 保存到状态和数据库
        APP_STATE.clothing[type].push(newItem);
        await saveClothingToDB(newItem);

        // 重置表单
        resetAddForm();

        // 刷新展示
        renderOutfitDisplay();
        bindOutfitLayerEvents();
        renderCurrentCombo();

        showToast(`${TYPE_LABELS[type]}「${name}」添加成功！`, 'success');
    });

    // 重置按钮
    const resetBtn = document.getElementById('btn-reset-form');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetAddForm);
    }
}

function resetAddForm() {
    document.getElementById('clothing-name').value = '';
    document.getElementById('clothing-type').value = '';
    document.getElementById('clothing-color').value = '';
    document.getElementById('clothing-style').value = '';
    document.getElementById('clothing-note').value = '';
    document.getElementById('clothing-image-input').value = '';
    addFormImageData = null;

    const uploadArea = document.getElementById('image-upload-area');
    uploadArea.classList.remove('has-image');
    uploadArea.innerHTML = `
        <div class="upload-icon">📸</div>
        <div class="upload-text">点击或拖拽上传服装图片</div>
        <div class="upload-hint">支持 JPG、PNG、WEBP 格式</div>
        <input type="file" id="clothing-image-input" accept="image/jpeg,image/png,image/webp">
    `;

    // 重新绑定文件输入事件
    const newFileInput = document.getElementById('clothing-image-input');
    newFileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            showToast('请上传 JPG、PNG 或 WEBP 格式的图片', 'error');
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            addFormImageData = ev.target.result;
            uploadArea.innerHTML = `<img src="${addFormImageData}" alt="预览">`;
            uploadArea.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    });
}

// ============================================================
// 我的衣橱
// ============================================================

function renderWardrobe() {
    const container = document.getElementById('wardrobe-grid');
    const tabsContainer = document.getElementById('wardrobe-tabs');
    if (!container || !tabsContainer) return;

    // 渲染分类标签
    const filter = APP_STATE.wardrobeFilter;
    const allTypes = ['all', 'hat', 'top', 'pants', 'shoes'];
    const allLabels = { all: '全部', hat: '🧢 帽子', top: '👔 衣服', pants: '👖 裤子', shoes: '👟 鞋子' };

    tabsContainer.innerHTML = '';
    for (const t of allTypes) {
        const count = t === 'all'
            ? Object.values(APP_STATE.clothing).reduce((s, arr) => s + arr.length, 0)
            : APP_STATE.clothing[t].length;

        const btn = document.createElement('button');
        btn.className = 'wardrobe-tab' + (filter === t ? ' active' : '');
        btn.innerHTML = `${allLabels[t]}<span class="tab-count">${count}</span>`;
        btn.addEventListener('click', () => {
            APP_STATE.wardrobeFilter = t;
            renderWardrobe();
        });
        tabsContainer.appendChild(btn);
    }

    // 获取要显示的服装
    let items = [];
    if (filter === 'all') {
        for (const type of ['hat', 'top', 'pants', 'shoes']) {
            items = items.concat(APP_STATE.clothing[type]);
        }
    } else {
        items = APP_STATE.clothing[filter] || [];
    }

    // 渲染服装列表
    container.innerHTML = '';

    if (items.length === 0) {
        container.innerHTML = `
            <div class="wardrobe-empty" style="grid-column: 1/-1;">
                <div class="empty-icon">👗</div>
                <p>暂无服装，快去添加吧！</p>
            </div>
        `;
        return;
    }

    for (const item of items) {
        const card = document.createElement('div');
        card.className = 'wardrobe-item fade-in';
        card.innerHTML = `
            <div class="wardrobe-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="wardrobe-item-info">
                <div class="wardrobe-item-name">${item.name}</div>
                <div class="wardrobe-item-meta">
                    <span>${TYPE_ICONS[item.type]} ${TYPE_LABELS[item.type]}</span>
                    <span>${item.color}</span>
                    <span>${item.style}</span>
                </div>
            </div>
            <div class="wardrobe-item-actions">
                <button class="btn btn-secondary btn-sm btn-edit" data-id="${item.id}">✏️ 编辑</button>
                <button class="btn btn-danger btn-sm btn-delete" data-id="${item.id}">🗑️ 删除</button>
            </div>
        `;

        // 编辑按钮
        card.querySelector('.btn-edit').addEventListener('click', () => openEditModal(item));
        // 删除按钮
        card.querySelector('.btn-delete').addEventListener('click', () => deleteClothing(item));

        container.appendChild(card);
    }
}

/** 删除服装 */
async function deleteClothing(item) {
    if (!confirm(`确定要删除「${item.name}」吗？`)) return;

    const list = APP_STATE.clothing[item.type];
    const idx = list.findIndex(i => i.id === item.id);
    if (idx !== -1) {
        list.splice(idx, 1);
    }

    await deleteClothingFromDB(item.id);

    // 修正当前索引
    const currentIdx = APP_STATE.currentIndex[item.type];
    if (currentIdx >= list.length && list.length > 0) {
        APP_STATE.currentIndex[item.type] = list.length - 1;
    } else if (list.length === 0) {
        APP_STATE.currentIndex[item.type] = 0;
    }
    saveCurrentIndex();

    renderWardrobe();
    renderOutfitDisplay();
    bindOutfitLayerEvents();
    renderCurrentCombo();

    showToast(`「${item.name}」已删除`, 'success');
}

/** 打开编辑弹窗 */
function openEditModal(item) {
    const overlay = document.getElementById('modal-overlay');
    const box = document.getElementById('modal-content');

    let editImageData = item.image;

    box.innerHTML = `
        <div class="modal-title">
            <span>✏️ 编辑服装</span>
            <button class="modal-close" id="modal-close-btn">✕</button>
        </div>
        <div class="form-grid">
            <div class="form-group">
                <label>服装名称</label>
                <input type="text" id="edit-name" value="${item.name}">
            </div>
            <div class="form-group">
                <label>服装类型</label>
                <input type="text" value="${TYPE_LABELS[item.type]}" disabled style="opacity:0.6">
            </div>
            <div class="form-group">
                <label>颜色</label>
                <select id="edit-color">
                    ${COLOR_OPTIONS.map(c => `<option value="${c}" ${c === item.color ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>风格</label>
                <select id="edit-style">
                    ${STYLE_OPTIONS.map(s => `<option value="${s}" ${s === item.style ? 'selected' : ''}>${s}</option>`).join('')}
                </select>
            </div>
            <div class="form-group full-width">
                <label>备注</label>
                <textarea id="edit-note">${item.note || ''}</textarea>
            </div>
            <div class="form-group full-width">
                <label>替换图片</label>
                <div class="image-upload-area has-image" id="edit-image-area" style="position:relative;">
                    <img src="${item.image}" alt="当前图片" id="edit-image-preview">
                    <input type="file" id="edit-image-input" accept="image/jpeg,image/png,image/webp">
                </div>
            </div>
        </div>
        <div class="form-actions" style="margin-top:20px;">
            <button class="btn btn-secondary" id="edit-cancel-btn">取消</button>
            <button class="btn btn-primary" id="edit-save-btn">💾 保存修改</button>
        </div>
    `;

    // 绑定事件
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('edit-cancel-btn').addEventListener('click', closeModal);

    // 图片替换
    document.getElementById('edit-image-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            editImageData = ev.target.result;
            document.getElementById('edit-image-preview').src = editImageData;
        };
        reader.readAsDataURL(file);
    });

    // 保存修改
    document.getElementById('edit-save-btn').addEventListener('click', async () => {
        const newName = document.getElementById('edit-name').value.trim();
        const newColor = document.getElementById('edit-color').value;
        const newStyle = document.getElementById('edit-style').value;
        const newNote = document.getElementById('edit-note').value.trim();

        if (!newName) { showToast('名称不能为空', 'error'); return; }

        item.name = newName;
        item.color = newColor;
        item.style = newStyle;
        item.note = newNote;
        item.image = editImageData;

        await saveClothingToDB(item);

        closeModal();
        renderWardrobe();
        renderOutfitDisplay();
        bindOutfitLayerEvents();
        renderCurrentCombo();

        showToast('修改已保存', 'success');
    });

    overlay.classList.add('show');
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('show');
}

// ============================================================
// 收藏穿搭
// ============================================================

/** 保存当前穿搭 */
async function saveCurrentOutfit() {
    // 检查每层是否有服装
    const types = ['hat', 'top', 'pants', 'shoes'];
    const outfitItems = {};
    let hasAny = false;

    for (const type of types) {
        const items = APP_STATE.clothing[type];
        const idx = APP_STATE.currentIndex[type];
        if (items.length > 0) {
            outfitItems[type] = {
                id: items[idx].id,
                name: items[idx].name,
                image: items[idx].image
            };
            hasAny = true;
        } else {
            outfitItems[type] = null;
        }
    }

    if (!hasAny) {
        showToast('当前没有可收藏的服装', 'error');
        return;
    }

    // 弹出命名对话框
    const name = prompt('请为这套穿搭起个名字：', `穿搭 #${APP_STATE.savedOutfits.length + 1}`);
    if (!name) return;

    const outfit = {
        id: 'outfit_' + Date.now(),
        name: name.trim(),
        date: new Date().toLocaleString('zh-CN'),
        items: outfitItems
    };

    APP_STATE.savedOutfits.push(outfit);
    await saveOutfitToDB(outfit);

    showToast(`穿搭「${outfit.name}」已收藏！`, 'success');
}

/** 渲染收藏穿搭列表 */
function renderSavedOutfits() {
    const container = document.getElementById('saved-outfits-grid');
    if (!container) return;

    container.innerHTML = '';

    if (APP_STATE.savedOutfits.length === 0) {
        container.innerHTML = `
            <div class="saved-empty" style="grid-column:1/-1;">
                <div class="empty-icon">💝</div>
                <p>还没有收藏的穿搭</p>
                <p style="font-size:0.8rem;margin-top:8px;color:#bbb;">在穿搭展示页面点击「收藏当前穿搭」按钮保存喜欢的搭配</p>
            </div>
        `;
        return;
    }

    for (const outfit of APP_STATE.savedOutfits) {
        const card = document.createElement('div');
        card.className = 'saved-outfit-card fade-in';

        // 预览四宫格
        const types = ['hat', 'top', 'pants', 'shoes'];
        let previewHTML = '';
        for (const type of types) {
            const item = outfit.items[type];
            const imgSrc = item ? item.image : PLACEHOLDER_IMAGES[type];
            previewHTML += `
                <div class="preview-cell">
                    <img src="${imgSrc}" alt="${type}">
                    <span class="cell-label">${TYPE_LABELS[type]}</span>
                </div>
            `;
        }

        // 搭配详情
        let itemsDesc = '';
        for (const type of types) {
            const item = outfit.items[type];
            itemsDesc += `${TYPE_ICONS[type]} ${TYPE_LABELS[type]}：${item ? item.name : '无'}<br>`;
        }

        card.innerHTML = `
            <div class="saved-outfit-preview">${previewHTML}</div>
            <div class="saved-outfit-info">
                <div class="saved-outfit-name">${outfit.name}</div>
                <div class="saved-outfit-date">${outfit.date}</div>
                <div class="saved-outfit-items">${itemsDesc}</div>
            </div>
            <div class="saved-outfit-actions">
                <button class="btn btn-primary btn-sm btn-restore">👗 穿上</button>
                <button class="btn btn-danger btn-sm btn-delete-outfit">🗑️ 删除</button>
            </div>
        `;

        // 恢复搭配
        card.querySelector('.btn-restore').addEventListener('click', () => restoreOutfit(outfit));
        // 删除搭配
        card.querySelector('.btn-delete-outfit').addEventListener('click', () => deleteSavedOutfit(outfit));

        container.appendChild(card);
    }
}

/** 恢复收藏的穿搭 */
function restoreOutfit(outfit) {
    const types = ['hat', 'top', 'pants', 'shoes'];

    for (const type of types) {
        const savedItem = outfit.items[type];
        if (!savedItem) continue;

        const items = APP_STATE.clothing[type];
        const idx = items.findIndex(i => i.id === savedItem.id);
        if (idx !== -1) {
            APP_STATE.currentIndex[type] = idx;
        }
    }

    saveCurrentIndex();
    switchSection('outfit');

    showToast(`已切换到穿搭「${outfit.name}」`, 'success');
}

/** 删除收藏穿搭 */
async function deleteSavedOutfit(outfit) {
    if (!confirm(`确定要删除穿搭「${outfit.name}」吗？`)) return;

    const idx = APP_STATE.savedOutfits.findIndex(o => o.id === outfit.id);
    if (idx !== -1) {
        APP_STATE.savedOutfits.splice(idx, 1);
    }

    await deleteOutfitFromDB(outfit.id);
    renderSavedOutfits();

    showToast(`穿搭「${outfit.name}」已删除`, 'success');
}

// ============================================================
// 提示消息
// ============================================================

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `<span>${icons[type] || ''}</span><span>${message}</span>`;

    container.appendChild(toast);

    // 2.5秒后自动移除
    setTimeout(() => {
        toast.remove();
    }, 2500);
}

// ============================================================
// 页面加载后初始化
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    initApp();

    // 收藏按钮
    const saveBtn = document.getElementById('btn-save-outfit');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveCurrentOutfit);
    }

    // 点击遮罩关闭弹窗
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });
    }

    // ESC 关闭弹窗
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
});
