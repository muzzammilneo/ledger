# 💰 Ledger — Personal Finance Tracker

<p align="center">
  <strong>A beautifully crafted, fully offline personal finance app built with React Native & Expo.</strong>
</p>

<p align="center">
  Track income, expenses, and transfers across multiple accounts with rich analytics — all stored locally on your device.
</p>

---

## ✨ Features

### 📊 Dashboard
- **Net Worth Overview** — See your total net worth at a glance with animated number updates
- **Monthly Income & Expense Pills** — Quick green/red indicators for the current month
- **Account Card Carousel** — Horizontally scrollable cards for each account with balances
- **Recent Transactions** — Last 7 transactions with color-coded category icons and amounts

### 💳 Multi-Account Management
- **Multiple Account Types** — Cash, Bank, Savings, Wallet, Credit Card, Investment
- **Custom Icons & Colors** — Personalize each account with 8 colors and 8 icon options
- **Live Preview** — See how your account card looks while creating it
- **Account Detail View** — Tap any account to see its full transaction history
- **Total Balance Hero Card** — Purple gradient card showing total balance, monthly income, and spend

### 📝 Transaction Tracking
- **Three Transaction Types** — Income, Expense, Transfer
- **Custom Numpad** — Large, touch-friendly number input with haptic feedback
- **15 Categories** — 10 expense (Food, Transport, Shopping, etc.) + 5 income (Salary, Freelance, etc.)
- **Automatic Balance Updates** — Adding/editing/deleting a transaction instantly adjusts account balances
- **Transfer Support** — Move money between accounts; source is debited, destination is credited
- **Date Picker** — Backdate or future-date transactions
- **Notes** — Optional notes for every transaction

### 🔍 Smart Filtering
- **Type Filter** — Show only Income, Expense, or Transfer transactions
- **Account Filter** — Multi-select accounts to narrow results
- **Category Filter** — Multi-select categories
- **Date Range** — This Month, Last Month, or All Time
- **Active Filter Badge** — Shows count of active filters on the filter button

### 📈 Analytics & Insights
- **Interactive Donut Chart** — Custom SVG donut chart; tap a slice to highlight it
- **Month Selector** — Navigate through months with animated transitions
- **Category Breakdown** — Ranked list with animated percentage bars and transaction counts
- **Income vs. Expense Summary** — Side-by-side cards with net calculation
- **Smart Insight Card** — AI-style insight highlighting your top spending category

### 🎨 Polish & UX
- **Haptic Feedback** — Tactile response on button presses and numpad taps
- **Animated Transitions** — Reanimated-powered scale animations on cards, fade transitions on month changes
- **Skeleton Loaders** — Pulsing placeholder UI during initial load
- **Empty States** — Helpful illustrations and CTAs when no data exists
- **Delete Confirmations** — Alert dialogs with transaction count warnings before account deletion
- **Accessibility Labels** — All interactive elements have descriptive labels

---

## 🛠 Tech Stack

| Technology | Purpose |
|---|---|
| [Expo](https://expo.dev/) (SDK 55) | React Native framework & tooling |
| [expo-router](https://docs.expo.dev/router/introduction/) | File-based navigation |
| [Zustand](https://zustand-demo.pmnd.rs/) | Lightweight state management |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Persistent local storage |
| [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) | Smooth 60fps animations |
| [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) | Touch gesture support |
| [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) | Tactile feedback |
| [React Native SVG](https://github.com/software-mansion/react-native-svg) | Custom donut chart rendering |
| [@shopify/flash-list](https://shopify.github.io/flash-list/) | High-performance lists |
| [dayjs](https://day.js.org/) | Lightweight date manipulation |
| [react-hook-form](https://react-hook-form.com/) + [zod](https://zod.dev/) | Form validation |
| [@expo/vector-icons](https://docs.expo.dev/guides/icons/) | MaterialCommunityIcons & Ionicons |
| [@react-native-community/datetimepicker](https://github.com/react-native-datetimepicker/datetimepicker) | Native date picker |

---

## 📁 Project Structure

```
Ledger/
├── app/                          # Screens (file-based routing)
│   ├── _layout.tsx               # Root stack navigator (tabs + modals)
│   ├── (tabs)/                   # Tab screens
│   │   ├── _layout.tsx           # Bottom tab bar with center FAB
│   │   ├── index.tsx             # 🏠 Home / Dashboard
│   │   ├── transactions.tsx      # 📝 All Transactions + Filters
│   │   ├── accounts.tsx          # 💳 Accounts List
│   │   ├── analytics.tsx         # 📈 Charts & Insights
│   │   └── fab.tsx               # Placeholder for center FAB tab
│   ├── modals/
│   │   ├── add-transaction.tsx   # ➕ Add Transaction modal
│   │   └── add-account.tsx       # ➕ Add Account modal
│   └── account/
│       └── [id].tsx              # 📋 Account Detail (dynamic route)
│
├── components/                   # Reusable components
│   ├── ui/                       # Design system primitives
│   │   ├── AmountText.tsx        # Color-coded currency display
│   │   ├── Card.tsx              # Pressable card with scale animation
│   │   ├── Button.tsx            # Multi-variant button with haptics
│   │   ├── Badge.tsx             # Category pill (icon + label)
│   │   ├── ScreenHeader.tsx      # Screen title with safe area
│   │   ├── EmptyState.tsx        # No-data placeholder with CTA
│   │   └── Skeleton.tsx          # Animated loading skeletons
│   ├── home/                     # Dashboard-specific components
│   │   ├── NetWorthHeader.tsx    # Total net worth + income/expense pills
│   │   ├── AccountCardScroll.tsx # Horizontal account card carousel
│   │   └── RecentTransactions.tsx# Last 7 transactions list
│   ├── transactions/             # Transaction-related components
│   │   ├── TransactionItem.tsx   # Single transaction row
│   │   └── TransactionFilters.tsx# Filter modal (type, account, date, category)
│   └── analytics/                # Analytics-specific components
│       ├── MonthSelector.tsx     # Month navigation with fade animation
│       ├── SpendingDonut.tsx     # Interactive SVG donut chart
│       └── CategoryBreakdown.tsx # Ranked category list with % bars
│
├── store/                        # State management
│   ├── useAccountStore.ts        # Account CRUD + balance tracking
│   └── useTransactionStore.ts    # Transaction CRUD + auto-balance updates
│
├── types/                        # TypeScript type definitions
│   └── index.ts                  # Account, Transaction, Category types
│
├── constants/                    # App-wide constants
│   ├── theme.ts                  # Colors, fonts, spacing, shadows, radii
│   └── categories.ts             # Expense & income categories with icons
│
├── utils/                        # Helper functions
│   ├── formatCurrency.ts         # Locale-aware currency formatting (USD)
│   ├── groupTransactions.ts      # Group by date (Today, Yesterday, etc.)
│   └── calculateBalances.ts      # Balance recalculation for integrity
│
├── assets/                       # App icons and splash screen
├── app.json                      # Expo configuration
├── babel.config.js               # Babel with Reanimated plugin
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or later)
- [Expo Go](https://expo.dev/go) app on your iOS or Android device

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Ledger

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running the App

1. **On a physical device**: Scan the QR code in the terminal with the **Expo Go** app
2. **On iOS Simulator**: Press `i` in the terminal
3. **On Android Emulator**: Press `a` in the terminal

---

## 🎨 Design System

### Color Palette

| Token | Color | Usage |
|-------|-------|-------|
| `primary` | `#5C6BC0` 🟣 | Indigo accent, buttons, active states |
| `income` | `#2ECC71` 🟢 | Income amounts, positive indicators |
| `expense` | `#E74C3C` 🔴 | Expense amounts, negative indicators |
| `transfer` | `#3498DB` 🔵 | Transfer amounts |
| `background` | `#F7F8FA` | Screen backgrounds |
| `surface` | `#FFFFFF` | Cards, modals |
| `text` | `#1A1D2E` | Primary text |
| `textSecondary` | `#6B7280` | Secondary/muted text |

### Typography Scale

| Size | Value | Usage |
|------|-------|-------|
| `xs` | 11px | Labels, badges |
| `sm` | 13px | Subtitles, metadata |
| `base` | 15px | Body text |
| `lg` | 17px | Section titles |
| `xl` | 20px | Screen titles |
| `2xl` | 24px | Large amounts |
| `3xl` | 30px | Hero amounts |
| `4xl` | 38px | Net worth display |

### Spacing Scale

`4 → 8 → 12 → 16 → 20 → 24 → 32 → 40 → 48`

---

## 🔄 State Management Architecture

The app uses **Zustand** with **AsyncStorage** persistence for a fully offline experience.

### Account Store (`useAccountStore`)
```
State:     accounts: Account[]
Actions:   addAccount, updateAccount, deleteAccount, getAccountById
Computed:  totalNetWorth()
Internal:  updateAccountBalance(id, delta) — called by transaction store
```

### Transaction Store (`useTransactionStore`)
```
State:     transactions: Transaction[]
Actions:   addTransaction, updateTransaction, deleteTransaction

After each mutation, account balances are automatically updated:
  • income  → add amount to fromAccount
  • expense → subtract amount from fromAccount
  • transfer → subtract from source, add to destination

Selectors:
  • getTransactionsByAccount(accountId)
  • getTransactionsByMonth(year, month)
  • getTransactionsByType(type)
  • getTotalByCategory(month, year)
  • getMonthlyIncome(month, year)
  • getMonthlyExpense(month, year)
```

---

## 📱 Screen Overview

### 🏠 Home (Dashboard)
The main landing screen showing your financial overview at a glance. Features the Ledger branding, total net worth with growth indicator, horizontally scrollable account cards (first card highlighted in indigo), and the 7 most recent transactions.

### 📝 Transactions
A chronological list of all transactions grouped by date (Today, Yesterday, formatted dates). Includes a filter button with active filter count badge that opens a full-screen filter modal supporting type, date range, account, and category filtering.

### 💳 Accounts
Displays a purple hero card with total balance and monthly income/spend breakdown. Below it, a portfolio-style list of all accounts with balances and trend indicators. Tap an account to view its detail screen with full transaction history. Long-press to delete with confirmation.

### 📈 Analytics
Month-by-month spending analysis with an interactive SVG donut chart. Tap any slice to see the category name and amount. Below the chart, a ranked breakdown shows each category with its percentage, animated width bar, and transaction count. Includes a "Smart Insight" card with spending advice.

### ➕ Add Transaction (Modal)
Full-featured transaction entry form with a large amount display, custom 3×4 numpad with haptics, Income/Expense/Transfer segmented control, category grid picker, account selector pills, date picker, and optional note field.

### ➕ Add Account (Modal)
Account creation form with a live preview card that updates in real-time as you type. Includes name input, account type chips, starting balance, icon picker (horizontal scroll), and color picker (8 preset colors).

---

## ⚙️ Key Implementation Details

### Automatic Balance Reconciliation
When a transaction is added, edited, or deleted, the corresponding account balance(s) are immediately updated:
- **Add**: Apply the balance effect (income adds, expense subtracts, transfer moves)
- **Edit**: Reverse the old effect, then apply the new one
- **Delete**: Reverse the balance effect before removing

### Custom Donut Chart
Built with `react-native-svg` rather than a charting library for full control. Uses polar-to-cartesian math to draw arc paths. Supports tap-to-select with opacity transitions.

### Offline-First
All data is persisted to `AsyncStorage` via Zustand's persist middleware. The app requires zero network connectivity and works completely offline.

---

## 📋 QA Checklist

- [x] All account balances update correctly after add/edit/delete of transactions
- [x] Transfer correctly debits source and credits destination account
- [x] Deleting a transaction reverses its balance effect
- [x] Editing a transaction correctly adjusts balance delta
- [x] Month selector in analytics correctly filters data
- [x] Empty states appear when no data exists
- [x] Forms validate and show clear error messages
- [x] App works fully offline (AsyncStorage, no network dependency)
- [x] TypeScript compiles with zero errors
- [x] Test on both iOS and Android (Expo Go)

---

## 📄 License

MIT

---

<p align="center">
  Built with ❤️ using React Native & Expo
</p>
