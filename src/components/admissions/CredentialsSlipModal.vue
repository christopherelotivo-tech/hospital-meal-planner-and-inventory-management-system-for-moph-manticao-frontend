<template>
  <Teleport to="body">
    <transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div v-if="show && credentials" class="fixed inset-0 z-[10010] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <div class="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" @click="handleClose"></div>

        <div
          class="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden border border-gray-100 my-6"
          role="dialog"
          aria-modal="true"
        >
          <!-- Header -->
          <div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-emerald-50/50">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 rounded-xl bg-[#e6f4f1] text-[#00a67e] flex items-center justify-center shrink-0">
                <KeyRound :size="20" />
              </div>
              <div>
                <h3 class="text-base font-bold text-gray-800">
                  {{ mode === 'reset' ? 'Password Reset Credentials Ready' : 'Account Credentials Ready' }}
                </h3>
                <p class="text-xs text-gray-500 mt-0.5">
                  Choose Print or Download PDF to issue the temporary credentials slip.
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="handleClose"
              :disabled="isGeneratingPdf"
              class="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-white/80 transition-colors cursor-pointer disabled:opacity-50"
              aria-label="Close credentials dialog"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- Body -->
          <div class="p-6 space-y-4">
            <!-- Credentials Preview Card -->
            <div class="rounded-xl border border-gray-200 bg-gray-50/70 p-4 space-y-2.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-gray-500">Full Name</span>
                <span class="font-bold text-gray-900 text-right">{{ credentials.name || 'Not provided' }}</span>
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-gray-200/70 pt-2">
                <span class="font-semibold text-gray-500">Role</span>
                <span class="font-semibold text-gray-800">{{ credentials.role || 'Not provided' }}</span>
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-gray-200/70 pt-2">
                <span class="font-semibold text-gray-500">Department</span>
                <span class="font-semibold text-gray-800">{{ credentials.department || 'Not Assigned' }}</span>
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-gray-200/70 pt-2">
                <span class="font-semibold text-gray-500">Username</span>
                <span class="font-mono font-semibold text-gray-800">{{ credentials.username || credentials.email }}</span>
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-gray-200/70 pt-2">
                <span class="font-semibold text-gray-500">Email</span>
                <span class="font-semibold text-gray-800 truncate max-w-[220px]">{{ credentials.email || 'Not provided' }}</span>
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-emerald-200 bg-emerald-50/70 -mx-4 -mb-4 px-4 py-3 rounded-b-xl mt-2">
                <span class="font-bold text-emerald-800">Temporary Password</span>
                <div class="flex items-center gap-2">
                  <span class="font-mono font-bold text-sm text-[#007a5e] bg-white px-2.5 py-1 rounded-lg border border-emerald-200 select-all">
                    {{ credentials.password }}
                  </span>
                  <button
                    type="button"
                    @click="copyTempPassword"
                    class="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                    :title="copied ? 'Copied!' : 'Copy temporary password'"
                  >
                    <Check v-if="copied" :size="15" />
                    <Copy v-else :size="15" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Security Notice -->
            <div class="p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-[11px] text-blue-800 leading-relaxed">
              <strong>Security Notice:</strong> This temporary password is only displayed once during this workflow and cannot be retrieved after closing this dialog.
            </div>

            <!-- Independent Print & Download PDF Actions -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                @click="handlePrint"
                :disabled="isGeneratingPdf"
                class="w-full px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Printer :size="16" />
                <span>Print</span>
              </button>
              <button
                type="button"
                @click="handleDownloadPdf"
                :disabled="isGeneratingPdf"
                class="w-full px-4 py-2.5 rounded-xl bg-[#00a67e] hover:bg-[#008a61] text-white text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Loader2 v-if="isGeneratingPdf" :size="16" class="animate-spin" />
                <Download v-else :size="16" />
                <span>{{ isGeneratingPdf ? 'Generating PDF...' : 'Download PDF' }}</span>
              </button>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-3.5 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button
              type="button"
              @click="handleClose"
              :disabled="isGeneratingPdf"
              class="px-5 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue';
import { KeyRound, X, Printer, Download, Loader2, Copy, Check } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/authStore';
import { exportUserCredentialsPdf } from '@/utils/pdfDocuments';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  mode: {
    type: String,
    default: 'create', // 'create' | 'reset'
    validator: (v) => ['create', 'reset'].includes(v)
  },
  credentials: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['close', 'toast']);
const authStore = useAuthStore();

const isGeneratingPdf = ref(false);
const copied = ref(false);

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function copyTempPassword() {
  if (!props.credentials?.password) return;
  navigator.clipboard?.writeText(props.credentials.password);
  copied.value = true;
  setTimeout(() => { copied.value = false; }, 2000);
}

function handlePrint() {
  if (!props.credentials) return;
  const data = props.credentials;
  const isReset = props.mode === 'reset';
  const heading = isReset ? 'New Temporary Password' : 'User Account Credentials';
  const notice = isReset
    ? '<strong>Password Reset Notice:</strong> On your next login, you will be prompted to set a private password and then log in again using your new password.'
    : '<strong>First-Time Login Notice:</strong> Upon signing in, you will be prompted to change this temporary password and then log in again using your new private password.';

  const html = `<html><head><title>${heading}</title><style>body{font-family:sans-serif;padding:40px;color:#333;} .card{border:2px dashed #ccc;padding:30px;border-radius:12px;max-width:500px;margin:0 auto;} .row{margin-bottom:12px;font-size:14px;} .label{font-weight:bold;display:inline-block;width:120px;color:#666;} h2{text-align:center;color:#00a67e;margin-top:0;}</style></head><body><div class="card"><h2>iPAWDIMS</h2><p style="text-align:center;font-size:11px;color:#4b5563;margin:-10px 0 18px;">Integrated Patient Admission, Ward, Dietary, and Inventory Management System for MOPH-Manticao</p><p style="text-align:center;font-weight:bold;margin-bottom:30px;">${heading}</p><div class="row"><span class="label">Name:</span> ${escapeHtml(data.name || 'Not provided')}</div><div class="row"><span class="label">Role:</span> ${escapeHtml(data.role || 'Not provided')}</div><div class="row"><span class="label">Department:</span> ${escapeHtml(data.department || 'N/A')}</div><hr style="border:0;border-top:1px solid #eee;margin:20px 0;"/><div class="row"><span class="label">Email:</span> ${escapeHtml(data.email || 'Not provided')}</div><div class="row"><span class="label">Username:</span> ${escapeHtml(data.username || data.email || 'Not provided')}</div><div class="row"><span class="label">Password:</span> <strong style="font-family:monospace;font-size:16px;background:#f5f5f5;padding:2px 6px;border-radius:4px;">${escapeHtml(data.password || '')}</strong></div><p style="margin-top:20px;font-size:12px;color:#0f766e;text-align:center;background:#f0fdfa;padding:10px;border-radius:8px;">${notice}</p><p style="margin-top:16px;font-size:11px;color:#888;text-align:center;">Please keep these credentials secure and do not share them with anyone.</p></div></body></html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
  iframe.contentWindow.focus();
  setTimeout(() => {
    iframe.contentWindow.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 2000);
  }, 100);
}

async function handleDownloadPdf() {
  if (isGeneratingPdf.value || !props.credentials) return;
  isGeneratingPdf.value = true;
  const docLabel = props.mode === 'reset' ? 'Password Reset Credentials Slip' : 'User Account Credentials Slip';

  try {
    await exportUserCredentialsPdf({
      mode: props.mode,
      name: props.credentials.name,
      role: props.credentials.role,
      department: props.credentials.department,
      email: props.credentials.email,
      username: props.credentials.username,
      password: props.credentials.password,
      issuedBy: authStore.currentUser?.name || 'Admissions Admin'
    });

    emit('toast', {
      title: 'PDF Generated Successfully',
      message: `Your ${docLabel} PDF is ready. The download has been initiated.`,
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate credentials PDF:', err);
    emit('toast', {
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    isGeneratingPdf.value = false;
  }
}

function handleClose() {
  if (isGeneratingPdf.value) return;
  copied.value = false;
  emit('close');
}
</script>
