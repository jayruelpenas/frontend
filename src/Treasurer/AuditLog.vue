<template>
  <div class="audit-log">
      <div class="page-container">
        <TreasurerMenu />

          <div class="card filters">
        <div class="card-header">
          <div class="header-left">
            <span class="icon">🔎</span>
            <h3>Filters</h3>
          </div>
        </div>

        <div class="card-body filter-grid">
          <label>
            Action
            <select v-model="filterAction">
              <option value="All">All Actions</option>
              <option v-for="a in actions" :key="a" :value="a">{{ a }}</option>
            </select>
          </label>

          <label>
            Entity
            <select v-model="filterEntity">
              <option value="All">All Entities</option>
              <option v-for="e in entities" :key="e" :value="e">{{ e }}</option>
            </select>
          </label>

          <label>
            Date From
            <input type="date" v-model="dateFrom" />
          </label>

          <label>
            Date To
            <input type="date" v-model="dateTo" />
          </label>

          <div class="clear-actions">
            <a href="#" @click.prevent="clearFilters">Clear Filters</a>
          </div>
        </div>
      </div>

      <div class="card log">
        <div class="card-header">
          <div class="header-left">
            <span class="icon">📘</span>
            <h3>System Activity Log</h3>
          </div>
          <div class="header-right">{{ filtered.length }} records</div>
        </div>

        <div class="card-body">
          <table class="log-table">
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity Affected</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in filtered" :key="row.id">
                <td class="date-col">
                  <div class="date">{{ formatDate(row.date) }}</div>
                  <div class="time">{{ formatTime(row.date) }}</div>
                </td>
                <td>{{ row.user }}</td>
                <td>
                  <span class="pill" :class="actionClass(row.action)">{{ row.action }}</span>
                </td>
                <td>{{ row.entity }}</td>
                <td class="details">{{ row.details }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import TreasurerMenu from '../components/TreasurerMenu.vue'

const actions = ['APPROVED','CREATED','RECORDED','UPLOADED']
const entities = ['Stakeholder Application','Contract','Payment','Contract Document']

const filterAction = ref('All')
const filterEntity = ref('All')
const dateFrom = ref('')
const dateTo = ref('')

const logs = ref([
  { id: 1, date: '2024-11-16T14:20:00', user: 'Juan Dela Cruz', action: 'APPROVED', entity: 'Stakeholder Application', details: 'Approved application for Ana Garcia' },
  { id: 2, date: '2024-11-20T11:00:00', user: 'Juan Dela Cruz', action: 'CREATED', entity: 'Contract', details: 'Created contract C-001 for Ana Garcia - Stall A-001' },
  { id: 3, date: '2024-11-28T09:15:00', user: 'Juan Dela Cruz', action: 'RECORDED', entity: 'Payment', details: 'Recorded payment of ₱1,500.00 for billing B-2024-11-002' },
  { id: 4, date: '2024-11-19T16:45:00', user: 'Maria Santos', action: 'UPLOADED', entity: 'Contract Document', details: 'Uploaded contract document for Ana Garcia' }
])

const filtered = computed(()=>{
  return logs.value.filter(l=>{
    if(filterAction.value !== 'All' && l.action !== filterAction.value) return false
    if(filterEntity.value !== 'All' && l.entity !== filterEntity.value) return false
    if(dateFrom.value){
      const from = new Date(dateFrom.value)
      if(new Date(l.date) < from) return false
    }
    if(dateTo.value){
      const to = new Date(dateTo.value)
      // include day
      to.setHours(23,59,59,999)
      if(new Date(l.date) > to) return false
    }
    return true
  })
})

function clearFilters(){ filterAction.value='All'; filterEntity.value='All'; dateFrom.value=''; dateTo.value='' }

function formatDate(d){
  const dt = new Date(d)
  return dt.toLocaleDateString(undefined,{month:'2-digit',day:'2-digit',year:'numeric'})
}

function formatTime(d){
  const dt = new Date(d)
  return dt.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'})
}

function actionClass(action){
  return action.toLowerCase()
}
</script>

<style scoped>
.page-container{max-width:1200px;margin:20px auto;padding:18px;width:calc(100% - 40px);padding-left:calc(var(--sidebar-width, 0) + 18px);box-sizing:border-box}
.back{display:inline-block;margin-bottom:12px;color:#2563eb;text-decoration:none;cursor:pointer}
.card{background:#fff;border-radius:8px;padding:18px;border:1px solid #eef2f7;margin-bottom:18px}
.card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.header-left{display:flex;align-items:center;gap:10px}
.card-header h3{margin:0;font-size:16px}
.icon{font-size:18px}
.filter-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;align-items:end}
.filter-grid label{display:flex;flex-direction:column;font-size:14px}
.filter-grid select,.filter-grid input{padding:10px;border:1px solid #e6eef7;border-radius:6px;background:#fcfeff}
.clear-actions{grid-column:1/-1}
.clear-actions a{color:#2563eb}
.log .card-body{padding:0}
.log-table{width:100%;border-collapse:collapse}
.log-table thead th{background:#fafbfd;text-align:left;padding:14px;border-bottom:1px solid #eef2f7}
.log-table tbody td{padding:18px;border-bottom:1px solid #f3f6f9;vertical-align:top}
.date-col .date{font-weight:600}
.date-col .time{color:#6b7280;font-size:13px}
.pill{display:inline-block;padding:6px 10px;border-radius:12px;font-weight:700;font-size:12px;color:#0f172a}
.pill.approved{background:#dbeafe;color:#1e40af}
.pill.created{background:#d1fae5;color:#065f46}
.pill.recorded{background:#fef3c7;color:#92400e}
.pill.uploaded{background:#f5d0fe;color:#6b21a8}
.header-right{color:#6b7280}
.details{color:#374151}

@media (max-width:900px){
  .filter-grid{grid-template-columns:1fr}
}
</style>
