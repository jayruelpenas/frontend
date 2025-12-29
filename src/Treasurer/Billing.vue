<template>
  <div class="layout">
    <!-- Sidebar -->
    <TreasurerMenu />

    <!-- Main -->
    <main class="content">
      <div class="page max-w-7xl mx-auto">

        <!-- Page Title -->
        <div class="mb-6">
          <h1 class="text-3xl font-semibold text-gray-900">Billing</h1>
          <p class="text-sm text-gray-500">
            Stakeholder billing records and payment status
          </p>
        </div>

        <!-- Search -->
        <div class="mb-4 max-w-sm">
          <SearchField v-model="search" placeholder="Search stakeholder or billing ID" />
        </div>

        <!-- Billing Table -->
        <div class="card">
          <table class="w-full billing-table">
            <!-- SINGLE HEADER -->
            <thead>
              <tr>
                <th>Billing ID</th>
                <th>Period</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Due Date</th>
                <th>Status</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>

            <tbody>
              <template v-for="group in groupedRows" :key="group.stakeholder">

                <!-- Stakeholder Header Row -->
                <tr class="stakeholder-row">
                  <td colspan="8">
                    <div class="flex items-center gap-4">
                      <div class="avatar">
                        {{ initials(group.stakeholder) }}
                      </div>

                      <div class="flex-1">
                        <div class="font-semibold text-gray-900">
                          {{ group.stakeholder }}
                        </div>
                        <div class="text-sm text-gray-500">
                          Total: ₱{{ group.total.toLocaleString() }}
                          · Paid: ₱{{ group.paid.toLocaleString() }}
                          · Balance: ₱{{ group.balance.toLocaleString() }}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>

                <!-- Billing Rows -->
                <tr
                  v-for="row in group.items"
                  :key="row.id"
                  class="billing-row"
                >
                  <td>{{ row.id }}</td>
                  <td>{{ row.period }}</td>
                  <td>₱{{ row.total.toLocaleString() }}</td>
                  <td class="text-green-600">
                    ₱{{ row.paid.toLocaleString() }}
                  </td>
                  <td class="text-red-600">
                    ₱{{ row.balance.toLocaleString() }}
                  </td>
                  <td>{{ row.due }}</td>
                  <td>
                    <span :class="statusClass(row.status)">
                      {{ row.status }}
                    </span>
                  </td>
                  <td class="text-right">
                    <Button
                      label="Send"
                      size="small"
                      :disabled="row.status === 'PAID'"
                      @click="sendNotification(row)"
                    />
                  </td>
                </tr>

              </template>
            </tbody>
          </table>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import TreasurerMenu from '../components/TreasurerMenu.vue'
import billings from '../data/billings.js'

import SearchField from '/src/components/SearchField.vue'
import Button from 'primevue/button'

const search = ref('')
const rows = ref(billings)

/* Filter */
const filteredRows = computed(() =>
  rows.value.filter(r =>
    r.stakeholder.toLowerCase().includes(search.value.toLowerCase()) ||
    r.id.toLowerCase().includes(search.value.toLowerCase())
  )
)

/* Group by Stakeholder */
const groupedRows = computed(() => {
  const map = new Map()

  for (const r of filteredRows.value) {
    if (!map.has(r.stakeholder)) {
      map.set(r.stakeholder, {
        stakeholder: r.stakeholder,
        items: [],
        total: 0,
        paid: 0,
        balance: 0
      })
    }

    const g = map.get(r.stakeholder)
    g.items.push(r)
    g.total += r.total
    g.paid += r.paid
    g.balance += r.balance
  }

  return Array.from(map.values())
})

function statusClass(status) {
  return {
    PAID: 'badge green',
    UNPAID: 'badge yellow',
    PARTIAL: 'badge blue',
    OVERDUE: 'badge red'
  }[status]
}

function initials(name) {
  return name
    ?.split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function sendNotification(row) {
  alert(`Send notification to ${row.stakeholder}`)
}
</script>

<style scoped>
.layout {
  display: flex;
  background: #f5f7fb;
}

.content {
  margin-left: 240px;
  width: calc(100% - 240px);
  min-height: 100vh;
}

.page {
  padding: 28px;
}

/* Card */
.card {
  background: white;
  border-radius: 18px;
  border: 1px solid #eef0f4;
  box-shadow: 0 10px 25px rgba(0,0,0,.05);
  overflow: hidden;
}

/* Table */
.billing-table {
  border-collapse: separate;
  border-spacing: 0;
  width: 100%;
}

th {
  background: #f9fafb;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .04em;
  color: #6b7280;
  padding: 14px 16px;
}

td {
  padding: 14px 16px;
  font-size: 14px;
}

/* Stakeholder Row */
.stakeholder-row {
  background: linear-gradient(to right, #f8fafc, #ffffff);
}

.stakeholder-row td {
  padding: 18px 16px;
}

/* Billing Row */
.billing-row:hover {
  background: #f9fafb;
}

/* Avatar */
.avatar {
  width: 42px;
  height: 42px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #dbeafe, #e0e7ff);
  color: #1e3a8a;
  font-weight: 700;
}

/* Badges */
.badge {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.green { background: #dcfce7; color: #166534 }
.yellow { background: #fef3c7; color: #92400e }
.blue { background: #e0e7ff; color: #3730a3 }
.red { background: #fee2e2; color: #991b1b }
</style>
