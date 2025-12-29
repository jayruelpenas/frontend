<template>
  <div class="report">
    <TreasurerMenu />

    <div class="page-container">
      <!-- Header -->
      <div class="page-header">
        <h2>Treasurer Reports</h2>
        <p class="subtitle">Billing and collection overview</p>
      </div>

      <div class="header-actions" style="display:flex;justify-content:flex-end;margin-bottom:12px">
        <SearchField v-model="reportSearch" placeholder="Search stakeholder or billing ID" />
      </div>

      <!-- Filters -->
      <section class="card filters">
        <div class="field">
          <label>Year</label>
          <input type="number" v-model.number="year" min="2000" max="2100" />
        </div>

        <div class="field">
          <label>Month</label>
          <select v-model="month">
            <option value="All">All (Annual)</option>
            <option v-for="(m,i) in months" :key="i" :value="m">{{ m }}</option>
          </select>
        </div>

        <button class="btn-primary" @click="applyFilter">
          Apply Filter
        </button>
      </section>

      <!-- Summary -->
      <section class="card summary">
        <h3>Summary</h3>

        <div class="summary-grid">
          <div class="summary-item">
            <span>Total Billed</span>
            <strong>{{ formatCurrency(totalBilled) }}</strong>
          </div>

          <div class="summary-item">
            <span>Total Received</span>
            <strong>{{ formatCurrency(totalPaid) }}</strong>
          </div>

          <div class="summary-item">
            <span>Total Balance</span>
            <strong>{{ formatCurrency(totalBalance) }}</strong>
          </div>

          <div class="summary-item">
            <span>Fully Paid</span>
            <strong>{{ paidList.length }}</strong>
          </div>

          <div class="summary-item">
            <span>With Balance</span>
            <strong>{{ withBalanceList.length }}</strong>
          </div>
        </div>
      </section>

      <!-- Lists -->
      <section class="lists">
        <!-- Paid -->
        <div class="card">
          <h4>Paid / Fully Settled</h4>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Period</th>
                <th>Paid</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in paidList" :key="r.id">
                <td>{{ r.id }}</td>
                <td>{{ r.stakeholder }}</td>
                <td>{{ r.period }}</td>
                <td>{{ formatCurrency(r.paid) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- With Balance -->
        <div class="card">
          <h4>With Balance / Unpaid</h4>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Period</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in withBalanceList" :key="r.id">
                <td>{{ r.id }}</td>
                <td>{{ r.stakeholder }}</td>
                <td>{{ r.period }}</td>
                <td class="danger">{{ formatCurrency(r.balance) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Actions -->
      <section class="actions">
        <button class="btn-secondary" @click="exportPDF">
          Export PDF
        </button>
        <button class="btn-primary" @click="exportExcel">
          Export Excel
        </button>
      </section>

      <p class="note">
        Note: Install <em>jspdf</em> and <em>xlsx</em> to enable export features.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import TreasurerMenu from '../components/TreasurerMenu.vue'
import SearchField from '../components/SearchField.vue'
import billings from '../data/billings'

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]
const month = ref('All')
const year = ref(new Date().getFullYear())
const data = ref([])
const filtered = ref([])
const reportSearch = ref('')

onMounted(() => {
  data.value = billings.map(b => ({ ...b }))
  applyFilter()

  const app = document.getElementById('app')
  if (app) app.classList.add('full-bleed')
})

onUnmounted(() => {
  const app = document.getElementById('app')
  if (app) app.classList.remove('full-bleed')
})

function parsePeriod(period) {
  const parts = String(period).split(' ')
  return { m: parts[0], y: Number(parts[1]) }
}

function applyFilter() {
  filtered.value = data.value.filter(item => {
    const p = parsePeriod(item.period)
    if (month.value === 'All') {
      return p.y === Number(year.value)
    }
    return p.m === month.value && p.y === Number(year.value)
  })
}

const totalBilled = computed(() =>
  filtered.value.reduce((s, i) => s + Number(i.total || 0), 0)
)

const totalPaid = computed(() =>
  filtered.value.reduce((s, i) => s + Number(i.paid || 0), 0)
)

const totalBalance = computed(() =>
  filtered.value.reduce((s, i) => s + Number(i.balance || 0), 0)
)

const paidList = computed(() =>
  filtered.value.filter(r => Number(r.balance) === 0 && ((reportSearch.value || '').toLowerCase().trim() === '' || (r.stakeholder || '').toLowerCase().includes((reportSearch.value||'').toLowerCase()) || (r.id || '').toLowerCase().includes((reportSearch.value||'').toLowerCase())))
)

const withBalanceList = computed(() =>
  filtered.value.filter(r => Number(r.balance) > 0 && ((reportSearch.value || '').toLowerCase().trim() === '' || (r.stakeholder || '').toLowerCase().includes((reportSearch.value||'').toLowerCase()) || (r.id || '').toLowerCase().includes((reportSearch.value||'').toLowerCase())))
)

function formatCurrency(v) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP'
  }).format(v || 0)
}

async function exportExcel() {
  try {
    const { utils, writeFile } = await import('xlsx')
    const wb = { SheetNames: [], Sheets: {} }

    const summary = [
      ['Metric', 'Value'],
      ['Total Billed', totalBilled.value],
      ['Total Received', totalPaid.value],
      ['Total Balance', totalBalance.value],
      ['Fully Paid Count', paidList.value.length],
      ['With Balance Count', withBalanceList.value.length]
    ]

    wb.SheetNames.push('Summary')
    wb.Sheets['Summary'] = utils.aoa_to_sheet(summary)

    wb.SheetNames.push('Paid')
    wb.Sheets['Paid'] = utils.json_to_sheet(
      paidList.value.map(r => ({
        ID: r.id,
        Name: r.stakeholder,
        Period: r.period,
        Paid: r.paid
      }))
    )

    wb.SheetNames.push('WithBalance')
    wb.Sheets['WithBalance'] = utils.json_to_sheet(
      withBalanceList.value.map(r => ({
        ID: r.id,
        Name: r.stakeholder,
        Period: r.period,
        Balance: r.balance
      }))
    )

    writeFile(wb, `treasurer-report-${month.value}-${year.value}.xlsx`)
  } catch {
    alert('Please install xlsx (npm install xlsx)')
  }
}

async function exportPDF() {
  try {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF()

    doc.setFontSize(16)
    doc.text('Treasurer Report', 14, 20)

    doc.setFontSize(11)
    doc.text(`Period: ${month.value} ${year.value}`, 14, 30)

    let y = 40
    const lines = [
      `Total Billed: ${formatCurrency(totalBilled.value)}`,
      `Total Received: ${formatCurrency(totalPaid.value)}`,
      `Total Balance: ${formatCurrency(totalBalance.value)}`,
      `Fully Paid: ${paidList.value.length}`,
      `With Balance: ${withBalanceList.value.length}`
    ]

    lines.forEach(l => {
      doc.text(l, 14, y)
      y += 7
    })

    doc.save(`treasurer-report-${month.value}-${year.value}.pdf`)
  } catch {
    alert('Please install jspdf (npm install jspdf)')
  }
}
</script>

<style scoped>
.report {
  padding-top: calc(var(--header-height,64px) + 16px);
}

.page-container {
  max-width: 1200px;
  margin: auto;
  padding: 24px;
  padding-left: calc(var(--sidebar-width, 0) + 24px);
}

/* Header */
.page-header h2 {
  font-size: 26px;
  font-weight: 700;
}
.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 20px;
}

/* Card */
.card {
  background: #ffffff;
  border-radius: 14px;
  padding: 18px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.06);
  margin-bottom: 20px;
}

/* Filters */
.filters {
  display: flex;
  gap: 16px;
  align-items: flex-end;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field label {
  font-size: 13px;
  color: #374151;
}
input, select {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #d1d5db;
  font-size: 14px;
}

/* Buttons */
.btn-primary {
  background: #2563eb;
  color: white;
  padding: 10px 16px;
  border-radius: 10px;
  font-weight: 600;
  border: none;
  cursor: pointer;
}
.btn-primary:hover {
  background: #1e40af;
}
.btn-secondary {
  background: #f3f4f6;
  padding: 10px 16px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
}

/* Summary */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 14px;
}
.summary-item {
  background: #f9fafb;
  padding: 14px;
  border-radius: 10px;
}
.summary-item span {
  font-size: 13px;
  color: #6b7280;
}
.summary-item strong {
  font-size: 18px;
}

/* Tables */
table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}
th {
  background: #f3f4f6;
  padding: 8px;
  font-size: 13px;
  text-align: left;
}
td {
  padding: 8px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 13px;
}
.danger {
  color: #dc2626;
  font-weight: 600;
}

/* Layout */
.lists {
  display: flex;
  gap: 20px;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.note {
  font-size: 12px;
  color: #6b7280;
  margin-top: 10px;
}

@media (max-width: 900px) {
  .filters,
  .lists {
    flex-direction: column;
  }
}
</style>
