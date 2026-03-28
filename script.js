// ==================== SERVICE WORKER REGISTRATION ====================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✓ ServiceWorker registered:', registration.scope);
      })
      .catch((error) => {
        console.log('✗ ServiceWorker registration failed:', error);
      });
  });
}

// ==================== TOLLGATE DATA ====================
const tollgates = [
    {
        id: 1,
        name: "N1 Pretoria Toll",
        location: "Pretoria, Gauteng",
        icon: "🛣️",
        distance: "12 km",
        waitTime: "2 min",
        basePrice: 10,
        status: "open"
    },
    {
        id: 2,
        name: "N3 Heidelberg",
        location: "Heidelberg, Gauteng",
        icon: "🚗",
        distance: "45 km",
        waitTime: "5 min",
        basePrice: 15,
        status: "open"
    },
    {
        id: 3,
        name: "N12 Witbank",
        location: "Witbank, Mpumalanga",
        icon: "🏔️",
        distance: "78 km",
        waitTime: "3 min",
        basePrice: 12,
        status: "open"
    },
    {
        id: 4,
        name: "N2 King Shaka",
        location: "Durban, KZN",
        icon: "🌊",
        distance: "23 km",
        waitTime: "1 min",
        basePrice: 8,
        status: "open"
    },
    {
        id: 5,
        name: "N1 Bloemfontein",
        location: "Bloemfontein, Free State",
        icon: "🌾",
        distance: "156 km",
        waitTime: "4 min",
        basePrice: 18,
        status: "open"
    },
    {
        id: 6,
        name: "N4 Rustenburg",
        location: "Rustenburg, North West",
        icon: "⛰️",
        distance: "89 km",
        waitTime: "6 min",
        basePrice: 14,
        status: "busy"
    },
    {
        id: 7,
        name: "N7 Cape Town",
        location: "Cape Town, Western Cape",
        icon: "🏖️",
        distance: "34 km",
        waitTime: "2 min",
        basePrice: 10,
        status: "open"
    },
    {
        id: 8,
        name: "N9 George",
        location: "George, Western Cape",
        icon: "🌲",
        distance: "67 km",
        waitTime: "3 min",
        basePrice: 13,
        status: "open"
    }
];

// ==================== STATE ====================
let currentSlide = 0;
let selectedTollgate = null;
let selectedVehicle = 'car';
let selectedMethod = 'card';
let vehiclePrices = {
    motorcycle: 0,
    car: 1,
    truck: 2.5,
    bus: 2
};
let serviceFee = 1.50;
let paymentHistory = [];

// ==================== ONBOARDING ====================
document.addEventListener('DOMContentLoaded', () => {
    checkOnboarding();
    loadStats();
    loadHistory();
});

function checkOnboarding() {
    const hasSeenOnboarding = localStorage.getItem('toollgateOnboarding');
    
    if (hasSeenOnboarding === 'true') {
        document.getElementById('onboardingContainer').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
    } else {
        document.getElementById('onboardingContainer').style.display = 'flex';
        document.getElementById('mainApp').style.display = 'none';
    }
    
    renderTollgates();
}

function nextSlide() {
    const slides = document.querySelectorAll('.slide');
    slides[currentSlide].classList.remove('active');
    
    currentSlide = (currentSlide + 1) % slides.length;
    
    slides[currentSlide].classList.add('active');
    updateIndicators();
}

function prevSlide() {
    const slides = document.querySelectorAll('.slide');
    slides[currentSlide].classList.remove('active');
    
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    
    slides[currentSlide].classList.add('active');
    updateIndicators();
}

function updateIndicators() {
    const indicators = document.querySelectorAll('.indicator');
    indicators.forEach((ind, index) => {
        ind.classList.toggle('active', index === currentSlide);
    });
}

function completeOnboarding() {
    localStorage.setItem('toollgateOnboarding', 'true');
    
    document.getElementById('onboardingContainer').style.opacity = '0';
    document.getElementById('onboardingContainer').style.transition = 'opacity 0.5s';
    
    setTimeout(() => {
        document.getElementById('onboardingContainer').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        document.getElementById('mainApp').style.opacity = '0';
        document.getElementById('mainApp').style.transition = 'opacity 0.5s';
        
        setTimeout(() => {
            document.getElementById('mainApp').style.opacity = '1';
        }, 50);
    }, 500);
}

// ==================== TOLLGATES ====================
function renderTollgates(filter = '') {
    const grid = document.getElementById('tollgatesGrid');
    const filtered = tollgates.filter(t => 
        t.name.toLowerCase().includes(filter.toLowerCase()) ||
        t.location.toLowerCase().includes(filter.toLowerCase())
    );
    
    grid.innerHTML = filtered.map(tollgate => `
        <div class="tollgate-card" onclick="openPaymentModal(${tollgate.id})">
            <div class="tollgate-header">
                <div class="tollgate-icon">${tollgate.icon}</div>
                <div class="tollgate-info">
                    <h3>${tollgate.name}</h3>
                    <p><i class="fas fa-map-marker-alt"></i> ${tollgate.location}</p>
                </div>
            </div>
            
            <div class="tollgate-details">
                <div class="detail-item">
                    <i class="fas fa-route"></i>
                    <span>Distance</span>
                    <strong>${tollgate.distance}</strong>
                </div>
                <div class="detail-item">
                    <i class="fas fa-clock"></i>
                    <span>Wait Time</span>
                    <strong>${tollgate.waitTime}</strong>
                </div>
            </div>
            
            <div class="tollgate-footer">
                <div class="tollgate-price">
                    <span>From</span> R${tollgate.basePrice}
                </div>
                <button class="select-btn">
                    Select <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function searchTollgates() {
    const query = document.getElementById('searchInput').value;
    renderTollgates(query);
}

// ==================== PAYMENT MODAL ====================
function openPaymentModal(tollgateId) {
    selectedTollgate = tollgates.find(t => t.id === tollgateId);
    
    document.getElementById('modalTollgateName').textContent = selectedTollgate.name;
    document.getElementById('modalTollgateLocation').textContent = selectedTollgate.location;
    document.getElementById('modalTollgateIcon').innerHTML = selectedTollgate.icon;
    
    updatePaymentSummary();
    
    document.getElementById('paymentModal').classList.add('active');
}

function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
    selectedTollgate = null;
}

// Vehicle Selection
document.querySelectorAll('.vehicle-option').forEach(option => {
    option.addEventListener('click', () => {
        document.querySelectorAll('.vehicle-option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        selectedVehicle = option.dataset.type;
        updatePaymentSummary();
    });
});

// Payment Method Selection
document.querySelectorAll('.method-option').forEach(option => {
    option.addEventListener('click', () => {
        document.querySelectorAll('.method-option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        selectedMethod = option.dataset.method;
    });
});

function updatePaymentSummary() {
    if (!selectedTollgate) return;
    
    const vehicleMultiplier = vehiclePrices[selectedVehicle];
    const tollFee = selectedTollgate.basePrice * vehicleMultiplier;
    const total = tollFee + serviceFee;
    
    document.getElementById('tollFee').textContent = `R${tollFee.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `R${total.toFixed(2)}`;
    document.getElementById('payAmount').textContent = `R${total.toFixed(2)}`;
}

// ==================== PAYMENT PROCESSING ====================
function processPayment() {
    // Store tollgate and selection data before closing modal
    const tollgateData = {
        tollgate: selectedTollgate,
        vehicle: selectedVehicle,
        method: selectedMethod
    };
    
    // Close payment modal
    closePaymentModal();

    // Show payment animation with stored data
    showPaymentAnimation(tollgateData);
}

function showPaymentAnimation(tollgateData) {
    const animation = document.getElementById('paymentAnimation');
    const progressBar = document.getElementById('animProgress');
    const scenes = document.querySelectorAll('.scene');

    animation.classList.add('active');

    // Scene 1: Vehicle approaching (0-40%)
    scenes[0].classList.add('active');
    progressBar.style.width = '33%';

    // Scene 2: Payment processing (1.5s - 66%)
    setTimeout(() => {
        scenes[0].classList.remove('active');
        scenes[1].classList.add('active');
        progressBar.style.width = '66%';
    }, 1500);

    // Scene 3: Success (3s - 100%)
    setTimeout(() => {
        scenes[1].classList.remove('active');
        scenes[2].classList.add('active');
        progressBar.style.width = '100%';

        // Open barrier
        setTimeout(() => {
            document.querySelector('.barrier').classList.add('barrier-open');
        }, 500);
    }, 3000);

    // Show success modal with receipt after animation completes (4.5s)
    setTimeout(() => {
        animation.classList.remove('active');

        // Reset scenes for next time
        scenes.forEach(scene => scene.classList.remove('active'));
        const barrier = document.querySelector('.barrier');
        if (barrier) barrier.classList.remove('barrier-open');
        progressBar.style.width = '0%';

        // Show success modal with receipt using stored data
        showSuccessWithReceipt(tollgateData);
    }, 4500);
}

function showSuccessWithReceipt(tollgateData) {
    const vehicleMultiplier = vehiclePrices[tollgateData.vehicle];
    const tollFee = tollgateData.tollgate.basePrice * vehicleMultiplier;
    const total = tollFee + serviceFee;

    // Create payment record
    const payment = {
        id: Date.now(),
        tollgate: tollgateData.tollgate.name,
        location: tollgateData.tollgate.location,
        vehicle: tollgateData.vehicle,
        method: tollgateData.method,
        amount: total,
        date: new Date().toISOString(),
        receiptNumber: 'TOL-' + Date.now()
    };

    // Save to history
    paymentHistory.unshift(payment);
    localStorage.setItem('toollgateHistory', JSON.stringify(paymentHistory));

    // Update stats
    updateStats();

    // Show success modal with enhanced receipt
    const successMessage = document.getElementById('successMessage');
    const receiptDetails = document.getElementById('receiptDetails');
    const successModal = document.getElementById('successModal');
    
    if (successMessage && receiptDetails && successModal) {
        successMessage.innerHTML = `
            <i class="fas fa-check-circle" style="color: var(--success); font-size: 1.5rem; margin-right: 0.5rem;"></i>
            ${payment.tollgate} pass is ready!
        `;
        
        receiptDetails.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 2px dashed rgba(255,255,255,0.2);">
                <i class="fas fa-receipt" style="color: var(--primary-light); font-size: 1.5rem;"></i>
                <div>
                    <div style="font-size: 0.85rem; color: var(--gray);">Receipt Number</div>
                    <div style="font-weight: 700; color: var(--light);">${payment.receiptNumber}</div>
                </div>
            </div>
            <div style="display: grid; gap: 0.8rem;">
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--gray);"><i class="fas fa-road" aria-hidden="true"></i> Tollgate</span>
                    <span style="color: var(--light); font-weight: 600;">${payment.tollgate}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--gray);"><i class="fas fa-map-marker-alt" aria-hidden="true"></i> Location</span>
                    <span style="color: var(--light); font-weight: 600;">${payment.location}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--gray);"><i class="fas fa-car" aria-hidden="true"></i> Vehicle</span>
                    <span style="color: var(--light); font-weight: 600;">${payment.vehicle.charAt(0).toUpperCase() + payment.vehicle.slice(1)}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--gray);"><i class="fas fa-credit-card" aria-hidden="true"></i> Payment Method</span>
                    <span style="color: var(--light); font-weight: 600;">${payment.method.charAt(0).toUpperCase() + payment.method.slice(1)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding-top: 0.8rem; border-top: 2px solid rgba(255,255,255,0.1);">
                    <span style="color: var(--light); font-weight: 700;"><i class="fas fa-tag" aria-hidden="true"></i> Total Paid</span>
                    <span style="color: var(--success); font-weight: 900; font-size: 1.3rem;">R${total.toFixed(2)}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding-top: 0.8rem; border-top: 1px dashed rgba(255,255,255,0.1);">
                    <span style="color: var(--gray); font-size: 0.9rem;"><i class="fas fa-calendar-alt" aria-hidden="true"></i> Date</span>
                    <span style="color: var(--gray); font-size: 0.9rem;">${new Date(payment.date).toLocaleString('en-ZA')}</span>
                </div>
            </div>
        `;

        // Show modal with smooth animation
        successModal.classList.add('active');
        successModal.style.display = 'flex';
        successModal.style.alignItems = 'center';
        successModal.style.justifyContent = 'center';
        
        // Add entrance animation
        const modalContent = successModal.querySelector('.modal-content');
        if (modalContent) {
            modalContent.style.animation = 'slideUp 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
        }
        
        console.log('✓ Receipt modal displayed for:', payment.tollgate);
    } else {
        console.error('✗ Receipt modal elements not found!');
    }
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('active');
}

function downloadReceipt() {
    const payment = paymentHistory[0];
    const receiptContent = `
=====================================
         TOOLLGATE RECEIPT
=====================================

Receipt Number: ${payment.receiptNumber}
Tollgate: ${payment.tollgate}
Location: ${payment.location}
Vehicle Type: ${payment.vehicle.charAt(0).toUpperCase() + payment.vehicle.slice(1)}
Payment Method: ${payment.method.charAt(0).toUpperCase() + payment.method.slice(1)}

-------------------------------------
Amount Paid: R${payment.amount.toFixed(2)}
-------------------------------------

Date: ${new Date(payment.date).toLocaleString()}

=====================================
    Thank you for using Toollgate!
         Safe travels! 🛣️
=====================================
    `;
    
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Toollgate-Receipt-${payment.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// ==================== HISTORY ====================
function showHistory() {
    const list = document.getElementById('historyList');
    
    if (paymentHistory.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--gray); padding: 2rem;">No payment history yet</p>';
    } else {
        list.innerHTML = paymentHistory.map(payment => `
            <div class="history-item">
                <div class="history-item-info">
                    <h4>${payment.tollgate}</h4>
                    <p>${new Date(payment.date).toLocaleDateString()} • ${payment.vehicle}</p>
                </div>
                <div class="history-item-amount">R${payment.amount.toFixed(2)}</div>
            </div>
        `).join('');
    }
    
    document.getElementById('historyModal').classList.add('active');
}

function closeHistory() {
    document.getElementById('historyModal').classList.remove('active');
}

function loadHistory() {
    const saved = localStorage.getItem('toollgateHistory');
    if (saved) {
        paymentHistory = JSON.parse(saved);
    }
}

// ==================== STATS ====================
function loadStats() {
    const savedStats = localStorage.getItem('toollgateStats');
    if (savedStats) {
        const stats = JSON.parse(savedStats);
        document.getElementById('totalTrips').textContent = stats.trips || 0;
        document.getElementById('totalSpent').textContent = `R${stats.spent || 0}`;
    }
}

function updateStats() {
    const trips = paymentHistory.length;
    const spent = paymentHistory.reduce((sum, p) => sum + p.amount, 0);
    
    localStorage.setItem('toollgateStats', JSON.stringify({ trips, spent }));
    
    document.getElementById('totalTrips').textContent = trips;
    document.getElementById('totalSpent').textContent = `R${spent.toFixed(2)}`;
}

// Toggle Profile
function toggleProfile() {
    alert('Profile features coming soon! 🚀');
}
