Task 0.1 — Initialize Project

Create a new Expo project using:
  expo create FinanceTracker --template blank-typescript
Install dependencies:
  - expo-router (file-based navigation)
  - @shopify/flash-list (performant lists)
  - react-native-mmkv (fast local storage)
  - zustand (state management)
  - react-native-reanimated
  - react-native-gesture-handler
  - expo-haptics
  - @expo/vector-icons
  - react-native-svg
  - victory-native (charts)
  - dayjs (date utility)
  - react-hook-form + zod (form validation)
  - expo-status-bar
  - react-native-safe-area-context
  - react-native-screens


Task 0.2 — Project Structure

Set up the following folder structure:

app/
  (tabs)/
    index.tsx          ← Home/Dashboard
    transactions.tsx   ← All Transactions
    accounts.tsx       ← Accounts
    analytics.tsx      ← Reports & Charts
  _layout.tsx          ← Root layout
  modals/
    add-transaction.tsx
    add-account.tsx

components/
  ui/
    Card.tsx
    Button.tsx
    Badge.tsx
    AmountText.tsx
    ScreenHeader.tsx
    EmptyState.tsx
  home/
    NetWorthHeader.tsx
    AccountCardScroll.tsx
    RecentTransactions.tsx
  transactions/
    TransactionItem.tsx
    TransactionFilters.tsx
  accounts/
    AccountCard.tsx
    AccountForm.tsx
  analytics/
    SpendingDonut.tsx
    CategoryBreakdown.tsx
    MonthSelector.tsx

store/
  useAccountStore.ts
  useTransactionStore.ts

types/
  index.ts

constants/
  categories.ts
  theme.ts

utils/
  formatCurrency.ts
  groupTransactions.ts
  calculateBalances.ts

PHASE 1: Types & Constants
Task 1.1 — Define TypeScript Types (types/index.ts)

Define the following types:

type AccountType = 'cash' | 'bank' | 'savings' | 'wallet' | 'credit' | 'investment'

type Account = {
  id: string
  name: string
  type: AccountType
  balance: number
  color: string        // hex color
  icon: string         // icon name from @expo/vector-icons
  createdAt: string    // ISO date string
}

type TransactionType = 'income' | 'expense' | 'transfer'

type CategoryId = string  // e.g. 'food', 'transport', 'salary'

type Transaction = {
  id: string
  type: TransactionType
  amount: number
  categoryId: CategoryId       // null if transfer
  fromAccountId: string
  toAccountId: string | null   // only for transfers
  note: string
  date: string                 // ISO date string
  createdAt: string
}
```

**Task 1.2 — Theme Constants** (`constants/theme.ts`)
```
Define a theme object with:

Colors:
  background: '#F7F8FA'
  surface: '#FFFFFF'
  primary: '#5C6BC0'       ← indigo accent
  income: '#2ECC71'        ← green
  expense: '#E74C3C'       ← red
  transfer: '#3498DB'      ← blue
  text: '#1A1D2E'
  textSecondary: '#6B7280'
  border: '#E5E7EB'
  shadow: 'rgba(0,0,0,0.06)'

Typography:
  fontFamily: 'DMSans' (load via expo-font)
  sizes: xs(11), sm(13), base(15), lg(17), xl(20), 2xl(24), 3xl(30), 4xl(38)
  weights: regular(400), medium(500), semibold(600), bold(700)

Spacing: 4, 8, 12, 16, 20, 24, 32, 40, 48

Border radius: sm(8), md(12), lg(16), xl(24), full(999)

Shadows:
  card: { shadowColor, shadowOffset, shadowOpacity, shadowRadius, elevation }
```

**Task 1.3 — Category Constants** (`constants/categories.ts`)
```
Define an array of categories, each with:
  id, label, icon (MaterialCommunityIcons name), color

Expense categories:
  food (#FF6B6B), transport (#4ECDC4), shopping (#45B7D1),
  health (#96CEB4), entertainment (#FFEAA7), education (#DDA0DD),
  bills (#F0A500), personal (#FF8B94), other (#B0BEC5)

Income categories:
  salary (#2ECC71), freelance (#00BCD4), investment (#9C27B0),
  gift (#FF4081), other_income (#78909C)
```

---

## PHASE 2: State Management

**Task 2.1 — Account Store** (`store/useAccountStore.ts`)
```
Create a Zustand store with MMKV persistence for accounts.

State:
  accounts: Account[]

Actions:
  addAccount(account: Omit<Account, 'id' | 'createdAt'>): void
  updateAccount(id: string, updates: Partial<Account>): void
  deleteAccount(id: string): void
  getAccountById(id: string): Account | undefined

Selectors:
  totalNetWorth: computed from sum of all account balances

Seed with 3 default accounts on first launch:
  - Cash (type: cash, balance: 0, color: #4CAF50)
  - Bank (type: bank, balance: 0, color: #2196F3)
  - Savings (type: savings, balance: 0, color: #9C27B0)
```

**Task 2.2 — Transaction Store** (`store/useTransactionStore.ts`)
```
Create a Zustand store with MMKV persistence for transactions.

State:
  transactions: Transaction[]

Actions:
  addTransaction(transaction: Omit<Transaction, 'id' | 'createdAt'>): void
    → After adding, update account balances automatically:
      - income: add amount to fromAccountId balance
      - expense: subtract amount from fromAccountId balance
      - transfer: subtract from fromAccountId, add to toAccountId

  updateTransaction(id: string, updates: Partial<Transaction>): void
    → Reverse old balance effect, apply new one

  deleteTransaction(id: string): void
    → Reverse balance effect before deleting

Selectors / derived helpers:
  getTransactionsByAccount(accountId: string): Transaction[]
  getTransactionsByMonth(year: number, month: number): Transaction[]
  getTransactionsByType(type: TransactionType): Transaction[]
  getTotalByCategory(month: number, year: number): { categoryId, total }[]
  getMonthlyIncome(month, year): number
  getMonthlyExpense(month, year): number
```

---

## PHASE 3: Reusable UI Components

**Task 3.1 — AmountText Component**
```
Props: amount (number), type ('income'|'expense'|'transfer'|'neutral'), size, style
Renders formatted currency with correct color and +/- prefix.
Use: formatCurrency util for locale-aware formatting (₹ for INR or configurable).
```

**Task 3.2 — Card Component**
```
A styled View wrapper with:
  - white background, border radius lg, card shadow
  - padding prop (default 16)
  - optional pressable variant (using Pressable with scale animation via Reanimated)
```

**Task 3.3 — Button Component**
```
Variants: primary, secondary, ghost, danger
Sizes: sm, md, lg
States: loading (shows ActivityIndicator), disabled
Trigger expo-haptics on press (impactAsync light)
```

**Task 3.4 — Badge Component**
```
Shows a colored pill with category icon + label.
Used in transaction items and category pickers.
```

**Task 3.5 — ScreenHeader Component**
```
Props: title, subtitle (optional), rightAction (optional ReactNode)
Styled with safe area top inset. Bold title, secondary subtitle.
```

---

## PHASE 4: Home / Dashboard Screen

**Task 4.1 — NetWorthHeader** (`components/home/NetWorthHeader.tsx`)
```
Display at the top of the dashboard:
  - Small label: "Total Net Worth"
  - Large animated number: sum of all accounts (use Reanimated shared value to animate number changes)
  - Below it: two pills showing this month's income (green) and expense (red)
Background: primary color gradient (indigo to deeper indigo) with soft radial glow effect.
Text: white.
```

**Task 4.2 — AccountCardScroll** (`components/home/AccountCardScroll.tsx`)
```
Horizontal FlatList of account cards, each showing:
  - Account icon (colored circle)
  - Account name
  - Balance (AmountText neutral)
  - Account type label
Card: white background, rounded-xl, shadow, 160px wide, 90px tall.
Last card is an "Add Account" card with a + icon (dashed border style).
Pressing "Add Account" opens add-account modal.
```

**Task 4.3 — RecentTransactions** (`components/home/RecentTransactions.tsx`)
```
Section title: "Recent Transactions" with a "See All" link.
Show last 7 transactions using FlashList.
Each row (TransactionItem): 
  - Left: category icon in colored circle
  - Middle: transaction note (or category name if no note), account name, date
  - Right: AmountText with correct color and prefix
Pressing an item opens a transaction detail bottom sheet.
```

**Task 4.4 — Dashboard Screen** (`app/(tabs)/index.tsx`)
```
ScrollView layout:
  1. NetWorthHeader (full-width, no horizontal padding)
  2. Section: "My Accounts" → AccountCardScroll
  3. Section: "Recent Activity" → RecentTransactions
Floating Action Button (+) in bottom-right corner.
Pressing FAB opens the add-transaction modal.
```

---

## PHASE 5: Add Transaction Modal

**Task 5.1 — Amount Input**
```
Large centered amount display at top (e.g. "₹ 0").
Custom numpad below (3x4 grid of keys: 1-9, ., 0, backspace).
Each key press updates the amount with haptic feedback.
```

**Task 5.2 — Transaction Type Tabs**
```
Segmented control with 3 options: Income | Expense | Transfer
Animate the active tab indicator using Reanimated layout animation.
Changing tab resets category and account selections.
```

**Task 5.3 — Category Picker**
```
Shown only for Income and Expense types.
Grid of category badge buttons (3 per row).
Selected category shows filled background. Others show outline.
```

**Task 5.4 — Account Selector**
```
For Income/Expense: Single dropdown "Account" (picks from account list).
For Transfer: Two dropdowns — "From Account" and "To Account" with a → arrow between them. Prevent selecting the same account for both.
```

**Task 5.5 — Note & Date Fields**
```
Note: single-line TextInput with placeholder "Add a note..."
Date: Pressable field showing formatted date. Opens a date picker (use @react-native-community/datetimepicker).
Default date: today.
```

**Task 5.6 — Save Logic**
```
On save:
  1. Validate: amount > 0, account selected, category selected (if not transfer)
  2. Call addTransaction() from store
  3. Close modal with success haptic (notificationAsync success)
  4. Show brief toast/snackbar: "Transaction added"
Use react-hook-form + zod for validation.
```

---

## PHASE 6: Transactions Screen

**Task 6.1 — Transaction List** (`app/(tabs)/transactions.tsx`)
```
Header: Screen title + filter icon button.
Group transactions by date (e.g. "Today", "Yesterday", "Mar 12").
Each group has a date header and list of TransactionItems.
Use FlashList with stickyHeaderIndices for date group headers.
Empty state: illustration + "No transactions yet" message.
```

**Task 6.2 — Filters**
```
Filter bottom sheet with options:
  - Type: All / Income / Expense / Transfer (toggle pills)
  - Account: multi-select from account list
  - Date range: This Month / Last Month / Custom (date pickers)
  - Category: multi-select from category list
Show active filter count badge on filter button.
Apply filters to displayed list reactively.
```

---

## PHASE 7: Accounts Screen

**Task 7.1 — Accounts List** (`app/(tabs)/accounts.tsx`)
```
Show all accounts as Cards in a vertical list.
Each card:
  - Left: colored icon circle
  - Center: account name, account type label
  - Right: current balance (large, colored by positive/negative)
  - Below balance: small stat "X transactions this month"
Swipe left on a card to reveal Edit and Delete actions (use react-native-gesture-handler).
"Add Account" button at bottom (or FAB).
```

**Task 7.2 — Add/Edit Account Modal**
```
Fields:
  - Name (TextInput)
  - Type (segmented or dropdown: cash/bank/savings/wallet/credit/investment)
  - Starting Balance (numeric input)
  - Icon picker (horizontal scroll of icon options)
  - Color picker (row of 8 preset colors)
Validation: name required, balance is a valid number.
```

**Task 7.3 — Account Detail Screen**
```
Accessible by tapping an account card.
Shows account name, balance, and full transaction history for that account.
Reuses TransactionItem component in a FlashList.
```

---

## PHASE 8: Analytics Screen

**Task 8.1 — Month Selector** (`components/analytics/MonthSelector.tsx`)
```
Horizontal control showing current month (e.g. "March 2026").
Left/right chevron arrows to navigate months.
Animate content change with a fade transition on month switch.
```

**Task 8.2 — Monthly Summary Bar**
```
Two stat cards side by side:
  - Income this month (green, upward arrow icon)
  - Expenses this month (red, downward arrow icon)
Below them: Net = Income - Expense (positive = green, negative = red)
```

**Task 8.3 — Spending Donut Chart** (`components/analytics/SpendingDonut.tsx`)
```
Use victory-native (or react-native-svg) to render a donut chart.
Each slice represents a spending category for the selected month.
Center of donut: total expense amount.
Tapping a slice highlights it and shows category name + amount.
Show legend below chart (category color dot + name + amount + %).
If no data: render an empty ring with "No expenses this month" text.
```

**Task 8.4 — Category Breakdown List**
```
Below the chart, a ranked list of categories by spend amount.
Each row: icon, category name, amount, percentage bar (animated width).
```

---

## PHASE 9: Navigation & Layout

**Task 9.1 — Tab Navigator** (`app/(tabs)/_layout.tsx`)
```
Bottom tab bar with 4 tabs:
  - Home (icon: home)
  - Transactions (icon: list)
  - Accounts (icon: credit-card)
  - Analytics (icon: bar-chart)

Tab bar style:
  - White background, top border only (no shadow box)
  - Active tab: primary color icon + label
  - Inactive tab: gray icon, no label
  - Height: 60px + safe area bottom inset
```

**Task 9.2 — Modal Stack** (`app/_layout.tsx`)
```
Wrap tab layout in a Stack navigator.
Register these as modals (presentation: 'modal'):
  - modals/add-transaction
  - modals/add-account
Both modals should have a drag-to-dismiss handle at the top.
```

---

## PHASE 10: Utilities

**Task 10.1 — formatCurrency**
```
Function: formatCurrency(amount: number, currency?: string): string
Default currency: INR (₹)
Use Intl.NumberFormat for locale-aware formatting.
Handle negative numbers gracefully.
```

**Task 10.2 — groupTransactions**
```
Function: groupTransactionsByDate(transactions: Transaction[]): GroupedTransaction[]
Returns array of { dateLabel: string, transactions: Transaction[] }
Date labels: 'Today', 'Yesterday', or formatted date string 'Mar 12, 2026'
Sort: newest first within groups, newest groups first.
```

**Task 10.3 — calculateBalances**
```
Function: recalculateAccountBalance(accountId: string, transactions: Transaction[]): number
Recomputes balance from scratch based on transaction history.
Used for balance integrity checks.
```

---

## PHASE 11: Polish & Edge Cases

**Task 11.1 — Empty States**
```
Design and implement empty state components for:
  - No accounts (on accounts screen)
  - No transactions (on transactions screen)
  - No data for selected month (on analytics screen)
Each should have a subtle illustration (SVG), heading, and optional CTA button.
```

**Task 11.2 — Loading & Skeleton States**
```
Add skeleton loaders for:
  - Account cards (on initial load)
  - Transaction list items
Use simple animated opacity pulse (Reanimated loop).
```

**Task 11.3 — Delete Confirmation**
```
Before deleting an account or transaction, show an Alert or bottom sheet:
  "Are you sure? This cannot be undone."
  [Cancel] [Delete]
For account deletion: warn if account has associated transactions.
```

**Task 11.4 — Accessibility**
```
Add accessibilityLabel to all interactive elements.
Ensure color is not the only differentiator (add icons alongside color for income/expense).
Test with minimum font size scaling.
```

---

## PHASE 12: Final QA Checklist
```
□ All account balances update correctly after add/edit/delete of transactions
□ Transfer correctly debits source and credits destination account
□ Deleting a transaction reverses its balance effect
□ Editing a transaction correctly adjusts balance delta
□ Month selector in analytics correctly filters data
□ Empty states appear when no data exists
□ Forms validate and show clear error messages
□ App works fully offline (MMKV, no network dependency)
□ No console errors or warnings in production build
□ Test on both iOS and Android (expo go or dev build)