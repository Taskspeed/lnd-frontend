<template>
  <q-page class="request-page">
    <div class="page-shell">
      <!-- =====================================================
           MASTHEAD
      ====================================================== -->
      <header class="masthead">
        <div
          class="masthead-banner"
          role="img"
          aria-label="Personnel Development Committee — Learning & Development"
          :style="{ backgroundImage: `url(${BANNER_IMAGE})` }"
        />

        <div class="masthead-body">
          <div class="masthead-top">
            <button type="button" class="back-link" @click="goBack">
              <q-icon name="arrow_back" size="16px" />
              <span>Back to requests</span>
            </button>

            <span class="source-badge" :class="form.source === 'External' ? 'source-external' : 'source-inhouse'">
              <q-icon :name="form.source === 'External' ? 'public' : 'business'" size="14px" />
              <span>{{ form.source }}</span>
            </span>
          </div>

          <div class="masthead-main">
            <div>
              <h1 class="page-title">{{ form.source }} Training Request</h1>
              <p class="page-subtitle">
                Complete the activity details, set each session date and time, and attach all initial requirements.
              </p>
            </div>

            <div class="readiness-pill" :class="{ 'is-complete': attachedCount === flatRequiredDocs.length }">
              <q-icon
                :name="attachedCount === flatRequiredDocs.length ? 'check_circle' : 'folder_open'"
                size="16px"
              />
              <span>{{ attachedCount }} of {{ flatRequiredDocs.length }} documents attached</span>
            </div>
          </div>
        </div>
      </header>

      <!-- =====================================================
           MAIN FORM + STICKY FOLLOW-UP RAIL
      ====================================================== -->
      <q-form :key="form.source" @submit="submitRequest" class="workspace-grid">
        <!-- LEFT: FORM SURFACE -->
        <div class="form-surface">
          <!-- 1. ACTIVITY DETAILS -->
          <section class="form-block">
            <div class="block-head">
              <div>
                <h2 class="block-title">Activity Details</h2>
                <p class="block-sub">Basic information about the proposed training or learning event.</p>
              </div>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-7">
                <label class="field-label">Activity / Training Title <span class="req">*</span></label>
                <q-input
                  v-model="form.title"
                  outlined
                  dense
                  placeholder="e.g., Records Management Seminar"
                  class="clean-input"
                  :rules="[requiredText]"
                  hide-bottom-space
                />
              </div>

              <div class="col-12 col-md-5">
                <label class="field-label">Venue <span class="req">*</span></label>
                <q-input
                  v-model="form.venue"
                  outlined
                  dense
                  placeholder="e.g., Main Training Room"
                  class="clean-input"
                  :rules="[requiredText]"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="place" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">Activity <span class="req">*</span></label>
                <q-select
                  v-model="form.activity"
                  outlined
                  dense
                  use-input
                  hide-selected
                  fill-input
                  input-debounce="0"
                  new-value-mode="add-unique"
                  :options="filteredActivityOptions"
                  placeholder="Select or type activity"
                  class="clean-input"
                  :rules="[requiredText]"
                  hide-bottom-space
                  @filter="filterActivity"
                  @input-value="onActivityInput"
                >
                  <template #prepend>
                    <q-icon name="category" size="17px" />
                  </template>
                </q-select>
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">Mode <span class="req">*</span></label>
                <q-select
                  v-model="form.mode"
                  outlined
                  dense
                  :options="MODE_OPTIONS"
                  placeholder="Select mode"
                  class="clean-input"
                  :rules="[requiredText]"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="devices" size="17px" />
                  </template>
                </q-select>
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">Fee</label>
                <q-input
                  v-model="form.fee"
                  outlined
                  dense
                  placeholder="e.g., Free or ₱2,500"
                  class="clean-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="payments" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-6">
                <label class="field-label">Conductor <span class="req">*</span></label>
                <q-input
                  v-model="form.conductor"
                  outlined
                  dense
                  placeholder="e.g., CHRMO or Training Provider"
                  class="clean-input"
                  :rules="[requiredText]"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="person" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-6">
                <label class="field-label">Source <span class="req">*</span></label>
                <q-input
                  :model-value="form.source"
                  outlined
                  dense
                  readonly
                  class="clean-input source-readonly-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon :name="form.source === 'External' ? 'public' : 'business'" size="17px" />
                  </template>
                </q-input>
                <div class="source-classification">
                  {{ trainingClassification }}
                </div>
              </div>
            </div>
          </section>

          <!-- 2. SCHEDULE DATES & TIME -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Schedule Dates &amp; Time <span class="req">*</span></h2>
                <p class="block-sub">Add one row per training day with its Time In and Time Out.</p>
              </div>

              <q-btn
                outline
                dense
                no-caps
                icon="add"
                label="Add Date"
                class="btn-outline"
                @click="addScheduleRow"
              />
            </div>

            <div class="schedule-list">
              <div
                v-for="(sched, index) in form.schedules"
                :key="sched.id"
                class="schedule-row"
              >
                <div class="schedule-day">Day {{ index + 1 }}</div>

                <div class="schedule-fields">
                  <div class="schedule-field">
                    <label class="field-label">Date <span class="req">*</span></label>
                    <q-input
                      v-model="sched.date"
                      outlined
                      dense
                      readonly
                      placeholder="Select date"
                      class="clean-input date-picker-input"
                      :rules="[requiredText, (v) => uniqueScheduleDate(v, index)]"
                      hide-bottom-space
                    >
                      <template #prepend>
                        <q-icon name="event" size="17px" class="cursor-pointer" />
                      </template>
                      <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                        <q-date
                          v-model="sched.date"
                          mask="YYYY-MM-DD"
                          color="positive"
                          minimal
                          today-btn
                        >
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup label="Done" color="positive" flat no-caps />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-input>
                  </div>

                  <div class="schedule-field">
                    <label class="field-label">Time In <span class="req">*</span></label>
                    <q-input
                      v-model="sched.timeIn"
                      outlined
                      dense
                      type="time"
                      class="clean-input"
                      :rules="[requiredText]"
                      hide-bottom-space
                    />
                  </div>

                  <div class="schedule-field">
                    <label class="field-label">Time Out <span class="req">*</span></label>
                    <q-input
                      v-model="sched.timeOut"
                      outlined
                      dense
                      type="time"
                      class="clean-input"
                      :rules="[requiredText, (v) => validTimeOut(sched.timeIn, v)]"
                      hide-bottom-space
                    />
                  </div>
                </div>

                <q-btn
                  v-if="form.schedules.length > 1"
                  flat
                  dense
                  round
                  size="sm"
                  icon="delete_outline"
                  class="remove-date-btn"
                  @click="removeScheduleRow(index)"
                >
                  <q-tooltip>Remove Day {{ index + 1 }}</q-tooltip>
                </q-btn>
              </div>
            </div>
          </section>

          <!-- 3. NOMINATED EMPLOYEES -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Nominated Employees</h2>
                <p class="block-sub">
                  Select employees from your office to nominate for this training request.
                </p>
              </div>

              <q-btn
                outline
                dense
                no-caps
                icon="person_add"
                label="Nominate Employees"
                class="btn-outline"
                @click="openNominationDialog"
              />
            </div>

            <div v-if="nominatedEmployees.length" class="nominated-table-wrap">
              <q-table
                flat
                bordered
                :rows="nominatedEmployees"
                :columns="nominatedSummaryColumns"
                row-key="ControlNo"
                :rows-per-page-options="[5, 10, 25]"
                class="nomination-table"
              >
                <template #body-cell-action="props">
                  <q-td :props="props" class="text-center">
                    <q-btn
                      flat
                      dense
                      round
                      size="sm"
                      icon="delete_outline"
                      class="remove-date-btn"
                      @click="removeNominatedEmployee(props.row.ControlNo)"
                    >
                      <q-tooltip>Remove</q-tooltip>
                    </q-btn>
                  </q-td>
                </template>
              </q-table>
            </div>

            <div v-else class="nomination-empty">
              <q-icon name="groups" size="24px" />
              <span>No employees nominated yet. Click <strong>Nominate Employees</strong> to add nominees.</span>
            </div>
          </section>

          <!-- 3. REQUIRED DOCUMENTS -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Required Documents</h2>
                <p class="block-sub">Attach all required files before submitting your request.</p>
              </div>
              <span class="progress-text" :class="{ 'is-complete': attachedCount === flatRequiredDocs.length }">
                {{ attachedCount }} / {{ flatRequiredDocs.length }} attached
              </span>
            </div>

            <div class="doc-progress-track" aria-hidden="true">
              <div
                class="doc-progress-fill"
                :style="{ width: (flatRequiredDocs.length ? (attachedCount / flatRequiredDocs.length) * 100 : 0) + '%' }"
              />
            </div>

            <div v-for="group in requiredGroups" :key="group.title" class="doc-group">
              <div class="doc-group-head">
                <h3 class="doc-group-title">{{ group.title }}</h3>
                <p v-if="group.subtitle" class="doc-group-sub">{{ group.subtitle }}</p>
              </div>

              <div class="doc-grid">
                <div
                  v-for="doc in group.docs"
                  :key="doc.key"
                  class="doc-item"
                  :class="{ 'is-done': isFilled(doc, form.files[doc.key]) }"
                >
                  <div class="doc-item-top">
                    <span class="doc-num" :class="{ 'is-done': isFilled(doc, form.files[doc.key]) }">
                      <q-icon v-if="isFilled(doc, form.files[doc.key])" name="check" size="14px" />
                      <span v-else>{{ doc.number }}</span>
                    </span>

                    <div class="doc-item-copy">
                      <div class="doc-label">
                        {{ doc.label }} <span class="req">*</span>
                      </div>
                      <div class="doc-meta">
                        <span>{{ doc.formats || 'PDF, JPG, PNG' }}</span>
                        <span v-if="doc.hint" class="doc-hint-inline"> — {{ doc.hint }}</span>
                      </div>
                    </div>
                  </div>

                  <q-file
                    v-model="form.files[doc.key]"
                    outlined
                    dense
                    clearable
                    :multiple="doc.multiple"
                    :append="doc.multiple"
                    :use-chips="doc.multiple"
                    :accept="doc.accept || FILE_TYPES"
                    placeholder="Choose file to upload"
                    class="clean-input doc-file-input"
                    :rules="[(v) => isFilled(doc, v) || 'Required']"
                    hide-bottom-space
                  >
                    <template #prepend>
                      <q-icon name="upload_file" size="17px" />
                    </template>
                  </q-file>
                </div>
              </div>
            </div>
          </section>

          <!-- FORM FOOTER -->
          <div class="form-footer">
            <div class="footer-status">
              <q-icon
                :name="attachedCount === flatRequiredDocs.length ? 'check_circle' : 'info_outline'"
                size="16px"
                :class="attachedCount === flatRequiredDocs.length ? 'status-icon-ok' : 'status-icon-muted'"
              />
              <span>
                {{
                  attachedCount === flatRequiredDocs.length
                    ? "All initial documents attached and ready to submit."
                    : `${flatRequiredDocs.length - attachedCount} required document(s) remaining.`
                }}
              </span>
            </div>

            <div class="footer-actions">
              <q-btn flat no-caps label="Cancel" class="btn-ghost" :disable="submitting" @click="goBack" />
              <q-btn
                unelevated
                no-caps
                icon="send"
                label="Submit Request"
                type="submit"
                :loading="submitting"
                :disable="submitting"
                class="btn-primary"
              />
            </div>
          </div>
        </div>

        <!-- RIGHT: STICKY FOLLOW-UP REQUIREMENTS RAIL -->
        <aside class="followup-rail">
          <div class="rail-head">
            <h2 class="rail-title">Follow-up Requirements</h2>
            <p class="rail-sub">
              Submitted after initial approval ({{ followPreviewDocs.length }} documents)
            </p>
          </div>

          <div class="rail-notice">
            <q-icon name="info_outline" size="17px" class="rail-notice-icon" />
            <p>
              You can upload these remaining documents once HR approves this request and creates your training event.
            </p>
          </div>

          <ol class="followup-ledger">
            <li v-for="item in followPreviewDocs" :key="item.key" class="followup-row">
              <span class="followup-num">{{ item.number }}</span>
              <div class="followup-copy">
                <div class="followup-label">{{ item.label }}</div>
                <div class="followup-formats">{{ item.formats }}</div>
              </div>
            </li>
          </ol>

          <div class="rail-summary">
            <div class="rail-stat">
              <span class="rail-stat-label">Initial submission</span>
              <strong class="rail-stat-val">{{ flatRequiredDocs.length }} docs</strong>
            </div>
            <div class="rail-stat-divider" />
            <div class="rail-stat">
              <span class="rail-stat-label">Follow-up</span>
              <strong class="rail-stat-val">{{ followPreviewDocs.length }} docs</strong>
            </div>
          </div>
        </aside>
      </q-form>
    </div>

    <!-- =====================================================
         NOMINATION DIALOG — 3 STEPS (Same flow as EventViewPage)
    ====================================================== -->
    <q-dialog v-model="showNominationDialog" persistent>
      <q-card class="nomination-dialog">
        <q-card-section class="nomination-dialog-header">
          <div class="block-title">Nominate Employees</div>
          <div class="block-sub">{{ form.title || "Training Request" }}</div>
        </q-card-section>

        <q-separator />

        <q-stepper
          v-model="nominationStep"
          ref="nominationStepper"
          color="positive"
          animated
          flat
          header-nav
          class="nomination-stepper"
        >
          <!-- STEP 1: SELECT EMPLOYEES -->
          <q-step :name="1" title="Select Employees" icon="group" :done="nominationStep > 1">
            <q-input
              v-model="employeeSearch"
              outlined
              dense
              clearable
              placeholder="Search employees..."
              class="clean-input q-mb-md"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>

            <q-table
              flat
              bordered
              class="nomination-table"
              :rows="filteredNominationEmployees"
              :columns="employeeColumns"
              row-key="ControlNo"
              :loading="employeeStore.loading"
              selection="multiple"
              v-model:selected="selectedNominees"
              :rows-per-page-options="[5, 10, 25, 50]"
            >
              <template #header-selection><span /></template>

              <template #body="props">
                <q-tr :props="props" :class="{ 'trained-row': props.row.isAlreadyTrained }">
                  <q-td auto-width>
                    <q-spinner v-if="checkingControlNo === props.row.ControlNo" size="20px" color="green" />
                    <q-checkbox
                      v-else
                      :model-value="props.selected"
                      :disable="!!checkingControlNo"
                      @update:model-value="onToggleEmployee(props, $event)"
                    />
                  </q-td>
                  <q-td v-for="col in props.cols" :key="col.name" :props="props">
                    <template v-if="col.name === 'isAlreadyTrained'">
                      <q-badge :color="props.row.isAlreadyTrained ? 'red' : 'green'">
                        {{ props.row.isAlreadyTrained ? "Trained" : "Not Trained" }}
                      </q-badge>
                    </template>
                    <template v-else-if="col.name === 'action'">
                      <q-btn
                        flat
                        dense
                        round
                        icon="visibility"
                        color="primary"
                        @click.stop="viewEmployeeRecord(props.row)"
                      >
                        <q-tooltip>View Records</q-tooltip>
                      </q-btn>
                    </template>
                    <template v-else>
                      {{ col.value }}
                    </template>
                  </q-td>
                </q-tr>
              </template>

              <template #no-data>
                <div class="nomination-no-data">
                  <q-icon name="person" size="36px" color="grey-4" />
                  <div>No employees found for this event title.</div>
                </div>
              </template>
            </q-table>
          </q-step>

          <!-- STEP 2: REASON PER EMPLOYEE -->
          <q-step :name="2" title="Nomination Reason" icon="edit_note" :done="nominationStep > 2">
            <div v-if="!selectedNominees.length" class="nomination-no-data">
              <q-icon name="info" size="28px" color="grey-4" />
              <div>No employees selected in Step 1.</div>
            </div>

            <q-table
              v-else
              flat
              bordered
              :rows="selectedNominees"
              :columns="reasonColumns"
              row-key="ControlNo"
              :rows-per-page-options="[10, 20, 50]"
              class="nomination-table"
            >
              <template #body="props">
                <q-tr :props="props">
                  <q-td v-for="col in props.cols" :key="col.name" :props="props">
                    <template v-if="col.name === 'nominate_reason'">
                      <q-input
                        v-model="nominationReasons[props.row.ControlNo]"
                        dense
                        outlined
                        type="textarea"
                        autogrow
                        placeholder="Reason for nominating..."
                        class="clean-input suggest-reason"
                      />
                    </template>
                    <template v-else>
                      {{ col.value }}
                    </template>
                  </q-td>
                </q-tr>
              </template>
            </q-table>
          </q-step>

          <!-- STEP 3: CONFIRMATION -->
          <q-step :name="3" title="Confirmation" icon="fact_check">
            <q-table
              flat
              bordered
              :rows="confirmationRows"
              :columns="confirmationColumns"
              row-key="ControlNo"
              :rows-per-page-options="[10, 20, 50]"
              class="nomination-table"
            />
          </q-step>

          <template #navigation>
            <q-stepper-navigation class="nomination-dialog-actions">
              <q-space />
              <q-btn
                v-if="nominationStep > 1"
                flat
                no-caps
                label="Back"
                class="btn-ghost"
                @click="$refs.nominationStepper.previous()"
              />
              <q-btn
                flat
                no-caps
                label="Cancel"
                color="negative"
                v-close-popup
                @click="resetNominationDialog"
              />
              <q-btn
                v-if="nominationStep < 3"
                unelevated
                no-caps
                label="Next"
                class="btn-primary"
                :disable="nominationStep === 1 && !selectedNominees.length"
                @click="goToNextStep"
              />
              <q-btn
                v-else
                unelevated
                no-caps
                label="Confirm & Nominate"
                class="btn-primary"
                :loading="eventRequestStore.nominating"
                @click="confirmNominationSelection"
              />
            </q-stepper-navigation>
          </template>
        </q-stepper>
      </q-card>
    </q-dialog>

    <!-- EMPLOYEE TRAINING RECORD DIALOG -->
    <q-dialog v-model="showEmployeeRecordDialog">
      <q-card style="width: 100%; max-width: 90vw;">
        <q-card-section class="nomination-dialog-header">
          <div class="block-title">{{ viewedEmployee?.name4 || viewedEmployee?.name }}</div>
          <div class="block-sub">
            {{ viewedEmployee?.Designation || viewedEmployee?.position }} — {{ viewedEmployee?.office }}
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section>
          <div class="record-meta-grid">
            <div class="record-meta-item">
              <span class="field-label">Control No.</span>
              <strong>{{ viewedEmployee?.ControlNo }}</strong>
            </div>
            <div class="record-meta-item">
              <span class="field-label">Training Count</span>
              <strong>{{ viewedEmployee?.trainingCount ?? 0 }}</strong>
            </div>
            <div class="record-meta-item">
              <span class="field-label">Already Trained</span>
              <strong>{{ viewedEmployee?.isAlreadyTrained ? "Yes" : "No" }}</strong>
            </div>
          </div>

          <div v-if="viewedEmployee?.x_training?.length" class="q-mt-md">
            <div class="field-label q-mb-xs">Training History</div>
            <q-table
              flat
              bordered
              dense
              class="nomination-table"
              :rows="viewedEmployee.x_training"
              :columns="trainingColumns"
              row-key="training"
              hide-pagination
              :rows-per-page-options="[0]"
            />
          </div>
          <div v-else class="nomination-no-data">No training history yet.</div>
        </q-card-section>

        <q-card-actions align="right" class="nomination-dialog-actions">
          <q-btn unelevated no-caps label="Close" class="btn-primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, computed, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import Swal from "sweetalert2";
import { useOfficeEventRequestStore } from "src/stores/office/event/eventRequestStore";
import { useEmployeeStore } from "src/stores/office/event/employeeStore";

const BANNER_IMAGE = "/image/background-request-event.jpeg";
const SOURCE_OPTIONS = ["External", "In-house"];
const TRAINING_CLASSIFICATIONS = {
  "In-house": "In-House Training/Seminar/Orientation conducted by Concerned Offices",
  External: "External Training/Seminar/Orientation through Concerned Offices",
};
const ACTIVITY_OPTIONS = [
  "Seminar",
  "Workshop",
  "Training",
  "Orientation",
  "Conference",
  "Symposium",
  "Webinar",
];
const MODE_OPTIONS = ["Face-to-Face", "Online", "Hybrid"];

const LIST_ROUTE = { name: "office-event-requests" };

const FILE_TYPES = ".pdf,.jpg,.jpeg,.png";
const OFFICE_TYPES = ".pdf,.doc,.docx";
const PRESENTATION_TYPES = ".pdf,.ppt,.pptx";
const FOLLOW_FILE_TYPES = ".pdf,.doc,.docx,image/jpeg,image/png";

const PROFILE = {
  key: "speaker_profile",
  label: "Speaker's / Trainer's / Service Provider's Profile",
  formats: "PDF, JPG, PNG",
};

const REQUIRED_GROUPS = {
  External: [
    {
      code: "SECTION 01",
      title: "Provider Documents",
      docs: [
        { key: "invitation", label: "Invitation/Communication/Correspondence from the Training Provider", formats: "PDF, JPG, PNG" },
        { key: "program_copy", label: "Program Copy", formats: "PDF, JPG, PNG" },
        PROFILE,
      ],
    },
  ],
  "In-house": [
    {
      code: "SECTION 01",
      title: "Activity Design & Program",
      docs: [
        { key: "activity_design", label: "Activity Design (Photocopy)", formats: "PDF, JPG, PNG" },
        { key: "memo", label: "Memo / Communication (Photocopy)", formats: "PDF, JPG, PNG" },
        { key: "program_copy", label: "Program Copy", formats: "PDF, JPG, PNG" },
        { ...PROFILE, label: "Speaker's / Trainer's / L&D Service Provider's Profile" },
        {
          key: "presentation",
          label: "Modules / Presentation",
          formats: "PDF, PPT, PPTX",
          hint: "Upload the soft copy; submit the hard copy to CHRMO",
          accept: PRESENTATION_TYPES,
        },
      ],
    },
    {
      code: "SECTION 02",
      title: "Pre-Test & Post-Test Assessment",
      subtitle: "10 multiple-choice questions for the Pre-Test and Post-Test. Each question must have four answer choices (A, B, C, and D). Include a separate answer key for each test.",
      docs: [
        {
          key: "pre_test_assessment",
          label: "Pre-Test (with answer key)",
          formats: "PDF, DOC, DOCX",
          hint: "10 multiple-choice questions (A–D), with answer key",
          accept: OFFICE_TYPES,
        },
        {
          key: "post_test_assessment",
          label: "Post-Test (with answer key)",
          formats: "PDF, DOC, DOCX",
          hint: "10 multiple-choice questions (A–D), with answer key",
          accept: OFFICE_TYPES,
        },
      ],
    },
  ],
};

const EVALUATION = {
  key: "evaluation",
  label: "Electronic Evaluation Forms (provided by CHRMO)",
  formats: "PDF, DOC, DOCX, JPG, PNG",
  accept: FOLLOW_FILE_TYPES,
};
const ATTENDANCE = {
  key: "attendance",
  label: "Actual Attendance (Photocopy)",
  formats: "PDF, DOC, DOCX, JPG, PNG",
  accept: FOLLOW_FILE_TYPES,
};
const DOCUMENTATION = {
  key: "documentation",
  label: "Documentation",
  hint: "At least 10 action pictures",
  formats: "JPG, PNG",
  multiple: true,
  min: 10,
  accept: "image/*",
};

const followFile = (key, label) => ({
  key,
  label,
  formats: "PDF, JPG, PNG",
  accept: FILE_TYPES,
});

const FOLLOW_DOCS = {
  External: [
    followFile("nomination", "Nomination Form"),
    followFile("acknowledgement", "Acknowledgement Receipt (from PDC)"),
    followFile("nominationSlip", "Nomination Slip (from PDC)"),
    followFile("travelOrder", "Approved Travel Order / Permission to Leave Official Station (Copy)"),
    followFile("registration", "Online/Onsite Attendance Registration Form"),
    EVALUATION,
    DOCUMENTATION,
    followFile("certificate", "Certificate of Attendance/Completion from the Training Provider"),
  ],
  "In-house": [
    {
      key: "participants",
      label: "List of Nominated Participants",
      formats: "PDF, DOC, DOCX, JPG, PNG",
      accept: FOLLOW_FILE_TYPES,
    },
    EVALUATION,
    ATTENDANCE,
    DOCUMENTATION,
    {
      key: "report",
      label: "Post Activity Report",
      formats: "PDF, DOC, DOCX",
      hint: "To be accomplished by the concerned office; submit the hard copy to CHRMO",
      accept: OFFICE_TYPES,
    },
  ],
};

const createScheduleRow = () => ({
  id: Date.now() + Math.random(),
  date: "",
  timeIn: "",
  timeOut: "",
});

const emptyForm = (source = "External") => ({
  source,
  title: "",
  venue: "",
  activity: "",
  mode: "",
  fee: "",
  conductor: "",
  schedules: [createScheduleRow()],
  files: {},
});

const requiredText = (v) => !!v?.trim() || "Required";

const validTimeOut = (timeIn, timeOut) => {
  if (!timeIn || !timeOut) return true;
  return timeOut > timeIn || "Must be after Time In";
};

const isFilled = (doc, value) =>
  doc.multiple ? (value?.length || 0) >= (doc.min || 1) : !!value;

const formatTimeTo12Hour = (time24) => {
  if (!time24) return "";
  const [hourStr, minuteStr] = time24.split(":");
  const hourNum = parseInt(hourStr, 10);
  if (Number.isNaN(hourNum) || !minuteStr) return time24;
  const period = hourNum >= 12 ? "PM" : "AM";
  const hour12 = hourNum % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minuteStr} ${period}`;
};

export default defineComponent({
  name: "EventCreateRequestPage",

  props: {
    officeView: { type: Boolean, default: false },
  },

  setup() {
    const $q = useQuasar();
    const route = useRoute();
    const router = useRouter();
    const eventRequestStore = useOfficeEventRequestStore();
    const employeeStore = useEmployeeStore();

    const getSource = () => {
      const raw = String(route.query.source || "").toLowerCase().trim();
      if (raw === "in-house" || raw === "inhouse" || raw === "internal") {
        return "In-house";
      }
      if (raw === "external") {
        return "External";
      }
      return "External";
    };

    const form = ref(emptyForm(getSource()));
    const filteredActivityOptions = ref([...ACTIVITY_OPTIONS]);
    const submitting = computed(
      () => eventRequestStore.submitting || eventRequestStore.nominating
    );
    const trainingClassification = computed(
      () => TRAINING_CLASSIFICATIONS[form.value.source] || ""
    );

    // =====================================================
    // NOMINATE EMPLOYEES — 3-step flow (same as EventViewPage)
    // =====================================================
    const nominatedEmployees = ref([]);
    const showNominationDialog = ref(false);
    const nominationStep = ref(1);
    const employeeSearch = ref("");
    const selectedNominees = ref([]);
    const nominationReasons = reactive({});
    const checkingControlNo = ref(null);
    const showEmployeeRecordDialog = ref(false);
    const viewedEmployee = ref(null);

    const employeeColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "center" },
      { name: "sg", label: "SG", field: "Grades", align: "center" },
      { name: "isAlreadyTrained", label: "Trained", field: "isAlreadyTrained", align: "center" },
      { name: "action", label: "Action", field: "action", align: "center" },
    ];

    const reasonColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "left" },
      { name: "nominate_reason", label: "RELEVANCE OF THE TRAINING TO THE NATURE OF WORK", field: "nominate_reason", align: "left" },
    ];

    const confirmationColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "left" },
      { name: "nominate_reason", label: "RELEVANCE OF THE TRAINING TO THE NATURE OF WORK", field: "nominate_reason", align: "left" },
    ];

    const nominatedSummaryColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "left" },
      { name: "nominate_reason", label: "Reason", field: "nominate_reason", align: "left" },
      { name: "action", label: "Action", field: "ControlNo", align: "center" },
    ];

    const trainingColumns = [
      { name: "training", label: "Training", field: "training", align: "left" },
      { name: "DateFrom", label: "Date From", field: "DateFrom", align: "left" },
      { name: "DateTo", label: "Date To", field: "DateTo", align: "left" },
      { name: "NumHours", label: "Hours", field: "NumHours", align: "left" },
      { name: "Conductor", label: "Conducted By", field: "Conductor", align: "left" },
      { name: "Type", label: "Type", field: "Type", align: "left" },
    ];

    const filteredNominationEmployees = computed(() => {
      const term = employeeSearch.value?.toLowerCase().trim();
      const list = employeeStore.employees || [];
      if (!term) return list;
      return list.filter((e) =>
        [e.name4, e.name, e.ControlNo, e.office, e.Designation, e.position]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(term))
      );
    });

    const confirmationRows = computed(() =>
      selectedNominees.value.map((emp) => ({
        ...emp,
        nominate_reason: nominationReasons[emp.ControlNo] || "—",
      }))
    );

    const scheduleDatesYmd = computed(() =>
      form.value.schedules.map((s) => s.date).filter(Boolean)
    );

    async function passesLeaveCheck(controlNo) {
      if (!scheduleDatesYmd.value.length) return true;

      checkingControlNo.value = controlNo;
      try {
        const result = await employeeStore.leaveApplicationChecker({
          control_no: controlNo,
          schedule_date: scheduleDatesYmd.value,
        });

        if (!result.success) {
          $q.notify({ type: "negative", position: "top", message: result.message });
          return false;
        }

        if (result.data?.has_conflict) {
          await Swal.fire({
            icon: "warning",
            title: "Leave Conflict",
            text: result.message,
            confirmButtonText: "OK",
            confirmButtonColor: "#0c8f3d",
            scrollbarPadding: false,
            heightAuto: false,
          });
          return false;
        }

        return true;
      } finally {
        checkingControlNo.value = null;
      }
    }

    async function onToggleEmployee(props, checked) {
      if (!checked) {
        props.selected = false;
        return;
      }

      const ok = await passesLeaveCheck(props.row.ControlNo);
      if (ok) props.selected = true;
    }

    function viewEmployeeRecord(emp) {
      viewedEmployee.value = emp;
      showEmployeeRecordDialog.value = true;
    }

    async function openNominationDialog() {
      if (!form.value.title?.trim()) {
        $q.notify({
          type: "warning",
          position: "top",
          message: "Please enter an Activity / Training Title first before nominating employees.",
        });
        return;
      }

      resetNominationDialog();
      showNominationDialog.value = true;

      await employeeStore.fetchEmployeeListNomination(form.value.title.trim());

      // Pre-select employees already added to the request
      if (nominatedEmployees.value.length) {
        const existingMap = new Map(
          nominatedEmployees.value.map((e) => [String(e.ControlNo), e])
        );
        selectedNominees.value = (employeeStore.employees || []).filter((emp) =>
          existingMap.has(String(emp.ControlNo))
        );
        nominatedEmployees.value.forEach((emp) => {
          nominationReasons[emp.ControlNo] = emp.nominate_reason || "";
        });
      }
    }

    function resetNominationDialog() {
      nominationStep.value = 1;
      employeeSearch.value = "";
      selectedNominees.value = [];
      Object.keys(nominationReasons).forEach((k) => delete nominationReasons[k]);
    }

    function goToNextStep() {
      if (nominationStep.value === 1 && !selectedNominees.value.length) return;
      nominationStep.value += 1;
    }

    async function confirmNominationSelection() {
      const missingReason = selectedNominees.value.find(
        (emp) => !nominationReasons[emp.ControlNo]?.trim()
      );
      if (missingReason) {
        $q.notify({
          type: "negative",
          position: "top",
          message: `Please provide a reason for ${missingReason.name4 || missingReason.name}.`,
        });
        nominationStep.value = 2;
        return;
      }

      const mapped = selectedNominees.value.map((emp) => ({
        ...emp,
        nominate_reason: nominationReasons[emp.ControlNo].trim(),
      }));

      const existingRequestId = route.query.id;
      if (existingRequestId) {
        const result = await eventRequestStore.nominateOfficeEventRequestEmployees({
          employee: mapped.map((emp) => ({
            event_request_id: Number(existingRequestId),
            control_no: String(emp.ControlNo),
            nominate_reason: emp.nominate_reason,
          })),
        });

        if (!result.success) {
          $q.notify({
            type: "negative",
            position: "top-right",
            message: result.message || "Failed to nominate employees.",
          });
          return;
        }

        $q.notify({
          type: "positive",
          position: "top-right",
          message: result.message || "Employees nominated successfully.",
        });
      }

      nominatedEmployees.value = mapped;
      showNominationDialog.value = false;
      resetNominationDialog();
    }

    function removeNominatedEmployee(controlNo) {
      nominatedEmployees.value = nominatedEmployees.value.filter(
        (emp) => String(emp.ControlNo) !== String(controlNo)
      );
    }

    watch(selectedNominees, (newVal) => {
      const validControlNos = new Set(newVal.map((e) => e.ControlNo));
      Object.keys(nominationReasons).forEach((k) => {
        if (!validControlNos.has(k)) delete nominationReasons[k];
      });
    });

    function filterActivity(val, update) {
      update(() => {
        const needle = (val || "").toLowerCase().trim();
        filteredActivityOptions.value = needle
          ? ACTIVITY_OPTIONS.filter((opt) => opt.toLowerCase().includes(needle))
          : [...ACTIVITY_OPTIONS];
      });
    }

    function onActivityInput(val) {
      form.value.activity = val;
    }

    function addScheduleRow() {
      form.value.schedules.push(createScheduleRow());
    }

    function removeScheduleRow(index) {
      if (form.value.schedules.length > 1) {
        form.value.schedules.splice(index, 1);
      }
    }

    function uniqueScheduleDate(dateVal, currentIndex) {
      if (!dateVal) return true;
      const isDuplicate = form.value.schedules.some(
        (sched, idx) => idx !== currentIndex && sched.date === dateVal
      );
      return !isDuplicate || "Date must be unique";
    }

    watch(
      () => route.query.source,
      () => {
        form.value = emptyForm(getSource());
      }
    );

    const requiredGroups = computed(() => {
      let counter = 1;
      return (REQUIRED_GROUPS[form.value.source] || []).map((group) => ({
        ...group,
        docs: group.docs.map((doc) => ({
          ...doc,
          number: counter++,
        })),
      }));
    });

    const flatRequiredDocs = computed(() =>
      requiredGroups.value.flatMap((group) => group.docs)
    );

    const attachedCount = computed(
      () => flatRequiredDocs.value.filter((doc) => isFilled(doc, form.value.files[doc.key])).length
    );

    const followPreviewDocs = computed(() => {
      const startNum = flatRequiredDocs.value.length + 1;

      return FOLLOW_DOCS[form.value.source].map((doc, idx) => ({
        ...doc,
        number: startNum + idx,
      }));
    });

    function goBack() {
      router.push(LIST_ROUTE);
    }

    async function submitRequest() {
      const formData = new FormData();

      formData.append("training_source", form.value.source.toLowerCase());
      formData.append("training_classification", trainingClassification.value);
      formData.append("title", form.value.title.trim());
      formData.append("venue", form.value.venue.trim());

      if (form.value.fee?.trim()) {
        formData.append("fee", form.value.fee.trim());
      }
      if (form.value.activity?.trim()) {
        formData.append("activity", form.value.activity.trim());
      }
      if (form.value.mode?.trim()) {
        formData.append("mode", form.value.mode.trim());
      }
      if (form.value.conductor?.trim()) {
        formData.append("source", form.value.conductor.trim());
      }

      form.value.schedules.forEach((sched, idx) => {
        formData.append(`schedules[${idx}][schedule_date]`, sched.date);
        formData.append(`schedules[${idx}][time_in]`, formatTimeTo12Hour(sched.timeIn));
        formData.append(`schedules[${idx}][time_out]`, formatTimeTo12Hour(sched.timeOut));
      });

      flatRequiredDocs.value.forEach((doc) => {
        const value = form.value.files[doc.key];
        const file = Array.isArray(value) ? value[0] : value;
        if (file) {
          formData.append(doc.key, file);
        }
      });

      const result = await eventRequestStore.storeOfficeEventRequest(formData);

      if (result.success) {
        const eventRequestId =
          result.data?.id ?? result.data?.event_request_id ?? route.query.id;

        if (!route.query.id && nominatedEmployees.value.length && eventRequestId) {
          const nomResult =
            await eventRequestStore.nominateOfficeEventRequestEmployees({
              employee: nominatedEmployees.value.map((emp) => ({
                event_request_id: Number(eventRequestId),
                control_no: String(emp.ControlNo),
                nominate_reason: emp.nominate_reason,
              })),
            });

          if (!nomResult.success) {
            $q.notify({
              type: "warning",
              message: `Request submitted, but nominating employees failed: ${nomResult.message}`,
              position: "top-right",
              timeout: 6000,
            });
            goBack();
            return;
          }
        }

        $q.notify({
          type: "positive",
          message: result.message || "Event request submitted successfully.",
          position: "top-right",
        });
        goBack();
      } else {
        $q.notify({
          type: "negative",
          message: result.message || "Failed to submit event request.",
          position: "top-right",
        });
      }
    }

    return {
      BANNER_IMAGE,
      FILE_TYPES,
      SOURCE_OPTIONS,
      ACTIVITY_OPTIONS,
      filteredActivityOptions,
      filterActivity,
      onActivityInput,
      addScheduleRow,
      removeScheduleRow,
      uniqueScheduleDate,
      MODE_OPTIONS,
      requiredText,
      validTimeOut,
      isFilled,
      form,
      submitting,
      trainingClassification,
      requiredGroups,
      flatRequiredDocs,
      attachedCount,
      followPreviewDocs,
      goBack,
      submitRequest,
      eventRequestStore,
      employeeStore,
      nominatedEmployees,
      showNominationDialog,
      nominationStep,
      employeeSearch,
      selectedNominees,
      nominationReasons,
      checkingControlNo,
      showEmployeeRecordDialog,
      viewedEmployee,
      employeeColumns,
      reasonColumns,
      confirmationColumns,
      nominatedSummaryColumns,
      trainingColumns,
      filteredNominationEmployees,
      confirmationRows,
      onToggleEmployee,
      viewEmployeeRecord,
      openNominationDialog,
      resetNominationDialog,
      goToNextStep,
      confirmNominationSelection,
      removeNominatedEmployee,
    };
  },
});
</script>

<style scoped>
/* =========================================================
   DESIGN TOKENS & PAGE SHELL
========================================================= */
.request-page {
  --ink-primary: #0f2433;
  --ink-secondary: #435b6c;
  --ink-muted: #647a89;
  --surface-page: #f5f7f9;
  --surface-card: #ffffff;
  --surface-subtle: #f8fafb;
  --border-hairline: #dfe6ec;
  --border-strong: #c7d4de;
  --brand-emerald: #0c8f3d;
  --brand-emerald-hover: #097631;
  --brand-emerald-soft: #e6f6ec;
  --brand-emerald-ink: #086e33;

  min-height: 100%;
  padding: 20px 24px 36px;
  background: var(--surface-page);
  color: var(--ink-primary);
}

.page-shell {
  width: 100%;
  max-width: 1520px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* =========================================================
   MASTHEAD
========================================================= */
.masthead {
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  overflow: hidden;
}

.masthead-banner {
  width: 100%;
  height: clamp(120px, 15vw, 230px);
  background-color: #f8f0dc;
  background-repeat: no-repeat;
  /* Slightly wider than the box so the image's own frame edges are cropped out */
  background-size: calc(100% + 24px) auto;
  background-position: center 38%;
  border-bottom: 1px solid var(--border-hairline);
}

.masthead-body {
  padding: 18px 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.masthead-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 4px 4px;
  margin-left: -4px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--ink-secondary);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.back-link:hover {
  color: var(--ink-primary);
  background: var(--surface-subtle);
}

.back-link:focus-visible {
  outline: 2px solid var(--brand-emerald);
  outline-offset: 2px;
}

.source-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
}

.source-external {
  background: #e9f1fa;
  color: #1d5b9c;
}

.source-inhouse {
  background: var(--brand-emerald-soft);
  color: var(--brand-emerald-ink);
}

.masthead-main {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 24px;
}

.page-title {
  margin: 0;
  color: var(--ink-primary);
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.page-subtitle {
  margin: 4px 0 0;
  color: var(--ink-muted);
  font-size: 13px;
  line-height: 1.45;
  max-width: 68ch;
}

.readiness-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 12px;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: var(--surface-subtle);
  color: var(--ink-secondary);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.readiness-pill.is-complete {
  border-color: #b7e4c2;
  background: var(--brand-emerald-soft);
  color: var(--brand-emerald-ink);
}

/* =========================================================
   TWO-COLUMN WORKSPACE
========================================================= */
.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
  align-items: start;
}

/* =========================================================
   LEFT: FORM SURFACE
========================================================= */
.form-surface {
  min-width: 0;
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  overflow: hidden;
}

.form-block {
  padding: 24px;
}

.form-block + .form-block {
  border-top: 1px solid var(--border-hairline);
}

.block-head {
  margin-bottom: 16px;
}

.block-head--row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px 16px;
}

.block-title {
  margin: 0;
  color: var(--ink-primary);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
}

.block-sub {
  margin: 3px 0 0;
  color: var(--ink-muted);
  font-size: 12.5px;
  line-height: 1.45;
}

.field-label {
  display: block;
  margin-bottom: 5px;
  color: var(--ink-secondary);
  font-size: 12px;
  font-weight: 600;
}

.req {
  color: #c62828;
}

.clean-input :deep(.q-field__control) {
  border-radius: 8px;
  background: var(--surface-card);
}

.clean-input :deep(.q-field__prepend) {
  color: var(--ink-muted);
}

.source-readonly-input :deep(.q-field__control) {
  background: var(--surface-subtle);
}

.source-classification {
  margin-top: 6px;
  color: var(--ink-muted);
  font-size: 11.5px;
  line-height: 1.4;
}

/* =========================================================
   SCHEDULE DATES & TIME
========================================================= */
.schedule-list {
  display: flex;
  flex-direction: column;
}

.schedule-row {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #edf2f5;
}

.schedule-row:first-child {
  padding-top: 2px;
}

.schedule-row:last-child {
  padding-bottom: 2px;
  border-bottom: none;
}

.schedule-day {
  flex: 0 0 64px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: var(--brand-emerald-soft);
  color: var(--brand-emerald-ink);
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.schedule-fields {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr) minmax(0, 1fr);
  gap: 12px;
}

.schedule-field {
  min-width: 0;
}

.date-picker-input :deep(.q-field__native) {
  cursor: pointer;
}

.remove-date-btn {
  flex: 0 0 auto;
  margin-bottom: 4px;
  color: var(--ink-muted);
  transition: color 0.15s ease, background-color 0.15s ease;
}

.remove-date-btn:hover {
  color: #b42318;
  background: #fceaea;
}

/* =========================================================
   NOMINATED EMPLOYEES SECTION & DIALOG
========================================================= */
.nominated-table-wrap {
  border-radius: 10px;
  overflow: hidden;
}

.nomination-empty {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px;
  border: 1px dashed var(--border-strong);
  border-radius: 10px;
  background: var(--surface-subtle);
  color: var(--ink-muted);
  font-size: 12.5px;
}

.nomination-dialog {
  width: 100%;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
  border: 1px solid #dfe6ec;
  border-radius: 14px;
  color: #0f2433;
}

.nomination-dialog-header {
  padding: 16px 20px;
  background: #f8fafb;
}

.nomination-dialog-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #dfe6ec;
}

.nomination-stepper {
  box-shadow: none;
}

.nomination-table :deep(thead th) {
  background: #f8fafb;
  color: #435b6c;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
}

.nomination-table :deep(tbody td) {
  font-size: 12px;
  color: #0f2433;
}

.trained-row {
  background: #fbe9e9;
}

.trained-row:hover {
  background: #f8dede;
}

.suggest-reason :deep(textarea.q-field__native) {
  min-height: 64px;
  font-size: 12px;
  line-height: 1.45;
}

.nomination-no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 28px 0;
  color: #647a89;
  font-size: 12.5px;
}

.record-meta-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.record-meta-item {
  padding: 10px 12px;
  border: 1px solid #dfe6ec;
  border-radius: 8px;
  background: #f8fafb;
}

/* =========================================================
   REQUIRED DOCUMENTS
========================================================= */
.progress-text {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-secondary);
  font-variant-numeric: tabular-nums;
}

.progress-text.is-complete {
  color: var(--brand-emerald-ink);
}

.doc-progress-track {
  width: 100%;
  height: 5px;
  margin-bottom: 20px;
  border-radius: 999px;
  background: #e9eff4;
  overflow: hidden;
}

.doc-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--brand-emerald);
  transition: width 0.2s ease;
}

.doc-group + .doc-group {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed var(--border-hairline);
}

.doc-group-head {
  margin-bottom: 12px;
}

.doc-group-title {
  margin: 0;
  color: var(--ink-primary);
  font-size: 13.5px;
  font-weight: 700;
}

.doc-group-sub {
  margin: 4px 0 0;
  color: var(--ink-muted);
  font-size: 12px;
  line-height: 1.5;
  max-width: 72ch;
}

.doc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.doc-item {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  padding: 13px 14px;
  border: 1px solid var(--border-hairline);
  border-radius: 10px;
  background: var(--surface-subtle);
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.doc-item.is-done {
  border-color: #b7e4c2;
  background: #f4fbf6;
}

.doc-item-top {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.doc-num {
  width: 24px;
  height: 24px;
  margin-top: 1px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: #e4ebf0;
  color: var(--ink-secondary);
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.doc-num.is-done {
  background: var(--brand-emerald);
  color: #ffffff;
}

.doc-item-copy {
  min-width: 0;
  flex: 1;
}

.doc-label {
  color: var(--ink-primary);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.38;
}

.doc-meta {
  margin-top: 3px;
  color: var(--ink-muted);
  font-size: 11px;
  line-height: 1.4;
}

.doc-file-input {
  margin-top: 0;
}

/* =========================================================
   FORM FOOTER
========================================================= */
.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 16px;
  padding: 14px 24px;
  border-top: 1px solid var(--border-hairline);
  background: var(--surface-subtle);
}

.footer-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--ink-secondary);
  font-size: 12.5px;
  font-weight: 500;
}

.status-icon-ok {
  color: var(--brand-emerald);
}

.status-icon-muted {
  color: var(--ink-muted);
}

.footer-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* =========================================================
   BUTTONS
========================================================= */
.btn-primary,
.btn-outline,
.btn-ghost {
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
}

.btn-primary {
  min-height: 36px;
  padding: 0 18px;
  background: var(--brand-emerald, #0c8f3d);
  color: #ffffff;
  transition: background-color 0.15s ease;
}

.btn-primary:hover {
  background: var(--brand-emerald-hover, #097631);
}

.btn-outline {
  padding: 3px 12px;
  color: var(--brand-emerald-ink, #086e33);
  border-color: #b7e4c2;
}

.btn-outline:hover {
  background: var(--brand-emerald-soft, #e6f6ec);
}

.btn-ghost {
  min-height: 36px;
  padding: 0 14px;
  color: var(--ink-secondary, #435b6c);
}

.btn-ghost:hover {
  background: #e9eff4;
  color: var(--ink-primary, #0f2433);
}

/* =========================================================
   RIGHT: STICKY FOLLOW-UP RAIL
========================================================= */
.followup-rail {
  position: sticky;
  top: 16px;
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  overflow: hidden;
}

.rail-head {
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border-hairline);
  background: var(--surface-subtle);
}

.rail-title {
  margin: 0;
  color: var(--ink-primary);
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.3;
}

.rail-sub {
  margin: 3px 0 0;
  color: var(--ink-muted);
  font-size: 12px;
}

.rail-notice {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  margin: 14px 16px 0;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--brand-emerald-soft);
  color: #16522d;
  font-size: 12px;
  line-height: 1.45;
}

.rail-notice p {
  margin: 0;
}

.rail-notice-icon {
  color: var(--brand-emerald);
  margin-top: 1px;
  flex-shrink: 0;
}

.followup-ledger {
  list-style: none;
  margin: 10px 0 0;
  padding: 0 20px;
}

.followup-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #eef2f5;
}

.followup-row:last-child {
  border-bottom: none;
}

.followup-num {
  flex: 0 0 22px;
  color: var(--ink-muted);
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.45;
}

.followup-copy {
  min-width: 0;
  flex: 1;
}

.followup-label {
  color: var(--ink-primary);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.38;
}

.followup-formats {
  margin-top: 2px;
  color: var(--ink-muted);
  font-size: 11px;
}

.rail-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-top: 1px solid var(--border-hairline);
  background: var(--surface-subtle);
}

.rail-stat {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.rail-stat-label {
  color: var(--ink-muted);
  font-size: 11px;
}

.rail-stat-val {
  color: var(--ink-primary);
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.rail-stat-divider {
  width: 1px;
  height: 26px;
  background: var(--border-hairline);
}

/* =========================================================
   RESPONSIVE
========================================================= */
@media (max-width: 1120px) {
  .workspace-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .followup-rail {
    position: static;
  }
}

@media (max-width: 720px) {
  .request-page {
    padding: 12px 12px 24px;
  }

  .masthead-body {
    padding: 16px;
  }

  .page-title {
    font-size: 18.5px;
  }

  .form-block {
    padding: 18px 16px;
  }

  .doc-grid,
  .schedule-fields {
    grid-template-columns: minmax(0, 1fr);
  }

  .schedule-row {
    flex-direction: column;
    align-items: stretch;
  }

  .schedule-day {
    width: auto;
    height: auto;
    padding: 4px 10px;
    align-self: flex-start;
  }

  .remove-date-btn {
    align-self: flex-end;
    margin-bottom: 0;
  }

  .form-footer {
    padding: 14px 16px;
  }

  .footer-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>