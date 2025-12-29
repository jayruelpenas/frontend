import { createRouter, createWebHistory } from "vue-router"

const routes = [
  {
    path: "/",
    name: "Landing",
    component: () => import("../views/Landing.vue")
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/Login.vue")
  }
  ,
  {
    path: "/treasurer",
    name: "Treasurer",
    component: () => import("../Treasurer/dashboard.vue")
  }
  ,
  {
    path: "/treasurer/applicant",
    name: "Applicant",
    component: () => import("../Treasurer/Applicant.vue")
  }
  ,
  {
    path: "/treasurer/billing",
    name: "Billing",
    component: () => import("../Treasurer/Billing.vue")
  }
  ,
  {
    path: "/treasurer/payment",
    name: "Payment",
    component: () => import("../Treasurer/Payment.vue")
  }
  ,
  {
    path: "/treasurer/report",
    name: "Report",
    component: () => import("../Treasurer/Report.vue")
  }
  ,
  {
    path: "/supervisor",
    name: "MarketSupervisor",
    component: () => import("../MarketSupervisor/dashboard.vue")
  }
  ,
  {
    path: "/supervisor/contracts",
    name: "MSContracts",
    component: () => import("../MarketSupervisor/contract.vue")
  }
  ,
  {
    path: "/supervisor/stalls",
    name: "MSStalls",
    component: () => import("../MarketSupervisor/StallManagement.vue")
  }
  ,
  {
    path: "/supervisor/archive",
    name: "MSArchive",
    component: () => import("../MarketSupervisor/archive.vue")
  }
  ,
  {
    path: "/supervisor/contract",
    redirect: { name: 'MSContracts' }
  }
  ,
  {
    path: '/stakeholder',
    name: 'Stakeholder',
    component: () => import('../Stakeholder/dashboard.vue')
  },
  {
    path: '/stalls',
    name: 'StallList',
    component: () => import('../views/stallList.vue')
  },
  {
    path: '/endorsing',
    name: 'Endorsing',
    component: () => import('../EndorsingOfficeDashboard/dashboard.vue')
  },
  {
    path: '/bplo',
    name: 'BPLO',
    component: () => import('../BPLODashboard/dashboard.vue')
  },
  {
    path: '/stakeholder/settings',
    name: 'StakeholderSettings',
    component: () => import('../Stakeholder/Settings.vue')
  },
  {
    path: '/stakeholder/payments',
    name: 'StakeholderPayments',
    component: () => import('../Stakeholder/PaymentHistory.vue')
  },
  {
    path: "/audit-logs",
    name: "AuditLogs",
    component: () => import("../Treasurer/AuditLog.vue")
  }
  ,
  {
    path: "/create-account",
    name: "CreateAccount",
    component: () => import("../views/CreateAccount.vue")
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
