<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="bg-gradient-to-r from-emerald-600 to-green-500 rounded-2xl p-5 md:p-8 text-white shadow-lg relative overflow-hidden">
      <div class="relative z-10">
        <h2 class="font-caprasimo text-2xl md:text-3xl mb-2 tracking-wide text-shadow-sm">Food Exchange & AI Hub</h2>
        <p class="font-dm-sans text-emerald-50 text-sm md:text-base max-w-2xl leading-relaxed">
          Your digital assistant for macronutrient calculations and meal planning. 
          Use the reference tables for standard Philippine food exchanges or let the AI instantly generate menus for you.
        </p>
      </div>
      <div class="absolute right-0 bottom-0 opacity-20 transform translate-x-4 translate-y-4">
        <Sparkles :size="80" class="md:w-[120px] md:h-[120px]" />
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2 bg-gray-100 p-1.5 rounded-xl w-full sm:w-max shadow-inner">
      <button 
        @click="activeTab = 'table'" 
        class="px-5 py-2.5 sm:py-2 rounded-lg font-semibold text-sm transition-all flex items-center justify-center space-x-2"
        :class="activeTab === 'table' ? 'bg-white text-emerald-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'"
      >
        <Table2 :size="16" />
        <span>Reference Tables</span>
      </button>
      <button 
        @click="activeTab = 'ai'" 
        class="px-5 py-2.5 sm:py-2 rounded-lg font-semibold text-sm transition-all flex items-center justify-center space-x-2"
        :class="activeTab === 'ai' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'"
      >
        <Sparkles :size="16" />
        <span>AI Menu Assistant</span>
      </button>
    </div>

    <!-- Tab 1: Reference Table -->
    <div v-if="activeTab === 'table'" class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div class="p-4 md:p-6 border-b border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-base md:text-lg font-bold text-gray-900 flex items-center space-x-2">
            <BookOpen :size="18" class="text-emerald-600 shrink-0" />
            <span>Philippine Food Exchange List</span>
          </h3>
          <p class="text-xs md:text-sm text-gray-500 mt-1">Standard macronutrients per 1 exchange based on FNRI guidelines.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button v-if="!isEditingTable" @click="isEditingTable = true" class="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center space-x-2 cursor-pointer">
            <Edit2 :size="16" />
            <span>Edit</span>
          </button>
          <button v-if="isEditingTable" @click="resetTable" class="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors flex items-center justify-center space-x-2 cursor-pointer">
            <RotateCcw :size="16" />
            <span>Reset</span>
          </button>
          <button v-if="isEditingTable" @click="saveTable" class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors flex items-center justify-center space-x-2 shadow-sm cursor-pointer">
            <Save :size="16" />
            <span>Save</span>
          </button>
          <PrintDownloadActions
            v-if="!isEditingTable"
            print-label="Print"
            download-label="Download PDF"
            print-tooltip="Print Philippine Food Exchange List"
            download-tooltip="Download Philippine Food Exchange List as PDF"
            theme="soft-emerald"
            size="sm"
            :loading="isGeneratingTablePdf"
            @print="printTable"
            @download="downloadExchangeListPdf"
          />
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-100/50">
              <th class="p-4 font-semibold text-sm text-gray-700 border-b border-gray-200">Food Group</th>
              <th class="p-4 font-semibold text-sm text-gray-700 border-b border-gray-200 text-center">CHO (g)</th>
              <th class="p-4 font-semibold text-sm text-gray-700 border-b border-gray-200 text-center">PRO (g)</th>
              <th class="p-4 font-semibold text-sm text-gray-700 border-b border-gray-200 text-center">FAT (g)</th>
              <th class="p-4 font-semibold text-sm text-gray-700 border-b border-gray-200 text-center">Energy (kcal)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-sm">
            <tr v-for="(item, idx) in exchangeList" :key="idx" class="hover:bg-gray-50" :class="{ 'bg-emerald-50/30': item.isBold }">
              <td class="p-4" :class="{ 'font-bold text-gray-900': item.isBold, 'font-medium text-gray-900': !item.isBold }">
                <input v-if="isEditingTable" v-model="item.group" @input="item.group = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" type="text" class="w-full px-2 py-1 border border-gray-200 rounded outline-none focus:border-emerald-500" />
                <span v-else>{{ item.group }}</span>
              </td>
              <td class="p-4 text-center" :class="{ 'font-bold text-gray-700': item.isBold, 'text-gray-600': !item.isBold }">
                <input v-if="isEditingTable" v-model.number="item.cho" type="number" step="any" class="w-16 mx-auto px-2 py-1 text-center border border-gray-200 rounded outline-none focus:border-emerald-500" />
                <span v-else>{{ item.cho }}</span>
              </td>
              <td class="p-4 text-center" :class="{ 'font-bold text-gray-700': item.isBold, 'text-gray-600': !item.isBold }">
                <input v-if="isEditingTable" v-model.number="item.pro" type="number" step="any" class="w-16 mx-auto px-2 py-1 text-center border border-gray-200 rounded outline-none focus:border-emerald-500" />
                <span v-else>{{ item.pro }}</span>
              </td>
              <td class="p-4 text-center" :class="{ 'font-bold text-gray-700': item.isBold, 'text-gray-600': !item.isBold }">
                <input v-if="isEditingTable" v-model.number="item.fat" type="number" step="any" class="w-16 mx-auto px-2 py-1 text-center border border-gray-200 rounded outline-none focus:border-emerald-500" />
                <span v-else>{{ item.fat }}</span>
              </td>
              <td class="p-4 text-center" :class="{ 'font-bold text-emerald-700': item.isBold, 'font-semibold text-emerald-600': !item.isBold }">
                <input v-if="isEditingTable" v-model.number="item.energy" type="number" step="any" class="w-16 mx-auto px-2 py-1 text-center border border-gray-200 rounded outline-none focus:border-emerald-500" />
                <span v-else>{{ item.energy }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Tab 2: AI Chatbot -->
    <div v-if="activeTab === 'ai'" class="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-purple-100 flex flex-col h-[calc(100vh-250px)] min-h-[500px] max-h-[700px] overflow-hidden">
      <!-- Chat Header -->
      <div class="px-4 md:px-6 py-3 border-b border-purple-100 bg-gradient-to-r from-purple-50 via-white to-amber-50/50 flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0">
        <!-- Left: AI Assistant Title & Engine Badge -->
        <div class="flex items-center space-x-3 shrink-0">
          <div class="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white shadow-sm shrink-0">
            <Sparkles :size="20" />
          </div>
          <div>
            <h3 class="font-bold text-gray-900 text-sm md:text-base leading-tight">Dietitian AI Assistant</h3>
            <p class="text-[10px] md:text-xs text-purple-600 font-medium">Powered by Food Exchange Engine</p>
          </div>
        </div>

        <!-- Right Side: AI Clinical Disclaimer + Action Button -->
        <div class="flex items-center gap-2.5 flex-1 md:max-w-xl justify-end">
          <div class="p-2 px-3 bg-amber-50/90 border border-amber-200/90 rounded-xl flex items-start sm:items-center space-x-2 text-[11px] text-amber-900 shadow-2xs leading-snug">
            <AlertTriangle :size="15" class="text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
            <p class="leading-tight">
              <strong class="font-bold text-amber-950">Disclaimer:</strong> AI suggestions are for reference only and may occasionally make mistakes. All AI-generated meal plans must be reviewed and approved by a licensed Dietitian.
            </p>
          </div>
          <button @click="messages = [initialMessage]" class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors shrink-0" title="Clear Chat">
            <RefreshCw :size="18" />
          </button>
        </div>
      </div>

      <!-- Chat Messages -->
      <div class="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50" ref="chatContainer">
        <div v-for="(msg, index) in messages" :key="index" class="flex" :class="msg.role === 'user' ? 'justify-end' : 'justify-start'">
          
          <!-- AI Avatar -->
          <div v-if="msg.role === 'ai'" class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white shrink-0 mr-3 mt-1 shadow-sm">
            <Sparkles :size="14" />
          </div>

          <!-- Message Bubble -->
          <div class="max-w-[85%] md:max-w-[80%] rounded-2xl px-4 py-3 md:px-5 md:py-3.5 shadow-sm group relative" :class="msg.role === 'user' ? 'bg-purple-600 text-white rounded-tr-sm' : 'bg-white border border-gray-100 text-gray-800 rounded-tl-sm'">
            <!-- Markdown Rendering for AI -->
            <div v-if="msg.role === 'ai'" class="prose prose-sm prose-purple max-w-none font-dm-sans leading-relaxed text-[13px] md:text-sm" v-html="renderMarkdown(msg.content)"></div>
            <div v-else class="font-dm-sans text-[13px] md:text-sm">{{ msg.content }}</div>

            <!-- Print & Download PDF Actions (Only for AI messages) -->
            <div
              v-if="msg.role === 'ai' && index > 0"
              class="mt-3 pt-2.5 border-t border-gray-100 flex flex-wrap items-center justify-end gap-2"
            >
              <button
                type="button"
                @click="printAIResponse(msg.content)"
                :disabled="generatingAiIndex === index"
                class="px-2.5 py-1.5 text-xs font-semibold text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors border border-gray-200 hover:border-emerald-200 bg-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Print this plan for patient"
              >
                <Printer :size="14" />
                <span>Print</span>
              </button>
              <button
                type="button"
                @click="downloadAIResponsePdf(msg.content, index)"
                :disabled="generatingAiIndex !== null"
                class="px-2.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                title="Download this dietary plan as PDF"
              >
                <Loader2 v-if="generatingAiIndex === index" :size="14" class="animate-spin" />
                <Download v-else :size="14" />
                <span>{{ generatingAiIndex === index ? 'Generating PDF...' : 'Download PDF' }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="isTyping" class="flex justify-start">
          <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white shrink-0 mr-3 mt-1 shadow-sm">
            <Sparkles :size="14" />
          </div>
          <div class="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm flex items-center space-x-2">
            <div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
            <div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
            <div class="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
          </div>
        </div>
      </div>

      <!-- Chat Input -->
      <div class="p-4 bg-white border-t border-gray-100 shrink-0">
        <form @submit.prevent="sendMessage" class="relative flex items-center">
          <input 
            v-model="newMessage" @input="newMessage = $event.target.value.charAt(0).toUpperCase() + $event.target.value.slice(1)" 
            type="text" 
            placeholder="E.g., Generate a 1500 kcal diabetic menu using Filipino foods..." 
            class="w-full pl-5 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none transition-all font-dm-sans text-sm"
            :disabled="isTyping"
          />
          <button 
            type="submit" 
            :disabled="!newMessage.trim() || isTyping"
            class="absolute right-2 p-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center"
          >
            <Send :size="18" />
          </button>
        </form>
        <div class="mt-3 flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
          <button @click="newMessage = 'Recommend me a Filipino meal with 150 pesos with 1500 kcal for breakfast'" class="shrink-0 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-full text-xs font-medium transition-colors border border-purple-200">₱150 Breakfast Menu</button>
          <button @click="newMessage = 'Generate a 1500 kcal Diabetic Diet menu'" class="shrink-0 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-full text-xs font-medium transition-colors border border-purple-200">1500 kcal Diabetic</button>
          <button @click="newMessage = 'Create a High Protein (100g) meal pattern'" class="shrink-0 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-full text-xs font-medium transition-colors border border-purple-200">High Protein Pattern</button>
        </div>

        <!-- Input Footer Disclaimer -->
        <p class="mt-2.5 text-[11px] text-gray-500 text-center flex items-center justify-center gap-1.5">
          <AlertTriangle :size="12" class="text-amber-500 shrink-0" />
          <span>Disclaimer: AI suggestions are for reference only and may occasionally make mistakes. All AI-generated meal plans must be reviewed and approved by a licensed Dietitian.</span>
        </p>
      </div>
    </div>
  </div>
  <!-- Reset Confirm Modal -->
  <ConfirmDialog
    :show="showResetConfirm"
    title="Reset Table"
    message="Are you sure you want to reset the table to its default values?"
    confirmText="Reset Table"
    variant="warning"
    @cancel="showResetConfirm = false"
    @confirm="confirmReset"
  />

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
</template>

<script setup>
import { ref, nextTick } from 'vue';
import {
  Sparkles,
  AlertTriangle, 
  Table2, 
  BookOpen, 
  Printer, 
  Download,
  Loader2,
  RefreshCw, 
  Send, 
  Edit2,
  Save,
  RotateCcw
} from 'lucide-vue-next';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import api from '@/utils/api';
import { useAuthStore } from '@/stores/authStore';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { exportFoodExchangeListPdf, exportAiDietaryPlanPdf } from '@/utils/pdfDocuments';

const authStore = useAuthStore();
const activeTab = ref('table');
const isGeneratingTablePdf = ref(false);
const generatingAiIndex = ref(null);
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

// Editable Exchange Table
const defaultExchangeList = [
  { group: "Milk (Cow's, Whole)", cho: '12', pro: '8', fat: '10', energy: '170' },
  { group: "Vegetable A (Raw/Leafy)", cho: '-', pro: '-', fat: '-', energy: 'Free' },
  { group: "Vegetable B (Starchy/Cooked)", cho: '3', pro: '1', fat: '-', energy: '16' },
  { group: "Fruit", cho: '10', pro: '-', fat: '-', energy: '40' },
  { group: "Rice / Carbohydrates", cho: '23', pro: '2', fat: '-', energy: '100', isBold: true },
  { group: "Meat (Low Fat)", cho: '-', pro: '8', fat: '1', energy: '41' },
  { group: "Meat (Medium Fat)", cho: '-', pro: '8', fat: '5', energy: '77' },
  { group: "Fat", cho: '-', pro: '-', fat: '5', energy: '45' },
  { group: "Sugar", cho: '5', pro: '-', fat: '-', energy: '20' },
];

const getStoredExchangeList = () => {
  try {
    const raw = localStorage.getItem('moph_food_exchange_list');
    if (raw && raw !== 'undefined' && raw !== 'null') {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to parse moph_food_exchange_list from localStorage:', e);
  }
  return JSON.parse(JSON.stringify(defaultExchangeList));
};

const exchangeList = ref(getStoredExchangeList());
const isEditingTable = ref(false);
const showResetConfirm = ref(false);

function saveTable() {
  localStorage.setItem('moph_food_exchange_list', JSON.stringify(exchangeList.value));
  isEditingTable.value = false;
}

function resetTable() {
  showResetConfirm.value = true;
}

function confirmReset() {
  exchangeList.value = JSON.parse(JSON.stringify(defaultExchangeList));
  saveTable();
  showResetConfirm.value = false;
}

const printTable = () => {
  const printWindow = window.open('', '_blank');
  
  let tableRows = '';
  exchangeList.value.forEach(item => {
    tableRows += `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; ${item.isBold ? 'font-weight: bold;' : ''}">${item.group}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.cho}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.pro}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center;">${item.fat}</td>
        <td style="padding: 10px; border-bottom: 1px solid #ddd; text-align: center; ${item.isBold ? 'font-weight: bold; color: #047857;' : ''}">${item.energy}</td>
      </tr>
    `;
  });

  printWindow.document.write(`
    <html>
      <head>
        <title>Philippine Food Exchange List</title>
        <style>
          body { font-family: sans-serif; color: #333; padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { padding: 12px; background-color: #f8f9fa; border-bottom: 2px solid #ddd; text-align: center; }
          th:first-child { text-align: left; }
          h2 { color: #059669; margin-bottom: 5px; }
          p { margin-top: 0; color: #666; font-size: 14px; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <h2>Philippine Food Exchange List</h2>
        <p>Standard macronutrients per 1 exchange based on FNRI guidelines.</p>
        <table>
          <thead>
            <tr>
              <th>Food Group</th>
              <th>CHO (g)</th>
              <th>PRO (g)</th>
              <th>FAT (g)</th>
              <th>Energy (kcal)</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
        <script>
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        <\/script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

// Chat System
const isTyping = ref(false);
const newMessage = ref('');
const chatContainer = ref(null);

const initialMessage = {
  role: 'ai',
  content: "Hello! I am your Dietary Assistant. I can help you calculate Food Exchanges, generate Daily Food Plans (macros), or create sample Filipino menus based on DOH standards. What would you like to calculate today?\n\n> ⚠️ *Disclaimer: AI suggestions are for reference only and may occasionally make mistakes. All AI-generated meal plans must be reviewed and approved by a licensed Dietitian.*"
};

const messages = ref([initialMessage]);

// Smarter mock responder that detects keywords
const getMockResponse = (prompt) => {
  const p = prompt.toLowerCase();
  
  if (p.includes('150 pesos') || p.includes('breakfast')) {
    return `Here is a **Budget Filipino Breakfast** matching a portion of a 1500 kcal daily plan:

### Macronutrient Breakdown (Breakfast Portion - ~450 kcal)
* **Carbohydrates:** 65g
* **Protein:** 20g
* **Fat:** 12g

### Sample Menu & Estimated Cost
* **1.5 cups Garlic Rice (Sinangag):** ₱25
* **2 pieces Daing na Bangus (small):** ₱75
* **1 Boiled Egg:** ₱15
* **1 slice fresh Papaya:** ₱20
* **Total Cost:** ₱135 (Under budget!)

*This adheres perfectly to the Philippine Food Exchange guidelines for a balanced morning meal.*`;
  }

  if (p.includes('protein')) {
    return `Here is a **High Protein Pattern (100g)** based on the Food Exchange List:

### Daily Food Plan (Macros)
* **Carbohydrates:** 250g (1000 kcal)
* **Protein:** 100g (400 kcal)
* **Fat:** 65g (585 kcal)
* **Energy:** ~2000 kcal

### Sample Filipino Menu
* **Breakfast:** 2 Eggs (scrambled), 1 cup Garlic Rice, 1 glass Skim Milk
* **Lunch:** Beef Broccoli (150g beef), 1.5 cups Rice, 1 slice Papaya
* **Dinner:** Grilled Tuna (150g), 1.5 cups Rice, Steamed Kang-kong

*Would you like me to instantly add this menu to your Dish Menu database?*`;
  }
  
  if (p.includes('sodium') || p.includes('fat') || p.includes('hypertension')) {
    return `Here is a **Low Sodium / Low Fat Menu** based on the Food Exchange List:

### Daily Food Plan (Macros)
* **Sodium limit:** < 2000mg/day
* **Fat limit:** 40g (360 kcal)

### Sample Filipino Menu (No added salt/patis)
* **Breakfast:** 1 cup Oatmeal with fresh Banana, 1 Boiled Egg
* **Lunch:** Sinigang na Isda (using tamarind, no MSG), 1 cup Brown Rice
* **Dinner:** Baked Chicken Breast (Lemon/Garlic marinade), Steamed Veggies

*Would you like me to instantly add this menu to your Dish Menu database?*`;
  }

  // Default response (Diabetic)
  return `Here is a **1500 kcal Diabetic Menu** based on the Philippine Food Exchange List:

### Daily Food Plan (Macros)
* **Carbohydrates:** 200g (800 kcal)
* **Protein:** 60g (240 kcal)
* **Fat:** 50g (450 kcal)

### Sample Filipino Menu
* **Breakfast:** 1 cup Oatmeal, 1 Boiled Egg, 1 slice Papaya
* **Lunch:** 1 cup Brown Rice, Chicken Tinola (100g breast)
* **Dinner:** 1 cup Brown Rice, Grilled Bangus (60g), Steamed Okra

*Would you like me to instantly add this menu to your Dish Menu database?*`;
};

const renderMarkdown = (text) => {
  return DOMPurify.sanitize(marked.parse(text));
};

const scrollToBottom = async () => {
  await nextTick();
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
  }
};

const sendMessage = async () => {
  if (!newMessage.value.trim() || isTyping.value) return;

  // Add user message
  messages.value.push({
    role: 'user',
    content: newMessage.value
  });
  
  const userPrompt = newMessage.value;
  newMessage.value = '';
  isTyping.value = true;
  scrollToBottom();

  try {
    // Call the real backend Gemini AI
    const response = await api.post('/chat/food-exchange', {
      prompt: userPrompt
    });
    
    isTyping.value = false;
    messages.value.push({
      role: 'ai',
      content: response.data.message
    });
    scrollToBottom();
  } catch (error) {
    isTyping.value = false;
    const errorDetail = error?.response?.data?.message || error?.response?.status || error?.message || 'Unknown error';
    messages.value.push({
      role: 'ai',
      content: `⚠️ **Connection Error:** Could not reach the AI service.\n\n**Reason:** \`${errorDetail}\`\n\nPlease check that your Laravel server is running and your \`GROQ_API_KEY\` is set in \`.env\`.`
    });
    scrollToBottom();
    console.error("AI API Error:", error?.response?.data || error);
  }
};

const printAIResponse = (content) => {
  const htmlContent = renderMarkdown(content);
  const printWindow = window.open('', '_blank');
  
  printWindow.document.write(`
    <html>
      <head>
        <title>Dietary Plan & Food Exchanges</title>
        <style>
          body { font-family: 'Inter', sans-serif; padding: 40px; color: #1f2937; max-width: 800px; margin: 0 auto; line-height: 1.6; }
          .header { border-bottom: 2px solid #10b981; padding-bottom: 20px; margin-bottom: 30px; }
          .header h1 { margin: 0; color: #047857; font-size: 24px; }
          .header p { margin: 5px 0 0 0; color: #6b7280; font-size: 14px; }
          h3 { color: #4c1d95; margin-top: 30px; font-size: 18px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
          ul { padding-left: 20px; }
          li { margin-bottom: 8px; }
          strong { color: #111827; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>MOPH - Manticao Dietary Plan</h1>
          <p>Generated by Dietitian AI Assistant | Date: ${new Date().toLocaleDateString()}</p>
        </div>
        <div class="content">
          ${htmlContent}
        </div>
        <div style="margin-top: 30px; padding: 12px 16px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; font-size: 11px; color: #92400e; line-height: 1.5;">
          <strong>Disclaimer:</strong> AI suggestions are for reference only and may occasionally make mistakes. All AI-generated meal plans must be reviewed and approved by a licensed Dietitian.
        </div>
        <script>
          setTimeout(() => {
            window.print();
            window.close();
          }, 500);
        <\/script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

const downloadExchangeListPdf = async () => {
  if (isGeneratingTablePdf.value) return;
  isGeneratingTablePdf.value = true;
  try {
    await exportFoodExchangeListPdf({
      exchangeList: exchangeList.value,
      preparedBy: authStore.currentUser?.name || 'Dietitian'
    });
    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Philippine Food Exchange List PDF is ready. The download has been initiated.',
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate Food Exchange List PDF:', err);
    showToast({
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    isGeneratingTablePdf.value = false;
  }
};

const downloadAIResponsePdf = async (content, idx) => {
  if (generatingAiIndex.value !== null) return;
  generatingAiIndex.value = idx;
  try {
    await exportAiDietaryPlanPdf({
      markdownContent: content,
      preparedBy: authStore.currentUser?.name || 'Dietitian'
    });
    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Dietary Plan PDF is ready. The download has been initiated.',
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate AI Dietary Plan PDF:', err);
    showToast({
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    generatingAiIndex.value = null;
  }
};

function toTitleCase(str) {
  if (!str) return '';
  return str.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.prose :deep(h3) {
  color: #581c87; /* text-purple-900 */
  margin-top: 1rem; /* mt-4 */
  margin-bottom: 0.5rem; /* mb-2 */
  font-weight: 700; /* font-bold */
  font-size: 1rem; /* text-base */
  line-height: 1.5rem;
}
.prose :deep(ul) {
  list-style-type: disc; /* list-disc */
  padding-left: 1.25rem; /* pl-5 */
  margin-bottom: 1rem; /* mb-4 */
}
.prose :deep(li) {
  color: #374151; /* text-gray-700 */
  margin-top: 0.25rem; /* space-y-1 equivalent */
}
.prose :deep(strong) {
  color: #111827; /* text-gray-900 */
}
</style>
