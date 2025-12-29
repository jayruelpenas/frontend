<template>
  <div class="office-layout modern">
    <EndorsingMenu />
    <main class="office-main">
      <header class="page-header">
        <div>
          <h2>Endorsing Office</h2>
          <p class="muted">Review uploaded application files and endorse.</p>
        </div>
        <div class="header-actions">
          <input class="search" v-model="q" placeholder="Search applicants..." />
        </div>
      </header>

      <div class="grid-cards">
        <div class="summary-card summary-overview">
          <div class="metrics">
            <div class="metric">
              <p class="metric-label">Total Uploaded</p>
              <div class="metric-value">{{ totalCount }}</div>
            </div>
            <div class="metric">
              <p class="metric-label">Pending</p>
              <div class="metric-value">{{ pendingCount }}</div>
            </div>
            <div class="metric">
              <p class="metric-label">Endorsed</p>
              <div class="metric-value">{{ endorsedCount }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card table-card">
        <table class="apps">
          <thead><tr><th>Applicant</th><th>Business</th><th>Uploaded File</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="a in filteredApplicants" :key="a.id">
              <td>{{ a.name }}</td>
              <td>{{ a.business }}</td>
              <td>{{ getAppFileName(a) || '-' }}</td>
              <td class="actions-col">
                <button class="btn-secondary" @click="viewFile(a)">View</button>
                <button class="btn-primary" @click="openApprove(a)">Approve</button>
              </td>
            </tr>
            <tr v-if="filteredApplicants.length===0"><td colspan="4" class="empty">No uploaded application forms yet.</td></tr>
          </tbody>
        </table>
      </div>

      <!-- Approve modal with safety checklist -->
      <div v-if="showApproveModal" class="modal-backdrop" @click.self="closeApprove">
        <div class="modal">
          <h3>Approve Application</h3>
          <p class="muted">Verify stall safety checklist before approving.</p>
          <div class="checks">
            <label><input type="checkbox" v-model="checks.structural" /> Structural safety OK</label>
            <label><input type="checkbox" v-model="checks.fire" /> Fire safety equipment present</label>
            <label><input type="checkbox" v-model="checks.access" /> Access & walkways clear</label>
          </div>
          <div class="modal-actions">
            <button @click="closeApprove">Cancel</button>
            <button class="btn-primary" :disabled="!canApprove" @click="confirmApprove">Approve</button>
          </div>
        </div>
      </div>

      <!-- File viewer modal -->
      <div v-if="showFileModal" class="modal-backdrop" @click.self="closeFile">
        <div class="modal modal-large">
          <h3>Uploaded File</h3>
          <div v-if="selectedFileUrl" class="file-viewer"><iframe :src="selectedFileUrl" frameborder="0"></iframe></div>
          <div v-else class="no-file">No file to display</div>
          <div class="modal-actions"><button @click="closeFile">Close</button></div>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import EndorsingMenu from './EndorsingMenu.vue'
import applicationsSample from '../data/applicants.js'
import { debounce } from '../utils/debounce.js'

const applications = ref([])
function loadApplications(){ try{ const raw = localStorage.getItem('ms_applications'); if (raw) return JSON.parse(raw) }catch(e){} return applicationsSample.map(x=>({ ...x })) }
onMounted(()=>{ applications.value = loadApplications() })

const applicantsWithUploads = computed(()=> applications.value.filter(a => a.applicationFormUnlocked || a.applicationFormFileName || a.applicationForm))
function getAppFileName(a){ return a.applicationFormFileName || a.applicationForm || null }

const totalCount = computed(()=> applications.value.length)
const pendingCount = computed(()=> applications.value.filter(a=>a.status==='PENDING').length)
const endorsedCount = computed(()=> applications.value.filter(a=>a.status==='ENDORSED').length)

const q = ref('')
const showApproveModal = ref(false)
const showFileModal = ref(false)
const selectedApplicant = ref(null)
const selectedFileUrl = ref('')
const checks = ref({ structural:false, fire:false, access:false })

const filteredApplicants = computed(()=>{
  const term = (q.value||'').toLowerCase().trim()
  const list = applicantsWithUploads.value || []
  if(!term) return list
  return list.filter(a => (a.name||'').toLowerCase().includes(term) || (a.business||'').toLowerCase().includes(term))
})

function viewFile(a){ selectedApplicant.value = a; selectedFileUrl.value = a.applicationFormUrl || a.applicationForm || '' ; showFileModal.value = true }
function closeFile(){ selectedApplicant.value = null; selectedFileUrl.value = ''; showFileModal.value = false }

function openApprove(a){ selectedApplicant.value = a; checks.value = { structural:false, fire:false, access:false }; showApproveModal.value = true }
function closeApprove(){ selectedApplicant.value = null; showApproveModal.value = false }
const canApprove = computed(()=> checks.value.structural && checks.value.fire && checks.value.access )

function confirmApprove(){ if(!selectedApplicant.value) return; const idx = applications.value.findIndex(x=>String(x.id)===String(selectedApplicant.value.id)); if (idx!==-1){ applications.value[idx].status = 'ENDORSED'; applications.value[idx].contractUnlocked = true; try{ localStorage.setItem('ms_applications', JSON.stringify(applications.value)) }catch(e){} alert('Application endorsed and contract unlocked') } closeApprove() }

</script>

<style scoped>
.office-layout.modern{ display:flex; gap:18px }
.office-main{ padding:28px; padding-left: calc(var(--sidebar-width,220px) + 18px); flex:1 }
.page-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:18px }
.muted{ color:#6b7280 }
.grid-cards{ display:flex; gap:12px; margin-bottom:14px }
.card{ background:#fff; padding:16px; border-radius:12px; box-shadow:0 8px 24px rgba(2,6,23,0.04) }
.card.small{ width:160px }
.card-title{ color:#6b7280; font-size:13px }
.card-value{ font-weight:700; font-size:20px; margin-top:6px }
.table-card{ overflow:auto }
.apps{ width:100%; border-collapse:collapse }
.apps th,.apps td{ padding:12px; border-bottom:1px solid #f1f5f9; text-align:left }
.actions-col{ display:flex; gap:8px }
.search{ padding:8px 12px; border-radius:10px; border:1px solid #eef2f7 }
.empty{ text-align:center; color:#6b7280 }
.btn-primary{ background:#0ea5a4; color:white; border-radius:8px; padding:8px 12px; border:none }
.btn-secondary{ background:#f3f4f6; padding:8px 12px; border-radius:8px; border:none }
.modal-backdrop{ position:fixed; inset:0; background:rgba(0,0,0,0.4); display:flex; align-items:center; justify-content:center }
.modal{ background:white; padding:18px; border-radius:10px; width:100%; max-width:640px }
.modal-large{ max-width:900px }
.checks label{ display:block; margin:8px 0 }
.file-viewer iframe{ width:100%; height:60vh; border:0 }
.no-file{ padding:18px; color:#374151 }
</style>
<style scoped>
.summary-card { background: #fff; border-radius:12px; box-shadow:0 8px 24px rgba(2,6,23,0.04); padding:14px; margin-bottom:14px }
.metrics{ display:flex; gap:18px }
.metric{ padding:10px }
.metric-label{ color:#6b7280; font-size:13px }
.metric-value{ font-weight:700; font-size:20px; margin-top:6px }
</style>
<style scoped></style>