<template>
  <div class="reports-container p-6 bg-gray-50 min-h-screen">
    <!-- Non-printable UI -->
    <div class="no-print mb-6">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div class="flex items-center space-x-4">
          <h1 class="text-2xl font-bold text-gray-800">Dietary Service Reports</h1>
          <input 
            type="month" 
            v-model="reportPeriod" 
            class="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 bg-white outline-none focus:ring-2 focus:ring-blue-500"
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
            :print-tooltip="`Print ${activeTab === 'provincial' ? 'Provincial Capitol Report' : 'DOH Census Report'}`"
            :download-tooltip="`Download ${activeTab === 'provincial' ? 'Provincial Capitol Report' : 'DOH Census Report'} as PDF`"
            theme="blue"
            size="sm"
            :loading="isGeneratingPdf"
            @print="printReport"
            @download="downloadPdfReport"
          />
        </div>
      </div>

      <!-- Tab Switcher -->
      <div class="flex space-x-2 border-b border-gray-200">
        <button 
          @click="activeTab = 'provincial'" 
          :class="['px-4 py-2 font-medium rounded-t-lg transition-colors', activeTab === 'provincial' ? 'bg-white text-blue-700 border-t border-l border-r border-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100']"
        >
          📄 Provincial Capitol Report
        </button>
        <button 
          @click="activeTab = 'doh'" 
          :class="['px-4 py-2 font-medium rounded-t-lg transition-colors', activeTab === 'doh' ? 'bg-white text-blue-700 border-t border-l border-r border-gray-200' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100']"
        >
          🏥 DOH Census Report
        </button>
      </div>
    </div>

    <!-- Printable Area: Provincial -->
    <div v-if="activeTab === 'provincial'" id="print-provincial" class="print-area bg-white shadow-lg p-8 mx-auto border border-gray-200" style="max-width: 210mm; min-height: 297mm;">
      <div class="report-content">
        <!-- Header -->
        <div class="flex items-center justify-center mb-6 border-b-2 border-gray-800 pb-4 print:text-black print:border-black">
          <div class="w-24 h-24 mr-6 flex-shrink-0">
            <img src="@/assets/hospital-seal.png" alt="MOPH Seal" class="w-full h-full object-contain" />
          </div>
          <div class="text-center">
            <p class="text-sm">Republic of the Philippines</p>
            <p class="text-sm font-semibold uppercase">PROVINCE OF MISAMIS ORIENTAL</p>
            <p class="text-base font-bold uppercase mt-1">Misamis Oriental Provincial Hospital - Manticao</p>
            <p class="text-xs">Manticao, Misamis Oriental</p>
          </div>
          <div class="w-24 h-24 ml-6 flex-shrink-0">
            <!-- Empty div for flex centering balance -->
          </div>
        </div>
        <div class="text-center mb-8 print:text-black">
          <h2 class="text-lg font-bold underline uppercase">Monthly Report of Dietary Expenses and Purchases</h2>
          <p class="text-sm mt-1">For the month of: <span class="font-bold underline">{{ currentMonth }}</span></p>
        </div>

        <!-- Summary Metrics Box -->
        <div class="grid grid-cols-2 gap-4 mb-8">
          <div class="border border-gray-400 p-4 print:bg-transparent col-span-2">
            <p class="text-sm text-gray-600 print:text-black">Total Actual Sourcing Expenditure</p>
            <p class="text-xl font-bold text-red-600 print:text-black">₱{{ formatCurrency(provincialData.totalExpenditure) }}</p>
            <p class="text-xs text-gray-500 print:text-gray-700">Sum of all logged market purchases for {{ currentMonth }}</p>
          </div>
        </div>

        <!-- Category Breakdown Table -->
        <div class="mb-8">
          <h4 class="font-bold mb-2 uppercase text-sm border-b border-gray-300 pb-1">Liquidation Report Summary (Appendix 45)</h4>
          <div v-if="provincialData.categories.length === 0" class="text-center py-6 text-gray-400 text-sm border border-dashed border-gray-300 rounded">
            No purchase data found for {{ currentMonth }}.
          </div>
          <table v-else class="w-full text-sm border-collapse border border-gray-400">
            <thead>
              <tr class="bg-gray-100 print:bg-transparent">
                <th class="border border-gray-400 px-3 py-2 text-left">Particulars</th>
                <th class="border border-gray-400 px-3 py-2 text-right">Amount (₱)</th>
                <th class="border border-gray-400 px-3 py-2 text-right">% of Total</th>
                <th class="border border-gray-400 px-3 py-2 text-right">Quantity / Volume</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cat in provincialData.categories" :key="cat.name">
                <td class="border border-gray-400 px-3 py-1">{{ cat.name }}</td>
                <td class="border border-gray-400 px-3 py-1 text-right">{{ formatCurrency(cat.spent) }}</td>
                <td class="border border-gray-400 px-3 py-1 text-right">{{ provincialData.totalExpenditure > 0 ? ((cat.spent / provincialData.totalExpenditure) * 100).toFixed(1) : '0.0' }}%</td>
                <td class="border border-gray-400 px-3 py-1 text-right">{{ cat.volumeLabel || cat.volume }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-bold bg-gray-50 print:bg-transparent">
                <td class="border border-gray-400 px-3 py-1">TOTAL</td>
                <td class="border border-gray-400 px-3 py-1 text-right">{{ formatCurrency(provincialData.totalExpenditure) }}</td>
                <td class="border border-gray-400 px-3 py-1 text-right">100.0%</td>
                <td class="border border-gray-400 px-3 py-1 text-right">-</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Itemized Purchase Log Table -->
        <div class="mb-12">
          <h4 class="font-bold mb-2 uppercase text-sm border-b border-gray-300 pb-1">Report of Disbursements (Appendix 44)</h4>
          <div v-if="provincialData.logs.length === 0" class="text-center py-6 text-gray-400 text-sm border border-dashed border-gray-300 rounded">
            No purchase transactions found for {{ currentMonth }}.
          </div>
          <table v-else class="w-full text-xs border-collapse border border-gray-400">
            <thead>
              <tr class="bg-gray-100 print:bg-transparent">
                <th class="border border-gray-400 px-2 py-1 text-left">Date</th>
                <th class="border border-gray-400 px-2 py-1 text-left">Purchasing Officer</th>
                <th class="border border-gray-400 px-2 py-1 text-left w-1/3">Items Purchased</th>
                <th class="border border-gray-400 px-2 py-1 text-left">Notes/Reference</th>
                <th class="border border-gray-400 px-2 py-1 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in provincialData.logs" :key="log.id">
                <td class="border border-gray-400 px-2 py-1 whitespace-nowrap">{{ formatLogDate(log.date) }}</td>
                <td class="border border-gray-400 px-2 py-1">{{ log.officer }}</td>
                <td class="border border-gray-400 px-2 py-1 truncate max-w-xs">{{ log.items }}</td>
                <td class="border border-gray-400 px-2 py-1">{{ log.notes || '-' }}</td>
                <td class="border border-gray-400 px-2 py-1 text-right font-medium">₱{{ formatCurrency(log.amount) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Sign-off Footer -->
        <div class="flex justify-between mt-16 pt-8">
          <div class="text-center w-1/4">
            <p class="text-left text-xs mb-6">Prepared by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold text-xs uppercase text-gray-900">{{ authStore.currentUser?.name || 'Nutritionist-Dietitian II' }}</p>
            <p class="text-[10px] text-gray-500 uppercase">Nutritionist-Dietitian II</p>
          </div>
          <div class="text-center w-1/4">
            <p class="text-left text-xs mb-6">Certified Correct by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold text-xs uppercase">Supervising Admin Officer</p>
          </div>
          <div class="text-center w-1/4">
            <p class="text-left text-xs mb-6">Approved by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold text-xs uppercase">Chief of Hospital / MO IV</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Printable Area: DOH -->
    <div v-if="activeTab === 'doh'" id="print-doh" class="print-area bg-white shadow-lg p-8 mx-auto border border-gray-200" style="max-width: 210mm; min-height: 297mm;">
      <div class="report-content">
        <!-- Header -->
        <div class="flex items-center justify-center mb-6 border-b-2 border-gray-800 pb-4 print:text-black print:border-black">
          <div class="w-24 h-24 mr-6 flex-shrink-0">
            <img src="@/assets/hospital-seal.png" alt="MOPH Seal" class="w-full h-full object-contain" />
          </div>
          <div class="text-center">
            <p class="text-sm">Republic of the Philippines</p>
            <p class="text-sm font-semibold uppercase">Department of Health - CHD Northern Mindanao</p>
            <p class="text-base font-bold uppercase mt-1">Misamis Oriental Provincial Hospital - Manticao</p>
            <p class="text-xs">Manticao, Misamis Oriental</p>
          </div>
          <div class="w-24 h-24 ml-6 flex-shrink-0">
            <!-- Empty div for flex centering balance -->
          </div>
        </div>
        <div class="text-center mb-8 print:text-black">
          <h2 class="text-lg font-bold underline uppercase">Monthly Nutrition and Dietetics Service (NDS) Census Report</h2>
          <p class="text-sm mt-1">For the month of: <span class="font-bold underline">{{ currentMonth }}</span></p>
        </div>

        <!-- Patient Meal Service Census Summary (100% Pre-Calculated & Automated) -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <div class="border border-gray-400 p-3 text-center rounded bg-gray-50 print:bg-transparent">
            <p class="text-xs text-gray-600 print:text-black mb-1">Total Inpatient Admissions</p>
            <p class="text-2xl font-bold text-blue-900 print:text-black">{{ dohData.admissions }}</p>
            <p class="text-[10px] text-gray-500 mt-1">Therapeutic: {{ dohData.therapeuticCount || 0 }} | Regular: {{ dohData.regularCount || 0 }}</p>
          </div>
          <div class="border border-gray-400 p-3 text-center rounded bg-gray-50 print:bg-transparent">
            <p class="text-xs text-gray-600 print:text-black mb-1">Total Patient Days</p>
            <p class="text-2xl font-bold text-gray-900 print:text-black">{{ dohData.patientDays }}</p>
            <p class="text-[10px] text-gray-500 mt-1">Avg Daily: {{ dohData.avgDailyCensus || 0 }} pts/day</p>
          </div>
          <div class="border border-gray-400 p-3 text-center rounded bg-gray-50 print:bg-transparent">
            <p class="text-xs text-gray-600 print:text-black mb-1">Total Meals Served</p>
            <p class="text-2xl font-bold text-emerald-700 print:text-black">{{ dohData.mealsServed }}</p>
            <p class="text-[10px] text-gray-500 mt-1">B: {{ dohData.meals.breakfast }} | L: {{ dohData.meals.lunch }} | D: {{ dohData.meals.dinner }}</p>
          </div>
          <div class="border border-gray-400 p-3 text-center rounded bg-gray-50 print:bg-transparent">
            <p class="text-xs text-gray-600 print:text-black mb-1">Total Meal Costs</p>
            <p class="text-2xl font-bold text-purple-800 print:text-black">₱{{ formatCurrency(dohData.totalMealCost || 0) }}</p>
            <p class="text-[10px] text-gray-500 mt-1">Avg: ₱{{ formatCurrency(dohData.avgCostPerMeal || 0) }}/meal</p>
          </div>
        </div>

        <!-- Distribution by Clinical Diet Prescription Table -->
        <div class="mb-8">
          <h4 class="font-bold mb-2 uppercase text-sm border-b border-gray-300 pb-1">Distribution by Clinical Diet Prescription</h4>
          <table class="w-full text-sm border-collapse border border-gray-400">
            <thead>
              <tr class="bg-gray-100 print:bg-transparent">
                <th class="border border-gray-400 px-3 py-2 text-left">Prescribed Diet Type</th>
                <th class="border border-gray-400 px-3 py-2 text-center">Total Patients</th>
                <th class="border border-gray-400 px-3 py-2 text-right">% of Total Census</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="diet in dohData.diets" :key="diet.type">
                <td class="border border-gray-400 px-3 py-2 font-medium">{{ diet.type }}</td>
                <td class="border border-gray-400 px-3 py-2 text-center">{{ diet.count }}</td>
                <td class="border border-gray-400 px-3 py-2 text-right">{{ dohData.admissions > 0 ? ((diet.count / dohData.admissions) * 100).toFixed(1) : '0.0' }}%</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="font-bold bg-gray-50 print:bg-transparent">
                <td class="border border-gray-400 px-3 py-2 text-right">TOTAL</td>
                <td class="border border-gray-400 px-3 py-2 text-center">{{ dohData.admissions }}</td>
                <td class="border border-gray-400 px-3 py-2 text-right">100.0%</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Clinical Compliance Indicators (100% Pre-Calculated & Automated) -->
        <div class="mb-12">
          <div class="flex items-center justify-between mb-2 border-b border-gray-300 pb-1">
            <h4 class="font-bold uppercase text-sm">Clinical Compliance Indicators</h4>
            <span class="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 print:hidden">
              ✓ Pre-Calculated by Hospital Clinical Rules
            </span>
          </div>
          <div class="grid grid-cols-3 gap-4">
            <div class="border border-gray-300 p-4 rounded text-center bg-gray-50/50 print:bg-transparent">
              <p class="text-xs text-gray-600 uppercase mb-1 font-semibold">Therapeutic Diet Ratio</p>
              <p class="text-2xl font-bold text-blue-700 print:text-black">{{ dohData.compliance?.therapeuticRatio ?? 0 }}%</p>
              <p class="text-[10px] text-gray-500 mt-1 print:hidden">Calculated from doctor therapeutic diet prescriptions</p>
            </div>
            <div class="border border-gray-300 p-4 rounded text-center bg-gray-50/50 print:bg-transparent">
              <p class="text-xs text-gray-600 uppercase mb-1 font-semibold">Food Safety Incident Rate</p>
              <p class="text-2xl font-bold text-emerald-600 print:text-black">{{ dohData.compliance?.safetyIncidentRate ?? 0 }}%</p>
              <p class="text-[10px] text-gray-500 mt-1 print:hidden">Zero food-safety / allergen reaction incidents</p>
            </div>
            <div class="border border-gray-300 p-4 rounded text-center bg-gray-50/50 print:bg-transparent">
              <p class="text-xs text-gray-600 uppercase mb-1 font-semibold">Budget Compliance Rate</p>
              <p class="text-2xl font-bold text-purple-700 print:text-black">{{ dohData.compliance?.budgetCompliance ?? 100 }}%</p>
              <p class="text-[10px] text-gray-500 mt-1 print:hidden">Meal plans within admin daily budget limit</p>
            </div>
          </div>
        </div>

        <!-- Sign-off Footer -->
        <div class="flex justify-between mt-16 pt-8">
          <div class="text-center w-1/3">
            <p class="text-left text-xs mb-6">Prepared by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold text-xs uppercase text-gray-900">{{ authStore.currentUser?.name || 'Nutritionist-Dietitian II' }}</p>
            <p class="text-[10px] text-gray-500 uppercase">Nutritionist-Dietitian II</p>
          </div>
          <div class="text-center w-1/3">
            <p class="text-left text-xs mb-6">Noted by:</p>
            <div class="border-b border-black mb-1"></div>
            <p class="font-bold text-xs uppercase">Chief of Hospital / MO IV</p>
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

// State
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
const today = new Date();
// Default to previous month — hospitals typically report on the completed prior month.
// This also ensures existing data is visible immediately on first load.
const prevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
const currentYm = `${prevMonth.getFullYear()}-${String(prevMonth.getMonth() + 1).padStart(2, '0')}`;
const reportPeriod = ref(currentYm);

// Utils
const formatCurrency = (val) => {
  return Number(val).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatLogDate = (dateVal) => {
  if (!dateVal) return '-';
  const str = String(dateVal).trim();
  const ymdMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = ymdMatch
    ? new Date(Number(ymdMatch[1]), Number(ymdMatch[2]) - 1, Number(ymdMatch[3]))
    : new Date(str);
  if (isNaN(d.getTime())) return str;
  return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: '2-digit' });
};

const currentMonth = computed(() => {
  if (!reportPeriod.value) return 'Current Month';
  const [year, month] = reportPeriod.value.split('-');
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
});

// Print trigger using isolated iframe to bypass Chrome render bugs
const printReport = () => {
  const printElementId = activeTab.value === 'provincial' ? 'print-provincial' : 'print-doh';
  const contentToPrint = document.getElementById(printElementId);
  
  if (!contentToPrint) return;

  // Create a hidden iframe
  const iframe = document.createElement('iframe');
  iframe.style.position = 'absolute';
  iframe.style.width = '0px';
  iframe.style.height = '0px';
  iframe.style.border = 'none';
  document.body.appendChild(iframe);

  // Extract all stylesheets from the current page
  const styleTags = document.querySelectorAll('style, link[rel="stylesheet"]');
  let headHtml = '';
  styleTags.forEach(tag => {
    headHtml += tag.outerHTML;
  });

  // Write content to the iframe
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Report</title>
        ${headHtml}
        <style>
          /* Normalize print environment */
          body { background: white; margin: 0; padding: 0; }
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

  // Wait for iframe to render, then print
  setTimeout(() => {
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    setTimeout(() => {
      document.body.removeChild(iframe);
    }, 1000);
  }, 250);
};

// Download PDF trigger (independent vector PDF matching active tab & period)
const downloadPdfReport = async () => {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;
  const docLabel = activeTab.value === 'provincial' ? 'Provincial Capitol Report' : 'DOH Census Report';

  try {
    if (activeTab.value === 'provincial') {
      await exportProvincialReportPdf({
        reportPeriod: reportPeriod.value,
        currentMonth: currentMonth.value,
        totalExpenditure: provincialData.value.totalExpenditure || 0,
        categories: provincialData.value.categories || [],
        logs: (provincialData.value.logs || []).map((l) => ({
          ...l,
          formattedDate: formatLogDate(l.date)
        })),
        preparedBy: authStore.currentUser?.name || 'Nutritionist-Dietitian II'
      });
    } else {
      await exportDohCensusReportPdf({
        reportPeriod: reportPeriod.value,
        currentMonth: currentMonth.value,
        dohData: dohData.value,
        preparedBy: authStore.currentUser?.name || 'Nutritionist-Dietitian II'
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
  let csvContent = "data:text/csv;charset=utf-8,";
  
  if (activeTab.value === 'provincial') {
    csvContent += "Provincial Capitol Liquidation Report\n";
    csvContent += `Period:,${currentMonth.value}\n\n`;
    csvContent += "Category Breakdown\n";
    csvContent += "Category,Total Spent (PHP),% of Total,Quantity / Volume\n";
    provincialData.value.categories.forEach(c => {
      const pct = provincialData.value.totalExpenditure > 0
        ? ((c.spent / provincialData.value.totalExpenditure) * 100).toFixed(1)
        : '0.0';
      const safeVol = String(c.volumeLabel || c.volume || 0).replace(/"/g, '""');
      csvContent += `"${String(c.name || '').replace(/"/g, '""')}",${c.spent},${pct}%,"${safeVol}"\n`;
    });
    csvContent += "\nItemized Purchase Log\n";
    csvContent += "Date,Purchasing Officer,Items Purchased,Notes/Reference,Total Amount\n";
    provincialData.value.logs.forEach(l => {
      const safeDate = formatLogDate(l.date);
      const safeOfficer = String(l.officer || 'N/A').replace(/"/g, '""');
      const safeItems = String(l.items || '').replace(/"/g, '""');
      const safeNotes = String(l.notes || '-').replace(/"/g, '""');
      csvContent += `"${safeDate}","${safeOfficer}","${safeItems}","${safeNotes}",${l.amount}\n`;
    });
  } else {
    csvContent += "DOH Statistical & Dietary Census Report\n";
    csvContent += `Period:,${currentMonth.value}\n\n`;
    csvContent += "Summary Metrics\n";
    csvContent += `Total Inpatient Admissions,${dohData.value.admissions}\n`;
    csvContent += `Therapeutic Diet Patients,${dohData.value.therapeuticCount || 0}\n`;
    csvContent += `Regular Diet Patients,${dohData.value.regularCount || 0}\n`;
    csvContent += `Total Patient Days,${dohData.value.patientDays}\n`;
    csvContent += `Average Daily Census,${dohData.value.avgDailyCensus || 0} patients/day\n`;
    csvContent += `Total Meals Served,${dohData.value.mealsServed}\n`;
    csvContent += `Breakfast Meals,${dohData.value.meals?.breakfast || 0}\n`;
    csvContent += `Lunch Meals,${dohData.value.meals?.lunch || 0}\n`;
    csvContent += `Dinner Meals,${dohData.value.meals?.dinner || 0}\n`;
    csvContent += `Total Meal Expenditure,PHP ${(dohData.value.totalMealCost || 0).toFixed(2)}\n`;
    csvContent += `Average Cost Per Meal,PHP ${(dohData.value.avgCostPerMeal || 0).toFixed(2)}\n\n`;
    csvContent += "Diet Distribution\n";
    csvContent += "Diet Type,Count,% of Census\n";
    dohData.value.diets.forEach(d => {
      csvContent += `"${d.type}",${d.count},${(dohData.value.admissions > 0 ? (d.count/dohData.value.admissions*100).toFixed(1) : '0.0')}%\n`;
    });
    csvContent += "\nClinical Compliance Indicators\n";
    csvContent += `Therapeutic Diet Ratio,${dohData.value.compliance?.therapeuticRatio ?? 0}%\n`;
    csvContent += `Food Safety Incident Rate,${dohData.value.compliance?.safetyIncidentRate ?? 0}%\n`;
    csvContent += `Budget Compliance Rate,${dohData.value.compliance?.budgetCompliance ?? 100}%\n`;
  }

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${activeTab.value}_report_${reportPeriod.value}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- DATA REFS ---

const provincialData = ref({
  totalExpenditure: 0,
  categories: [],
  logs: []
});

const dohData = ref({
  admissions: 0,
  patientDays: 0,
  avgDailyCensus: 0,
  mealsServed: 0,
  totalMealCost: 0,
  avgCostPerMeal: 0,
  therapeuticCount: 0,
  regularCount: 0,
  meals: { breakfast: 0, lunch: 0, dinner: 0 },
  diets: [],
  compliance: { therapeuticRatio: 0, safetyIncidentRate: 0, budgetCompliance: 100 }
});

// --- FETCH FUNCTIONS ---

const fetchProvincialData = async () => {
  try {
    const res = await api.get('/reports/provincial', { params: { period: reportPeriod.value } });
    if (res.data && Array.isArray(res.data.logs)) {
      res.data.logs.sort((a, b) => new Date(b.updated_at || b.updatedAt || b.date || 0) - new Date(a.updated_at || a.updatedAt || a.date || 0));
    }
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

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
/* Print Styles */
@media print {
  /* Hide everything outside of print area */
  .no-print {
    display: none !important;
  }
  
  /* Reset background and padding of the container */
  .reports-container {
    background-color: white !important;
    padding: 0 !important;
    min-height: auto !important;
  }

  /* Make sure the print area takes the whole page */
  .print-area {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    font-family: Arial, sans-serif !important;
  }

  /* Force elements to be printed with proper margins */
  @page {
    size: A4;
    margin: 20mm;
  }

  /* Force background colors to print if needed */
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  
  /* Adjust text colors to pure black for better contrast in print */
  body {
    color: #000 !important;
  }
}
</style>
