<template>
  <div class="office-layout modern">
    <BPLOMenu />
    <main class="office-main">
      <header class="page-header">
        <div>
          <h2>BPLO Dashboard</h2>
          <p class="muted">Applications ready for BPLO review (uploaded application forms).</p>
        </div>
        <div class="header-actions">
          <input class="search" v-model="q" placeholder="Search applicants..." />
        </div>
      </header>

      <div class="card table-card">
        <table class="apps">
          <thead><tr><th>Applicant</th><th>Business</th><th>Uploaded</th><th>Action</th></tr></thead>
          <tbody>
            <tr v-for="a in filteredUploaded" :key="a.id">
              <td>{{ a.name }}</td>
              <td>{{ a.business }}</td>
              <td>{{ getAppFileName(a) || '-' }}</td>
              <td class="actions-col">
                <button class="btn-secondary" @click="viewFile(a)">View</button>
                <button class="btn-primary" @click="approveBPLO(a)">Approve</button>
              </td>
            </tr>
            <tr v-if="filteredUploaded.length===0"><td colspan="4" class="empty">No uploaded application forms.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="grid-cards">
        <div class="summary-card summary-overview">
          <div class="metrics">
            <div class="metric">
              <p class="metric-label">Total Uploaded</p>
              <div class="metric-value">{{ totalUploaded }}</div>
            </div>
            <div class="metric">
              <p class="metric-label">BPLO Approved</p>
              <div class="metric-value">{{ bploApproved }}</div>
            </div>
            <div class="metric">
              <p class="metric-label">Pending</p>
              <div class="metric-value">{{ pendingBPLO }}</div>
            </div>
          </div>
        </div>
      </div>

      <div v-if="showFileModal" class="modal-backdrop" @click.self="closeFile">
        <div class="modal modal-large">
          <h3>Uploaded Application</h3>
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
import BPLOMenu from './BPLOMenu.vue'
import applicationsSample from '../data/applicants.js'

const applications = ref([])
function loadApplications(){ try{ const raw = localStorage.getItem('ms_applications'); if (raw) return JSON.parse(raw) }catch(e){} return applicationsSample.map(x=>({ ...x })) }
onMounted(()=>{ applications.value = loadApplications() })

const q = ref('')
const uploadedApplicants = computed(()=> applications.value.filter(a => a.applicationFormUnlocked || a.applicationFormFileName || a.applicationForm))
const filteredUploaded = computed(()=>{
  const term = (q.value||'').toLowerCase().trim()
  if(!term) return uploadedApplicants.value
  return uploadedApplicants.value.filter(a => (a.name||'').toLowerCase().includes(term) || (a.business||'').toLowerCase().includes(term))
})

const totalUploaded = computed(()=> uploadedApplicants.value.length)
const bploApproved = computed(()=> applications.value.filter(a=>a.status==='BPLO_APPROVED').length)
const pendingBPLO = computed(()=> uploadedApplicants.value.filter(a=>a.status!=='BPLO_APPROVED').length)

function getAppFileName(a){ return a.applicationFormFileName || a.applicationForm || null }

const showFileModal = ref(false)
const selectedFileUrl = ref('')
const selectedApplicant = ref(null)

function viewFile(a){ selectedApplicant.value = a; selectedFileUrl.value = a.applicationFormUrl || a.applicationForm || ''; showFileModal.value = true }
function closeFile(){ selectedApplicant.value = null; selectedFileUrl.value = ''; showFileModal.value = false }

function approveBPLO(a){ const idx = applications.value.findIndex(x=>String(x.id)===String(a.id)); if (idx!==-1){ applications.value[idx].status = 'BPLO_APPROVED'; try{ localStorage.setItem('ms_applications', JSON.stringify(applications.value)) }catch(e){} alert('Application approved by BPLO') } }

</script>

<style scoped>
.office-layout.modern{ display:flex; gap:18px }
.office-main{ padding:28px; padding-left: calc(var(--sidebar-width,220px) + 18px); flex:1 }
.page-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:18px }
.muted{ color:#6b7280 }
.card{ background:#fff; padding:16px; border-radius:12px; box-shadow:0 8px 24px rgba(2,6,23,0.04) }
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
