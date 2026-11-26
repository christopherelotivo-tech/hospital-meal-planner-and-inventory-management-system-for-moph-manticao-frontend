<template>
  <div class="space-y-6 w-full max-w-full overflow-x-hidden pb-8">

    <!-- Header -->
    <div class="w-full rounded-2xl shadow-sm px-6 py-8 flex flex-wrap justify-between items-center gap-4 text-white bg-gradient-to-r from-[#007a5e] to-[#00c49a]">
      <div>
        <h2 class="text-2xl font-semibold tracking-tight">Hospital Reports</h2>
        <p class="text-green-100 text-sm mt-1">Patient census, dietary compliance, and activity overview</p>
      </div>
      <PrintDownloadActions
        print-label="Print Report"
        download-label="Download PDF"
        print-tooltip="Print Hospital Activity & Census Report"
        download-tooltip="Download Hospital Activity & Census Report as PDF"
        theme="glass"
        :loading="isGeneratingPdf"
        @print="printReport"
        @download="downloadReportPdf"
      />
    </div>

    <!-- Patient Census Cards -->
    <div>
      <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Patient Census</h3>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 border-l-4 border-l-[#00a67e]">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Active</p>
          <h3 class="text-3xl font-bold text-[#00a67e]">{{ activePatients }}</h3>
          <p class="text-xs text-slate-400 mt-1">Currently admitted</p>
        </div>
        <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 border-l-4 border-l-slate-400">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Discharged</p>
          <h3 class="text-3xl font-bold text-slate-500">{{ dischargedPatients }}</h3>
          <p class="text-xs text-slate-400 mt-1">Total discharged</p>
        </div>
        <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-5 border-l-4 border-l-blue-400">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Records</p>
          <h3 class="text-3xl font-bold text-blue-500">{{ totalPatients }}</h3>
          <p class="text-xs text-slate-400 mt-1">All time patients</p>
        </div>
      </div>
    </div>

    <!-- Diet Compliance + User Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

      <!-- Diet Compliance -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center space-x-2">
          <ClipboardList :size="18" class="text-[#00a67e]" />
          <span>Dietary Compliance</span>
        </h3>
        <div class="space-y-4">
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span class="text-slate-600 font-medium">With Active Prescription</span>
              <span class="font-bold text-[#00a67e]">{{ withPrescription }} patients</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2.5">
              <div class="bg-[#00a67e] h-2.5 rounded-full transition-all duration-500" :style="{ width: prescriptionRate + '%' }"></div>
            </div>
            <p class="text-xs text-slate-400 mt-1">{{ prescriptionRate }}% of active patients</p>
          </div>
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span class="text-slate-600 font-medium">With Meal Assignment Today</span>
              <span class="font-bold text-blue-600">{{ withMealToday }} patients</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2.5">
              <div class="bg-blue-500 h-2.5 rounded-full transition-all duration-500" :style="{ width: mealRate + '%' }"></div>
            </div>
            <p class="text-xs text-slate-400 mt-1">{{ mealRate }}% of active patients</p>
          </div>
          <div>
            <div class="flex justify-between text-sm mb-1">
              <span class="text-slate-600 font-medium">No Prescription Yet</span>
              <span class="font-bold text-red-500">{{ withoutPrescription }} patients</span>
            </div>
            <div class="w-full bg-slate-100 rounded-full h-2.5">
              <div class="bg-red-400 h-2.5 rounded-full transition-all duration-500" :style="{ width: (100 - prescriptionRate) + '%' }"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- User Summary -->
      <div class="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <h3 class="font-bold text-slate-800 mb-4 flex items-center space-x-2">
          <Users :size="18" class="text-[#00a67e]" />
          <span>Staff Accounts</span>
        </h3>
        <div class="space-y-3">
          <div v-for="role in roleBreakdown" :key="role.name" class="flex items-center justify-between p-3 rounded-lg bg-slate-50">
            <div class="flex items-center space-x-3">
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" :style="{ background: role.color }">
                {{ role.name.charAt(0) }}
              </div>
              <span class="text-sm font-medium text-slate-700">{{ role.name }}</span>
            </div>
            <span class="text-sm font-bold text-slate-800 bg-white border border-slate-200 px-3 py-1 rounded-full">{{ role.count }}</span>
          </div>
        </div>
        <div class="mt-4 pt-4 border-t border-slate-100 flex justify-between">
          <span class="text-sm font-bold text-slate-600">Total Staff</span>
          <span class="text-sm font-bold text-[#00a67e]">{{ totalUsers }}</span>
        </div>
      </div>
    </div>

    <!-- Activity Log -->
    <div class="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <h3 class="font-bold text-slate-800 flex items-center space-x-2">
          <ActivityIcon :size="18" class="text-[#00a67e]" />
          <span>Recent Activity Log</span>
        </h3>
        <span class="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full">{{ activityLogs.length }} entries</span>
      </div>
      <div class="divide-y divide-slate-50 max-h-80 overflow-y-auto">
        <div v-for="log in activityLogs.slice(0, 20)" :key="log.id" class="flex items-center space-x-4 px-5 py-3 hover:bg-slate-50 transition-colors">
          <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0" :class="log.type === 'admission' ? 'bg-green-100 text-green-600' : log.type === 'discharge' ? 'bg-slate-100 text-slate-600' : log.type === 'diet_changed' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'">
            <UserCheck v-if="log.type === 'admission'" :size="14" />
            <LogOut v-else-if="log.type === 'discharge'" :size="14" />
            <RefreshCw v-else :size="14" />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-slate-800 truncate">{{ log.name }}</p>
            <p class="text-xs text-slate-500">{{ log.action }}</p>
          </div>
          <p class="text-xs text-slate-400 shrink-0">{{ formatTime(log.time) }}</p>
        </div>
        <div v-if="activityLogs.length === 0" class="py-8 text-center text-sm text-slate-400">No activity recorded yet.</div>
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
import { ref, computed, onMounted } from 'vue';
import { useDataStore, getLocalDateStr } from '@/stores/dataStore';
import { useAuthStore } from '@/stores/authStore';
import hospitalSealUrl from '@/assets/hospital-seal.png';
import { ClipboardList, Users, UserCheck, LogOut, RefreshCw } from 'lucide-vue-next';
import { Activity as ActivityIcon } from 'lucide-vue-next';
import PrintDownloadActions from '@/components/common/PrintDownloadActions.vue';
import ToastNotification from '@/components/common/ToastNotification.vue';
import { exportHospitalReportPdf } from '@/utils/pdfDocuments';

const dataStore = useDataStore();

onMounted(async () => {
  await dataStore.fetchActivityLogs();
});

const totalPatients = computed(() => (dataStore.patients || []).length);
const activePatients = computed(() => (dataStore.patients || []).filter(function(p) { return p && p.status === 'Active'; }).length);
const dischargedPatients = computed(() => (dataStore.patients || []).filter(function(p) { return p && p.status === 'Discharged'; }).length);

const activePatientsIds = computed(() => (dataStore.patients || []).filter(function(p) { return p && p.status === 'Active'; }).map(function(p) { return p.id; }));

const withPrescription = computed(() => {
  const ids = new Set((dataStore.prescriptions || []).filter(function(rx) { return rx && rx.status === 'Active'; }).map(function(rx) { return rx.patientId; }));
  return activePatientsIds.value.filter(function(id) { return ids.has(id); }).length;
});

const withoutPrescription = computed(() => activePatients.value - withPrescription.value);

const prescriptionRate = computed(() => activePatients.value === 0 ? 0 : Math.round((withPrescription.value / activePatients.value) * 100));

const withMealToday = computed(() => {
  const today = getLocalDateStr();
  const ids = new Set((dataStore.mealAssignments || []).filter(function(m) { return m && m.date === today; }).map(function(m) { return m.patientId; }));
  return activePatientsIds.value.filter(function(id) { return ids.has(id); }).length;
});

const mealRate = computed(() => activePatients.value === 0 ? 0 : Math.round((withMealToday.value / activePatients.value) * 100));

const totalUsers = computed(() => (dataStore.users || []).length);

const roleBreakdown = computed(() => {
  const roles = ['Doctor', 'Dietitian', 'Purchasing Officer', 'Kitchen Staff', 'Food Server'];
  const colors = ['#3b82f6', '#8b5cf6', '#4f46e5', '#ef4444', '#f59e0b'];
  return roles.map(function(role, i) {
    return {
      name: role,
      count: (dataStore.users || []).filter(function(u) { return u && u.role === role; }).length,
      color: colors[i]
    };
  });
});

const activityLogs = computed(() => {
  return [...(dataStore.activityLogs || [])].sort((a, b) => {
    const timeA = a.updatedAt ? new Date(a.updatedAt).getTime() : (a.time ? new Date(a.time).getTime() : 0);
    const timeB = b.updatedAt ? new Date(b.updatedAt).getTime() : (b.time ? new Date(b.time).getTime() : 0);
    return timeB - timeA;
  });
});

function formatTime(timeStr) {
  if (!timeStr) return '';
  const str = String(timeStr).includes(' ') && !String(timeStr).includes('T') ? String(timeStr).replace(' ', 'T') : timeStr;
  const d = new Date(str);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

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

function printReport() {
  openPrintableReport();
}

async function downloadReportPdf() {
  if (isGeneratingPdf.value) return;
  isGeneratingPdf.value = true;

  try {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const referenceNo = `HR-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
    const generatedDate = now.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
    const generatedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    const preparedBy = authStore.currentUser?.name || 'Admissions Admin';

    const active = activePatients.value;
    const discharged = dischargedPatients.value;
    const total = totalPatients.value;
    const otherStatus = Math.max(0, total - active - discharged);
    const noRxRate = active === 0 ? 0 : Math.max(0, 100 - prescriptionRate.value);

    const users = dataStore.users || [];
    const staffRows = [
      'Admissions Admin',
      'Doctor',
      'Dietitian',
      'Purchasing Officer',
      'Kitchen Staff',
      'Food Server'
    ].map((name) => ({ name, count: users.filter((u) => u && u.role === name).length }));

    const formattedLogs = activityLogs.value.map((log) => {
      const d = parseLogDate(log.time || log.createdAt);
      const formattedDateTime = d
        ? `${d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: '2-digit' })}\n${d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })}`
        : '—';
      return {
        formattedDateTime,
        name: log.name || '—',
        humanType: humanizeLogType(log.type),
        details: log.action || '—'
      };
    });

    await exportHospitalReportPdf({
      referenceNo,
      generatedDate,
      generatedTime,
      preparedBy,
      todayDateStr: getLocalDateStr(),
      active,
      discharged,
      total,
      otherStatus,
      withPrescription: withPrescription.value,
      prescriptionRate: prescriptionRate.value,
      withMealToday: withMealToday.value,
      mealRate: mealRate.value,
      withoutPrescription: withoutPrescription.value,
      noRxRate,
      staffRows,
      staffTotal: users.length,
      logs: formattedLogs
    });

    showToast({
      title: 'PDF Generated Successfully',
      message: 'Your Hospital Activity and Census Report PDF is ready. The download has been initiated.',
      variant: 'success'
    });
  } catch (err) {
    console.error('Failed to generate Hospital Report PDF:', err);
    showToast({
      title: 'Download Failed',
      message: 'Unable to generate the PDF document. Please try again.',
      variant: 'error'
    });
  } finally {
    isGeneratingPdf.value = false;
  }
}

// ---------------------------------------------------------------------------
// Printable Hospital Activity & Census Report
// Builds a standalone, print-optimized A4 document inside an isolated iframe so
// that no sidebar, buttons, scroll containers, or screen-only styles leak into
// the printout, and every activity log entry is included without cut-offs.
// ---------------------------------------------------------------------------
const authStore = useAuthStore();

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function parseLogDate(timeStr) {
  if (!timeStr) return null;
  const str = String(timeStr).includes(' ') && !String(timeStr).includes('T') ? String(timeStr).replace(' ', 'T') : timeStr;
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

function formatPrintDateTime(timeStr) {
  const d = parseLogDate(timeStr);
  if (!d) return '—';
  return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: '2-digit' }) +
    '<br><span class="muted">' + d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }) + '</span>';
}

function humanizeLogType(type) {
  if (!type) return 'Activity';
  return String(type)
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function logTypeClass(type) {
  const t = String(type || '').toLowerCase();
  if (t.includes('readmi')) return 'tag-teal';
  if (t.includes('admi')) return 'tag-green';
  if (t.includes('discharg')) return 'tag-slate';
  if (t.includes('diet') || t.includes('prescri')) return 'tag-blue';
  if (t.includes('ward')) return 'tag-amber';
  if (t.includes('doctor') || t.includes('reassign')) return 'tag-indigo';
  return 'tag-purple';
}

function buildReportHtml() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const referenceNo = `HR-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const generatedDate = now.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  const generatedTime = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  const preparedBy = authStore.currentUser?.name || 'Admissions Admin';
  const sealSrc = new URL(hospitalSealUrl, window.location.href).href;

  const active = activePatients.value;
  const discharged = dischargedPatients.value;
  const total = totalPatients.value;
  const otherStatus = Math.max(0, total - active - discharged);
  const noRxRate = active === 0 ? 0 : Math.max(0, 100 - prescriptionRate.value);

  const users = dataStore.users || [];
  const staffRows = [
    { name: 'Admissions Admin', color: '#00a67e' },
    { name: 'Doctor', color: '#3b82f6' },
    { name: 'Dietitian', color: '#8b5cf6' },
    { name: 'Purchasing Officer', color: '#4f46e5' },
    { name: 'Kitchen Staff', color: '#ef4444' },
    { name: 'Food Server', color: '#f59e0b' }
  ].map((r) => ({ ...r, count: users.filter((u) => u && u.role === r.name).length }));
  const staffTotal = users.length;

  const logs = activityLogs.value;

  const complianceRow = (label, desc, count, rate, color) => `
    <tr>
      <td><div class="strong">${label}</div><div class="muted small">${desc}</div></td>
      <td class="num strong">${count}</td>
      <td class="num">${rate}%</td>
      <td class="bar-cell"><div class="bar"><span style="width:${Math.min(100, Math.max(0, rate))}%;background:${color}"></span></div></td>
    </tr>`;

  const staffHtml = staffRows.map((r) => `
    <tr>
      <td><span class="dot" style="background:${r.color}"></span>${r.name}</td>
      <td class="num strong">${r.count}</td>
      <td class="num">${staffTotal === 0 ? 0 : Math.round((r.count / staffTotal) * 100)}%</td>
    </tr>`).join('');

  const logsHtml = logs.length === 0
    ? `<tr><td colspan="5" class="empty">No activity has been recorded yet.</td></tr>`
    : logs.map((log, i) => `
      <tr>
        <td class="num muted">${i + 1}</td>
        <td class="nowrap">${formatPrintDateTime(log.time || log.createdAt)}</td>
        <td class="strong">${escapeHtml(log.name || '—')}</td>
        <td><span class="tag ${logTypeClass(log.type)}">${escapeHtml(humanizeLogType(log.type))}</span></td>
        <td class="details">${escapeHtml(log.action || '—')}</td>
      </tr>`).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Hospital Activity and Census Report - ${referenceNo}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 14mm 13mm 16mm 13mm;
    @bottom-left { content: "MOPH–Manticao • Hospital Activity and Census Report • ${referenceNo}"; font-family: Arial, sans-serif; font-size: 7.5pt; color: #64748b; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font-family: Arial, sans-serif; font-size: 7.5pt; color: #64748b; }
  }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body { font-family: "Segoe UI", Arial, Helvetica, sans-serif; color: #1e293b; font-size: 9.5pt; line-height: 1.45; background: #fff; }

  .letterhead { display: table; width: 100%; padding-bottom: 10px; }
  .letterhead > div { display: table-cell; vertical-align: middle; }
  .lh-seal { width: 78px; }
  .lh-seal img { width: 72px; height: 72px; object-fit: contain; display: block; }
  .lh-text { text-align: center; }
  .lh-text .r1 { font-size: 9pt; color: #334155; letter-spacing: .3px; }
  .lh-text .r2 { font-size: 9.5pt; font-weight: 700; text-transform: uppercase; color: #334155; letter-spacing: .6px; }
  .lh-text .r3 { font-size: 13.5pt; font-weight: 800; text-transform: uppercase; color: #065f46; margin-top: 2px; letter-spacing: .4px; }
  .lh-text .r4 { font-size: 8.5pt; color: #475569; }
  .lh-text .r5 { font-size: 8pt; color: #00a67e; font-weight: 700; text-transform: uppercase; letter-spacing: 1.4px; margin-top: 3px; }
  .lh-spacer { width: 78px; }
  .rule { height: 4px; background: linear-gradient(90deg, #065f46, #00a67e 60%, #34d399); border-radius: 2px; }
  .rule-thin { height: 1px; background: #cbd5e1; margin-top: 2px; }

  .doc-title { text-align: center; margin: 16px 0 12px; }
  .doc-title h1 { font-size: 15pt; margin: 0; letter-spacing: 1.2px; text-transform: uppercase; color: #0f172a; }
  .doc-title p { margin: 3px 0 0; font-size: 9pt; color: #475569; }

  .meta { width: 100%; border-collapse: collapse; margin-bottom: 16px; border: 1px solid #cbd5e1; }
  .meta td { padding: 6px 10px; font-size: 8.8pt; border: 1px solid #e2e8f0; vertical-align: top; }
  .meta .k { width: 19%; background: #f1f5f9; color: #475569; font-weight: 700; text-transform: uppercase; font-size: 7.6pt; letter-spacing: .5px; }
  .meta .v { width: 31%; color: #0f172a; font-weight: 600; }

  .section { margin-top: 16px; }
  .section-avoid { break-inside: avoid; page-break-inside: avoid; }
  .section-head { display: table; width: 100%; margin-bottom: 7px; border-bottom: 1.5px solid #065f46; padding-bottom: 4px; break-after: avoid; page-break-after: avoid; }
  .section-head > div { display: table-cell; vertical-align: middle; }
  .section-no { width: 28px; }
  .section-no span { display: inline-block; min-width: 22px; height: 20px; line-height: 20px; padding: 0 4px; text-align: center; border-radius: 4px; background: #065f46; color: #fff; font-weight: 800; font-size: 8pt; }
  .section-head h2 { margin: 0; font-size: 10.5pt; text-transform: uppercase; letter-spacing: .8px; color: #065f46; }
  .section-head .hint { text-align: right; font-size: 7.8pt; color: #64748b; }
  .section-note { font-size: 8.2pt; color: #64748b; margin: 0 0 7px; }

  .kpis { display: flex; gap: 10px; width: 100%; }
  .kpi { flex: 1; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; border-top: 4px solid #00a67e; background: #fff; }
  .kpi.slate { border-top-color: #64748b; }
  .kpi.blue { border-top-color: #3b82f6; }
  .kpi .label { font-size: 7.6pt; text-transform: uppercase; letter-spacing: .7px; color: #475569; font-weight: 700; }
  .kpi .value { font-size: 21pt; font-weight: 800; line-height: 1.15; margin-top: 2px; color: #065f46; }
  .kpi.slate .value { color: #334155; }
  .kpi.blue .value { color: #1d4ed8; }
  .kpi .desc { font-size: 7.8pt; color: #64748b; }

  table.data { width: 100%; border-collapse: collapse; font-size: 8.8pt; }
  table.data thead { display: table-header-group; }
  table.data th { background: #065f46; color: #fff; text-align: left; font-size: 7.6pt; text-transform: uppercase; letter-spacing: .6px; padding: 6px 8px; border: 1px solid #065f46; }
  table.data td { padding: 6px 8px; border: 1px solid #e2e8f0; vertical-align: top; }
  table.data tbody tr:nth-child(even) td { background: #f8fafc; }
  table.data tr { break-inside: avoid; page-break-inside: avoid; }
  table.data tfoot td { background: #ecfdf5; font-weight: 800; color: #065f46; border-top: 1.5px solid #065f46; }
  table.data th.num { text-align: center; }
  .num { text-align: center; }
  .strong { font-weight: 700; color: #0f172a; }
  .muted { color: #64748b; }
  .small { font-size: 7.8pt; }
  .nowrap { white-space: nowrap; }
  .details { word-break: break-word; overflow-wrap: anywhere; }
  .empty { text-align: center; color: #64748b; padding: 14px; font-style: italic; }
  .bar-cell { width: 28%; vertical-align: middle !important; }
  .bar { width: 100%; height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; }
  .bar span { display: block; height: 100%; border-radius: 4px; }
  .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 7px; vertical-align: middle; }

  .two-col { width: 100%; border-collapse: separate; border-spacing: 0; table-layout: fixed; }
  .two-col > tbody > tr > td { vertical-align: top; padding: 0; }
  .two-col .gap { width: 14px; }

  .tag { display: inline-block; padding: 1px 7px; border-radius: 10px; font-size: 7.4pt; font-weight: 700; white-space: nowrap; border: 1px solid transparent; }
  .tag-green { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
  .tag-teal { background: #ccfbf1; color: #115e59; border-color: #99f6e4; }
  .tag-slate { background: #f1f5f9; color: #334155; border-color: #e2e8f0; }
  .tag-blue { background: #dbeafe; color: #1e40af; border-color: #bfdbfe; }
  .tag-amber { background: #fef3c7; color: #92400e; border-color: #fde68a; }
  .tag-indigo { background: #e0e7ff; color: #3730a3; border-color: #c7d2fe; }
  .tag-purple { background: #f3e8ff; color: #6b21a8; border-color: #e9d5ff; }

  .certify { margin-top: 22px; break-inside: avoid; page-break-inside: avoid; }
  .certify p { font-size: 8.6pt; color: #334155; margin: 0 0 26px; text-align: justify; }
  .signs { width: 100%; border-collapse: collapse; table-layout: fixed; }
  .signs td { vertical-align: bottom; padding: 0 18px; }
  .signs .cap { font-size: 8pt; color: #475569; margin-bottom: 30px; }
  .signs .line { border-top: 1px solid #0f172a; padding-top: 4px; text-align: center; }
  .signs .name { font-weight: 800; text-transform: uppercase; font-size: 9pt; color: #0f172a; }
  .signs .role { font-size: 7.8pt; color: #475569; }
  .end-note { margin-top: 18px; text-align: center; font-size: 7.6pt; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 6px; }
</style>
</head>
<body>

  <div class="letterhead">
    <div class="lh-seal"><img src="${sealSrc}" alt="MOPH Seal"></div>
    <div class="lh-text">
      <div class="r1">Republic of the Philippines</div>
      <div class="r2">Province of Misamis Oriental</div>
      <div class="r3">Misamis Oriental Provincial Hospital – Manticao</div>
      <div class="r4">Manticao, Misamis Oriental</div>
      <div class="r5">Admissions &amp; Records Section</div>
    </div>
    <div class="lh-spacer"></div>
  </div>
  <div class="rule"></div>
  <div class="rule-thin"></div>

  <div class="doc-title">
    <h1>Hospital Activity and Census Report</h1>
    <p>Patient Census, Dietary Compliance, Staff Accounts, and Activity Log Summary</p>
  </div>

  <table class="meta">
    <tr>
      <td class="k">Reference No.</td><td class="v">${referenceNo}</td>
      <td class="k">Date Generated</td><td class="v">${generatedDate}</td>
    </tr>
    <tr>
      <td class="k">Prepared By</td><td class="v">${escapeHtml(preparedBy)}</td>
      <td class="k">Time Generated</td><td class="v">${generatedTime}</td>
    </tr>
    <tr>
      <td class="k">Office</td><td class="v">Admissions &amp; Records Section</td>
      <td class="k">Data Coverage</td><td class="v">All records as of ${generatedDate}</td>
    </tr>
  </table>

  <div class="section section-avoid">
    <div class="section-head">
      <div class="section-no"><span>I</span></div>
      <div><h2>Patient Census Summary</h2></div>
      <div class="hint">Registered patient records</div>
    </div>
    <div class="kpis">
      <div class="kpi">
        <div class="label">Active / Admitted</div>
        <div class="value">${active}</div>
        <div class="desc">Patients currently admitted</div>
      </div>
      <div class="kpi slate">
        <div class="label">Discharged</div>
        <div class="value">${discharged}</div>
        <div class="desc">Patients discharged to date</div>
      </div>
      <div class="kpi blue">
        <div class="label">Total Records</div>
        <div class="value">${total}</div>
        <div class="desc">All registered patient records${otherStatus > 0 ? ` (incl. ${otherStatus} pending/other)` : ''}</div>
      </div>
    </div>
  </div>

  <table class="two-col section">
    <tr>
      <td style="width:57%">
        <div class="section-avoid">
          <div class="section-head">
            <div class="section-no"><span>II</span></div>
            <div><h2>Dietary Compliance</h2></div>
          </div>
          <p class="section-note">Based on ${active} currently active patient${active === 1 ? '' : 's'}.</p>
          <table class="data">
            <thead><tr><th>Indicator</th><th class="num">Patients</th><th class="num">Rate</th><th>Coverage</th></tr></thead>
            <tbody>
              ${complianceRow('With Active Prescription', 'Doctor diet order on record', withPrescription.value, prescriptionRate.value, '#00a67e')}
              ${complianceRow('With Meal Assignment Today', 'Meal plan assigned for ' + escapeHtml(getLocalDateStr()), withMealToday.value, mealRate.value, '#3b82f6')}
              ${complianceRow('No Prescription Yet', 'Awaiting doctor diet order', withoutPrescription.value, noRxRate, '#ef4444')}
            </tbody>
          </table>
        </div>
      </td>
      <td class="gap"></td>
      <td>
        <div class="section-avoid">
          <div class="section-head">
            <div class="section-no"><span>III</span></div>
            <div><h2>Staff Accounts</h2></div>
          </div>
          <p class="section-note">Registered system users by role.</p>
          <table class="data">
            <thead><tr><th>Role</th><th class="num">Accounts</th><th class="num">Share</th></tr></thead>
            <tbody>${staffHtml}</tbody>
            <tfoot><tr><td>Total Staff</td><td class="num">${staffTotal}</td><td class="num">100%</td></tr></tfoot>
          </table>
        </div>
      </td>
    </tr>
  </table>

  <div class="section">
    <div class="section-head">
      <div class="section-no"><span>IV</span></div>
      <div><h2>Activity Log</h2></div>
      <div class="hint">${logs.length} recorded entr${logs.length === 1 ? 'y' : 'ies'} • newest first</div>
    </div>
    <table class="data">
      <thead>
        <tr>
          <th class="num" style="width:6%">No.</th>
          <th style="width:15%">Date &amp; Time</th>
          <th style="width:20%">Patient / Staff</th>
          <th style="width:17%">Activity Type</th>
          <th>Details</th>
        </tr>
      </thead>
      <tbody>${logsHtml}</tbody>
    </table>
  </div>

  <div class="certify">
    <p>I hereby certify that the information contained in this report was generated from the Hospital Meal Planner and Inventory Management System records of Misamis Oriental Provincial Hospital – Manticao and is true and correct as of the date and time indicated above.</p>
    <table class="signs">
      <tr>
        <td>
          <div class="cap">Prepared by:</div>
          <div class="line"><div class="name">${escapeHtml(preparedBy)}</div><div class="role">Admissions Admin</div></div>
        </td>
        <td>
          <div class="cap">Noted by:</div>
          <div class="line"><div class="name">Chief of Hospital / MO IV</div><div class="role">Misamis Oriental Provincial Hospital – Manticao</div></div>
        </td>
      </tr>
    </table>
  </div>

  <div class="end-note">*** End of Report *** &nbsp;•&nbsp; System-generated document &nbsp;•&nbsp; ${referenceNo}</div>
</body>
</html>`;
}

function openPrintableReport() {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(buildReportHtml());
  doc.close();

  const cleanup = () => {
    setTimeout(() => {
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    }, 1500);
  };

  const triggerPrint = () => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } finally {
      cleanup();
    }
  };

  // Wait for the hospital seal image to finish loading before printing
  const pending = Array.from(doc.images || []).filter((img) => !img.complete);
  if (pending.length === 0) {
    setTimeout(triggerPrint, 250);
    return;
  }
  let remaining = pending.length;
  let printed = false;
  const finish = () => {
    if (printed) return;
    printed = true;
    setTimeout(triggerPrint, 150);
  };
  pending.forEach((img) => {
    const onDone = () => { remaining -= 1; if (remaining <= 0) finish(); };
    img.addEventListener('load', onDone, { once: true });
    img.addEventListener('error', onDone, { once: true });
  });
  setTimeout(finish, 2500);
}
</script>
