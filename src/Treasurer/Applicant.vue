<template>
  <div class="layout">
    <!-- SIDEBAR -->
    <TreasurerMenu />

    <!-- MAIN CONTENT -->
    <main class="content">
      <div class="page">
        <div class="page-header">
          <h2 class="title">Registered Stakeholders</h2>
        </div>

        <p class="subtitle">
          Stakeholders can create their own accounts through the login page self-registration form.
        </p>

        <div class="card">
          <table>
            <thead>
              <tr>
                <th>Business Name</th>
                <th>Applicant Full Name</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Business Type</th>
                <th>Username</th>
                <th>Status</th>
                <th class="center">Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in stakeholders" :key="item.id">
                <td>{{ item.businessName }}</td>

                <td>
                  {{ item.lastName }}, {{ item.firstName }}
                  <span v-if="item.middleName"> {{ item.middleName }}</span>
                </td>

                <td>{{ item.contact }}</td>
                <td>{{ item.email }}</td>
                <td>{{ item.businessType }}</td>
                <td>{{ item.username }}</td>

                <td>
                  <span class="status" :class="item.status">
                    {{ item.statusLabel }}
                  </span>
                </td>

                <td class="center">
                  <button class="btn view" @click="openModal(item)">View</button>
                  <button v-if="item.status !== 'approved'" class="btn approve" @click="openApproveModal(item)">Approve</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Applicant Details Modal -->
        <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
          <div class="modal">
            <header class="modal-header">
              <h3>Applicant Details</h3>
              <button class="close" @click="closeModal">×</button>
            </header>

            <section class="modal-body">
              <div class="details">
                <h4>Basic Info</h4>
                <p><strong>Business Name:</strong> {{ selectedApplicant.businessName }}</p>
                <p><strong>Applicant:</strong> {{ selectedApplicant.lastName }}, {{ selectedApplicant.firstName }} <span v-if="selectedApplicant.middleName">{{ selectedApplicant.middleName }}</span></p>
                <p><strong>Contact:</strong> {{ selectedApplicant.contact }}</p>
                <p><strong>Email:</strong> {{ selectedApplicant.email }}</p>
                <p><strong>Business Type:</strong> {{ selectedApplicant.businessType }}</p>
                <p><strong>Username:</strong> {{ selectedApplicant.username }}</p>
                <p><strong>Status:</strong> <span class="status" :class="selectedApplicant.status">{{ selectedApplicant.statusLabel }}</span></p>
              </div>

              <div class="uploads">
                <h4>Uploaded Files</h4>

                <div class="file-card">
                  <h5>Letter of Intent</h5>
                  <div class="file-preview" v-if="selectedApplicant.letterOfIntent">
                    <img v-if="isImage(selectedApplicant.letterOfIntent)" :src="selectedApplicant.letterOfIntent" alt="Letter of Intent" />
                    <iframe v-else :src="selectedApplicant.letterOfIntent" frameborder="0"></iframe>
                  </div>
                  <p v-else>No letter uploaded.</p>
                </div>

                <div class="file-card">
                  <h5>Valid ID / Identification</h5>
                  <div class="file-preview" v-if="selectedApplicant.idDocument">
                    <img v-if="isImage(selectedApplicant.idDocument)" :src="selectedApplicant.idDocument" alt="ID Document" />
                    <iframe v-else :src="selectedApplicant.idDocument" frameborder="0"></iframe>
                  </div>
                  <p v-else>No ID uploaded.</p>
                </div>
              </div>
            </section>

            <footer class="modal-footer">
              <button class="btn" @click="closeModal">Close</button>
            </footer>
          </div>
        </div>

        <!-- Approval Confirmation Modal -->
        <div v-if="showApproveModal" class="modal-overlay" @click.self="closeApproveModal">
          <div class="modal">
            <header class="modal-header">
              <h3>Approval Action</h3>
              <button class="close" @click="closeApproveModal">×</button>
            </header>

            <section class="modal-body">
              <p>By clicking "Confirm Approval", you will:</p>
              <ul>
                <li>Approve this stakeholder application</li>
                <li>Grant all necessary workflow approvals (Supervisor, BPLO, Endorsing Office)</li>
                <li>Send a notification to the stakeholder requiring:</li>
              </ul>

              <div class="payment-note">
                <strong>Payment Required:</strong>
                <ul>
                  <li>2 months advance rental payment</li>
                  <li>Stall rights fee</li>
                </ul>
              </div>

              <div style="margin-top:12px">
                <p><strong>Applicant:</strong> {{ selectedForApproval.businessName ? (selectedForApproval.lastName + ', ' + selectedForApproval.firstName) : '' }}</p>
                <p v-if="selectedForApproval.businessName"><strong>Business:</strong> {{ selectedForApproval.businessName }}</p>
              </div>
            </section>

            <footer class="modal-footer">
              <button class="btn" @click="closeApproveModal">Cancel</button>
              <button class="btn approve" @click="confirmApproval">Confirm Approval</button>
            </footer>
          </div>
        </div>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TreasurerMenu from '../components/TreasurerMenu.vue'

/* FRONTEND-ONLY DUMMY DATA */
const stakeholders = ref([
  {
    id: 1,
    businessName: "Ana's Vegetable Stall",
    firstName: 'Ana',
    middleName: 'L.',
    lastName: 'Garcia',
    contact: '09123456789',
    email: 'anagarcia@example.com',
    businessType: 'Vegetable Stall',
    username: 'N/A',
    status: 'approved',
    statusLabel: 'APPROVED',
    letterOfIntent: 'https://via.placeholder.com/800x600.png?text=Letter+of+Intent+Ana',
    idDocument: 'https://via.placeholder.com/400x250.png?text=Valid+ID+Ana'
  },
  {
    id: 2,
    businessName: 'Fresh Fish Market',
    firstName: 'Roberto',
    middleName: '',
    lastName: 'Cruz',
    contact: '09876543210',
    email: 'robertocruz@example.com',
    businessType: 'Fish Market',
    username: 'N/A',
    status: 'pending',
    statusLabel: 'PENDING',
    letterOfIntent: '',
    idDocument: ''
  },
  {
    id: 3,
    businessName: 'Fruit Paradise',
    firstName: 'Linda',
    middleName: 'M.',
    lastName: 'Torres',
    contact: '09198765432',
    email: 'lindatorres@example.com',
    businessType: 'Fruit Stall',
    username: 'N/A',
    status: 'endorsement',
    statusLabel: 'FOR ENDORSEMENT',
    letterOfIntent: 'https://example.com/sample.pdf',
    idDocument: 'https://via.placeholder.com/400x250.png?text=Valid+ID+Linda'
  },
  {
    id: 4,
    businessName: 'Meat Shop',
    firstName: 'Carlos',
    middleName: '',
    lastName: 'Ramos',
    contact: '09123987654',
    email: 'carlosramos@example.com',
    businessType: 'Meat Stall',
    username: 'N/A',
    status: 'review',
    statusLabel: 'FOR REVIEW',
    letterOfIntent: '',
    idDocument: ''
  },
  {
    id: 5,
    businessName: 'Bakery Corner',
    firstName: 'Elena',
    middleName: 'D.',
    lastName: 'Santos',
    contact: '09567890123',
    email: 'elenasantos@example.com',
    businessType: 'Bakery',
    username: 'N/A',
    status: 'pending',
    statusLabel: 'PENDING',
    letterOfIntent: '',
    idDocument: ''
  }
])

const showModal = ref(false)
const selectedApplicant = ref({})

const showApproveModal = ref(false)
const selectedForApproval = ref({})

function openModal(item) {
  selectedApplicant.value = item
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  selectedApplicant.value = {}
}

function openApproveModal(item) {
  selectedForApproval.value = item
  showApproveModal.value = true
}

function closeApproveModal() {
  showApproveModal.value = false
  selectedForApproval.value = {}
}

function confirmApproval() {
  const id = selectedForApproval.value.id
  if (!id) return closeApproveModal()
  const idx = stakeholders.value.findIndex(s => s.id === id)
  if (idx !== -1) {
    stakeholders.value[idx].status = 'approved'
    stakeholders.value[idx].statusLabel = 'APPROVED'
  }
  // update main selected applicant if open
  if (selectedApplicant.value.id === id) {
    selectedApplicant.value = { ...stakeholders.value[idx] }
  }
  closeApproveModal()
}

function isImage(url) {
  if (!url) return false
  return /\.(jpg|jpeg|png|gif|bmp|webp)(\?|$)/i.test(url)
}
</script>

<style scoped>
/* ===== Layout ===== */
.layout {
  display: flex;
}

.content {
  margin-left: 240px; /* sidebar width */
  width: calc(100% - 240px);
  min-height: 100vh;
  background: #f9fafb;
}

/* ===== Page ===== */
.page {
  padding: 24px;
}

.page-header {
  margin-bottom: 6px;
}

.title {
  font-size: 20px;
  font-weight: 600;
}

.subtitle {
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 16px;
}

/* ===== Card ===== */
.card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow-x: auto;
}

/* ===== Table ===== */
table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 14px;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  text-align: left;
}

th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.center {
  text-align: center;
  white-space: nowrap;
}

/* ===== Buttons ===== */
.btn {
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
  margin: 0 4px;
}

.btn.view {
  background: #ffffff;
  border: 1px solid #2563eb;
  color: #2563eb;
}

.btn.approve {
  background: #16a34a;
  color: #ffffff;
}

/* ===== Status Badges ===== */
.status {
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.status.approved {
  background: #dcfce7;
  color: #15803d;
}

.status.pending {
  background: #fef9c3;
  color: #92400e;
}

.status.endorsement {
  background: #fee2e2;
  color: #b91c1c;
}

.status.review {
  background: #ffe4e6;
  color: #9f1239;
}

/* ===== Modal ===== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
}

.modal {
  background: #fff;
  width: min(900px, 95%);
  max-height: 90vh;
  border-radius: 10px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-body {
  padding: 16px 20px;
  overflow: auto;
  display: flex;
  gap: 20px;
}

.details {
  flex: 1 1 40%;
}

.uploads {
  flex: 1 1 60%;
}

.file-card {
  margin-bottom: 12px;
}

.file-preview {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
}

.file-preview img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.file-preview iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.modal-footer {
  padding: 12px 20px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
}

.close {
  background: transparent;
  border: none;
  font-size: 20px;
  cursor: pointer;
}
</style>
