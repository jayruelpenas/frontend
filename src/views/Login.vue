<template>
  <div class="login-wrap">
    <div class="login-box">
      <h1 class="title">Welcome back</h1>
      <p class="subtitle">Please Enter your Account details</p>

      <label class="label">Username</label>
      <div class="pill">
        <input v-model="email" type="email" placeholder=" " />
      </div>

      <label class="label">Password</label>
      <div class="pill">
        <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder=" " />
        <button type="button" class="show" @click="toggleShow" aria-label="Toggle password visibility">
          <svg v-if="!showPassword" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="12" cy="12" r="3" stroke="white" stroke-width="1.8" />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M3 3l18 18" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.56 19.56 0 0 1 5.06-5.94" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M9.88 9.88a3 3 0 0 0 4.24 4.24" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <div class="actions">
        <label class="keep"><input type="checkbox" v-model="remember" /> Keep me logged in</label>
        <a class="forgot" href="#">Forgot Password</a>
      </div>

      <div class="demo-accounts">
        <p class="demo-title">Demo accounts</p>
        <div class="demo-list">
          <button type="button" class="demo-btn" @click="fillDemo('treasurer')">Treasurer</button>
          <button type="button" class="demo-btn" @click="fillDemo('supervisor')">Supervisor</button>
          <button type="button" class="demo-btn" @click="fillDemo('endorser')">Endorsing Office</button>
          <button type="button" class="demo-btn" @click="fillDemo('bplo')">BPLO Staff</button>
          <button type="button" class="demo-btn" @click="fillDemo('stakeholder')">Stakeholder</button>
        </div>
      </div>

      <div class="controls">
        <router-link :to="{ name: 'Landing' }" class="cancel" @click="onCancel">Cancel</router-link>
        <button class="signin" @click="onSubmit">Sign in</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import applicants from '../data/applicants.js'

const router = useRouter()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const remember = ref(false)

function onSubmit() {
  // simple stakeholder login: if username matches an applicant id or name, sign in as that stakeholder
  const e = (email.value || '').toString().trim()
  if (e) {
    // try find by id
    let app = applicants.find(a => String(a.id).toLowerCase() === e.toLowerCase())
    if (!app) app = applicants.find(a => (a.name || '').toLowerCase() === e.toLowerCase() || (a.business || '').toLowerCase() === e.toLowerCase())
    if (app) {
      try { localStorage.setItem('currentStakeholder', JSON.stringify(app)) } catch (e) {}
      router.push({ name: 'Stakeholder', query: { id: app.id } }).catch(()=>{})
      return
    }
  }
  // demo role shortcuts
  const user = (email.value || '').toString().trim().toLowerCase()
  if (user === 'endorser' || user === 'endorsing') { router.push({ name: 'Endorsing' }).catch(()=>{}); return }
  if (user === 'bplo' || user === 'bplo staff' || user === 'bplo_staff') { router.push({ name: 'BPLO' }).catch(()=>{}); return }
  // fallback demo placeholder
  alert(`Signing in as ${email.value} (demo)`)
}

function toggleShow() {
  showPassword.value = !showPassword.value
}

function onCancel() {
  email.value = ''
  password.value = ''
  remember.value = false
}

function fillDemo(role) {
  const map = {
    treasurer: { u: 'treasurer', p: 'treasurer123' },
    supervisor: { u: 'supervisor', p: 'supervisor123' },
    endorser: { u: 'endorser', p: 'endorser123' },
    bplo: { u: 'bplo', p: 'bplo123' },
    stakeholder: { u: 'stakeholder1', p: 'stake123' }
  }
  const creds = map[role]
  if (!creds) return
  email.value = creds.u
  password.value = creds.p
  // If treasurer demo, navigate to Treasurer dashboard
  if (role === 'treasurer') {
    router.push({ name: 'Treasurer' }).catch(() => {})
    return
  }

  if (role === 'supervisor') {
    router.push({ name: 'MarketSupervisor' }).catch(() => {})
    return
  }

  if (role === 'stakeholder') {
    // sign in as first sample applicant
    const app = applicants[0]
    if (app) {
      try { localStorage.setItem('currentStakeholder', JSON.stringify(app)) } catch (e) {}
      router.push({ name: 'Stakeholder', query: { id: app.id } }).catch(() => {})
      return
    }
  }

  if (role === 'endorser') {
    router.push({ name: 'Endorsing' }).catch(() => {})
    return
  }

  if (role === 'bplo') {
    router.push({ name: 'BPLO' }).catch(() => {})
    return
  }

  // otherwise run existing demo submit behavior
  onSubmit()
}
</script>

<style scoped>
/* Background and container */
.login-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
  background: radial-gradient(ellipse at top left, rgba(255,200,180,0.12), transparent 25%), linear-gradient(180deg, #7b2fb3 0%, #7b2fb3 30%, #d86b77 100%);
  font-family: 'Poppins', system-ui, -apple-system, 'Segoe UI', Roboto, Arial;
}

.login-box {
  width: 420px;
  max-width: 100%;
  color: #fff;
  padding: 36px 32px;
  border-radius: 18px;
  background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.04));
  box-shadow: 0 10px 40px rgba(11,6,20,0.5);
}

.title { font-size: 40px; margin: 0 0 6px; font-weight: 700; }
.subtitle { margin: 0 0 22px; opacity: 0.9; color: rgba(255,255,255,0.9); }

.label { display:block; margin: 10px 0 8px; color: rgba(255,255,255,0.85); font-size:14px; }

.pill { background: #0b0b0b; border-radius: 40px; padding: 10px 16px; margin-bottom: 12px; box-shadow: inset 8px 8px 16px rgba(0,0,0,0.7), inset -6px -6px 14px rgba(255,255,255,0.02); position: relative; }
.pill input { width: 100%; border: none; outline: none; background: transparent; color: #fff; padding: 10px 6px; font-size: 15px; padding-right: 44px; }
.pill input::placeholder { color: rgba(255,255,255,0.5); }

.pill .show { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: transparent; border: none; color: #fff; font-size: 18px; cursor: pointer; padding: 4px; z-index: 3; }
.pill .show svg { display: block; width: 20px; height: 20px; }
.pill .show:focus { outline: none; }

.actions { display:flex; justify-content:space-between; align-items:center; margin:12px 0 20px; }
.keep { display:flex; align-items:center; gap:8px; font-size:14px; color: rgba(255,255,255,0.9); }
.keep input { width:16px; height:16px; }
.forgot { color: rgba(255,255,255,0.95); text-decoration: underline; font-size:14px; }

.controls { display:flex; gap:12px; margin-top:6px; }
.cancel { flex:1; display:inline-flex; align-items:center; justify-content:center; gap:10px; padding:12px 16px; border-radius:40px; border: none; background: linear-gradient(90deg, #ffd1b3 0%, #ff9aa2 100%); color: #111; cursor: pointer; font-weight:700; text-decoration:none; transition: transform .06s ease, box-shadow .12s ease; box-shadow: 0 8px 20px rgba(0,0,0,0.12); }
.cancel svg { display:block; }
.cancel:hover { transform: translateY(-1px); box-shadow: 0 10px 26px rgba(0,0,0,0.16); }
.cancel:active { transform: translateY(0); }
.signin { flex:1; display:inline-flex; align-items:center; justify-content:center; padding:16px 26px; border-radius:999px; border: none; cursor:pointer; font-weight:700; font-size:18px; color:#111; background: linear-gradient(90deg, #ffd1b3 0%, #ff9aa2 100%); box-shadow: inset 0 -6px 18px rgba(0,0,0,0.18), 0 8px 18px rgba(0,0,0,0.12); transition: transform .06s ease, box-shadow .12s ease; }
.signin:hover { transform: translateY(-2px); box-shadow: inset 0 -6px 20px rgba(0,0,0,0.2), 0 12px 30px rgba(0,0,0,0.14); }
.signin:active { transform: translateY(0); }

.demo-accounts { margin: 8px 0 14px; }
.demo-title { margin: 0 0 8px; color: rgba(255,255,255,0.85); font-size:13px; }
.demo-list { display:flex; gap:8px; flex-wrap:wrap; }
.demo-btn { background: rgba(255,255,255,0.08); color: #fff; border: none; padding:8px 12px; border-radius: 999px; cursor:pointer; font-weight:600; font-size:13px; }
.demo-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 18px rgba(0,0,0,0.12); }

@media (max-width:480px) {
  .login-box { padding: 24px; }
  .title { font-size: 32px; }
}
</style>
