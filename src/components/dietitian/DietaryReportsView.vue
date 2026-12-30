<template>
  <div class="reports-container p-6 bg-gray-50 min-h-screen">
    <!-- Non-printable Controls -->
    <div class="no-print mb-6">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-5">
        <div class="flex items-center space-x-4">
          <h1 class="text-2xl font-bold text-gray-800">Dietary Service Reports</h1>
          <input
            type="month"
            v-model="reportPeriod"
            class="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 bg-white outline-none focus:ring-2 focus:ring-gray-700"
          />
        </div>
        <div class="flex flex-wrap items-center gap-2 mt-4 md:mt-0">
          <button
            @click="downloadCSV"
            class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-sm flex items-center transition-colors text-sm cursor-pointer"
          >
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            Download CSV
          </button>
          <PrintDownloadActions
            print-label="Print"
            download-label="Download PDF"
            :print-tooltip="`Print ${activeTab === 'provincial' ? 'Monthly Food Expense Report' : 'Monthly Meal Census Report'}`"
            :download-tooltip="`Download ${activeTab === 'provincial' ? 'Monthly Food Expense Report' : 'Monthly Meal Census Report'} as PDF`"
            theme="blue"
            size="sm"
            :loading="isGeneratingPdf"
            @print="printReport"
            @download="downloadPdfReport"
          />
        </div>
      </div>

      <!-- Clean Tab Switcher (No Emojis) -->
      <div class="flex space-x-2 border-b border-gray-300">
        <button
          @click="activeTab = 'provincial'"
          :class="[
            'px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors cursor-pointer',
            activeTab === 'provincial'
              ? 'bg-white text-gray-900 border-t border-l border-r border-gray-300'
              : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
          ]"
        >
          Monthly Food Expense Report (Provincial)
        </button>
        <button
          @click="activeTab = 'doh'"
          :class="[
            'px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors cursor-pointer',
            activeTab === 'doh'
              ? 'bg-white text-gray-900 border-t border-l border-r border-gray-300'
              : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'
          ]"
        >
          Monthly Meal Census Report (DOH)
        </button>
      </div>
    </div>

    <!-- ==================== TAB 1: MONTHLY FOOD EXPENSE REPORT ==================== -->
    <div
      v-if="activeTab === 'provincial'"
      id="print-provincial"
      class="print-area bg-white shadow-md p-8 mx-auto border border-gray-300 text-black"
      style="max-width: 210mm; min-height: 297mm; font-family: Arial, Helvetica, sans-serif;"
    >
      <div class="report-content">
        <!-- Formal Hospital Letterhead -->
        <div class="flex items-center justify-between border-b-2 border-black pb-3 mb-5">
          <div class="w-20 h-20 flex-shrink-0">
            <img src="@/assets/hospital-seal.png" alt="MOPH-Manticao Seal" class="w-full h-full object-contain" />
          </div>
          <div class="text-center flex-1 px-4">
            <p class="text-xs">Republic of the Philippines</p>
            <p class="text-xs font-bold uppercase">Province of Misamis Oriental</p>
            <p class="text-sm font-bold uppercase mt-0.5">Misamis Oriental Provincial Hospital – Manticao</p>
            <p class="text-xs">Manticao, Misamis Oriental • Dietary Department</p>
          </div>
          <div class="w-20 flex-shrink-0"></div>
        </div>

        <!-- Report Title -->
        <div class="text-center mb-5">
          <h2 class="text-base font-bold uppercase tracking-wide">Monthly Food Expense Report</h2>
          <p class="text-xs mt-1">For the Month of <span class="font-bold">{{ currentMonth }}</span></p>
        </div>

        <!-- Simple Info Bar -->
        <table class="w-full text-xs border-collapse border border-black mb-6">
          <tbody>
            <tr>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold w-1/6">Month:</td>
              <td class="border border-black px-2.5 py-1.5 w-2/6">{{ currentMonth }}</td>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold w-1/6">Daily Meal Budget:</td>
              <td class="border border-black px-2.5 py-1.5 w-2/6">₱{{ formatCurrency(provincialBudget.dailyBudgetLimit) }} / patient</td>
            </tr>
            <tr>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Prepared by:</td>
              <td class="border border-black px-2.5 py-1.5">{{ preparedByName }}</td>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Date Printed:</td>
              <td class="border border-black px-2.5 py-1.5">{{ printedDate }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 1: Expenses by Category -->
        <div class="mb-6">
          <h4 class="font-bold text-xs uppercase mb-2">1. Expenses by Category</h4>
          <div v-if="provincialData.categories.length === 0" class="text-center py-5 text-gray-500 text-xs border border-black">
            No purchase records found for {{ currentMonth }}.
          </div>
          <table v-else class="w-full text-xs border-collapse border border-black">
            <thead>
              <tr class="bg-gray-100">
                <th class="border border-black px-2.5 py-1.5 text-left">Category</th>
                <th class="border border-black px-2.5 py-1.5 text-right">Total Quantity</th>
                <th class="border border-black px-2.5 py-1.5 text-right">Total Amount (₱)</th>
                <th class="border border-black px-2.5 py-1.5 text-right">% of Total</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cat in provincialData.categories" :key="cat.name">
                <td class="border border-black px-2.5 py-1.5">{{ cat.name }}</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">{{ cat.volumeLabel || cat.volume }}</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">{{ formatCurrency(cat.spent) }}</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">
                  {{ provincialData.totalExpenditure > 0 ? ((cat.spent / provincialData.totalExpenditure) * 100).toFixed(1) : '0.0' }}%
                </td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-bold bg-gray-100">
                <td class="border border-black px-2.5 py-1.5">TOTAL</td>
                <td class="border border-black px-2.5 py-1.5 text-center">—</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">₱{{ formatCurrency(provincialData.totalExpenditure) }}</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">100.0%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Section 2: List of Purchases -->
        <div class="mb-6">
          <h4 class="font-bold text-xs uppercase mb-2">2. List of Purchases</h4>
          <div v-if="itemizedPurchases.length === 0" class="text-center py-5 text-gray-500 text-xs border border-black">
            No purchase transactions found for {{ currentMonth }}.
          </div>
          <table v-else class="w-full text-xs border-collapse border border-black">
            <thead>
              <tr class="bg-gray-100">
                <th class="border border-black px-2 py-1.5 text-center">Date</th>
                <th class="border border-black px-2 py-1.5 text-left">Item</th>
                <th class="border border-black px-2 py-1.5 text-right">Qty</th>
                <th class="border border-black px-2 py-1.5 text-right">Unit Price (₱)</th>
                <th class="border border-black px-2 py-1.5 text-right">Total (₱)</th>
                <th class="border border-black px-2 py-1.5 text-left">Bought By</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, idx) in itemizedPurchases" :key="`${row.purchase_id || row.id}-${idx}`">
                <td class="border border-black px-2 py-1 text-center whitespace-nowrap">{{ formatLogDate(row.date) }}</td>
                <td class="border border-black px-2 py-1">{{ row.item }}</td>
                <td class="border border-black px-2 py-1 text-right whitespace-nowrap tabular-nums">{{ row.qtyLabel }}</td>
                <td class="border border-black px-2 py-1 text-right tabular-nums">{{ formatCurrency(row.unitPrice) }}</td>
                <td class="border border-black px-2 py-1 text-right font-medium tabular-nums">{{ formatCurrency(row.total) }}</td>
                <td class="border border-black px-2 py-1">{{ row.officer }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-bold bg-gray-100">
                <td colspan="4" class="border border-black px-2 py-1.5 text-right">TOTAL PURCHASES</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">₱{{ formatCurrency(provincialData.totalExpenditure) }}</td>
                <td class="border border-black px-2 py-1.5 text-center">—</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Section 3: Budget Summary -->
        <div class="mb-10">
          <h4 class="font-bold text-xs uppercase mb-2">3. Budget Summary</h4>
          <table class="w-full text-xs border-collapse border border-black">
            <tbody>
              <tr>
                <td class="border border-black px-2.5 py-1.5 font-bold w-2/3">
                  Total Meal Budget ({{ provincialBudget.patientDays }} patient-days × ₱{{ formatCurrency(provincialBudget.dailyBudgetLimit) }})
                </td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">₱{{ formatCurrency(provincialBudget.allocatedBudget) }}</td>
              </tr>
              <tr>
                <td class="border border-black px-2.5 py-1.5 font-bold">Total Spent</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">₱{{ formatCurrency(provincialBudget.totalSpent) }}</td>
              </tr>
              <tr class="bg-gray-100 font-bold">
                <td class="border border-black px-2.5 py-1.5">
                  {{ provincialBudget.remainingBudget >= 0 ? 'Remaining Budget / Savings' : 'Budget Excess (Over Budget)' }}
                </td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">
                  ₱{{ formatCurrency(Math.abs(provincialBudget.remainingBudget)) }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Sign-off Footer -->
        <div class="grid grid-cols-3 gap-6 mt-12 pt-4 text-xs">
          <div>
            <p class="mb-8">Prepared by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold uppercase text-center">{{ preparedByName }}</p>
            <p class="text-[11px] text-center">Hospital Dietitian</p>
          </div>
          <div>
            <p class="mb-8">Checked by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold uppercase text-center">Supervising Admin Officer</p>
            <p class="text-[11px] text-center">Administrative Office</p>
          </div>
          <div>
            <p class="mb-8">Approved by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold uppercase text-center">Chief of Hospital / MO IV</p>
            <p class="text-[11px] text-center">MOPH – Manticao</p>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== TAB 2: MONTHLY MEAL CENSUS REPORT (DOH) ==================== -->
    <div
      v-if="activeTab === 'doh'"
      id="print-doh"
      class="print-area bg-white shadow-md p-8 mx-auto border border-gray-300 text-black"
      style="max-width: 210mm; min-height: 297mm; font-family: Arial, Helvetica, sans-serif;"
    >
      <div class="report-content">
        <!-- Formal Hospital Letterhead -->
        <div class="flex items-center justify-between border-b-2 border-black pb-3 mb-5">
          <div class="w-20 h-20 flex-shrink-0">
            <img src="@/assets/hospital-seal.png" alt="MOPH-Manticao Seal" class="w-full h-full object-contain" />
          </div>
          <div class="text-center flex-1 px-4">
            <p class="text-xs">Republic of the Philippines</p>
            <p class="text-xs font-bold uppercase">Department of Health – CHD Northern Mindanao</p>
            <p class="text-sm font-bold uppercase mt-0.5">Misamis Oriental Provincial Hospital – Manticao</p>
            <p class="text-xs">Manticao, Misamis Oriental • Dietary Department</p>
          </div>
          <div class="w-20 flex-shrink-0"></div>
        </div>

        <!-- Report Title -->
        <div class="text-center mb-5">
          <h2 class="text-base font-bold uppercase tracking-wide">Monthly Meal Census Report</h2>
          <p class="text-xs mt-1">For the Month of <span class="font-bold">{{ currentMonth }}</span></p>
        </div>

        <!-- Simple Info Bar -->
        <table class="w-full text-xs border-collapse border border-black mb-6">
          <tbody>
            <tr>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold w-1/6">Month:</td>
              <td class="border border-black px-2.5 py-1.5 w-2/6">{{ currentMonth }}</td>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold w-1/6">Date Printed:</td>
              <td class="border border-black px-2.5 py-1.5 w-2/6">{{ printedDate }}</td>
            </tr>
            <tr>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Prepared by:</td>
              <td class="border border-black px-2.5 py-1.5">{{ preparedByName }}</td>
              <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Daily Meal Budget:</td>
              <td class="border border-black px-2.5 py-1.5">₱{{ formatCurrency(dohData.dailyBudgetLimit ?? 150) }} / patient</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 1: Monthly Summary -->
        <div class="mb-6">
          <h4 class="font-bold text-xs uppercase mb-2">1. Monthly Summary</h4>
          <table class="w-full text-xs border-collapse border border-black">
            <tbody>
              <tr>
                <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold w-1/4">Total Patients</td>
                <td class="border border-black px-2.5 py-1.5 w-1/4">
                  <span class="font-bold">{{ dohData.admissions }}</span>
                  <span class="text-[11px]"> (Regular: {{ dohData.regularCount || 0 }} | Therapeutic: {{ dohData.therapeuticCount || 0 }})</span>
                </td>
                <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold w-1/4">Total Meal Cost</td>
                <td class="border border-black px-2.5 py-1.5 text-right font-bold tabular-nums w-1/4">₱{{ formatCurrency(dohData.totalMealCost || 0) }}</td>
              </tr>
              <tr>
                <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Total Meals Served</td>
                <td class="border border-black px-2.5 py-1.5 font-bold">{{ dohData.mealsServed }} meals</td>
                <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Average Cost per Meal</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">₱{{ formatCurrency(dohData.avgCostPerMeal || 0) }}</td>
              </tr>
              <tr>
                <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Total Patient-Days</td>
                <td class="border border-black px-2.5 py-1.5">
                  {{ dohData.patientDays }} patient-days
                  <span class="text-[11px]"> (Avg: {{ dohData.avgDailyCensus || 0 }}/day)</span>
                </td>
                <td class="border border-black bg-gray-100 px-2.5 py-1.5 font-bold">Average Daily Cost</td>
                <td class="border border-black px-2.5 py-1.5 text-right tabular-nums">₱{{ formatCurrency(dohData.avgDailyCost || 0) }} / patient</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Section 2: Meals Served by Diet Type -->
        <div class="mb-10">
          <h4 class="font-bold text-xs uppercase mb-2">2. Meals Served by Diet Type</h4>
          <div v-if="!dohData.diets || dohData.diets.length === 0" class="text-center py-5 text-gray-500 text-xs border border-black">
            No inpatient census records found for {{ currentMonth }}.
          </div>
          <table v-else class="w-full text-xs border-collapse border border-black">
            <thead>
              <tr class="bg-gray-100">
                <th class="border border-black px-2.5 py-1.5 text-left">Diet Type</th>
                <th class="border border-black px-2 py-1.5 text-center">Patients</th>
                <th class="border border-black px-2 py-1.5 text-right">Breakfast</th>
                <th class="border border-black px-2 py-1.5 text-right">Lunch</th>
                <th class="border border-black px-2 py-1.5 text-right">Dinner</th>
                <th class="border border-black px-2 py-1.5 text-right">Total Meals</th>
                <th class="border border-black px-2 py-1.5 text-right">%</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="diet in dohData.diets" :key="diet.type">
                <td class="border border-black px-2.5 py-1.5">{{ diet.type }}</td>
                <td class="border border-black px-2 py-1.5 text-center tabular-nums">{{ diet.count }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ diet.breakfast ?? 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ diet.lunch ?? 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ diet.dinner ?? 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right font-bold tabular-nums">{{ diet.totalMeals ?? 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ formatDietShare(diet) }}%</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-bold bg-gray-100">
                <td class="border border-black px-2.5 py-1.5">TOTAL</td>
                <td class="border border-black px-2 py-1.5 text-center tabular-nums">{{ dohData.admissions }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ dohData.meals?.breakfast || 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ dohData.meals?.lunch || 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ dohData.meals?.dinner || 0 }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">{{ dohData.mealsServed }}</td>
                <td class="border border-black px-2 py-1.5 text-right tabular-nums">100.0%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Sign-off Footer -->
        <div class="grid grid-cols-2 gap-16 mt-14 pt-4 px-8 text-xs">
          <div>
            <p class="mb-8">Prepared by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold uppercase text-center">{{ preparedByName }}</p>
            <p class="text-[11px] text-center">Hospital Dietitian</p>
          </div>
          <div>
            <p class="mb-8">Noted by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold uppercase text-center">Chief of Hospital / MO IV</p>
            <p class="text-[11px] text-center">Misamis Oriental Provincial Hospital – Manticao</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Download PDF Toast Notification -->
    <ToastNotification
      :show="toastState.show"
      :toast-key="toastState.key"
      :title="toastState.title"
      :message="toastState.message"
      :variant="toastState.variant"
      :duration="5000"
      @close="closeToast"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import api from '@/utils/api';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { exportProvincialReportPdf, exportDohCensusReportPdf } from '@/utils/pdfDocuments';

const authStore = useAuthStore();
const activeTab = ref('provincial');
const isGeneratingPdf = ref(false);
const toastState = ref({
  key: 0,
  show: false,
  title: '',
  message: '',
  variant: 'success'
});

function showToast({ title, message, variant = 'success' }) {
  toastState.value = {
    key: toastState.value.key + 1,
    show: true,
    title,
    message,
    variant
  };
}

function closeToast() {
  toastState.value.show = false;
}

// Default to current month so newly recorded purchases and served meals appear immediately
const today = new Date();
const currentYm = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
const reportPeriod = ref(currentYm);

const preparedByName = computed(() => authStore.currentUser?.name || 'Hospital Dietitian');

const printedDate = computed(() => {
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

const formatCurrency = (val) => {
  const num = Number(val || 0);
  return (Number.isFinite(num) ? num : 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formatLogDate = (dateVal) => {
  if (!dateVal) return '-';
  const str = String(dateVal).trim();
  const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = ymdMatch
    ? new Date(Number(ymdMatch[1]), Number(ymdMatch[2]) - 1, Number(ymdMatch[3]))
    : new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
};

const currentMonth = computed(() => {
  if (!reportPeriod.value) return 'Current Month';
  const [year, month] = reportPeriod.value.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
});

const formatDietShare = (diet) => {
  if (dohData.value.mealsServed > 0) {
    return (((diet.totalMeals ?? 0) / dohData.value.mealsServed) * 100).toFixed(1);
  }
  if (dohData.value.admissions > 0) {
    return (((diet.count ?? 0) / dohData.value.admissions) * 100).toFixed(1);
  }
  return '0.0';
};

// --- DATA REFS ---
const provincialData = ref({
  totalExpenditure: 0,
  categories: [],
  itemizedRows: [],
  logs: [],
  budgetSummary: {
    patientDays: 0,
    dailyBudgetLimit: 150,
    allocatedBudget: 0,
    totalSpent: 0,
    remainingBudget: 0
  }
});

const dohData = ref({
  dailyBudgetLimit: 150,
  elapsedDays: 0,
  admissions: 0,
  patientDays: 0,
  avgDailyCensus: 0,
  mealsServed: 0,
  totalMealCost: 0,
  avgCostPerMeal: 0,
  avgDailyCost: 0,
  therapeuticCount: 0,
  regularCount: 0,
  meals: { breakfast: 0, lunch: 0, dinner: 0 },
  diets: [],
  compliance: { therapeuticRatio: 0, budgetCompliance: 100 }
});

const provincialBudget = computed(() => {
  const b = provincialData.value.budgetSummary || {};
  return {
    patientDays: Number(b.patientDays || 0),
    dailyBudgetLimit: Number(b.dailyBudgetLimit ?? 150),
    allocatedBudget: Number(b.allocatedBudget || 0),
    totalSpent: Number(b.totalSpent ?? provincialData.value.totalExpenditure ?? 0),
    remainingBudget: Number(b.remainingBudget ?? 0)
  };
});

const itemizedPurchases = computed(() => {
  if (Array.isArray(provincialData.value.itemizedRows) && provincialData.value.itemizedRows.length > 0) {
    return provincialData.value.itemizedRows;
  }
  // Fallback if legacy API response only has grouped logs
  return (provincialData.value.logs || []).map((l) => ({
    id: l.id,
    purchase_id: l.id,
    date: l.date,
    item: l.items || 'Purchase',
    qtyLabel: '-',
    unitPrice: l.amount || 0,
    total: l.amount || 0,
    officer: l.officer || 'N/A'
  }));
});

// Print trigger using isolated iframe
const printReport = () => {
  const printElementId = activeTab.value === 'provincial' ? 'print-provincial' : 'print-doh';
  const contentToPrint = document.getElementById(printElementId);
  if (!contentToPrint) return;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.width = '0px';
  iframe.style.height = '0px';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  const styleTags = document.querySelectorAll('style, link[rel="stylesheet"]');
  let headHtml = '';
  styleTags.forEach((tag) => {
    headHtml += tag.outerHTML;
  });

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Report</title>
        ${headHtml}
        <style>
          body { background: white; margin: 0; padding: 0; color: #000; }
          .print-area { box-shadow: none !important; margin: 0 auto !important; border: none !important; }
          .no-print { display: none !important; }
        </style>
      </head>
      <body>
        ${contentToPrint.outerHTML}
      </body>
    </html>
  `);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  }, 250);
};

// Download PDF trigger (matching simple black-and-white V2 template)
const downloadPdfReport = async () => {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;
  const docLabel = activeTab.value === 'provincial' ? 'Monthly Food Expense Report' : 'Monthly Meal Census Report';

  try {
    if (activeTab.value === 'provincial') {
      await exportProvincialReportPdf({
        reportPeriod: reportPeriod.value,
        currentMonth: currentMonth.value,
        printedDate: printedDate.value,
        totalExpenditure: provincialData.value.totalExpenditure || 0,
        categories: provincialData.value.categories || [],
        itemizedRows: itemizedPurchases.value.map((r) => ({
          ...r,
          formattedDate: formatLogDate(r.date)
        })),
        logs: (provincialData.value.logs || []).map((l) => ({
          ...l,
          formattedDate: formatLogDate(l.date)
        })),
        budgetSummary: provincialBudget.value,
        preparedBy: preparedByName.value
      });
    } else {
      await exportDohCensusReportPdf({
        reportPeriod: reportPeriod.value,
        currentMonth: currentMonth.value,
        printedDate: printedDate.value,
        dohData: dohData.value,
        preparedBy: preparedByName.value
      });
    }

    showToast({
      title: 'PDF Generated Successfully',
      message: `Your ${docLabel} PDF is ready. The download has been initiated.`,
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate Dietary Report PDF:', err);
    showToast({
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    isGeneratingPdf.value = false;
  }
};

// Download CSV trigger
const downloadCSV = () => {
  let csvContent = 'data:text/csv;charset=utf-8,';

  if (activeTab.value === 'provincial') {
    csvContent += 'Monthly Food Expense Report\n';
    csvContent += `Month:,${currentMonth.value}\n`;
    csvContent += `Prepared By:,"${String(preparedByName.value).replace(/"/g, '""')}"\n\n`;
    csvContent += '1. Expenses by Category\n';
    csvContent += 'Category,Total Quantity,Total Amount (PHP),% of Total\n';
    provincialData.value.categories.forEach((c) => {
      const pct = provincialData.value.totalExpenditure > 0
        ? ((c.spent / provincialData.value.totalExpenditure) * 100).toFixed(1)
        : '0.0';
      const safeVol = String(c.volumeLabel || c.volume || 0).replace(/"/g, '""');
      csvContent += `"${String(c.name || '').replace(/"/g, '""')}","${safeVol}",${Number(c.spent || 0).toFixed(2)},${pct}%\n`;
    });
    const provTotalPct = Number(provincialData.value.totalExpenditure || 0) > 0 ? '100.0%' : '0.0%';
    csvContent += `TOTAL,,${Number(provincialData.value.totalExpenditure || 0).toFixed(2)},${provTotalPct}\n\n`;

    csvContent += '2. List of Purchases\n';
    csvContent += 'Date,Item,Qty,Unit Price (PHP),Total (PHP),Bought By\n';
    itemizedPurchases.value.forEach((r) => {
      const safeDate = formatLogDate(r.date);
      const safeItem = String(r.item || '').replace(/"/g, '""');
      const safeQty = String(r.qtyLabel || '').replace(/"/g, '""');
      const safeOfficer = String(r.officer || 'N/A').replace(/"/g, '""');
      csvContent += `"${safeDate}","${safeItem}","${safeQty}",${Number(r.unitPrice || 0).toFixed(2)},${Number(r.total || 0).toFixed(2)},"${safeOfficer}"\n`;
    });

    csvContent += '\n3. Budget Summary\n';
    csvContent += `Total Meal Budget (${provincialBudget.value.patientDays} patient-days x PHP ${provincialBudget.value.dailyBudgetLimit.toFixed(2)}),${provincialBudget.value.allocatedBudget.toFixed(2)}\n`;
    csvContent += `Total Spent,${provincialBudget.value.totalSpent.toFixed(2)}\n`;
    csvContent += `${provincialBudget.value.remainingBudget >= 0 ? 'Remaining Budget / Savings' : 'Budget Excess'},${Math.abs(provincialBudget.value.remainingBudget).toFixed(2)}\n`;
  } else {
    csvContent += 'Monthly Meal Census Report\n';
    csvContent += `Month:,${currentMonth.value}\n`;
    csvContent += `Prepared By:,"${String(preparedByName.value).replace(/"/g, '""')}"\n\n`;
    csvContent += '1. Monthly Summary\n';
    csvContent += `Total Patients,${dohData.value.admissions}\n`;
    csvContent += `Regular Diet Patients,${dohData.value.regularCount || 0}\n`;
    csvContent += `Therapeutic Diet Patients,${dohData.value.therapeuticCount || 0}\n`;
    csvContent += `Total Patient-Days,${dohData.value.patientDays}\n`;
    csvContent += `Average Daily Census,${dohData.value.avgDailyCensus || 0}\n`;
    csvContent += `Total Meals Served,${dohData.value.mealsServed}\n`;
    csvContent += `Total Meal Cost (PHP),${Number(dohData.value.totalMealCost || 0).toFixed(2)}\n`;
    csvContent += `Average Cost per Meal (PHP),${Number(dohData.value.avgCostPerMeal || 0).toFixed(2)}\n`;
    csvContent += `Average Daily Cost per Patient (PHP),${Number(dohData.value.avgDailyCost || 0).toFixed(2)}\n\n`;
    csvContent += '2. Meals Served by Diet Type\n';
    csvContent += 'Diet Type,Patients,Breakfast,Lunch,Dinner,Total Meals,%\n';
    (dohData.value.diets || []).forEach((d) => {
      csvContent += `"${String(d.type || '').replace(/"/g, '""')}",${d.count || 0},${d.breakfast || 0},${d.lunch || 0},${d.dinner || 0},${d.totalMeals || 0},${formatDietShare(d)}%\n`;
    });
    const dohTotalPct = (dohData.value.mealsServed > 0 || dohData.value.admissions > 0) ? '100.0%' : '0.0%';
    csvContent += `TOTAL,${dohData.value.admissions},${dohData.value.meals?.breakfast || 0},${dohData.value.meals?.lunch || 0},${dohData.value.meals?.dinner || 0},${dohData.value.mealsServed},${dohTotalPct}\n`;
  }

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `${activeTab.value === 'provincial' ? 'food_expense' : 'meal_census'}_report_${reportPeriod.value}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- FETCH FUNCTIONS ---
const fetchProvincialData = async () => {
  try {
    const res = await api.get('/reports/provincial', { params: { period: reportPeriod.value } });
    provincialData.value = res.data;
  } catch (error) {
    console.error('Failed to fetch Provincial report data:', error);
  }
};

const fetchDohData = async () => {
  try {
    const res = await api.get('/reports/doh', { params: { period: reportPeriod.value } });
    dohData.value = res.data;
  } catch (error) {
    console.error('Failed to fetch DOH report data:', error);
  }
};

watch(reportPeriod, () => {
  if (activeTab.value === 'doh') fetchDohData();
  if (activeTab.value === 'provincial') fetchProvincialData();
});

watch(activeTab, (newTab) => {
  if (newTab === 'doh') fetchDohData();
  if (newTab === 'provincial') fetchProvincialData();
});

onMounted(() => {
  if (activeTab.value === 'doh') fetchDohData();
  else fetchProvincialData();
});
</script>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
  .reports-container {
    background-color: white !important;
    padding: 0 !important;
    min-height: auto !important;
  }
  .print-area {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    font-family: Arial, Helvetica, sans-serif !important;
  }
  @page {
    size: A4;
    margin: 16mm;
  }
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body {
    color: #000 !important;
  }
}
</style>
