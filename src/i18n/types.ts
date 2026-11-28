export interface TranslationDictionary {
  // Navigation & Header
  navDashboard: string;
  navBilling: string;
  navUdhar: string;
  navInventory: string;
  selectLanguage: string;
  primaryLanguages: string;
  scheduledLanguages: string;
  searchLanguage: string;
  shopSettings: string;

  // Dashboard
  dashboardTitle: string;
  dashboardSubtitle: string;
  todaysSales: string;
  todaysProfit: string;
  pendingUdhar: string;
  udharCustomers: string;
  billsToday: string;
  marginLabel: string;
  activeAccounts: string;
  quickBill: string;
  recordPayment: string;
  addProduct: string;

  // Monthly P&L
  monthlyPnLTitle: string;
  selectMonth: string;
  grossSales: string;
  costOfGoods: string;
  grossProfit: string;
  monthlyExpenses: string;
  rentExpense: string;
  electricityExpense: string;
  staffExpense: string;
  otherExpense: string;
  totalExpenses: string;
  netMonthlyProfit: string;
  netMonthlyLoss: string;
  profitStatus: string;
  lossStatus: string;
  expensesSavedNote: string;
  recentBills: string;
  viewReceipt: string;
  noBillsYet: string;

  // Billing Screen
  billingTitle: string;
  searchProducts: string;
  inStock: string;
  outOfStock: string;
  lowStock: string;
  addItem: string;
  currentBill: string;
  clearCart: string;
  emptyCartTitle: string;
  emptyCartDesc: string;
  qty: string;
  rate: string;
  amount: string;
  totalItems: string;
  estimatedProfit: string;
  grandTotal: string;
  paymentMode: string;
  cashOnlinePaid: string;
  udharCredit: string;
  customerDetails: string;
  customerName: string;
  whatsappNumber: string;
  optionalForPaid: string;
  requiredForUdhar: string;
  selectExistingCustomer: string;
  generateBill: string;
  invalidPhoneError: string;
  customerNameRequired: string;
  addCustomItem: string;
  customItemName: string;
  customCostPrice: string;
  customSellPrice: string;

  // Receipt Modal
  digitalReceipt: string;
  billNumber: string;
  dateTime: string;
  statusPaid: string;
  statusUdhar: string;
  item: string;
  total: string;
  shareOnWhatsApp: string;
  copyReceipt: string;
  copied: string;
  close: string;
  thankYouBusiness: string;

  // Udhar Khata
  udharTitle: string;
  totalReceivable: string;
  pendingAccounts: string;
  clearedAccounts: string;
  searchCustomerPlaceholder: string;
  filterAll: string;
  filterPending: string;
  filterCleared: string;
  balanceDue: string;
  accountCleared: string;
  paymentReceivedBtn: string;
  viewHistory: string;
  hideHistory: string;
  billHistory: string;
  paymentEntry: string;
  billEntry: string;
  noUdharCustomers: string;
  noUdharDesc: string;

  // Payment Received Modal
  receivePaymentTitle: string;
  currentBalance: string;
  amountReceived: string;
  fullAmount: string;
  halfAmount: string;
  paymentNote: string;
  paymentNotePlaceholder: string;
  confirmPayment: string;
  invalidAmountError: string;
  paymentSuccessTitle: string;
  remainingBalance: string;
  sendWhatsAppConfirm: string;
  done: string;

  // Inventory
  inventoryTitle: string;
  totalProducts: string;
  stockValueCost: string;
  lowStockAlerts: string;
  filterLowStock: string;
  filterOutOfStock: string;
  productName: string;
  purchasePrice: string;
  sellingPrice: string;
  profitPerUnit: string;
  stockQty: string;
  actions: string;
  edit: string;
  deleteItem: string;
  saveProduct: string;
  cancel: string;
  editProductTitle: string;
  addProductTitle: string;
  noProductsFound: string;
  confirmDeleteProduct: string;

  // Shop Profile Modal
  shopProfileTitle: string;
  shopNameLabel: string;
  ownerNameLabel: string;
  shopPhoneLabel: string;
  shopAddressLabel: string;
  saveSettings: string;
  exportBackup: string;

  // Bulk Add (up to 10 items) & Data Clear
  singleItemMode?: string;
  bulkAddMode?: string;
  addRow?: string;
  saveAllItems?: string;
  clearAllData?: string;
  confirmClearData?: string;
  emptyInventoryDesc?: string;
  billItemsListTitle?: string;
  addExtraBox?: string;
  savedInventoryPicker?: string;
  typeItemNamePlaceholder?: string;
  costOptionalPlaceholder?: string;
}
