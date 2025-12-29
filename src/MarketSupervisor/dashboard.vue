<template>
  <div class="dashboard">
    <MarketSupervisorMenu />
    <!-- PAGE TITLE -->
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-semibold">Dashboard</h1>
      <span class="text-sm text-gray-500">Pending Applications</span>
    </div>

    <!-- SUMMARY CARD -->
    <div class="summary-card summary-overview">
      <div class="metrics">
        <div class="metric">
          <p class="metric-label">Total Applications</p>
          <div class="metric-value">{{ totalCount }}</div>
        </div>
        <div class="metric">
          <p class="metric-label">Pending Approval</p>
          <div class="metric-value">{{ pendingCount }}</div>
        </div>
        <div class="metric">
          <p class="metric-label">Approved</p>
          <div class="metric-value">{{ approvedCount }}</div>
        </div>
      </div>
    </div>

    <!-- APPLICATION TABLE -->
    <div class="bg-white rounded-2xl shadow overflow-auto">
      <div class="p-6 border-b">
        <h2 class="text-lg font-medium">Applications for Approval</h2>
      </div>
      <div class="table-scroll">
        <table class="app-table w-full text-sm" style="border-collapse:collapse">
        <thead>
          <tr style="text-align:left; border-bottom:1px solid #eef2f7">
            <th style="padding:12px">Applicant</th>
            <th>Business</th>
            <th>Stall</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="app in pendingApplicants" :key="app.id" style="border-bottom:1px solid #f3f6f9">
            <td class="cell-wrap" style="padding:12px">
              <div class="name-cell" :title="app.name">
                <div class="name-main">{{ app.name }}</div>
                <div class="name-sub" v-if="app.contact">{{ app.contact }}</div>
              </div>
            </td>
            <td class="cell-wrap" :title="app.business">{{ app.business }}</td>
            <td>{{ app.stall || '-' }}</td>
            <td>
              <div style="display:flex;gap:8px;">
                <button class="btn-outline" @click="open(app)">View</button>
                
                <button class="btn-approve" @click="assignFromRow(app)">Assign</button>
                <button class="btn-outline" @click="openNotify(app)">Notify</button>
              </div>
            </td>
          </tr>
          <tr v-if="pendingApplicants.length === 0">
            <td colspan="4" class="p-6 text-center text-gray-500">No applicants ready for review.</td>
          </tr>
        </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW MODAL -->
    <div v-if="showModal" class="modal-backdrop">
      <div class="modal">
        <h3 class="text-xl font-semibold mb-4">Application Details</h3>

        <div class="info-box">
          <p><strong>Name:</strong> {{ selected.name }}</p>
          <p><strong>Business:</strong> {{ selected.business }}</p>
          <p v-if="selected.stall"><strong>Stall:</strong> {{ selected.stall }}</p>
          <p v-else class="text-sm text-gray-500">No stall assigned (New Applicant)</p>
        </div>

        

        <div class="mb-4">
          <h4 class="font-medium mb-2">Letter of Intent</h4>
          <div v-if="intentFile && intentFile.data" class="loi-preview">
            <div class="mb-2"><strong>{{ intentFile.name }}</strong></div>
            <div v-if="intentFile.data.startsWith('data:image')">
              <img :src="intentFile.data" alt="LOI" style="max-width:100%;border-radius:8px;border:1px solid #e6eef7" />
            </div>
            <div v-else-if="intentFile.data.startsWith('data:application/pdf')">
              <iframe :src="intentFile.data" style="width:100%;height:240px;border:0;border-radius:8px"></iframe>
            </div>
            <div v-else>
              <a :href="intentFile.data" :download="intentFile.name">Download LOI</a>
            </div>
          </div>
          <div v-else>
            <p class="text-sm text-gray-500">No Letter of Intent uploaded.</p>
          </div>
            <div class="mt-3">
              <label class="check">
                <input type="checkbox" v-model="verifiedLoi" /> Verified LOI
              </label>
            </div>
        </div>

        <div class="mb-4">
          <h4 class="font-medium mb-2">Receipt (Treasurer)</h4>
          <div v-if="receiptFile && receiptFile.data" class="loi-preview">
            <div class="mb-2"><strong>{{ receiptFile.name }}</strong></div>
            <div v-if="receiptFile.data.startsWith('data:image')">
              <img :src="receiptFile.data" alt="Receipt" style="max-width:100%;border-radius:8px;border:1px solid #e6eef7" />
            </div>
            <div v-else-if="receiptFile.data.startsWith('data:application/pdf')">
              <iframe :src="receiptFile.data" style="width:100%;height:240px;border:0;border-radius:8px"></iframe>
            </div>
            <div v-else>
              <a :href="receiptFile.data" :download="receiptFile.name">Download Receipt</a>
            </div>
          </div>
          <div v-else>
            <p class="text-sm text-gray-500">No receipt uploaded by stakeholder yet.</p>
          </div>
          <div class="mt-3">
            <label class="check">
              <input type="checkbox" v-model="verifiedReceipt" /> Verified Receipt
            </label>
          </div>
        </div>

        <div class="mb-4">
          <h4 class="font-medium mb-2">Valid ID</h4>
          <div v-if="idFile && idFile.data" class="loi-preview">
            <div class="mb-2"><strong>{{ idFile.name }}</strong></div>
            <div v-if="idFile.data.startsWith('data:image')">
              <img :src="idFile.data" alt="Valid ID" style="max-width:100%;border-radius:8px;border:1px solid #e6eef7" />
            </div>
            <div v-else-if="idFile.data.startsWith('data:application/pdf')">
              <iframe :src="idFile.data" style="width:100%;height:240px;border:0;border-radius:8px"></iframe>
            </div>
            <div v-else>
              <a :href="idFile.data" :download="idFile.name">Download ID</a>
            </div>
          </div>
          <div v-else>
            <p class="text-sm text-gray-500">No valid ID uploaded.</p>
          </div>
          <div class="mt-3">
            <label class="check">
              <input type="checkbox" v-model="verifiedId" /> Verified ID
            </label>
          </div>
        </div>

        <div class="flex justify-end gap-2">
          <button class="btn-outline" @click="close">Cancel</button>
          <button class="btn-approve" :disabled="!canAssign" @click="openAssign">Assign to Stall</button>
        </div>
      </div>
    </div>

    <!-- ASSIGN MODAL -->
    <!-- NOTIFICATION MODAL -->
    <div v-if="notifyModal" class="modal-backdrop">
      <div class="modal">
        <h3 class="text-xl font-semibold mb-4">Send Notification</h3>
        <div class="mb-4">
          <p class="text-sm text-gray-600">To: <strong>{{ notifyRecipient && notifyRecipient.name }}</strong></p>
        </div>
        <div class="mb-4">
          <textarea v-model="notifyMessage" rows="6" class="w-full p-2 border rounded" placeholder="Write a message to the stakeholder"></textarea>
        </div>
        <div class="mb-3">
          <label class="check">
            <input type="checkbox" v-model="notifyCreateContract" /> Also create contract for this stakeholder
          </label>
        </div>
        <div class="flex justify-end gap-2">
          <button class="btn-outline" @click="closeNotify">Cancel</button>
          <button class="btn-approve" :disabled="!notifyMessage.trim()" @click="sendNotification">Send</button>
        </div>
      </div>
    </div>
    <div v-if="assignModal" class="modal-backdrop">
      <div class="modal">
        <h3 class="text-xl font-semibold mb-4">Assign Stall — <span class="text-base font-medium">{{ selected.name }}</span></h3>
        <div class="mb-3 text-sm text-gray-600">
          <div>Current stall: <strong>{{ selected.stall || 'None' }}</strong></div>
          <div class="mt-2">
            <span class="mr-3">LOI: <strong>{{ hasLOI(selected) ? '✅' : '—' }}</strong></span>
            <span class="mr-3">Receipt: <strong>{{ hasReceipt(selected) ? '✅' : '—' }}</strong></span>
            <span>Valid ID: <strong>{{ hasValidId(selected) ? '✅' : '—' }}</strong></span>
          </div>
        </div>

        <div class="mb-4 grid grid-cols-3 gap-3">
          <div>
            <div class="text-sm font-medium mb-1">Letter of Intent</div>
            <div v-if="intentFile && intentFile.data" class="preview-sm">
              <div class="mb-1 text-xs text-gray-600">{{ intentFile.name }}</div>
              <div v-if="intentFile.data.startsWith('data:image')">
                <img :src="intentFile.data" alt="LOI" style="width:100%;height:96px;object-fit:cover;border-radius:8px;border:1px solid #e6eef7" />
              </div>
              <div v-else-if="intentFile.data.startsWith('data:application/pdf')">
                <iframe :src="intentFile.data" style="width:100%;height:96px;border:0;border-radius:6px"></iframe>
              </div>
              <div v-else>
                <a :href="intentFile.data" :download="intentFile.name">Download</a>
              </div>
            </div>
            <div v-else class="text-xs text-gray-500">No LOI</div>
          </div>

          <div>
            <div class="text-sm font-medium mb-1">Receipt</div>
            <div v-if="receiptFile && receiptFile.data" class="preview-sm">
              <div class="mb-1 text-xs text-gray-600">{{ receiptFile.name }}</div>
              <div v-if="receiptFile.data.startsWith('data:image')">
                <img :src="receiptFile.data" alt="Receipt" style="width:100%;height:96px;object-fit:cover;border-radius:8px;border:1px solid #e6eef7" />
              </div>
              <div v-else-if="receiptFile.data.startsWith('data:application/pdf')">
                <iframe :src="receiptFile.data" style="width:100%;height:96px;border:0;border-radius:6px"></iframe>
              </div>
              <div v-else>
                <a :href="receiptFile.data" :download="receiptFile.name">Download</a>
              </div>
            </div>
            <div v-else class="text-xs text-gray-500">No Receipt</div>
          </div>

          <div>
            <div class="text-sm font-medium mb-1">Valid ID</div>
            <div v-if="idFile && idFile.data" class="preview-sm">
              <div class="mb-1 text-xs text-gray-600">{{ idFile.name }}</div>
              <div v-if="idFile.data.startsWith('data:image')">
                <img :src="idFile.data" alt="Valid ID" style="width:100%;height:96px;object-fit:cover;border-radius:8px;border:1px solid #e6eef7" />
              </div>
              <div v-else-if="idFile.data.startsWith('data:application/pdf')">
                <iframe :src="idFile.data" style="width:100%;height:96px;border:0;border-radius:6px"></iframe>
              </div>
              <div v-else>
                <a :href="idFile.data" :download="idFile.name">Download</a>
              </div>
            </div>
            <div v-else class="text-xs text-gray-500">No ID</div>
          </div>
        </div>

        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700">Stall Number</label>
          <input v-model="assignInput" class="mt-1 p-2 border rounded w-full" placeholder="e.g. A-01" />
        </div>
        <div class="flex justify-end gap-2">
          <button class="btn-outline" @click="assignModal = false">Cancel</button>
          <button class="btn-outline" @click="sendQuickNotification(selected)">Notify</button>
          <button class="btn-approve" :disabled="!assignInput" @click="assignStall">Confirm Assign</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import MarketSupervisorMenu from '../components/MarketSupervisorMenu.vue'
import paymentsSample from '../data/payments.js'

const showModal = ref(false)
const router = useRouter()
const selected = ref({})

const paymentChecked = ref(false)
const stallRightChecked = ref(false)
const intentFile = ref(null)
const receiptFile = ref(null)
const idFile = ref(null)
const assignModal = ref(false)
const assignInput = ref('')
const verifiedLoi = ref(false)
const verifiedReceipt = ref(false)
const verifiedId = ref(false)
const notifyModal = ref(false)
const notifyMessage = ref('')
const notifyRecipient = ref(null)
const notifyCreateContract = ref(false)

// verification persistence removed for frontend-only behavior

const STORAGE_KEY = 'ms_applications'
const LOI_KEY = 'ms_loi_files'
const FILES_KEY = 'ms_files'
const TREASURER_PAYMENTS_KEY = 'payments'

function ensureSampleTreasurerPayments() {
  try {
    const raw = localStorage.getItem(TREASURER_PAYMENTS_KEY)
    if (raw) return JSON.parse(raw)
    const sample = paymentsSample || []
    localStorage.setItem(TREASURER_PAYMENTS_KEY, JSON.stringify(sample))
    return sample
  } catch (e) { return [] }
}

const treasurerPayments = ref(ensureSampleTreasurerPayments())

function loadApplications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {}
  return [
    { id: 1, name: 'Juan Dela Cruz', business: 'Dry Goods', stall: null, status: 'Pending', type: 'New Applicant', contact: '09171234567', notes: '' },
    { id: 2, name: 'Maria Santos', business: 'Vegetables', stall: 'B-03', status: 'Pending', type: 'Existing Stakeholder', contact: '09170001122', notes: '' }
  ]
}

function saveApplications() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(applications.value)) } catch (e) {}
}

const applications = ref(loadApplications())

function seedSampleData() {
  try {
    // write sample payments
    localStorage.setItem(TREASURER_PAYMENTS_KEY, JSON.stringify(paymentsSample))
    treasurerPayments.value = paymentsSample
    // write sample applications
    const apps = loadApplications()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps))
    applications.value = apps
  } catch (e) {}
}

function clearSampleData() {
  try {
    localStorage.removeItem(TREASURER_PAYMENTS_KEY)
    localStorage.removeItem(STORAGE_KEY)
    treasurerPayments.value = []
    applications.value = loadApplications()
  } catch (e) {}
}

// Show applicants who have payments for both required fees recorded by the Treasurer
const pendingApplicants = computed(() => {
  const req = ['2 Months Advance', 'Stall Rights Fee']
  return applications.value.filter(a => {
    const name = (a.name || '').toLowerCase()
    // find payments for this stakeholder
    const p = treasurerPayments.value.filter(x => x.stakeholder && x.stakeholder.toLowerCase() === name)
    const hasAll = req.every(r => p.some(x => x.feeType === r))
    return hasAll && a.status === 'Pending'
  })
})

const totalCount = computed(() => applications.value.length)
const pendingCount = computed(() => applications.value.filter(a => a.status === 'Pending').length)
const approvedCount = computed(() => applications.value.filter(a => a.status === 'Approved').length)

function open(app) {
  selected.value = app
  paymentChecked.value = false
  stallRightChecked.value = false
  intentFile.value = null
  verifiedLoi.value = false
  verifiedReceipt.value = false
  verifiedId.value = false
  // check treasurer payments stored under 'payments' to reflect paid requirements
  try {
    const payments = JSON.parse(localStorage.getItem('payments') || '[]')
    const name = (app.name || '').toLowerCase()
    paymentChecked.value = payments.some(p => p.stakeholder && p.stakeholder.toLowerCase() === name && p.feeType === '2 Months Advance')
    stallRightChecked.value = payments.some(p => p.stakeholder && p.stakeholder.toLowerCase() === name && p.feeType === 'Stall Rights Fee')
  } catch (e) { paymentChecked.value = false; stallRightChecked.value = false }
  // if files exist in storage (LOI/receipt/valid id), load them for preview
  try {
    const files = JSON.parse(localStorage.getItem(FILES_KEY) || '{}')
    if (files && files[app.id]) {
      intentFile.value = files[app.id].loi || null
      receiptFile.value = files[app.id].receipt || null
      idFile.value = files[app.id].validId || null
    }
  } catch (e) { intentFile.value = null; receiptFile.value = null; idFile.value = null }
  // verification flags are local UI state only (no persistence)
  showModal.value = true
}

function paymentsFor(app) {
  const name = (app.name || '').toLowerCase()
  return treasurerPayments.value.filter(p => p.stakeholder && p.stakeholder.toLowerCase() === name)
}

function hasPayment(app, feeType) {
  return paymentsFor(app).some(p => p.feeType === feeType)
}

function hasLOI(app) {
  try {
    const files = JSON.parse(localStorage.getItem(FILES_KEY) || '{}')
    return !!(files && files[app.id] && files[app.id].loi && files[app.id].loi.data)
  } catch (e) { return false }
}

function canApproveFor(app) {
  // requires both payments and an LOI uploaded
  return hasPayment(app, '2 Months Advance') && hasPayment(app, 'Stall Rights Fee') && hasLOI(app)
}

function hasReceipt(app) {
  try {
    const files = JSON.parse(localStorage.getItem(FILES_KEY) || '{}')
    return !!(files && files[app.id] && files[app.id].receipt && files[app.id].receipt.data)
  } catch (e) { return false }
}

function hasValidId(app) {
  try {
    const files = JSON.parse(localStorage.getItem(FILES_KEY) || '{}')
    return !!(files && files[app.id] && files[app.id].validId && files[app.id].validId.data)
  } catch (e) { return false }
}

  function canAssignFor(app) {
    // frontend-only: allow assign action from row (no backend logic)
    return true
  }

  function assignFromRow(app) {
    // open modal for selected applicant and then open assign dialog
    open(app)
    // ensure modal is shown then open assign submodal
    openAssign()
  }

  function openContractsFor(app) {
    if (!app) return
    router.push({ name: 'MSContracts', query: { stakeholderId: app.id } })
  }

const canAssign = computed(() => {
  // frontend-only: allow assignment once modal is open (supervisor controls UI)
  return !!selected.value
})

function getFilesMap() {
  try { return JSON.parse(localStorage.getItem(FILES_KEY) || '{}') } catch (e) { return {} }
}

function onFileGeneric(e, kind) {
  const f = e.target.files && e.target.files[0]
  if (!f || !selected.value) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const map = getFilesMap()
      map[selected.value.id] = map[selected.value.id] || {}
      map[selected.value.id][kind] = { name: f.name, data: reader.result }
      localStorage.setItem(FILES_KEY, JSON.stringify(map))
      if (kind === 'loi') intentFile.value = { name: f.name, data: reader.result }
      if (kind === 'receipt') receiptFile.value = { name: f.name, data: reader.result }
      if (kind === 'validId') idFile.value = { name: f.name, data: reader.result }
    } catch (err) {}
  }
  reader.readAsDataURL(f)
}

function openAssign() {
  assignInput.value = selected.value && selected.value.stall ? selected.value.stall : ''
  assignModal.value = true
}

function assignStall() {
  if (!selected.value) return
  const idx = applications.value.findIndex(a => a.id === selected.value.id)
  if (idx === -1) return
  applications.value[idx].stall = assignInput.value || applications.value[idx].stall
  applications.value[idx].status = 'Assigned'
  applications.value[idx].assignedOn = new Date().toISOString().slice(0,10)
  saveApplications()
  assignModal.value = false
  showModal.value = false
  alert('Stall assigned to ' + applications.value[idx].name + ': ' + applications.value[idx].stall)
}

// verification persistence removed — verification checkboxes are UI-only

function openNotify(app) {
  notifyRecipient.value = app
  notifyMessage.value = `Hello ${app.name},\n\nPlease address the issues with your application so we can proceed with assignment.`
  notifyModal.value = true
}

function sendNotification() {
  if (!notifyRecipient.value) return
  try {
    const key = 'ms_notifications'
    const list = JSON.parse(localStorage.getItem(key) || '[]')
    const msg = {
      id: Date.now(),
      applicantId: notifyRecipient.value.id,
      name: notifyRecipient.value.name,
      message: notifyMessage.value,
      date: new Date().toISOString(),
      sender: 'Market Supervisor'
    }
    list.push(msg)
    localStorage.setItem(key, JSON.stringify(list))
    // optionally create a contract record for the stakeholder
    if (notifyCreateContract.value) {
      createContractFor(notifyRecipient.value)
      notifyCreateContract.value = false
    }
    notifyModal.value = false
    alert('Notification sent to ' + notifyRecipient.value.name)
  } catch (e) {
    alert('Failed to send notification.')
  }
}

function closeNotify() {
  notifyModal.value = false
}

function sendQuickNotification(app) {
  if (!app) return
  try {
    const key = 'ms_notifications'
    const list = JSON.parse(localStorage.getItem(key) || '[]')
    const msg = {
      id: Date.now(),
      applicantId: app.id,
      name: app.name,
      message: `Hello ${app.name}, please review and complete the missing items on your application.`,
      date: new Date().toISOString(),
      sender: 'Market Supervisor'
    }
    list.push(msg)
    localStorage.setItem(key, JSON.stringify(list))
    // close assign modal and show confirmation
    assignModal.value = false
    // note: quick notifications do not auto-create contracts
    alert('Notification sent to ' + app.name)
  } catch (e) { alert('Failed to send notification.') }
}

function loadContracts() {
  try { return JSON.parse(localStorage.getItem('contracts') || '[]') } catch (e) { return [] }
}

function saveContracts(list) { try { localStorage.setItem('contracts', JSON.stringify(list)) } catch (e) {} }

function createContractFor(stakeholder) {
  try {
    const list = loadContracts()
    const id = Date.now()
    list.push({ id, stakeholderId: stakeholder.id, stakeholderName: stakeholder.name, stall: stakeholder.stall || '', start: new Date().toISOString().slice(0,10), end: '', terms: 'Created via Supervisor notification' })
    saveContracts(list)
    // notify user
    alert('Contract created for ' + stakeholder.name)
  } catch (e) {}
}

function notifyStakeholder(app) {
  // Open the notify modal so supervisor can compose a message
  openNotify(app)
}

function close() {
  showModal.value = false
}

function onFile(e) {
  const f = e.target.files && e.target.files[0]
  if (!f) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const map = JSON.parse(localStorage.getItem(LOI_KEY) || '{}')
      map[selected.value.id] = { name: f.name, data: reader.result }
      localStorage.setItem(LOI_KEY, JSON.stringify(map))
      intentFile.value = { name: f.name, data: reader.result }
    } catch (e) {}
  }
  reader.readAsDataURL(f)
}

const canApprove = computed(() => {
  return paymentChecked.value && stallRightChecked.value && intentFile.value && !!intentFile.value.data
})

function approve() {
  if (!selected.value) return
  // update status and set approvedOn
  const idx = applications.value.findIndex(a => a.id === selected.value.id)
  if (idx !== -1) {
    applications.value[idx].status = 'Approved'
    applications.value[idx].approvedOn = new Date().toISOString().slice(0,10)
    // record payment flags in localStorage per applicant
    try {
      const key = 'ms_applicant_payments'
      const map = JSON.parse(localStorage.getItem(key) || '{}')
      map[selected.value.id] = { twoMonthsAdvance: paymentChecked.value, stallRightsFee: stallRightChecked.value }
      localStorage.setItem(key, JSON.stringify(map))
    } catch (e) {}
    saveApplications()
  }
  showModal.value = false
}

function approveFromCard(app) {
  // If we can approve directly (payments + LOI present) approve immediately,
  // otherwise send a notification to the stakeholder and open the modal for review.
  if (canApproveFor(app)) {
    const idx = applications.value.findIndex(a => a.id === app.id)
    if (idx !== -1) {
      applications.value[idx].status = 'Approved'
      applications.value[idx].approvedOn = new Date().toISOString().slice(0,10)
      saveApplications()
      alert('Application approved: ' + app.name)
    }
  } else {
    notifyStakeholder(app)
    // also open modal so supervisor can view details and, if possible, upload LOI
    open(app)
  }
}
</script>

<style scoped>
.summary-card {
  background: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,.05);
}
.summary-card h2 { font-size: 26px; font-weight: 700 }

.summary-overview { padding: 16px 20px }
.summary-overview .metrics { display:flex; gap:18px; align-items:center }
.summary-overview .metric { background: #ffffff; padding:12px 16px; border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.04); min-width:140px; text-align:left }
.summary-overview .metric-label { margin:0; font-size:13px; color:#6b7280 }
.summary-overview .metric-value { font-size:22px; font-weight:700; margin-top:6px }

.status {
  display: inline-block;
  margin-top: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 12px;
  background: #fff7ed;
  color: #b45309;
}

.btn-outline {
  padding: 8px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: white;
}

.btn-approve {
  padding: 8px 14px;
  border-radius: 8px;
  background: #16a34a;
  color: white;
}
.btn-approve:disabled { background: #9ca3af }

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 24px;
  width: 100%;
  max-width: 560px;
}

.info-box {
  background: #f9fafb;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 16px;
}

.check { display: flex; gap: 8px; margin-bottom: 8px }

/* page layout to accommodate sidebar */
.dashboard { margin-left: var(--sidebar-width, 220px); padding: 20px; padding-top: calc(var(--header-height,64px) + 20px); box-sizing: border-box }

.app-cards, .review-cards { display:flex; gap:12px; flex-wrap:wrap }
.app-card { background:#fff; border:1px solid #eef2f7; padding:12px; border-radius:12px; width:320px; display:flex; flex-direction:column; gap:8px }
.app-card .card-header { display:flex; justify-content:space-between; align-items:center }
.app-card .card-body { color:#374151; font-size:14px }
.app-card .card-actions { margin-top:auto; display:flex; gap:8px; justify-content:flex-end }

/* Table layout styles */
.table-scroll { max-height:480px; overflow:auto; }
.app-table { table-layout: fixed; width:100%; border-collapse: collapse; }
.app-table thead th { position: sticky; top: 0; background: #ffffff; z-index: 3; font-weight:600 }
.app-table th, .app-table td { padding: 12px; vertical-align: middle; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.app-table td.cell-wrap { white-space: normal; overflow-wrap: anywhere; text-overflow: unset }
.app-table tbody tr:hover { background: #fbfdff }
.app-table th:nth-child(1), .app-table td:nth-child(1) { width: 40% }
.app-table th:nth-child(2), .app-table td:nth-child(2) { width: 30% }
.app-table th:nth-child(3), .app-table td:nth-child(3) { width: 10% }
.app-table th:nth-child(4), .app-table td:nth-child(4) { width: 20% }

/* Name styling */
.app-table .name-cell { display:flex; flex-direction:column; gap:4px }
.app-table .name-main { font-weight:600; font-size:14px; color:#111827 }
.app-table .name-sub { font-size:12px; color:#6b7280 }

/* Buttons inside table */
.app-table .btn-outline { padding:6px 10px; font-size:13px }
.app-table .btn-approve { padding:6px 10px; font-size:13px }
</style>
