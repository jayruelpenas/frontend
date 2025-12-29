<template>
  <nav class="stakeholder-menu">
    <ul>
      <li><router-link class="menu-link" to="/stakeholder"> <i class="pi pi-home" aria-hidden="true"></i> Dashboard</router-link></li>
      <li><router-link class="menu-link" to="/stakeholder/payments"> <i class="pi pi-wallet" aria-hidden="true"></i> Payment History</router-link></li>
      <li><router-link class="menu-link" to="/stakeholder/settings"> <i class="pi pi-cog" aria-hidden="true"></i> Settings</router-link></li>
      <li><a class="menu-link logout" href="#" @click.prevent="logout"><i class="pi pi-sign-out" aria-hidden="true"></i> Logout</a></li>
    </ul>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
function logout(){
  try{ localStorage.removeItem('currentStakeholder') }catch(e){}
  router.push({ name: 'Login' }).catch(()=>{})
}
</script>

<style scoped>
.stakeholder-menu { width: 220px; padding:12px; background:transparent }
.stakeholder-menu ul { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:6px }
.menu-link { display:flex; align-items:center; gap:10px; padding:8px 10px; border-radius:8px; color:#0f172a; text-decoration:none }
.menu-link.router-link-active, .menu-link:hover { background:#eef2ff }
.menu-link.logout { color:#b91c1c }
</style>
