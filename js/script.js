document.addEventListener('DOMContentLoaded', () => {
    // --- Mobile Menu ---
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            mobileBtn.classList.toggle('active');
            navLinks.classList.toggle('active');

            // Icon transformation
            const spans = mobileBtn.querySelectorAll('span');
            if (mobileBtn.classList.contains('active')) {
                spans[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // --- Search & Filtering Logic ---
    const searchForm = document.querySelector('.search-box');
    const propertiesGrid = document.querySelector('.properties-grid');
    const loadMoreBtn = document.getElementById('load-more-btn');

    // 1. Logic for Properties Grid (Index & Properties Page)
    if (propertiesGrid) {
        let currentDisplayData = [];

        // Check if we are on index.html (Home) or properties.html
        const isHomePage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');

        // Initial Data Load
        currentDisplayData = propertiesData;

        // Handle URL Params for initial filter (e.g. coming from Home search)
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.has('search')) {
            const location = urlParams.get('location') ? urlParams.get('location').toLowerCase() : '';
            const type = urlParams.get('type') || '';
            const price = urlParams.get('price') || '';

            // Pre-fill inputs if they exist
            if (searchForm) {
                const locInput = searchForm.querySelector('input[type="text"]');
                const typeSel = searchForm.querySelectorAll('select')[0];
                const priceSel = searchForm.querySelectorAll('select')[1];
                if (locInput) locInput.value = location;
                if (typeSel) typeSel.value = type;
                if (priceSel) priceSel.value = price;
            }

            // Filter Data
            currentDisplayData = filterData(propertiesData, location, type, price);
        }

        renderProperties(currentDisplayData, isHomePage);

        // Search Form Event Listener
        if (searchForm) {
            const searchBtn = searchForm.querySelector('.search-btn');
            searchBtn.addEventListener('click', (e) => {
                const locationInput = searchForm.querySelector('input[type="text"]');
                const typeSelect = searchForm.querySelectorAll('select')[0];
                const priceSelect = searchForm.querySelectorAll('select')[1];

                const locVal = locationInput ? locationInput.value : '';
                const typeVal = typeSelect ? typeSelect.value : '';
                const priceVal = priceSelect ? priceSelect.value : '';

                // If on Home Page -> Redirect to Properties Page with params
                if (isHomePage) {
                    e.preventDefault();
                    const params = new URLSearchParams();
                    params.set('search', 'true');
                    params.set('location', locVal);
                    params.set('type', typeVal);
                    params.set('price', priceVal);
                    window.location.href = `properties.html?${params.toString()}`;
                    return;
                }

                // If on Properties Page -> Filter in place
                e.preventDefault();
                const filtered = filterData(propertiesData, locVal.toLowerCase(), typeVal, priceVal);
                renderProperties(filtered, false);
            });
        }

        // Load More Logic (Simple Mock)
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                // Just for show - in a real app this would paginate
                loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحميل...';
                setTimeout(() => {
                    loadMoreBtn.innerHTML = 'لا يوجد المزيد من العقارات حالياً';
                    loadMoreBtn.disabled = true;
                    loadMoreBtn.classList.add('btn-secondary'); // Change style
                    loadMoreBtn.classList.remove('btn-outline');
                }, 1000);
            });
        }
    }

    function filterData(data, location, type, price) {
        return data.filter(item => {
            const matchLocation = !location || item.location.includes(location) || item.title.includes(location);
            const matchType = !type || item.type === type;
            let matchPrice = true;
            if (price === '1') matchPrice = item.price < 1000000;
            if (price === '2') matchPrice = item.price >= 1000000 && item.price <= 3000000;
            if (price === '3') matchPrice = item.price > 3000000;

            return matchLocation && matchType && matchPrice;
        });
    }

    function renderProperties(data, isHome) {
        if (!propertiesGrid) return;

        // If Home, show only featured or top 6. If Properties page, show all matching.
        const displayData = isHome ? data.filter(i => i.featured).slice(0, 6) : data;

        if (displayData.length === 0) {
            propertiesGrid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 2rem;"><h3>عذراً، لا توجد عقارات تطابق بحثك.</h3></div>';
            return;
        }

        propertiesGrid.innerHTML = displayData.map(item => `
            <div class="property-card fade-in-up" onclick="window.location.href='product-details.html?id=${item.id}'" style="cursor: pointer;">
                <div class="card-image-wrapper">
                    <span class="card-tag">${getTypeName(item.type)}</span>
                    <button class="fav-btn" data-id="${item.id}" aria-label="Add to favorites"><i class="far fa-heart"></i></button>
                    <img src="${item.image}" alt="${item.title}" loading="lazy">
                </div>
                <div class="card-content">
                    <span class="card-price">${item.price.toLocaleString()} ر.س</span>
                    <h3 class="card-title">${item.title}</h3>
                    <div class="card-location"><i class="fas fa-map-marker-alt"></i> ${item.location}</div>
                    <div class="card-features">
                         ${item.type === 'land' || item.type === 'commercial' ?
                `<div class="feature-item"><i class="fas fa-ruler-combined"></i> ${item.area} م²</div>` :
                `
                            <div class="feature-item"><i class="fas fa-bed"></i> ${item.beds}</div>
                            <div class="feature-item"><i class="fas fa-bath"></i> ${item.baths}</div>
                            <div class="feature-item"><i class="fas fa-ruler-combined"></i> ${item.area} م²</div>
                            `
            }
                    </div>
                </div>
            </div>
        `).join('');

        initFavorites();
    }

    // 2. Logic for Details Page
    const detailsContainer = document.getElementById('property-details-container');
    if (detailsContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        const id = parseInt(urlParams.get('id'));

        const validId = !isNaN(id);
        const property = validId ? propertiesData.find(p => p.id === id) : null;

        if (!property) {
            detailsContainer.innerHTML = `
                <div class="container section-padding text-center">
                    <h2>العقار غير موجود</h2>
                    <p>ربما تم حذف العقار أو الرابط غير صحيح.</p>
                    <a href="properties.html" class="btn btn-primary" style="margin-top: 1rem;">عودة للعقارات</a>
                </div>
            `;
        } else {
            // Render Details
            document.title = `${property.title} | أفاق العقارية`; // Update Title

            // Build Gallery Images (Mocking extra images same as main for now)

            detailsContainer.innerHTML = `
                <div class="property-header">
                    <div class="container">
                        <div class="gallery-grid fade-in-up">
                            <div class="gallery-main">
                                <img src="${property.image}" alt="${property.title}">
                            </div>
                            <div class="gallery-sub">
                                <img src="${property.image}" style="filter: hue-rotate(15deg);"> <!-- Mock variation -->
                            </div>
                            <div class="gallery-sub">
                                <img src="${property.image}" style="filter: sepia(0.5);"> <!-- Mock variation -->
                            </div>
                        </div>
                    </div>
                </div>

                <div class="container property-content">
                    <div class="main-details fade-in-up" style="animation-delay: 0.1s;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                            <div>
                                <span style="background: var(--light-gray); padding: 0.3rem 0.8rem; border-radius: 4px; color: var(--text-light); font-size: 0.9rem;">${getTypeName(property.type)}</span>
                                <h1 style="margin-top: 0.5rem; font-size: 2rem;">${property.title}</h1>
                                <p style="color: var(--text-light);"><i class="fas fa-map-marker-alt"></i> ${property.location}</p>
                            </div>
                            <div style="text-align: left;">
                                <span class="price-tag">${property.price.toLocaleString()} ر.س</span>
                            </div>
                        </div>

                        <hr style="border: 0; border-top: 1px solid #eeeff2; margin: 2rem 0;">

                        <h3>المواصفات</h3>
                        <div class="feature-grid">
                            <div class="detail-feature">
                                <i class="fas fa-ruler-combined"></i>
                                <span>المساحة: <strong>${property.area} م²</strong></span>
                            </div>
                            ${property.beds > 0 ? `
                            <div class="detail-feature">
                                <i class="fas fa-bed"></i>
                                <span>غرف النوم: <strong>${property.beds}</strong></span>
                            </div>` : ''}
                            ${property.baths > 0 ? `
                            <div class="detail-feature">
                                <i class="fas fa-bath"></i>
                                <span>دورات المياه: <strong>${property.baths}</strong></span>
                            </div>` : ''}
                             <div class="detail-feature">
                                <i class="fas fa-check-circle"></i>
                                <span>جاهز للإفراغ</span>
                            </div>
                        </div>

                        <hr style="border: 0; border-top: 1px solid #eeeff2; margin: 2rem 0;">

                        <h3>الوصف</h3>
                        <p style="color: #64748b; line-height: 1.8;">
                            فرصة عقارية مميزة في أرقى أحياء ${property.location}. يتميز العقار بتصميم عصري وتشطيبات فاخرة. موقع استراتيجي قريب من الخدمات والطرق الرئيسية.
                            <br><br>
                            يحتوي على مساحات واسعة وإضاءة طبيعية ممتازة، مما يجعله خياراً مثالياً للسكن أو الاستثمار. لا تفوت فرصة امتلاك هذا العقار الفريد.
                        </p>
                    </div>

                    <div class="sidebar-details fade-in-up" style="animation-delay: 0.2s;">
                        <div class="agent-card">
                            <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" alt="Agent" class="agent-avatar">
                            <h3>عبدالله محمد</h3>
                            <p style="color: var(--text-light); margin-bottom: 1.5rem;">مستشار عقاري معتمد</p>
                            <a href="https://wa.me/966500000000?text=استفسار عن عقار: ${property.title} (ID: ${property.id})" target="_blank" class="btn btn-primary" style="width: 100%; display: block; margin-bottom: 0.5rem;">
                                <i class="fab fa-whatsapp"></i> تواصل عبر واتساب
                            </a>
                            <button class="btn btn-outline" style="width: 100%; border-color: var(--primary-color); color: var(--primary-color);" onclick="window.location.href='contact.html'">
                                طلب معاينة
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    function getTypeName(type) {
        switch (type) {
            case 'villa': return 'فيلا';
            case 'apartment': return 'شقة';
            case 'land': return 'أرض';
            case 'commercial': return 'تجاري';
            case 'resort': return 'استراحة';
            default: return 'عقار';
        }
    }

    // --- Favorites Logic ---
    function initFavorites() {
        const favBtns = document.querySelectorAll('.fav-btn');
        const favorites = JSON.parse(localStorage.getItem('realEstateFavorites')) || [];

        favBtns.forEach(btn => {
            const id = parseInt(btn.dataset.id);

            // Set Initial State
            if (favorites.includes(id)) {
                btn.classList.add('active');
                btn.querySelector('i').classList.replace('far', 'fas');
            }

            // Click Handler
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const icon = btn.querySelector('i');
                const index = favorites.indexOf(id);

                if (index === -1) {
                    favorites.push(id);
                    btn.classList.add('active');
                    icon.classList.replace('far', 'fas');
                } else {
                    favorites.splice(index, 1);
                    btn.classList.remove('active');
                    icon.classList.replace('fas', 'far');
                }
                localStorage.setItem('realEstateFavorites', JSON.stringify(favorites));
            });
        });
    }

    // --- Animations ---
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.stat-item, .section-header').forEach((el) => {
        observer.observe(el);
    });
});

