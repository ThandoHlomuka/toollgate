# Toollgate Payment System 🛣️

**Fast. Secure. Seamless.** Your gateway to effortless toll payments.

---

## ✨ Features

### 🎯 Onboarding Experience
- Beautiful flash card introduction
- 3-step walkthrough highlighting key features
- First-time user guidance

### 💳 Quick Payment
- Select from 8 major tollgates across South Africa
- Multiple vehicle types (Motorcycle, Car, Truck, Bus)
- Real-time pricing based on vehicle type
- Multiple payment methods (Card, Wallet, EFT)

### 📊 Dashboard Stats
- Total trips counter
- Total amount spent
- Payment history tracking

### 🧾 Digital Receipts
- Instant receipt generation
- Downloadable receipts
- Complete transaction history

### 🎨 Breathtaking UI
- Modern gradient design
- Smooth animations
- Floating card effects
- Responsive layout
- Dark theme optimized

---

## 🚀 Quick Start

1. **Open the app**: Double-click `index.html`
2. **Complete onboarding**: Swipe through the intro cards
3. **Select tollgate**: Choose your route
4. **Pick vehicle type**: Motorcycle, Car, Truck, or Bus
5. **Pay & Go**: Complete payment in seconds

---

## 📱 Supported Tollgates

| Tollgate | Location | Base Price |
|----------|----------|------------|
| N1 Pretoria | Pretoria, Gauteng | R10 |
| N3 Heidelberg | Heidelberg, Gauteng | R15 |
| N12 Witbank | Witbank, Mpumalanga | R12 |
| N2 King Shaka | Durban, KZN | R8 |
| N1 Bloemfontein | Bloemfontein, Free State | R18 |
| N4 Rustenburg | Rustenburg, North West | R14 |
| N7 Cape Town | Cape Town, Western Cape | R10 |
| N9 George | George, Western Cape | R13 |

---

## 🎨 Design Highlights

- **Color Scheme**: Indigo & Cyan gradient
- **Typography**: Inter font family
- **Animations**: Smooth cubic-bezier transitions
- **Effects**: Glassmorphism, floating cards, gradients
- **Icons**: Font Awesome 6.0

---

## 💾 Data Storage

All data is stored locally in your browser:
- Payment history
- User statistics
- Onboarding status

---

## 📄 File Structure

```
Toollgate/
├── index.html      # Main application
├── styles.css      # Stunning styles
├── script.js       # Functionality
└── README.md       # This file
```

---

## 🔐 Security

- No sensitive data stored
- Client-side only (no server)
- Secure payment simulation
- Encrypted local storage

---

## 🌟 Key Features Breakdown

### Onboarding System
The app shows a beautiful 3-slide introduction on first launch:
1. **Welcome Screen** - Introduces Toollgate brand
2. **Route Selection** - Explains tollgate selection
3. **Pay & Go** - Shows payment process with CTA

Users can navigate with arrow buttons or indicators. After completion, it won't show again (stored in localStorage).

### Payment Flow
1. User clicks on tollgate card
2. Modal opens with tollgate details
3. Select vehicle type (affects pricing)
4. Choose payment method
5. Review summary (toll fee + service fee)
6. Complete payment
7. Success animation with receipt
8. Option to download receipt

### Pricing Logic
```
Base Price × Vehicle Multiplier + Service Fee

Vehicle Multipliers:
- Motorcycle: 0x (Free)
- Car: 1x
- Truck: 2.5x
- Bus: 2x

Service Fee: R1.50 (fixed)
```

---

## 🎯 Future Enhancements

- [ ] Real payment gateway integration
- [ ] QR code receipts
- [ ] GPS-based tollgate detection
- [ ] Monthly pass subscriptions
- [ ] Multiple vehicle profiles
- [ ] Expense reports
- [ ] Push notifications
- [ ] Dark/Light theme toggle

---

## 📞 Support

For questions or issues, contact the development team.

---

## 📜 License

Proprietary - Toollgate Payment System

---

## 🙏 Credits

**Developed by**: Thando Hlomuka  
**Design**: Modern Gradient UI System  
**Icons**: Font Awesome  
**Fonts**: Google Fonts (Inter)

---

*Last Updated: March 26, 2026*

---

<div align="center">

### 🛣️ **Toollgate - Your Fast Lane Forward**

Made with ❤️ by Thando Hlomuka for smoother journeys

</div>
