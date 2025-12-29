<template>
	<div class="dashboard contracts-page">
		<MarketSupervisorMenu :forceOpen="true" />
		<main class="content">
			<div class="page-header">
				<h1 class="title">Contracts</h1>
				<div class="controls">
					<SearchField v-model="q" placeholder="Search stakeholder or business" />
					<div class="controls-actions">
						<button class="btn-outline" @click="refresh">Refresh</button>
					</div>
				</div>
			</div>

			<div class="card bg-white rounded shadow overflow-auto">
				<table class="w-full contract-table">
				<thead>
					<tr class="text-left" style="border-bottom:1px solid #eef2f7">
						<th style="padding:12px">ID</th>
						<th>Applicant</th>
						<th>Stall</th>
						<th>Actions</th>
					</tr>
				</thead>
				<tbody>
										<tr v-for="s in filtered" :key="s.id" class="row">
											<td class="id-cell">{{ s.id }}</td>
											<td class="name-cell">
												<div class="name">{{ s.name }}</div>
												<div class="sub">{{ s.business }}</div>
											</td>
											<td class="stall-cell">{{ s.stall || s.stallRequested || '-' }}</td>
											<td class="actions">
												<div class="action-row">
													<button class="btn-small btn-secondary" @click="openCreate(s)">Create</button>
													<button class="btn-small btn-outline" @click="viewContracts(s)">View</button>
												</div>
											</td>
										</tr>
				</tbody>
			</table>
		</div>

		<!-- Create Contract Modal -->
		<div v-if="showModal" class="modal-backdrop">
			<div class="modal">
				<h3 class="text-xl font-semibold mb-3">Create Contract</h3>
				<p class="text-sm text-gray-600 mb-4">Stakeholder: <strong>{{ current?.name || 'New' }}</strong></p>

				<div class="mb-3">
					<label class="block text-sm">Stall</label>
					<div class="form-row">
					  <input v-model="form.stall" class="input-field" placeholder="e.g. S-12" />
					</div>
				</div>

				<div class="mb-3">
					<label class="block text-sm">Start Date</label>
					<div class="form-row">
					  <input type="date" v-model="form.start" class="input-field" />
					</div>
				</div>

				<div class="mb-3">
					<label class="block text-sm">End Date</label>
					<div class="form-row">
					  <input type="date" v-model="form.end" class="input-field" />
					</div>
				</div>

				<div class="mb-3">
					<label class="block text-sm">Terms</label>
					<div class="form-row">
					  <textarea v-model="form.terms" rows="4" class="textarea-field"></textarea>
					</div>
				</div>

				<div class="mb-3">
					<label class="block text-sm">Attach Contract File (optional)</label>
					<div class="form-row">
					  <input type="file" accept="application/pdf,image/*" @change="onCreateContractFile" />
					  <div v-if="form.contractFile" class="text-xs text-gray-600 mt-2">Attached: {{ form.contractFile.name }}</div>
					</div>
				</div>

				<div class="flex justify-end gap-2">
					<button class="btn-secondary" @click="close">Cancel</button>
					<button class="btn-primary" @click="createContract">Create</button>
				</div>
			</div>
		</div>

			<!-- View Files / Contracts Modal -->
			<div v-if="viewModal" class="modal-backdrop">
				<div class="modal" style="max-width:760px;">
					<h3 class="text-xl font-semibold mb-3">Files & Contracts — <span class="font-medium">{{ current?.name }}</span></h3>

					<div class="mb-4 grid grid-cols-3 gap-3">
						<div>
							<div class="text-sm font-medium mb-1">Letter of Intent</div>
							<div v-if="viewFiles.loi && viewFiles.loi.data">
								<div class="mb-2 text-xs text-gray-600">{{ viewFiles.loi.name }}</div>
								<div v-if="viewFiles.loi.data.startsWith('data:image')">
									<img :src="viewFiles.loi.data" alt="LOI" style="width:100%;height:120px;object-fit:cover;border-radius:8px;border:1px solid #e6eef7" />
								</div>
								<div v-else-if="viewFiles.loi.data.startsWith('data:application/pdf')">
									<iframe :src="viewFiles.loi.data" style="width:100%;height:120px;border:0;border-radius:6px"></iframe>
								</div>
								<div v-else>
									<a :href="viewFiles.loi.data" :download="viewFiles.loi.name">Download LOI</a>
								</div>
							</div>
							<div v-else class="text-xs text-gray-500">No LOI uploaded</div>
						</div>

						<div>
							<div class="text-sm font-medium mb-1">Receipt</div>
							<div v-if="viewFiles.receipt && viewFiles.receipt.data">
								<div class="mb-2 text-xs text-gray-600">{{ viewFiles.receipt.name }}</div>
								<div v-if="viewFiles.receipt.data.startsWith('data:image')">
									<img :src="viewFiles.receipt.data" alt="Receipt" style="width:100%;height:120px;object-fit:cover;border-radius:8px;border:1px solid #e6eef7" />
								</div>
								<div v-else-if="viewFiles.receipt.data.startsWith('data:application/pdf')">
									<iframe :src="viewFiles.receipt.data" style="width:100%;height:120px;border:0;border-radius:6px"></iframe>
								</div>
								<div v-else>
									<a :href="viewFiles.receipt.data" :download="viewFiles.receipt.name">Download Receipt</a>
								</div>
							</div>
							<div v-else class="text-xs text-gray-500">No receipt uploaded</div>
						</div>

						<div>
							<div class="text-sm font-medium mb-1">Valid ID</div>
							<div v-if="viewFiles.validId && viewFiles.validId.data">
								<div class="mb-2 text-xs text-gray-600">{{ viewFiles.validId.name }}</div>
								<div v-if="viewFiles.validId.data.startsWith('data:image')">
									<img :src="viewFiles.validId.data" alt="Valid ID" style="width:100%;height:120px;object-fit:cover;border-radius:8px;border:1px solid #e6eef7" />
								</div>
								<div v-else-if="viewFiles.validId.data.startsWith('data:application/pdf')">
									<iframe :src="viewFiles.validId.data" style="width:100%;height:120px;border:0;border-radius:6px"></iframe>
								</div>
								<div v-else>
									<a :href="viewFiles.validId.data" :download="viewFiles.validId.name">Download ID</a>
								</div>
							</div>
							<div v-else class="text-xs text-gray-500">No valid ID uploaded</div>
						</div>

						<div>
							<div class="text-sm font-medium mb-1">Contract (uploaded by stakeholder)</div>
							<div v-if="viewFiles.contract && viewFiles.contract.data">
								<div class="mb-2 text-xs text-gray-600">{{ viewFiles.contract.name }}</div>
								<div v-if="viewFiles.contract.data.startsWith('data:application/pdf')">
									<a :href="viewFiles.contract.data" target="_blank">Open PDF</a>
								</div>
								<div v-else>
									<a :href="viewFiles.contract.data" :download="viewFiles.contract.name">Download</a>
								</div>
							</div>
							<div v-else class="text-xs text-gray-500">No contract uploaded by stakeholder</div>
						</div>
					</div>

					<div class="mb-4">
						<h4 class="font-medium mb-2">Contracts</h4>
						<div v-if="viewContractsList.length">
							<ul class="text-sm list-disc pl-4">
								<li v-for="c in viewContractsList" :key="c.id">
									<div class="font-medium">{{ c.stall }} — {{ c.start }} to {{ c.end }}</div>
									<div class="text-xs text-gray-600">{{ c.terms }}</div>
									<div v-if="c.file" class="mt-1">
										<div class="text-xs text-gray-600">Attached: {{ c.file.name }}</div>
										<div v-if="c.file.data.startsWith('data:application/pdf')">
											<a :href="c.file.data" target="_blank">Open PDF</a>
										</div>
										<div v-else>
											<a :href="c.file.data" :download="c.file.name">Download</a>
										</div>
									</div>
								</li>
							</ul>
						</div>
						<div v-else class="text-sm text-gray-500">No contracts for this stakeholder.</div>
					</div>

					<div class="flex justify-end gap-2">
						<button class="btn-secondary" @click="closeView">Close</button>
					</div>
				</div>
			</div>
		</main>
	</div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import MarketSupervisorMenu from '../components/MarketSupervisorMenu.vue'
import SearchField from '../components/SearchField.vue'
import stakeholders from '../data/applicants.js'

const q = ref('')
const showModal = ref(false)
const current = ref(null)
const form = ref({ stall: '', start: '', end: '', terms: '' })
const route = useRoute()

const FILES_KEY = 'ms_files'
const CONTRACTS_KEY = 'contracts'

const viewModal = ref(false)
const viewFiles = ref({})
const viewContractsList = ref([])

onMounted(() => {
	const sid = route.query.stakeholderId
	if (sid) {
		const s = stakeholders.find(x => x.id == sid)
		if (s) openCreate(s)
	}
})

function refresh() { /* noop for now */ }

const filtered = computed(() => {
	const term = (q.value || '').toLowerCase()
	if (!term) return stakeholders
	return stakeholders.filter(s => (s.name+ ' ' + s.business + ' ' + s.id).toLowerCase().includes(term))
})

function openCreate(stk) {
	current.value = stk
	form.value = { stall: stk?.stall || stk?.stallRequested || '', start: '', end: '', terms: '' }
	showModal.value = true
}

function close() { showModal.value = false }

function loadContracts() {
	try { return JSON.parse(localStorage.getItem('contracts') || '[]') } catch (e) { return [] }
}

function saveContracts(list) { try { localStorage.setItem('contracts', JSON.stringify(list)) } catch (e) {} }

function createContract() {
	const list = loadContracts()
	const id = Date.now()
	const contract = { id, stakeholderId: current.value?.id || null, stakeholderName: current.value?.name || form.value.name, stall: form.value.stall, start: form.value.start, end: form.value.end, terms: form.value.terms }
	if (form.value.contractFile) contract.file = form.value.contractFile
	list.push(contract)
	saveContracts(list)
	showModal.value = false
	alert('Contract created')
}

function viewContracts(s) {
	// load uploaded files and contracts for stakeholder and open view modal
	current.value = s
	try {
		const filesMap = JSON.parse(localStorage.getItem(FILES_KEY) || '{}')
		viewFiles.value = (filesMap && filesMap[s.id]) || {}
	} catch (e) { viewFiles.value = {} }
	viewContractsList.value = loadContracts().filter(c => c.stakeholderId === s.id)
	viewModal.value = true
}

function closeView() {
	viewModal.value = false
}

function onCreateContractFile(e) {
	const f = e.target.files && e.target.files[0]
	if (!f) return
	const r = new FileReader()
	r.onload = () => {
		form.value.contractFile = { name: f.name, data: r.result }
	}
	r.readAsDataURL(f)
}

// Removed supervisor-side view upload handler — stakeholder uploads files into `ms_files`.
</script>

<style scoped>
.modal-backdrop { position: fixed; inset:0; background: rgba(0,0,0,.4); display:flex; align-items:center; justify-content:center; z-index:3000 }
.modal { background: white; border-radius:12px; padding:20px; width:100%; max-width:640px }
.btn-outline { padding:8px 12px; border:1px solid #d1d5db; border-radius:8px; background:white; cursor:pointer }
.btn-primary { padding:8px 12px; border-radius:8px; background:#0ea5a4; color:white; border:none; cursor:pointer }
.btn-primary:hover { filter:brightness(.95) }
.btn-secondary { padding:8px 12px; border-radius:8px; background:white; border:1px solid #d1d5db; color:#0f172a; cursor:pointer }
.btn-secondary:hover { background:#f8fafc }
.btn-small { padding:6px 8px; font-size:13px; border-radius:8px }
.contracts-page .content { padding: 20px; margin-left: 0 }
.contracts-page .page-header { display:flex; flex-direction:column; gap:12px; margin-bottom:12px }
.contracts-page .title { font-size:22px; font-weight:700 }
.contracts-page .controls { display:flex; gap:12px; align-items:center }
.contracts-page .input-search { flex:1; padding:10px 12px; border-radius:10px; border:1px solid #e6eef7 }
.contracts-page .controls-actions { display:flex; gap:8px }
.card { padding: 10px; border-radius:12px }
.contract-table { width:100%; border-collapse:collapse }
.contract-table thead th { text-align:left; padding:12px; border-bottom:1px solid #eef2f7; font-weight:600 }
.contract-table tbody tr.row { border-bottom:1px solid #f3f6f9 }
.contract-table td { padding:12px; vertical-align:middle }
.contract-table .name { font-weight:600 }
.contract-table .sub { font-size:12px; color:#6b7280 }
.actions .action-row { display:flex; gap:8px }
.id-cell { width:64px }

/* Modern form fields */
.form-row { margin-top:8px }
.input-field { width:100%; padding:10px 12px; border-radius:10px; border:1px solid #e6eef7; box-shadow:0 1px 2px rgba(2,6,23,0.04); transition:box-shadow .12s, border-color .12s }
.input-field:focus { outline:none; border-color:#06b6d4; box-shadow:0 10px 30px rgba(6,182,212,0.08) }
.textarea-field { width:100%; min-height:120px; padding:10px 12px; border-radius:10px; border:1px solid #e6eef7; box-shadow:0 1px 2px rgba(2,6,23,0.04); transition:box-shadow .12s, border-color .12s }
.textarea-field:focus { outline:none; border-color:#06b6d4; box-shadow:0 10px 30px rgba(6,182,212,0.08) }

@media (min-width:900px) {
	.contracts-page .content { margin-left: var(--sidebar-width,220px); }
}
</style>

