<template>
  <q-page class="event-page">
    <div class="page-shell">
      <!-- =====================================================
           MASTHEAD
      ====================================================== -->
      <header class="masthead">
        <div class="masthead-body">
          <div class="masthead-top">
            <button type="button" class="back-link" @click="$router.back()">
              <q-icon name="arrow_back" size="16px" />
              <span>Back to events</span>
            </button>

            <div class="masthead-badges">
              <span v-if="!loading && schedule.mode_name" class="source-badge source-neutral">
                <q-icon name="devices" size="14px" />
                <span>{{ schedule.mode_name }}</span>
              </span>

              <span
                v-if="!loading && schedule.computedStatus"
                class="pill pill-status"
                :class="'status-' + String(schedule.computedStatus).toLowerCase()"
              >
                {{ schedule.computedStatus }}
              </span>
            </div>
          </div>

          <div class="masthead-main">
            <div>
              <h1 class="page-title">{{ eventInfo.title_name || "Event Schedule Details" }}</h1>
              <p class="page-subtitle">
                Review event details, schedule dates, HRM-suggested employees, and manage your office nominations.
              </p>
            </div>

            <div
              v-if="!loading && attendeeLimit !== null"
              class="readiness-pill"
              :class="{
                'is-complete': slotsState === 'ok',
                'is-low': slotsState === 'low',
                'is-full': slotsState === 'full',
              }"
            >
              <q-icon
                :name="slotsFull ? 'block' : slotsState === 'low' ? 'warning' : 'check_circle'"
                size="16px"
              />
              <span>{{ activeNominationCount }} / {{ attendeeLimit }} slots · {{ remainingSlots }} left</span>
            </div>
          </div>
        </div>
      </header>

      <!-- =====================================================
           LOADING / ERROR
      ====================================================== -->
      <LoadingState v-if="loading" message="Loading schedule details..." full-page />
      <q-banner v-else-if="errorMessage" dense rounded class="bg-red-1 text-red-9">
        <template #avatar>
          <q-icon name="error_outline" color="red-8" />
        </template>
        {{ errorMessage }}
      </q-banner>

      <div v-else class="details-col">
        <!-- =====================================================
             1. SLOT SUMMARY STRIP
        ====================================================== -->
        <section class="stat-grid">
          <div class="stat-card">
            <div class="stat-icon tone-blue">
              <q-icon name="event_seat" size="20px" />
            </div>
            <div>
              <div class="stat-value">{{ attendeeLimit === null ? "∞" : attendeeLimit }}</div>
              <div class="stat-label">{{ attendeeLimit === null ? "No slot limit" : "Slot limit" }}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon tone-green">
              <q-icon name="how_to_reg" size="20px" />
            </div>
            <div>
              <div class="stat-value">{{ activeNominationCount }}</div>
              <div class="stat-label">Nominated (Pending + Approved)</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon" :class="slotsTone">
              <q-icon :name="slotsFull ? 'block' : slotsState === 'low' ? 'warning' : 'check_circle'" size="20px" />
            </div>
            <div>
              <div class="stat-value">{{ attendeeLimit === null ? "∞" : remainingSlots }}</div>
              <div class="stat-label">{{ slotsFull ? "No slots left" : "Slots available" }}</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon tone-amber">
              <q-icon name="groups" size="20px" />
            </div>
            <div>
              <div class="stat-value">{{ employeeTags.length }}</div>
              <div class="stat-label">Suggested by HRM</div>
            </div>
          </div>
        </section>

        <!-- =====================================================
             2. TWO-COLUMN WORKSPACE: MAIN SURFACE + NOMINATION FORM RAIL
        ====================================================== -->
        <div class="workspace-grid">
          <div class="surface-card">
          <!-- ACTIVITY DETAILS -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Activity Details</h2>
                <p class="block-sub">Information about this training or learning event.</p>
              </div>
              <span
                v-if="schedule.computedStatus"
                class="pill pill-status"
                :class="'status-' + String(schedule.computedStatus).toLowerCase()"
              >
                {{ schedule.computedStatus }}
              </span>
            </div>

            <div class="row q-col-gutter-md">
              <div class="col-12 col-md-7">
                <label class="field-label">Activity / Training Title</label>
                <q-input
                  :model-value="show(eventInfo.title_name)"
                  outlined
                  dense
                  readonly
                  type="textarea"
                  autogrow
                  class="clean-input readonly-input readonly-multiline"
                  hide-bottom-space
                />
              </div>

              <div class="col-12 col-md-5">
                <label class="field-label">Venue</label>
                <q-input
                  :model-value="show(schedule.venue_name)"
                  outlined
                  dense
                  readonly
                  type="textarea"
                  autogrow
                  class="clean-input readonly-input readonly-multiline"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="place" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-3">
                <label class="field-label">Type</label>
                <q-input
                  :model-value="show(schedule.type_name)"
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
              </div>

              <div class="col-12 col-sm-3">
                <label class="field-label">Category</label>
                <q-input
                  :model-value="show(schedule.category_name)"
                  outlined
                  dense
                  readonly
                  class="clean-input readonly-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="label" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-3">
                <label class="field-label">Mode</label>
                <q-input
                  :model-value="show(schedule.mode_name)"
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
              </div>

              <div class="col-12 col-sm-3">
                <label class="field-label">Hours</label>
                <q-input
                  :model-value="show(schedule.hours)"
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
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">Fee</label>
                <q-input
                  :model-value="show(schedule.fee)"
                  outlined
                  dense
                  readonly
                  class="clean-input readonly-input"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="payments" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">Conducted By</label>
                <q-input
                  :model-value="show(schedule.conducted_by)"
                  outlined
                  dense
                  readonly
                  type="textarea"
                  autogrow
                  class="clean-input readonly-input readonly-multiline"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="person" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12 col-sm-4">
                <label class="field-label">Source</label>
                <q-input
                  :model-value="show(schedule.source_name)"
                  outlined
                  dense
                  readonly
                  type="textarea"
                  autogrow
                  class="clean-input readonly-input readonly-multiline"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="public" size="17px" />
                  </template>
                </q-input>
              </div>

              <div class="col-12">
                <label class="field-label">Qualifications</label>
                <q-input
                  :model-value="show(schedule.qualifications)"
                  outlined
                  dense
                  readonly
                  type="textarea"
                  autogrow
                  class="clean-input readonly-input readonly-multiline"
                  hide-bottom-space
                >
                  <template #prepend>
                    <q-icon name="verified_user" size="17px" />
                  </template>
                </q-input>
              </div>
            </div>

            <template v-if="competencyGroups.length">
              <div class="competency-section">
                <label class="field-label">Competencies</label>
                <div class="competency-groups">
                  <div
                    v-for="group in competencyGroups"
                    :key="group.key"
                    class="competency-group-block"
                    :class="'competency-' + group.color"
                  >
                    <div class="competency-group-title">{{ group.label }}</div>
                    <div class="tag-row">
                      <span v-for="(item, i) in group.items" :key="i" class="tag">{{ item }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </section>

          <!-- SCHEDULE DATES & TIME -->
          <section class="form-block">
            <div class="block-head">
              <div>
                <h2 class="block-title">Schedule Dates &amp; Time</h2>
                <p class="block-sub">Training dates with Time In, Time Out, and assigned speakers.</p>
              </div>
            </div>

            <div v-if="scheduleDates.length" class="schedule-list">
              <div
                v-for="(d, idx) in scheduleDates"
                :key="d.schedule_date_time_id"
                class="schedule-block-item"
              >
                <div class="schedule-row">
                  <div class="schedule-day">Day {{ idx + 1 }}</div>

                  <div class="schedule-fields">
                    <div class="schedule-field">
                      <label class="field-label">Date</label>
                      <q-input
                        :model-value="d.schedule_date || '—'"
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
                    </div>

                    <div class="schedule-field">
                      <label class="field-label">Time In</label>
                      <q-input
                        :model-value="
                          d.time_in_from || d.time_in_to
                            ? `${d.time_in_from || '—'} – ${d.time_in_to || '—'}`
                            : '—'
                        "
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
                    </div>

                    <div class="schedule-field">
                      <label class="field-label">Time Out</label>
                      <q-input
                        :model-value="
                          d.time_out_from || d.time_out_to
                            ? `${d.time_out_from || '—'} – ${d.time_out_to || '—'}`
                            : '—'
                        "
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
                    </div>
                  </div>
                </div>

                <div class="schedule-speakers-row">
                  <span class="speakers-label">Speakers:</span>
                  <div v-if="d.speakers?.length" class="speakers-chip-row">
                    <span
                      v-for="sp in d.speakers"
                      :key="`${d.schedule_date_time_id}-${sp.speaker_id}`"
                      class="speaker-chip"
                    >
                      <q-icon name="record_voice_over" size="14px" />
                      <strong>{{ sp.speaker_name }}</strong>
                      <span v-if="sp.position || sp.agency" class="speaker-chip-meta">
                        ({{ [sp.position, sp.agency].filter(Boolean).join(", ") }})
                      </span>
                    </span>
                  </div>
                  <span v-else class="muted-text">No speaker assigned</span>
                </div>
              </div>
            </div>
            <div v-else class="empty-box">No schedule dates available.</div>
          </section>

          <!-- SUGGESTED EMPLOYEES -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Suggested Employees</h2>
                <p class="block-sub">Employees recommended by HRM for this event.</p>
              </div>
              <span class="count-pill">{{ employeeTags.length }} suggested</span>
            </div>

            <q-table
              flat
              bordered
              :rows="employeeTags"
              :columns="employeeTagColumns"
              row-key="id"
              :rows-per-page-options="[10, 20, 40, 60, 100]"
              class="clean-table nominee-table"
            >
              <template #body-cell-action="props">
                <q-td :props="props">
                  <div class="row-actions">
                    <q-spinner v-if="checkingControlNo === props.row.control_no" size="20px" color="positive" />
                    <q-btn
                      v-else
                      outline
                      dense
                      no-caps
                      size="sm"
                      icon="person_add"
                      :label="isAlreadyNominated(props.row) ? 'Nominated' : 'Nominate'"
                      class="btn-outline"
                      :disable="isAlreadyNominated(props.row) || slotsFull || !!checkingControlNo"
                      @click.stop="openSuggestedDialog(props.row)"
                    >
                      <q-tooltip>
                        {{
                          isAlreadyNominated(props.row)
                            ? "Already nominated"
                            : slotsFull
                              ? "Slots are full"
                              : "Nominate employee"
                        }}
                      </q-tooltip>
                    </q-btn>
                  </div>
                </q-td>
              </template>
              <template #no-data>
                <div class="table-empty">No tagged employees.</div>
              </template>
            </q-table>
          </section>

          <!-- NOMINATED EMPLOYEES -->
          <section class="form-block">
            <div class="block-head block-head--row">
              <div>
                <h2 class="block-title">Nominated Employees</h2>
                <p class="block-sub">
                  Manage nominated employees for this schedule.
                  <span v-if="attendeeLimit !== null" class="slots-pill" :class="'slots-' + slotsState">
                    <q-icon
                      :name="slotsState === 'full' ? 'block' : slotsState === 'low' ? 'warning' : 'check_circle'"
                      size="13px"
                    />
                    {{ activeNominationCount }} / {{ attendeeLimit }} slots
                    <span class="slots-pill-sep">·</span>
                    <strong>{{ remainingSlots }} available</strong>
                  </span>
                </p>
              </div>

              <div class="head-actions">
                <q-btn
                  outline
                  no-caps
                  icon="print"
                  label="Nomination Form"
                  class="btn-outline btn-action-height"
                  :loading="isNominationFormLoading(scheduleId)"
                  :disable="isAnyNominationFormLoading()"
                  @click.stop="inHouseNominationPreview"
                />
                <q-btn
                  unelevated
                  no-caps
                  icon="person_add"
                  label="Nominate Employees"
                  class="btn-primary"
                  :disable="slotsFull"
                  @click="openNominationDialog"
                >
                  <q-tooltip v-if="slotsFull">Slots are full</q-tooltip>
                </q-btn>
              </div>
            </div>

            <q-table
              flat
              bordered
              :rows="nominatedEmployees"
              :columns="nominatedColumns"
              row-key="nominated_employee_id"
              :rows-per-page-options="[10, 20, 40, 60, 100]"
              no-data-label="No nominations yet for this schedule."
              :loading="tableLoading"
              class="clean-table"
            >
              <template #body="props">
                <q-tr :props="props">
                  <q-td v-for="col in props.cols" :key="col.name" :props="props">
                    <template v-if="col.name === 'is_attended'">
                      <q-badge :color="props.row.is_attended ? 'green' : 'grey-6'">
                        {{ props.row.is_attended ? "Yes" : "No" }}
                      </q-badge>
                    </template>
                    <template v-else-if="col.name === 'nominate_status'">
                      <q-badge
                        class="badge-status"
                        :class="{
                          'status-approved': props.row.nominate_status === 'Approved',
                          'status-disapproved': props.row.nominate_status === 'Disapproved',
                          'status-pending': props.row.nominate_status === 'Pending',
                        }"
                      >
                        {{ props.row.nominate_status }}
                      </q-badge>
                    </template>
                    <template v-else-if="col.name === 'nominate_reason'">
                      <span class="reason-cell">
                        {{ truncateText(props.row.nominate_reason, 24) }}
                        <q-tooltip max-width="300px" class="reason-tooltip">
                          {{ props.row.nominate_reason }}
                        </q-tooltip>
                      </span>
                    </template>
                    <template v-else-if="col.name === 'action'">
                      <div class="row-actions">
                        <q-btn
                          flat
                          dense
                          round
                          icon="visibility"
                          color="primary"
                          @click.stop="viewNominationDetails(props.row)"
                        >
                          <q-tooltip>View Details</q-tooltip>
                        </q-btn>

                        <q-btn
                          flat
                          dense
                          round
                          icon="edit"
                          color="orange"
                          @click.stop="openEditReasonDialog(props.row)"
                        >
                          <q-tooltip>Edit Reason</q-tooltip>
                        </q-btn>

                        <q-btn
                          flat
                          dense
                          round
                          icon="delete"
                          color="negative"
                          @click.stop="deleteNominatedEmployee(props.row)"
                        >
                          <q-tooltip>Remove Nomination</q-tooltip>
                        </q-btn>
                      </div>
                    </template>
                    <template v-else>
                      {{ col.value }}
                    </template>
                  </q-td>
                </q-tr>
              </template>
            </q-table>
          </section>
        </div>

          <!-- RIGHT: STICKY NOMINATION FORM RAIL (UI) -->
          <aside class="followup-rail">
            <div class="rail-head">
              <h2 class="rail-title">Nomination Form</h2>
              <p class="rail-sub">Upload signed nomination form (1 document)</p>
            </div>

            <div class="rail-notice">
              <q-icon name="info_outline" size="17px" class="rail-notice-icon" />
              <p>
                Upload the signed Nomination Form for this event schedule to complete your submission.
              </p>
            </div>

            <ol class="followup-ledger">
              <li class="followup-row">
                <span class="followup-num" :class="{ 'is-done': Boolean(nominationFormFile) }">
                  <q-icon v-if="nominationFormFile" name="check" size="13px" />
                  <span v-else>1</span>
                </span>
                <div class="followup-copy">
                  <div class="followup-label">Nomination Form</div>
                  <div class="followup-formats">PDF, JPG, PNG</div>

                  <q-file
                    v-model="nominationFormFile"
                    outlined
                    dense
                    clearable
                    accept=".pdf,.jpg,.jpeg,.png"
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

            <div class="rail-actions">
              <q-btn
                unelevated
                no-caps
                icon="save"
                label="Submit Nomination Form"
                class="btn-primary full-width"
                :disable="!nominationFormFile"
                @click="submitNominationFormFile"
              />
            </div>

            <div class="rail-summary">
              <div class="rail-stat">
                <span class="rail-stat-label">Required</span>
                <strong class="rail-stat-val">1 doc</strong>
              </div>
              <div class="rail-stat-divider" />
              <div class="rail-stat">
                <span class="rail-stat-label">Status</span>
                <strong class="rail-stat-val">{{ nominationFormFile ? "Ready" : "Pending" }}</strong>
              </div>
            </div>
          </aside>
        </div>

        <!-- SUGGESTED EMPLOYEE — NOMINATE DIALOG -->
        <q-dialog v-model="showSuggestedDialog" persistent>
          <q-card class="clean-dialog" style="width: 520px; max-width: 92vw;">
            <q-card-section class="dialog-header">
              <div class="block-title">Nominate Employee</div>
              <div class="block-sub">{{ eventInfo.title_name }}</div>
            </q-card-section>

            <q-separator />

            <q-card-section>
              <div class="detail-grid detail-grid--2">
                <div class="detail-item">
                  <span class="detail-label">Control No.</span>
                  <span class="detail-value">{{ suggestedEmployee?.control_no }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Status</span>
                  <span class="detail-value">{{ suggestedEmployee?.status || "—" }}</span>
                </div>
                <div class="detail-item detail-item-wide">
                  <span class="detail-label">Name</span>
                  <span class="detail-value">{{ suggestedEmployee?.name }}</span>
                </div>
                <div class="detail-item detail-item-wide">
                  <span class="detail-label">Position</span>
                  <span class="detail-value">{{ suggestedEmployee?.position || "—" }}</span>
                </div>
              </div>

              <div class="field-label field-label-spaced">Reason for Nomination</div>

              <q-input
                ref="suggestedReasonRef"
                v-model="suggestedReason"
                outlined
                type="textarea"
                rows="4"
                placeholder="Enter reason for nomination"
                class="clean-input suggest-reason"
                :rules="[(val) => !!val?.trim() || 'Reason is required']"
              />
            </q-card-section>

            <q-card-actions align="right" class="dialog-actions">
              <q-btn flat no-caps label="Cancel" color="negative" @click="closeSuggestedDialog" />
              <q-btn
                unelevated
                no-caps
                label="Confirm"
                class="btn-primary"
                :loading="employeeStore.loading"
                @click="confirmSuggestedNomination"
              />
            </q-card-actions>
          </q-card>
        </q-dialog>
      </div>
    </div>

    <!-- =====================================================
         NOMINATION DIALOG — 3 STEPS
    ====================================================== -->
    <q-dialog v-model="showNominationDialog" persistent>
      <q-card class="nomination-dialog">
        <q-card-section class="dialog-header">
          <div class="block-title">Nominate Employees</div>
          <div class="block-sub">{{ eventInfo.title_name }}</div>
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
            <q-banner v-if="attendeeLimit !== null" dense rounded class="bg-blue-1 text-blue-9 q-mb-md">
              {{ selectedNominees.length }} selected · {{ remainingSlots }} slot(s) available
              (limit: {{ attendeeLimit }})
            </q-banner>

            <q-input
              v-model="employeeSearch"
              outlined
              dense
              clearable
              placeholder="Search employees..."
              class="clean-input office-search"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>

            <q-table
              flat
              bordered
              class="clean-table"
              :rows="filteredNominationEmployees"
              :columns="employeeColumns"
              row-key="ControlNo"
              :loading="employeeStore.loading"
              selection="multiple"
              v-model:selected="selectedNominees"
              :rows-per-page-options="[5, 10, 25, 50]"
            >
              <!-- Walang "select all" sa header, para hindi ma-bypass ang leave check -->
              <template #header-selection><span /></template>

              <template #body="props">
                <q-tr :props="props" :class="{ 'trained-row': props.row.isAlreadyTrained }">
                  <q-td auto-width>
                    <q-spinner v-if="checkingControlNo === props.row.ControlNo" size="20px" color="positive" />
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
                <div class="no-data-state">
                  <q-icon name="person" size="36px" color="grey-4" />
                  <div>No employees found for this event title.</div>
                </div>
              </template>
            </q-table>
          </q-step>

          <!-- STEP 2: REASON PER EMPLOYEE -->
          <q-step :name="2" title="Nomination Reason" icon="edit_note" :done="nominationStep > 2">
            <div v-if="!selectedNominees.length" class="no-data-state">
              <q-icon name="info" size="28px" color="grey-4" />
              <div>Walang napiling employee sa Step 1.</div>
            </div>

            <q-table
              v-else
              flat
              bordered
              :rows="selectedNominees"
              :columns="reasonColumns"
              row-key="ControlNo"
              :rows-per-page-options="[20, 40, 60, 80, 100]"
              class="clean-table"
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
              row-key="control_no"
              :rows-per-page-options="[20, 40, 60, 80, 100]"
              class="clean-table"
            />
          </q-step>

          <template #navigation>
            <q-stepper-navigation class="dialog-actions">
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
                :loading="employeeStore.loading"
                @click="submitNomination"
              />
            </q-stepper-navigation>
          </template>
        </q-stepper>
      </q-card>
    </q-dialog>

    <!-- EMPLOYEE TRAINING RECORD DIALOG -->
    <q-dialog v-model="showEmployeeRecordDialog">
      <q-card class="clean-dialog" style="width: 100%; max-width: 90vw;">
        <q-card-section class="dialog-header">
          <div class="block-title">{{ viewedEmployee?.name4 || viewedEmployee?.name }}</div>
          <div class="block-sub">
            {{ viewedEmployee?.Designation || viewedEmployee?.position }} — {{ viewedEmployee?.office }}
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">Control No.</span>
              <span class="detail-value">{{ viewedEmployee?.ControlNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Training Count</span>
              <span class="detail-value">{{ viewedEmployee?.trainingCount ?? 0 }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Already Trained</span>
              <span class="detail-value">{{ viewedEmployee?.isAlreadyTrained ? "Yes" : "No" }}</span>
            </div>
          </div>

          <div class="field-label field-label-spaced" v-if="viewedEmployee?.x_training?.length">
            Training History
          </div>
          <q-table
            v-if="viewedEmployee?.x_training?.length"
            flat
            bordered
            dense
            class="clean-table"
            :rows="viewedEmployee.x_training"
            :columns="trainingColumns"
            row-key="training"
            hide-pagination
            :rows-per-page-options="[0]"
          />
          <div v-else class="table-empty">No training history yet.</div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn unelevated no-caps label="Close" class="btn-primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- EDIT REASON DIALOG -->
    <q-dialog v-model="showEditReasonDialog">
      <q-card class="clean-dialog" style="width: 480px; max-width: 92vw;">
        <q-card-section class="dialog-header">
          <div class="block-title">Edit Nomination Reason</div>
          <div class="block-sub">{{ editingReasonRow?.full_name }}</div>
        </q-card-section>

        <q-separator />

        <q-card-section>
          <div class="field-label q-mb-sm">RELEVANCE OF THE TRAINING TO THE NATURE OF WORK</div>
          <q-input
            v-model="editReasonText"
            outlined
            type="textarea"
            autogrow
            dense
            class="clean-input"
            placeholder="Reason for nominating..."
            :rules="[(val) => !!val?.trim() || 'Reason is required']"
          />
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat no-caps label="Cancel" color="negative" v-close-popup />
          <q-btn
            unelevated
            no-caps
            label="Save"
            class="btn-primary"
            :loading="employeeStore.loading"
            @click="saveEditedReason"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- NOMINATION DETAILS MODAL -->
    <EmployeeNominationModal
      v-model="showNominationDetailsDialog"
      :employee-data="viewedNomination || {}"
      :loading="loadingEmployeeInfo"
    />
  </q-page>
</template>

<script>
import { defineComponent, computed, onMounted, ref, reactive, watch } from "vue";
import { useRoute } from "vue-router";
import { Notify } from "quasar";

import { useOfficeEventStore } from "src/stores/office/event/eventStore";
import { useEmployeeStore } from "src/stores/office/event/employeeStore";
import LoadingState from "src/components/LoadingStatePage.vue";
import { useFormStore } from "src/stores/office/form/formStore";
import { useRowLoading } from "src/composables/useRowLoading";
import EmployeeNominationModal from "src/components/employee/EmployeeNominationModal.vue";
import Swal from "sweetalert2";
import { useEmployeeInformationStore } from "src/stores/administrator/employee/employeeInformationStore";

export default defineComponent({
  name: "EventViewPage",
  components: { LoadingState, EmployeeNominationModal },

  setup() {
    const officeEventStore = useOfficeEventStore();
    const employeeStore = useEmployeeStore();
    const employeeInformationStore = useEmployeeInformationStore();
    const route = useRoute();
    const formStore = useFormStore();
    const scheduleId = route.params.scheduleId;

    const loading = ref(true);
    const errorMessage = ref("");
    const eventDetail = ref(null);

    // active step ng Schedule Details stepper
    const tab = ref("overview");

    // Schedule Details dropdown: false = nakasara (nasa taas ang stats at tables)
    const detailsOpen = ref(false);

    const show = (value) => (value === null || value === undefined || value === "" ? "—" : value);

    const schedule = computed(() => eventDetail.value || {});
    const eventInfo = computed(() => schedule.value.event || {});
    // bawat date may sariling `speakers` array
    const scheduleDates = computed(() => schedule.value.schedule_date_time || []);
    const offices = computed(() =>
      (schedule.value.office || []).map((o) => o.office_name)
    );
    const employeeTags = computed(() => schedule.value.employee_tag || []);

    // =====================================================
    // DATE HELPERS (para sa leave checker)
    // "November 29, 2026" -> "2026-11-29"
    // Manual parse, hindi new Date()/toISOString(), kasi puwedeng
    // umatras ng isang araw dahil sa timezone
    // =====================================================
    const MONTHS = {
      january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
      july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
    };

    function toYmd(text) {
      const m = String(text || "")
        .trim()
        .match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
      if (!m) return null;
      const month = MONTHS[m[1].toLowerCase()];
      if (!month) return null;
      return `${m[3]}-${String(month).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
    }

    const scheduleDatesYmd = computed(() =>
      scheduleDates.value.map((d) => toYmd(d.schedule_date)).filter(Boolean)
    );

    const showEmployeeRecordDialog = ref(false);
    const viewedEmployee = ref(null);
    const showFormPreview = ref(false);
    const formPreviewUrl = ref("");
    const nominationFormFile = ref(null);

    function submitNominationFormFile() {
      if (!nominationFormFile.value) return;
      Notify.create({
        type: "info",
        position: "top-right",
        message: "Nomination Form upload API is not yet connected.",
      });
    }

    const {
      isLoading: isNominationFormLoading,
      isAnyLoading: isAnyNominationFormLoading,
      run: runNominationForm,
    } = useRowLoading();

    const employeeColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "center" },
      { name: "sg", label: "SG", field: "Grades", align: "center" },
      { name: "isAlreadyTrained", label: "Trained", field: "isAlreadyTrained", align: "center" },
      { name: "action", label: "Action", field: "action", align: "center" },
    ];

    const employeeTagColumns = [
      { name: "ControlNo", label: "Control No.", field: "control_no", align: "left" },
      { name: "name", label: "Name", field: "name", align: "left" },
      { name: "position", label: "Position", field: "position", align: "left" },
      { name: "status", label: "Status", field: "status", align: "center" },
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

    const reasonColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "left" },
      { name: "nominate_reason", label: "RELEVANCE OF THE TRAINING TO THE NATURE OF WORK", field: "nominate_reason", align: "left" },
    ];

    function viewEmployeeRecord(emp) {
      viewedEmployee.value = emp;
      showEmployeeRecordDialog.value = true;
    }

    function labelize(key) {
      return key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    }

    // walang "–null" kapag walang time_out_to, at hindi ipapakita ang slot na walang laman
    function formatTimes(d) {
      const slot = (a, b) => (a || b ? `${a || "—"} – ${b || "—"}` : null);
      return (
        [slot(d.time_in_from, d.time_in_to), slot(d.time_out_from, d.time_out_to)]
          .filter(Boolean)
          .join(" | ") || "No time set"
      );
    }

    const competencyGroups = computed(() => {
      const groups = [
        { key: "event_core", label: "Core Competencies", color: "core" },
        { key: "event_technical", label: "Technical Competencies", color: "technical" },
        { key: "event_leadership", label: "Leadership Competencies", color: "leadership" },
      ];

      return groups
        .map((group) => {
          const entry = schedule.value[group.key]?.[0] || {};
          const items = Object.entries(entry)
            .filter(([, value]) => value === true)
            .map(([field]) => labelize(field));

          return { ...group, items };
        })
        .filter((group) => group.items.length);
    });

    async function loadSchedule() {
      loading.value = true;
      errorMessage.value = "";

      const result = await officeEventStore.view_office_event(scheduleId);

      if (result.success) {
        eventDetail.value = result.data;
      } else {
        errorMessage.value = result.message || "Failed to load schedule.";
      }

      loading.value = false;
    }

    // =====================================================
    // LEAVE APPLICATION CHECK
    // =====================================================
    const checkingControlNo = ref(null);

    // true = pwedeng i-nominate, false = may conflict o nag-error
    async function passesLeaveCheck(controlNo) {
      if (!scheduleDatesYmd.value.length) return true;

      checkingControlNo.value = controlNo;
      try {
        const result = await employeeStore.leaveApplicationChecker({
          control_no: controlNo,
          schedule_date: scheduleDatesYmd.value,
        });

        if (!result.success) {
          Notify.create({ type: "negative", position: "top", message: result.message });
          return false;
        }

        if (result.data?.has_conflict) {
          await Swal.fire({
            icon: "warning",
            title: "Leave Conflict",
            text: result.message, // galing mismo sa API
            confirmButtonText: "OK",
            confirmButtonColor: "#0ca344",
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

    // Step 1 checkbox: i-check muna bago mapili
    async function onToggleEmployee(props, checked) {
      if (!checked) {
        props.selected = false; // pag-uncheck, walang check
        return;
      }

      const ok = await passesLeaveCheck(props.row.ControlNo);
      if (ok) props.selected = true; // may conflict = mananatiling unchecked
    }

    // =====================================================
    // NOMINATION DIALOG — 3-step flow
    // =====================================================
    const showNominationDialog = ref(false);
    const nominationStep = ref(1);
    const employeeSearch = ref("");
    const selectedNominees = ref([]); // Step 1 output
    const nominationReasons = reactive({}); // Step 2 output, keyed by ControlNo
    const nominatedList = ref([]);

    const nominatedEmployees = computed(() => employeeStore.nominatedEmployee || []);

    // loading ng Nominations table (kapareho ng :loading ng ibang tables)
    const tableLoading = ref(false);

    async function loadNominatedEmployees() {
      tableLoading.value = true;
      try {
        await employeeStore.fetchEmployeeListNominated(scheduleId);
      } finally {
        tableLoading.value = false;
      }
    }

    // =====================================================
    // ATTENDEE SLOT LIMIT (Approved + Pending lang ang counted)
    // =====================================================
    // limit ng office para sa schedule (null = walang limit)
    // NOTE: kung maraming office sa response, hanapin ang office ng user dito
    const attendeeLimit = computed(() => {
      const limit = schedule.value.office?.[0]?.number_of_attendees;
      return limit > 0 ? limit : null;
    });

    const activeNominationCount = computed(
      () => nominatedEmployees.value.filter((n) => n.nominate_status !== "Disapproved").length
    );

    const remainingSlots = computed(() =>
      attendeeLimit.value === null
        ? Infinity
        : Math.max(attendeeLimit.value - activeNominationCount.value, 0)
    );

    const slotsFull = computed(() => remainingSlots.value === 0);

    const nominatedColumns = [
      { name: "controlNo", label: "Control No.", field: "control_no", align: "left" },
      { name: "name", label: "Name", field: "full_name", align: "left" },
      { name: "designation", label: "Position", field: "designation", align: "left" },
      { name: "status", label: "Status", field: "status", align: "left" },
      { name: "sg", label: "Salary Grade(SG)", field: "sg", align: "center" },
      { name: "nominate_status", label: "Nomination Status", field: "nominate_status", align: "center" },
      { name: "action", label: "Action", field: "action", align: "center" },
    ];

    function truncateText(text, maxLength = 24) {
      if (!text) return "—";
      if (text.length <= maxLength) return text;
      return text.slice(0, maxLength).trim() + "...";
    }

    const confirmationColumns = [
      { name: "ControlNo", label: "Control No.", field: "ControlNo", align: "left" },
      { name: "name", label: "Name", field: "name4", align: "left" },
      { name: "position", label: "Position", field: "Designation", align: "left" },
      { name: "status", label: "Status", field: "Status", align: "left" },
      { name: "nominate_reason", label: "RELEVANCE OF THE TRAINING TO THE NATURE OF WORK", field: "nominate_reason", align: "left" },
    ];

    const confirmationRows = computed(() =>
      selectedNominees.value.map((emp) => ({
        ...emp,
        nominate_reason: nominationReasons[emp.ControlNo] || "—",
      }))
    );

    const filteredNominationEmployees = computed(() => {
      const term = employeeSearch.value?.toLowerCase().trim();
      const list = employeeStore.employees || [];
      if (!term) return list;
      return list.filter((e) =>
        [e.name, e.ControlNo, e.office, e.position]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(term))
      );
    });

    async function openNominationDialog() {
      if (slotsFull.value) {
        Notify.create({
          type: "warning",
          message: "Nomination slots are already full for your office.",
        });
        return;
      }

      resetNominationDialog();
      showNominationDialog.value = true;
      await employeeStore.fetchEmployeeListNomination(
        eventInfo.value.title_name,
        schedule.value.sg_from,
        schedule.value.sg_to
      );
    }

    function resetNominationDialog() {
      nominationStep.value = 1;
      selectedNominees.value = [];
      Object.keys(nominationReasons).forEach((k) => delete nominationReasons[k]);
    }

    function goToNextStep() {
      if (nominationStep.value === 1 && !selectedNominees.value.length) return;
      nominationStep.value += 1;
    }

    // - tanggalin ang reasons ng na-uncheck
    // - hindi pwedeng lumampas sa natitirang slots
    watch(selectedNominees, (newVal) => {
      const validControlNos = new Set(newVal.map((e) => e.ControlNo));
      Object.keys(nominationReasons).forEach((k) => {
        if (!validControlNos.has(k)) delete nominationReasons[k];
      });

      if (newVal.length > remainingSlots.value) {
        selectedNominees.value = newVal.slice(0, remainingSlots.value);
        Notify.create({
          type: "warning",
          position: "top",
          message: `Only ${attendeeLimit.value} attendee(s) allowed for your office. ${remainingSlots.value} slot(s) left.`,
        });
      }
    });

    async function submitNomination() {
      if (selectedNominees.value.length > remainingSlots.value) {
        Notify.create({
          type: "negative",
          message: `Only ${remainingSlots.value} slot(s) left for your office.`,
        });
        return;
      }

      const missingReason = selectedNominees.value.find(
        (emp) => !nominationReasons[emp.ControlNo]?.trim()
      );
      if (missingReason) {
        Notify.create({
          type: "negative",
          message: `Please provide a reason for ${missingReason.name}.`,
        });
        nominationStep.value = 2;
        return;
      }

      const payload = {
        employee: selectedNominees.value.map((emp) => ({
          event_id: eventInfo.value.event_id,
          event_schedule_id: scheduleId,
          control_no: emp.ControlNo,
          nominate_reason: nominationReasons[emp.ControlNo],
        })),
      };

      const result = await employeeStore.storeNominateEmployee(payload);

      if (result.success) {
        Notify.create({ type: "positive", position: "top", message: result.message });
        showNominationDialog.value = false;
        resetNominationDialog();
        await loadNominatedEmployees();
      } else {
        Notify.create({ type: "negative", position: "top", message: result.message });
      }
    }

    // =====================================================
    // NOMINATION DETAILS MODAL
    // =====================================================
    const showNominationDetailsDialog = ref(false);
    const viewedNomination = ref(null);
    const loadingEmployeeInfo = ref(false);

    async function viewNominationDetails(row) {
      viewedNomination.value = row; // may agad na ipapakita habang naglo-load
      showNominationDetailsDialog.value = true;
      loadingEmployeeInfo.value = true;

      const result = await employeeInformationStore.fetchEmployeeInformation(
        row.nominated_employee_id
      );
      loadingEmployeeInfo.value = false;

      if (result.success) viewedNomination.value = result.data;
    }

    // =====================================================
    // EDIT REASON
    // =====================================================
    const showEditReasonDialog = ref(false);
    const editingReasonRow = ref(null);
    const editReasonText = ref("");

    function openEditReasonDialog(row) {
      editingReasonRow.value = row;
      editReasonText.value = row.nominate_reason || "";
      showEditReasonDialog.value = true;
    }

    async function saveEditedReason() {
      if (!editReasonText.value?.trim()) {
        Notify.create({
          type: "negative",
          message: "Reason is required.",
          position: "top",
        });
        return;
      }

      const result = await employeeStore.editEmployeeReason(
        editingReasonRow.value.nominated_employee_id,
        { nominate_reason: editReasonText.value.trim() }
      );

      if (result.success) {
        Notify.create({ type: "positive", message: result.message, position: "top" });
        showEditReasonDialog.value = false;
        await loadNominatedEmployees();
      } else {
        Notify.create({ type: "negative", message: result.message, position: "top" });
      }
    }

    function deleteNominatedEmployee(row) {
      Swal.fire({
        title: "Remove Nomination",
        text: `Are you sure you want to remove ${row.full_name} from this nomination?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d83d3d",
        cancelButtonColor: "#9e9e9e",
        reverseButtons: true,
        scrollbarPadding: false,
        heightAuto: false,
      }).then(async (result) => {
        if (!result.isConfirmed) return;

        try {
          const deleteResult = await employeeStore.deleteEmployeeNominated(row.nominated_employee_id);

          if (deleteResult?.success) {
            Swal.fire({
              toast: true,
              position: "top-end",
              icon: "success",
              title: "Nomination removed successfully.",
              showConfirmButton: false,
              timer: 2500,
              timerProgressBar: true,
              scrollbarPadding: false,
            });
            await loadNominatedEmployees();
          } else {
            Swal.fire({
              title: "Failed",
              text: deleteResult?.message || "Unable to remove nomination.",
              icon: "error",
              scrollbarPadding: false,
            });
          }
        } catch (error) {
          console.error(error);
          Swal.fire({
            title: "Error",
            text: error?.message || "Unable to remove nomination.",
            icon: "error",
            scrollbarPadding: false,
          });
        }
      });
    }

    function closeFormPreview() {
      if (formPreviewUrl.value) {
        URL.revokeObjectURL(formPreviewUrl.value.split("#")[0]);
      }
      formPreviewUrl.value = "";
    }

    async function inHouseNominationPreview() {
      return runNominationForm(scheduleId, async () => {
        const result = await formStore.fetchInhouseNomination(
          eventInfo.value.event_id,
          scheduleId
        );

        if (result.success) {
          const url = window.URL.createObjectURL(
            new Blob([result.blob], { type: "application/pdf" })
          );
          window.open(url, "_blank");
        } else {
          Swal.fire({
            title: "Failed",
            text: result.message || "Unable to preview certificate.",
            icon: "error",
            scrollbarPadding: false,
          });
        }
      });
    }

    // =====================================================
    // SUGGESTED EMPLOYEE — single nominate flow
    // =====================================================
    const showSuggestedDialog = ref(false);
    const suggestedEmployee = ref(null);
    const suggestedReason = ref("");
    const suggestedReasonRef = ref(null);

    function isAlreadyNominated(row) {
      return nominatedEmployees.value.some(
        (n) => String(n.control_no) === String(row.control_no)
      );
    }

    // i-check muna ang leave bago mabuksan ang dialog
    async function openSuggestedDialog(row) {
      const ok = await passesLeaveCheck(row.control_no);
      if (!ok) return;

      suggestedEmployee.value = row;
      suggestedReason.value = "";
      showSuggestedDialog.value = true;
    }

    function closeSuggestedDialog() {
      showSuggestedDialog.value = false;
      suggestedEmployee.value = null;
      suggestedReason.value = "";
    }

    async function confirmSuggestedNomination() {
      if (slotsFull.value) {
        Notify.create({
          type: "warning",
          message: "Nomination slots are already full.",
          position: "top",
        });
        return;
      }

      const valid = await suggestedReasonRef.value?.validate();
      if (!valid) return;

      const emp = suggestedEmployee.value;

      const confirm = await Swal.fire({
        title: "Confirm Nomination",
        text: `Are you sure you want to nominate ${emp.name}?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, nominate",
        cancelButtonText: "No",
        confirmButtonColor: "#0ca344",
        cancelButtonColor: "#9e9e9e",
        reverseButtons: true,
        scrollbarPadding: false,
        heightAuto: false,
      });

      if (!confirm.isConfirmed) return;

      const payload = {
        employee: [
          {
            event_id: eventInfo.value.event_id,
            event_schedule_id: scheduleId,
            control_no: emp.control_no,
            nominate_reason: suggestedReason.value.trim(),
          },
        ],
      };

      const result = await employeeStore.storeNominateEmployee(payload);

      if (result.success) {
        Notify.create({ type: "positive", message: result.message, position: "top" });
        closeSuggestedDialog();
        await loadNominatedEmployees();
      } else {
        Notify.create({ type: "negative", message: result.message, position: "top" });
      }
    }

    // ok = may slots pa, low = isa na lang ang natitira, full = puno na
    const slotsState = computed(() => {
      if (slotsFull.value) return "full";
      if (attendeeLimit.value > 1 && remainingSlots.value === 1) return "low";
      return "ok";
    });

    // kulay ng "Slots available" stat card
    const slotsTone = computed(() =>
      slotsState.value === "full"
        ? "tone-red"
        : slotsState.value === "low"
          ? "tone-amber"
          : "tone-green"
    );

    onMounted(async () => {
      await loadSchedule();
      await loadNominatedEmployees();
    });

    return {
      officeEventStore,
      employeeStore,
      loading,
      errorMessage,

      tab,
      detailsOpen,
      show,

      schedule,
      eventInfo,
      scheduleDates,
      offices,
      employeeTags,
      employeeColumns,
      competencyGroups,
      employeeTagColumns,
      formatTimes,

      showNominationDialog,
      nominationStep,
      employeeSearch,
      selectedNominees,
      nominationReasons,
      nominatedList,
      confirmationColumns,
      confirmationRows,
      filteredNominationEmployees,
      openNominationDialog,
      resetNominationDialog,
      goToNextStep,
      submitNomination,

      // leave check
      checkingControlNo,
      onToggleEmployee,

      // slot limit
      attendeeLimit,
      activeNominationCount,
      remainingSlots,
      slotsFull,
      slotsState,
      slotsTone,

      reasonColumns,
      showEmployeeRecordDialog,
      viewedEmployee,
      trainingColumns,
      viewEmployeeRecord,

      nominatedEmployees,
      nominatedColumns,
      tableLoading,

      deleteNominatedEmployee,
      truncateText,

      // details modal
      showNominationDetailsDialog,
      viewedNomination,
      viewNominationDetails,
      loadingEmployeeInfo,

      showEditReasonDialog,
      editingReasonRow,
      editReasonText,
      openEditReasonDialog,
      saveEditedReason,
      formStore,
      showFormPreview,
      formPreviewUrl,
      closeFormPreview,
      inHouseNominationPreview,
      nominationFormFile,
      submitNominationFormFile,
      isAnyNominationFormLoading,
      isNominationFormLoading,
      scheduleId,

      showSuggestedDialog,
      suggestedEmployee,
      suggestedReason,
      suggestedReasonRef,
      isAlreadyNominated,
      openSuggestedDialog,
      closeSuggestedDialog,
      confirmSuggestedNomination,
    };
  },
});
</script>

<style scoped>
/* =========================================================
   DESIGN TOKENS & PAGE SHELL (Aligned with EventRequestDetailsPage)
========================================================= */
.event-page {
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

.details-col {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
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

.source-neutral {
  background: #e9f1fa;
  color: #1d5b9c;
}

.pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  text-transform: capitalize;
}

.pill-status {
  color: #8a5a00;
  background: #fdf3dc;
}

.pill-status.status-ongoing {
  color: var(--brand-emerald-ink);
  background: var(--brand-emerald-soft);
}

.pill-status.status-completed {
  color: #1d5b9c;
  background: #e9f1fa;
}

.pill-status.status-cancelled {
  color: #b42318;
  background: #fceaea;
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

.readiness-pill.is-low {
  border-color: #f3dcb0;
  background: #fdf3dc;
  color: #9a5b08;
}

.readiness-pill.is-full {
  border-color: #f3c4c4;
  background: #fceaea;
  color: #b42318;
}

/* =========================================================
   STAT STRIP
========================================================= */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 15px 18px;
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  background: var(--surface-card);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 40px;
  height: 40px;
  border-radius: 10px;
}

.tone-blue {
  color: #1d5b9c;
  background: #e9f1fa;
}

.tone-green {
  color: var(--brand-emerald-ink);
  background: var(--brand-emerald-soft);
}

.tone-amber {
  color: #9a5b08;
  background: #fdf3dc;
}

.tone-red {
  color: #b42318;
  background: #fceaea;
}

.stat-value {
  color: var(--ink-primary);
  font-size: 20px;
  font-weight: 700;
  line-height: 1.1;
}

.stat-label {
  margin-top: 3px;
  color: var(--ink-muted);
  font-size: 11.5px;
  font-weight: 500;
}

/* =========================================================
   TWO-COLUMN WORKSPACE & STICKY NOMINATION FORM RAIL
========================================================= */
.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
  align-items: start;
}

.surface-card {
  min-width: 0;
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  overflow: hidden;
}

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

.count-pill {
  padding: 4px 10px;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: var(--surface-subtle);
  color: var(--ink-secondary);
  font-size: 11.5px;
  font-weight: 600;
}

.head-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

/* =========================================================
   READONLY INPUTS & COMPETENCIES
========================================================= */
.field-label {
  display: block;
  margin-bottom: 5px;
  color: var(--ink-secondary);
  font-size: 12px;
  font-weight: 600;
}

.field-label-spaced {
  margin: 18px 0 8px;
}

.clean-input :deep(.q-field__control) {
  border-radius: 8px;
  background: #ffffff;
}

.clean-input :deep(.q-field__prepend) {
  color: var(--ink-muted);
}

.readonly-input :deep(.q-field__control) {
  background: var(--surface-subtle);
}

.readonly-multiline :deep(.q-field__control) {
  height: auto;
  min-height: 40px;
}

.readonly-multiline :deep(.q-field__prepend) {
  align-items: flex-start;
  padding-top: 11px;
  height: auto;
}

.readonly-multiline :deep(textarea.q-field__native) {
  min-height: 22px !important;
  padding-top: 9px;
  padding-bottom: 9px;
  line-height: 1.45;
  resize: none;
  overflow-wrap: anywhere;
}

.competency-section {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px dashed var(--border-hairline);
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.detail-grid--2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 11px 13px;
  border: 1px solid var(--border-hairline);
  border-radius: 9px;
  background: var(--surface-subtle);
}

.detail-item-wide {
  grid-column: 1 / -1;
}

.detail-label {
  color: var(--ink-muted);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.detail-value {
  color: var(--ink-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.competency-groups {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-top: 6px;
}

.competency-group-block {
  padding: 12px 14px;
  border: 1px solid var(--border-hairline);
  border-radius: 9px;
  background: var(--surface-subtle);
}

.competency-group-title {
  margin-bottom: 8px;
  color: var(--ink-primary);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  padding: 4px 10px;
  border: 1px solid var(--border-hairline);
  border-radius: 6px;
  background: var(--surface-card);
  color: var(--ink-primary);
  font-size: 11.5px;
  font-weight: 500;
}

/* =========================================================
   SCHEDULE DATES & TIME
========================================================= */
.schedule-list {
  display: flex;
  flex-direction: column;
}

.schedule-block-item {
  padding: 14px 0;
  border-bottom: 1px solid #edf2f5;
}

.schedule-block-item:first-child {
  padding-top: 2px;
}

.schedule-block-item:last-child {
  padding-bottom: 2px;
  border-bottom: none;
}

.schedule-row {
  display: flex;
  align-items: flex-end;
  gap: 12px;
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

.schedule-speakers-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
  padding-left: 76px;
}

.speakers-label {
  color: var(--ink-muted);
  font-size: 11.5px;
  font-weight: 600;
}

.speakers-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.speaker-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: var(--surface-subtle);
  color: var(--ink-primary);
  font-size: 11.5px;
}

.speaker-chip-meta {
  color: var(--ink-muted);
  font-weight: 400;
}

.muted-text {
  color: var(--ink-muted);
  font-size: 12px;
}

.empty-box {
  padding: 18px;
  border: 1px dashed var(--border-strong);
  border-radius: 10px;
  background: var(--surface-subtle);
  color: var(--ink-muted);
  font-size: 12.5px;
  text-align: center;
}

/* =========================================================
   TABLES
========================================================= */
.clean-table {
  border-radius: 10px;
  border-color: var(--border-hairline);
  overflow: hidden;
}

.nominee-table {
  max-height: 55vh;
}

.clean-table :deep(.q-table__middle) {
  overflow-x: auto;
}

.clean-table :deep(thead th) {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #f8fafb;
  color: #435b6c;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.clean-table :deep(tbody td) {
  height: 50px;
  color: #0f2433;
  font-size: 12.5px;
}

.clean-table :deep(tbody tr:hover) {
  background: #f8fafb;
}

.table-empty {
  padding: 28px 0;
  text-align: center;
  color: var(--ink-muted);
  font-size: 12.5px;
}

.no-data-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 28px 0;
  color: #647a89;
  font-size: 12.5px;
}

.row-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
}

.badge-status {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.badge-status.status-pending {
  color: #9a5b08;
  background: #fdf3dc;
}

.badge-status.status-approved {
  color: var(--brand-emerald-ink);
  background: var(--brand-emerald-soft);
}

.badge-status.status-disapproved {
  color: #b42318;
  background: #fceaea;
}

.reason-cell {
  cursor: help;
}

.reason-tooltip {
  font-size: 11.5px;
  line-height: 1.5;
}

.trained-row {
  background: #fbe9e9;
}

.trained-row:hover {
  background: #f8dede;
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
  padding: 0 16px;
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

.btn-action-height {
  min-height: 36px;
  padding: 0 14px;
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
   SLOTS PILL
========================================================= */
.slots-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: 8px;
  padding: 2px 10px;
  border: 1px solid #b7e4c2;
  border-radius: 999px;
  background: var(--brand-emerald-soft);
  color: var(--brand-emerald-ink);
  font-size: 11.5px;
  font-weight: 600;
  vertical-align: middle;
}

.slots-pill-sep {
  opacity: 0.5;
}

.slots-pill.slots-low {
  border-color: #f3dcb0;
  background: #fdf3dc;
  color: #9a5b08;
}

.slots-pill.slots-full {
  border-color: #f3c4c4;
  background: #fceaea;
  color: #b42318;
}

/* =========================================================
   DIALOGS
========================================================= */
.clean-dialog,
.nomination-dialog {
  border: 1px solid #dfe6ec;
  border-radius: 14px;
  color: #0f2433;
}

.nomination-dialog {
  width: 100%;
  max-width: 90vw;
  max-height: 90vh;
  overflow-y: auto;
}

.dialog-header {
  padding: 16px 20px;
  background: #f8fafb;
}

.dialog-actions {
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

.nomination-stepper :deep(.q-stepper__header) {
  border-bottom: 1px solid #dfe6ec;
}

.office-search {
  margin-bottom: 14px;
}

.suggest-reason :deep(textarea.q-field__native) {
  min-height: 76px;
  font-size: 12.5px;
  line-height: 1.45;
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

@media (max-width: 1024px) {
  .competency-groups {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 900px) {
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .detail-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .event-page {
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

  .schedule-speakers-row {
    padding-left: 0;
  }

  .head-actions {
    width: 100%;
  }

  .head-actions .q-btn {
    flex: 1 1 auto;
  }
}

@media (max-width: 560px) {
  .stat-grid,
  .detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>