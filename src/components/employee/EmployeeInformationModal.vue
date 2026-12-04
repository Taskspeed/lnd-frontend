<template>
  <q-dialog v-model="show" maximized-mobile :allow-focus-outside="isReturnPromptOpen">
    <q-card class="qs-modal">
      <!-- HEADER -->
      <q-card-section class="qs-header">
        <div>
          <div class="qs-title">Form and Document Submission</div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <div class="qs-body">
        <!-- LEFT PROFILE PANEL -->
        <div class="qs-profile-panel">
          <template v-if="loading">
            <q-spinner color="green" size="40px" />
          </template>
          <template v-else>
            <q-avatar square size="100px" class="qs-avatar">
              <q-spinner v-if="photoLoading" color="green" size="30px" />
              <img v-else :src="photoSrc || 'https://cdn.quasar.dev/img/avatar.png'" />
            </q-avatar>

            <div class="qs-name">{{ employee.full_name }}</div>
            <div class="qs-designation">{{ employee.designation }}</div>

            <q-badge class="qs-status-badge" :class="'status-' + (employee.status || '').toLowerCase()">
              {{ employee.status }}
            </q-badge>

            <q-separator class="qs-divider" />

            <div class="qs-info-list">
              <div class="qs-info-row">
                <span class="qs-info-label">Control No.</span>
                <span class="qs-info-value">{{ employee.control_no || " " }}</span>
              </div>
              <div class="qs-info-row">
                <span class="qs-info-label">Office</span>
                <span class="qs-info-value">{{ employee.office_abbr || " " }}</span>
              </div>
              <div class="qs-info-row">
                <span class="qs-info-label">SG</span>
                <span class="qs-info-value">{{ employee.sg ?? " " }}</span>
              </div>
              <div class="qs-info-row">
                <span class="qs-info-label">Level</span>
                <span class="qs-info-value">{{ employee.level ?? " " }}</span>
              </div>
            </div>

            <q-separator class="qs-divider" />

            <div class="qs-nomination-block">
              <!-- <div class="qs-info-label">Nomination Status</div>
              <q-badge class="qs-nominate-badge" :class="{
                'nominate-approved': employee.nominate_status === 'Approved',
                'nominate-disapproved': employee.nominate_status === 'Disapproved',
                'nominate-pending': employee.nominate_status === 'Pending',
              }">
                {{ employee.nominate_status || "Pending" }}
              </q-badge>
                  <q-separator class="qs-divider" /> -->
              <!-- <div class="qs-info-label ">Reason</div>
              <div class="qs-reason-text">{{ employee.nominate_reason || " " }}</div> -->
            </div>
          </template>
        </div>

        <!-- RIGHT CONTENT — TABS: FORM SUBMISSIONS / ATTENDANCE / DOCUMENTS -->
        <div class="qs-content">
          <q-tabs v-model="activeTab" dense class="qs-tabs" active-color="primary" indicator-color="primary"
            align="left">
            <q-tab name="forms" label="Form" />
            <q-tab name="attendance" label="Attendance" />
            <q-tab name="documents" label="Documents" />
            <q-tab name="assessment" label="Assessment" />

          </q-tabs>

          <q-separator class="q-mb-md" />

          <q-tab-panels v-model="activeTab" animated class="qs-tab-panels">
            <!-- ================= FORM SUBMISSIONS TAB ================= -->
            <q-tab-panel name="forms" class="q-pa-none">
              <div class="qs-content-header">
                <div>
                  <div class="qs-section-title">Form Submissions</div>
                  <div class="qs-section-sub">L&D forms submitted by employee</div>
                </div>
              </div>

              <q-separator class="q-mb-md" />

              <q-table flat :rows="submissions" :columns="submissionColumns" row-key="employee_form_submission_id"
                :loading="loadingSubmissions" :rows-per-page-options="[0, 2, 10, 20]" class="qs-table">
                <template #body-cell-status="props">
                  <q-td :props="props">
                    <q-badge class="qs-status-pill" :class="{
                      'status-approved': props.row.status === 'Approved',
                      'status-returned': props.row.status === 'Returned',
                      'status-pending': props.row.status === 'Pending',
                    }">
                      {{ props.row.status }}
                    </q-badge>
                  </q-td>
                </template>

                <template #body-cell-remarks="props">
                  <q-td :props="props">
                    {{ props.row.remarks || " " }}
                  </q-td>
                </template>

                <template #body-cell-action="props">
                  <q-td :props="props">
                    <q-btn flat dense round icon="visibility" color="primary"
                      :loading="loadingFormData && activeRowId === props.row.employee_form_submission_id"
                      @click="openSubmission(props.row)">
                      <q-tooltip>View Submission</q-tooltip>
                    </q-btn>

                    <!-- Signed copy: lalabas lang kung may image -->
                    <q-btn v-if="rowImage(props.row)" flat dense round icon="image" color="blue"
                      :loading="imageBusyId === props.row.employee_form_submission_id"
                      @click="openFormImage(props.row)">
                      <q-tooltip>View signed copy</q-tooltip>
                    </q-btn>

                    <template v-if="props.row.status !== 'Approved'">
                      <q-btn flat dense round icon="task_alt" color="positive"
                        :loading="isApproveLoading(props.row.employee_form_submission_id)"
                        :disable="isAnyApproveLoading()" @click.stop="approved(props.row)">
                        <q-tooltip>Approved</q-tooltip>
                      </q-btn>

                      <q-btn flat dense round icon="cancel" color="negative"
                        :loading="isReturnedLoading(props.row.employee_form_submission_id)"
                        :disable="isAnyReturnedLoading()" @click.stop="returned(props.row)">
                        <q-tooltip>Returned</q-tooltip>
                      </q-btn>
                    </template>
                  </q-td>
                </template>

                <template #no-data>
                  <div class="qs-empty">No form submissions found.</div>
                </template>
              </q-table>

              <!-- <q-separator class="qs-divider" />
              <div class="qs-info-label q-mt-md">Reason</div>
              <div class="qs-reason-text">{{ employee.nominate_reason || " " }}</div> -->
            </q-tab-panel>

            <!-- ================= ATTENDANCE TAB ================= -->
            <q-tab-panel name="attendance" class="q-pa-none">
              <div class="qs-content-header">
                <div>
                  <div class="qs-section-title">Attendance</div>
                  <div class="qs-section-sub">Scheduled vs. actual time-in / time-out per day</div>
                </div>
              </div>

              <q-separator class="q-mb-md" />

              <q-table flat :rows="attendance" :columns="attendanceColumns" row-key="schedule_date"
                :loading="loadingAttendance" :rows-per-page-options="[0, 5, 10, 20]" class="qs-table">
                <template #body-cell-status="props">
                  <q-td :props="props">
                    <q-badge class="qs-status-pill" :class="{
                      'status-approved': props.row.status === 'present',
                      'status-returned': props.row.status === 'absent',
                    }">
                      {{ props.row.status }}
                    </q-badge>
                  </q-td>
                </template>

                <template #body-cell-time_in="props">
                  <q-td :props="props">
                    <div class="qs-time-cell">
                      <span class="qs-time-scheduled">{{ props.row.scheduled.time_in_from }} – {{
                        props.row.scheduled.time_in_to }}</span>
                      <span v-if="props.row.actual" class="qs-time-actual">
                        <span :class="{ 'qs-time-late': props.row.is_time_in_late }">
                          {{ props.row.actual.time_in ?? '—' }}
                        </span>

                      </span>
                      <span v-else class="qs-time-actual qs-time-none">—</span>
                    </div>
                  </q-td>
                </template>

                <template #body-cell-time_out="props">
                  <q-td :props="props">
                    <div class="qs-time-cell">
                      <span class="qs-time-scheduled">{{ props.row.scheduled.time_out_from }} – {{
                        props.row.scheduled.time_out_to }}</span>
                      <span v-if="props.row.actual" class="qs-time-actual">
                        <span :class="{ 'qs-time-late': props.row.is_early_out }">
                          {{ props.row.actual.time_out ?? '—' }}
                        </span>

                      </span>
                      <span v-else class="qs-time-actual qs-time-none">—</span>
                    </div>
                  </q-td>
                </template>

                <template #body-cell-late="props">
                  <q-td :props="props">
                    <div class="qs-late-cell">
                      <q-badge v-if="props.row.is_time_in_late" class="qs-late-pill">
                        Late Time In {{ props.row.time_in_late_text }}
                      </q-badge>
                      <q-badge v-if="props.row.is_early_out" class="qs-late-pill">
                        Early Out {{ props.row.early_out_text }}
                      </q-badge>
                      <span v-if="props.row.actual && !props.row.is_time_in_late && !props.row.is_early_out"
                        class="qs-ontime-pill">
                        On time
                      </span>
                    </div>
                  </q-td>
                </template>
                <template #body-cell-earn_hours="props">
                  <q-td :props="props">
                    <span v-if="props.row.actual?.earned_hours">
                      {{ props.row.actual.earned_hours.text }}
                    </span>
                    <span v-else class="qs-time-none">—</span>
                  </q-td>
                </template>

                  <template #body-cell-action="props">
          <q-td :props="props">
            <q-btn
              v-if="props.row.non_attendance_submission?.has_image"
              flat dense round icon="image" color="blue"
              :loading="nonAttendanceBusyId === props.row.non_attendance_submission.employeeNonAttendanceId"
              :disable="!!nonAttendanceBusyId"
              @click="openNonAttendance(props.row)"
            >
              <q-tooltip>View Non Attendance</q-tooltip>
            </q-btn>

            <span v-else-if="props.row.status === 'absent'" class="qs-time-none">No submission</span>
            <span v-else>—</span>
          </q-td>
        </template>
                <!-- 
                <template #body-cell-action="props">
                  <q-td :props="props">
                    <q-btn dense unelevated no-caps color="positive" label="Present" class="present-btn"
                      :loading="isPresentLoading(props.row.schedule_date)" :disable="isAnyPresentLoading()"
                      @click.stop="present(props.row)" />
                  </q-td>
                </template> -->

                <template #no-data>
                  <div class="qs-empty">No attendance records found.</div>
                </template>
              </q-table>
            </q-tab-panel>

            <!-- ================= DOCUMENTS TAB ================= -->
            <q-tab-panel name="documents" class="q-pa-none">
              <div class="qs-content-header">
                <div>
                  <div class="qs-section-title">Documents</div>
                  <div class="qs-section-sub">Files uploaded by employee ({{ docTotal }})</div>
                </div>

                <q-btn-toggle v-model="docViewMode" dense unelevated no-caps toggle-color="primary" color="white"
                  text-color="grey-8" :options="[
                    { value: 'card', icon: 'grid_view' },
                    { value: 'list', icon: 'view_list' },
                  ]" />
              </div>

              <q-separator class="q-mb-md" />

              <div v-if="loadingDocuments" class="qs-empty">
                <q-spinner color="primary" size="32px" />
              </div>

              <template v-else-if="documents.length">
                <!-- CARD VIEW -->
                <div v-if="docViewMode === 'card'" class="qs-doc-grid">
                  <q-card v-for="doc in documents" :key="doc.id" flat bordered class="qs-doc-card">
                    <div class="qs-doc-thumb" @click="openDocument(doc)">
                      <img v-if="isImage(doc) && docThumbs[doc.id]" :src="docThumbs[doc.id]" />
                      <q-spinner v-else-if="isImage(doc)" color="grey-5" size="24px" />
                      <q-icon v-else :name="docIcon(doc)" size="40px" color="grey-6" />
                    </div>

                    <q-card-section class="q-pa-sm">
                      <div class="qs-doc-title ellipsis" :title="doc.title">{{ doc.title }}</div>
                      <div class="qs-section-sub">{{ docTypeLabel(doc) }}</div>
                    </q-card-section>

                    <q-card-actions align="right" class="q-pt-none">
                      <q-btn flat dense round icon="visibility" color="primary" :loading="docBusyId === doc.id"
                        @click="openDocument(doc)">
                        <q-tooltip>View</q-tooltip>
                      </q-btn>
                      <q-btn flat dense round icon="download" color="grey-8" :disable="docBusyId === doc.id"
                        @click="downloadDocument(doc)">
                        <q-tooltip>Download</q-tooltip>
                      </q-btn>
                    </q-card-actions>
                  </q-card>
                </div>

                <!-- LIST VIEW -->
                <q-list v-else class="qs-doc-list">
                  <q-item v-for="doc in documents" :key="doc.id" class="qs-doc-item">
                    <q-item-section avatar>
                      <q-icon :name="docIcon(doc)" color="grey-7" />
                    </q-item-section>
                    <q-item-section>
                      <q-item-label class="qs-doc-title">{{ doc.title }}</q-item-label>
                      <q-item-label caption>{{ docTypeLabel(doc) }}</q-item-label>
                    </q-item-section>
                    <q-item-section side>
                      <div class="row no-wrap">
                        <q-btn flat dense round icon="visibility" color="primary" :loading="docBusyId === doc.id"
                          @click="openDocument(doc)" />
                        <q-btn flat dense round icon="download" color="grey-8" :disable="docBusyId === doc.id"
                          @click="downloadDocument(doc)" />
                      </div>
                    </q-item-section>
                  </q-item>
                </q-list>

                <!-- PAGINATION (para sa card at list) -->
                <div v-if="docLastPage > 1" class="qs-doc-pagination">
                  <q-pagination :model-value="docPage" :max="docLastPage" :max-pages="6" direction-links boundary-links
                    dense color="primary" @update:model-value="loadDocuments" />
                </div>
              </template>

              <div v-else class="qs-empty">No documents uploaded.</div>
            </q-tab-panel>
            <!-- ================= ASSESSMENT TAB ================= -->
            <q-tab-panel name="assessment" class="q-pa-none">
              <div class="qs-content-header">
                <div>
                  <div class="qs-section-title">Assessment</div>
                  <div class="qs-section-sub">Status, score, and result per assessment</div>
                </div>
              </div>

              <q-separator class="q-mb-md" />

              <q-table flat :rows="assessments" :columns="assessmentColumns" row-key="assessmentId"
                :loading="loadingAssessments" hide-pagination :rows-per-page-options="[0]" class="qs-table">
                <!-- STATUS -->
                <template #body-cell-status="props">
                  <q-td :props="props">
                    <q-badge class="qs-status-pill"
                      :class="props.row.status === 'Submitted' ? 'status-approved' : 'status-pending'">
                      {{ props.row.status }}
                    </q-badge>
                  </q-td>
                </template>

                <!-- SCORE (walang score kapag Pending) -->
                <template #body-cell-employee_score="props">
                  <q-td :props="props">
                    <template v-if="props.row.status === 'Submitted'">
                      <!-- <strong>{{ props.row.employee_score }}</strong> -->
                      <span class="qs-info-value">{{ props.row.employee_score }}</span>
                    </template>
                    <span v-else>—</span>
                  </q-td>
                </template>

                <!-- RESULT -->
                <template #body-cell-result="props">
                  <q-td :props="props">
                    <q-badge class="qs-status-pill" :class="{
                      'status-approved': props.row.result === 'Passed',
                      'status-returned': props.row.result === 'Failed',
                      'status-pending': props.row.result !== 'Passed' && props.row.result !== 'Failed',
                    }">
                      {{ props.row.result }}
                    </q-badge>
                  </q-td>
                </template>
                <!-- ACTION -->
                <template #body-cell-action="props">
                  <q-td :props="props">
                    <!-- Submitted na: View lang -->
                    <q-btn v-if="props.row.status === 'Submitted'" flat dense round icon="visibility" color="primary"
                      :loading="assessmentBusyId === props.row.assessmentId" :disable="!!assessmentBusyId"
                      @click="openAssessment(props.row)">
                      <q-tooltip>View Result</q-tooltip>
                    </q-btn>

                    <!-- Pending pa: Submit lang -->
                    <q-btn v-else flat dense round icon="edit" color="orange"
                      :loading="assessmentBusyId === props.row.assessmentId" :disable="!!assessmentBusyId"
                      @click="openAssessment(props.row)">
                      <q-tooltip>Submit</q-tooltip>
                    </q-btn>
                  </q-td>
                </template>

                <template #no-data>
                  <div class="qs-empty">No assessments found.</div>
                </template>
              </q-table>
            </q-tab-panel>
          </q-tab-panels>
        </div>
      </div>
    </q-card>

    <!-- Dynamic form-view modal — resolved based on the clicked row's form_name -->
    <component :is="activeFormComponent" v-if="activeFormComponent" v-model="showFormModal" :form-data="activeFormData"
      :submission="activeSubmission" readonly />
  </q-dialog>

  <!-- DOCUMENT PREVIEW -->

  <q-dialog v-model="showDocPreview" maximized @hide="clearPreview">
    <q-card class="column no-wrap bg-black text-white">
      <q-bar class="bg-grey-10 text-white">
        <div class="ellipsis">{{ previewDoc?.title }}</div>
        <q-space />
        <q-btn dense flat icon="close" v-close-popup />
      </q-bar>

      <div class="col relative-position bg-black">
        <q-inner-loading :showing="previewLoading" dark>
          <q-spinner color="white" size="40px" />
        </q-inner-loading>

        <iframe v-if="previewUrl && previewDoc && isPdf(previewDoc)" :src="previewUrl" class="fit" style="border: 0" />
        <q-img v-else-if="previewUrl" :src="previewUrl" fit="contain" class="fit bg-black" />
      </div>
    </q-card>
  </q-dialog>
  <AssessmentTakeDialog v-model="showAssessment" :assessment="activeAssessment" :readonly="assessmentReadonly"
    :nominated-employee-id="employee.nominated_employee_id" @submitted="loadAssessments" />
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import { useEmployeeInformationStore } from 'src/stores/administrator/employee/employeeInformationStore'
import { getFormModalComponent } from 'src/composables/useFormsModal'
import Swal from 'sweetalert2'
import { useEmployeeImage } from 'src/composables/useEmployeeImage'
import { useAttendanceStore } from 'src/stores/administrator/attendance/attendanceStore'
import { useRowLoading } from 'src/composables/useRowLoading'
import { useEmployeeSubmissionStore } from 'src/stores/administrator/employee/employeeSubmissionStore'
import AssessmentTakeDialog from '../assessment/AssessmentTakeDialog.vue'

const props = defineProps({
  modelValue: Boolean,
  employeeData: {
    type: Object,
    default: () => ({}),
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const employeeSubmissionStore = useEmployeeSubmissionStore()
const emit = defineEmits(['update:modelValue', 'view-submission'])

const employeeInformationStore = useEmployeeInformationStore()
const attendanceStore = useAttendanceStore()

const show = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})
const isReturnPromptOpen = ref(false)

const employee = computed(() => props.employeeData || {})

// --- Tabs ---
const activeTab = ref('forms')

// --- Form submissions state ---
const submissions = ref([])
const loadingSubmissions = ref(false)

// --- Attendance state ---
const attendance = ref([])
const loadingAttendance = ref(false)

// --- Dynamic form-view state ---
const activeFormComponent = ref(null)
const activeFormData = ref(null)
const activeSubmission = ref(null)
const showFormModal = ref(false)
const loadingFormData = ref(false)
const activeRowId = ref(null)

const submissionColumns = [
  { name: 'form_name', label: 'Form', field: 'form_name', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'submitted_at', label: 'Submitted', field: 'submitted_at', align: 'center' },
  {
    name: 'submitted_time_diff',
    label: 'Timeliness',
    field: 'submitted_time_diff',
    align: 'left',
    format: (val, row) => (val ? `${val} ${row.submitted_time_status}` : '—'),
    classes: (row) =>
      row.submitted_time_status === 'late'
        ? 'text-negative text-weight-medium'
        : row.submitted_time_status === 'early'
          ? 'text-positive text-weight-medium'
          : 'text-grey-5',
  },
  { name: 'action', label: 'Action', field: 'action', align: 'center' },
]

const attendanceColumns = [
  { name: 'schedule_date', label: 'Date', field: 'schedule_date', align: 'left' },
  { name: 'time_in', label: 'Time In', field: 'time_in', align: 'left' },
  { name: 'time_out', label: 'Time Out', field: 'time_out', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'earn_hours', label: 'Hours', field: 'earn_hours', align: 'left' },
   { name: 'action', label: 'Action', field: 'action', align: 'left' },
]

async function loadSubmissions() {
  if (!employee.value.control_no || !employee.value.event_id || !employee.value.event_schedule_id) {
    submissions.value = []
    return
  }

  loadingSubmissions.value = true

  const result = await employeeInformationStore.fetchEmployeeSubmissionForms(
    employee.value.control_no,
    employee.value.event_id,
    employee.value.event_schedule_id
  )

  if (result.success) {
    submissions.value = result.data || []
  } else {
    submissions.value = []
  }

  loadingSubmissions.value = false
}

async function loadAttendance() {
  loadingAttendance.value = true

  const result = await employeeInformationStore.fetchEmployeeAttendance(employee.value.nominated_employee_id)

  if (result.success) {
    attendance.value = result.data?.attendance_summary || []
  } else {
    attendance.value = []
  }

  loadingAttendance.value = false
}

async function openSubmission(row) {
  // 1. Alamin kung anong modal ang tugma sa form_name ng row na ito
  const component = getFormModalComponent(row.form_name)

  if (!component) {
    console.warn(`No modal registered for form_name: "${row.form_name}"`)
    emit('view-submission', row)
    return
  }

  activeRowId.value = row.employee_form_submission_id
  loadingFormData.value = true

  // 2. Kunin ang aktwal na sagot ng employee para sa form na ito
  const result = await employeeInformationStore.fetchEmployeeViewFormSubmission(
    employee.value.control_no,
    row.form_name,
    employee.value.event_schedule_id
  )

  if (result.success) {
    // 3. I-set ang component + data, saka pa lang buksan ang modal
    activeFormData.value = result.data?.form_data || null
    activeSubmission.value = result.data?.submission || null
    activeFormComponent.value = component

    showFormModal.value = true
  } else {
    console.error('Failed to load form submission:', result.message)
  }

  loadingFormData.value = false
}

const { isLoading: isApproveLoading, isAnyLoading: isAnyApproveLoading, run: runApprove } = useRowLoading();
const { isLoading: isReturnedLoading, isAnyLoading: isAnyReturnedLoading, run: runReturned } = useRowLoading();
const { isLoading: isPresentLoading, isAnyLoading: isAnyPresentLoading, run: runPresent } = useRowLoading();

async function approved(row) {
  return runApprove(row.employee_form_submission_id, async () => {
    const result = await Swal.fire({
      title: "Approve Form Submission",
      text: `Approve "${row.form_name}" submitted by ${employee.value.full_name}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Approve",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#18b64d",
      cancelButtonColor: "#9e9e9e",
      reverseButtons: true,
      scrollbarPadding: false,
      heightAuto: false,
    });

    if (!result.isConfirmed) return;

    const res = await employeeInformationStore.approvalEmployeeFormSubmission(
      row.employee_form_submission_id,
      { status: "Approved" }
    );

    if (res.success) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Form submission approved.",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        scrollbarPadding: false,
      });
      await loadSubmissions();
    } else {
      Swal.fire({
        title: "Failed",
        text: res.message || "Unable to approve this form submission.",
        icon: "error",
        scrollbarPadding: false,
      });
    }
  });
}

async function returned(row) {
  return runReturned(row.employee_form_submission_id, async () => {
    isReturnPromptOpen.value = true
    await nextTick()

    let result
    try {
      result = await Swal.fire({
        title: "Return Form Submission",
        text: `Return "${row.form_name}" submitted by ${employee.value.full_name}?`,
        icon: "warning",

        input: "textarea",
        inputLabel: "Reason for return",
        inputPlaceholder: "Ilagay ang dahilan ng pagbalik...",
        inputAttributes: {
          "aria-label": "Reason for return",
          autocapitalize: "off",
          autocorrect: "off",
        },

        showCancelButton: true,
        confirmButtonText: "Return",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d83d3d",
        cancelButtonColor: "#9e9e9e",
        reverseButtons: true,

        scrollbarPadding: false,
        heightAuto: false,

        didOpen: () => {
          const textarea = Swal.getInput();

          if (textarea) {
            textarea.focus();
          }
        },

        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return "Kailangan ng remarks bago i-return.";
          }

          return undefined;
        },
      });
    } finally {
      isReturnPromptOpen.value = false
    }

    if (!result.isConfirmed) return;

    const res = await employeeInformationStore.approvalEmployeeFormSubmission(
      row.employee_form_submission_id,
      {
        status: "Returned",
        remarks: result.value.trim(),
      }
    );

    if (res.success) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Form submission returned.",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        scrollbarPadding: false,
      });

      await loadSubmissions();
    } else {
      Swal.fire({
        title: "Failed",
        text: res.message || "Unable to return this form submission.",
        icon: "error",
        scrollbarPadding: false,
      });
    }
  });
}

const { src: photoSrc, loading: photoLoading } = useEmployeeImage(
  () => employee.value.photo_url
)

// gawing HH:mm:ss ang oras (hal. "08:00" -> "08:00:00")
function toTime(value) {
  if (!value) return null

  const match = String(value).trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?$/)
  if (!match) return null

  let hours = parseInt(match[1], 10)
  const minutes = match[2]
  const seconds = match[3] ?? '00'
  const meridiem = match[4]?.toLowerCase()

  if (meridiem === 'pm' && hours < 12) hours += 12
  if (meridiem === 'am' && hours === 12) hours = 0

  return `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`
}

async function present(row) {
  return runPresent(row.schedule_date, async () => {
    const result = await Swal.fire({
      title: 'Mark as Present',
      text: `Are you sure you want to mark ${employee.value.full_name} as present on ${row.schedule_date}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, present',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#18b64d',
      cancelButtonColor: '#9e9e9e',
      reverseButtons: true,
      scrollbarPadding: false,
      heightAuto: false,
    })

    if (!result.isConfirmed) return

    const payload = {
      nominated_employee_id: employee.value.nominated_employee_id,
      scan_date: row.schedule_date,
      time_in_from: toTime(row.scheduled.time_in_from),
      time_in_to: toTime(row.scheduled.time_in_to),
      time_out_from: toTime(row.scheduled.time_out_from),
      time_out_to: toTime(row.scheduled.time_out_to),
    }

    const res = await attendanceStore.storeAttendance(payload)

    if (res.success) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: res.message || 'Marked as present.',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        scrollbarPadding: false,
      })

      await loadAttendance()
    } else {
      Swal.fire({
        title: 'Failed',
        text: res.message || 'Unable to mark as present.',
        icon: 'error',
        scrollbarPadding: false,
      })
    }
  });
}

// Kapag nagbukas ang modal, i-fetch ang data ng lahat ng tabs
watch(
  () => props.modelValue,
  (val) => {
    if (val) {
      activeTab.value = 'forms'
      loadSubmissions()
      loadAttendance()
      loadDocuments(1)
    }
  }
)

// --- Documents state ---
const DOC_PER_PAGE = 7              // ilan ang documents kada page (7 = isang buong row sa card view)
const docPage = ref(1)
const docLastPage = ref(1)
const docTotal = ref(0)
const documents = ref([])
const loadingDocuments = ref(false)
const docViewMode = ref('list')     // default: list
const docThumbs = ref({})           // { [doc.id]: objectURL }
const docBusyId = ref(null)
const showDocPreview = ref(false)
const previewDoc = ref(null)
const previewUrl = ref(null)
const previewLoading = ref(false)
const isImage = (doc) => doc.file_type === 'img'
const isPdf = (doc) => doc.file_type === 'pdf'

function mimeOf(doc) {
  if (isPdf(doc)) return 'application/pdf'
  const ext = doc.file_path?.split('.').pop()?.toLowerCase()
  if (!ext || ext === 'jpg') return 'image/jpeg'
  return `image/${ext}`
}

function docIcon(doc) {
  if (isImage(doc)) return 'image'
  if (isPdf(doc)) return 'picture_as_pdf'
  return 'description'
}

function docTypeLabel(doc) {
  if (isImage(doc)) return 'Image'
  if (isPdf(doc)) return 'PDF'
  return (doc.file_type || 'File').toUpperCase()
}

function revokeThumbs() {
  Object.values(docThumbs.value).forEach((url) => URL.revokeObjectURL(url))
  docThumbs.value = {}
}

async function loadThumbnails() {
  const images = documents.value.filter(isImage)
  await Promise.all(
    images.map(async (doc) => {
      const blob = await employeeSubmissionStore.fetchFileBlob(doc.id)
      if (blob) docThumbs.value[doc.id] = URL.createObjectURL(blob)
    })
  )
}

async function loadDocuments(page = 1) {
  const { control_no, event_id, event_schedule_id } = employee.value
  if (!control_no || !event_id || !event_schedule_id) {
    documents.value = []
    docPage.value = 1
    docLastPage.value = 1
    docTotal.value = 0
    return
  }

  loadingDocuments.value = true
  revokeThumbs()

  const result = await employeeSubmissionStore.fetchDocument(
    event_id,
    event_schedule_id,
    control_no,
    page,
    DOC_PER_PAGE
  )

  const paginated = result.success ? result.data?.documents : null

  documents.value = paginated?.data || []
  docPage.value = paginated?.current_page || 1
  docLastPage.value = paginated?.last_page || 1
  docTotal.value = paginated?.total || 0

  loadingDocuments.value = false
  loadThumbnails() // hindi na kailangan i-await
}

function clearPreview() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = null
  previewDoc.value = null
}

async function openDocument(doc) {
  // hindi kayang i-preview sa browser → download na lang
  if (!isImage(doc) && !isPdf(doc)) return downloadDocument(doc)

  clearPreview()
  previewDoc.value = doc
  showDocPreview.value = true      // buksan agad, may spinner habang naglo-load
  previewLoading.value = true

  const blob = await employeeSubmissionStore.fetchFileBlob(doc.id)
  previewLoading.value = false

  // isinara ng user habang naglo-load
  if (!showDocPreview.value) return

  if (!blob) {
    showDocPreview.value = false
    return
  }

  previewUrl.value = URL.createObjectURL(new Blob([blob], { type: mimeOf(doc) }))
}


// --- Signed copy (image ng form) ---
const imageBusyId = ref(null)

// may image lang kung may na-upload na (form_record_id + image)
const rowImage = (row) => !!(row.form_record_id && row.image)

async function openFormImage(row) {
  if (!rowImage(row) || imageBusyId.value) return

  imageBusyId.value = row.employee_form_submission_id

  // reuse ang existing preview dialog
  clearPreview()
  previewDoc.value = { title: `${row.form_name} (Signed Copy)`, file_type: 'img' }
  showDocPreview.value = true
  previewLoading.value = true

  const blob = await employeeSubmissionStore.previewImage(row.form_name, row.form_record_id)

  previewLoading.value = false
  imageBusyId.value = null

  // isinara ng user habang naglo-load
  if (!showDocPreview.value) return

  if (!blob) {
    showDocPreview.value = false
    Swal.fire({
      title: 'Failed',
      text: employeeSubmissionStore.error || 'Failed to load image.',
      icon: 'error',
      scrollbarPadding: false,
    })
    return
  }

  previewUrl.value = URL.createObjectURL(blob)
}
// --- Non Attendance (image) ---
const nonAttendanceBusyId = ref(null)

async function openNonAttendance(row) {
  const submission = row.non_attendance_submission
  if (!submission?.has_image || nonAttendanceBusyId.value) return

  nonAttendanceBusyId.value = submission.id

  clearPreview()
  previewDoc.value = { title: `Non Attendance (${row.schedule_date})`, file_type: 'img' }
  showDocPreview.value = true
  previewLoading.value = true

  const blob = await employeeSubmissionStore.previewImageNonAttendance(submission.employeeNonAttendanceId)

  previewLoading.value = false
  nonAttendanceBusyId.value = null

  // isinara ng user habang naglo-load
  if (!showDocPreview.value) return

  if (!blob) {
    showDocPreview.value = false
    Swal.fire({
      title: 'Failed',
      text: employeeSubmissionStore.error || 'Failed to load image.',
      icon: 'error',
      scrollbarPadding: false,
    })
    return
  }

  previewUrl.value = URL.createObjectURL(blob)
}
async function downloadDocument(doc) {
  docBusyId.value = doc.id
  const blob = await employeeSubmissionStore.fetchFileBlob(doc.id)
  docBusyId.value = null

  if (!blob) return

  const ext = doc.file_path?.split('.').pop() || ''
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = ext ? `${doc.title}.${ext}` : doc.title
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}


const previewImage = async (row) => {
  if (!row.recordId || busyId.value) return;
  busyId.value = `preview-${row.id}`;

  // buksan muna ang tab bago mag-await para hindi ma-block ng popup blocker
  const w = window.open("", "_blank");
  const blob = await formStore.previewImage(row.formName, row.recordId);
  busyId.value = null;

  if (!blob) {
    w?.close();
    $q.notify({ type: "negative", message: formStore.error || "Failed to load image." });
    return;
  }

  const url = URL.createObjectURL(blob);
  if (w) w.location.href = url;
  else window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
};

// --- Assessment state ---
const assessments = ref([])
const loadingAssessments = ref(false)

const assessmentColumns = [
  { name: 'title', label: 'Assessment', field: 'title', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'employee_score', label: 'Score', field: 'employee_score', align: 'center' },
  { name: 'passing_score', label: 'Passing Score', field: 'passing_score', align: 'center' },
  { name: 'result', label: 'Result', field: 'result', align: 'center' },
  { name: 'action', label: 'Action', field: 'action', align: 'center' }, // bago
]

async function loadAssessments() {
  const { nominated_employee_id, event_schedule_id } = employee.value

  if (!nominated_employee_id || !event_schedule_id) {
    assessments.value = []
    return
  }

  loadingAssessments.value = true

  const res = await employeeSubmissionStore.employeeAssessment({
    event_schedule_id,
    nominated_employee_id,
  })

  // null ang ibinabalik ng store kapag nag-error
  assessments.value = res?.success ? res.data || [] : []

  loadingAssessments.value = false

}

// --- Assessment dialog state ---
const showAssessment = ref(false)
const activeAssessment = ref(null)
const assessmentReadonly = ref(false)
const assessmentBusyId = ref(null)

async function openAssessment(row) {
  if (assessmentBusyId.value) return

  const submitted = row.status === 'Submitted'
  assessmentBusyId.value = row.assessmentId

  const res = submitted
    ? await employeeSubmissionStore.view_result(row.assessmentId, employee.value.nominated_employee_id)
    : await employeeSubmissionStore.view_assessment(row.assessmentId)

  assessmentBusyId.value = null

  if (!res.success) {
    Swal.fire({
      title: 'Failed',
      text: res.message || 'Unable to fetch assessment.',
      icon: 'error',
      scrollbarPadding: false,
    })
    return
  }

  assessmentReadonly.value = submitted
  activeAssessment.value = res.data
  showAssessment.value = true
}

onBeforeUnmount(() => {
  revokeThumbs()
  clearPreview()
})
watch(() => props.modelValue, (val) => {
  if (val) {

    loadAssessments()
  }
})
</script>

<style scoped>
.qs-modal {
  width: 100%;
  max-width: 95vw;
  border-radius: 10px;
  overflow: hidden;
}

.qs-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 16px 20px;
  background: #f5f6f7;
  border-bottom: 1px solid #e6e9ea;
}

.qs-title {
  font-size: 17px;
  font-weight: 650;
  color: #000000;
}

.qs-body {
  display: flex;
  min-height: 500px;
}

.qs-profile-panel {
  width: 280px;
  flex-shrink: 0;
  padding: 28px 20px;
  border-right: 1px solid #eef1ef;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  background: #fafcfb;
}

.qs-avatar {
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.qs-name {
  font-size: 14px;
  font-weight: 750;
  color: #1a1a1a;
  line-height: 1.3;
}

.qs-designation {
  margin-top: 3px;
  font-size: 11px;
  color: #000000;
  line-height: 1.5;
  font-weight: 480;
}

.qs-status-badge {
  margin-top: 10px;
  padding: 4px 14px;
  border-radius: 14px;
  background: #2e9e4f;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.qs-divider {
  width: 100%;
  margin: 18px 0;
}

.qs-info-list {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qs-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  text-align: left;
}

.qs-info-label {
  font-size: 11px;
  font-weight: 700;
  color: #0f1314;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.qs-info-value {
  font-size: 12px;
  font-weight: 650;
  color: #1a1a1a;
  text-align: right;
}

.qs-nomination-block {
  width: 100%;
  text-align: left;
}

.qs-nominate-badge {
  margin-top: 6px;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.nominate-approved {
  background: #e1f7e7;
  color: #087c42;
}

.nominate-disapproved {
  background: #fbe9e9;
  color: #c73f3f;
}

.nominate-pending {
  background: #fbf3df;
  color: #b8860b;
}

.qs-reason-text {
  margin-top: 4px;
  font-size: 12px;
  color: #000000;
  line-height: 1.5;
  font-weight: 480;
}

.qs-content {
  flex: 1;
  padding: 20px 24px;
  overflow-y: auto;
}

.qs-tabs {
  min-height: 32px;
}

.qs-tab-panels {
  background: transparent;
}

.qs-content-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qs-section-title {
  font-size: 14px;
  font-weight: 750;
  color: #1a1a1a;
}

.qs-section-sub {
  margin-top: 2px;
  font-size: 11px;
  color: #8a989e;
}

.qs-table {
  box-shadow: none;
}

.qs-table :deep(th) {
  font-size: 11px;
  font-weight: 700;
  color: #1a1a1a;
  background: #fafcfb;
}

.qs-table :deep(td) {
  font-size: 11px;
  color: #000000;
  font-weight: 600;
}

.qs-status-pill {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.status-approved {
  background: #e1f7e7;
  color: #087c42;
}

.status-returned {
  background: #fbe9e9;
  color: #c73f3f;
}

.status-pending {
  background: #fbf3df;
  color: #b8860b;
}

.qs-time-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.qs-time-scheduled {
  color: #8a989e;
  font-size: 10.5px;
}

.qs-time-actual {
  color: #1a1a1a;
  font-weight: 700;

}

.qs-time-none {
  color: #c73f3f;
  font-weight: 600;
}

.qs-late-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.qs-late-pill {
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 700;
  background: #fbe9e9;
  color: #c73f3f;
}

.qs-ontime-pill {
  font-size: 10px;
  font-weight: 700;
  color: #087c42;
}

.qs-empty {
  padding: 40px 0;
  text-align: center;
  color: #9aa5aa;
  font-size: 12px;
}

.present-btn {
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  min-height: 24px;
  border-radius: 4px;
}

/* =========================================================
   DOCUMENTS
========================================================= */

/* title (card at list) */
.qs-doc-title {
  font-size: 12px;
  font-weight: 700;
  color: #1a1a1a;
}

/* CARD VIEW — 7 cards bawat row */
.qs-doc-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 12px;
}

.qs-doc-card {
  border-radius: 10px;
  overflow: hidden;
}

.qs-doc-thumb {
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafcfb;
  border-bottom: 1px solid #eef1ef;
  cursor: pointer;
}

.qs-doc-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* LIST VIEW — may gap sa pagitan ng items */
.qs-doc-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.qs-doc-item {
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #ffffff;
}

.qs-doc-item:hover {
  background: #fafcfb;
}

/* PAGINATION */
.qs-doc-pagination {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}

.qs-time-late {
  color: #c73f3f;
  font-weight: 700;

}

/* para hindi sumikip ang card view sa mas maliit na screen */
@media (max-width: 1500px) {
  .qs-doc-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}

@media (max-width: 1100px) {
  .qs-doc-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .qs-doc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>