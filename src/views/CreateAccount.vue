<template>
  <div class="create-page">
    <div class="container">
      <h2>Create Account</h2>

      <form @submit.prevent="onSubmit">
        <div class="row two">
          <div class="field">
            <label>Full Name <span class="req">*</span></label>
            <input v-model="fullName" type="text" required />
          </div>
          <div class="field">
            <label>Contact Number <span class="req">*</span></label>
            <input v-model="contact" type="tel" required />
          </div>
        </div>

        <div class="field">
          <label>Address <span class="req">*</span></label>
          <input v-model="address" type="text" required />
        </div>

        <div class="field">
          <label>Email Address <span class="req">*</span></label>
          <input v-model="email" type="email" required />
        </div>

        <h3>Account Credentials</h3>
        <div class="row two">
          <div class="field">
            <label>Username <span class="req">*</span></label>
            <input v-model="username" type="text" required />
            <small class="hint">Minimum 4 characters</small>
          </div>
          <div class="field">
            <label>Password <span class="req">*</span></label>
            <input v-model="password" type="password" required />
            <small class="hint">Minimum 6 characters</small>
          </div>
        </div>

        <h3>Required Documents</h3>
        <div class="field">
          <label>Valid ID (Government-issued ID) <span class="req">*</span></label>
          <input ref="idFile" type="file" @change="onFileChange($event, 'id')" />
        </div>

        <div class="field">
          <label>Letter of Intent <span class="req">*</span></label>
          <input ref="letterFile" type="file" @change="onFileChange($event, 'letter')" />
        </div>

        <div class="actions">
          <router-link :to="{ name: 'Landing' }" class="btn cancel" @click.native="onCancel">Cancel</router-link>
          <button class="btn submit" type="submit">Submit Application</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const fullName = ref('')
const contact = ref('')
const address = ref('')
const email = ref('')
const username = ref('')
const password = ref('')
const idFile = ref(null)
const letterFile = ref(null)

function onFileChange(e, type) {
  const file = e.target.files && e.target.files[0]
  if (type === 'id') idFile.value = file
  if (type === 'letter') letterFile.value = file
}

function onSubmit() {
  // Basic demo validation
  if (!fullName.value || !username.value) {
    alert('Please fill required fields')
    return
  }
  alert('Application submitted (demo)')
}

function onCancel() {
  // clear and go back
  fullName.value = ''
  contact.value = ''
  address.value = ''
  email.value = ''
  username.value = ''
  password.value = ''
  idFile.value = null
  letterFile.value = null
  router.push({ name: 'Landing' })
}
</script>

<style scoped>
.create-page { padding: 40px; background: #fff; min-height: 100vh; font-family: inherit; }
.container { max-width: 920px; margin: 0 auto; }
h2 { margin-bottom: 18px; }
h3 { margin-top: 20px; margin-bottom: 8px; }
.row.two { display:flex; gap:40px; }
.field { flex:1; margin-bottom: 12px; }
.field label { display:block; margin-bottom:6px; color:#374151; font-weight:600; }
.req { color:#ef4444; margin-left:6px; }
.field input[type="text"], .field input[type="email"], .field input[type="tel"], .field input[type="password"] { width:100%; max-width:520px; padding:12px 14px; border:1px solid #dbeafe; border-radius:6px; background:#fff; transition: border-color .15s ease, box-shadow .15s ease; }
.field input[type="text"]:focus, .field input[type="email"]:focus, .field input[type="tel"]:focus, .field input[type="password"]:focus { outline:none; border-color:#2563eb; box-shadow: 0 6px 18px rgba(37,99,235,0.08); }
.field input[type="file"] { width:100%; max-width:520px; padding:10px 12px; border:1px solid #dbeafe; border-radius:6px; background:#fff; }
.hint { display:block; font-size:12px; color:#6b7280; margin-top:6px; }
.actions { display:flex; gap:12px; margin-top:18px; }
.btn { padding:12px 22px; border-radius:6px; text-decoration:none; display:inline-flex; align-items:center; justify-content:center; }
.btn.cancel { background:#fff; border:1px solid #e5e7eb; color:#374151; }
.btn.submit { background:#0966ff; color:#fff; border: none; }

@media (max-width: 720px) {
  .row.two { flex-direction:column; }
}
</style>
