<template>
  <q-page class="request-page">
    <div class="page-shell">
      <!-- =====================================================
           MASTHEAD (Same design as EventCreateRequestPage)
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

            <div class="masthead-badges">
              <span
                class="source-badge"
                :class="requestData.source === 'External' ? 'source-external' : 'source-inhouse'"
              >
                <q-icon :name="requestData.source === 'External' ? 'public' : 'business'" size="14px" />
                <span>{{ requestData.source }}</span>
              </span>

              <q-chip
                dense
                :color="statusChipColor(requestData.status)"
                :text-color="statusTextColor(requestData.status)"
                class="status-chip text-weight-bold"
              >
                <q-icon :name="statusIcon(requestData.status)" size="15px" class="q-mr-xs" />
                {{ statusLabel(requestData.status) }}
              </q-chip>
            </div>
          </div>

          <div class="masthead-main">
            <div>
              <h1 class="page-title">{{ requestData.source }} Training Request</h1>
              <p class="page-subtitle">
                {{
                  isDisapproved
                    ? "This request was disapproved. Update the details and re-attach required documents to resubmit."
                    : requestData.office_name || "View your submitted training request details, schedule, and documents."
                }}
              </p>
            </div>

            <div class="readiness-pill" :class="{ 'is-complete': attachedCount === initialDocs.length }">
              <q-icon
                :name="attachedCount === initialDocs.length ? 'check_circle' : 'folder_open'"
                size="16px"
              />
              <span>{{ attachedCount }} of {{ initialDocs.length }} documents attached</span>
            </div>
          </div>
        </div>
      </header>

      <!-- LOADING STATE -->
      <div v-if="loading" class="state-card row justify-center q-pa-xl">
        <q-spinner color="positive" size="36px" />
      </div>

      <q-banner v-else-if="loadError" dense rounded class="bg-red-1 text-red-9">
        {{ loadError }}
      </q-banner>

      <!-- =====================================================
           MAIN FORM (READONLY WHEN PENDING/APPROVED, EDITABLE WHEN DISAPPROVED)
           + STICKY FOLLOW-UP RAIL
      ====================================================== -->
      <q-form v-else @submit="resubmitInitial" class="workspace-grid">
        <!-- LEFT: FORM SURFACE -->
        <div class="form-surface">
          <!-- DISAPPROVED BANNER WITH REMARKS -->
          <div v-if="isDisapproved" class="disapproved-banner-wrap">
            <q-banner rounded dense class="bg-red-1 text-red-9">
              <template #avatar>
                <q-icon name="error_outline" color="red-8" />
              </template>
              <div>
                This request was <strong>Disapproved</strong>. Revise your initial details and documents to send it back for review.
              </div>
              <div v-if="requestData.remarks" class="disapprove-remarks">
                <strong>Remarks:</strong> {{ requestData.remarks }}
              </div>
            </q-banner>
          </div>

          <!-- 1. ACTIVITY DETAILS -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Activity Details</h2>
                <p class="block-sub">
                  {{
                    isReadonly
                      ? "Submitted information about this training or learning event."
                      : "Basic information about the proposed training or learning event."
                  }}
                </p>
              </div>
              <span v-if="requestData.created_at" class="date-requested-pill">
                Requested {{ requestData.created_at }}
              </span>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-7">
                <label class="field-label">
                  Activity / Training Title <span v-if="!isReadonly" class="req">*</span>
                </label>
                <q-input
                  v-model="initialForm.title"
                  outlined
                  dense
                  :readonly="isReadonly"
                  placeholder="—"
                  class="clean-input"
                  :class="{ 'readonly-input': isReadonly }"
                  :rules="isReadonly ? [] : [requiredText]"
                  hide-bottom-space
                />
              </div>

              <div class="col-12 col-md-5">
                <label class="field-label">
                  Venue <span v-if="!isReadonly" class="req">*</span>
                </label>
                <q-input
                  v-model="initialForm.venue"
                  outlined
                  dense
                  :readonly="isReadonly"
                  placeholder="—"
                  class="clean-input"
                  :class="{ 'readonly-input': isReadonly }"
                  :rules="isReadonly ? [] : [requiredText]"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="place" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">
                  Activity <span v-if="!isReadonly" class="req">*</span>
                </label>
                <q-input
                  v-if="isReadonly"
                  :model-value="initialForm.activity || '—'"
                  outlined
                  dense
                  readonly
                  class="clean-input readonly-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="category" size="17px" />
                  </template>
                </q-input>
                <q-select
                  v-else
                  v-model="initialForm.activity"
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
                <label class="field-label">
                  Mode <span v-if="!isReadonly" class="req">*</span>
                </label>
                <q-input
                  v-if="isReadonly"
                  :model-value="initialForm.mode || '—'"
                  outlined
                  dense
                  readonly
                  class="clean-input readonly-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="devices" size="17px" />
                  </template>
                </q-input>
                <q-select
                  v-else
                  v-model="initialForm.mode"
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
                  v-model="initialForm.fee"
                  outlined
                  dense
                  :readonly="isReadonly"
                  :placeholder="isReadonly ? '—' : 'e.g., Free or ₱2,500'"
                  class="clean-input"
                  :class="{ 'readonly-input': isReadonly }"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="payments" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-6">
                <label class="field-label">
                  Conductor <span v-if="!isReadonly" class="req">*</span>
                </label>
                <q-input
                  v-model="initialForm.conductor"
                  outlined
                  dense
                  :readonly="isReadonly"
                  :placeholder="isReadonly ? '—' : 'e.g., CHRMO or Training Provider'"
                  class="clean-input"
                  :class="{ 'readonly-input': isReadonly }"
                  :rules="isReadonly ? [] : [requiredText]"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="person" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-6">
                <label class="field-label">Source</label>
                <q-input
                  :model-value="requestData.source"
                  outlined
                  dense
                  readonly
                  class="clean-input readonly-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon :name="requestData.source === 'External' ? 'public' : 'business'" size="17px" />
                  </template>
                </q-input>
                <div class="source-classification">
                  {{ requestData.training_classification || trainingClassification }}
                </div>
              </div>
            </div>
          </section>

          <!-- 2. SCHEDULE DATES & TIME -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">
                  Schedule Dates &amp; Time <span v-if="!isReadonly" class="req">*</span>
                </h2>
                <p class="block-sub">
                  {{
                    isReadonly
                      ? "Submitted training dates with Time In and Time Out."
                      : "Add one row per training day with its Time In and Time Out."
                  }}
                </p>
              </div>

              <q-btn
                v-if="!isReadonly"
                outline
                dense
                no-caps
                icon="add"
                label="Add Date"
                class="btn-outline"
                @click="addScheduleRow"
              />
            </div>

            <div v-if="initialForm.schedules.length" class="schedule-list">
              <div
                v-for="(sched, index) in initialForm.schedules"
                :key="sched.id"
                class="schedule-row"
              >
                <div class="schedule-day">Day {{ index + 1 }}</div>

                <div class="schedule-fields">
                  <div class="schedule-field">
                    <label class="field-label">Date</label>
                    <q-input
                      v-if="isReadonly"
                      :model-value="sched.displayDate || sched.date || '—'"
                      outlined
                      dense
                      readonly
                      class="clean-input readonly-input"
                      hide-bottom-space
                    >
                      <template #prepend>
                        <q-icon name="event" size="17px" />
                      </template>
                    </q-input>
                    <q-input
                      v-else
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
                    <label class="field-label">Time In</label>
                    <q-input
                      v-if="isReadonly"
                      :model-value="sched.displayTimeIn || formatSqlTime(sched.timeIn) || '—'"
                      outlined
                      dense
                      readonly
                      class="clean-input readonly-input"
                      hide-bottom-space
                    >
                      <template #prepend>
                        <q-icon name="schedule" size="17px" />
                      </template>
                    </q-input>
                    <q-input
                      v-else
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
                    <label class="field-label">Time Out</label>
                    <q-input
                      v-if="isReadonly"
                      :model-value="sched.displayTimeOut || formatSqlTime(sched.timeOut) || '—'"
                      outlined
                      dense
                      readonly
                      class="clean-input readonly-input"
                      hide-bottom-space
                    >
                      <template #prepend>
                        <q-icon name="schedule" size="17px" />
                      </template>
                    </q-input>
                    <q-input
                      v-else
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
                  v-if="!isReadonly && initialForm.schedules.length > 1"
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
            <div v-else class="nomination-empty">No schedule dates submitted.</div>
          </section>

          <!-- 3. NOMINATED EMPLOYEES -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Nominated Employees</h2>
                <p class="block-sub">
                  {{
                    isReadonly
                      ? "Employees nominated for this event request."
                      : "Select employees from your office to nominate for this event request."
                  }}
                </p>
              </div>

              <q-btn
                v-if="!isReadonly"
                outline
                dense
                no-caps
                icon="person_add"
                label="Nominate Employees"
                class="btn-outline"
                @click="openNominationDialog"
              />
            </div>

            <div v-if="nominatedEmployeesList.length" class="nominated-table-wrap">
              <q-table
                flat
                bordered
                :rows="nominatedEmployeesList"
                :columns="nominatedSummaryColumns"
                row-key="control_no"
                :rows-per-page-options="[5, 10, 25]"
                class="nomination-table"
              >
                <template #body-cell-nominate_status="props">
                  <q-td :props="props">
                    <q-badge
                      :color="nominationStatusColor(props.row.nominate_status)"
                      :label="statusLabel(props.row.nominate_status)"
                    />
                  </q-td>
                </template>

                <template #body-cell-action="props">
                  <q-td :props="props">
                    <q-btn
                      flat
                      dense
                      no-caps
                      color="positive"
                      icon="visibility"
                      label="View"
                      size="sm"
                      @click="openNomineeDetail(props.row)"
                    >
                      <q-tooltip>View reason &amp; nomination remarks</q-tooltip>
                    </q-btn>
                  </q-td>
                </template>
              </q-table>
            </div>

            <div v-else class="nomination-empty">
              <q-icon name="groups" size="22px" />
              <span v-if="isReadonly">No employees nominated for this event request.</span>
              <span v-else>No employees nominated yet. Click <strong>Nominate Employees</strong> to add nominees.</span>
            </div>
          </section>

          <!-- 4. REQUIRED DOCUMENTS -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">
                  {{ isDisapproved ? "Re-upload Initial Documents" : "Initial Requirements" }}
                </h2>
                <p class="block-sub">
                  {{
                    isDisapproved
                      ? "Upload replacement files for your revised submission."
                      : "Initial documents attached to this training request."
                  }}
                </p>
              </div>
              <span class="progress-text" :class="{ 'is-complete': attachedCount === initialDocs.length }">
                {{ attachedCount }} / {{ initialDocs.length }} attached
              </span>
            </div>

            <div class="doc-progress-track" aria-hidden="true">
              <div
                class="doc-progress-fill"
                :style="{ width: (initialDocs.length ? (attachedCount / initialDocs.length) * 100 : 0) + '%' }"
              />
            </div>

            <div v-for="group in initialGroups" :key="group.title" class="doc-group">
              <div class="doc-group-head">
                <h3 class="doc-group-title">{{ group.title }}</h3>
                <p v-if="group.subtitle" class="doc-group-sub">{{ group.subtitle }}</p>
              </div>

              <div class="doc-grid">
                <div
                  v-for="doc in group.docs"
                  :key="doc.key"
                  class="doc-item"
                  :class="{ 'is-done': isDocComplete(doc) }"
                >
                  <div class="doc-item-top">
                    <span class="doc-num" :class="{ 'is-done': isDocComplete(doc) }">
                      <q-icon v-if="isDocComplete(doc)" name="check" size="14px" />
                      <span v-else>{{ doc.number }}</span>
                    </span>

                    <div class="doc-item-copy">
                      <div class="doc-label">
                        {{ doc.label }} <span v-if="!isReadonly" class="req">*</span>
                      </div>
                      <div class="doc-meta">
                        <span>{{ doc.formats || "PDF, JPG, PNG" }}</span>
                        <span v-if="doc.hint"> — {{ doc.hint }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- READONLY DOCUMENT ROW (Pending / Approved) -->
                  <div v-if="isReadonly" class="doc-readonly-bar">
                    <span class="doc-filename">
                      {{ getSubmittedFileName(doc.key) || "Not attached" }}
                    </span>
                    <q-btn
                      v-if="hasSubmittedDoc(doc.key)"
                      outline
                      dense
                      no-caps
                      icon="visibility"
                      label="View"
                      class="btn-outline btn-doc-view"
                      :loading="viewingDocKey === doc.key"
                      @click="viewDocument(doc.key)"
                    />
                  </div>

                  <!-- EDITABLE FILE INPUT (Disapproved) -->
                  <template v-else>
                    <div v-if="hasSubmittedDoc(doc.key)" class="doc-prev-row">
                      <span class="doc-meta">Previous: {{ getSubmittedFileName(doc.key) }}</span>
                      <q-btn
                        flat
                        dense
                        no-caps
                        color="positive"
                        icon="visibility"
                        label="View"
                        size="sm"
                        :loading="viewingDocKey === doc.key"
                        @click="viewDocument(doc.key)"
                      />
                    </div>
                    <q-file
                      v-model="initialForm.files[doc.key]"
                      outlined
                      dense
                      clearable
                      :accept="doc.accept || FILE_TYPES"
                      placeholder="Choose replacement file"
                      class="clean-input doc-file-input"
                      :rules="[(v) => isFilled(doc, v) || 'Required']"
                      hide-bottom-space
                    >
                      <template #prepend>
                        <q-icon name="upload_file" size="17px" />
                      </template>
                    </q-file>
                  </template>
                </div>
              </div>
            </div>
          </section>

          <!-- FORM FOOTER -->
          <div class="form-footer">
            <div class="footer-status">
              <q-icon
                :name="statusIcon(requestData.status)"
                size="16px"
                :class="isApproved ? 'status-icon-ok' : 'status-icon-muted'"
              />
              <span>
                {{
                  isDisapproved
                    ? "Revise details and click Resubmit Initial to send back for review."
                    : isApproved
                      ? "This request has been approved. You may now submit follow-up requirements."
                      : "This request is pending HR review and is currently read-only."
                }}
              </span>
            </div>

            <div class="footer-actions">
              <q-btn flat no-caps label="Back" class="btn-ghost" @click="goBack" />
              <q-btn
                v-if="isDisapproved"
                unelevated
                no-caps
                icon="send"
                label="Resubmit Initial"
                type="submit"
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
              {{
                isApproved
                  ? `Submit after the event (${followDocs.length} documents)`
                  : `Locked while status is ${statusLabel(requestData.status)}`
              }}
            </p>
          </div>

          <div class="rail-notice" :class="{ 'rail-notice--locked': !isApproved }">
            <q-icon
              :name="isApproved ? 'info_outline' : 'lock'"
              size="17px"
              class="rail-notice-icon"
            />
            <p>
              {{
                isApproved
                  ? "Upload these remaining documents after the event to complete your records."
                  : "Follow-up document submission will unlock once HR approves this request."
              }}
            </p>
          </div>

          <ol class="followup-ledger">
            <li v-for="(item, idx) in followDocs" :key="item.key" class="followup-row">
              <span class="followup-num" :class="{ 'is-done': hasSubmittedFollowDoc(item.key) }">
                <q-icon v-if="hasSubmittedFollowDoc(item.key)" name="check" size="13px" />
                <span v-else>{{ initialDocs.length + idx + 1 }}</span>
              </span>
              <div class="followup-copy">
                <div class="followup-label-row">
                  <div class="followup-label">{{ item.label }}</div>
                  <q-btn
                    v-if="hasSubmittedFollowDoc(item.key)"
                    flat
                    dense
                    no-caps
                    color="positive"
                    icon="visibility"
                    label="View"
                    size="xs"
                    :loading="viewingDocKey === item.key"
                    @click="viewDocument(item.key)"
                  />
                </div>
                <div class="followup-formats">{{ item.formats }}</div>

                <q-file
                  v-if="isApproved"
                  v-model="followForm[item.key]"
                  outlined
                  dense
                  clearable
                  :multiple="item.multiple"
                  :append="item.multiple"
                  :use-chips="item.multiple"
                  :accept="item.accept"
                  placeholder="Browse file"
                  class="clean-input q-mt-xs"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="upload_file" size="16px" />
                  </template>
                </q-file>
              </div>
            </li>
          </ol>

          <div v-if="isApproved" class="rail-actions">
            <q-btn
              unelevated
              no-caps
              icon="save"
              label="Submit Follow-up"
              class="btn-primary full-width"
              @click="saveFollowUp"
            />
          </div>

          <div class="rail-summary">
            <div class="rail-stat">
              <span class="rail-stat-label">Initial submission</span>
              <strong class="rail-stat-val">{{ initialDocs.length }} docs</strong>
            </div>
            <div class="rail-stat-divider" />
            <div class="rail-stat">
              <span class="rail-stat-label">Follow-up</span>
              <strong class="rail-stat-val">{{ followDocs.length }} docs</strong>
            </div>
          </div>
        </aside>
      </q-form>
    </div>

    <!-- =====================================================
         NOMINATION DIALOG — 3 STEPS (Saves directly to API)
    ====================================================== -->
    <q-dialog v-model="showNominationDialog" persistent>
      <q-card class="nomination-dialog">
        <q-card-section class="nomination-dialog-header">
          <div class="block-title">Nominate Employees</div>
          <div class="block-sub">{{ requestData.title || "Event Request" }}</div>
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
                @click="submitNomination"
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

    <!-- NOMINATED EMPLOYEE REASON & REMARKS DIALOG -->
    <q-dialog v-model="showNomineeDetailDialog">
      <q-card class="nominee-detail-dialog">
        <q-card-section class="nomination-dialog-header row items-start justify-between no-wrap">
          <div>
            <div class="block-title">{{ selectedNomineeDetail?.full_name || "Employee Details" }}</div>
            <div class="block-sub">
              {{ selectedNomineeDetail?.designation || "—" }}
            </div>
          </div>
          <q-chip
            v-if="selectedNomineeDetail"
            dense
            :color="statusChipColor(selectedNomineeDetail.nominate_status)"
            :text-color="statusTextColor(selectedNomineeDetail.nominate_status)"
            class="status-chip text-weight-bold"
          >
            <q-icon :name="statusIcon(selectedNomineeDetail.nominate_status)" size="14px" class="q-mr-xs" />
            {{ statusLabel(selectedNomineeDetail.nominate_status) }}
          </q-chip>
        </q-card-section>

        <q-separator />

        <q-card-section class="q-gutter-md">
          <div class="record-meta-grid">
            <div class="record-meta-item">
              <span class="field-label">Control No.</span>
              <strong>{{ selectedNomineeDetail?.control_no || "—" }}</strong>
            </div>
            <div class="record-meta-item">
              <span class="field-label">Employment Status</span>
              <strong>{{ selectedNomineeDetail?.status || "—" }}</strong>
            </div>
            <div class="record-meta-item">
              <span class="field-label">Salary Grade</span>
              <strong>{{ selectedNomineeDetail?.sg || "—" }}</strong>
            </div>
          </div>

          <div class="nominee-note-box">
            <span class="field-label">Nomination Reason</span>
            <p class="nominee-note-text">
              {{ selectedNomineeDetail?.nominate_reason || "No reason provided." }}
            </p>
          </div>

          <div class="nominee-note-box">
            <span class="field-label">Nomination Remarks</span>
            <p
              class="nominee-note-text"
              :class="{ 'nominee-note-muted': !selectedNomineeDetail?.nomination_remarks }"
            >
              {{ selectedNomineeDetail?.nomination_remarks || "No remarks yet." }}
            </p>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="nomination-dialog-actions">
          <q-btn unelevated no-caps label="Close" class="btn-primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, computed, onMounted, reactive, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import Swal from "sweetalert2";
import { useOfficeEventRequestStore } from "src/stores/office/event/eventRequestStore";
import { useEmployeeStore } from "src/stores/office/event/employeeStore";

const BANNER_IMAGE = "/image/background-request-event.jpeg";
const LIST_ROUTE = { name: "office-event-requests" };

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
const TRAINING_CLASSIFICATIONS = {
  "In-house": "In-House Training/Seminar/Orientation conducted by Concerned Offices",
  External: "External Training/Seminar/Orientation through Concerned Offices",
};

const FILE_TYPES = ".pdf,.jpg,.jpeg,.png";
const OFFICE_TYPES = ".pdf,.doc,.docx";
const PRESENTATION_TYPES = ".pdf,.ppt,.pptx";
const FOLLOW_FILE_TYPES = ".pdf,.doc,.docx,image/jpeg,image/png";

const PROFILE = {
  key: "speaker_profile",
  label: "Speaker's / Trainer's / Service Provider's Profile",
  formats: "PDF, JPG, PNG",
  accept: FILE_TYPES,
};

const INITIAL_GROUPS = {
  External: [
    {
      code: "SECTION 01",
      title: "Provider Documents",
      docs: [
        {
          key: "invitation",
          label: "Invitation/Communication/Correspondence from the Training Provider",
          formats: "PDF, JPG, PNG",
          accept: FILE_TYPES,
        },
        { key: "program_copy", label: "Program Copy", formats: "PDF, JPG, PNG", accept: FILE_TYPES },
        PROFILE,
      ],
    },
  ],
  "In-house": [
    {
      code: "SECTION 01",
      title: "Activity Design & Program",
      docs: [
        { key: "activity_design", label: "Activity Design (Photocopy)", formats: "PDF, JPG, PNG", accept: FILE_TYPES },
        { key: "memo", label: "Memo / Communication (Photocopy)", formats: "PDF, JPG, PNG", accept: FILE_TYPES },
        { key: "program_copy", label: "Program Copy", formats: "PDF, JPG, PNG", accept: FILE_TYPES },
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
      subtitle:
        "10 multiple-choice questions for the Pre-Test and Post-Test. Each question must have four answer choices (A, B, C, and D). Include a separate answer key for each test.",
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
    followFile("nomination_form", "Nomination Form"),
    followFile("acknowledgement_receipt", "Acknowledgement Receipt (from PDC)"),
    followFile("nomination_slip", "Nomination Slip (from PDC)"),
    followFile("travel_order", "Approved Travel Order / Permission to Leave Official Station (Copy)"),
    followFile("attendance", "Online/Onsite Attendance Registration Form"),
    EVALUATION,
    DOCUMENTATION,
    followFile("certificate_of_attendance", "Certificate of Attendance/Completion from the Training Provider"),
  ],
  "In-house": [
    {
      key: "participants",
      label: "List of Nominated Participants",
      formats: "PDF, DOC, DOCX, JPG, PNG",
      accept: FOLLOW_FILE_TYPES,
    },
    EVALUATION,
    {
      key: "attendance",
      label: "Actual Attendance (Photocopy)",
      formats: "PDF, DOC, DOCX, JPG, PNG",
      accept: FOLLOW_FILE_TYPES,
    },
    DOCUMENTATION,
    {
      key: "report",
      label: "Post Activity Report",
      hint: "To be accomplished by the concerned office; submit the hard copy to CHRMO",
      formats: "PDF, DOC, DOCX",
      accept: OFFICE_TYPES,
    },
  ],
};

const requiredText = (v) => !!v?.trim() || "Required";
const validTimeOut = (timeIn, timeOut) => {
  if (!timeIn || !timeOut) return true;
  return timeOut > timeIn || "Must be after Time In";
};
const isFilled = (doc, value) =>
  doc.multiple ? (value?.length || 0) >= (doc.min || 1) : !!value;

const createScheduleRow = (date = "", timeIn = "", timeOut = "", displayDate = "", displayTimeIn = "", displayTimeOut = "") => ({
  id: Date.now() + Math.random(),
  date,
  timeIn,
  timeOut,
  displayDate,
  displayTimeIn,
  displayTimeOut,
});

const parseDateToYmd = (dateStr) => {
  if (!dateStr) return "";
  const str = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
};

const parseTimeToHHmm = (timeStr) => {
  if (!timeStr) return "";
  const str = String(timeStr).trim();
  const ampm = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampm) {
    let h = parseInt(ampm[1], 10);
    const m = ampm[2];
    const p = ampm[3].toUpperCase();
    if (p === "PM" && h < 12) h += 12;
    if (p === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m}`;
  }
  const match = str.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return "";
  return `${match[1].padStart(2, "0")}:${match[2]}`;
};

const formatSqlTime = (timeStr) => {
  if (!timeStr) return "";
  const str = String(timeStr).trim();
  if (/(AM|PM)$/i.test(str)) return str;
  const match = str.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return str;
  const hourNum = parseInt(match[1], 10);
  const minute = match[2];
  const period = hourNum >= 12 ? "PM" : "AM";
  const hour12 = hourNum % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
};

const mapSchedulesToRows = (schedules) => {
  if (!Array.isArray(schedules) || !schedules.length) {
    return [];
  }
  return schedules.map((s) =>
    createScheduleRow(
      parseDateToYmd(s.schedule_date || s.date),
      parseTimeToHHmm(s.time_in || s.timeIn),
      parseTimeToHHmm(s.time_out || s.timeOut),
      s.schedule_date || s.date || "",
      formatSqlTime(s.time_in || s.timeIn),
      formatSqlTime(s.time_out || s.timeOut)
    )
  );
};

const normalizeStatus = (status) => {
  const normalized = (status || "").toLowerCase().trim();
  if (normalized === "approved" || normalized === "approve") return "approved";
  if (normalized === "disapproved" || normalized === "disapprove") return "disapproved";
  return "pending";
};

const formatSourceLabel = (source) => {
  const normalized = (source || "").toLowerCase().trim();
  if (normalized === "in-house" || normalized === "inhouse" || normalized === "internal") {
    return "In-house";
  }
  if (normalized === "external") return "External";
  return source || "External";
};

const statusLabel = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "Approved";
  if (normalized === "disapproved") return "Disapproved";
  return "Pending";
};

const statusChipColor = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "green-1";
  if (normalized === "disapproved") return "red-1";
  return "orange-1";
};

const statusTextColor = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "green-9";
  if (normalized === "disapproved") return "red-9";
  return "orange-9";
};

const statusIcon = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "verified";
  if (normalized === "disapproved") return "cancel";
  return "schedule";
};

const nominationStatusColor = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "green";
  if (normalized === "disapproved") return "red";
  return "orange";
};

// Extract document map from event_external_request / event_inhouse_request / event_internal_request
const extractSubmittedDocs = (item) => {
  if (!item || typeof item !== "object") return {};
  return {
    ...(item.files || {}),
    ...(item.event_external_request || {}),
    ...(item.event_inhouse_request || {}),
    ...(item.event_internal_request || {}),
  };
};

export default defineComponent({
  name: "EventRequestDetailsPage",

  props: {
    officeView: {
      type: Boolean,
      default: false,
    },
  },

  setup() {
    const route = useRoute();
    const router = useRouter();
    const $q = useQuasar();
    const eventRequestStore = useOfficeEventRequestStore();
    const employeeStore = useEmployeeStore();

    const loading = computed(() => eventRequestStore.viewLoading);
    const loadError = ref("");
    const viewingDocKey = ref(null);

    const mapApiItem = (item) => {
      const normalizedSource = formatSourceLabel(item.training_source || item.source);
      const conductor =
        item.conductor ??
        (item.training_source && item.source && item.source !== normalizedSource ? item.source : "");
      return {
        ...item,
        title: item.title || "",
        venue: item.venue || "",
        activity: item.activity || "",
        mode: item.mode || "",
        fee: item.fee || "",
        conductor: conductor || "",
        source: normalizedSource,
        training_classification:
          item.training_classification || TRAINING_CLASSIFICATIONS[normalizedSource] || "",
        status: normalizeStatus(item.status),
        remarks: item.remarks || "",
        submittedDocs: extractSubmittedDocs(item),
        followUp: item.followUp || {},
      };
    };

    const requestData = ref({
      id: route.query.id || null,
      office_name: "",
      title: "",
      venue: "",
      activity: "",
      mode: "",
      fee: "",
      conductor: "",
      source: "External",
      training_classification: TRAINING_CLASSIFICATIONS.External,
      status: "pending",
      created_at: "",
      remarks: "",
      event_schedule_request: [],
      submittedDocs: {},
      followUp: {},
    });

    const followForm = ref({});
    const filteredActivityOptions = ref([...ACTIVITY_OPTIONS]);

    const initialForm = ref({
      title: "",
      venue: "",
      activity: "",
      mode: "",
      fee: "",
      conductor: "",
      schedules: [],
      files: {},
    });

    const isApproved = computed(() => normalizeStatus(requestData.value.status) === "approved");
    const isDisapproved = computed(() => normalizeStatus(requestData.value.status) === "disapproved");
    const isReadonly = computed(() => !isDisapproved.value);

    const trainingClassification = computed(
      () => TRAINING_CLASSIFICATIONS[requestData.value.source] || ""
    );

    const initialGroups = computed(() => {
      let counter = 1;
      return (INITIAL_GROUPS[requestData.value.source] || []).map((group) => ({
        ...group,
        docs: group.docs.map((doc) => ({ ...doc, number: counter++ })),
      }));
    });
    const initialDocs = computed(() => initialGroups.value.flatMap((group) => group.docs));
    const followDocs = computed(() => FOLLOW_DOCS[requestData.value.source] || []);

    function hasSubmittedDoc(key) {
      return Boolean(requestData.value.submittedDocs?.[key]);
    }

    function hasSubmittedFollowDoc(key) {
      return Boolean(requestData.value.submittedDocs?.[key]);
    }

    function getSubmittedFileName(key) {
      const val = requestData.value.submittedDocs?.[key];
      if (!val) return "";
      if (typeof val === "string") return val.split("/").pop() || "Submitted";
      return val.original_name || val.file_name || val.name || "Submitted";
    }

    function isDocComplete(doc) {
      if (isReadonly.value) {
        return hasSubmittedDoc(doc.key);
      }
      return isFilled(doc, initialForm.value.files[doc.key]);
    }

    const attachedCount = computed(
      () => initialDocs.value.filter((doc) => isDocComplete(doc)).length
    );

    async function viewDocument(docKey) {
      const id = requestData.value?.id ?? route.query.id;
      if (!id || !docKey) return;

      viewingDocKey.value = docKey;
      try {
        const result = await eventRequestStore.viewOfficeEventRequestDocument(id, docKey);
        if (!result.success) {
          $q.notify({
            type: "negative",
            message: result.message || "Failed to open document.",
            position: "top-right",
          });
        }
      } finally {
        viewingDocKey.value = null;
      }
    }

    async function loadRequestDetails() {
      const targetId = route.query.id;
      loadError.value = "";

      if (!targetId) {
        loadError.value = "No event request selected.";
        return;
      }

      const result = await eventRequestStore.fetchOfficeEventRequestById(targetId);
      if (result.success && result.data) {
        const mapped = mapApiItem(result.data);
        requestData.value = mapped;
        initialForm.value.title = mapped.title;
        initialForm.value.venue = mapped.venue;
        initialForm.value.activity = mapped.activity;
        initialForm.value.mode = mapped.mode;
        initialForm.value.fee = mapped.fee;
        initialForm.value.conductor = mapped.conductor;
        initialForm.value.schedules = mapSchedulesToRows(mapped.event_schedule_request);
        if (!initialForm.value.schedules.length && isDisapproved.value) {
          initialForm.value.schedules = [createScheduleRow()];
        }
      } else {
        loadError.value = result.message || "Failed to load event request details.";
        $q.notify({
          type: "negative",
          message: loadError.value,
          position: "top-right",
        });
      }
    }

    onMounted(loadRequestDetails);
    watch(() => route.query.id, loadRequestDetails);

    // =====================================================
    // ACTIVITY & SCHEDULE HELPERS (for Disapproved resubmit)
    // =====================================================
    function filterActivity(val, update) {
      update(() => {
        const needle = (val || "").toLowerCase().trim();
        filteredActivityOptions.value = needle
          ? ACTIVITY_OPTIONS.filter((opt) => opt.toLowerCase().includes(needle))
          : [...ACTIVITY_OPTIONS];
      });
    }

    function onActivityInput(val) {
      initialForm.value.activity = val;
    }

    function addScheduleRow() {
      initialForm.value.schedules.push(createScheduleRow());
    }

    function removeScheduleRow(index) {
      if (initialForm.value.schedules.length > 1) {
        initialForm.value.schedules.splice(index, 1);
      }
    }

    function uniqueScheduleDate(dateVal, currentIndex) {
      if (!dateVal) return true;
      const isDuplicate = initialForm.value.schedules.some(
        (sched, idx) => idx !== currentIndex && sched.date === dateVal
      );
      return !isDuplicate || "Date must be unique";
    }

    // =====================================================
    // NOMINATE EMPLOYEES — 3-step flow (saves directly to API)
    // =====================================================
    const localNominatedEmployees = ref([]);
    const showNominationDialog = ref(false);
    const nominationStep = ref(1);
    const employeeSearch = ref("");
    const selectedNominees = ref([]);
    const nominationReasons = reactive({});
    const checkingControlNo = ref(null);
    const showEmployeeRecordDialog = ref(false);
    const viewedEmployee = ref(null);
    const showNomineeDetailDialog = ref(false);
    const selectedNomineeDetail = ref(null);

    function openNomineeDetail(nominee) {
      selectedNomineeDetail.value = nominee;
      showNomineeDetailDialog.value = true;
    }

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
      {
        name: "nominate_reason",
        label: "RELEVANCE OF THE TRAINING TO THE NATURE OF WORK",
        field: "nominate_reason",
        align: "left",
      },
    ];

    const confirmationColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "left" },
      {
        name: "nominate_reason",
        label: "RELEVANCE OF THE TRAINING TO THE NATURE OF WORK",
        field: "nominate_reason",
        align: "left",
      },
    ];

    const nominatedSummaryColumns = [
      { name: "control_no", label: "Control No.", field: "control_no", align: "left" },
      { name: "full_name", label: "Name", field: "full_name", align: "left" },
      { name: "designation", label: "Position", field: "designation", align: "left" },
      { name: "status", label: "Status", field: "status", align: "center" },
      { name: "sg", label: "SG", field: "sg", align: "center" },
      { name: "nominate_status", label: "Nomination", field: "nominate_status", align: "center" },
      { name: "action", label: "Action", field: "action", align: "center" },
    ];

    const trainingColumns = [
      { name: "training", label: "Training", field: "training", align: "left" },
      { name: "DateFrom", label: "Date From", field: "DateFrom", align: "left" },
      { name: "DateTo", label: "Date To", field: "DateTo", align: "left" },
      { name: "NumHours", label: "Hours", field: "NumHours", align: "left" },
      { name: "Conductor", label: "Conducted By", field: "Conductor", align: "left" },
      { name: "Type", label: "Type", field: "Type", align: "left" },
    ];

    const nominatedEmployeesList = computed(() => {
      const fromApi =
        requestData.value.event_nominated_request ||
        requestData.value.event_nominated_employee ||
        requestData.value.nominated_employees ||
        requestData.value.employees ||
        [];
      const combined =
        Array.isArray(fromApi) && fromApi.length ? fromApi : localNominatedEmployees.value;
      return combined.map((emp) => ({
        id: emp.id,
        control_no: emp.control_no || emp.ControlNo || "—",
        full_name: emp.full_name || emp.name4 || emp.name || "—",
        designation: emp.designation || emp.Designation || emp.position || "—",
        office: emp.office || "",
        status: emp.status || emp.Status || "—",
        sg: emp.sg || emp.Grades || "—",
        nominate_status: emp.nominate_status || "Pending",
        nominate_reason: emp.nominate_reason || "",
        nomination_remarks: emp.nomination_remarks || "",
      }));
    });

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
      (requestData.value.event_schedule_request || [])
        .map((s) => parseDateToYmd(s.schedule_date))
        .filter(Boolean)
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
      resetNominationDialog();
      showNominationDialog.value = true;
      await employeeStore.fetchEmployeeListNomination(requestData.value.title || "");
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

    async function submitNomination() {
      const eventRequestId = requestData.value?.id ?? route.query.id;
      if (!eventRequestId) {
        $q.notify({
          type: "negative",
          position: "top-right",
          message: "Missing event request ID.",
        });
        return;
      }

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

      const payload = {
        employee: selectedNominees.value.map((emp) => ({
          event_request_id: Number(eventRequestId),
          control_no: String(emp.ControlNo),
          nominate_reason: nominationReasons[emp.ControlNo].trim(),
        })),
      };

      const result = await eventRequestStore.nominateOfficeEventRequestEmployees(payload);

      if (result.success) {
        localNominatedEmployees.value = [
          ...localNominatedEmployees.value,
          ...selectedNominees.value.map((emp) => ({
            control_no: emp.ControlNo,
            full_name: emp.name4 || emp.name,
            designation: emp.Designation || emp.position,
            status: emp.Status || emp.status,
            nominate_reason: nominationReasons[emp.ControlNo].trim(),
          })),
        ];

        $q.notify({
          type: "positive",
          position: "top-right",
          message: result.message || "Employees nominated successfully.",
        });
        showNominationDialog.value = false;
        resetNominationDialog();
        await loadRequestDetails();
      } else {
        $q.notify({
          type: "negative",
          position: "top-right",
          message: result.message || "Failed to nominate employees.",
        });
      }
    }

    watch(selectedNominees, (newVal) => {
      const validControlNos = new Set(newVal.map((e) => e.ControlNo));
      Object.keys(nominationReasons).forEach((k) => {
        if (!validControlNos.has(k)) delete nominationReasons[k];
      });
    });

    function resubmitInitial() {
      if (!isDisapproved.value) return;
      $q.notify({
        type: "info",
        message: "Resubmit API is not yet connected.",
        position: "top-right",
      });
    }

    function saveFollowUp() {
      if (!isApproved.value) return;
      $q.notify({
        type: "info",
        message: "Follow-up upload API is not yet connected.",
        position: "top-right",
      });
    }

    function goBack() {
      router.push(LIST_ROUTE);
    }

    return {
      BANNER_IMAGE,
      FILE_TYPES,
      MODE_OPTIONS,
      loading,
      loadError,
      viewingDocKey,
      filteredActivityOptions,
      filterActivity,
      onActivityInput,
      addScheduleRow,
      removeScheduleRow,
      uniqueScheduleDate,
      validTimeOut,
      formatSqlTime,
      trainingClassification,
      requiredText,
      requestData,
      initialForm,
      followForm,
      isApproved,
      isDisapproved,
      isReadonly,
      initialGroups,
      initialDocs,
      followDocs,
      attachedCount,
      hasSubmittedDoc,
      hasSubmittedFollowDoc,
      getSubmittedFileName,
      isDocComplete,
      isFilled,
      viewDocument,
      statusLabel,
      statusChipColor,
      statusTextColor,
      statusIcon,
      nominationStatusColor,
      resubmitInitial,
      saveFollowUp,
      goBack,
      eventRequestStore,
      employeeStore,
      nominatedEmployeesList,
      showNominationDialog,
      nominationStep,
      employeeSearch,
      selectedNominees,
      nominationReasons,
      checkingControlNo,
      showEmployeeRecordDialog,
      viewedEmployee,
      showNomineeDetailDialog,
      selectedNomineeDetail,
      openNomineeDetail,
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
      submitNomination,
    };
  },
});
</script>

<style scoped>
/* =========================================================
   DESIGN TOKENS & PAGE SHELL (Aligned with EventCreateRequestPage)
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

.state-card {
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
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

.masthead-badges {
  display: flex;
  align-items: center;
  gap: 8px;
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

.status-chip {
  margin: 0;
  padding: 4px 10px;
  font-size: 11.5px;
  border-radius: 999px;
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
  max-width: 72ch;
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

.form-surface {
  min-width: 0;
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  overflow: hidden;
}

.disapproved-banner-wrap {
  padding: 18px 24px 0;
}

.disapprove-remarks {
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid rgba(198, 40, 40, 0.2);
  word-break: break-word;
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

.date-requested-pill {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--ink-muted);
  background: var(--surface-subtle);
  border: 1px solid var(--border-hairline);
  padding: 4px 10px;
  border-radius: 999px;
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

.readonly-input :deep(.q-field__control) {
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
}

.remove-date-btn:hover {
  color: #b42318;
  background: #fceaea;
}

/* =========================================================
   NOMINATED EMPLOYEES & DIALOG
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

.nominee-detail-dialog {
  width: 560px;
  max-width: 92vw;
  border: 1px solid #dfe6ec;
  border-radius: 14px;
  color: #0f2433;
}

.nominee-note-box {
  padding: 12px 14px;
  border: 1px solid #dfe6ec;
  border-radius: 10px;
  background: #f8fafb;
}

.nominee-note-text {
  margin: 4px 0 0;
  color: #0f2433;
  font-size: 13px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.nominee-note-muted {
  color: #647a89;
  font-style: italic;
}

/* =========================================================
   REQUIRED DOCUMENTS
========================================================= */
.progress-text {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-secondary);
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

.doc-readonly-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 10px;
  border: 1px solid var(--border-hairline);
  border-radius: 8px;
  background: #ffffff;
}

.doc-filename {
  font-size: 11.5px;
  color: var(--ink-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.doc-prev-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.btn-doc-view {
  flex-shrink: 0;
  font-size: 11.5px;
  padding: 2px 10px;
}

/* =========================================================
   FORM FOOTER & BUTTONS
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

.rail-notice--locked {
  background: #fff4e5;
  color: #8a4b08;
}

.rail-notice p {
  margin: 0;
}

.rail-notice-icon {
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
  height: 22px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--ink-muted);
  font-size: 12px;
  font-weight: 700;
}

.followup-num.is-done {
  background: var(--brand-emerald);
  color: #ffffff;
}

.followup-copy {
  min-width: 0;
  flex: 1;
}

.followup-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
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

.rail-actions {
  padding: 12px 16px 16px;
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

  .form-footer {
    padding: 14px 16px;
  }

  .footer-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
