// Service Worker Registration with Auto-Update
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✓ ServiceWorker registered:', registration.scope);
        
        // Check for updates periodically
        setInterval(() => {
          registration.update().then(() => {
            console.log('[Service Worker] Checking for updates...');
          });
        }, 60000); // Check every minute
        
        // Listen for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          console.log('[Service Worker] New version found!');
          
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker installed, ask user to reload
              if (confirm('🔄 New version available! Reload to get the latest features?')) {
                window.location.reload();
              }
            }
          });
        });
      })
      .catch((error) => {
        console.log('✗ ServiceWorker registration failed:', error);
      });
  });
}

// Tollgate Data
const tollgates = [
    { id: 1, name: "N1 Pretoria Toll", location: "Pretoria, Gauteng", icon: "🛣️", distance: "12 km", waitTime: "2 min", basePrice: 10, status: "open" },
    { id: 2, name: "N3 Heidelberg", location: "Heidelberg, Gauteng", icon: "🚗", distance: "45 km", waitTime: "5 min", basePrice: 15, status: "open" },
    { id: 3, name: "N12 Witbank", location: "Witbank, Mpumalanga", icon: "🏔️", distance: "78 km", waitTime: "3 min", basePrice: 12, status: "open" },
    { id: 4, name: "N2 King Shaka", location: "Durban, KZN", icon: "🌊", distance: "23 km", waitTime: "1 min", basePrice: 8, status: "open" },
    { id: 5, name: "N1 Bloemfontein", location: "Bloemfontein, Free State", icon: "🌾", distance: "156 km", waitTime: "4 min", basePrice: 18, status: "open" },
    { id: 6, name: "N4 Rustenburg", location: "Rustenburg, North West", icon: "⛰️", distance: "89 km", waitTime: "6 min", basePrice: 14, status: "busy" },
    { id: 7, name: "N7 Cape Town", location: "Cape Town, Western Cape", icon: "🏖️", distance: "34 km", waitTime: "2 min", basePrice: 10, status: "open" },
    { id: 8, name: "N9 George", location: "George, Western Cape", icon: "🌲", distance: "67 km", waitTime: "3 min", basePrice: 13, status: "open" }
];

// State
let currentSlide = 0;
let selectedTollgate = null;
let selectedVehicle = 'car';
let selectedMethod = 'card';
let paymentHistory = [];

// Vehicle pricing (multipliers applied to base tollgate price)
const vehiclePrices = { 
    motorcycle: 0,    // Free
    car: 1,           // Base price (1x)
    truck: 2.5,       // 2.5x base price
    bus: 2            // 2x base price
};
const serviceFee = 1.50; // Fixed service fee

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkOnboarding();
    loadStats();
    loadHistory();
    renderTollgates();
});

// Onboarding
function checkOnboarding() {
    const hasSeen = localStorage.getItem('toollgateOnboarding');
    if (hasSeen === 'true') {
        document.getElementById('onboardingContainer').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
    }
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
    document.querySelectorAll('.indicator').forEach((ind, i) => {
        ind.classList.toggle('active', i === currentSlide);
    });
}

function completeOnboarding() {
    localStorage.setItem('toollgateOnboarding', 'true');
    document.getElementById('onboardingContainer').style.transition = 'opacity 0.5s';
    document.getElementById('onboardingContainer').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('onboardingContainer').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        document.getElementById('mainApp').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('mainApp').style.opacity = '1';
        }, 50);
    }, 500);
}

// Tollgates
function renderTollgates(filter = '') {
    const grid = document.getElementById('tollgatesGrid');
    if (!grid) return;
    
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
                <div class="tollgate-price"><span>From</span> R${tollgate.basePrice}</div>
                <button class="select-btn">Select <i class="fas fa-arrow-right"></i></button>
            </div>
        </div>
    `).join('');
}

function searchTollgates() {
    const query = document.getElementById('searchInput').value;
    renderTollgates(query);
}

// Payment Modal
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
}

// Vehicle selection
document.querySelectorAll('.vehicle-option').forEach(option => {
    option.addEventListener('click', () => {
        document.querySelectorAll('.vehicle-option').forEach(o => o.classList.remove('active'));
        option.classList.add('active');
        selectedVehicle = option.dataset.type;
        updatePaymentSummary();
    });
});

// Payment method selection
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
    
    // Update vehicle price display
    document.querySelectorAll('.vehicle-option').forEach(opt => {
        const type = opt.dataset.type;
        const priceEl = opt.querySelector('.price');
        if (priceEl) {
            const multiplier = vehiclePrices[type];
            const price = selectedTollgate.basePrice * multiplier;
            if (type === 'motorcycle') {
                priceEl.textContent = 'Free';
            } else if (type === 'car') {
                priceEl.textContent = `R${selectedTollgate.basePrice}`;
            } else {
                priceEl.textContent = `R${price.toFixed(2)}`;
            }
        }
    });
}

// PAYMENT PROCESSING
function processPayment() {
    console.log('💳 Payment initiated for:', selectedTollgate?.name);
    
    // Store data before closing modal
    const tollgateData = {
        tollgate: selectedTollgate,
        vehicle: selectedVehicle,
        method: selectedMethod
    };
    
    closePaymentModal();
    showPaymentAnimation(tollgateData);
}

function showPaymentAnimation(tollgateData) {
    const animation = document.getElementById('paymentAnimation');
    const progressBar = document.getElementById('animProgress');
    const scenes = document.querySelectorAll('.scene');

    if (!animation || !progressBar || !scenes.length) {
        console.error('❌ Animation elements not found!');
        return;
    }

    // Calculate and log pricing for debugging
    const vehicleMultiplier = vehiclePrices[tollgateData.vehicle];
    const baseToll = tollgateData.tollgate.basePrice;
    const tollFee = baseToll * vehicleMultiplier;
    const finalTotal = tollFee + serviceFee;
    
    console.log('🎬 Starting payment animation...');
    console.log('💰 Pricing Breakdown:');
    console.log('   Base Toll: R' + baseToll.toFixed(2));
    console.log('   Vehicle: ' + tollgateData.vehicle + ' (x' + vehicleMultiplier + ')');
    console.log('   Toll Fee: R' + tollFee.toFixed(2));
    console.log('   Service Fee: R' + serviceFee.toFixed(2));
    console.log('   TOTAL: R' + finalTotal.toFixed(2));
    
    animation.classList.add('active');

    // Scene 1
    scenes[0].classList.add('active');
    progressBar.style.width = '33%';
    console.log('  → Scene 1: Vehicle approaching');

    // Scene 2 (1.5s)
    setTimeout(() => {
        scenes[0].classList.remove('active');
        scenes[1].classList.add('active');
        progressBar.style.width = '66%';
        console.log('  → Scene 2: Payment processing');
    }, 1500);

    // Scene 3 (3s)
    setTimeout(() => {
        scenes[1].classList.remove('active');
        scenes[2].classList.add('active');
        progressBar.style.width = '100%';
        console.log('  → Scene 3: Success');

        setTimeout(() => {
            const barrier = document.querySelector('.barrier');
            if (barrier) {
                barrier.classList.add('barrier-open');
                console.log('  → Barrier opened');
            }
        }, 500);
    }, 3000);

    // Show receipt modal after animation (4.5s)
    setTimeout(() => {
        console.log('  → Animation complete, showing receipt for 5 seconds...');
        animation.classList.remove('active');
        scenes.forEach(scene => scene.classList.remove('active'));
        const barrier = document.querySelector('.barrier');
        if (barrier) barrier.classList.remove('barrier-open');
        progressBar.style.width = '0%';

        showSuccessWithReceipt(tollgateData);
    }, 4500);
}

function showSuccessWithReceipt(tollgateData) {
    console.log('🧾 Generating receipt for:', tollgateData.tollgate?.name);
    
    const vehicleMultiplier = vehiclePrices[tollgateData.vehicle];
    const tollFee = tollgateData.tollgate.basePrice * vehicleMultiplier;
    const total = tollFee + serviceFee;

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

    paymentHistory.unshift(payment);
    localStorage.setItem('toollgateHistory', JSON.stringify(paymentHistory));
    updateStats();

    const successModal = document.getElementById('successModal');
    const successMessage = document.getElementById('successMessage');
    const receiptDetails = document.getElementById('receiptDetails');
    
    if (!successModal) {
        console.error('❌ successModal not found!');
        return;
    }
    
    if (!successMessage || !receiptDetails) {
        console.error('❌ Message or receipt elements not found!');
        return;
    }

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
                <span style="color: var(--gray);"><i class="fas fa-road"></i> Tollgate</span>
                <span style="color: var(--light); font-weight: 600;">${payment.tollgate}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--gray);"><i class="fas fa-map-marker-alt"></i> Location</span>
                <span style="color: var(--light); font-weight: 600;">${payment.location}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--gray);"><i class="fas fa-car"></i> Vehicle</span>
                <span style="color: var(--light); font-weight: 600;">${payment.vehicle.charAt(0).toUpperCase() + payment.vehicle.slice(1)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--gray);"><i class="fas fa-credit-card"></i> Payment Method</span>
                <span style="color: var(--light); font-weight: 600;">${payment.method.charAt(0).toUpperCase() + payment.method.slice(1)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding-top: 0.8rem; border-top: 2px solid rgba(255,255,255,0.1);">
                <span style="color: var(--light); font-weight: 700;"><i class="fas fa-tag"></i> Total Paid</span>
                <span style="color: var(--success); font-weight: 900; font-size: 1.3rem;">R${total.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; padding-top: 0.8rem; border-top: 1px dashed rgba(255,255,255,0.1);">
                <span style="color: var(--gray); font-size: 0.9rem;"><i class="fas fa-calendar-alt"></i> Date</span>
                <span style="color: var(--gray); font-size: 0.9rem;">${new Date(payment.date).toLocaleString('en-ZA')}</span>
            </div>
        </div>
        <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(99, 102, 241, 0.1); border-radius: 10px; text-align: center;">
            <p style="color: var(--gray); font-size: 0.85rem; margin: 0;">
                <i class="fas fa-info-circle"></i> Receipt will auto-close in <span id="countdown">5</span> seconds...
            </p>
        </div>
    `;

    // FORCE SHOW MODAL
    successModal.style.display = 'flex';
    successModal.style.alignItems = 'center';
    successModal.style.justifyContent = 'center';
    successModal.classList.add('active');
    
    // Auto-close after 5 seconds
    let countdown = 5;
    const countdownEl = document.getElementById('countdown');
    const countdownInterval = setInterval(() => {
        countdown--;
        if (countdownEl) countdownEl.textContent = countdown;
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            successModal.classList.remove('active');
            console.log('✅ Receipt auto-closed');
        }
    }, 1000);
    
    setTimeout(() => {
        const isVisible = window.getComputedStyle(successModal).display !== 'none';
        console.log('✅ Modal:', {
            display: window.getComputedStyle(successModal).display,
            hasActive: successModal.classList.contains('active'),
            isVisible: isVisible
        });
        
        if (!isVisible) {
            console.error('❌ Modal still not visible!');
            console.log('Z-index:', window.getComputedStyle(successModal).zIndex);
        } else {
            console.log('✅ Receipt displayed for 5 seconds!');
        }
    }, 100);
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('active');
}

function downloadReceipt() {
    const payment = paymentHistory[0];
    const content = `
=====================================
         TOOLLGATE RECEIPT
=====================================

Receipt: ${payment.receiptNumber}
Tollgate: ${payment.tollgate}
Location: ${payment.location}
Vehicle: ${payment.vehicle.charAt(0).toUpperCase() + payment.vehicle.slice(1)}
Method: ${payment.method.charAt(0).toUpperCase() + payment.method.slice(1)}
Amount: R${payment.amount.toFixed(2)}
Date: ${new Date(payment.date).toLocaleString()}

=====================================
    Thank you for using Toollgate!
=====================================
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt-${payment.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// Receipts
function showReceipts() {
    const list = document.getElementById('receiptsList');
    if (!list) return;
    
    if (paymentHistory.length === 0) {
        list.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--gray);">
                <i class="fas fa-receipt" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.3;"></i>
                <p>No receipts yet</p>
                <p style="font-size: 0.9rem;">Complete a payment to get your first receipt</p>
            </div>
        `;
    } else {
        list.innerHTML = paymentHistory.map(p => `
            <div class="history-item" style="cursor: pointer;" onclick="downloadSpecificReceipt('${p.receiptNumber}')">
                <div class="history-item-info">
                    <h4><i class="fas fa-receipt" style="color: var(--primary-light);"></i> ${p.receiptNumber}</h4>
                    <p>${p.tollgate}</p>
                    <p style="font-size: 0.85rem; color: var(--gray);">${new Date(p.date).toLocaleString('en-ZA')}</p>
                </div>
                <div style="text-align: right;">
                    <div class="history-item-amount">R${p.amount.toFixed(2)}</div>
                    <div style="font-size: 0.75rem; color: var(--gray); margin-top: 0.3rem;">
                        <i class="fas fa-download"></i> Click to download
                    </div>
                </div>
            </div>
        `).join('');
    }
    document.getElementById('receiptsModal').classList.add('active');
}

function closeReceipts() {
    document.getElementById('receiptsModal').classList.remove('active');
}

function downloadSpecificReceipt(receiptNumber) {
    const payment = paymentHistory.find(p => p.receiptNumber === receiptNumber);
    if (!payment) return;
    
    const content = `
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

Date: ${new Date(payment.date).toLocaleString('en-ZA')}

=====================================
    Thank you for using Toollgate!
         Safe travels! 🛣️
=====================================
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Toollgate-Receipt-${payment.receiptNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// History
function showHistory() {
    const list = document.getElementById('historyList');
    if (!list) return;
    
    if (paymentHistory.length === 0) {
        list.innerHTML = '<p style="text-align: center; color: var(--gray); padding: 2rem;">No payment history</p>';
    } else {
        list.innerHTML = paymentHistory.map(p => `
            <div class="history-item">
                <div class="history-item-info">
                    <h4>${p.tollgate}</h4>
                    <p>${new Date(p.date).toLocaleDateString()} • ${p.vehicle}</p>
                </div>
                <div class="history-item-amount">R${p.amount.toFixed(2)}</div>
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
    if (saved) paymentHistory = JSON.parse(saved);
}

// Stats
function loadStats() {
    const stats = JSON.parse(localStorage.getItem('toollgateStats') || '{}');
    document.getElementById('totalTrips').textContent = stats.trips || 0;
    document.getElementById('totalSpent').textContent = `R${stats.spent || 0}`;
}

function updateStats() {
    const trips = paymentHistory.length;
    const spent = paymentHistory.reduce((sum, p) => sum + p.amount, 0);
    localStorage.setItem('toollgateStats', JSON.stringify({ trips, spent }));
    loadStats();
}

function toggleProfile() {
    alert('Profile features coming soon! 🚀');
}