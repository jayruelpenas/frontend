<template>
  <div class="dashboard">
    <TreasurerMenu />

    <!-- ================= STATS ================= -->
    <div class="page-container">
      <div class="stats">
      <div class="stat-card">
        <p>Total Revenue</p>
        <h2>₱245,000</h2>
      </div>
      <div class="stat-card">
        <p>This Month</p>
        <h2>₱48,500</h2>
      </div>
      <div class="stat-card">
        <p>Cash Payments</p>
        <h2>₱32,000</h2>
      </div>
      <div class="stat-card">
        <p>Pending Billings</p>
        <h2>₱12,400</h2>
      </div>
    </div>
    

    </div>

    <!-- ================= CHART + STATUS ================= -->
    <div class="page-container">
      <div class="chart-row">

      <!-- LINE CHART -->
      <div class="chart-card large-chart">
        <h3>Revenue Overview</h3>
        <div class="chart-container">
          <canvas ref="revenueChart"></canvas>
        </div>
      </div>

      <!-- APPLICATION STATUS -->
      <div class="status-card">
        <div class="status-header">
          <h3>Application Status</h3>
          <span class="menu">⋮</span>
        </div>

        <div class="status-percent">
          <span>0%</span>
          <span>50%</span>
          <span>0%</span>
        </div>

        <div class="progress-bar">
          <div class="progress pending"></div>
        </div>

        <div class="status-legend">
          <div class="legend approved">
            <span class="dot"></span>
            <strong>0</strong>
            <small>Approved</small>
          </div>
          <div class="legend pending">
            <span class="dot"></span>
            <strong>1</strong>
            <small>Pending</small>
          </div>
          <div class="legend rejected">
            <span class="dot"></span>
            <strong>0</strong>
            <small>Rejected</small>
          </div>
        </div>

        <hr />

        <div class="status-summary">
          <div>
            <h1>0</h1>
            <small>Approved Apps</small>
          </div>
          <div>
            <h1>1</h1>
            <small>Pending Review</small>
          </div>
        </div>
      </div>

      </div>
    </div>

  </div>
</template>

  <script setup>
  import { ref, onMounted, onUnmounted } from "vue"
  import TreasurerMenu from "../components/TreasurerMenu.vue"

const revenueChart = ref(null)

onMounted(async () => {
  try {
    const Chart = (await import("chart.js/auto")).default

    new Chart(revenueChart.value, {
      type: "line",
      data: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"],
        datasets: [
          {
            label: "Revenue",
            data: [65, 58, 80, 82, 56, 55, 40],
            borderColor: "#10b981",
            backgroundColor: "rgba(16,185,129,0.12)",
            tension: 0.4,
            fill: true,
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    })
  } catch (err) {
    console.warn("Chart.js not installed")
  }
})

onMounted(() => {
  // remove page constraint so this view can be full-bleed
  try {
    const app = document.getElementById('app')
    if (app) app.classList.add('full-bleed')
  } catch (e) {}
})

onUnmounted(() => {
  try {
    const app = document.getElementById('app')
    if (app) app.classList.remove('full-bleed')
  } catch (e) {}
})
</script>

<style scoped>
/* ================= LAYOUT ================= */
.dashboard {
  max-width: 100%;
  margin: 0;
  padding: 18px 0 36px 0;
  display: block;
  gap: 20px;
  font-family: inherit;
  /* keep content spaced below sticky header */
  padding-top: calc(var(--header-height,64px) + 16px);
}

.page-container {
  max-width:1200px;
  margin:20px auto;
  padding: 18px;
  width:calc(100% - 40px);
  padding-left: calc(var(--sidebar-width, 0) + 18px);
  box-sizing: border-box;
  background: #f6f9fb;
  border-radius: 10px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: linear-gradient(180deg,#fff,#fbfdff);
  border: 1px solid rgba(15,23,42,0.04);
  border-radius: 12px;
  padding: 14px 18px;
  box-shadow: 0 6px 18px rgba(11,15,30,0.04);
  display:flex;
  flex-direction:column;
  gap:6px;
}

.stat-card p {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 6px;
}

.stat-card h2 {
  font-size: 22px;
  font-weight: 600;
  color: #111827;
}

/* ================= CHART ROW ================= */
.chart-row {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 18px;
  align-items:start;
}

/* ================= LINE CHART ================= */
.chart-card {
  background: linear-gradient(180deg,#ffffff,#fcfdff);
  border: 1px solid rgba(15,23,42,0.04);
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 8px 30px rgba(11,15,30,0.04);
}

.large-chart { min-height: 340px }

.chart-container { height: 320px; width:100% }

.chart-container canvas {
  width: 100% !important;
  height: 100% !important;
}

/* ================= STATUS CARD ================= */
.status-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 20px;
}

.status-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status-percent {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  margin: 12px 0 6px;
}

.progress-bar {
  height: 8px;
  background: #f1f5f9;
  border-radius: 6px;
  overflow: hidden;
}

.progress.pending {
  width: 50%;
  height: 100%;
  background: #facc15;
}

.status-legend {
  display: flex;
  justify-content: space-between;
  margin: 16px 0;
  text-align: center;
}

.legend {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
}

.legend .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin: 0 auto;
}

.legend.approved .dot { background: #22c55e; }
.legend.pending .dot { background: #facc15; }
.legend.rejected .dot { background: #ef4444; }

.status-summary {
  display: flex;
  justify-content: space-between;
  text-align: center;
}

.status-summary h1 {
  margin: 0;
  font-size: 28px;
}

/* ================= RESPONSIVE ================= */
@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }
  .chart-row {
    grid-template-columns: 1fr;
  }
}
</style>
