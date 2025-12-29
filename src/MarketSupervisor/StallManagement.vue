<template>
	<div class="stall-management">
		<MarketSupervisorMenu />
		<header class="sm-header">
				<div class="title-wrap">
					<h1>Stall Management</h1>
					<div class="meta">Manage stalls, assignments, and availability</div>
				</div>
				<div class="controls">
					<SearchField v-model="search" placeholder="Search stalls or occupants" />
					<select v-model="filterStatus" class="filter">
						<option value="All">All Status</option>
						<option value="Occupied">Occupied</option>
						<option value="Vacant">Vacant</option>
						<option value="Reserved">Reserved</option>
					</select>
					<div class="view-toggle">
						<button :class="{ active: viewMode === 'table' }" @click="viewMode = 'table'">Table</button>
						<button :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">Grid</button>
					</div>
					<button class="primary" @click="openAdd">Add Stall</button>
				</div>
		</header>

		<section class="table-wrap">
			<div v-if="viewMode === 'table'" class="table-view">
				<table class="stalls">
					<thead>
						<tr>
							<th>Stall #</th>
							<th>Occupant</th>
							<th>Information</th>
							<th>Monthly Rent</th>
							<th>Status</th>
							<th class="actions">Actions</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="stall in filteredStalls" :key="stall.id">
							<td>{{ stall.number }}</td>
							<td>{{ stall.occupant || '-' }}</td>
							<td>{{ stall.info || '-' }}</td>
							<td>{{ formatCurrency(stall.rent) }}</td>
							<td><span :class="['status', stall.status.toLowerCase()]">{{ stall.status }}</span></td>
							<td class="actions">
								<button class="icon" @click="editStall(stall)" title="Edit">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/></svg>
								</button>
								<button v-if="stall.status === 'Vacant'" class="assign" @click="assignQuick(stall)">Assign</button>
								<button class="danger icon" @click="deleteStall(stall.id)" title="Archive">
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6M10 6V4a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v2" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
								</button>
							</td>
						</tr>
						<tr v-if="filteredStalls.length === 0">
							<td colspan="6" class="empty">No stalls found.</td>
						</tr>
					</tbody>
				</table>
			</div>
			<div v-else class="card-grid">
				<div v-for="stall in filteredStalls" :key="stall.id" class="stall-card">
					<div class="card-head">
						<div class="number">{{ stall.number }}</div>
						<div class="status-wrap"><span :class="['status', stall.status.toLowerCase()]">{{ stall.status }}</span></div>
					</div>
					<div class="card-body">
						<div class="occupant">{{ stall.occupant || '—' }}</div>
						<div class="info">{{ stall.info || '-' }}</div>
					</div>
					<div class="card-footer">
						<div class="rent">{{ formatCurrency(stall.rent) }}</div>
						<div class="actions">
							<button class="icon" @click="editStall(stall)">Edit</button>
							<button v-if="stall.status === 'Vacant'" class="assign" @click="assignQuick(stall)">Assign</button>
							<button class="danger" @click="deleteStall(stall.id)">Archive</button>
						</div>
					</div>
				</div>
			</div>
		</section>

		<div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
			<div class="modal">
				<h2>{{ editing ? 'Edit Stall' : 'Add Stall' }}</h2>
				<form @submit.prevent="saveStall">
					<label>
						Stall Number
						<input v-model="form.number" required />
					</label>
					<label class="occupant-row">
						<div class="label-top">Occupant</div>
						<div class="occupant-input">
							<input ref="occupantInput" v-model="occupantQuery" :disabled="occupantLocked" @input="suggestionsVisible = occupantQuery.length>0" placeholder="Search stakeholder by name or business" @focus="suggestionsVisible = occupantQuery.length>0" />
							<button type="button" class="lock-btn" @click="toggleOccupantLock" :title="occupantLocked ? 'Unlock to edit occupant' : 'Lock occupant'">
								<svg v-if="occupantLocked" width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 17a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" fill="currentColor"/><path d="M17 8h-1V6a4 4 0 10-8 0v2H7a1 1 0 00-1 1v9a1 1 0 001 1h10a1 1 0 001-1V9a1 1 0 00-1-1zm-7-2a2 2 0 114 0v2H10V6z" fill="currentColor"/></svg>
								<svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17 8h-1V6a4 4 0 10-8 0v2H7a1 1 0 00-1 1v9a1 1 0 001 1h10a1 1 0 001-1V9a1 1 0 00-1-1zM12 17a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
							</button>
						</div>
						<ul ref="suggestionsRef" v-if="!occupantLocked && suggestionsVisible && suggestedApplicants.length" class="suggestions">
							<li v-for="a in suggestedApplicants" :key="a.id" @click="selectApplicant(a)">
								<div class="s-name">{{ a.name }}</div>
								<div class="s-biz">{{ a.business }}</div>
							</li>
						</ul>
					</label>
						<label>
							Information
							<input v-model="form.info" placeholder="e.g. near entrance, 3x3" />
						</label>
					<label>
						Monthly Rent
						<input v-model.number="form.rent" type="number" min="0" />
					</label>
					<label>
						Status
						<select v-model="form.status">
							<option>Vacant</option>
							<option>Occupied</option>
							<option>Reserved</option>
						</select>
					</label>

					<div class="modal-actions">
						<button type="button" @click="closeModal">Cancel</button>
						<button type="submit" class="primary">{{ editing ? 'Save' : 'Add' }}</button>
					</div>
				</form>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import MarketSupervisorMenu from '../components/MarketSupervisorMenu.vue'
import SearchField from '../components/SearchField.vue'
import applicantsList from '../data/applicants.js'

const APPLICANTS_KEY = 'ms_applications'

function loadApplications() {
	try {
		const raw = localStorage.getItem(APPLICANTS_KEY)
		if (raw) return JSON.parse(raw)
t	} catch (e) {}

	return applicantsList.map(x => ({ ...x }))
}

function saveApplications(list) {
	try { localStorage.setItem(APPLICANTS_KEY, JSON.stringify(list)) } catch (e) {}
}

const applications = ref(loadApplications())

function findApplicantByName(name) {
	if (!name) return null
	const n = String(name).toLowerCase().trim()
 	return applications.value.find(a => (a.name || '').toLowerCase() === n || (a.business || '').toLowerCase() === n) || null
}

function archiveApplicantByName(name) {
 	const app = findApplicantByName(name)
 	if (!app) return false
 	app.status = 'ARCHIVED'
 	app.archivedOn = new Date().toISOString().slice(0,10)
 	saveApplications(applications.value)
 	return true
}

const STALLS_KEY = 'ms_stalls'

function loadStalls() {
	try {
		const raw = localStorage.getItem(STALLS_KEY)
		if (raw) return JSON.parse(raw)
	} catch (e) {}
	return [
		{ id: 1, number: 'A-01', occupant: 'Juan Dela Cruz', info: 'Near entrance, 3x3', rent: 1200, status: 'Occupied' },
		{ id: 2, number: 'A-02', occupant: '', info: 'Corner stall, 3x3', rent: 1200, status: 'Vacant' },
		{ id: 3, number: 'B-01', occupant: 'Maria Santos', info: 'Next to B-02, 4x3', rent: 1800, status: 'Occupied' },
		{ id: 4, number: 'B-02', occupant: '', info: 'Reserved for vendor, 3x3', rent: 1200, status: 'Reserved' }
	]
}

function saveStalls(list) { try { localStorage.setItem(STALLS_KEY, JSON.stringify(list)) } catch (e) {} }

const stalls = ref(loadStalls())

const search = ref('')
const filterStatus = ref('All')
const showModal = ref(false)
const editing = ref(null)
const viewMode = ref('table')

const occupantLocked = ref(false)
const occupantQuery = ref('')
const suggestionsVisible = ref(false)
const suggestionsRef = ref(null)

const form = ref({ id: null, number: '', occupant: '', occupantId: null, info: '', rent: 0, status: 'Vacant' })

const suggestedApplicants = computed(() => {
	const q = occupantQuery.value && occupantQuery.value.trim().toLowerCase()
	if (!q) return []
	return applicantsList.filter(a => {
		return (a.name || '').toLowerCase().includes(q) || (a.business || '').toLowerCase().includes(q)
	}).slice(0, 8)
})

const filteredStalls = computed(() => {
	const q = search.value.trim().toLowerCase()
	return stalls.value.filter(s => {
		// hide archived stalls from main listing
		if (s.status && String(s.status).toLowerCase() === 'archived') return false
		const matchesQuery = !q || s.number.toLowerCase().includes(q) || (s.occupant && s.occupant.toLowerCase().includes(q))
		const matchesStatus = filterStatus.value === 'All' || s.status === filterStatus.value
		return matchesQuery && matchesStatus
	})
})

function openAdd() {
	editing.value = null
	form.value = { id: null, number: '', occupant: '', occupantId: null, info: '', rent: 0, status: 'Vacant' }
	occupantLocked.value = false
	occupantQuery.value = ''
	suggestionsVisible.value = false
	showModal.value = true
}

function editStall(s) {
	editing.value = s.id
	form.value = { ...s }
	// lock occupant by default when the stall is currently occupied
	occupantLocked.value = !!(s && s.occupant && s.status === 'Occupied')
	occupantQuery.value = s && s.occupant ? s.occupant : ''
	suggestionsVisible.value = false
	showModal.value = true
}

function toggleOccupantLock() {
  occupantLocked.value = !occupantLocked.value
}

function selectApplicant(a) {
	if (!a) return
	form.value.occupant = a.name
	form.value.occupantId = a.id
	occupantQuery.value = a.name
	suggestionsVisible.value = false
}

// expose occupant input ref for focus
const occupantInput = ref(null)

function assignQuick(stall) {
	// open modal for this stall and focus the occupant search
	editStall(stall)
	// ensure occupant can be changed for assignment
	occupantLocked.value = false
	suggestionsVisible.value = true
	occupantQuery.value = ''
	// focus the input after DOM updates
	nextTick(() => {
		try { if (occupantInput.value && occupantInput.value.focus) occupantInput.value.focus() } catch (e) {}
	})
}

function closeModal() {
	showModal.value = false
}

function onDocumentClick(e) {
	const s = suggestionsRef.value
	const inp = occupantInput.value
	if (s && s.contains(e.target)) return
	if (inp && inp.contains && inp.contains(e.target)) return
	suggestionsVisible.value = false
}

onMounted(() => {
	document.addEventListener('click', onDocumentClick)
})

onUnmounted(() => {
	document.removeEventListener('click', onDocumentClick)
})

function saveStall() {
	// ensure occupant is synced from the search field
	form.value.occupant = occupantQuery.value || form.value.occupant
	if (editing.value) {
		const idx = stalls.value.findIndex(x => x.id === editing.value)
		if (idx !== -1) stalls.value[idx] = { ...form.value }
	} else {
		const id = Date.now()
		stalls.value.push({ ...form.value, id })
	}
	closeModal()
}

function deleteStall(id) {
	const s = stalls.value.find(x => x.id === id)
	if (!s) return
	// If stall has an occupant, archive the stakeholder and clear the occupant instead of removing the stall
	if (s.occupant) {
		if (!confirm(`Archive stall ${s.number} and archive occupant "${s.occupant}"?`)) return
		// attempt to archive applicant by name
		const archived = archiveApplicantByName(s.occupant)
		// clear occupant
		s.occupant = ''
	} else {
		if (!confirm(`Archive stall ${s.number}?`)) return
	}
	// mark stall as archived instead of removing it
	s.status = 'Archived'
	s.archivedOn = new Date().toISOString().slice(0,10)
	saveStalls(stalls.value)
	alert('Stall archived: ' + s.number)
}

function formatCurrency(n) {
	return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(n)
}
</script>

<style scoped>
.stall-management { padding: 18px; font-family: inherit; margin-left: var(--sidebar-width, 220px); padding-top: calc(var(--header-height,64px) + 18px); box-sizing: border-box }
.sm-header { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:16px }
.sm-header h1 { margin:0; font-size:1.25rem }
.controls { display:flex; gap:8px; align-items:center }
.controls input { padding:6px 8px; border:1px solid #ccc; border-radius:4px }
.controls select { padding:6px 8px; border-radius:4px }
.primary { background: linear-gradient(90deg,#2563eb,#3b82f6); color:#fff; border:none; padding:8px 12px; border-radius:10px; box-shadow:0 6px 18px rgba(59,130,246,0.12) }
.icon-btn { background:transparent; border:0; padding:6px; margin-left:6px; cursor:pointer }
.filter { padding:6px 8px; border-radius:8px; border:1px solid #e6eef7; background:#fff }
.danger { background:#ef4444; color:#fff; border:none; padding:6px 8px; border-radius:8px }
.assign { background:#10b981; color:#fff; border:none; padding:6px 8px; border-radius:8px }
.icon { background: transparent; border: none; padding:6px; cursor:pointer; color: #374151 }

.title-wrap { display:flex; flex-direction:column }
.title-wrap .meta { font-size:12px; color:#6b7280 }
.controls { display:flex; gap:8px; align-items:center }
.search-wrap { display:flex; align-items:center; background:#fff; border:1px solid #e6eef7; padding:6px 8px; border-radius:10px }
.search-wrap input { border:0; outline:0; width:220px }
.view-toggle button { background:transparent; border:1px solid transparent; padding:6px 10px; border-radius:8px; cursor:pointer }
.view-toggle button.active { background:#eef2ff; border-color:#c7ddff }

.card-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:14px; margin-top:12px }
.stall-card { background:#fff; border-radius:12px; padding:12px; box-shadow:0 6px 18px rgba(15,23,42,0.04); display:flex; flex-direction:column; gap:8px }
.card-head { display:flex; justify-content:space-between; align-items:center }
.number { font-weight:700 }
.card-body .occupant { font-size:14px; color:#111827 }
.card-body .info { font-size:13px; color:#6b7280 }
.card-footer { display:flex; justify-content:space-between; align-items:center }
.rent { font-weight:700 }

.table-wrap { overflow:auto }
table.stalls { width:100%; border-collapse:collapse }
table.stalls th, table.stalls td { padding:10px 8px; border-bottom:1px solid #eee; text-align:left }
table.stalls th { background:#fafafa; font-weight:600 }
.actions { width:160px }
.status { padding:4px 8px; border-radius:999px; font-size:0.85rem }
.status.occupied { background:#dcfce7; color:#166534 }
.status.vacant { background:#eef2ff; color:#4338ca }
.status.reserved { background:#fef3c7; color:#92400e }
.empty { text-align:center; color:#666 }

.modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.35); display:flex; align-items:center; justify-content:center; padding:16px; z-index:4000 }
.modal { background:#fff; padding:18px; border-radius:8px; width:100%; max-width:520px; box-shadow:0 8px 24px rgba(2,6,23,0.2); position:relative; z-index:4001 }
.modal h2 { margin-top:0 }
.modal form { display:grid; gap:8px }
.modal label { display:flex; flex-direction:column; font-size:0.95rem }
.modal input, .modal select { padding:8px; border:1px solid #ddd; border-radius:6px }
.modal-actions { display:flex; gap:8px; justify-content:flex-end; margin-top:6px }

.occupant-row .label-top { margin-bottom:6px; font-size:0.95rem }
.occupant-input { display:flex; gap:8px; align-items:center }
.lock-btn { background:transparent; border:0; padding:6px; cursor:pointer; color:#374151; border-radius:6px }
.lock-btn svg { display:block }

.suggestions { margin:6px 0 0 0; padding:6px; border:1px solid #e6eef7; background:#fff; border-radius:8px; max-height:200px; overflow:auto }
.suggestions li { padding:8px; cursor:pointer; display:flex; flex-direction:column }
.suggestions li:hover { background:#f3f7ff }
.s-name { font-weight:600 }
.s-biz { font-size:12px; color:#6b7280 }

@media (max-width:640px) {
	.sm-header { flex-direction:column; align-items:flex-start }
	.controls { width:100%; flex-wrap:wrap }
	.actions { width:auto }
}
</style>

