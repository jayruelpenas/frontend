<template>
  <div class="layout">
    <TreasurerMenu />

    <main class="content">
      <div class="page max-w-7xl mx-auto">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-800">Payments</h1>
          <div>
            <button class="btn-primary" @click="openModal">Record Payment</button>
            <button class="btn-secondary ml-2" @click="openApplicantModal">Applicant Payment</button>
          </div>
        </div>

        <div class="mb-4">
          <div class="search-box">
            <SearchField v-model="tableSearch" placeholder="Search payments..." />
          </div>
        </div>

      
        <div v-if="showApplicantModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Applicant payment dialog">
          <div class="modal" role="document">
            <header class="modal-header">
              <div>
                <h2 class="modal-title">Record Applicant Payment</h2>
                <p class="modal-sub">Record application-related fees for a newly approved applicant.</p>
              </div>
              <button class="close-btn" @click="closeApplicantModal" aria-label="Close dialog">✕</button>
            </header>

            <div class="modal-body">
              <div class="grid modal-grid">
                <div>
                  <label class="label">Applicant</label>
                  <SearchField v-model="applicantSearch" placeholder="Search applicant name or business" />
                  <div v-if="applicantSearch.trim().length" class="search-results" style="margin-top:8px">
                    <div v-for="a in filteredApplicants" :key="a.id" class="result-item" @click="selectApplicant(a)">
                      <div><strong>{{ a.name }}</strong> — <span class="text-sm">{{ a.business }}</span></div>
                    </div>
                    <div v-if="filteredApplicants.length === 0" class="text-sm text-gray-500 p-2">No match</div>
                  </div>
                </div>

                <div>
                  <label class="label">Fee Type</label>
                  <input type="text" readonly class="modern-input" :value="'2 months advance and stall right Fee'" />
                </div>

                <div>
                  <label class="label">Amount</label>
                  <input type="number" v-model.number="applicantForm.amount" class="modern-input" placeholder="0.00" />
                </div>

                <div>
                  <label class="label">Payment Date</label>
                  <input type="date" v-model="applicantForm.date" class="modern-input" />
                </div>

                <div>
                  <label class="label">Receipt</label>
                  <input type="text" v-model="applicantForm.receipt" placeholder="Receipt #" class="modern-input" />
                </div>

                <div>
                  <label class="label">Received By</label>
                  <input type="text" v-model="applicantForm.receivedBy" placeholder="Name" class="modern-input" />
                </div>
              </div>
            </div>

            <footer class="modal-footer">
              <button class="btn-secondary" @click="closeApplicantModal">Cancel</button>
              <button class="btn-primary" :disabled="!canRecordApplicant" @click="recordApplicantPayment">Record Applicant Payment</button>
            </footer>
          </div>
        </div>

        <div class="card grouping-card">
          <div class="grouping-header">
            <h3 class="text-lg font-semibold">Payments</h3>
          </div>

          <table class="w-full text-sm grouping-table">
            <thead>
              <tr>
                <th class="pl-6">Name</th>
                <th>Payment ID</th>
                <th>Billing Ref</th>
                <th>Fee Type</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Receipt</th>
                <th class="pr-6">Received By</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in filteredPayments" :key="p.id">
                <td class="pl-6 flex items-center gap-3">
                  <div class="avatar">{{ initials(p.stakeholder) }}</div>
                  <div>
                    <div class="font-medium">{{ p.stakeholder }}</div>
                    <div class="text-xs text-gray-500">{{ p.billingRef }}</div>
                  </div>
                </td>
                <td>{{ p.id }}</td>
                <td>{{ p.billingRef }}</td>
                <td>{{ p.feeType || '-' }}</td>
                <td>₱{{ p.amount.toLocaleString() }}</td>
                <td>{{ p.date }}</td>
                <td>{{ p.receipt || '-' }}</td>
                <td class="pr-6">{{ p.receivedBy }}</td>
              </tr>
              <tr v-if="filteredPayments.length === 0">
                <td colspan="8" class="text-center p-6 text-sm text-gray-500">No payments recorded.</td>
              </tr>
            </tbody>
          </table>

          <div class="grouping-footer text-right">
            Total Payments: {{ payments.length }}
          </div>
        </div>

        <!-- Record Payment Modal -->
        <div v-if="showModal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Record payment dialog">
          <div class="modal" role="document">
            <header class="modal-header">
              <div>
                <h2 class="modal-title">Record Payment</h2>
                <p class="modal-sub">Quickly record payments against a billing reference.</p>
              </div>
              <button class="close-btn" @click="closeModal" aria-label="Close dialog">✕</button>
            </header>

            <div class="modal-body">
              <div v-if="selectedApplicantObj && requiredPayments.length" class="notice" style="margin-bottom:10px;padding:10px;border-radius:8px;background:#fffbeb;border:1px solid #fef3c7;color:#92400e">
                <strong>Newly approved applicant:</strong>
                <div style="margin-top:6px">Before other charges, this applicant must first pay:</div>
                <ul style="margin:6px 0 0 18px">
                  <li v-for="r in requiredPayments" :key="r">{{ r }}</li>
                </ul>
                <div style="margin-top:8px">
                  <small>Quick actions:</small>
                  <div style="display:inline-flex;gap:8px;margin-left:8px">
                    <button v-for="r in requiredPayments" :key="r" class="btn-secondary" @click.prevent="() => { form.feeType = r; form.amount = ''; }">Record {{ r }}</button>
                  </div>
                </div>
              </div>
                <div class="search-section">
                <label class="label">Search stakeholder or business</label>
                <SearchField v-model="searchStakeholder" placeholder="Search name or business" />
                <div v-if="searchStakeholder.trim().length" class="search-results">
                  <div v-for="s in filteredStakeholders" :key="s.id" class="result-item" @click="selectStakeholder(s)">
                    <div><strong>{{ s.name }}</strong> — <span class="text-sm">{{ s.business }}</span></div>
                  </div>
                  <div v-if="filteredStakeholders.length === 0" class="text-sm text-gray-500 p-2">No match</div>
                </div>

                <div v-if="outstandingBillsForSelected.length" style="margin-top:8px">
                  <label class="label">Outstanding Bills</label>
                  <div class="search-results">
                    <div v-for="b in outstandingBillsForSelected" :key="b.id" class="result-item" @click="selectBilling(b)">
                      <div><strong>{{ b.id }}</strong> — {{ b.period }} — ₱{{ b.balance.toLocaleString() }}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="grid modal-grid">
                <div>
                  <label class="label">Stakeholder</label>
                  <input type="text" v-model="form.stakeholder" readonly class="modern-input"/>
                </div>

                <div>
                  <label class="label">Billing Reference</label>
                  <input type="text" v-model="form.billingRef" placeholder="Enter billing ref or invoice id" class="modern-input"/>
                  <div v-if="selectedBilling" style="margin-top:6px; font-size:13px; color:#374151">
                    Remaining balance: ₱{{ selectedBilling.balance.toLocaleString() }}
                  </div>
                </div>

                <div>
                  <label class="label">Fee Type</label>
                  <select v-model="form.feeType" class="modern-input">
                    <option value="">-- Select fee type --</option>
                    <option value="Rental Fee">Rental Fee</option>
                    <option value="Application Form Payment">Application Form Payment</option>
                  </select>
                </div>

                <div>
                  <label class="label">Amount</label>
                  <input type="number" v-model.number="form.amount" placeholder="0.00" class="modern-input"/>
                </div>

                <div>
                  <label class="label">Payment Date</label>
                  <input type="date" v-model="form.date" class="modern-input"/>
                </div>

                <div>
                  <label class="label">Receipt</label>
                  <input type="text" v-model="form.receipt" placeholder="Receipt # or URL" class="modern-input"/>
                </div>

                <div>
                  <label class="label">Received By</label>
                  <input type="text" v-model="form.receivedBy" placeholder="Name" class="modern-input"/>
                </div>
              </div>
            </div>

            <footer class="modal-footer">
              <button class="btn-secondary" @click="closeModal">Cancel</button>
              <button class="btn-secondary" @click="openApplicantModalFromMain">Applicant Payment</button>
              <button class="btn-primary" :disabled="!canRecord" @click="recordPayment">Record Payment</button>
            </footer>
          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import TreasurerMenu from '../components/TreasurerMenu.vue'
import billings from '../data/billings.js'
import applicants from '../data/applicants.js'
import SearchField from '/src/components/SearchField.vue'

const tableSearch = ref('')
const showModal = ref(false)
const searchStakeholder = ref('')

// Merge existing sample stakeholders with applicants so search shows both
const stakeholders = ref([
  { id: 'S001', name: 'Ana Garcia', business: 'Ana Groceries' },
  { id: 'S002', name: 'Roberto Cruz', business: 'RC Supplies' },
  { id: 'S003', name: 'Linda Torres', business: 'Torres Trading' },
  // include applicants from data (map to same shape)
  ...applicants.map(a => ({ id: a.id, name: a.name, business: a.business || '' }))
])

const payments = ref([])

const showApplicantModal = ref(false)
const applicantForm = ref({ applicantId: '', amount: null, date: '', receipt: '', receivedBy: '' })
const applicantSearch = ref('')
const applicantShowResults = ref(false)

const filteredApplicants = computed(() =>
  applicants.filter(a =>
    (a.name || '').toLowerCase().includes(applicantSearch.value.toLowerCase()) ||
    ((a.business || '')).toLowerCase().includes(applicantSearch.value.toLowerCase())
  )
)

watch(applicantSearch, (v) => {
  applicantShowResults.value = !!(v && v.trim().length)
})

const canRecordApplicant = computed(() => {
  return applicantForm.value.applicantId && Number(applicantForm.value.amount) > 0 && applicantForm.value.date
})

function savePayments() {
  try { localStorage.setItem('payments', JSON.stringify(payments.value)) } catch (e) {}
}

function loadPayments() {
  try {
    const raw = localStorage.getItem('payments')
    if (raw) payments.value = JSON.parse(raw)
    else {
      payments.value = [
        { id: 'P001', stakeholder: 'Ana Garcia', billingRef: 'B001', feeType: 'Rental Fee', amount: 1500, date: '2025-01-15', receipt: 'R-1001', receivedBy: 'Treasurer A' }
      ]
      savePayments()
    }
  } catch (e) { payments.value = [] }
}

const filteredPayments = computed(() =>
  payments.value.filter(p => {
    // hide rental fee records that were created before stakeholder approval or advance payment
    if (p.feeType === 'Rental Fee' && p.visible === false) return false
    return (
      p.stakeholder.toLowerCase().includes(tableSearch.value.toLowerCase()) ||
      p.id.toLowerCase().includes(tableSearch.value.toLowerCase()) ||
      p.billingRef.toLowerCase().includes(tableSearch.value.toLowerCase())
    )
  })
)

const filteredStakeholders = computed(() =>
  stakeholders.value.filter(s =>
    s.name.toLowerCase().includes(searchStakeholder.value.toLowerCase()) ||
    s.business.toLowerCase().includes(searchStakeholder.value.toLowerCase())
  )
)

const stakeholderShowResults = ref(false)
watch(searchStakeholder, (v) => {
  stakeholderShowResults.value = !!(v && v.trim().length)
})

const form = ref({
  stakeholder: '',
  billingRef: '',
  feeType: '',
  amount: null,
  date: '',
  receipt: '',
  receivedBy: ''
})

const REQUIRED_ON_APPROVAL = ['2 Months Advance', 'Stall Rights Fee']

const selectedApplicantObj = ref(null)

const requiredPayments = computed(() => {
  const name = selectedApplicantObj.value?.name || form.value.stakeholder
  if (!name) return []
  const isApproved = applicants.find(a => a.name && a.name.toLowerCase() === name.toLowerCase() && typeof a.status === 'string' && a.status.toUpperCase() === 'APPROVED')
  if (!isApproved) return []
  return REQUIRED_ON_APPROVAL.filter(req => !payments.value.some(p => p.stakeholder.toLowerCase() === name.toLowerCase() && p.feeType === req))
})

const outstandingBillsForSelected = computed(() => {
  const name = form.value.stakeholder
  if (!name) return []
  // include OVERDUE as outstanding as well
  return billings.filter(b => b.stakeholder === name && (b.status === 'UNPAID' || b.status === 'PARTIAL' || b.status === 'OVERDUE'))
})

function initials(name) {
  if (!name) return ''
  return name.split(' ').map(n => n[0] || '').slice(0,2).join('').toUpperCase()
}

const selectedBilling = computed(() => {
  if (!form.value.billingRef) return null
  return billings.find(b => b.id === form.value.billingRef) || null
})

function openModal() { resetForm(); showModal.value = true }
function closeModal() { showModal.value = false }
function selectBilling(b) { form.value.billingRef = b.id; form.value.amount = b.balance }

function selectStakeholder(s) {
  form.value.stakeholder = s.name
  searchStakeholder.value = s.name
  stakeholderShowResults.value = false
  selectedApplicantObj.value = applicants.find(a => a.name && a.name.toLowerCase() === s.name.toLowerCase()) || null
}

const canRecord = computed(() => {
  if (!form.value.stakeholder || Number(form.value.amount) <= 0 || !form.value.date) return false
  // if there are required payments pending for this approved applicant, only allow recording those fee types
  if (requiredPayments.value && requiredPayments.value.length > 0) {
    return requiredPayments.value.includes(form.value.feeType)
  }
  return true
})

function isApprovedStakeholder(name) {
  if (!name) return false
  const a = applicants.find(x => x.name && x.name.toLowerCase() === name.toLowerCase())
  return a && typeof a.status === 'string' && a.status.toUpperCase() === 'APPROVED'
}

function recordPayment() {
  if (!canRecord.value) { alert('Please fill required fields: Stakeholder, Amount (>0) and Date.'); return }
  const timestamp = Date.now()
  const id = 'P' + String(payments.value.length + 1).padStart(3, '0')
  const receipt = form.value.receipt?.trim() || 'R-' + timestamp

  // Determine visibility for rental fee: if stakeholder is not yet approved, mark invisible
  let visible = true
  if (form.value.feeType === 'Rental Fee' && !isApprovedStakeholder(form.value.stakeholder)) {
    visible = false
  }

  payments.value.push({
    id,
    stakeholder: form.value.stakeholder,
    billingRef: form.value.billingRef || '-',
    feeType: form.value.feeType || '-',
    amount: Number(form.value.amount),
    date: form.value.date,
    receipt,
    receivedBy: form.value.receivedBy || '-',
    visible
  })

  savePayments(); closeModal();
  if (!visible) {
    alert('Payment recorded but hidden: stakeholder not approved. Rental fee records for unapproved stakeholders remain hidden until 2 months advance and stall rights are paid or the stakeholder is approved.')
  } else {
    alert('Payment recorded: ' + id)
  }
}

function openApplicantModal() {
  applicantForm.value = { applicantId: '', amount: null, date: '', receipt: '', receivedBy: '' }
  showApplicantModal.value = true
}

function closeApplicantModal() { showApplicantModal.value = false }

function recordApplicantPayment() {
  if (!canRecordApplicant.value) { alert('Please fill required fields for applicant payment.'); return }
  const a = applicants.find(x => x.id === applicantForm.value.applicantId)
  if (!a) { alert('Applicant not found'); return }
  const timestamp = Date.now()
  const id = 'P' + String(payments.value.length + 1).padStart(3, '0')
  const receipt = applicantForm.value.receipt?.trim() || 'R-' + timestamp
  payments.value.push({
    id,
    stakeholder: a.name,
    billingRef: a.id,
    feeType: 'Application Fee',
    amount: Number(applicantForm.value.amount),
    date: applicantForm.value.date,
    receipt,
    receivedBy: applicantForm.value.receivedBy || '-',
    visible: true
  })
  savePayments(); closeApplicantModal(); alert('Applicant payment recorded: ' + id)
}

function selectApplicant(a) {
  applicantForm.value.applicantId = a.id
  applicantSearch.value = a.name
  applicantShowResults.value = false
}

function openApplicantModalFromMain() {
  // try to prefill applicant form from current `form.stakeholder`
  const name = form.value.stakeholder
  const found = applicants.find(a => a.name && a.name.toLowerCase() === (name || '').toLowerCase())
  applicantForm.value = { applicantId: found ? found.id : '', amount: form.value.amount || null, date: form.value.date || '', receipt: form.value.receipt || '', receivedBy: form.value.receivedBy || '' }
  showApplicantModal.value = true
  // keep main modal open for context, but close it to avoid overlap
  showModal.value = false
}

function resetForm() { form.value = { stakeholder:'', billingRef:'', feeType:'', amount:null, date:'', receipt:'', receivedBy:'' }; searchStakeholder.value = '' }

onMounted(() => { loadPayments() })
</script>

<style scoped>
.layout, .layout * { font-family: 'Inter', Arial, sans-serif; }

.content { margin-left: 240px; width: calc(100% - 240px); min-height: 100vh; background: #f4f5f7; padding-bottom: 50px; }
.page { padding: 24px; }

/* Card */
.card.grouping-card {
  background: #fff; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); overflow: hidden; transition: transform 0.2s, box-shadow 0.2s;
}
.card.grouping-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }

/* Header & Footer */
.grouping-header { padding: 16px 24px; border-bottom: 1px solid #e5e7eb; background: #f9fafb; }
.grouping-footer { padding: 16px 24px; border-top: 1px solid #e5e7eb; background: #f9fafb; font-weight: 500; color: #374151; }

/* Table */
.grouping-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.grouping-table th { color: #6b7280; font-weight: 600; background: #f9fafb; position: sticky; top: 0; z-index: 1; }
.grouping-table td { color: #374151; font-weight: 500; }
.grouping-table tr:hover { background-color: #f3f4f6; transition: background 0.2s; }
.grouping-table td, .grouping-table th { padding: 14px 16px; border-bottom: 1px solid #e5e7eb; }

/* Avatar */
.avatar { width: 32px; height: 32px; background: #2563eb; color: white; font-size: 14px; font-weight: 600; display: flex; align-items: center; justify-content: center; border-radius: 50%; }

/* Search Box */
.search-box { display: flex; align-items: center; gap: 12px; background: white; padding: 12px 16px; border-radius: 12px; border: 1px solid #e5e7eb; max-width: 480px; }
.search-box input { border: none; outline: none; width: 100%; font-size: 14px; color: #374151; }

/* Modal */
.modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; z-index: 50; }
.modal { background: white; padding: 0; border-radius: 12px; width: 720px; max-width: 95%; box-shadow: 0 10px 40px rgba(2,6,23,0.12); transition: transform .18s ease, opacity .18s ease; transform: translateY(0); opacity: 1; overflow: hidden }
.modal-header { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; padding:18px 20px; border-bottom:1px solid #eef2f7; background: linear-gradient(180deg, #ffffff, #fbfbfd); }
.modal-title { margin:0; font-size:18px; font-weight:700; color:#0f172a }
.modal-sub { margin:4px 0 0; font-size:13px; color:#6b7280 }
.close-btn { background:transparent; border:none; font-size:18px; line-height:1; padding:6px 8px; cursor:pointer; color:#6b7280; border-radius:8px }
.close-btn:hover { background:#f3f4f6; color:#111 }
.modal-body { padding:18px 20px 8px 20px; display:block }
.search-section { margin-bottom:12px }
.modal-grid { grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap:14px }
.modal-footer { display:flex; justify-content:flex-end; gap:12px; padding:14px 20px 18px; border-top:1px solid #f1f5f9; background:#fff }

.modal-backdrop { backdrop-filter: blur(4px); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.label { display: block; font-size: 13px; color: #374151; margin-bottom: 6px; }

/* Modernized input fields in modal */
.modern-input {
  width: 100%;
  padding: 10px 14px;
  border-radius: 12px;
  border: 1px solid #d1d5db;
  font-size: 14px;
  color: #374151;
  background: #f9fafb;
  transition: all 0.2s ease-in-out;
  outline: none;
}
.modern-input::placeholder { color: #9ca3af; font-weight: 400; }
.modern-input:focus { border-color: #2563eb; background: #ffffff; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2); }

.search-results { max-height: 180px; overflow-y: auto; border: 1px solid #e5e7eb; margin-top: 6px; border-radius: 8px; background: #fff; }
.result-item { padding: 10px 12px; cursor: pointer; transition: background 0.2s; }
.result-item:hover { background: #f3f4f6; }


.btn-primary { background: #2563eb; color: white; padding: 10px 16px; border-radius: 12px; font-size: 14px; font-weight: 600; border: none; cursor: pointer; transition: background 0.2s, transform 0.1s; }
.btn-primary:hover { background: #1d4ed8; transform: translateY(-1px); }
.btn-secondary { background: #f3f4f6; color: #374151; padding: 10px 16px; border-radius: 12px; font-size: 14px; font-weight: 500; border: none; cursor: pointer; transition: background 0.2s, transform 0.1s; }
.btn-secondary:hover { background: #e5e7eb; transform: translateY(-1px); }
</style>
