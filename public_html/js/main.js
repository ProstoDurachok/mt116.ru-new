/* =====================================================
ОСНОВНОЙ JAVASCRIPT ФАЙЛ САЙТА РА МЕРКУРИЙ
Версия: 3.0 (ПОЛНОСТЬЮ РАБОЧАЯ)
===================================================== */

function moveCaseSlider(button, direction) {
    const slider = button.parentElement;
    const track = slider.querySelector('.case-slider__track');
    const counter = slider.querySelector('.case-slider__counter');
    const slides = track.querySelectorAll('img');
    
    // Получаем текущий индекс из дата-атрибута или ставим 0
    let currentIndex = parseInt(slider.getAttribute('data-index') || 0);
    
    currentIndex += direction;
    
    // Зацикливание
    if (currentIndex >= slides.length) currentIndex = 0;
    if (currentIndex < 0) currentIndex = slides.length - 1;
    
    // Сдвигаем трек
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    
    // Обновляем индекс и счетчик
    slider.setAttribute('data-index', currentIndex);
    counter.innerText = `${currentIndex + 1} / ${slides.length}`;
}

document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ DOM загружен, инициализация скриптов...');
    
    initMobileMenu();
    initModals();
    initCart();
    initForms();
    initSlider();
    initSmoothScroll();
    initFloatingPhone();
    initBudgetSlider();
    initPackageAddons();
    initPackageSelection();
    initCustomCalcForm();
    initPortfolioTicker();
    initClientsTicker();   // ← ДОБАВИТЬ ЭТУ СТРОКУ
});

/* =====================================================
МОБИЛЬНОЕ МЕНЮ
===================================================== */
function initMobileMenu() {
    const burgerBtn = document.getElementById('burgerBtn');
    const headerNav = document.getElementById('headerNav');
    const menuLinks = document.querySelectorAll('.header__menu a');
    const dropdownTitles = document.querySelectorAll('.header__dropdown-title');
    
    if (!burgerBtn || !headerNav) return;
    
    burgerBtn.addEventListener('click', () => {
        headerNav.classList.toggle('active');
        burgerBtn.classList.toggle('active');
        document.body.style.overflow = headerNav.classList.contains('active') ? 'hidden' : '';
    });
    
    dropdownTitles.forEach(title => {
        title.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
                const parent = title.closest('.header__menu-item--dropdown');
                parent.classList.toggle('active');
            }
        });
    });
    
    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            headerNav.classList.remove('active');
            burgerBtn.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    document.addEventListener('click', (e) => {
        if (!headerNav.contains(e.target) && !burgerBtn.contains(e.target)) {
            headerNav.classList.remove('active');
            burgerBtn.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}


/* =====================================================
МОДАЛЬНЫЕ ОКНА
===================================================== */
function initModals() {
    console.log('🔧 Инициализация модальных окон...');
    
    const cartBtn = document.getElementById('cartBtn');
    const cartModal = document.getElementById('cartModal');
    const cartClose = document.getElementById('cartClose');
    const cartOverlay = document.getElementById('cartModalOverlay');
    
    const headerCtaBtn = document.getElementById('headerCtaBtn');
    const contactModal = document.getElementById('contactModal');
    const contactClose = document.getElementById('contactClose');
    const contactOverlay = document.getElementById('contactModalOverlay');
    
    const floatingPhone = document.getElementById('floatingPhone');
    
    if (cartBtn && cartModal) {
        cartBtn.addEventListener('click', () => {
            console.log('🛒 Открытие корзины');
            cartModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (typeof renderCart === 'function') {
                renderCart();
            }
            updateLocationFieldVisibility();
        });
    }
    
    if (cartClose && cartModal) {
        cartClose.addEventListener('click', () => {
            cartModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    if (cartOverlay && cartModal) {
        cartOverlay.addEventListener('click', () => {
            cartModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    if (headerCtaBtn && contactModal) {
        headerCtaBtn.addEventListener('click', () => {
            console.log('📞 Открытие формы заявки');
            contactModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    if (floatingPhone && contactModal) {
        floatingPhone.addEventListener('click', (e) => {
            e.preventDefault();
            contactModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    
    if (contactClose && contactModal) {
        contactClose.addEventListener('click', () => {
            contactModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    if (contactOverlay && contactModal) {
        contactOverlay.addEventListener('click', () => {
            contactModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (cartModal) {
                cartModal.classList.remove('active');
                document.body.style.overflow = '';
            }
            if (contactModal) {
                contactModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
}

/* =====================================================
КОРЗИНА УСЛУГ
===================================================== */
let cart = JSON.parse(localStorage.getItem('mercuryCart')) || [];

function initCart() {
    updateCartCount();
    
    const addToCartButtons = document.querySelectorAll('[data-add-to-cart]');
    addToCartButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceId = btn.getAttribute('data-add-to-cart');
            const serviceName = btn.getAttribute('data-service-name');
            const servicePrice = btn.getAttribute('data-service-price');
            const serviceCategory = btn.getAttribute('data-service-category') || 'Услуга';
            
            addToCart({
                id: serviceId,
                name: serviceName,
                price: servicePrice,
                category: serviceCategory
            });
        });
    });
    
    const cartForm = document.getElementById('cartForm');
    if (cartForm) {
        cartForm.addEventListener('submit', handleCartSubmit);
    }
}

function addToCart(service) {
    const exists = cart.find(item => item.id === service.id);
    if (exists) {
        showToast('⚠️ Эта услуга уже в корзине', 'warning');
        return;
    }
    
    cart.push(service);
    saveCart();
    updateCartCount();
    updateLocationFieldVisibility();
    
    const card = document.querySelector(`[data-service-id="${service.id}"]`);
    if (card) {
        card.classList.add('card--added');
        setTimeout(() => card.classList.remove('card--added'), 1000);
    }
    
    showToast(`✅ Добавлено: ${service.name}`, 'success');
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
    renderCart();
    updateLocationFieldVisibility();
    showToast('🗑️ Услуга удалена из корзины', 'info');
}

function clearCart() {
    cart = [];
    saveCart();
    updateCartCount();
    renderCart();
}

function saveCart() {
    localStorage.setItem('mercuryCart', JSON.stringify(cart));
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    if (cartCount) {
        cartCount.textContent = cart.length;
        if (cart.length > 0) {
            cartCount.style.transform = 'scale(1.2)';
            setTimeout(() => cartCount.style.transform = 'scale(1)', 200);
        }
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    if (!cartItems) return;
    
    updateLocationFieldVisibility();

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-items__empty">
                <p>🛒 Корзина пуста</p>
                <p style="margin-top: 10px; font-size: 13px; color: #999;">
                    Выберите услуги на странице <a href="services.html" style="color: #C90101;">«Все услуги»</a>
                </p>
            </div>
        `;
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item" data-cart-id="${item.id}">
            <div class="cart-item__info">
                <h4>${item.name}</h4>
                <p class="cart-item__price">${item.price}</p>
            </div>
            <button class="cart-item__remove remove-btn" data-id="${item.id}">
                ✕ Удалить
            </button>
        </div>
    `).join('');
    
    document.querySelectorAll('.cart-item__remove').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(btn.getAttribute('data-id'));
        });
    });
}

/* =====================================================
ПОКАЗ ПОЛЯ "ВЫБОР ЛОКАЦИИ" В КОРЗИНЕ
===================================================== */
function updateLocationFieldVisibility() {
    const locationField = document.getElementById('locationFieldWrapper');
    if (!locationField) return;
    
    // Категории услуг, для которых нужна локация
    const locationCategories = [
        'Наружная реклама',
        'Реклама в лифтах',
        'Внутренняя реклама'
    ];
    
    // Проверяем корзину: есть ли услуги из нужных категорий или подходящие по названию
    const needsLocation = cart.some(item => {
        // Проверка по категории
        if (locationCategories.includes(item.category)) return true;
        
        // Дополнительная проверка по названию (на случай, если категория не указана)
        const name = (item.name || '').toLowerCase();
        const keywords = [
            'билборд', 'лифт', 'наружн', 'внутренн', 'экран', 
            'медиафасад', 'стенд', 'монитор', 'аэропорт', 
            'торгов', 'кинотеатр', 'фитнес', 'азс', 'мфц'
        ];
        return keywords.some(kw => name.includes(kw));
    });
    
    if (needsLocation) {
        locationField.classList.add('visible');
    } else {
        locationField.classList.remove('visible');
    }
}

async function handleCartSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    if (cart.length === 0) {
        showToast('⚠️ Корзина пуста! Выберите услуги.', 'error');
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Отправка...';
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    data.services = cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        category: item.category
    }));
    data.cartTotal = cart.length;
    data.formType = 'cart';
    
    try {
        console.log('📤 Отправка данных:', data);
        
        const response = await fetch('assets/call_back_handler.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        console.log('📥 Статус ответа:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('📋 Результат:', result);
        
        if (result.success) {
            showToast('✅ Спасибо! Мы получили ваш запрос и свяжемся с вами в течение 1 часа.', 'success');
            clearCart();
            
            const cartModal = document.getElementById('cartModal');
            if (cartModal) cartModal.classList.remove('active');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 3000);
        } else {
            throw new Error(result.message || 'Ошибка сервера');
        }
    } catch (error) {
        console.error('❌ Ошибка отправки:', error);
        showToast('❌ Ошибка отправки: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

/* =====================================================
ФОРМЫ
===================================================== */
function initForms() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    const headerContactForm = document.getElementById('headerContactForm');
    if (headerContactForm) {
        headerContactForm.addEventListener('submit', handleHeaderContactSubmit);
    }
    
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 0) {
                if (value[0] === '7' || value[0] === '8') {
                    value = value.substring(1);
                }
                if (value.length > 10) value = value.substring(0, 10);
                
                let formatted = '+7';
                if (value.length > 0) formatted += ' (' + value.substring(0, 3);
                if (value.length > 3) formatted += ') ' + value.substring(3, 6);
                if (value.length > 6) formatted += '-' + value.substring(6, 8);
                if (value.length > 8) formatted += '-' + value.substring(8, 10);
                
                e.target.value = formatted;
            }
        });
    });
}

async function handleContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Отправка...';
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    data.formType = 'contact';
    
    try {
        console.log('📤 Отправка данных:', data);
        
        const response = await fetch('assets/call_back_handler.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        console.log('📥 Статус ответа:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('📋 Результат:', result);
        
        if (result.success) {
            showToast('✅ Сообщение отправлено! Ответим в течение часа.', 'success');
            form.reset();
            
            const contactModal = document.getElementById('contactModal');
            if (contactModal) contactModal.classList.remove('active');
        } else {
            throw new Error(result.message || 'Ошибка сервера');
        }
    } catch (error) {
        console.error('❌ Ошибка:', error);
        showToast('❌ Ошибка отправки: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

async function handleHeaderContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Отправка...';
    
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    data.formType = 'callback';
    
    try {
        console.log('📤 Отправка данных:', data);
        
        const response = await fetch('assets/call_back_handler.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        console.log('📥 Статус ответа:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('📋 Результат:', result);
        
        if (result.success) {
            showToast('✅ Заявка отправлена! Перезвоним в течение 15 минут.', 'success');
            form.reset();
            
            const contactModal = document.getElementById('contactModal');
            if (contactModal) contactModal.classList.remove('active');
            
            setTimeout(() => {
                window.location.href = 'thanks.html';
            }, 2000);
        } else {
            throw new Error(result.message || 'Ошибка сервера');
        }
    } catch (error) {
        console.error('❌ Ошибка:', error);
        showToast('❌ Ошибка отправки: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

/* =====================================================
СЛАЙДЕР ПОРТФОЛИО
===================================================== */
function initSlider() {
    const sliderTrack = document.getElementById('sliderTrack');
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    
    if (!sliderTrack || !prevBtn || !nextBtn) {
        console.log('❌ Элементы слайдера не найдены');
        return;
    }
    
    const scrollAmount = 320;
    let autoScrollInterval = null;
    let isUserInteracting = false;
    const AUTO_SCROLL_DELAY = 4000;
    
    function scrollRight() {
        const maxScroll = sliderTrack.scrollWidth - sliderTrack.clientWidth;
        if (sliderTrack.scrollLeft >= maxScroll - 10) {
            sliderTrack.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            sliderTrack.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    }
    
    function scrollLeft() {
        if (sliderTrack.scrollLeft <= 10) {
            sliderTrack.scrollTo({
                left: sliderTrack.scrollWidth - sliderTrack.clientWidth,
                behavior: 'smooth'
            });
        } else {
            sliderTrack.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
    }
    
    function startAutoScroll() {
        stopAutoScroll();
        if (!isUserInteracting) {
            autoScrollInterval = setInterval(() => {
                if (!isUserInteracting) {
                    scrollRight();
                }
            }, AUTO_SCROLL_DELAY);
            console.log('✅ Авто-скролл запущен');
        }
    }
    
    function stopAutoScroll() {
        if (autoScrollInterval) {
            clearInterval(autoScrollInterval);
            autoScrollInterval = null;
            console.log('⏸ Авто-скролл остановлен');
        }
    }
    
    function pauseOnInteraction() {
        isUserInteracting = true;
        stopAutoScroll();
        setTimeout(() => {
            isUserInteracting = false;
            startAutoScroll();
        }, 10000);
    }
    
    prevBtn.addEventListener('click', () => {
        scrollLeft();
        pauseOnInteraction();
    });
    
    nextBtn.addEventListener('click', () => {
        scrollRight();
        pauseOnInteraction();
    });
    
    sliderTrack.addEventListener('mouseenter', () => {
        isUserInteracting = true;
        stopAutoScroll();
    });
    
    sliderTrack.addEventListener('mouseleave', () => {
        isUserInteracting = false;
        startAutoScroll();
    });
    
    let scrollTimeout;
    sliderTrack.addEventListener('scroll', () => {
        isUserInteracting = true;
        stopAutoScroll();
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            isUserInteracting = false;
            startAutoScroll();
        }, 10000);
    });
    
    function updateButtons() {
        const maxScroll = sliderTrack.scrollWidth - sliderTrack.clientWidth;
        prevBtn.style.opacity = sliderTrack.scrollLeft > 10 ? '1' : '0.5';
        nextBtn.style.opacity = sliderTrack.scrollLeft < maxScroll - 10 ? '1' : '0.5';
    }
    
    sliderTrack.addEventListener('scroll', updateButtons);
    updateButtons();
    startAutoScroll();
    
    window.addEventListener('beforeunload', () => {
        stopAutoScroll();
    });
    
    console.log('✅ Слайдер портфолио инициализирован');
}

/* =====================================================
ПЛАВНЫЙ СКРОЛЛ
===================================================== */
function initSmoothScroll() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const headerHeight = document.querySelector('.header')?.offsetHeight || 80;
                const targetPosition = target.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/* =====================================================
ПЛАВАЮЩАЯ КНОПКА
===================================================== */
function initFloatingPhone() {
    const floatingPhone = document.getElementById('floatingPhone');
    if (!floatingPhone) return;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 300) {
            floatingPhone.style.opacity = '1';
            floatingPhone.style.transform = 'scale(1)';
        } else {
            floatingPhone.style.opacity = '0.7';
            floatingPhone.style.transform = 'scale(0.9)';
        }
    });
}

/* =====================================================
TOAST УВЕДОМЛЕНИЯ
===================================================== */
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) {
        console.log('⚠️ Toast элемент не найден');
        return;
    }
    
    const toastMessage = toast.querySelector('.toast__message');
    if (toastMessage) {
        toastMessage.textContent = message;
    }
    
    const colors = {
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
        info: '#333333'
    };
    toast.style.backgroundColor = colors[type] || colors.info;
    toast.classList.add('active');
    
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

/* =====================================================
ЭКСПОРТ ФУНКЦИЙ
===================================================== */
window.mercuryCart = {
    addToCart,
    removeFromCart,
    clearCart,
    getCart: () => cart,
    renderCart,
    updateCartCount
};

/* =====================================================
СЛАЙДЕР БЮДЖЕТА
===================================================== */
function initBudgetSlider() {
    const budgetSlider = document.getElementById('customBudget');
    const budgetValue = document.getElementById('budgetValue');
    
    if (budgetSlider && budgetValue) {
        function updateSlider() {
            const value = parseInt(budgetSlider.value);
            const min = parseInt(budgetSlider.min);
            const max = parseInt(budgetSlider.max);
            const percentage = ((value - min) / (max - min)) * 100;
            
            budgetSlider.style.background = `linear-gradient(to right, #C90101 0%, #C90101 ${percentage}%, #dddddd ${percentage}%, #dddddd 100%)`;
            budgetValue.textContent = value.toLocaleString('ru-RU');
        }
        
        budgetSlider.addEventListener('input', updateSlider);
        updateSlider();
        budgetSlider.style.transition = 'background 0.1s ease';
    }
}

/* =====================================================
ДОПОЛНЕНИЯ К ПАКЕТАМ (с ценой "от ...")
===================================================== */
function initPackageAddons() {
    const addonCheckboxes = document.querySelectorAll('.addon-checkbox input[type="checkbox"]');
    addonCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            const addonName = checkbox.getAttribute('data-addon-name');
            const addonPrice = parseInt(checkbox.getAttribute('data-addon-price')) || 0;
            
            // Формируем цену с "от"
            let priceText;
            if (addonPrice > 0) {
                priceText = `от ${addonPrice.toLocaleString('ru-RU')} руб.`;
            } else {
                priceText = 'по запросу';
            }
            
            if (checkbox.checked) {
                addToCart({
                    id: checkbox.getAttribute('data-addon-id'),
                    name: addonName,
                    price: priceText,
                    category: 'Дополнение к пакету'
                });
                checkbox.closest('.addon-checkbox').classList.add('highlight');
                setTimeout(() => {
                    checkbox.closest('.addon-checkbox').classList.remove('highlight');
                }, 500);
            } else {
                removeFromCart(checkbox.getAttribute('data-addon-id'));
            }
        });
    });
}
/* =====================================================
ВЫБОР ПАКЕТА
===================================================== */
/* =====================================================
ВЫБОР ПАКЕТА (пакет НЕ добавляется в корзину — только открывает форму)
===================================================== */
function initPackageSelection() {
    const packageButtons = document.querySelectorAll('.package-select-btn');
    packageButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const packageName = btn.getAttribute('data-package-name');
            
            // Пакет НЕ добавляем в корзину — только открываем модалку для оформления
            const cartModal = document.getElementById('cartModal');
            if (cartModal) {
                cartModal.classList.add('active');
                document.body.style.overflow = 'hidden';
                renderCart();
            }
            
            showToast(`📋 Откройте корзину, чтобы оформить заявку по пакету "${packageName}"`, 'info');
        });
    });
}

/* =====================================================
ИНДИВИДУАЛЬНЫЙ РАСЧЁТ
===================================================== */
function initCustomCalcForm() {
    const customCalcForm = document.getElementById('customCalcForm');
    if (customCalcForm) {
        customCalcForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = customCalcForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = '⏳ Отправка...';
            
            const formData = new FormData(customCalcForm);
            const data = Object.fromEntries(formData);
            data.formType = 'custom_package';
            
            try {
                console.log('📤 Отправка данных:', data);
                
                const response = await fetch('assets/call_back_handler.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                });
                
                console.log('📥 Статус ответа:', response.status);
                
                if (!response.ok) {
                    throw new Error(`HTTP ошибка: ${response.status}`);
                }
                
                const result = await response.json();
                console.log('📋 Результат:', result);
                
                if (result.success) {
                    showToast('✅ Заявка отправлена! Получите расчёт в течение 24 часов', 'success');
                    customCalcForm.reset();
                    setTimeout(() => {
                        window.location.href = 'thanks.html';
                    }, 2000);
                } else {
                    throw new Error(result.message || 'Ошибка сервера');
                }
            } catch (error) {
                console.error('❌ Ошибка:', error);
                showToast('❌ Ошибка отправки: ' + error.message, 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
}
// ============================================
// АВТОМАТИЧЕСКАЯ ПОДСВЕТКА КНОПОК УСЛУГ
// ============================================
(function() {
    function initHeroAutoHighlight() {
        const featureItems = document.querySelectorAll('.hero__feature-item');
        if (featureItems.length === 0) return;
        
        let currentIndex = 0;
        let intervalId = null;
        const HIGHLIGHT_DURATION = 2000; // 2 секунды на каждую кнопку
        
        // Функция подсветки следующей кнопки
        function highlightNext() {
            // Убираем active со всех
            featureItems.forEach(item => item.classList.remove('active'));
            
            // Добавляем active к текущей
            featureItems[currentIndex].classList.add('active');
            
            // Переходим к следующей (циклически)
            currentIndex = (currentIndex + 1) % featureItems.length;
        }
        
        // Запуск автоматической смены
        function startAutoHighlight() {
            if (intervalId) return; // уже запущено
            highlightNext(); // сразу подсветить первую
            intervalId = setInterval(highlightNext, HIGHLIGHT_DURATION);
        }
        
        // Остановка
        function stopAutoHighlight() {
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
        }
        
        // Запускаем сразу
        startAutoHighlight();
        
        // Опционально: пауза при наведении мыши на блок с кнопками
        const wrapper = document.querySelector('.hero__features-wrapper');
        if (wrapper) {
            wrapper.addEventListener('mouseenter', stopAutoHighlight);
            wrapper.addEventListener('mouseleave', startAutoHighlight);
        }
    }
    
    // Запуск после загрузки DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initHeroAutoHighlight);
    } else {
        initHeroAutoHighlight();
    }
})();

// Плавная прокрутка к карточке пакета - вся секция видна
document.addEventListener('DOMContentLoaded', function() {
    const bonusLink = document.querySelector('.ripples-info__bonus-link');
    
    if (bonusLink) {
        bonusLink.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Находим карточку пакета (родительский элемент с чекбоксами)
            const packageCard = document.querySelector('.package-card');
            
            if (packageCard) {
                // Получаем высоту шапки
                const header = document.querySelector('.header');
                const headerHeight = header ? header.offsetHeight : 80;
                
                // Вычисляем позицию - прокручиваем к ВЕРХУ карточки
                const elementPosition = packageCard.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight - 10;
                
                // Плавная прокрутка
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Подсветка секции бонусов
                const bonusSection = document.getElementById('bonus-section');
                if (bonusSection) {
                    bonusSection.style.background = 'rgba(255, 215, 0, 0.3)';
                    bonusSection.style.borderRadius = '10px';
                    bonusSection.style.padding = '20px';
                    bonusSection.style.transition = 'all 0.5s ease';
                    bonusSection.style.boxShadow = '0 0 30px rgba(255, 215, 0, 0.5)';
                    
                    // Убираем подсветку через 3 секунды
                    setTimeout(function() {
                        bonusSection.style.background = '';
                        bonusSection.style.padding = '';
                        bonusSection.style.boxShadow = '';
                    }, 3000);
                }
            }
        });
    }
});

/* =====================================================
ПРОКРУТКА К КАТЕГОРИИ УСЛУГ ПРИ ПЕРЕХОДЕ С ДРУГИХ СТРАНИЦ
===================================================== */
function scrollToServiceCategory() {
    // Проверяем наличие хэша в URL
    if (window.location.hash) {
        const hash = window.location.hash;
        const target = document.querySelector(hash);
        
        if (target && target.classList.contains('services-category')) {
            // Ждём загрузки страницы
            setTimeout(() => {
                const header = document.querySelector('.header');
                const headerHeight = header ? header.offsetHeight : 80;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                // Плавная прокрутка
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Подсветка секции
                target.style.transition = 'all 0.5s ease';
                target.style.background = 'rgba(201, 1, 1, 0.05)';
                target.style.borderRadius = '10px';
                target.style.boxShadow = '0 0 30px rgba(201, 1, 1, 0.2)';
                
                // Убираем подсветку через 3 секунды
                setTimeout(() => {
                    target.style.background = '';
                    target.style.boxShadow = '';
                }, 3000);
                
                console.log(`✅ Прокрутка к секции: ${hash}`);
            }, 300);
        }
    }
}

// Вызываем при загрузке страницы
document.addEventListener('DOMContentLoaded', scrollToServiceCategory);

// Также обрабатываем изменение хэша (если пользователь кликает по якорям на той же странице)
window.addEventListener('hashchange', scrollToServiceCategory);


/* =====================================================
МУЛЬТИСЕЛЕКТ ДЛЯ ВЫБОРА НЕСКОЛЬКИХ РАЙОНОВ
===================================================== */
function initMultiSelects() {
    const multiSelects = document.querySelectorAll('.multi-select');
    
    multiSelects.forEach(select => {
        const trigger = select.querySelector('.multi-select__trigger');
        const dropdown = select.querySelector('.multi-select__dropdown');
        const checkboxes = select.querySelectorAll('input[type="checkbox"]');
        const hiddenInput = select.querySelector('input[type="hidden"]');
        const placeholder = select.querySelector('.multi-select__placeholder');
        
        // Открытие/закрытие dropdown
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            // Закрываем все остальные мультиселекты
            document.querySelectorAll('.multi-select').forEach(s => {
                if (s !== select) s.classList.remove('active');
            });
            select.classList.toggle('active');
        });
        
        // Обработка выбора чекбоксов
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                updateMultiSelectDisplay(select);
            });
        });
        
        // Закрытие при клике вне
        document.addEventListener('click', (e) => {
            if (!select.contains(e.target)) {
                select.classList.remove('active');
            }
        });
    });
}

function updateMultiSelectDisplay(select) {
    const checkboxes = select.querySelectorAll('input[type="checkbox"]');
    const hiddenInput = select.querySelector('input[type="hidden"]');
    const trigger = select.querySelector('.multi-select__trigger');
    
    const selected = [];
    checkboxes.forEach(cb => {
        if (cb.checked) {
            selected.push(cb.value);
        }
    });
    
    // Обновляем скрытое поле (значения через запятую)
    if (hiddenInput) {
        hiddenInput.value = selected.join(', ');
    }
    
    // Обновляем отображение в триггере
    const existingTags = trigger.querySelector('.multi-select__selected');
    const placeholder = trigger.querySelector('.multi-select__placeholder');
    
    if (selected.length === 0) {
        if (existingTags) existingTags.remove();
        if (placeholder) placeholder.style.display = 'block';
    } else {
        if (placeholder) placeholder.style.display = 'none';
        
        let tagsContainer = trigger.querySelector('.multi-select__selected');
        if (!tagsContainer) {
            tagsContainer = document.createElement('div');
            tagsContainer.className = 'multi-select__selected';
            trigger.insertBefore(tagsContainer, trigger.querySelector('.multi-select__arrow'));
        }
        
        tagsContainer.innerHTML = selected.map(value => {
            // Находим текст для значения
            const checkbox = Array.from(checkboxes).find(cb => cb.value === value);
            const text = checkbox ? checkbox.nextElementSibling.textContent : value;
            return `
                <span class="multi-select__tag">
                    ${text}
                    <span class="multi-select__tag-remove" data-value="${value}">×</span>
                </span>
            `;
        }).join('');
        
        // Обработчики для крестиков
        tagsContainer.querySelectorAll('.multi-select__tag-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = btn.getAttribute('data-value');
                const checkbox = Array.from(checkboxes).find(cb => cb.value === value);
                if (checkbox) {
                    checkbox.checked = false;
                    updateMultiSelectDisplay(select);
                }
            });
        });
    }
}

document.addEventListener('DOMContentLoaded', initMultiSelects);

/* =====================================================
БЕГУЩАЯ ЛЕНТА ПОРТФОЛИО (С СТРЕЛКАМИ, ТОЧКАМИ И ЗАКОЛЬЦОВКОЙ)
===================================================== */
function initPortfolioTicker() {
    const ticker = document.querySelector('.portfolio-ticker');
    const track = ticker?.querySelector('.portfolio-ticker__track');
    const prevBtn = ticker?.querySelector('.portfolio-ticker__btn--prev');
    const nextBtn = ticker?.querySelector('.portfolio-ticker__btn--next');
    const dotsContainer = document.getElementById('portfolioDots');

    if (!ticker || !track || !track.children.length) return;

    // 1. Дублируем карточки для бесшовной закольцовки
    const originalCards = Array.from(track.children);
    const originalCount = originalCards.length;
    originalCards.forEach(card => {
        const clone = card.cloneNode(true);
        track.appendChild(clone);
    });

    // 2. Вычисляем шаг прокрутки (ширина карточки + gap)
    const cardWidth = originalCards[0]?.offsetWidth || 350;
    const gap = 30;
    const step = cardWidth + gap;

    let position = 0;
    let isPaused = false;
    let animationId;
    const speed = 2; // пикселей за кадр

    // 3. Создаём точки навигации (по числу оригинальных карточек)
    if (dotsContainer) {
        dotsContainer.innerHTML = ''; // очищаем старые точки
        for (let i = 0; i < originalCount; i++) {
            const dot = document.createElement('div');
            dot.classList.add('portfolio-dot');
            if (i === 0) dot.classList.add('active');
            dot.setAttribute('data-index', i);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }
    }

    const dots = dotsContainer ? dotsContainer.querySelectorAll('.portfolio-dot') : [];

    // Получение текущего индекса слайда по позиции
    function getCurrentIndex() {
        const originalWidth = track.scrollWidth / 2;
        let currentOffset = Math.abs(position) % originalWidth;
        return Math.round(currentOffset / step) % originalCount;
    }

    // Обновление активной точки
    function updateActiveDot() {
        const idx = getCurrentIndex();
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === idx);
        });
    }

    // Прокрутка к конкретному слайду (по клику на точку)
    function goToSlide(index) {
        isPaused = true;
        track.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        position = -(index * step);

        // Нормализация, чтобы не уходить за пределы
        const originalWidth = track.scrollWidth / 2;
        if (position > 0) position -= originalWidth;
        if (position < -originalWidth) position += originalWidth;

        track.style.transform = `translateX(${position}px)`;

        // Обновляем точки
        dots.forEach((dot, i) => dot.classList.toggle('active', i === index));

        // НЕ возобновляем автопрокрутку автоматически!
        // Она запустится только при hover на track и последующем mouseleave
        setTimeout(() => {
            track.style.transition = '';
        }, 550);
    }

    // 4. Основной цикл автопрокрутки
    function animate() {
        if (!isPaused) {
            position -= speed;
            const originalWidth = track.scrollWidth / 2;

            if (position <= -originalWidth) {
                position += originalWidth;
            }

            track.style.transform = `translateX(${position}px)`;
            updateActiveDot();
        }
        animationId = requestAnimationFrame(animate);
    }

    animate();

    // 5. Обработчики кликов по стрелкам
    function scrollToDirection(direction) {
        isPaused = true;
        track.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        let currentIndex = getCurrentIndex();

        if (direction === 'next') {
            currentIndex = (currentIndex + 1) % originalCount;
        } else {
            currentIndex = (currentIndex - 1 + originalCount) % originalCount;
        }

        position = -(currentIndex * step);
        track.style.transform = `translateX(${position}px)`;

        dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));

        // НЕ возобновляем автоматически после клика
        setTimeout(() => {
            track.style.transition = '';
        }, 550);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => scrollToDirection('prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollToDirection('next'));

    // 6. ЛОГИКА ПАУЗЫ
    // На стрелках: пауза при hover, НО НЕ возобновляем при mouseleave
    [prevBtn, nextBtn].filter(Boolean).forEach(el => {
        el.addEventListener('mouseenter', () => { isPaused = true; });
        // Специально НЕ добавляем mouseleave — анимация остаётся остановленной
    });

    // На точках: пауза при hover, НЕ возобновляем при mouseleave
    dots.forEach(dot => {
        dot.addEventListener('mouseenter', () => { isPaused = true; });
    });

    // На самом треке: пауза при hover, ВОЗОБНОВЛЕНИЕ при mouseleave
    track.addEventListener('mouseenter', () => { isPaused = true; });
    track.addEventListener('mouseleave', () => { isPaused = false; });

    // Остановка анимации при уходе со страницы
    window.addEventListener('beforeunload', () => {
        if (animationId) cancelAnimationFrame(animationId);
    });

    console.log('✅ Бегущая лента портфолио инициализирована');
}

/* =====================================================
БЕГУЩАЯ ЛЕНТА КЛИЕНТОВ (С СТРЕЛКАМИ И ЗАКОЛЬЦОВКОЙ)
===================================================== */
function initClientsTicker() {
    const ticker = document.querySelector('.clients-ticker');
    const track = ticker?.querySelector('.clients-ticker__track');
    const prevBtn = ticker?.querySelector('.clients-ticker__btn--prev');
    const nextBtn = ticker?.querySelector('.clients-ticker__btn--next');

    if (!ticker || !track || !track.children.length) return;

    // 1. Дублируем логотипы для бесшовной закольцовки
    const originalLogos = Array.from(track.children);
    originalLogos.forEach(logo => {
        const clone = logo.cloneNode(true);
        track.appendChild(clone);
    });

    // 2. Вычисляем шаг прокрутки (ширина логотипа + gap)
    const logoWidth = originalLogos[0]?.offsetWidth || 150;
    const gap = 60;
    const step = logoWidth + gap;

    let position = 0;
    let isPaused = false;
    let animationId;
    const speed = 1.5; // пикселей за кадр

    // 3. Основной цикл автопрокрутки
    function animate() {
        if (!isPaused) {
            position -= speed;
            const originalWidth = track.scrollWidth / 2;

            if (position <= -originalWidth) {
                position += originalWidth;
            }

            track.style.transform = `translateX(${position}px)`;
        }
        animationId = requestAnimationFrame(animate);
    }

    animate();

    // 4. Обработчики кликов по стрелкам
    function scrollToDirection(direction) {
        isPaused = true;
        track.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        if (direction === 'next') {
            position -= step;
        } else {
            position += step;
        }

        // Нормализация позиции
        const originalWidth = track.scrollWidth / 2;
        if (position > 0) position -= originalWidth;
        if (position < -originalWidth) position += originalWidth;

        track.style.transform = `translateX(${position}px)`;

        setTimeout(() => {
            track.style.transition = '';
            // НЕ возобновляем автоматически — только при hover на трек
        }, 550);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => scrollToDirection('prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollToDirection('next'));

    // 5. ЛОГИКА ПАУЗЫ (как в портфолио)
    // На стрелках: пауза при hover, НЕ возобновляем при mouseleave
    [prevBtn, nextBtn].filter(Boolean).forEach(el => {
        el.addEventListener('mouseenter', () => { isPaused = true; });
    });

    // На самом треке: пауза при hover, ВОЗОБНОВЛЕНИЕ при mouseleave
    track.addEventListener('mouseenter', () => { isPaused = true; });
    track.addEventListener('mouseleave', () => { isPaused = false; });

    // Остановка анимации при уходе со страницы
    window.addEventListener('beforeunload', () => {
        if (animationId) cancelAnimationFrame(animationId);
    });

    console.log('✅ Бегущая лента клиентов инициализирована');
}

/* =====================================================
ФУТЕР - ВЫПАДАЮЩЕЕ МЕНЮ НА МОБИЛЬНЫХ
===================================================== */
function initFooterDropdown() {
    const footerDropdowns = document.querySelectorAll('.footer__menu-item--dropdown');
    
    if (footerDropdowns.length === 0) return;
    
    footerDropdowns.forEach(dropdown => {
        const trigger = dropdown.querySelector('.footer__menu-link');
        
        trigger.addEventListener('click', (e) => {
            // Работает только на мобильных (ширина <= 768px)
            if (window.innerWidth <= 768) {
                e.preventDefault();
                e.stopPropagation();
                
                // Закрываем другие dropdown в футере
                footerDropdowns.forEach(other => {
                    if (other !== dropdown) {
                        other.classList.remove('active');
                    }
                });
                
                // Переключаем текущий
                dropdown.classList.toggle('active');
            }
        });
    });
    
    // Закрытие при клике вне футера
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            const footer = document.querySelector('.footer');
            if (footer && !footer.contains(e.target)) {
                footerDropdowns.forEach(dropdown => {
                    dropdown.classList.remove('active');
                });
            }
        }
    });
    
    console.log('✅ Footer dropdown инициализирован');
}

// Вызываем при загрузке DOM
document.addEventListener('DOMContentLoaded', initFooterDropdown);


console.log('✅ Все скрипты инициализированы');