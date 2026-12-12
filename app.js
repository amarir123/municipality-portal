// DOM ELEMENTS
const searchToggleBtn = document.getElementById('searchToggleBtn');
const searchInputWrapper = document.getElementById('searchInputWrapper');
const searchInput = document.getElementById('searchInput');
const mainHeader = document.getElementById('mainHeader');
const menuToggleBtn = document.getElementById('menuToggleBtn');
const navMenu = document.getElementById('navMenu');
const backToTopBtn = document.getElementById('backToTopBtn');
const modalOverlay = document.getElementById('modalOverlay');
const modalCloseBtn = document.getElementById('modalCloseBtn');
const modalBody = document.getElementById('modalBody');
const langButtons = document.querySelectorAll('.lang-btn');

// TRANSLATION DICTIONARY FOR ARABIC & FRENCH (SIMULATOR)
const translations = {
    ar: {
        dir: 'rtl',
        menu: {
            workingHours: 'أوقات العمل',
            publications: 'منشوراتنا',
            urbanDev: 'برنامج التنمية الحضرية',
            actionProg: 'برنامج عمل الجماعة',
            procedures: 'الإجراءات الإدارية',
            sustainable: 'ماسة مدينة مستدامة',
            municipality: 'الجماعة الترابية'
        },
        hero: {
            title: 'بوابة الجماعة الترابية لماسة',
            btn: 'تعرف على الجماعة'
        },
        sections: {
            news: 'مستجدات الجماعة',
            procedures: 'الاجراءات الادارية',
            urban: 'برنامج التنمية الحضرية لماسة',
            multimedia: 'صوت و صورة',
            events: 'انشطة ومناسبات'
        }
    },
    fr: {
        dir: 'ltr',
        menu: {
            workingHours: 'Horaires',
            publications: 'Publications',
            urbanDev: 'PAC de Massa',
            actionProg: 'Plan d\'Action',
            procedures: 'Démarches Administratives',
            sustainable: 'Massa Oasis Durable',
            municipality: 'La Commune'
        },
        hero: {
            title: 'Portail de la Commune de Massa',
            btn: 'Découvrir la Commune'
        },
        sections: {
            news: 'Actualités de la Commune',
            procedures: 'Démarches Administratives',
            urban: 'Programme de Développement Urbain',
            multimedia: 'Multimédia',
            events: 'Activités & Événements'
        }
    },
    en: {
        dir: 'ltr',
        menu: {
            workingHours: 'Hours of Work',
            publications: 'Publications',
            urbanDev: 'Urban Development',
            actionProg: 'Action Plan',
            procedures: 'Administrative Procedures',
            sustainable: 'Sustainable Massa',
            municipality: 'The Municipality'
        },
        hero: {
            title: 'Portal of the Municipality of Massa',
            btn: 'Discover the Municipality'
        },
        sections: {
            news: 'Municipality Updates',
            procedures: 'Administrative Services',
            urban: 'Urban Development Program',
            multimedia: 'Multimedia & Press',
            events: 'Activities & Events'
        }
    },
    tz: {
        dir: 'rtl',
        menu: {
            workingHours: 'ⵜⵉⵎⵍⴰⵍⵉⵏ',
            publications: 'ⵜⵉⵥⵔⵉⴳⵉⵏ ⵏⵏⵖ',
            urbanDev: 'ⴰⵀⵉⵍ ⵏ ⵜⴳⵎⵉ ⵜⴰⵖⵔⵎⴰⵏⵜ',
            actionProg: 'ⴰⵀⵉⵍ ⵏ ⵜⵡⵓⵔⵉ ⵏ ⵜⴳⵔⴰⵡⵜ',
            procedures: 'ⵜⵉⵡⵓⵔⵉⵡⵉⵏ ⵜⵉⴷⴱⵍⴰⵏⵉⵏ',
            sustainable: 'ⴰⴽⴰⴷⵉⵔ ⵜⴰⵖⵔⵎⵜ ⵜⴰⵎⵙⴳⴷⵍⵜ',
            municipality: 'ⵜⴰⴳⵔⴰⵡⵜ ⵜⴰⴽⴰⵍⴰⵏⵜ'
        },
        hero: {
            title: 'ⵜⴰⴱⵡⴰⴱⵜ ⵏ ⵜⴳⵔⴰⵡⵜ ⵜⴰⴽⴰⵍⴰⵏⵜ ⵏ ⵓⴳⴰⴷⵉⵔ',
            btn: 'ⵙⵙⵏ ⵜⴰⴳⵔⴰⵡⵜ'
        },
        sections: {
            news: 'ⵉⵎⴰⵢⵏⵓⵜⵏ ⵏ ⵜⴳⵔⴰⵡⵜ',
            procedures: 'ⵜⵉⵡⵓⵔⵉⵡⵉⵏ ⵜⵉⴷⴱⵍⴰⵏⵉⵏ',
            urban: 'ⴰⵀⵉⵍ ⵏ ⵜⴳⵎⵉ ⵜⴰⵖⵔⵎⴰⵏⵜ ⵏ ⵓⴳⴰⴷⵉⵔ',
            multimedia: 'ⵉⵎⵙⵍⵉ ⴷ ⵜⵡⵍⴰⴼⵜ',
            events: 'ⵜⵉⵎⵙⴰⵔⵉⵏ ⴷ ⵜⵉⵎⵍⵉⵍⵉⵜⵉⵏ'
        }
    }
};

// --- SEARCH TOGGLE ---
if (searchToggleBtn) {
    searchToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        searchInputWrapper.classList.toggle('active');
        if (searchInputWrapper.classList.contains('active')) {
            searchInput.focus();
        }
    });

    document.addEventListener('click', (e) => {
        if (!searchToggleBtn.contains(e.target) && !searchInputWrapper.contains(e.target)) {
            searchInputWrapper.classList.remove('active');
        }
    });
}

// --- STICKY HEADER SHRINK ---
window.addEventListener('scroll', () => {
    if (mainHeader) {
        if (window.scrollY > 80) {
            mainHeader.classList.add('shrink');
        } else {
            mainHeader.classList.remove('shrink');
        }
    }
    if (backToTopBtn) {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('active');
        } else {
            backToTopBtn.classList.remove('active');
        }
    }
});

// --- MOBILE MENU TOGGLE ---
if (menuToggleBtn) {
    menuToggleBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggleBtn.classList.toggle('open');
    });

    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && (href === currentPath || (currentPath === '' && href === 'index.html') || (currentPath === 'index.html' && href.startsWith('index.html')))) {
            if (href === 'index.html' || href === currentPath) {
                link.classList.add('active');
            }
        }
        link.addEventListener('click', () => {
            if (navMenu) navMenu.classList.remove('active');
            if (menuToggleBtn) menuToggleBtn.classList.remove('open');
        });
    });
}

// --- BACK TO TOP SCROLL ---
if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// --- LANGUAGE SWITCHER SIMULATION ---
langButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        
        langButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const html = document.documentElement;
        html.setAttribute('lang', lang === 'tz' ? 'kab' : lang);
        html.setAttribute('dir', translations[lang].dir);
        
        // Translate Header/Nav
        const links = document.querySelectorAll('.nav-menu a');
        if (links.length >= 7) {
            links[6].textContent = translations[lang].menu.municipality;
            links[5].textContent = translations[lang].menu.sustainable;
            links[4].textContent = translations[lang].menu.procedures;
            links[3].textContent = translations[lang].menu.actionProg;
            links[2].textContent = translations[lang].menu.urbanDev;
            links[1].textContent = translations[lang].menu.publications;
            links[0].textContent = translations[lang].menu.workingHours;
        }
        
        // Translate Hero Content
        const heroTitle = document.querySelector('.hero-title');
        const heroBtn = document.querySelector('.hero-section .btn');
        if (heroTitle && heroBtn) {
            heroTitle.textContent = translations[lang].hero.title;
            heroBtn.textContent = translations[lang].hero.btn;
        }
        
        // Translate Section Headers
        const sectionTitles = document.querySelectorAll('.section-title');
        if (sectionTitles.length >= 5) {
            sectionTitles[0].textContent = translations[lang].sections.news;
            sectionTitles[1].textContent = translations[lang].sections.procedures;
            sectionTitles[2].textContent = translations[lang].sections.urban;
            sectionTitles[3].textContent = translations[lang].sections.multimedia;
            sectionTitles[4].textContent = translations[lang].sections.events;
        }
    });
});

// --- DYNAMIC RENDERING ON DOM LOAD ---
window.addEventListener('DOMContentLoaded', () => {
    checkAdminControlsVisibility();
});

// Hide/Show Admin controls depending on login status
function checkAdminControlsVisibility() {
    const isAdmin = sessionStorage.getItem('agadir_admin_logged') === 'true';
    if (isAdmin) {
        document.querySelectorAll('.admin-only').forEach(el => {
            if (el.tagName === 'DIV' || el.tagName === 'LI') {
                el.style.setProperty('display', 'flex', 'important');
            } else if (el.tagName === 'A') {
                el.style.setProperty('display', 'inline-block', 'important');
            }
        });
    }
}

// Dynamic Branding Customization Applicator
function applyDynamicBranding() {
    if (!window.agadirDB) return;
    const branding = window.agadirDB.getBranding();
    if (!branding) return;
    
    // Apply CSS Variables
    const root = document.documentElement;
    root.style.setProperty('--primary-color', branding.primaryColor);
    root.style.setProperty('--primary-hover', branding.primaryColor);
    root.style.setProperty('--primary-light', branding.primaryColor + '15');
    
    root.style.setProperty('--accent-color', branding.accentColor);
    root.style.setProperty('--accent-hover', branding.accentColor);
    root.style.setProperty('--accent-light', branding.accentColor + '15');
    
    root.style.setProperty('--dark-color', branding.darkColor);
    root.style.setProperty('--text-main', branding.textColor);
    
    // Swap Logos
    const logoElements = document.querySelectorAll('.main-logo, .footer-logo, .sidebar-logo img, .login-logo');
    logoElements.forEach(img => {
        img.src = branding.logoUrl;
    });
    
    // Swap Municipality Names
    const muniNameDisplays = document.querySelectorAll('.muni-name-display');
    muniNameDisplays.forEach(el => {
        el.textContent = branding.muniName;
    });

    // Swap Hero Background Image
    const heroSection = document.getElementById('hero');
    if (heroSection && branding.heroBgUrl) {
        heroSection.style.backgroundImage = 'url(' + branding.heroBgUrl + ')';
    }

    // Swap Category Cards images
    const cardCouncil = document.querySelector('[data-modal="council"] img');
    if (cardCouncil && branding.cardCouncilUrl) {
        cardCouncil.src = branding.cardCouncilUrl;
    }
    const cardProcedures = document.querySelector('[data-modal="procedures"] img');
    if (cardProcedures && branding.cardProceduresUrl) {
        cardProcedures.src = branding.cardProceduresUrl;
    }
    const cardTerritory = document.querySelector('[data-modal="territory"] img');
    if (cardTerritory && branding.cardTerritoryUrl) {
        cardTerritory.src = branding.cardTerritoryUrl;
    }
}

// 2b. Render Videos on Homepage
function renderDynamicVideos() {
    const container = document.getElementById('videosGridContainer');
    if (!container) return;

    const videos = window.agadirDB ? window.agadirDB.getVideos() : [];
    container.innerHTML = '';

    videos.forEach(vid => {
        container.innerHTML += `
            <div class="video-card" onclick="openDynamicModal('video-${vid.id}')">
                <div class="video-thumbnail-wrapper">
                    <img src="${vid.thumbnail}" alt="${vid.title}">
                    <div class="play-btn-overlay">
                        <svg class="play-icon" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                    </div>
                </div>
            </div>
        `;
    });
}

// 1. Render News on Homepage
function renderDynamicNews() {
    const container = document.getElementById('newsListContainer');
    if (!container) return;
    
    const news = window.agadirDB ? window.agadirDB.getNews() : [];
    container.innerHTML = '';
    
    news.forEach(item => {
        container.innerHTML += `
            <div class="news-item" onclick="openDynamicModal('article-${item.id}')">
                <div class="news-date">${item.date}</div>
                <div class="news-details">
                    <h3 class="news-title">${item.title}</h3>
                    <p class="news-excerpt">${item.excerpt}</p>
                </div>
            </div>
        `;
    });
}

// 2. Render Events on Homepage
function renderDynamicEvents() {
    const container = document.getElementById('eventsGridContainer');
    if (!container) return;
    
    const events = window.agadirDB ? window.agadirDB.getEvents() : [];
    container.innerHTML = '';
    
    events.forEach(event => {
        container.innerHTML += `
            <div class="event-card" onclick="openDynamicModal('event-${event.id}')">
                <div class="event-img-wrapper">
                    <img src="${event.image}" alt="${event.title}">
                </div>
                <div class="event-overlay-bar">
                    <div class="event-date-badge">${event.date}</div>
                    <div class="event-title-wrapper">
                        <h3 class="event-title-text">${event.title}</h3>
                    </div>
                </div>
            </div>
        `;
    });
}

// 3. Render Publications on Publications Page
function renderDynamicPublications() {
    const container = document.getElementById('publicationsListContainer');
    if (!container) return;
    
    const pubs = window.agadirDB ? window.agadirDB.getPublications() : [];
    container.innerHTML = '';
    
    pubs.forEach(pub => {
        const fileIconClass = pub.type.toLowerCase() === 'docx' ? 'doc' : '';
        container.innerHTML += `
            <div class="pub-card ${fileIconClass}">
                <div class="pub-file-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </div>
                <div class="pub-details">
                    <h3 class="pub-title">${pub.title}</h3>
                    <div class="pub-meta">
                        <span>نوع الملف: ${pub.type}</span>
                        <span>الحجم: ${pub.size}</span>
                    </div>
                    <p class="pub-description">${pub.description}</p>
                    <div class="pub-action-row">
                        <button class="btn btn-primary" onclick="simulateDownload(this)">تحميل الوثيقة</button>
                        <div class="download-progress-bar">
                            <div class="download-progress"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

// 4. Update Action Program UI on Action-Program Page
function updateActionProgramUI() {
    const items = document.querySelectorAll('.accordion-item');
    if (items.length < 5 || !window.agadirDB) return;
    
    const projects = window.agadirDB.getProjects();
    
    // Axis 1: Roads
    const p1 = projects.find(p => p.id === 'roads');
    if (p1) {
        items[0].querySelector('.axis-meta div:nth-child(1) strong').nextSibling.textContent = ' ' + p1.budget;
        items[0].querySelector('.axis-meta div:nth-child(2) strong').nextSibling.textContent = ' ' + p1.progress + '%';
        items[0].querySelector('.axis-progress').style.width = p1.progress + '%';
    }
    // Axis 2: Environment
    const p2 = projects.find(p => p.id === 'environment');
    if (p2) {
        items[1].querySelector('.axis-meta div:nth-child(1) strong').nextSibling.textContent = ' ' + p2.budget;
        items[1].querySelector('.axis-meta div:nth-child(2) strong').nextSibling.textContent = ' ' + p2.progress + '%';
        items[1].querySelector('.axis-progress').style.width = p2.progress + '%';
    }
    // Axis 3: Combined / Sports-dev
    const p3 = projects.find(p => p.id === 'sports-dev');
    if (p3) {
        items[2].querySelector('.axis-meta div:nth-child(1) strong').nextSibling.textContent = ' ' + p3.budget;
        items[2].querySelector('.axis-meta div:nth-child(2) strong').nextSibling.textContent = ' ' + p3.progress + '%';
        items[2].querySelector('.axis-progress').style.width = p3.progress + '%';
    }
    // Axis 4: Tourism / Culture
    const p4 = projects.find(p => p.id === 'tourism');
    if (p4) {
        items[3].querySelector('.axis-meta div:nth-child(1) strong').nextSibling.textContent = ' ' + p4.budget;
        items[3].querySelector('.axis-meta div:nth-child(2) strong').nextSibling.textContent = ' ' + p4.progress + '%';
        items[3].querySelector('.axis-progress').style.width = p4.progress + '%';
    }
    // Axis 5: Smart Governance (other)
    const p5 = projects.find(p => p.id === 'other');
    if (p5) {
        items[4].querySelector('.axis-meta div:nth-child(1) strong').nextSibling.textContent = ' ' + p5.budget;
        items[4].querySelector('.axis-meta div:nth-child(2) strong').nextSibling.textContent = ' ' + p5.progress + '%';
        items[4].querySelector('.axis-progress').style.width = p5.progress + '%';
    }
}

// --- STATIC AND DYNAMIC MODAL MANAGER ---
// Static contents
const staticModalData = {
    council: {
        title: 'المجلس الجماعي لماسة',
        content: `
            <div class="modal-text">
                <p>يتكون المجلس الجماعي لماسة من أعضاء يمثلون مختلف الهيئات السياسية بالمدينة، برئاسة رئيس المجلس الجماعي وفريقه التنفيذي.</p>
                <br>
                <p><strong>مهام المجلس الجماعي:</strong></p>
                <ul class="modal-list">
                    <li>إعداد برنامج عمل الجماعة وتتبع تنفيذه.</li>
                    <li>التصديق على الميزانية السنوية للمدينة وتوزيع نفقاتها.</li>
                    <li>تدبير المرافق العمومية المحلية (الإنارة، المساحات الخضراء، النفايات).</li>
                    <li>الموافقة على اتفاقيات الشراكة وتأهيل البنية التحتية.</li>
                </ul>
                <p>يعقد المجلس دوراته العادية ثلاث مرات في السنة (أكتوبر، فبراير، ماي)، بالإضافة إلى دورات استثنائية عند الحاجة.</p>
            </div>
        `
    },
    procedures: {
        title: 'الإجراءات الإدارية للمواطنين',
        content: `
            <div class="modal-text">
                <p>تسعى جماعة ماسة إلى رقمنة وتسهيل جميع الإجراءات الإدارية لتوفير الوقت والجهد على المواطنين والشركات.</p>
                <br>
                <div class="modal-tabs">
                    <button class="modal-tab active" onclick="switchModalTab(event, 'tab-digital')">الخدمات الرقمية</button>
                    <button class="modal-tab" onclick="switchModalTab(event, 'tab-physical')">الخدمات بالمقاطعات</button>
                </div>
                
                <div id="tab-digital" class="modal-tab-content active">
                    <p>يمكنكم قضاء الإجراءات التالية عبر المنصات الوطنية الرقمية:</p>
                    <ul class="modal-list">
                        <li><strong>منصة Wathyqa.ma:</strong> لطلب شواهد الحالة المدنية (عقد الازدياد، النسخة الكاملة) وإيصالها لعنوانكم.</li>
                        <li><strong>منصة Rokhas.ma:</strong> لإيداع ودراسة طلبات رخص البناء ورخص الأنشطة الاقتصادية والتجارية.</li>
                        <li><strong>منصة Chikaya.ma:</strong> لتقديم الشكاوى والاقتراحات وتتبع معالجتها من طرف مصالح الجماعة.</li>
                    </ul>
                </div>
                
                <div id="tab-physical" class="modal-tab-content">
                    <p>بالنسبة للخدمات التي تتطلب الحضور الشخصي، تستقبلكم المصالح الحضرية لماسة لتقديم الخدمات التالية:</p>
                    <ul class="modal-list">
                        <li>تصحيح الإمضاء (تطابق الشواهد مع أصولها).</li>
                        <li>تصاريح الولادة والوفاة وتحديث دفاتر الحالة المدنية.</li>
                        <li>طلبات شواهد السكن والإدارة المحلية.</li>
                    </ul>
                </div>
            </div>
        `
    },
    territory: {
        title: 'الجماعة الترابية لماسة',
        content: `
            <div class="modal-text">
                <p>تعتبر الجماعة الترابية لماسة شخصاً معنوياً خاضعاً للقانون العام، وتتمتع بالاستقلال الإداري والمالي، وتعتبر عاصمة إقليم شتوكة أيت باها لتقريب الإدارة من المواطنين.</p>
                <br>
                <p><strong>الهيكل الإداري للجماعة:</strong></p>
                <ul class="modal-list">
                    <li><strong>المديرية العامة للمصالح:</strong> تسهر على التنسيق الإداري العام وتنزيل قرارات الرئاسة والمجلس.</li>
                    <li><strong>قسم التعمير والممتلكات:</strong> يدبر التوسع العمراني للمدينة والتراخيص الهندسية والممتلكات العامة.</li>
                    <li><strong>قسم الشؤون المالية والميزانية:</strong> يتولى تدبير الموارد المالية والتحصيل الضريبي المحلي.</li>
                    <li><strong>قسم الأشغال والصيانة:</strong> يشرف على البنية التحتية، تعبيد الطرق، صيانة شبكات الإنارة والحدائق.</li>
                </ul>
            </div>
        `
    },
    health: {
        title: 'شؤون حفظ الصحة والوقاية',
        content: `
            <div class="modal-text">
                <p>يدير المكتب الجماعي لحفظ الصحة بماسة جميع العمليات الطبية والوقائية لضمان صحة وسلامة الساكنة.</p>
                <br>
                <div class="modal-tabs">
                    <button class="modal-tab active" onclick="switchModalTab(event, 'health-req')">شواهد التفتيش الصحي</button>
                    <button class="modal-tab" onclick="switchModalTab(event, 'health-vacc')">الوقاية ومحاربة الأوبئة</button>
                </div>
                <div id="health-req" class="modal-tab-content active">
                    <p>للحصول على شهادة السلامة الصحية للمحلات التجارية والمطاعم:</p>
                    <ul class="modal-list">
                        <li>تقديم طلب باسم رئيس الجماعة.</li>
                        <li>نسخة من بطاقة التعريف ورخصة النشاط الاقتصادي.</li>
                        <li>ملف صحي للمستخدمين بالمحل.</li>
                        <li>معاينة ميدانية من طرف اللجنة الصحية للجماعة للتأكد من شروط النظافة.</li>
                    </ul>
                </div>
                <div id="health-vacc" class="modal-tab-content">
                    <p>تقدم المصلحة الخدمات الوقائية التالية:</p>
                    <ul class="modal-list">
                        <li>عمليات التعقيم والتطهير في الأماكن العامة ومحاربة نواقل الأمراض (الحشرات والقوارض).</li>
                        <li>تلقيح المواطنين المسافرين والوقاية من السعار ومراقبة جودة المياه الصالحة للشرب والمواد الغذائية.</li>
                    </ul>
                </div>
            </div>
        `
    },
    culture: {
        title: 'الشؤون الثقافية وتدبير الفضاءات',
        content: `
            <div class="modal-text">
                <p>تشرف جماعة ماسة على شبكة واسعة من الفضاءات الثقافية لتنشيط الحياة الفنية بالمدينة.</p>
                <br>
                <p><strong>كيفية حجز قاعة أو فضاء ثقافي لتنظيم فعالية:</strong></p>
                <ul class="modal-list">
                    <li>توجيه طلب كتابي باسم رئيس المجلس الجماعي قبل 15 يوماً على الأقل من الفعالية.</li>
                    <li>إرفاق الطلب ببرنامج النشاط والملف القانوني للجمعية أو الجهة المنظمة.</li>
                    <li>بعد الموافقة، يتم توقيع التزام باحترام ضوابط الفضاء والمحافظة على تجهيزاته.</li>
                </ul>
            </div>
        `
    },
    social: {
        title: 'الشؤون الاجتماعية ودعم المجتمع المدني',
        content: `
            <div class="modal-text">
                <p>تقدم الجماعة برامج دعم سنوية للجمعيات النشيطة في المجالات الاجتماعية، الرعاية، ودعم الفئات الهشة بالمدينة.</p>
                <br>
                <p><strong>ملف دعم الجمعيات السنوي:</strong></p>
                <ul class="modal-list">
                    <li>طلب الدعم موجه للرئاسة وملء الاستمارة المخصصة.</li>
                    <li>الملف القانوني المحدث للجمعية (الوصل النهائي، القانون الأساسي، لائحة المكتب).</li>
                    <li>التقرير الأدبي والمالي للسنة الفارطة مصادق عليهما.</li>
                    <li>المخطط السنوي لمشاريع الجمعية والميزانية المتوقعة.</li>
                </ul>
            </div>
        `
    },
    economic: {
        title: 'الشؤون الاقتصادية والتراخيص والشرطة الإدارية',
        content: `
            <div class="modal-text">
                <p>تختص مصلحة الشؤون الاقتصادية بدراسة طلبات الترخيص بفتح المحلات التجارية والخدماتية والصناعية ومراقبتها عبر مصلحة الشرطة الإدارية.</p>
                <br>
                <div class="modal-tabs">
                    <button class="modal-tab active" onclick="switchModalTab(event, 'econ-lic')">رخص الأنشطة الاقتصادية</button>
                    <button class="modal-tab" onclick="switchModalTab(event, 'econ-occup')">الاحتلال المؤقت للملك العام</button>
                </div>
                <div id="econ-lic" class="modal-tab-content active">
                    <p>تقدم الطلبات حصراً عبر منصة <strong>Rokhas.ma</strong> وتشمل الوثائق:</p>
                    <ul class="modal-list">
                        <li>تصميم المحل وعقد الكراء أو الملكية.</li>
                        <li>بطاقة التعريف وتصميم التهيئة للنشاط المقترح.</li>
                        <li>موافقة مصالح الوقاية المدنية والمكتب الصحي عند الحاجة.</li>
                    </ul>
                </div>
                <div id="econ-occup" class="modal-tab-content">
                    <p>للاحتلال المؤقت لملك الجماعة (وضع طاولات المقاهي، اللوحات الإشهارية، واجهات المحلات):</p>
                    <ul class="modal-list">
                        <li>تقديم طلب يحدد المساحة والغرض المطلوبة.</li>
                        <li>أداء الرسوم والواجبات المحددة في القرار الجبائي الجماعي بعد الترخيص الفعلي.</li>
                    </ul>
                </div>
            </div>
        `
    },
    sports: {
        title: 'الشؤون الرياضية واستغلال الملاعب',
        content: `
            <div class="modal-text">
                <p>تدير الجماعة الملاعب الرياضية الحضرية وملاعب القرب الموزعة عبر أحياء ماسة لتشجيع الممارسة الرياضية للشباب والنوادي المحلية.</p>
                <br>
                <p><strong>شروط حجز واستغلال ملاعب القرب:</strong></p>
                <ul class="modal-list">
                    <li>حجز الحصص الزمنية يتم عبر البوابة الرقمية أو لدى دور الحي التابع لها الملعب.</li>
                    <li>الاستغلال مجاني لفائدة أطفال وشباب الأحياء السكنية المجاورة ضمن فترات محددة.</li>
                    <li>تخصص فترات خاصة للجمعيات الرياضية والفرق المنخرطة في إطار اتفاقيات شراكة لتنظيم تدريباتها.</li>
                </ul>
            </div>
        `
    },
    civil: {
        title: 'مكتب الحالة المدنية والوثائق الشخصية',
        content: `
            <div class="modal-text">
                <p>يعتبر مكتب الحالة المدنية من أكثر المرافق حيوية وتواصلاً مع المواطنين لتوثيق الوقائع المدنية.</p>
                <br>
                <div class="modal-tabs">
                    <button class="modal-tab active" onclick="switchModalTab(event, 'civ-birth')">تسجيل الولادات</button>
                    <button class="modal-tab" onclick="switchModalTab(event, 'civ-cert')">شواهد الحالة المدنية</button>
                </div>
                <div id="civ-birth" class="modal-tab-content active">
                    <p>يجب التصريح بالولادة في أجل أقصاه 30 يوماً من تاريخ الوضع مصحوباً بالوثائق التالية:</p>
                    <ul class="modal-list">
                        <li>شهادة الولادة الطبية الصادرة عن المشفى أو المولدة.</li>
                        <li>الدفتر العائلي أو نسخة من عقد الزواج للوالدين.</li>
                        <li>نسخة من بطاقتي التعريف الوطنية للزوجين.</li>
                    </ul>
                </div>
                <div id="civ-cert" class="modal-tab-content">
                    <p>للحصول على نسخ عقود الازدياد بشكل فوري، يمكنكم تقديم الطلب إلكترونياً عبر <strong>Wathyqa.ma</strong> أو سحبها مباشرة من أي مقاطعة إدارية على الصعيد الوطني بفضل الربط الشبكي الموحد.</p>
                </div>
            </div>
        `
    },
    park: {
        title: 'فيديو: تهيئة المنتزه الحضري لماسة',
        content: `
            <div class="modal-text">
                <p>شاهد تفاصيل افتتاح وتهيئة المنتزه الحضري لماسة لخدمة الساكنة وتوفير فضاءات الترفيه والألعاب.</p>
                <br>
                <div class="modal-video-container">
                    <img src="assets/video_park.png" alt="Video Placeholder" class="modal-video-placeholder">
                    <div class="modal-video-ui">
                        <button class="btn btn-gold btn-play-sim" style="padding: 6px 12px; font-size: 0.8rem;" onclick="simulateVideoPlay(this)">تشغيل الفيديو ▷</button>
                        <div class="modal-video-bar">
                            <div class="modal-video-progress" id="vid-prog-park"></div>
                        </div>
                        <span style="font-size: 0.8rem;" id="vid-time-park">00:00 / 02:45</span>
                    </div>
                </div>
            </div>
        `
    },
    hall: {
        title: 'فيديو: القاعة المغطاة الرياضية بماسة',
        content: `
            <div class="modal-text">
                <p>فيديو يعرض أشغال تهيئة وإعادة هيكلة القاعة المغطاة بماسة وتجهيزها بأحدث الأرضيات والمدرجات لاستقبال المباريات الوطنية والرياضية.</p>
                <br>
                <div class="modal-video-container">
                    <img src="assets/video_hall.png" alt="Video Placeholder" class="modal-video-placeholder">
                    <div class="modal-video-ui">
                        <button class="btn btn-gold btn-play-sim" style="padding: 6px 12px; font-size: 0.8rem;" onclick="simulateVideoPlay(this)">تشغيل الفيديو ▷</button>
                        <div class="modal-video-bar">
                            <div class="modal-video-progress" id="vid-prog-hall"></div>
                        </div>
                        <span style="font-size: 0.8rem;" id="vid-time-hall">00:00 / 01:50</span>
                    </div>
                </div>
            </div>
        `
    },
    bus: {
        title: 'فيديو: إطلاق مشاريع النقل والتأهيل الحضري بماسة',
        content: `
            <div class="modal-text">
                <p>تغطية إعلامية خاصة بمناسبة بدء تنفيذ التحديثات والمشروعات الصديقة للبيئة بمركز وجماعة ماسة.</p>
                <br>
                <div class="modal-video-container">
                    <img src="assets/video_bus.png" alt="Video Placeholder" class="modal-video-placeholder">
                    <div class="modal-video-ui">
                        <button class="btn btn-gold btn-play-sim" style="padding: 6px 12px; font-size: 0.8rem;" onclick="simulateVideoPlay(this)">تشغيل الفيديو ▷</button>
                        <div class="modal-video-bar">
                            <div class="modal-video-progress" id="vid-prog-bus"></div>
                        </div>
                        <span style="font-size: 0.8rem;" id="vid-time-bus">00:00 / 03:15</span>
                    </div>
                </div>
            </div>
        `
    }
};

// Main dispatcher function for modals
function openDynamicModal(dataKey) {
    if (!window.agadirDB) {
        // Fallback if db.js not loaded
        const staticData = staticModalData[dataKey];
        if (staticData) {
            modalBody.innerHTML = `<h3 class="modal-title">${staticData.title}</h3>${staticData.content}`;
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
        return;
    }
    
    let title = "";
    let content = "";
    
    if (dataKey.startsWith('article-')) {
        const id = parseInt(dataKey.replace('article-', ''));
        const news = window.agadirDB.getNews();
        const newsItem = news.find(n => n.id === id);
        if (newsItem) {
            title = newsItem.title;
            content = `
                <div class="modal-text">
                    <p style="color: var(--accent-color); font-weight: 700; font-size: 0.85rem;">تاريخ النشر: ${newsItem.date}</p>
                    <br>
                    <p style="white-space: pre-wrap; font-size: 0.95rem;">${newsItem.content}</p>
                </div>
            `;
        }
    } else if (dataKey.startsWith('event-')) {
        const id = dataKey.replace('event-', '');
        const events = window.agadirDB.getEvents();
        const eventItem = events.find(e => e.id === id);
        if (eventItem) {
            title = eventItem.title;
            content = `
                <div class="modal-text">
                    <p style="color: var(--accent-color); font-weight: 700; font-size: 0.85rem;">النشاط المدرج - تاريخ اليوم: ${eventItem.date}</p>
                    <br>
                    <img src="${eventItem.image}" alt="Event Photo" style="border-radius: 8px; margin-bottom: 20px; box-shadow: var(--box-shadow); width: 100%;">
                    <p style="font-size: 0.95rem;">ينعقد هذا النشاط في سياق تنزيل محاور برنامج عمل الجماعة الترابية لماسة وتعزيز التواصل المباشر مع المجتمع المدني والفاعلين.</p>
                </div>
            `;
        }
    } else {
        // Check if project key
        const projects = window.agadirDB.getProjects();
        const proj = projects.find(p => p.id === dataKey);
        if (proj) {
            title = `مشروع تهيئة: ${proj.title}`;
            content = `
                <div class="modal-text">
                    <p style="white-space: pre-wrap; font-size: 0.95rem; margin-bottom: 20px;">${proj.details}</p>
                    <div style="background-color: var(--primary-light); padding: 20px; border-radius: 8px; margin-bottom: 20px; box-shadow: var(--box-shadow);">
                        <p><strong>حالة المشروع:</strong> ${proj.status}</p>
                        <p><strong>الميزانية التقديرية:</strong> ${proj.budget}</p>
                        <p style="margin-top: 10px;"><strong>نسبة الإنجاز الفعلية: <span style="color: var(--primary-color);">${proj.progress}%</span></strong></p>
                        <div style="width: 100%; height: 8px; background-color: #dee2e6; border-radius: 4px; margin-top: 8px; overflow: hidden;">
                            <div style="width: ${proj.progress}%; height: 100%; background-color: var(--accent-color); border-radius: 4px;"></div>
                        </div>
                    </div>
                </div>
            `;
        } else if (dataKey.startsWith('video-')) {
            const id = dataKey.replace('video-', '');
            const videos = window.agadirDB.getVideos();
            const video = videos.find(v => v.id === id);
            if (video) {
                title = `فيديو: ${video.title}`;
                content = `
                    <div class="modal-text">
                        <p>فيديو يعرض المستجدات وأعمال التنمية الحضرية لجماعة ماسة.</p>
                        <br>
                        <div class="modal-video-container">
                            <img src="${video.thumbnail}" alt="Video Placeholder" class="modal-video-placeholder">
                            <div class="modal-video-ui">
                                <button class="btn btn-gold btn-play-sim" style="padding: 6px 12px; font-size: 0.8rem;" onclick="simulateVideoPlay(this)">تشغيل الفيديو ▷</button>
                                <div class="modal-video-bar">
                                    <div class="modal-video-progress" id="vid-prog-${video.id}"></div>
                                </div>
                                <span style="font-size: 0.8rem;" id="vid-time-${video.id}">00:00 / ${video.duration}</span>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                const staticData = staticModalData[dataKey];
                if (staticData) {
                    title = staticData.title;
                    content = staticData.content;
                }
            }
        } else {
            // Fallback to static contents
            const staticData = staticModalData[dataKey];
            if (staticData) {
                title = staticData.title;
                content = staticData.content;
            }
        }
    }
    
    if (title && content) {
        modalBody.innerHTML = `
            <h3 class="modal-title">${title}</h3>
            ${content}
        `;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeDynamicModal() {
    if (modalOverlay) {
        modalOverlay.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    if (videoSimInterval) {
        clearInterval(videoSimInterval);
        videoSimInterval = null;
    }
}

if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeDynamicModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeDynamicModal();
    });
}

// Bind clicks globally
document.querySelectorAll('[data-modal]').forEach(element => {
    element.addEventListener('click', () => {
        const key = element.getAttribute('data-modal');
        openDynamicModal(key);
    });
});

document.querySelectorAll('[data-proc]').forEach(element => {
    element.addEventListener('click', () => {
        const key = element.getAttribute('data-proc');
        openDynamicModal(key);
    });
});

document.querySelectorAll('[data-project]').forEach(element => {
    element.addEventListener('click', () => {
        const key = element.getAttribute('data-project');
        openDynamicModal(key);
    });
});

document.querySelectorAll('[data-video]').forEach(element => {
    element.addEventListener('click', () => {
        const key = element.getAttribute('data-video');
        openDynamicModal(key);
    });
});

// --- SUB-TABS INTERACTIVE CONTROLLER (Inside Modal) ---
window.switchModalTab = function(event, tabId) {
    const modalContent = event.target.closest('.modal-text');
    
    modalContent.querySelectorAll('.modal-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    modalContent.querySelectorAll('.modal-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    event.target.classList.add('active');
    modalContent.querySelector('#' + tabId).classList.add('active');
};

// --- SIMULATED VIDEO PLAYER TIMER ---
let videoSimInterval = null;
window.simulateVideoPlay = function(button) {
    if (button.textContent.includes('إيقاف')) {
        button.textContent = 'تشغيل الفيديو ▷';
        if (videoSimInterval) {
            clearInterval(videoSimInterval);
            videoSimInterval = null;
        }
        return;
    }
    
    button.textContent = 'إيقاف الفيديو ❚❚';
    const progressDiv = button.nextElementSibling.querySelector('.modal-video-progress');
    const timeSpan = button.nextElementSibling.nextElementSibling;
    
    let timeStr = timeSpan.textContent.split(' / ')[1];
    let durationParts = timeStr.split(':');
    let totalSeconds = parseInt(durationParts[0]) * 60 + parseInt(durationParts[1]);
    let currentSeconds = 0;
    
    let currentWidth = parseFloat(progressDiv.style.width) || 0;
    if (currentWidth > 0 && currentWidth < 100) {
        currentSeconds = Math.floor((currentWidth / 100) * totalSeconds);
    }
    
    videoSimInterval = setInterval(() => {
        currentSeconds++;
        if (currentSeconds >= totalSeconds) {
            currentSeconds = 0;
            progressDiv.style.width = '0%';
            button.textContent = 'تشغيل الفيديو ▷';
            clearInterval(videoSimInterval);
            videoSimInterval = null;
        } else {
            let percent = (currentSeconds / totalSeconds) * 100;
            progressDiv.style.width = percent + '%';
        }
        
        let displayMin = Math.floor(currentSeconds / 60).toString().padStart(2, '0');
        let displaySec = (currentSeconds % 60).toString().padStart(2, '0');
        timeSpan.textContent = `${displayMin}:${displaySec} / ${timeStr}`;
    }, 1000);
};

// Fallbacks for buttons without defined actions
const moreNewsBtn = document.getElementById('moreNewsBtn');
if (moreNewsBtn) {
    moreNewsBtn.addEventListener('click', () => {
        alert('تنبيه: سيتم توجيهكم إلى صفحة أرشيف المستجدات الكاملة للجماعة.');
    });
    moreNewsBtn.style.cursor = 'pointer';
}

const moreMediaBtn = document.getElementById('moreMediaBtn');
if (moreMediaBtn) {
    moreMediaBtn.addEventListener('click', () => {
        alert('تنبيه: سيتم توجيهكم إلى معرض الوسائط الإعلامية الكامل لماسة.');
    });
    moreMediaBtn.style.cursor = 'pointer';
}

// --- VISUAL EXCELLENCE & CREATIVE EFFECT SCRIPTS ---

// 1. Scroll progress bar indicator & Sticky header shrink
window.addEventListener('scroll', () => {
    const scrollBar = document.getElementById('scrollBar');
    if (scrollBar) {
        const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        scrollBar.style.transform = `scaleX(${scrolled / 100})`;
        scrollBar.style.width = '100%';
    }
    
    const header = document.getElementById('mainHeader');
    if (header) {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
});

// 2. Viewport Reveal Observers & Visual Micro-interactions
document.addEventListener('DOMContentLoaded', () => {
    // Inject Hero Floating Luminous Orbs if in Hero Section
    const heroSec = document.querySelector('.hero-section') || document.querySelector('.hero-slider-container');
    if (heroSec && !heroSec.querySelector('.hero-mesh-wrapper')) {
        const meshWrapper = document.createElement('div');
        meshWrapper.className = 'hero-mesh-wrapper';
        meshWrapper.innerHTML = `
            <div class="hero-mesh-orb hero-mesh-orb-1"></div>
            <div class="hero-mesh-orb hero-mesh-orb-2"></div>
            <div class="hero-mesh-orb hero-mesh-orb-3"></div>
        `;
        heroSec.appendChild(meshWrapper);
    }

    // Interactive Mouse Spotlight & 3D Tilt on Cards
    const interactiveCards = document.querySelectorAll(
        '.info-card, .proc-card, .service-hub-card, .muni-box-card, .poll-box-card, .subvention-fiche-card, .mandate-member-card'
    );

    interactiveCards.forEach(card => {
        card.classList.add('has-spotlight');
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // Subtle 3D tilt
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -4;
            const rotateY = ((x - centerX) / centerX) * 4;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.015)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    const revealElements = document.querySelectorAll('.reveal, .news-item, .event-card, .pub-item, .urban-card, .info-card, .proc-card, .muni-box-card');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                entry.target.classList.add('revealed');
                // If the stats counter block is entered, trigger count up
                if (entry.target.id === 'stats-section' || entry.target.querySelector('.stat-number')) {
                    animateStatsCounters();
                }
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
    
    revealElements.forEach(el => {
        el.classList.add('reveal-on-scroll');
        revealObserver.observe(el);
    });
});

// 3. Stats Increment Counters Animation
function animateStatsCounters() {
    const counters = document.querySelectorAll('.stat-number');
    counters.forEach(counter => {
        const rawTarget = counter.getAttribute('data-target') || counter.textContent.replace(/[^0-9]/g, '');
        const target = +rawTarget || 100;
        const increment = target / 70;
        
        let current = 0;
        const updateCounter = () => {
            current += increment;
            if (current < target) {
                counter.textContent = Math.ceil(current).toLocaleString();
                setTimeout(updateCounter, 18);
            } else {
                counter.textContent = target.toLocaleString();
            }
        };
        updateCounter();
    });
}

// 4. Quick Theme Switcher from homepage top bar (Palette: #00A6A6, #7BDFF2, #F2E8CF, #F4A261, #264653)
window.applyQuickTheme = function(themeKey) {
    const themePresets = {
        classic: { primary: '#00A6A6', accent: '#F4A261', dark: '#264653', text: '#264653', secondary: '#7BDFF2', cream: '#F2E8CF' },
        eco: { primary: '#15803d', accent: '#86efac', dark: '#0f172a', text: '#334155', secondary: '#86efac', cream: '#f0fdf4' },
        royal: { primary: '#991b1b', accent: '#fcd34d', dark: '#111827', text: '#334155', secondary: '#fcd34d', cream: '#fef2f2' },
        modern: { primary: '#264653', accent: '#F4A261', dark: '#1b323b', text: '#264653', secondary: '#7BDFF2', cream: '#F2E8CF' }
    };
    
    const p = themePresets[themeKey];
    if (!p || !window.agadirDB) return;
    
    const currentBranding = window.agadirDB.getBranding();
    currentBranding.primaryColor = p.primary;
    currentBranding.accentColor = p.accent;
    currentBranding.darkColor = p.dark;
    currentBranding.textColor = p.text;
    
    window.agadirDB.saveBranding(currentBranding);
    applyDynamicBranding();
    showQuickToast('تم تغيير مظهر الموقع بنجاح!');
};

// 5. Live Search filter mechanism
window.handleHeroLiveSearch = function() {
    const query = document.getElementById('heroSearchInput').value.toLowerCase().trim();
    
    // Filter news items
    const newsItems = document.querySelectorAll('.news-item');
    newsItems.forEach(item => {
        const title = item.querySelector('.news-title').textContent.toLowerCase();
        const excerpt = item.querySelector('.news-excerpt').textContent.toLowerCase();
        if (title.includes(query) || excerpt.includes(query)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });

    // Filter event cards
    const eventCards = document.querySelectorAll('.event-card');
    eventCards.forEach(card => {
        const title = card.querySelector('.event-title-text').textContent.toLowerCase();
        if (title.includes(query)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
};

// Quick notification feedback
function showQuickToast(msg) {
    let t = document.getElementById('toastNotify');
    if (!t) {
        t = document.createElement('div');
        t.id = 'toastNotify';
        t.className = 'toast-notify';
        t.innerHTML = `<span>✓</span><span id="toastMessage">${msg}</span>`;
        document.body.appendChild(t);
    }
    const msgSpan = t.querySelector('#toastMessage') || t.lastChild;
    msgSpan.textContent = msg;
    t.classList.add('active');
    setTimeout(() => t.classList.remove('active'), 3000);
}

// 6. Citizen Complaint Submission & Ticket Tracking Functions
window.openComplaintModal = function() {
    const modal = document.getElementById('complaintModalOverlay');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeComplaintModal = function() {
    const modal = document.getElementById('complaintModalOverlay');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
};

// Les réclamations partent au relais (relais/api.php, chez l'hébergeur) ; Idarati, chez la commune, vient les y chercher.
// Avant, elles restaient dans le navigateur du citoyen (localStorage) et n'arrivaient jamais à la commune.
window.RELAIS_RECLAMATIONS_URL = window.RELAIS_RECLAMATIONS_URL || 'relais/api.php';

const RECLAMATION_STATUTS = { nouvelle: 'متوصل بها', en_cours: 'في طور المعالجة', traitee: 'تمت المعالجة', rejetee: 'مرفوضة' };
const RECLAMATION_CHAMPS = {
    nom: 'الاسم الكامل', telephone: 'رقم الهاتف (9 أرقام على الأقل)', email: 'البريد الإلكتروني', categorie: 'التصنيف',
    objet: 'عنوان الموضوع', message: 'التفاصيل (10 أحرف على الأقل)', fichier: 'المرفق (PDF أو JPG أو PNG، 5 ميغا كحد أقصى)',
    consentement: 'الموافقة على معالجة المعطيات',
};

function echapperHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function appelRelais(action, formData) {
    let reponse;
    try {
        reponse = await fetch(window.RELAIS_RECLAMATIONS_URL + '?action=' + action, { method: 'POST', body: formData });
    } catch (e) {
        return { ok: false, erreur: 'reseau' };
    }
    try {
        return await reponse.json();
    } catch (e) {
        return { ok: false, erreur: 'reseau' };
    }
}

function messageErreurRelais(r) {
    if (r.erreur === 'champs_invalides') {
        return 'يرجى التحقق من: ' + (r.champs || []).map((c) => RECLAMATION_CHAMPS[c] || c).join('، ');
    }
    if (r.erreur === 'trop_de_demandes') return 'عدد كبير من المحاولات. يرجى إعادة المحاولة بعد قليل.';
    if (r.erreur === 'introuvable') return 'رقم الشكاية أو رمز التتبع غير صحيح.';
    return 'الخدمة غير متاحة حاليا. يرجى إعادة المحاولة لاحقا أو الاتصال بالجماعة.';
}

window.submitCitizenComplaint = async function(e) {
    e.preventDefault();
    const form = document.getElementById('complaintForm');
    const erreur = document.getElementById('cmpError');
    const bouton = document.getElementById('cmpSubmit');
    erreur.style.display = 'none';
    if (!document.getElementById('cmpConsent').checked) {
        erreur.textContent = 'يرجى الموافقة على معالجة المعطيات لإرسال الشكاية.';
        erreur.style.display = 'block';
        return;
    }
    bouton.disabled = true;
    const r = await appelRelais('deposer', new FormData(form));
    bouton.disabled = false;
    if (!r.ok) {
        erreur.textContent = messageErreurRelais(r);
        erreur.style.display = 'block';
        return;
    }
    form.style.display = 'none';
    const res = document.getElementById('complaintResult');
    res.style.display = 'block';
    res.innerHTML = `
        <div style="font-size: 2rem;">✅</div>
        <h4 style="color: var(--primary-color); margin: 8px 0;">تم تسجيل شكايتكم</h4>
        <p style="font-size: 0.9rem; color: var(--text-muted);">احتفظوا بالرقم والرمز: هما ضروريان لتتبع الشكاية، ولن يظهر الرمز مرة أخرى.</p>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0;">
            <div style="background: #f8fafc; border-radius: 8px; padding: 12px;"><div style="font-size: 0.8rem; color: var(--text-muted);">رقم الشكاية</div><div dir="ltr" style="font-family: monospace; font-size: 1.25rem; font-weight: 700;">${echapperHtml(r.numero)}</div></div>
            <div style="background: #f8fafc; border-radius: 8px; padding: 12px;"><div style="font-size: 0.8rem; color: var(--text-muted);">رمز التتبع</div><div dir="ltr" style="font-family: monospace; font-size: 1.25rem; font-weight: 700; letter-spacing: 2px;">${echapperHtml(r.code)}</div></div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" onclick="window.print()">🖨️ طباعة</button>
        <button type="button" class="btn btn-primary btn-sm" onclick="resetComplaintForm()">إيداع شكاية أخرى</button>`;
    if (typeof showQuickToast === 'function') showQuickToast(`تم تسجيل الشكاية برقم: ${r.numero}`);
};

window.resetComplaintForm = function() {
    const form = document.getElementById('complaintForm');
    form.reset();
    form.style.display = 'block';
    document.getElementById('complaintResult').style.display = 'none';
};

/** Suivi d'une réclamation : numéro + code ; rend le résultat dans la boîte donnée (contenu échappé). */
window.renderComplaintTracking = async function(numero, code, boite) {
    if (!boite) return;
    boite.style.display = 'block';
    if (!numero || !code) {
        boite.innerHTML = '<div class="complaint-result-card" style="color: #fca5a5;">يرجى إدخال رقم الشكاية ورمز التتبع.</div>';
        return;
    }
    const fd = new FormData();
    fd.append('numero', numero.trim());
    fd.append('code', code.trim());
    const r = await appelRelais('suivre', fd);
    if (!r.ok) {
        boite.innerHTML = `<div style="padding: 18px; border-radius: 12px; background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.3); color: #fca5a5; text-align: center;">⚠️ ${echapperHtml(messageErreurRelais(r))}</div>`;
        return;
    }
    const x = r.reclamation;
    const close = x.statut === 'traitee' || x.statut === 'rejetee';
    const etapes = (x.etapes || []).map((e) => `<li style="margin-bottom: 4px;"><span dir="ltr" style="color: #94a3b8;">${echapperHtml(e.date)}</span> — <strong>${echapperHtml(RECLAMATION_STATUTS[e.statut] || e.statut)}</strong>${e.commentaire ? ' : ' + echapperHtml(e.commentaire) : ''}</li>`).join('');
    boite.innerHTML = `
        <div class="complaint-result-card">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px;">
                <div>
                    <span class="complaint-result-status ${close ? 'solved' : 'pending'}">${echapperHtml(RECLAMATION_STATUTS[x.statut] || x.statut)}</span>
                    <strong style="color: #ffffff; font-size: 1.05rem; margin-right: 10px;" dir="ltr">${echapperHtml(x.numero)}</strong>
                </div>
                <span style="font-size: 0.85rem; color: #94a3b8;">تاريخ الإيداع: <span dir="ltr">${echapperHtml(x.date)}</span></span>
            </div>
            <h4 style="color: #ffffff; font-size: 1.15rem; margin: 0 0 8px 0;">${echapperHtml(x.objet)}</h4>
            <ol style="color: #cbd5e1; font-size: 0.92rem; margin: 0 0 14px 0; padding-inline-start: 18px;">${etapes}</ol>
            <div class="complaint-admin-reply">
                <div style="font-weight: 700; color: #E3B351; margin-bottom: 4px;">✍️ جواب الجماعة${x.date_reponse ? ' (<span dir="ltr">' + echapperHtml(x.date_reponse) + '</span>)' : ''}:</div>
                <div style="white-space: pre-line;">${x.reponse ? echapperHtml(x.reponse) : 'طلبكم قيد المتابعة والمعالجة من طرف المصلحة المعنية.'}</div>
            </div>
        </div>`;
};

window.openTicketTrackModal = function() {
    const modal = document.getElementById('ticketTrackOverlay');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
};

window.closeTicketTrackModal = function() {
    const modal = document.getElementById('ticketTrackOverlay');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
};

window.handleTrackTicketSearch = function() {
    const numero = document.getElementById('trackTicketInput')?.value || '';
    const code = document.getElementById('trackTicketCode')?.value || '';
    window.renderComplaintTracking(numero, code, document.getElementById('ticketResultDisplay'));
};

// 7. Accessibility Controls (A11y Toolbar)
let currentFontSizeOffset = 0;
window.toggleA11yMenu = function() {
    const menu = document.getElementById('a11yMenu');
    if (menu) menu.classList.toggle('active');
};

window.changeFontSize = function(delta) {
    currentFontSizeOffset += delta;
    if (currentFontSizeOffset > 4) currentFontSizeOffset = 4;
    if (currentFontSizeOffset < -2) currentFontSizeOffset = -2;
    document.documentElement.style.fontSize = (16 + currentFontSizeOffset * 1.5) + 'px';
    showQuickToast(`حجم الخط الحالي: ${16 + currentFontSizeOffset * 1.5}px`);
};

window.resetFontSize = function() {
    currentFontSizeOffset = 0;
    document.documentElement.style.fontSize = '16px';
    showQuickToast('تمت إعادة الخط للوضع الافتراضي.');
};

window.toggleHighContrast = function() {
    document.body.classList.toggle('high-contrast-mode');
    showQuickToast('تم تغيير وضع التباين العالي.');
};

window.toggleDarkMode = function() {
    document.body.classList.toggle('dark-mode-theme');
    showQuickToast('تم تغيير الوضع الداكن.');
};


// CHEF'S NEW FEATURES GLOBAL FALLBACK WRAPPERS
window.openLegalPopup = window.openLegalPopup || function() {
    const el = document.getElementById('legalPopupOverlay');
    if (el) el.classList.add('active');
};
window.closeLegalPopup = window.closeLegalPopup || function() {
    const el = document.getElementById('legalPopupOverlay');
    if (el) el.classList.remove('active');
};
window.openMandateModal = window.openMandateModal || function() {
    if (window.appController && window.appController.openMandateModal) {
        window.appController.openMandateModal();
    } else {
        const el = document.getElementById('mandateModalOverlay');
        if (el) el.style.display = 'flex';
    }
};
window.closeMandateModal = window.closeMandateModal || function() {
    const el = document.getElementById('mandateModalOverlay');
    if (el) el.style.display = 'none';
};
window.openSubventionsModal = window.openSubventionsModal || function() {
    if (window.appController && window.appController.openSubventionsModal) {
        window.appController.openSubventionsModal();
    } else {
        const el = document.getElementById('subventionsModalOverlay');
        if (el) el.style.display = 'flex';
    }
};
window.closeSubventionsModal = window.closeSubventionsModal || function() {
    const el = document.getElementById('subventionsModalOverlay');
    if (el) el.style.display = 'none';
};

// ==========================================
// HERO VIDEO CAPSULE & DYNAMIC PARTICLES EFFECT
// ==========================================
window.openHeroVideoCapsule = function() {
    const el = document.getElementById('heroVideoModalOverlay');
    if (el) el.style.display = 'flex';
};

window.closeHeroVideoCapsule = function() {
    const el = document.getElementById('heroVideoModalOverlay');
    if (el) el.style.display = 'none';
};

window.switchActiveVideo = function(id, title, thumb, duration) {
    const thumbEl = document.getElementById('activeVideoThumb');
    const titleEl = document.getElementById('activeVideoTitle');
    const durEl = document.getElementById('activeVideoDuration');

    if (thumbEl) thumbEl.src = thumb;
    if (titleEl) titleEl.textContent = title;
    if (durEl) durEl.textContent = `⏱️ المدة: ${duration} دقيقة`;

    document.querySelectorAll('.video-switch-thumb').forEach(el => el.classList.remove('active'));
    const chosen = document.getElementById(`vThumb-${id}`);
    if (chosen) chosen.classList.add('active');
};

window.playSimulatedVideo = function() {
    if (typeof showQuickToast === 'function') {
        showQuickToast('🎬 جاري تشغيل العرض المرئي عالي الدقة...');
    } else {
        alert('🎬 جاري تشغيل العرض المرئي للمشاريع...');
    }
    const playBtn = document.querySelector('.video-big-play-btn');
    if (playBtn) {
        playBtn.style.transform = 'scale(0.85)';
        setTimeout(() => { playBtn.style.transform = 'scale(1)'; }, 300);
    }
};

// HERO PARTICLES CONSTELLATION ANIMATION (تأثير شبكة النجوم والجسيمات الذكية)
function initHeroParticlesCanvas() {
    const canvas = document.getElementById('heroParticlesCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement.offsetHeight || 560);

    window.addEventListener('resize', () => {
        if (!canvas.parentElement) return;
        width = canvas.width = canvas.parentElement.offsetWidth || window.innerWidth;
        height = canvas.height = canvas.parentElement.offsetHeight || 560;
    });

    const numParticles = 55;
    const particles = [];
    const colors = ['#F2A93B', '#0F9D8A', '#1B3A8A', '#ffffff', '#D9603B'];

    for (let i = 0; i < numParticles; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2.4 + 0.9,
            color: colors[Math.floor(Math.random() * colors.length)],
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            alpha: Math.random() * 0.6 + 0.35
        });
    }

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < numParticles; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.fill();

            // Connect nearby particles
            for (let j = i + 1; j < numParticles; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 95) {
                    ctx.beginPath();
                    ctx.strokeStyle = '#F2A93B';
                    ctx.globalAlpha = (1 - dist / 95) * 0.22;
                    ctx.lineWidth = 0.8;
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(animateParticles);
    }
    animateParticles();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroParticlesCanvas);
} else {
    initHeroParticlesCanvas();
}

// ==========================================
// SOUSS-MASSA MOROCCAN HERITAGE 10/10 SUITE:
// Command Palette (Cmd+K), File Tracking, Aura & Accessibility
// ==========================================

// 1. COMMAND PALETTE (Cmd+K / Ctrl+K)
window.openCmdKModal = function() {
    const modal = document.getElementById('cmdKModal');
    if (!modal) return;
    modal.style.display = 'flex';
    const input = document.getElementById('cmdkInput');
    if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 50);
    }
};

window.closeCmdKModal = function() {
    const modal = document.getElementById('cmdKModal');
    if (modal) modal.style.display = 'none';
};

// Global Keyboard Shortcut: Ctrl+K / Cmd+K / Esc
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const modal = document.getElementById('cmdKModal');
        if (modal && modal.style.display === 'flex') {
            closeCmdKModal();
        } else {
            openCmdKModal();
        }
    }
    if (e.key === 'Escape') {
        closeCmdKModal();
        closeTrackingModal();
        if (typeof closeLegalPopup === 'function') closeLegalPopup();
        if (typeof closeHeroVideoCapsule === 'function') closeHeroVideoCapsule();
    }
});

window.handleCmdKSearch = function(query) {
    const q = (query || '').trim().toLowerCase();
    const items = document.querySelectorAll('.cmdk-item');
    items.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (!q || text.includes(q)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
};

// 2. CITIZEN FILE & COMPLAINT TRACKING
window.handleCitizenTracking = function(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('trackingCodeInput');
    const code = (input ? input.value : '').trim().toUpperCase();
    if (!code) return;

    const modal = document.getElementById('trackingResultModal');
    const body = document.getElementById('trackingModalBody');
    if (!modal || !body) return;

    // Simulate authentic institutional status steps
    body.innerHTML = `
        <div style="background: var(--primary-light); padding: 14px 18px; border-radius: 12px; border-right: 4px solid var(--primary-color); margin-bottom: 20px;">
            <div style="font-size: 0.82rem; color: var(--text-muted);">رقم الإيداع المعتمد لجماعة ماسة:</div>
            <strong style="font-size: 1.15rem; color: var(--primary-color);">${code}</strong>
            <div style="font-size: 0.85rem; color: var(--dark-color); margin-top: 4px;">موضوع الطلب: <strong>معالجة إدارية رسمية بالمصالح الجماعية</strong></div>
        </div>

        <div style="margin-bottom: 22px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.88rem; font-weight: 700;">
                <span style="color: var(--secondary-color);">الحالة الحالية: قيد المعالجة الميدانية والتأشير</span>
                <span style="color: var(--primary-color);">75%</span>
            </div>
            <div style="height: 10px; background: #e2e8f0; border-radius: 10px; overflow: hidden;">
                <div style="width: 75%; height: 100%; background: linear-gradient(90deg, var(--secondary-color), var(--accent-color)); border-radius: 10px;"></div>
            </div>
        </div>

        <!-- Progress Timeline Steps -->
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; font-size: 0.9rem;">
            <div style="display: flex; align-items: center; gap: 10px; color: var(--secondary-color); font-weight: 600;">
                <span>✅</span> <span>1. تسجيل الملف بمكتب الضبط الرقمي المركزي</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; color: var(--secondary-color); font-weight: 600;">
                <span>✅</span> <span>2. فحص الوثائق واستيفاء الشروط القانونية</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; color: var(--accent-color); font-weight: 700;">
                <span>⏳</span> <span>3. مرحلة المراجعة التقنية وقرار المصلحة المختصة</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; color: #94a3b8;">
                <span>⚪</span> <span>4. التأشير النهائي والتسليم للمرتفق</span>
            </div>
        </div>

        <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button onclick="closeTrackingModal()" class="btn btn-primary" style="padding: 10px 24px;">حسناً، إغلاق</button>
        </div>
    `;

    modal.style.display = 'flex';
};

window.closeTrackingModal = function() {
    const modal = document.getElementById('trackingResultModal');
    if (modal) modal.style.display = 'none';
};

// 3. ESSENTIAL SERVICE DETAIL MODAL TRIGGER
window.openServiceDetail = function(key) {
    const details = {
        residence: {
            title: "شهادة السكنى والإقامة",
            icon: "📜",
            docs: ["نسخة من بطاقة التعريف الوطنية الإلكترونية", "عقد الكراء أو شهادة الملكية أو وصل الكراء الأخير", "شهادة العمل أو وثيقة تثبت ممارسة نشاط مهني بالمدينة"],
            dept: "مكتب الشؤون الإدارية ومصلحة الحالة المدنية",
            delay: "24 ساعة إلى 48 ساعة كحد أقصى"
        },
        birth: {
            title: "عقد الازدياد والحالة المدنية",
            icon: "👶",
            docs: ["الدفتر العائلي الأصلي أو نسخة منه", "رقم وتاريخ رسم الولادة", "بطاقة التعريف الوطنية لطالب الوثيقة"],
            dept: "مكاتب الحالة المدنية لجماعة ماسة",
            delay: "تسليم فوري ومباشر بالمكتب"
        },
        legalization: {
            title: "تصحيح الإمضاء ومطابقة النسخ",
            icon: "✍️",
            docs: ["أصل الوثيقة المراد الإشهاد على صحة توقيعها", "أصل البطاقة الوطنية للتعريف سارية الصلاحية", "النسخ المادية المراد مطابقتها مع الأصل"],
            dept: "مكاتب الإشهاد بمقر الجماعة والملحقات الإدارية",
            delay: "إنجاز فوري خلال دقائق معدودة"
        },
        urbanism: {
            title: "رخص البناء والتعمير والربط",
            icon: "🏗️",
            docs: ["التصميم المعماري مصادق عليه من مهندس معماري معتمد", "شهادة الملكية العقارية لا تتعدى 3 أشهر", "الإيداع الرقمي عبر المنصة الوطنية www.rokhas.ma"],
            dept: "مصلحة التعمير والتهيئة الحضرية والممتلكات",
            delay: "تتم المعالجة عبر اللجنة التقنية الإقليمية"
        }
    };

    const s = details[key];
    if (!s) return;

    const modalBody = document.getElementById('modalBody');
    const modalOverlay = document.getElementById('modalOverlay');
    if (!modalBody || !modalOverlay) return;

    modalBody.innerHTML = `
        <div style="text-align: center; margin-bottom: 22px;">
            <div style="font-size: 3rem; margin-bottom: 10px;">${s.icon}</div>
            <h2 style="color: var(--primary-color); font-size: 1.6rem; font-weight: 800; margin: 0;">${s.title}</h2>
            <span class="hero-badge-tag" style="background: rgba(15, 157, 138, 0.12); color: var(--secondary-color); margin-top: 10px;">المصلحة: ${s.dept}</span>
        </div>

        <div style="margin-bottom: 20px;">
            <h4 style="color: var(--dark-color); font-size: 1.05rem; margin-bottom: 10px; font-weight: 700;">📋 الوثائق والشروط المطلوبة:</h4>
            <ul style="list-style: none; padding: 0;">
                ${s.docs.map(d => `<li style="padding: 8px 12px; background: #f8fafc; border-radius: 8px; margin-bottom: 8px; border-right: 3px solid var(--secondary-color); font-size: 0.95rem;">• ${d}</li>`).join('')}
            </ul>
        </div>

        <div style="background: rgba(242, 169, 59, 0.15); padding: 12px 16px; border-radius: 10px; margin-bottom: 24px; display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 1.3rem;">⏱️</span>
            <div>
                <strong>المدة الزمنية للإنجاز والتسليم:</strong>
                <div style="font-size: 0.9rem; color: #784803;">${s.delay}</div>
            </div>
        </div>

        <div style="display: flex; gap: 12px; justify-content: center;">
            <button onclick="document.getElementById('modalOverlay').style.display='none'" class="btn btn-primary btn-lg">فهمت المتطلبات، إغلاق</button>
            <button onclick="document.getElementById('modalOverlay').style.display='none'; openComplaintModal();" class="btn btn-gold btn-lg">استفسار أو موعد 📩</button>
        </div>
    `;

    modalOverlay.style.display = 'flex';
};

// 4. ACCESSIBILITY: FONT SIZE SCALER
let isLargeFont = false;
window.toggleFontSize = function() {
    isLargeFont = !isLargeFont;
    if (isLargeFont) {
        document.documentElement.style.fontSize = '18.5px';
        if (typeof showQuickToast === 'function') showQuickToast('تم تكبير حجم الخط لسهولة القراءة.');
    } else {
        document.documentElement.style.fontSize = '16px';
        if (typeof showQuickToast === 'function') showQuickToast('تمت استعادة حجم الخط الافتراضي.');
    }
};

// 5. ACCESSIBILITY: LUXURY DAY/NIGHT TOGGLE (Default is bright official daylight)
window.toggleDarkMode = function() {
    const isDark = document.body.classList.toggle('dark-mode-theme');
    localStorage.setItem('massa_dark_mode', isDark ? 'true' : 'false');
    if (typeof showQuickToast === 'function') {
        showQuickToast(isDark ? 'تم تفعيل الوضع الليلي 🌙' : 'تم تفعيل الوضع النهاري الرسمي ☀️');
    }
};

// Guarantee clean official daylight theme - clear legacy dark mode cached preference
if (localStorage.getItem('massa_dark_mode') === 'true') {
    localStorage.removeItem('massa_dark_mode');
}
document.body.classList.remove('dark-mode-theme');

// 6. GLOWING MOUSE CURSOR AURA (DESKTOP)
document.addEventListener('mousemove', (e) => {
    const aura = document.getElementById('cursorGlowAura');
    if (aura && window.innerWidth > 992) {
        aura.style.left = e.clientX + 'px';
        aura.style.top = e.clientY + 'px';
    }
});


// ==========================================
// MASTER 3D CINEMATIC HERO CAROUSEL ENGINE (PIXEL-PRECISE REFERENCE)
// ==========================================

function getHeroPanoSlides() {
    let branding = null;
    try {
        const raw = localStorage.getItem('agadir_branding');
        if (raw) branding = JSON.parse(raw);
    } catch (e) {}

    return [
        {
            // Center (Index 0): Slide 2
            category: branding?.heroSlide2Badge || "الأنشطة التنموية",
            icon: "🏛️",
            time: "⏱️ 05:47",
            title: branding?.heroSlide2Title || "إطلاق أسطول حافلات النقل الحضري بالنيابة",
            desc: branding?.heroSlide2Subtitle || "في إطار تحسين خدمات النقل الحضري، تم إطلاق أسطول جديد من الحافلات الحديثة لتسهيل تنقل المواطنين داخل الجماعة.",
            img: branding?.heroSlide2Img || "assets/video_bus.png",
            date: branding?.heroSlide2Date || "12 ماي 2025"
        },
        {
            // Left (Index 1): Slide 1
            category: branding?.heroSlide1Badge || "أخبار الجماعة",
            icon: "📰",
            time: "⏱️ 03:20",
            title: branding?.heroSlide1Title || "تأهيل البنية التحتية بالمنطقة",
            desc: branding?.heroSlide1Subtitle || "جماعة ماسة تسهر أشغال تهيئة الطرقات والأحياء السكنية وتعزيز شبكات الإنارة والماء الصالح للشرب.",
            img: branding?.heroSlide1Img || "assets/video_hall.png",
            date: branding?.heroSlide1Date || "15 ماي 2025"
        },
        {
            // Right (Index 2): Slide 3
            category: branding?.heroSlide3Badge || "المشاريع",
            icon: "🏗️",
            time: "⏱️ 04:15",
            title: branding?.heroSlide3Title || "مشروع السوق الأسبوعي الجديد",
            desc: branding?.heroSlide3Subtitle || "إعطاء انطلاقة أشغال بناء السوق الأسبوعي بجماعة ماسة لتنشيط الحركة التجارية والاقتصادية.",
            img: branding?.heroSlide3Img || "assets/video_park.png",
            date: branding?.heroSlide3Date || "10 ماي 2025"
        }
    ];
}

let activePanoIdx = 0;

window.rotatePanoSlide = function(idx) {
    const slides = getHeroPanoSlides();
    if (idx < 0) idx = slides.length - 1;
    if (idx >= slides.length) idx = 0;
    activePanoIdx = idx;

    const center = slides[activePanoIdx];
    const left = slides[(activePanoIdx + 1) % slides.length];
    const right = slides[(activePanoIdx + 2) % slides.length];

    // Center Card Elements
    const cImg = document.getElementById('centerCardImg');
    const cCat = document.getElementById('centerBadgeCategory');
    const cTime = document.getElementById('centerBadgeTime');
    const cTitle = document.getElementById('centerCardTitle');
    const cDesc = document.getElementById('centerCardDesc');

    if (cImg) {
        cImg.style.opacity = '0.6';
        cImg.src = center.img;
        setTimeout(() => { cImg.style.opacity = '1'; }, 150);
    }
    if (cCat) {
        cCat.innerHTML = `<span>${center.category}</span> <span class="badge-icon">${center.icon}</span>`;
    }
    if (cTime) cTime.textContent = center.time;
    if (cTitle) cTitle.textContent = center.title;
    if (cDesc) cDesc.textContent = center.desc;

    // Left Secondary Card (Slide 1)
    const lImg = document.querySelector('#stageCardLeft .stage-img');
    const lTitle = document.querySelector('#stageCardLeft .stage-card-title');
    const lSub = document.querySelector('#stageCardLeft .stage-card-subtitle');
    const lDate = document.querySelector('#stageCardLeft .stage-card-date');
    const lCat = document.querySelector('#stageCardLeft .card-glass-badge');

    if (lImg) lImg.src = left.img;
    if (lTitle) lTitle.textContent = left.title;
    if (lSub) lSub.textContent = left.desc;
    if (lDate) lDate.textContent = left.date;
    if (lCat) lCat.innerHTML = `<span>${left.category}</span> <span class="badge-icon">${left.icon}</span>`;

    // Right Secondary Card (Slide 3)
    const rImg = document.querySelector('#stageCardRight .stage-img');
    const rTitle = document.querySelector('#stageCardRight .stage-card-title');
    const rSub = document.querySelector('#stageCardRight .stage-card-subtitle');
    const rDate = document.querySelector('#stageCardRight .stage-card-date');
    const rCat = document.querySelector('#stageCardRight .card-glass-badge');

    if (rImg) rImg.src = right.img;
    if (rTitle) rTitle.textContent = right.title;
    if (rSub) rSub.textContent = right.desc;
    if (rDate) rDate.textContent = right.date;
    if (rCat) rCat.innerHTML = `<span>${right.category}</span> <span class="badge-icon">${right.icon}</span>`;

    // Update Pagination Dashes
    for (let i = 0; i < slides.length; i++) {
        const dash = document.getElementById(`dash${i}`);
        if (dash) {
            if (i === activePanoIdx) dash.classList.add('active');
            else dash.classList.remove('active');
        }
    }
};

window.handlePanoPrev = function() {
    rotatePanoSlide(activePanoIdx - 1);
};

window.handlePanoNext = function() {
    rotatePanoSlide(activePanoIdx + 1);
};

// Keyboard Accessibility: ArrowLeft & ArrowRight
document.addEventListener('keydown', (e) => {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') {
        window.handlePanoPrev(); // RTL: Right arrow goes to previous in RTL
    } else if (e.key === 'ArrowLeft') {
        window.handlePanoNext(); // RTL: Left arrow goes to next in RTL
    }
});

// Subtle Parallax Effect on Hero Pointer Movement
(function initHeroParallax() {
    const heroSection = document.getElementById('hero');
    const backdrop = document.getElementById('heroBackdrop');
    const stage = document.getElementById('heroCardsStage');

    if (!heroSection || !backdrop || window.innerWidth < 992) return;

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;

    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        targetX = x * -14;
        targetY = y * -10;
    });

    heroSection.addEventListener('mouseleave', () => {
        targetX = 0;
        targetY = 0;
    });

    function renderParallax() {
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;

        backdrop.style.transform = `scale(1.03) translate3d(${currentX}px, ${currentY}px, 0)`;
        if (stage) {
            stage.style.transform = `translate3d(${-currentX * 0.35}px, ${-currentY * 0.35}px, 0)`;
        }
        requestAnimationFrame(renderParallax);
    }
    renderParallax();
})();

// ==========================================
// TABLEAUX DANS LES FENÊTRES : étiquettes pour l'affichage en cartes sur téléphone
// Chaque cellule reçoit data-label = titre de sa colonne (lu par le CSS mobile).
// ==========================================
(function labelModalTables() {
    const label = (root) => {
        root.querySelectorAll('.modal-overlay table').forEach((table) => {
            const heads = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
            if (!heads.length) return;
            table.classList.add('table-cards');
            table.querySelectorAll('tbody tr').forEach((tr) => {
                [...tr.children].forEach((td, i) => {
                    if (heads[i] && !td.hasAttribute('data-label')) td.setAttribute('data-label', heads[i]);
                });
            });
        });
    };
    const start = () => {
        label(document);
        let pending = false;
        new MutationObserver(() => {
            if (pending) return;
            pending = true;
            requestAnimationFrame(() => { pending = false; label(document); });
        }).observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();

// Une fenêtre rouverte repart du haut (sinon elle garde la position de défilement précédente)
(function resetModalScroll() {
    const start = () => {
        document.querySelectorAll('.modal-overlay').forEach((overlay) => {
            let wasOpen = false;
            new MutationObserver(() => {
                const open = overlay.style.display === 'flex' || overlay.style.display === 'block' || overlay.classList.contains('active');
                if (open && !wasOpen) {
                    const content = overlay.querySelector('.modal-content');
                    if (content) content.scrollTop = 0;
                }
                wasOpen = open;
            }).observe(overlay, { attributes: true, attributeFilter: ['style', 'class'] });
        });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
