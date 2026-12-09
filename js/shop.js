// =====================================================
// SHOP FUNCTIONS
// ======= 
// Current shop state
let shopState = {
    currentSection: 'courses',
    currentFilter: 'all',
    courses: [],
    apks: [],
    myPurchases: [],
    selectedProduct: null,
    adminCourseId: null
};

// Switch between shop sections
// Switch between shop sections (now includes 'menu' as the hub view)
function switchShopSection(section) {
    shopState.currentSection = section;
    document.querySelectorAll('.shop-section').forEach(el => el.classList.add('hidden'));
    document.getElementById(`shop-section-${section}`).classList.remove('hidden');

    if (section === 'courses') loadShopCourses();
    if (section === 'apk') loadShopAPKs();
    if (section === 'my-purchases') loadMyPurchases();
}
// Load courses from backend
async function loadShopCourses() {
    try {
        const res = await secureFetch('/api/shop/products?type=course', { method: 'GET' });
        const grid = document.getElementById('shop-courses-grid');

        if (res.error) {
            console.error('Load courses error:', res.error);
            grid.innerHTML = getErrorStateHTML('⚠️', 'Failed to load', res.error);
            return;
        }

        shopState.courses = res.products || [];
        renderCourses();
        loadMyPurchases();
    } catch (err) {
        console.error('Load courses error:', err);
        const offline = navigator.onLine === false;
        grid.innerHTML = offline
            ? getErrorStateHTML('📡', 'No connection', 'Check your internet and try again.')
            : getErrorStateHTML('🛰️', 'Server unreachable', 'Please try again.');
    }
}

// Load APKs from backend
async function loadShopAPKs() {
    try {
        const res = await secureFetch('/api/shop/products?type=apk', { method: 'GET' });
        const grid = document.getElementById('shop-apk-grid');

        if (res.error) {
            console.error('Load APKs error:', res.error);
            grid.innerHTML = getErrorStateHTML('⚠️', 'Failed to load', res.error);
            return;
        }

        shopState.apks = res.products || [];
        renderAPKs();
        loadMyPurchases();
    } catch (err) {
        console.error('Load APKs error:', err);
        const offline = navigator.onLine === false;
        grid.innerHTML = offline
            ? getErrorStateHTML('📡', 'No connection', 'Check your internet and try again.')
            : getErrorStateHTML('🛰️', 'Server unreachable', 'Please try again.');
    }
}

// Load user's purchases
async function loadMyPurchases() {
    try {
        const res = await secureFetch('/api/secure/my-shop-purchases', { method: 'GET' });
        const list = document.getElementById('shop-my-purchases-list');
        
        if (res.error) {
            console.error('Load purchases error:', res.error);
            list.innerHTML = getErrorStateHTML('⚠️', 'Failed to load', res.error);
            return;
        }

        shopState.myPurchases = (res.purchases || []).filter(p => p && p.productId);
        renderMyPurchases();
    } catch (err) {
        console.error('Load purchases error:', err);
        const offline = navigator.onLine === false;
        list.innerHTML = offline
            ? getErrorStateHTML('📡', 'No connection', 'Check your internet and try again.')
            : getErrorStateHTML('🛰️', 'Server unreachable', 'Please try again.');
    }
}
// Filter courses by category
function filterCourses(category) {
    shopState.currentFilter = category;
    document.querySelectorAll('.course-filter-btn').forEach(el => el.classList.remove('active', 'bg-blue-600/30'));
    event.target.classList.add('active', 'bg-blue-600/30');
    renderCourses();
}
// Render courses grid
function renderCourses() {
    const grid = document.getElementById('shop-courses-grid');
    let filtered = shopState.courses;

    if (shopState.currentFilter !== 'all') {
        filtered = shopState.courses.filter(c =>
            c.category?.toLowerCase().includes(shopState.currentFilter.toLowerCase())
        );
    }

    if (filtered.length === 0) {
    grid.innerHTML = getEmptyStateHTML('📚', 'No courses available', 'Check back later.');
    return;
}

    grid.innerHTML = filtered.map(course => {

        const thumbnail = course.thumbnail
            ? `assets/thumbnails/${course.thumbnail}`
            : "assets/thumbnails/default.webp";

        return `
        <div onclick="openCourseDetail('${course._id}')" class="glass p-3 rounded-2xl border border-purple-500/20 cursor-pointer hover:bg-white/10 active:scale-95 transition-all">

            <div class="w-full h-24 rounded-xl overflow-hidden mb-2">
                <img
                    src="${thumbnail}"
                    alt="${escapeHtml(course.title)}"
                    class="w-full h-full object-cover"
                    onerror="this.onerror=null;this.src='assets/thumbnails/default.webp'">
            </div>

            <h4 class="text-xs font-black text-white mb-1 line-clamp-2">
                ${escapeHtml(course.title)}
            </h4>

            <p class="text-[9px] text-slate-500 mb-2">
                ${course.category || 'Course'}
            </p>

            <div class="flex justify-between items-end">
                <span class="text-[10px] font-black text-yellow-400">
                    ${course.price} DASH
                </span>

                <span class="text-[8px] text-slate-400">
                    ⭐ ${course.rating || 4.5}
                </span>
            </div>

        </div>
        `;
    }).join('');
}
                                               
// Render APKs
function renderAPKs() {
    const grid = document.getElementById('shop-apk-grid');
    
    if (shopState.apks.length === 0) {
    grid.innerHTML = getEmptyStateHTML('📦', 'No APKs available', 'Check back later.');
    return;
}

    grid.innerHTML = shopState.apks.map(apk => `
        <div onclick="openAPKDetail('${apk._id}')" class="glass p-3 rounded-2xl border border-blue-500/20 cursor-pointer hover:bg-white/10 active:scale-95 transition-all">
            <div class="w-full h-24 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl mb-2 flex items-center justify-center">
                <span class="text-3xl">📱</span>
            </div>
            <h4 class="text-xs font-black text-white mb-1 line-clamp-2">${escapeHtml(apk.title)}</h4>
            <p class="text-[9px] text-slate-500 mb-2">Application</p>
            <div class="flex justify-between items-end">
                <span class="text-[10px] font-black text-yellow-400">${apk.price} DASH</span>
                <span class="text-[8px] text-slate-400">v1.0</span>
            </div>
        </div>
    `).join('');
}
async function openAPKDetail(productId) {
    try {
        const res = await secureFetch(`/api/shop/product/${productId}`, { method: 'GET' });
        const { product } = res;

        shopState.selectedProduct = product;

        const modal = document.getElementById('shop-course-detail-modal');
        document.getElementById('course-detail-title').textContent = product.title;
        document.getElementById('course-detail-price').textContent = `${product.price} DASH`;

        const purchased = shopState.myPurchases.some(p => p.productId && p.productId._id === productId);
        
        let contentHTML = `
            <div class="glass p-3 rounded-xl border border-white/5">
                <p class="text-[9px] text-slate-500 uppercase font-black mb-3">${escapeHtml(product.description)}</p>
            </div>
        `;

        contentHTML += purchased
            ? `<button onclick="downloadAPK('${productId}')" class="w-full py-3 bg-blue-600 text-white rounded-xl font-black uppercase active:scale-95 transition-all">📥 Download APK</button>`
            : `<button onclick="purchaseProduct('${productId}')" class="w-full py-3 bg-purple-600 text-white rounded-xl font-black uppercase active:scale-95 transition-all">💰 Buy Now (${product.price} DASH)</button>`;

        document.getElementById('course-detail-content').innerHTML = contentHTML;
        modal.classList.add('active');
    } catch (err) {
        console.error('Open APK detail error:', err);
        showNotificationToast('Failed to load APK details', 'error');
    }
}
// Render my purchases
function renderMyPurchases() {
    const list = document.getElementById('shop-my-purchases-list');

    if (shopState.myPurchases.length === 0) {
    list.innerHTML = getEmptyStateHTML('🛒', 'No purchases yet', "You haven't purchased anything yet!");
    return;
}
    list.innerHTML = shopState.myPurchases.filter(p => p && p.productId).map(purchase => {
        const thumbnail = purchase.productId.thumbnail
            ? `assets/thumbnails/${purchase.productId.thumbnail}`
            : "assets/thumbnails/default.webp";

        return `
        <div class="glass p-4 rounded-2xl border border-green-500/20">

            <div class="flex gap-3 items-start mb-3">
                <img
                    src="${thumbnail}"
                    alt="${escapeHtml(purchase.productId.title)}"
                    class="w-16 h-16 rounded-xl object-cover"
                    onerror="this.onerror=null;this.src='assets/thumbnails/default.webp'">

                <div class="flex-1">
                    <div class="flex justify-between items-start">
                        <h4 class="text-xs font-black text-white">${escapeHtml(purchase.productId.title)}</h4>
                        <span class="text-[8px] px-2 py-1 bg-green-500/20 text-green-400 rounded font-black">Owned</span>
                    </div>

                    <p class="text-[9px] text-slate-500 mt-1">
                        ${purchase.productId.category || 'Product'}
                    </p>
                </div>
            </div>

            ${purchase.productId.type === 'course' ? `
                <button onclick="openCoursePlayer('${purchase.productId._id}')" class="w-full py-2 bg-purple-600 text-white rounded-xl text-[10px] font-black uppercase active:scale-95 transition-all">
                    📚 Open Course
                </button>
            ` : `
                <button onclick="downloadAPK('${purchase.productId._id}')" class="w-full py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase active:scale-95 transition-all">
                    📥 Download
                </button>
            `}
        </div>
        `;
    }).join('');
}
// Open course detail
async function openCourseDetail(productId) {
    try {
        const res = await secureFetch(`/api/shop/product/${productId}`, { method: 'GET' });
        const { product, lessons } = res;

        shopState.selectedProduct = product;

        const thumbnail = product.thumbnail
            ? `assets/thumbnails/${product.thumbnail}`
            : "assets/thumbnails/default.webp";

        const modal = document.getElementById('shop-course-detail-modal');
        document.getElementById('course-detail-title').textContent = product.title;
        document.getElementById('course-detail-price').textContent = `${product.price} DASH`;

        let lessonsHTML = `
            <div class="glass p-3 rounded-xl border border-white/5">

                <div class="w-full h-44 rounded-xl overflow-hidden mb-3">
                    <img
                        src="${thumbnail}"
                        alt="${escapeHtml(product.title)}"
                        class="w-full h-full object-cover"
                        onerror="this.onerror=null;this.src='assets/thumbnails/default.webp'">
                </div>

                <p class="text-[9px] text-slate-500 uppercase font-black mb-3">
                    ${escapeHtml(product.description)}
                </p>

            </div>

            <div>
                <h4 class="text-[10px] font-black uppercase text-slate-400 mb-2 tracking-widest">
                    Lessons (${lessons.length})
                </h4>

                <div class="space-y-2">
        `;

        lessons.forEach((lesson, idx) => {
            lessonsHTML += `
                <div class="glass p-3 rounded-xl border border-white/5">
                    <div class="flex justify-between items-start">
                        <div class="flex-1">
                            <p class="text-[9px] text-slate-500 font-black">${lesson.moduleName}</p>
                            <p class="text-xs font-black text-white mt-1">${lesson.lessonName}</p>
                        </div>
                        <span class="text-[8px] text-slate-400">${lesson.duration || '--:--'}</span>
                    </div>
                </div>
            `;
        });

        lessonsHTML += `
                </div>
            </div>
        `;

        // Check if already purchased
        const purchased = shopState.myPurchases.some(p => p.productId && p.productId._id === productId);
        
        if (purchased) {
            lessonsHTML += `
                <button onclick="openCoursePlayer('${productId}')" class="w-full py-3 bg-green-600 text-white rounded-xl font-black uppercase active:scale-95 transition-all">
                    ▶ Play Course
                </button>
            `;
        } else {
            lessonsHTML += `
                <button onclick="purchaseProduct('${productId}')" class="w-full py-3 bg-purple-600 text-white rounded-xl font-black uppercase active:scale-95 transition-all">
                    💰 Buy Now (${product.price} DASH)
                </button>
            `;
        }

        document.getElementById('course-detail-content').innerHTML = lessonsHTML;
        modal.classList.add('active');

    } catch (err) {
        console.error('Open course error:', err);
        showNotificationToast('Failed to load course details', 'error');
    }
}
// Purchase product
let purchaseInProgress = false;
async function purchaseProduct(productId) {
    if (purchaseInProgress) return;
    purchaseInProgress = true;

    try {
        const res = await secureFetch('/api/secure/purchase-course', {
            method: 'POST',
            body: JSON.stringify({ productId })
        });

        if (res && res.success) {
            showNotificationToast(res.message, 'success');
            closeCourseDetail();
            loadMyPurchases();
            if (cachedUserProfile) cachedUserProfile.balance = res.newBalance;
        } else {
            // Server responded but rejected the purchase (e.g. insufficient balance)
            showNotificationToast(
                (res && (res.error || res.message)) || 'Purchase failed',
                'error'
            );
        }
    } catch (err) {
        console.error('Purchase error:', err);
        showNotificationToast(
            err?.error || err?.message || 'Purchase failed',
            'error'
        );
    } finally {
        purchaseInProgress = false;
    }
}
// Close modals
function closeShopDetail() {
    document.getElementById('shop-detail-modal').classList.remove('active');
}
function closeCourseDetail() {
    document.getElementById('shop-course-detail-modal').classList.remove('active');
}
const BOT_USERNAME = 'Dashearn_bot'; 

async function downloadAPK(productId) {
    try {
        showNotificationToast('Sending APK to your Telegram chat…');
        const data = await secureFetch(`/api/download-apk?productId=${encodeURIComponent(productId)}`, { method: 'GET' });

        if (data && data.success) {
            showNotificationToast('✅ APK sent! Check your bot chat.');
            setTimeout(() => {
                Telegram.WebApp.openTelegramLink(`https://t.me/${BOT_USERNAME}`);
            }, 1200);
            return;
        }

        if (data && data.code === 'bot_not_started') {
            showNotificationToast('Start the bot first, then tap download again.');
            Telegram.WebApp.openTelegramLink(`https://t.me/${BOT_USERNAME}?start=apk`);
            return;
        }

        showNotificationToast((data && data.error) || 'Download failed');
    } catch (err) {
        console.error('downloadAPK error:', err);
        showNotificationToast('Download failed, please try again.');
    }
}
