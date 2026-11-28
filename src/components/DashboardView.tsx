import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  IndianRupee,
  PackagePlus,
  PlusCircle,
  ReceiptText,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import { TranslationDictionary } from '../i18n/types';
import {
  ActiveTab,
  Bill,
  MonthlyExpenseRecord,
  UdharCustomer,
} from '../types';
import {
  formatDateTime,
  formatINR,
  getMonthKey,
  getTodayKey,
  isSameDay,
  isSameMonth,
} from '../utils/storage';

interface DashboardViewProps {
  bills: Bill[];
  customers: UdharCustomer[];
  expensesMap: Record<string, MonthlyExpenseRecord>;
  onUpdateMonthExpense: (monthKey: string, expense: MonthlyExpenseRecord) => void;
  onNavigate: (tab: ActiveTab) => void;
  onViewReceipt: (bill: Bill) => void;
  t: TranslationDictionary;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  bills,
  customers,
  expensesMap,
  onUpdateMonthExpense,
  onNavigate,
  onViewReceipt,
  t,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getMonthKey());

  const todayKey = getTodayKey();

  const todayStats = useMemo(() => {
    const todaysBills = bills.filter((b) => isSameDay(b.dateISO, todayKey));
    const sales = todaysBills.reduce((acc, b) => acc + b.totalAmount, 0);
    const profit = todaysBills.reduce((acc, b) => acc + b.profit, 0);
    const margin = sales > 0 ? Math.round((profit / sales) * 100) : 0;
    return {
      billCount: todaysBills.length,
      sales,
      profit,
      margin,
    };
  }, [bills, todayKey]);

  const udharStats = useMemo(() => {
    const pendingList = customers.filter((c) => c.balance > 0);
    const totalPending = pendingList.reduce((acc, c) => acc + c.balance, 0);
    return {
      totalPending,
      pendingCount: pendingList.length,
    };
  }, [customers]);

  const currentExpenses: MonthlyExpenseRecord = expensesMap[selectedMonth] || {
    rent: 0,
    electricity: 0,
    staff: 0,
    other: 0,
  };

  const monthlyStats = useMemo(() => {
    const monthBills = bills.filter((b) => isSameMonth(b.dateISO, selectedMonth));
    const grossSales = monthBills.reduce((acc, b) => acc + b.totalAmount, 0);
    const cogs = monthBills.reduce((acc, b) => acc + b.totalCost, 0);
    const grossProfit = grossSales - cogs;
    const totalExpenses =
      (currentExpenses.rent || 0) +
      (currentExpenses.electricity || 0) +
      (currentExpenses.staff || 0) +
      (currentExpenses.other || 0);
    const netProfit = grossProfit - totalExpenses;
    const isProfit = netProfit >= 0;

    return {
      grossSales,
      cogs,
      grossProfit,
      totalExpenses,
      netProfit,
      isProfit,
    };
  }, [bills, selectedMonth, currentExpenses]);

  const handleExpenseChange = (field: keyof MonthlyExpenseRecord, value: string) => {
    const numeric = value === '' ? 0 : Math.max(0, Number(value) || 0);
    onUpdateMonthExpense(selectedMonth, {
      ...currentExpenses,
      [field]: numeric,
    });
  };

  // Visual proportions for P&L bar
  const barBase = Math.max(
    monthlyStats.grossSales,
    monthlyStats.cogs + monthlyStats.totalExpenses,
    1
  );
  const cogsPct = Math.min(100, Math.round((monthlyStats.cogs / barBase) * 100));
  const expPct = Math.min(100 - cogsPct, Math.round((monthlyStats.totalExpenses / barBase) * 100));
  const netPct = monthlyStats.isProfit
    ? Math.max(0, 100 - cogsPct - expPct)
    : 0;

  const recentBills = useMemo(() => bills.slice(0, 6), [bills]);

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {t.dashboardTitle}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.dashboardSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('billing')}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0A2E6E] hover:bg-blue-950 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.quickBill}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('udhar')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-rose-600" />
            <span>{t.recordPayment}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <PackagePlus className="w-4 h-4 text-[#0A2E6E]" />
            <span>{t.addProduct}</span>
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Daily Summary">
        {/* Today's Total Sales */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              {t.todaysSales}
            </span>
            <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#0A2E6E] flex items-center justify-center shrink-0">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-slate-900">
              {formatINR(todayStats.sales)}
            </div>
            <div className="text-xs text-slate-500 mt-1 tabular-nums">
              {todayStats.billCount} {t.billsToday}
            </div>
          </div>
        </div>

        {/* Today's Net Profit */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              {t.todaysProfit}
            </span>
            <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-emerald-700">
              {formatINR(todayStats.profit)}
            </div>
            <div className="text-xs text-emerald-700/80 font-medium mt-1 tabular-nums">
              {todayStats.margin}% {t.marginLabel}
            </div>
          </div>
        </div>

        {/* Total Pending Udhar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              {t.pendingUdhar}
            </span>
            <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-rose-600">
              {formatINR(udharStats.totalPending)}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {t.udharTitle.split('(')[0].trim()}
            </div>
          </div>
        </div>

        {/* Total Udhar Customers */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              {t.udharCustomers}
            </span>
            <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-slate-900">
              {udharStats.pendingCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">{t.activeAccounts}</div>
          </div>
        </div>
      </section>

      {/* Main Split: Monthly Profit & Loss + Recent Bills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Profit & Loss Report */}
        <section
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden"
          aria-labelledby="monthly-pnl-heading"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50/70">
            <div>
              <h2 id="monthly-pnl-heading" className="text-base font-bold text-slate-900">
                {t.monthlyPnLTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.expensesSavedNote}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="pnl-month" className="text-xs font-semibold text-slate-600">
                {t.selectMonth}
              </label>
              <input
                id="pnl-month"
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value || getMonthKey())}
                className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-semibold text-slate-800 focus:outline-none focus:border-[#0A2E6E]"
              />
            </div>
          </div>

          <div className="p-5 space-y-5">
            {/* Sales, COGS, Gross Profit */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-xs font-medium text-slate-500">{t.grossSales}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
                  {formatINR(monthlyStats.grossSales)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="text-xs font-medium text-slate-500">{t.costOfGoods}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-slate-700 mt-1">
                  {formatINR(monthlyStats.cogs)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/70">
                <div className="text-xs font-medium text-[#0A2E6E]">{t.grossProfit}</div>
                <div className="text-lg font-bold font-mono tabular-nums text-[#0A2E6E] mt-1">
                  {formatINR(monthlyStats.grossProfit)}
                </div>
              </div>
            </div>

            {/* Monthly Shop Expenses Input Grid */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold text-slate-700">
                  {t.monthlyExpenses}
                </h3>
                <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
                  {t.totalExpenses}: {formatINR(monthlyStats.totalExpenses)}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t.rentExpense} (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={currentExpenses.rent || ''}
                    placeholder="0"
                    onChange={(e) => handleExpenseChange('rent', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t.electricityExpense} (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={currentExpenses.electricity || ''}
                    placeholder="0"
                    onChange={(e) => handleExpenseChange('electricity', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t.staffExpense} (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={currentExpenses.staff || ''}
                    placeholder="0"
                    onChange={(e) => handleExpenseChange('staff', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    {t.otherExpense} (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={currentExpenses.other || ''}
                    placeholder="0"
                    onChange={(e) => handleExpenseChange('other', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#0A2E6E]"
                  />
                </div>
              </div>
            </div>

            {/* Visual Proportion Bar */}
            <div className="space-y-1.5">
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                {cogsPct > 0 && (
                  <div
                    className="h-full bg-slate-400 transition-all duration-300"
                    style={{ width: `${cogsPct}%` }}
                    title={t.costOfGoods}
                  />
                )}
                {expPct > 0 && (
                  <div
                    className="h-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${expPct}%` }}
                    title={t.monthlyExpenses}
                  />
                )}
                {monthlyStats.isProfit && netPct > 0 && (
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${netPct}%` }}
                    title={t.netMonthlyProfit}
                  />
                )}
                {!monthlyStats.isProfit && (
                  <div
                    className="h-full bg-rose-500 flex-1 transition-all duration-300"
                    title={t.netMonthlyLoss}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-400 inline-block" />
                  {t.costOfGoods}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                  {t.monthlyExpenses}
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-xs inline-block ${
                      monthlyStats.isProfit ? 'bg-emerald-600' : 'bg-rose-500'
                    }`}
                  />
                  {monthlyStats.isProfit ? t.netMonthlyProfit : t.netMonthlyLoss}
                </span>
              </div>
            </div>

            {/* Net Profit / Loss Result Banner */}
            <div
              className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                monthlyStats.isProfit
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    monthlyStats.isProfit
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {monthlyStats.isProfit ? (
                    <TrendingUp className="w-5 h-5" />
                  ) : (
                    <TrendingDown className="w-5 h-5" />
                  )}
                </span>
                <div>
                  <div
                    className={`text-xs font-bold tracking-wide ${
                      monthlyStats.isProfit ? 'text-emerald-800' : 'text-rose-800'
                    }`}
                  >
                    {monthlyStats.isProfit ? t.profitStatus : t.lossStatus}
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {monthlyStats.isProfit ? t.netMonthlyProfit : t.netMonthlyLoss}
                  </div>
                </div>
              </div>

              <div
                className={`text-xl sm:text-2xl font-extrabold font-mono tabular-nums ${
                  monthlyStats.isProfit ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {monthlyStats.isProfit ? '+' : '-'}
                {formatINR(Math.abs(monthlyStats.netProfit))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Bills List */}
        <section
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl overflow-hidden"
          aria-labelledby="recent-bills-heading"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
            <h2 id="recent-bills-heading" className="text-base font-bold text-slate-900">
              {t.recentBills}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('billing')}
              className="text-xs font-semibold text-[#0A2E6E] hover:underline"
            >
              + {t.navBilling}
            </button>
          </div>

          {recentBills.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">{t.noBillsYet}</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentBills.map((bill) => {
                const isPaid = bill.paymentMode === 'paid';
                return (
                  <div
                    key={bill.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span className="font-mono text-xs text-[#0A2E6E]">
                          {bill.billNumber}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="truncate">
                          {bill.customerName || (isPaid ? t.cashOnlinePaid : t.udharCredit)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span>{formatDateTime(bill.dateISO)}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            isPaid ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {isPaid ? t.statusPaid : t.statusUdhar}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                          {formatINR(bill.totalAmount)}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-emerald-700 flex items-center justify-end gap-0.5">
                          <ArrowDownRight className="w-3 h-3" />+{formatINR(bill.profit)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onViewReceipt(bill)}
                        className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <ReceiptText className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{t.viewReceipt}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
