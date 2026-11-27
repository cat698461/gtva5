/**
 * data.js - 虚拟衣橱示例数据
 * 包含帽子、衣服、裤子、鞋子的预设数据
 * 使用 SVG Data URI 作为占位图片，无需外部图片文件
 */

// ============================================================
// 辅助函数：生成服装占位图 SVG
// ============================================================
function generateClothingSVG(type, name, color, bgColor) {
    const icons = {
        hat: `<circle cx="100" cy="85" r="35" fill="${color}" stroke="#555" stroke-width="2"/>
              <ellipse cx="100" cy="105" rx="55" ry="12" fill="${color}" stroke="#555" stroke-width="2"/>
              <rect x="60" y="60" width="80" height="30" rx="8" fill="${color}" stroke="#555" stroke-width="2"/>`,
        top: `<rect x="55" y="50" width="90" height="100" rx="8" fill="${color}" stroke="#555" stroke-width="2"/>
              <rect x="30" y="55" width="35" height="60" rx="6" fill="${color}" stroke="#555" stroke-width="2"/>
              <rect x="135" y="55" width="35" height="60" rx="6" fill="${color}" stroke="#555" stroke-width="2"/>
              <line x1="100" y1="50" x2="100" y2="100" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
              <path d="M85 50 Q100 35 115 50" fill="none" stroke="#555" stroke-width="2"/>`,
        pants: `<rect x="60" y="40" width="80" height="30" rx="4" fill="${color}" stroke="#555" stroke-width="2"/>
               <rect x="60" y="68" width="36" height="90" rx="6" fill="${color}" stroke="#555" stroke-width="2"/>
               <rect x="104" y="68" width="36" height="90" rx="6" fill="${color}" stroke="#555" stroke-width="2"/>
               <line x1="100" y1="40" x2="100" y2="80" stroke="#555" stroke-width="1.5"/>`,
        shoes: `<ellipse cx="100" cy="120" rx="50" ry="20" fill="${color}" stroke="#555" stroke-width="2"/>
               <rect x="55" y="85" width="90" height="35" rx="10" fill="${color}" stroke="#555" stroke-width="2"/>
               <ellipse cx="130" cy="120" rx="25" ry="12" fill="${color}" stroke="#555" stroke-width="1.5"/>
               <line x1="65" y1="95" x2="145" y2="95" stroke="#555" stroke-width="1"/>
               <circle cx="80" cy="100" r="3" fill="#555"/><circle cx="95" cy="100" r="3" fill="#555"/>
               <circle cx="110" cy="100" r="3" fill="#555"/>`
    };
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="${bgColor}" rx="12"/>
        ${icons[type] || icons.top}
        <text x="100" y="185" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#666">${name}</text>
    </svg>`;
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

// ============================================================
// 默认占位图（当某类别没有任何服装时显示）
// ============================================================
function generatePlaceholderSVG(label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="#f0f0f0" rx="12"/>
        <text x="100" y="90" text-anchor="middle" font-family="Arial,sans-serif" font-size="36" fill="#ccc">+</text>
        <text x="100" y="125" text-anchor="middle" font-family="Arial,sans-serif" font-size="14" fill="#bbb">${label}</text>
        <text x="100" y="145" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#ccc">点击添加</text>
    </svg>`;
    return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
}

const PLACEHOLDER_IMAGES = {
    hat: generatePlaceholderSVG('帽子'),
    top: generatePlaceholderSVG('衣服'),
    pants: generatePlaceholderSVG('裤子'),
    shoes: generatePlaceholderSVG('鞋子')
};

// ============================================================
// 预设示例服装数据
// ============================================================
const DEFAULT_CLOTHING_DATA = {
    hat: [
        {
            id: 'hat_default_1',
            name: '黑色棒球帽',
            type: 'hat',
            color: '黑色',
            style: '运动',
            note: '经典款棒球帽，百搭实用',
            image: generateClothingSVG('hat', '黑色棒球帽', '#2c2c2c', '#fafafa')
        },
        {
            id: 'hat_default_2',
            name: '白色渔夫帽',
            type: 'hat',
            color: '白色',
            style: '休闲',
            note: '夏季遮阳必备',
            image: generateClothingSVG('hat', '白色渔夫帽', '#f5f5f5', '#fafafa')
        },
        {
            id: 'hat_default_3',
            name: '灰色针织帽',
            type: 'hat',
            color: '灰色',
            style: '休闲',
            note: '秋冬保暖针织帽',
            image: generateClothingSVG('hat', '灰色针织帽', '#9e9e9e', '#fafafa')
        },
        {
            id: 'hat_default_4',
            name: '米色贝雷帽',
            type: 'hat',
            color: '米色',
            style: '文艺',
            note: '法式复古风格',
            image: generateClothingSVG('hat', '米色贝雷帽', '#d4c5a9', '#fafafa')
        },
        {
            id: 'hat_default_5',
            name: '藏青色鸭舌帽',
            type: 'hat',
            color: '藏青色',
            style: '运动',
            note: '休闲日常帽款',
            image: generateClothingSVG('hat', '藏青色鸭舌帽', '#1a3a5c', '#fafafa')
        }
    ],
    top: [
        {
            id: 'top_default_1',
            name: '白色衬衫',
            type: 'top',
            color: '白色',
            style: '正式',
            note: '职场经典白衬衫',
            image: generateClothingSVG('top', '白色衬衫', '#fafafa', '#f5f5f5')
        },
        {
            id: 'top_default_2',
            name: '黑色卫衣',
            type: 'top',
            color: '黑色',
            style: '休闲',
            note: '宽松版型，日常百搭',
            image: generateClothingSVG('top', '黑色卫衣', '#2c2c2c', '#fafafa')
        },
        {
            id: 'top_default_3',
            name: '蓝色牛仔外套',
            type: 'top',
            color: '蓝色',
            style: '休闲',
            note: '经典牛仔面料',
            image: generateClothingSVG('top', '蓝色牛仔外套', '#5b8dc9', '#fafafa')
        },
        {
            id: 'top_default_4',
            name: '灰色T恤',
            type: 'top',
            color: '灰色',
            style: '休闲',
            note: '纯棉圆领短袖',
            image: generateClothingSVG('top', '灰色T恤', '#a0a0a0', '#fafafa')
        },
        {
            id: 'top_default_5',
            name: '深绿色polo衫',
            type: 'top',
            color: '绿色',
            style: '商务休闲',
            note: '翻领polo，半正式场合适用',
            image: generateClothingSVG('top', '深绿色polo衫', '#3a6b4f', '#fafafa')
        },
        {
            id: 'top_default_6',
            name: '酒红色毛衣',
            type: 'top',
            color: '红色',
            style: '休闲',
            note: '秋冬圆领针织衫',
            image: generateClothingSVG('top', '酒红色毛衣', '#8b3a3a', '#fafafa')
        },
        {
            id: 'top_default_7',
            name: '米白色风衣',
            type: 'top',
            color: '米白色',
            style: '正式',
            note: '中长款经典风衣',
            image: generateClothingSVG('top', '米白色风衣', '#e8dcc8', '#fafafa')
        },
        {
            id: 'top_default_8',
            name: '条纹长袖衫',
            type: 'top',
            color: '蓝白',
            style: '休闲',
            note: '海军风横条纹',
            image: generateClothingSVG('top', '条纹长袖衫', '#6a9fd8', '#fafafa')
        }
    ],
    pants: [
        {
            id: 'pants_default_1',
            name: '黑色休闲裤',
            type: 'pants',
            color: '黑色',
            style: '休闲',
            note: '直筒修身版型',
            image: generateClothingSVG('pants', '黑色休闲裤', '#2c2c2c', '#fafafa')
        },
        {
            id: 'pants_default_2',
            name: '蓝色牛仔裤',
            type: 'pants',
            color: '蓝色',
            style: '休闲',
            note: '经典直筒牛仔',
            image: generateClothingSVG('pants', '蓝色牛仔裤', '#4a7ab5', '#fafafa')
        },
        {
            id: 'pants_default_3',
            name: '灰色运动裤',
            type: 'pants',
            color: '灰色',
            style: '运动',
            note: '弹力针织运动裤',
            image: generateClothingSVG('pants', '灰色运动裤', '#9e9e9e', '#fafafa')
        },
        {
            id: 'pants_default_4',
            name: '卡其色长裤',
            type: 'pants',
            color: '卡其色',
            style: '商务休闲',
            note: '工装风格直筒裤',
            image: generateClothingSVG('pants', '卡其色长裤', '#c4a35a', '#fafafa')
        },
        {
            id: 'pants_default_5',
            name: '深蓝色西裤',
            type: 'pants',
            color: '深蓝色',
            style: '正式',
            note: '修身剪裁西装裤',
            image: generateClothingSVG('pants', '深蓝色西裤', '#1e3a5f', '#fafafa')
        },
        {
            id: 'pants_default_6',
            name: '白色阔腿裤',
            type: 'pants',
            color: '白色',
            style: '时尚',
            note: '高腰阔腿设计',
            image: generateClothingSVG('pants', '白色阔腿裤', '#f0ece4', '#fafafa')
        }
    ],
    shoes: [
        {
            id: 'shoes_default_1',
            name: '白色运动鞋',
            type: 'shoes',
            color: '白色',
            style: '运动',
            note: '小白鞋，万能百搭',
            image: generateClothingSVG('shoes', '白色运动鞋', '#f5f5f5', '#fafafa')
        },
        {
            id: 'shoes_default_2',
            name: '黑色皮鞋',
            type: 'shoes',
            color: '黑色',
            style: '正式',
            note: '正装商务皮鞋',
            image: generateClothingSVG('shoes', '黑色皮鞋', '#1c1c1c', '#fafafa')
        },
        {
            id: 'shoes_default_3',
            name: '棕色休闲鞋',
            type: 'shoes',
            color: '棕色',
            style: '休闲',
            note: '真皮面料休闲鞋',
            image: generateClothingSVG('shoes', '棕色休闲鞋', '#8b6914', '#fafafa')
        },
        {
            id: 'shoes_default_4',
            name: '灰色帆布鞋',
            type: 'shoes',
            color: '灰色',
            style: '休闲',
            note: '低帮经典帆布鞋',
            image: generateClothingSVG('shoes', '灰色帆布鞋', '#8c8c8c', '#fafafa')
        },
        {
            id: 'shoes_default_5',
            name: '黑色高帮靴',
            type: 'shoes',
            color: '黑色',
            style: '时尚',
            note: '马丁靴款式',
            image: generateClothingSVG('shoes', '黑色高帮靴', '#2a2a2a', '#fafafa')
        },
        {
            id: 'shoes_default_6',
            name: '蓝色跑步鞋',
            type: 'shoes',
            color: '蓝色',
            style: '运动',
            note: '轻量化跑步训练鞋',
            image: generateClothingSVG('shoes', '蓝色跑步鞋', '#3a6fad', '#fafafa')
        }
    ]
};

// 服装颜色选项
const COLOR_OPTIONS = [
    '黑色', '白色', '灰色', '红色', '蓝色', '绿色',
    '黄色', '棕色', '米色', '粉色', '紫色', '橙色',
    '藏青色', '卡其色', '酒红色', '深蓝色', '蓝白', '米白色', '其他'
];

// 服装风格选项
const STYLE_OPTIONS = [
    '休闲', '正式', '运动', '时尚', '商务休闲', '文艺',
    '街头', '复古', '简约', '其他'
];

// 类别中文名映射
const TYPE_LABELS = {
    hat: '帽子',
    top: '衣服',
    pants: '裤子',
    shoes: '鞋子'
};

// 类别图标
const TYPE_ICONS = {
    hat: '🧢',
    top: '👔',
    pants: '👖',
    shoes: '👟'
};
