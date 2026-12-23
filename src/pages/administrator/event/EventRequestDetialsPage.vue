<template>
  <q-page class="request-details-page">
    <div class="page-shell">
      <!-- =====================================================
           MASTHEAD
      ====================================================== -->
      <header class="masthead">
        <div class="masthead-top">
          <button type="button" class="back-link" @click="goBack">
            <q-icon name="arrow_back" size="16px" />
            <span>Back to requests</span>
          </button>

          <div class="masthead-badges">
            <span
              v-if="request"
              class="source-badge"
              :class="request.source === 'External' ? 'source-external' : 'source-inhouse'"
            >
              <q-icon :name="request.source === 'External' ? 'public' : 'business'" size="14px" />
              <span>{{ request.source }}</span>
            </span>

            <q-badge
              v-if="request"
              :color="STATUS_COLORS[request.status]"
              :label="request.status"
              class="status-pill"
            />
          </div>
        </div>

        <div class="masthead-main">
          <div>
            <h1 class="page-title">{{ request?.office_name || "Event Request" }}</h1>
            <p v-if="request" class="page-subtitle">
              {{ trainingClassificationLabel }}
            </p>
          </div>

          <div v-if="request?.created_at" class="meta-pill">
            <q-icon name="schedule" size="15px" />
            <span>Requested {{ request.created_at }}</span>
          </div>
        </div>
      </header>

      <div v-if="requestLoading" class="state-card row justify-center q-pa-xl">
        <q-spinner color="positive" size="36px" />
      </div>

      <q-banner v-else-if="!request" dense rounded class="bg-red-1 text-red-9 error-banner">
        {{ requestError || "Event request not found." }}
      </q-banner>

      <template v-else>
        <q-banner v-if="eventStore.error" dense rounded class="bg-red-1 text-red-9 error-banner">
          {{ eventStore.error }}
        </q-banner>

        <!-- =====================================================
             MAIN FORM + STICKY SUBMITTED DOCUMENTS RAIL
        ====================================================== -->
        <div class="workspace-grid">
          <!-- LEFT: ORGANIZED FORM SURFACE -->
          <div class="form-surface">
            <!-- 1. EVENT & ACTIVITY DETAILS -->
            <section class="form-block">
              <div class="block-head">
                <div>
                  <h2 class="block-title">Event &amp; Activity Details</h2>
                  <p class="block-sub">Core details of the requested training or learning event.</p>
                </div>
              </div>

              <div class="row q-col-gutter-md">
                <div class="col-12 col-md-7">
                  <label class="field-label">Activity / Training Title <span class="req">*</span></label>
                  <q-select
                    v-model="eventForm.title_name"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="400"
                    new-value-mode="add-unique"
                    :options="titleOptions"
                    :loading="titleLoading"
                    @filter="filterTitles"
                    @input-value="onTitleInput"
                    popup-content-class="title-dropdown-scroll"
                    placeholder="Enter event title"
                    class="clean-input"
                  />
                </div>

                <div class="col-12 col-md-5">
                  <label class="field-label">Venue</label>
                  <q-select
                    v-model="eventForm.venue_name"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="400"
                    new-value-mode="add-unique"
                    :options="venueOptions"
                    :loading="venueLoading"
                    @filter="filterVenues"
                    @input-value="onVenuesInput"
                    placeholder="Enter event venue"
                    popup-content-class="title-dropdown-scroll"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="place" size="17px" />
                    </template>
                  </q-select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="field-label">Learning Type <span class="req">*</span></label>
                  <q-select
                    v-model="eventForm.intervention_name"
                    outlined
                    dense
                    emit-value
                    map-options
                    :options="interventionOptions"
                    placeholder="Select intervention"
                    class="clean-input"
                    :display-value="eventForm.intervention_name ? undefined : 'Select intervention'"
                  >
                    <template #prepend>
                      <q-icon name="school" size="17px" />
                    </template>
                  </q-select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="field-label">Source <span class="req">*</span></label>
                  <q-select
                    v-model="eventForm.source_name"
                    outlined
                    dense
                    emit-value
                    map-options
                    :options="sourceOptions"
                    placeholder="Select source"
                    class="clean-input"
                    :display-value="eventForm.source_name ? undefined : 'Select source'"
                  >
                    <template #prepend>
                      <q-icon :name="eventForm.source_name === 'external' ? 'public' : 'business'" size="17px" />
                    </template>
                  </q-select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="field-label">Competency Category</label>
                  <q-select
                    v-model="eventForm.category_name"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="400"
                    new-value-mode="add-unique"
                    :options="categoryOptions"
                    :loading="categoryLoading"
                    @filter="filterCategory"
                    @input-value="onCategoryInput"
                    popup-content-class="title-dropdown-scroll"
                    placeholder="Enter competency category"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="workspace_premium" size="17px" />
                    </template>
                  </q-select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="field-label">Activity <span class="req">*</span></label>
                  <q-select
                    v-model="eventForm.type_name"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="400"
                    new-value-mode="add-unique"
                    :options="typeOptions"
                    :loading="typeLoading"
                    @filter="filterType"
                    @input-value="onTypeInput"
                    placeholder="Enter event activity"
                    popup-content-class="title-dropdown-scroll"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="category" size="17px" />
                    </template>
                  </q-select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="field-label">Mode</label>
                  <q-select
                    v-model="eventForm.mode_name"
                    outlined
                    dense
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="400"
                    new-value-mode="add-unique"
                    :options="modeOptions"
                    :loading="modeLoading"
                    @filter="filterModes"
                    @input-value="onModesInput"
                    placeholder="Enter event mode"
                    popup-content-class="title-dropdown-scroll"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="devices" size="17px" />
                    </template>
                  </q-select>
                </div>

                <div class="col-12 col-sm-4">
                  <label class="field-label">Hours</label>
                  <q-input
                    v-model.number="eventForm.hours"
                    type="number"
                    outlined
                    dense
                    min="0"
                    placeholder="e.g., 8"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="schedule" size="17px" />
                    </template>
                  </q-input>
                </div>

                <div class="col-12 col-sm-6">
                  <label class="field-label">Conductor</label>
                  <q-input
                    v-model="eventForm.conducted_by"
                    outlined
                    dense
                    placeholder="e.g., CHRMO or Training Provider"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="person" size="17px" />
                    </template>
                  </q-input>
                </div>

                <div class="col-12 col-sm-6">
                  <label class="field-label">Fee</label>
                  <q-input
                    v-model="eventForm.fee"
                    outlined
                    dense
                    placeholder="e.g., Free or ₱2,500"
                    class="clean-input"
                  >
                    <template #prepend>
                      <q-icon name="payments" size="17px" />
                    </template>
                  </q-input>
                </div>
              </div>
            </section>

            <!-- 2. SALARY GRADE & QUALIFICATIONS -->
            <section class="form-block">
              <div class="block-head block-head--row">
                <div>
                  <h2 class="block-title">Salary Grade &amp; Qualifications</h2>
                  <p class="block-sub">Set the eligible salary grade range and participant qualifications.</p>
                </div>

                <q-btn
                  outline
                  dense
                  no-caps
                  icon="tune"
                  :label="sgLabel ? 'Edit SG' : 'Set Salary Grade'"
                  class="btn-outline"
                  @click="openSgDialog"
                />
              </div>

              <div class="sg-row">
                <div class="sg-row-info">
                  <span class="sg-row-label">Eligible Salary Grade:</span>
                  <q-chip
                    v-if="sgLabel"
                    dense
                    removable
                    color="green-1"
                    text-color="green-9"
                    class="sg-chip"
                    @remove="clearSg"
                  >
                    {{ sgLabel }}
                  </q-chip>
                  <span v-else class="sg-row-empty">Not set (open to all grades)</span>
                </div>
              </div>

              <div>
                <label class="field-label">Qualifications</label>
                <q-input
                  v-model="eventForm.qualifications"
                  outlined
                  type="textarea"
                  rows="3"
                  placeholder="Enter participant qualifications or eligibility requirements"
                  class="clean-input qualifications-input"
                />
              </div>
            </section>

            <!-- 3. COMPETENCY -->
            <section class="form-block">
              <div class="block-head">
                <div>
                  <h2 class="block-title">Competency</h2>
                  <p class="block-sub">Select the core, technical, and leadership competencies addressed by this event.</p>
                </div>
              </div>

              <div class="competency-groups">
                <div class="competency-group">
                  <div class="competency-group-title">Core</div>
                  <div class="competency-grid">
                    <q-checkbox
                      v-for="option in coreOptions"
                      :key="option.value"
                      v-model="eventForm.competencies"
                      :val="option.value"
                      :label="option.label"
                      color="green"
                      keep-color
                      dense
                      class="competency-checkbox"
                    />
                  </div>
                </div>

                <div class="competency-group">
                  <div class="competency-group-title">Technical</div>
                  <div class="competency-grid">
                    <q-checkbox
                      v-for="option in technicalOptions"
                      :key="option.value"
                      v-model="eventForm.competencies"
                      :val="option.value"
                      :label="option.label"
                      color="green"
                      keep-color
                      dense
                      class="competency-checkbox"
                    />
                  </div>
                </div>

                <div class="competency-group">
                  <div class="competency-group-title">Leadership</div>
                  <div class="competency-grid">
                    <q-checkbox
                      v-for="option in leadershipOptions"
                      :key="option.value"
                      v-model="eventForm.competencies"
                      :val="option.value"
                      :label="option.label"
                      color="green"
                      keep-color
                      dense
                      class="competency-checkbox"
                    />
                  </div>
                </div>
              </div>
            </section>

            <!-- 4. SCHEDULE & DEPARTMENT -->
            <section class="form-block">
              <div class="block-head">
                <div>
                  <h2 class="block-title">Schedule &amp; Departments</h2>
                  <p class="block-sub">Manage training dates, session times, resource speakers, and participating offices.</p>
                </div>
              </div>

              <q-tabs
                v-model="activeTab"
                dense
                class="tab-navigation"
                active-color="positive"
                indicator-color="positive"
                align="left"
                narrow-indicator
              >
                <q-tab name="schedule" icon="calendar_month" :label="`Schedule Dates (${eventForm.schedules.length})`" />
                <q-tab name="department" icon="business" :label="`Departments (${eventForm.departments.length})`" />
              </q-tabs>

              <q-tab-panels v-model="activeTab" animated class="tab-panels">
                <!-- SCHEDULE TAB -->
                <q-tab-panel name="schedule" class="tab-panel">
                  <div class="schedule-heading-row">
                    <div>
                      <div v-if="selectedDateRange" class="selected-date-range">
                        {{ selectedDateRange }}
                      </div>
                      <div v-else class="selected-date-range empty">
                        No dates selected
                      </div>
                    </div>

                    <q-btn
                      outline
                      dense
                      no-caps
                      icon="calendar_month"
                      label="Select Date"
                      class="btn-outline"
                      @click="openDateDialog"
                    />
                  </div>

                  <div class="schedule-table">
                    <div class="schedule-table-header">
                      <div class="date-column-text">Date</div>
                      <div class="time-column-text">Morning - Afternoon</div>
                      <div class="action-column">Action</div>
                    </div>

                    <div v-for="(schedule, index) in eventForm.schedules" :key="schedule.id" class="schedule-item">
                      <div class="schedule-row">
                        <div class="date-column schedule-date">
                          <span class="schedule-day-tag">Day {{ index + 1 }}</span>
                          <span>{{ schedule.date }}</span>
                        </div>

                        <div class="time-column">
                          <div class="time-inputs">
                            <q-input
                              :model-value="formatTimeDisplay(schedule.time_in_from)"
                              outlined
                              dense
                              readonly
                              placeholder="Morning In"
                              class="time-input"
                            >
                              <template #append>
                                <q-icon
                                  v-if="schedule.time_in_from"
                                  name="close"
                                  class="time-picker-icon time-clear-icon"
                                  @click.stop="schedule.time_in_from = null"
                                />
                                <q-icon v-else name="access_time" class="time-picker-icon">
                                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                    <q-time v-model="schedule.time_in_from" mask="HH:mm" color="green" :options="amOnly">
                                      <div class="row items-center justify-end">
                                        <q-btn v-close-popup label="Close" color="green" flat no-caps />
                                      </div>
                                    </q-time>
                                  </q-popup-proxy>
                                </q-icon>
                              </template>
                            </q-input>

                            <q-input
                              :model-value="formatTimeDisplay(schedule.time_in_to)"
                              outlined
                              dense
                              readonly
                              placeholder="Morning Out"
                              class="time-input"
                            >
                              <template #append>
                                <q-icon
                                  v-if="schedule.time_in_to"
                                  name="close"
                                  class="time-picker-icon time-clear-icon"
                                  @click.stop="schedule.time_in_to = null"
                                />
                                <q-icon v-else name="access_time" class="time-picker-icon">
                                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                    <q-time v-model="schedule.time_in_to" mask="HH:mm" color="green">
                                      <div class="row items-center justify-end">
                                        <q-btn v-close-popup label="Close" color="green" flat no-caps />
                                      </div>
                                    </q-time>
                                  </q-popup-proxy>
                                </q-icon>
                              </template>
                            </q-input>

                            <span class="time-separator">-</span>

                            <q-input
                              :model-value="formatTimeDisplay(schedule.time_out_from)"
                              outlined
                              dense
                              readonly
                              placeholder="Afternoon In"
                              class="time-input"
                            >
                              <template #append>
                                <q-icon
                                  v-if="schedule.time_out_from"
                                  name="close"
                                  class="time-picker-icon time-clear-icon"
                                  @click.stop="schedule.time_out_from = null"
                                />
                                <q-icon v-else name="access_time" class="time-picker-icon">
                                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                    <q-time v-model="schedule.time_out_from" mask="HH:mm" color="green" :options="pmOnly">
                                      <div class="row items-center justify-end">
                                        <q-btn v-close-popup label="Close" color="green" flat no-caps />
                                      </div>
                                    </q-time>
                                  </q-popup-proxy>
                                </q-icon>
                              </template>
                            </q-input>

                            <q-input
                              :model-value="formatTimeDisplay(schedule.time_out_to)"
                              outlined
                              dense
                              readonly
                              placeholder="Afternoon Out"
                              class="time-input"
                            >
                              <template #append>
                                <q-icon
                                  v-if="schedule.time_out_to"
                                  name="close"
                                  class="time-picker-icon time-clear-icon"
                                  @click.stop="schedule.time_out_to = null"
                                />
                                <q-icon v-else name="access_time" class="time-picker-icon">
                                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                                    <q-time v-model="schedule.time_out_to" mask="HH:mm" color="green">
                                      <div class="row items-center justify-end">
                                        <q-btn v-close-popup label="Close" color="green" flat no-caps />
                                      </div>
                                    </q-time>
                                  </q-popup-proxy>
                                </q-icon>
                              </template>
                            </q-input>
                          </div>
                        </div>

                        <div class="action-column">
                          <q-btn flat round dense icon="delete_outline" class="delete-btn" @click="removeSchedule(index)">
                            <q-tooltip>Remove Date</q-tooltip>
                          </q-btn>
                        </div>
                      </div>

                      <!-- RESOURCE SPEAKERS PER DATE -->
                      <div class="schedule-speakers">
                        <div class="schedule-speakers-label">Resource Speaker/s</div>

                        <div v-for="(speaker, sIndex) in schedule.speakers" :key="speaker.id" class="speaker-row">
                          <q-select
                            :model-value="speaker.name || null"
                            outlined
                            dense
                            use-input
                            input-debounce="400"
                            :options="speakerOptions"
                            :loading="speakerLoading"
                            :placeholder="speaker.name ? '' : 'Select resource speaker'"
                            popup-content-class="title-dropdown-scroll"
                            class="clean-input speaker-input"
                            @filter="filterSpeakers"
                            @update:model-value="(val) => onSpeakerSelect(speaker, val)"
                          >
                            <template #selected>
                              <span v-if="speaker.name">{{ speaker.name }}</span>
                            </template>

                            <template #option="scope">
                              <q-item v-bind="scope.itemProps">
                                <q-item-section>
                                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                                  <q-item-label caption>
                                    {{ [scope.opt.position, scope.opt.agency].filter(Boolean).join(" • ") || "—" }}
                                  </q-item-label>
                                </q-item-section>
                              </q-item>
                            </template>

                            <template #no-option>
                              <q-item>
                                <q-item-section class="text-grey">No speaker found</q-item-section>
                              </q-item>
                            </template>
                          </q-select>

                          <q-input
                            v-model="speaker.position"
                            outlined
                            dense
                            placeholder="Position"
                            class="clean-input speaker-agency-input"
                            readonly
                          />
                          <q-input
                            v-model="speaker.agency"
                            outlined
                            dense
                            placeholder="Agency"
                            class="clean-input speaker-agency-input"
                            readonly
                          />

                          <q-btn
                            v-if="schedule.speakers.length > 1"
                            flat
                            round
                            dense
                            icon="close"
                            class="remove-speaker-btn"
                            @click="removeScheduleSpeaker(schedule, sIndex)"
                          >
                            <q-tooltip>Remove Speaker</q-tooltip>
                          </q-btn>
                        </div>

                        <div class="speaker-action-row">
                          <q-btn
                            outline
                            no-caps
                            dense
                            icon="add"
                            label="Add Speaker"
                            class="btn-outline"
                            @click="addScheduleSpeaker(schedule)"
                          />
                          <q-btn
                            v-if="eventForm.schedules.length > 1"
                            flat
                            no-caps
                            dense
                            icon="content_copy"
                            label="Copy to all dates"
                            class="copy-speaker-btn"
                            @click="copySpeakersToAll(index)"
                          />
                        </div>
                      </div>
                    </div>

                    <div v-if="!eventForm.schedules.length" class="schedule-empty">
                      <q-icon name="calendar_month" size="28px" />
                      <span>Select a date to create a schedule</span>
                    </div>
                  </div>
                </q-tab-panel>

                <!-- DEPARTMENT TAB -->
                <q-tab-panel name="department" class="tab-panel">
                  <div class="department-header">
                    <div class="attendee-count">
                      Total of Attendees: <strong>{{ totalAttendees }}</strong>
                    </div>

                    <q-btn
                      outline
                      dense
                      no-caps
                      icon="add"
                      label="Add Department"
                      class="btn-outline"
                      @click="openDepartmentDialog"
                    />
                  </div>

                  <q-input
                    v-model="departmentSearch"
                    outlined
                    dense
                    clearable
                    placeholder="Search added departments"
                    class="clean-input department-search"
                  >
                    <template #prepend>
                      <q-icon name="search" size="17px" />
                    </template>
                  </q-input>

                  <div class="department-table-container">
                    <q-table
                      :rows="filteredDepartments"
                      :columns="departmentColumns"
                      row-key="id"
                      :rows-per-page-options="[5, 10, 25]"
                      v-model:pagination="departmentPagination"
                      class="department-table"
                      flat
                      bordered
                    >
                      <template #body-cell-name="props">
                        <q-td :props="props">
                          <div class="department-name-cell">{{ props.row.name }}</div>
                        </q-td>
                      </template>

                      <template #body-cell-attendees="props">
                        <q-td :props="props">
                          <q-input
                            v-model.number="props.row.attendees"
                            type="number"
                            min="0"
                            outlined
                            dense
                            class="attendee-input-main"
                          />
                        </q-td>
                      </template>

                      <template #body-cell-action="props">
                        <q-td :props="props">
                          <div class="action-btn-group">
                            <q-btn
                              flat
                              round
                              dense
                              icon="visibility"
                              color="primary"
                              @click="openDepartmentEmployeesDialog(props.row)"
                            >
                              <q-tooltip>View Selected Employees</q-tooltip>
                            </q-btn>

                            <q-btn
                              flat
                              round
                              dense
                              icon="delete_outline"
                              class="delete-btn"
                              @click="removeDepartment(props.rowIndex)"
                            >
                              <q-tooltip>Remove Department</q-tooltip>
                            </q-btn>
                          </div>
                        </q-td>
                      </template>

                      <template #no-data>
                        <div class="empty-state">
                          <q-icon name="business" size="32px" color="grey-4" />
                          <div>No departments added.</div>
                        </div>
                      </template>
                    </q-table>
                  </div>
                </q-tab-panel>
              </q-tab-panels>
            </section>

            <!-- 5. FORMS & EVALUATION -->
            <section class="form-block">
              <div class="block-head">
                <div>
                  <h2 class="block-title">Forms &amp; Evaluation</h2>
                  <p class="block-sub">Set form availability schedule and select required participant forms and evaluations.</p>
                </div>
              </div>

              <div class="row q-col-gutter-md q-mb-md">
                <div class="col-12 col-sm-6">
                  <label class="field-label">Form Open Time</label>
                  <q-input
                    :model-value="formatFormDate(eventForm.form_open_date)"
                    outlined
                    dense
                    readonly
                    placeholder="Select open date & time"
                    class="clean-input"
                  >
                    <template #append>
                      <q-icon
                        v-if="eventForm.form_open_date"
                        name="close"
                        class="time-picker-icon"
                        @click.stop="eventForm.form_open_date = null"
                      />
                      <q-icon v-else name="event" class="time-picker-icon">
                        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                          <div class="row no-wrap">
                            <q-date v-model="eventForm.form_open_date" mask="YYYY-MM-DD HH:mm" color="green" />
                            <q-time v-model="eventForm.form_open_date" mask="YYYY-MM-DD HH:mm" color="green" />
                          </div>
                          <div class="row items-center justify-end q-pa-sm">
                            <q-btn v-close-popup label="Done" color="green" flat no-caps />
                          </div>
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>
                </div>

                <div class="col-12 col-sm-6">
                  <label class="field-label">Form Due Time</label>
                  <q-input
                    :model-value="formatFormDate(eventForm.form_due_date)"
                    outlined
                    dense
                    readonly
                    placeholder="Select due date & time"
                    class="clean-input"
                  >
                    <template #append>
                      <q-icon
                        v-if="eventForm.form_due_date"
                        name="close"
                        class="time-picker-icon"
                        @click.stop="eventForm.form_due_date = null"
                      />
                      <q-icon v-else name="event" class="time-picker-icon">
                        <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                          <div class="row no-wrap">
                            <q-date v-model="eventForm.form_due_date" mask="YYYY-MM-DD HH:mm" color="green" />
                            <q-time v-model="eventForm.form_due_date" mask="YYYY-MM-DD HH:mm" color="green" />
                          </div>
                          <div class="row items-center justify-end q-pa-sm">
                            <q-btn v-close-popup label="Done" color="green" flat no-caps />
                          </div>
                        </q-popup-proxy>
                      </q-icon>
                    </template>
                  </q-input>
                </div>
              </div>

              <div class="row q-col-gutter-md">
                <div class="col-12 col-sm-6">
                  <div class="competency-group full-height">
                    <div class="competency-group-title">Forms</div>
                    <div class="forms-list">
                      <q-checkbox
                        v-for="option in formsOptions"
                        :key="option.value"
                        v-model="eventForm.forms"
                        :val="option.value"
                        :label="option.label"
                        color="green"
                        keep-color
                        dense
                        class="competency-checkbox"
                      />
                    </div>
                  </div>
                </div>

                <div class="col-12 col-sm-6">
                  <div class="competency-group full-height">
                    <div class="competency-group-title">Evaluation</div>
                    <div class="forms-list">
                      <q-checkbox
                        v-for="option in evaluationOptions"
                        :key="option.value"
                        v-model="eventForm.evaluations"
                        :val="option.value"
                        :label="option.label"
                        color="green"
                        keep-color
                        dense
                        class="competency-checkbox"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 6. ARMS, ASSESSMENT & FEEDBACK -->
            <section class="form-block">
              <div class="block-head">
                <div>
                  <h2 class="block-title">ARMS, Assessment &amp; Feedback</h2>
                  <p class="block-sub">Configure ARMS sync, pre/post assessments, and participant feedback forms.</p>
                </div>
              </div>

              <div class="config-stack">
                <!-- ARMS -->
                <div class="config-item">
                  <div class="arms-card" :class="{ 'arms-card--on': eventForm.sync_to_arms }">
                    <div class="arms-card-info">
                      <q-icon name="sync_alt" size="20px" class="arms-card-icon" />
                      <div>
                        <div class="arms-card-title">Create event on ARMS</div>
                        <div class="arms-card-desc">
                          When turned on, this event will also be created on ARMS once approved.
                        </div>
                      </div>
                    </div>
                    <q-toggle v-model="eventForm.sync_to_arms" color="green" keep-color />
                  </div>

                  <div v-if="eventForm.sync_to_arms" class="arms-hint">
                    <q-icon name="info_outline" size="18px" color="blue-7" />
                    <span class="arms-hint-text">Make sure the Venue, Schedule Date, and Department are complete.</span>
                  </div>
                </div>

                <!-- ASSESSMENT -->
                <div class="config-item">
                  <div class="assessment-header">
                    <div>
                      <div class="config-sub-title">Assessment</div>
                      <div class="config-sub-desc">Pre-test, quiz, or post-test forms for participants.</div>
                    </div>

                    <div class="assessment-header-actions">
                      <q-btn
                        v-if="assessmentCount === 0"
                        outline
                        dense
                        no-caps
                        icon="add"
                        label="Create Assessment"
                        class="btn-outline"
                        @click="openAssessmentDialog"
                      />
                      <template v-else>
                        <q-btn
                          outline
                          no-caps
                          dense
                          icon="edit"
                          label="Edit Assessment"
                          class="btn-outline"
                          @click="openAssessmentDialog"
                        />
                        <q-btn
                          flat
                          no-caps
                          dense
                          icon="close"
                          label="Remove"
                          class="remove-assessment-btn"
                          @click="removeAllAssessments"
                        />
                      </template>
                    </div>
                  </div>

                  <div
                    v-if="assessmentCount > 0"
                    class="arms-card assessment-toggle-card"
                    :class="eventForm.is_assessment_open ? 'arms-card--on' : 'arms-card--off'"
                  >
                    <div class="arms-card-info">
                      <q-icon
                        :name="eventForm.is_assessment_open ? 'lock_open' : 'lock'"
                        :color="eventForm.is_assessment_open ? 'green-7' : 'red-7'"
                        size="20px"
                        class="arms-card-icon"
                      />
                      <div class="arms-card-desc">
                        {{
                          eventForm.is_assessment_open
                            ? 'The assessment is open. Employees can now answer the tests.'
                            : 'The assessment is closed. Turn this on to make it available to employees.'
                        }}
                      </div>
                    </div>
                    <q-toggle
                      v-model="eventForm.is_assessment_open"
                      :color="eventForm.is_assessment_open ? 'green' : 'red'"
                      keep-color
                    />
                  </div>

                  <div v-if="assessmentCount > 0" class="assessment-summary">
                    <div v-for="test in assessmentTests" :key="test.key" class="assessment-summary-row">
                      <q-icon
                        :name="test.form ? 'check_circle' : 'radio_button_unchecked'"
                        :color="test.form ? 'green-7' : 'grey-5'"
                        size="18px"
                      />
                      <span class="assessment-summary-label">{{ test.label }}</span>
                      <span class="assessment-summary-meta">{{ testStatus(test) }}</span>
                    </div>
                  </div>
                </div>

                <!-- FEEDBACK -->
                <div class="config-item">
                  <div class="assessment-header">
                    <div>
                      <div class="config-sub-title">Feedback</div>
                      <div class="config-sub-desc">Post-training feedback survey for participants.</div>
                    </div>

                    <div class="assessment-header-actions">
                      <q-btn
                        v-if="!feedbackForm"
                        outline
                        dense
                        no-caps
                        icon="add"
                        label="Create Feedback"
                        class="btn-outline"
                        @click="openFeedbackDialog"
                      />
                      <template v-else>
                        <q-btn
                          outline
                          no-caps
                          dense
                          icon="edit"
                          label="Edit Feedback"
                          class="btn-outline"
                          @click="openFeedbackDialog"
                        />
                        <q-btn
                          flat
                          no-caps
                          dense
                          icon="close"
                          label="Remove"
                          class="remove-assessment-btn"
                          @click="removeFeedback"
                        />
                      </template>
                    </div>
                  </div>

                  <div v-if="feedbackForm" class="assessment-summary">
                    <div class="assessment-summary-row">
                      <q-icon name="check_circle" color="green-7" size="18px" />
                      <span class="assessment-summary-label">{{ feedbackForm.title }}</span>
                      <span class="assessment-summary-meta">{{ feedbackSummary }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- FORM FOOTER -->
            <div v-if="request?.status === 'Pending'" class="form-footer">
              <div class="footer-status">
                <q-icon name="info_outline" size="16px" class="status-icon-muted" />
                <span>Review all details and attached documents before approving or disapproving.</span>
              </div>

              <div class="footer-actions">
                <q-btn
                  outline
                  no-caps
                  icon="close"
                  label="Disapprove"
                  class="btn-danger-outline"
                  :loading="disapproving"
                  :disable="saving"
                  @click="disapprove"
                />
                <q-btn
                  unelevated
                  no-caps
                  icon="check"
                  label="Approve"
                  class="btn-primary"
                  :loading="saving"
                  :disable="disapproving"
                  @click="approve"
                />
              </div>
            </div>
          </div>

          <!-- RIGHT: STICKY SUBMITTED DOCUMENTS RAIL -->
          <aside class="documents-rail">
            <div v-for="section in documentSections" :key="section.title" class="rail-card">
              <div class="rail-head">
                <h2 class="rail-title">{{ section.title }}</h2>
                <p class="rail-sub">
                  {{ section.items.filter((d) => d.submitted).length }} of {{ section.items.length }} submitted
                </p>
              </div>

              <ul class="doc-ledger">
                <li v-for="doc in section.items" :key="doc.key" class="doc-ledger-row">
                  <q-icon
                    :name="doc.submitted ? 'check_circle' : 'radio_button_unchecked'"
                    :color="doc.submitted ? 'positive' : 'grey-5'"
                    size="18px"
                    class="doc-ledger-icon"
                  />
                  <div class="doc-ledger-copy">
                    <div class="doc-ledger-label">{{ doc.label }}</div>
                    <div class="doc-ledger-meta">
                      {{ doc.name || (doc.submitted ? "Submitted" : "Not yet submitted") }}
                    </div>
                  </div>
                  <q-btn
                    v-if="doc.submitted"
                    outline
                    dense
                    no-caps
                    icon="visibility"
                    label="View"
                    class="btn-outline btn-doc-view"
                    :loading="viewingDocKey === doc.key"
                    @click="viewDocument(doc)"
                  />
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </template>
    </div>

    <!-- =========================================================
         DATE DIALOG
    ========================================================== -->
    <q-dialog v-model="showDateDialog">
      <q-card class="date-dialog">
        <EventDialogHeader title="Select Schedule Dates" subtitle="Select one or multiple dates for this event." />

        <q-separator />

        <q-card-section class="date-dialog-body">
          <q-date v-model="selectedDates" multiple today-btn mask="YYYY-MM-DD" color="green" minimal
            class="full-width" />
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat no-caps label="Cancel" v-close-popup />
          <q-btn unelevated no-caps label="Apply Dates" class="save-dialog-btn" @click="applyDates" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- =========================================================
         DEPARTMENT DIALOG
    ========================================================== -->
    <q-dialog v-model="showDepartmentDialog" maximized transition-show="slide-up" transition-hide="slide-down">
      <q-card class="department-dialog">
        <EventDialogHeader title="Add Departments &amp; Employees"
          subtitle="Select departments/employees and specify the number of attendees for each." />

        <q-separator />

        <!-- TABS: DEPARTMENT / EMPLOYEE -->
        <q-tabs v-model="dialogTab" dense class="tab-navigation" active-color="green" indicator-color="green"
          align="left" narrow-indicator>
          <q-tab name="department" label="Department" />
          <q-tab name="employee" label="Employee" />
        </q-tabs>

        <q-separator />

        <q-tab-panels v-model="dialogTab" animated class="department-dialog-body">

          <!-- ===================== DEPARTMENT PANEL ===================== -->
          <q-tab-panel name="department" class="dialog-tab-panel">
            <!-- Search Bar -->
            <q-input v-model="officeSearch" outlined dense clearable placeholder="Search departments..."
              class="office-search">
              <template #prepend>
                <q-icon name="search" />
              </template>
            </q-input>

            <!-- Quick Actions Row -->
            <div class="quick-actions-row">
              <div class="selection-actions">
                <q-btn flat dense no-caps label="Select All" class="select-all-btn" :disable="!filteredOffices.length"
                  @click="selectAllOffices" />
                <q-btn flat dense no-caps label="Clear All" class="clear-all-btn" :disable="!selectedOffices.length"
                  @click="clearAllOffices" />

                <div class="selected-badge" v-if="selectedOffices.length > 0">
                  <q-badge color="green" text-color="white" rounded>
                    {{ selectedOffices.length }} department{{
                      selectedOffices.length > 1 ? "s" : ""
                    }}
                    selected
                  </q-badge>
                </div>
              </div>

              <div class="bulk-attendee-wrapper">
                <q-input v-model.number="bulkAttendeeCount" type="number" min="0" outlined dense
                  placeholder="Set all to" class="bulk-input" style="width: 120px" />
                <q-btn flat no-caps color="green" label="Apply to All Selected" :disable="selectedOffices.length === 0 ||
                  bulkAttendeeCount === null ||
                  bulkAttendeeCount === ''
                  " @click="applyBulkAttendees" class="apply-bulk-btn" />
              </div>
            </div>

            <!-- Offices Table -->
            <div class="offices-table-container">
              <q-table :rows="filteredOffices" :columns="officeColumns" row-key="officeId"
                :loading="officeStore.loading" :rows-per-page-options="[5, 10, 25, 50]"
                v-model:pagination="officePagination" binary-state-sort selection="multiple"
                v-model:selected="selectedOffices" class="offices-table" flat bordered>
                <template #body-cell-office_name="props">
                  <q-td :props="props">
                    <div class="office-name-cell">{{ props.row.office_name }}</div>
                  </q-td>
                </template>

                <template #body-cell-attendees="props">
                  <q-td :props="props">
                    <q-input v-model.number="props.row._attendees" type="number" min="0" outlined dense placeholder="0"
                      class="attendee-input-cell" @update:model-value="updateAttendeeValue(props.row)">
                      <template #append>
                        <q-icon name="people" color="grey-6" size="18px" />
                      </template>
                    </q-input>
                  </q-td>
                </template>

                <template #loading>
                  <div class="loading-state">
                    <q-spinner-dots color="green" size="40px" />
                    <div>Loading departments...</div>
                  </div>
                </template>

                <template #no-data>
                  <div class="no-data-state">
                    <q-icon name="business" size="40px" color="grey-4" />
                    <div>No departments available</div>
                  </div>
                </template>
              </q-table>
            </div>
          </q-tab-panel>

          <!-- ===================== EMPLOYEE PANEL ===================== -->
          <q-tab-panel name="employee" class="dialog-tab-panel">
            <!-- OFFICE SELECTOR -->
            <q-select v-model="activeEmployeeOffice" outlined dense emit-value map-options
              :options="departmentOfficeOptions" :loading="eventStore.loading" label="Select Office"
              class="custom-input" @update:model-value="onOfficeChangeForEmployees" />

            <div v-if="!activeEmployeeOffice" class="empty-state">
              <q-icon name="info" size="28px" color="grey-4" />
              <div>Select an office above to view suggested employees.</div>
            </div>

            <template v-else>
              <!-- SEARCH BAR -->
              <q-input v-model="employeeSearch" outlined dense clearable placeholder="Search employees..."
                class="office-search employee-search-spacing">
                <template #prepend>
                  <q-icon name="search" />
                </template>
              </q-input>

              <div class="quick-actions-row">
                <div class="selection-actions">
                  <q-btn flat dense no-caps label="Select All" class="select-all-btn"
                    :disable="!filteredSuggestedEmployees.length" @click="selectAllEmployeesForOffice" />
                  <q-btn flat dense no-caps label="Clear All" class="clear-all-btn"
                    :disable="!currentOfficeSelectedEmployees.length" @click="clearAllEmployeesForOffice" />

                  <div class="selected-badge" v-if="currentOfficeSelectedEmployees.length > 0">
                    <q-badge color="green" text-color="white" rounded>
                      {{ currentOfficeSelectedEmployees.length }} employee{{
                        currentOfficeSelectedEmployees.length > 1 ? "s" : ""
                      }} selected
                    </q-badge>
                  </div>
                </div>
              </div>

              <div class="offices-table-container">
                <q-table :rows="filteredSuggestedEmployees" :columns="employeeColumns" row-key="ControlNo"
                  :loading="eventStore.loading" :rows-per-page-options="[5, 10, 25, 50]"
                  v-model:pagination="employeeTablePagination" selection="multiple"
                  v-model:selected="currentOfficeSelectedEmployees" class="offices-table" flat bordered>
                  <template #body="props">
                    <q-tr :props="props" :class="{ 'trained-row': props.row.isAlreadyTrained }">
                      <q-td auto-width>
                        <q-checkbox v-model="props.selected" />
                      </q-td>

                      <q-td v-for="col in props.cols" :key="col.name" :props="props">
                        <template v-if="col.name === 'isAlreadyTrained'">
                          <q-badge :color="props.row.isAlreadyTrained ? 'red' : 'green'">
                            {{ props.row.isAlreadyTrained ? 'Yes' : 'No' }}
                          </q-badge>
                        </template>
                        <template v-else-if="col.name === 'Action'">
                          <q-btn flat dense round icon="visibility" color="primary"
                            @click="openEmployeeRecordDialog(props.row)">
                            <q-tooltip>View Records</q-tooltip>
                          </q-btn>
                        </template>
                        <template v-else>
                          {{ col.value }}
                        </template>
                      </q-td>
                    </q-tr>
                  </template>

                  <template #loading>
                    <div class="loading-state">
                      <q-spinner-dots color="green" size="40px" />
                      <div>Loading suggested employees...</div>
                    </div>
                  </template>

                  <template #no-data>
                    <div class="no-data-state">
                      <q-icon name="person" size="40px" color="grey-4" />
                      <div>No suggested employees found for this office.</div>
                    </div>
                  </template>
                </q-table>
              </div>
            </template>
          </q-tab-panel>

        </q-tab-panels>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat no-caps label="Cancel" v-close-popup />
          <q-btn unelevated no-caps label="Add Selected" class="save-dialog-btn"
            :disable="selectedOffices.length === 0 && allSelectedEmployees.length === 0"
            @click="addSelectedDepartments" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- =========================================================
     EMPLOYEE RECORD DIALOG (Civil Service + Training)
    ========================================================== -->
    <q-dialog v-model="showEmployeeRecordDialog">
      <q-card class="employee-record-dialog">
        <EventDialogHeader :title="selectedEmployeeRecord?.name || 'Employee Record'"
          :subtitle="selectedEmployeeRecord?.position || ''" />

        <q-separator />

        <q-card-section class="employee-record-body">
          <!-- CIVIL SERVICE SECTION -->
          <div class="record-section-title">Civil Service Eligibility</div>

          <div v-if="selectedEmployeeRecord?.x_civil_service?.length" class="record-table">
            <q-markup-table flat bordered dense>
              <thead>
                <tr>
                  <th class="text-left">Eligibility</th>
                  <th class="text-left">Date</th>
                  <th class="text-left">Rating</th>
                  <th class="text-left">Place</th>
                  <th class="text-left">License No.</th>
                  <th class="text-left">License Expiry</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(cs, index) in selectedEmployeeRecord.x_civil_service" :key="index">
                  <td>{{ cs.CivilServe }}</td>
                  <td>{{ cs.Dates }}</td>
                  <td>{{ cs.Rates }}</td>
                  <td>{{ cs.Place }}</td>
                  <td>{{ cs.LNumber || '—' }}</td>
                  <td>{{ cs.LDate || '—' }}</td>
                </tr>
              </tbody>
            </q-markup-table>
          </div>
          <div v-else class="record-empty">
            No civil service records found.
          </div>

          <!-- TRAINING SECTION -->
          <div class="record-section-title training-title">Training Attended</div>

          <div v-if="selectedEmployeeRecord?.x_training?.length" class="record-table">
            <q-markup-table flat bordered dense>
              <thead>
                <tr>
                  <th class="text-left">Training</th>
                  <th class="text-left">Hours</th>
                  <th class="text-left">Conductor</th>
                  <th class="text-left">Date From</th>
                  <th class="text-left">Date To</th>
                  <th class="text-left">Type</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(tr, index) in selectedEmployeeRecord.x_training" :key="index">
                  <td>{{ tr.training }}</td>
                  <td>{{ tr.NumHours }}</td>
                  <td>{{ tr.Conductor }}</td>
                  <td>{{ tr.DateFrom }}</td>
                  <td>{{ tr.DateTo }}</td>
                  <td>{{ tr.Type }}</td>
                </tr>
              </tbody>
            </q-markup-table>
          </div>
          <div v-else class="record-empty">
            No trainings attended yet.
          </div>

          <div class="record-section-title training-title">Recent Training</div>

          <div v-if="selectedEmployeeRecord?.previous_training" class="record-table">
            <q-markup-table flat bordered dense>
              <thead>
                <tr>
                  <th class="text-left">Training</th>
                  <th class="text-left">Hours</th>
                  <th class="text-left">Conductor</th>
                  <th class="text-left">Date From</th>
                  <th class="text-left">Date To</th>
                  <th class="text-left">Type</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{{ selectedEmployeeRecord.previous_training.training }}</td>
                  <td>{{ selectedEmployeeRecord.previous_training.NumHours }}</td>
                  <td>{{ selectedEmployeeRecord.previous_training.Conductor }}</td>
                  <td>{{ selectedEmployeeRecord.previous_training.DateFrom }}</td>
                  <td>{{ selectedEmployeeRecord.previous_training.DateTo }}</td>
                  <td>{{ selectedEmployeeRecord.previous_training.Type }}</td>
                </tr>
              </tbody>
            </q-markup-table>
          </div>
          <div v-else class="record-empty">
            No recent training found.
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat no-caps label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>


    <!-- =========================================================
     DEPARTMENT EMPLOYEES VIEW DIALOG
    ========================================================== -->
    <q-dialog v-model="showDepartmentEmployeesDialog">
      <q-card class="department-employees-dialog">
        <EventDialogHeader :title="viewingDepartment?.name || 'Selected Employees'"
          :subtitle="`${viewingDepartment?.employees?.length || 0} employee(s) selected`" />

        <q-separator />

        <q-card-section class="department-employees-body">
          <div v-if="viewingDepartment?.employees?.length" class="employees-list">
            <div v-for="emp in viewingDepartment.employees" :key="emp.control_no" class="employee-list-item">
              <q-icon name="person" size="18px" color="grey-6" />
              <div class="employee-list-info">
                <div class="employee-list-name">{{ emp.name }}</div>
                <div v-if="emp.position" class="employee-list-position">{{ emp.position }}</div>
                <div v-if="emp.status" class="employee-list-position">{{ emp.status }}</div>
              </div>
            </div>
          </div>

          <div v-else class="record-empty">
            No employees selected for this department.
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat no-caps label="Close" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- SALARY GRADE DIALOG -->
    <q-dialog v-model="showSgDialog">
      <q-card class="sg-dialog">
        <EventDialogHeader title="Set Salary Grade" subtitle="Set the SG range allowed for this event (1 to 33)." />

        <q-separator />

        <q-card-section class="sg-dialog-body">
          <div class="sg-range">
            <q-input v-model.number="sgDraft.from" type="number" outlined dense min="0" max="50" label="From"
              class="sg-input" />
            <span class="sg-separator"> - </span>
            <q-input v-model.number="sgDraft.to" type="number" outlined dense min="0" max="50" label="To"
              class="sg-input" />
          </div>

          <div v-if="sgError" class="sg-error">{{ sgError }}</div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn flat no-caps label="Clear" color="red" @click="clearSgFromDialog" />
          <q-btn flat no-caps label="Cancel" v-close-popup />
          <q-btn unelevated no-caps label="Apply" class="save-dialog-btn" @click="applySg" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- =========================================================
         ASSESSMENT DIALOG (left: setup, right: preview)
    ========================================================== -->
    <q-dialog v-model="showAssessmentDialog">
      <q-card class="assessment-dialog">
        <EventDialogHeader title="Create Assessment"
          subtitle="Add as many assessments as you need (Pre-Test, Quiz, Post-Test, etc.). Name each one when you create its form." />

        <q-separator />

        <q-card-section class="assessment-dialog-body">
          <div class="assessment-modal-grid">
            <!-- ================= LEFT: SETUP ================= -->
            <div class="assessment-modal-left">
              <div v-for="test in assessmentTests" :key="test.key" class="test-card test-card--clickable"
                :class="{ 'test-card--active': previewTest && previewTest.key === test.key }"
                @click="previewTestKey = test.key">
                <div class="test-card-header">
                  <div class="test-card-title">{{ test.label }}</div>

                  <div class="row items-center q-gutter-xs">
                    <q-btn-dropdown v-if="copySources(test).length" flat no-caps dense icon="content_copy"
                      label="Copy from..." class="copy-pre-btn" @click.stop>
                      <q-list dense>
                        <q-item v-for="src in copySources(test)" :key="src.key" clickable v-close-popup
                          @click.stop="copyFromAssessment(test, src)">
                          <q-item-section>{{ src.label }}</q-item-section>
                        </q-item>
                      </q-list>
                    </q-btn-dropdown>

                    <q-btn outline no-caps dense :icon="test.form ? 'edit' : 'add'"
                      :label="test.form ? 'Edit Form' : 'Create Form'" class="create-assessment-btn"
                      @click.stop="openFormBuilder(test.key)" />

                    <q-btn flat round dense icon="delete" class="delete-btn" @click.stop="removeAssessment(test)">
                      <q-tooltip>Remove Assessment</q-tooltip>
                    </q-btn>
                  </div>
                </div>

                <div v-if="test.form" class="test-form-summary">
                  <q-icon name="description" size="18px" color="green-7" />
                  <div class="test-form-summary-text">
                    <div class="test-form-summary-title">{{ test.form.title }}</div>
                    <div class="test-form-summary-meta">{{ test.form.questions.length }} question(s)</div>
                  </div>
                  <q-btn flat round dense icon="close" class="delete-btn" @click.stop="removeTestForm(test)">
                    <q-tooltip>Clear Form</q-tooltip>
                  </q-btn>
                </div>

                <LabeledField label="Passing Score">
                  <q-input :model-value="getPassingScore(test)" type="number" min="0" outlined dense
                    :disable="!test.form" placeholder="eg. 20" class="custom-input" @click.stop
                    @update:model-value="setPassingScore(test, $event)" />
                </LabeledField>
              </div>

              <div v-if="assessmentCount < MAX_ASSESSMENTS" class="add-more-assessment">
                <q-btn outline no-caps icon="add" label="Add Assessment" class="create-assessment-btn"
                  @click="addAssessment" />
              </div>
            </div>

            <!-- ================= RIGHT: PREVIEW ================= -->
            <div class="assessment-modal-right">
              <div class="preview-label">Preview</div>

              <div class="preview-card">
                <div class="preview-event">{{ previewTest ? previewTest.label : '' }}</div>
                <div class="preview-test">{{ eventForm.title_name || 'Untitled Event' }}</div>

                <q-separator class="preview-separator" />

                <template v-if="previewForm">
                  <div v-for="(q, qi) in previewForm.questions" :key="qi" class="preview-question">
                    <div class="preview-question-text">{{ qi + 1 }}. {{ questionText(q) }}</div>
                    <ul v-if="questionOptions(q).length" class="preview-options">
                      <li v-for="(opt, oi) in questionOptions(q)" :key="oi">{{ opt }}</li>
                    </ul>
                    <div v-else class="preview-answer-line">Short answer</div>
                  </div>
                </template>

                <div v-else class="preview-empty">
                  <q-icon name="description" size="28px" />
                  <span>No form yet. Click "Create Form" to build this assessment.</span>
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn unelevated no-caps label="Done" class="save-dialog-btn" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- GOOGLE FORM BUILDER -->
    <GoogleFormBuilderDialog v-model="showGoogleFormDialog" :event-title="eventForm.title_name || ''"
      :test-label="builderLabel" :initial-form="builderInitialForm" :taken-titles="builderTakenTitles"
      @save="onSaveGoogleForm" />
    <!-- =========================================================
     FEEDBACK DIALOG (left: setup, right: preview)
========================================================== -->
    <q-dialog v-model="showFeedbackSetupDialog">
      <q-card class="assessment-dialog">
        <EventDialogHeader title="Create Feedback"
          subtitle="Build the feedback form that employees will answer for this event." />

        <q-separator />

        <q-card-section class="assessment-dialog-body">
          <div class="assessment-modal-grid">
            <!-- ================= LEFT: SETUP ================= -->
            <div class="assessment-modal-left">
              <div class="test-card test-card--active">
                <div class="test-card-header">
                  <div class="test-card-title">{{ feedbackForm?.title || 'Feedback Form' }}</div>

                  <div class="row items-center q-gutter-xs">
                    <q-btn outline no-caps dense :icon="feedbackForm ? 'edit' : 'add'"
                      :label="feedbackForm ? 'Edit Form' : 'Create Form'" class="create-assessment-btn"
                      @click="openFeedbackBuilder" />

                    <q-btn v-if="feedbackForm" flat round dense icon="delete" class="delete-btn"
                      @click="removeFeedback">
                      <q-tooltip>Clear Form</q-tooltip>
                    </q-btn>
                  </div>
                </div>

                <div v-if="feedbackForm" class="test-form-summary">
                  <q-icon name="description" size="18px" color="green-7" />
                  <div class="test-form-summary-text">
                    <div class="test-form-summary-title">{{ feedbackForm.title }}</div>
                    <div class="test-form-summary-meta">{{ feedbackSummary }}</div>
                  </div>
                </div>
                <div v-else class="test-form-summary-meta">No form yet.</div>
              </div>
            </div>

            <!-- ================= RIGHT: PREVIEW ================= -->
            <div class="assessment-modal-right">
              <div class="preview-label">Preview</div>

              <div class="preview-card">
                <div class="preview-event">{{ feedbackForm?.title || 'Feedback Form' }}</div>
                <div class="preview-test">{{ eventForm.title_name || 'Untitled Event' }}</div>

                <q-separator class="preview-separator" />

                <template v-if="feedbackForm">
                  <div v-if="feedbackForm.description" class="preview-form-desc">
                    {{ feedbackForm.description }}
                  </div>

                  <div v-for="(section, si) in feedbackForm.sections" :key="si" class="preview-section">
                    <div v-if="section.title" class="preview-form-title">{{ section.title }}</div>
                    <div v-if="section.description" class="preview-form-desc">{{ section.description }}</div>

                    <template v-for="(item, ii) in section.items" :key="ii">
                      <div v-if="item.type === 'title_description'" class="preview-block">
                        <div class="preview-form-title">{{ item.title }}</div>
                        <div v-if="item.description" class="preview-form-desc">{{ item.description }}</div>
                      </div>

                      <div v-else class="preview-question">
                        <div class="preview-question-text">
                          {{ item.question }}<span v-if="item.is_required" class="text-red"> *</span>
                        </div>
                        <div v-if="item.question_type === 'paragraph'" class="preview-answer-line">Long answer text
                        </div>
                        <div v-else-if="item.question_type === 'rating'" class="preview-options">
                          Rating: 1 to {{ item.rating_scale }}
                        </div>

                        <!-- multiple choice grid -->
                        <div v-else-if="item.question_type === 'multiple_choice_grid'" class="preview-grid-wrap">
                          <table class="preview-grid">
                            <thead>
                              <tr>
                                <th></th>
                                <th v-for="(col, ci) in item.columns" :key="ci">{{ col.column_text }}</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr v-for="(row, ri) in item.rows" :key="ri">
                                <td class="preview-grid-row">{{ row.row_text }}</td>
                                <td v-for="(col, ci) in item.columns" :key="ci">
                                  <q-icon name="radio_button_unchecked" size="16px" color="grey-6" />
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        <!-- radio = Multiple choice, checkbox = Checkboxes -->
                        <div v-else class="preview-choice-list">
                          <div v-for="(opt, oi) in item.options" :key="oi" class="preview-choice">
                            <q-icon
                              :name="item.question_type === 'checkbox' ? 'check_box_outline_blank' : 'radio_button_unchecked'"
                              size="16px" color="grey-6" />
                            <span>{{ opt.option_text }}</span>
                          </div>
                        </div>
                      </div>
                    </template>
                  </div>
                </template>

                <div v-else class="preview-empty">
                  <q-icon name="description" size="28px" />
                  <span>No form yet. Click "Create Form" to build the feedback.</span>
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="dialog-actions">
          <q-btn unelevated no-caps label="Done" class="save-dialog-btn" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
    <!-- FEEDBACK FORM BUILDER -->
    <GoogleFeedbackBuilderDialog v-model="showFeedbackDialog" :event-title="eventForm.title_name || ''"
      :initial-form="feedbackForm" @save="onSaveFeedback" />
  </q-page>
</template>

<script>
import { defineComponent, computed, ref, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useEventStore } from "stores/eventStore";
import { useOfficeStore } from "stores/officeStore";
import { Notify, useQuasar } from "quasar";
import { useAdminEventRequestStore } from "src/stores/administrator/event/eventRequestStore";
import {
  STATUS_COLORS,
  formatSource,
  formatStatus,
} from "src/utils/eventRequestFormat";

import EventDialogHeader from "components/events/EventDialogHeader.vue";
import LabeledField from "components/events/LabeledField.vue";
import GoogleFormBuilderDialog from "components/events/GoogleFormBuilderDialog.vue";
import GoogleFeedbackBuilderDialog from "src/components/events/GoogleFeedbackBuilderDialog.vue";
import { useModeStore } from "src/stores/library/event/modeStore";
import { useTitleStore } from "src/stores/library/event/titleStore";
import { useVenueStore } from "src/stores/library/event/venueStore";
import { useCategoryStore } from "src/stores/library/event/categoryStore";
import { useTypeStore } from "src/stores/library/event/typeStore";
import { useSpeakerStore } from "src/stores/library/event/speakerStore";
import { coreOptions, technicalOptions, leadershipOptions } from "src/constants/competency";
import { sourceOptions } from "src/constants/source";
import { buildCompetenciesPayload, buildFormsPayload } from "src/composables/event/useCreateEventPayload";
import { formsOptions, evaluationOptions } from "src/constants/form";

import Swal from "sweetalert2";

const INITIAL_DOCS = {
  External: [
    { key: "invitation", label: "Invitation/Communication/Correspondence from the Training Provider" },
    { key: "program_copy", label: "Program Copy" },
    { key: "speaker_profile", label: "Speaker's / Trainer's / Service Provider's Profile" },
  ],
  "In-house": [
    { key: "activity_design", label: "Activity Design (Photocopy)" },
    { key: "memo", label: "Memo / Communication (Photocopy)" },
    { key: "program_copy", label: "Program Copy" },
    { key: "speaker_profile", label: "Speaker's / Trainer's / L&D Service Provider's Profile" },
    { key: "presentation", label: "Modules / Presentation" },
    { key: "pre_test_assessment", label: "Pre-Test (with answer key)" },
    { key: "post_test_assessment", label: "Post-Test (with answer key)" },
  ],
};

const FOLLOW_UP_DOCS = {
  External: [
    { key: "nomination", label: "Nomination Form" },
    { key: "acknowledgement", label: "Acknowledgement Receipt (from PDC)" },
    { key: "nomination_slip", label: "Nomination Slip (from PDC)" },
    { key: "travel_order", label: "Approved Travel Order / Permission to Leave Official Station" },
    { key: "registration", label: "Online/Onsite Attendance Registration Form" },
    { key: "evaluation", label: "Electronic Evaluation Forms" },
    { key: "documentation", label: "Documentation (10 Action Pictures)" },
    { key: "certificate", label: "Certificate of Attendance/Completion" },
  ],
  "In-house": [
    { key: "participants", label: "List of Nominated Participants" },
    { key: "evaluation", label: "Electronic Evaluation Forms" },
    { key: "attendance", label: "Actual Attendance (Photocopy)" },
    { key: "documentation", label: "Documentation (10 Action Pictures)" },
    { key: "report", label: "Post Activity Report" },
  ],
};

const findDocEntry = (req, key) => {
  if (!req || typeof req !== "object") return null;

  const direct =
    req[key] ??
    req.files?.[key] ??
    req.documents?.[key] ??
    req.event_request_document?.[key] ??
    req.event_document_request?.[key] ??
    req.event_request_documents?.[key];

  if (direct) return direct;

  const arrays = [
    req.documents,
    req.event_request_documents,
    req.event_document_request,
    req.event_request_document,
    req.attachments,
  ].filter(Array.isArray);

  for (const list of arrays) {
    const found = list.find((d) =>
      [d?.key, d?.type, d?.document_type, d?.field_name, d?.file_type, d?.name].includes(key)
    );
    if (found) return found;
  }

  return null;
};

const hasExplicitDocumentFields = (req, docs) => {
  if (!req || typeof req !== "object") return false;
  if (
    req.files ||
    req.documents ||
    req.event_request_document ||
    req.event_document_request ||
    req.event_request_documents ||
    req.attachments
  ) {
    return true;
  }
  return (docs || []).some((doc) => Object.prototype.hasOwnProperty.call(req, doc.key));
};

const resolveDocument = (req, key, assumeSubmitted = false) => {
  const raw = findDocEntry(req, key);

  if (!raw) {
    return { submitted: assumeSubmitted, name: assumeSubmitted ? "Submitted" : null };
  }

  if (typeof raw === "boolean") {
    return { submitted: raw, name: raw ? "Submitted" : null };
  }

  if (typeof raw === "string") {
    return { submitted: true, name: raw.split("/").pop() || "Submitted" };
  }

  const path = raw.url || raw.file_url || raw.file_path || raw.path;
  const name = raw.original_name || raw.file_name || (path ? path.split("/").pop() : "Submitted");
  return { submitted: Boolean(path || name), name };
};


export default defineComponent({
  name: "EventRequestDetailsPage",

  components: {
    EventDialogHeader,
    LabeledField,
    GoogleFormBuilderDialog,
    GoogleFeedbackBuilderDialog
  },

  setup() {
    const route = useRoute();
    const $q = useQuasar();
    const eventRequestStore = useAdminEventRequestStore();
    const requestError = ref("");
    const requestLoading = computed(() => eventRequestStore.viewLoading);
    const disapproving = computed(() => eventRequestStore.disapproving);
    const rawRequest = computed(() => eventRequestStore.selectedEventRequest);

    const request = computed(() => {
      const r = rawRequest.value;
      if (!r) return null;
      return {
        ...r,
        source: formatSource(r.training_source),
        status: formatStatus(r.status),
      };
    });

    const trainingClassificationLabel = computed(() => {
      const r = request.value;
      if (!r) return "";
      if (r.training_classification) return r.training_classification;
      return r.source === "In-house"
        ? "In-House Training/Seminar/Orientation conducted by Concerned Offices"
        : "External Training/Seminar/Orientation through Concerned Offices";
    });

    const viewingDocKey = ref(null);

    const buildDocItems = (docs, isInitial = false) => {
      const assumeSubmitted =
        isInitial && !hasExplicitDocumentFields(rawRequest.value, docs);
      return (docs || []).map((doc) => ({
        ...doc,
        ...resolveDocument(rawRequest.value, doc.key, assumeSubmitted),
      }));
    };

    const documentSections = computed(() => {
      const source = request.value?.source;
      return [
        { title: "Initial Requirements", items: buildDocItems(INITIAL_DOCS[source], true) },
        { title: "Follow-up Documents", items: buildDocItems(FOLLOW_UP_DOCS[source], false) },
      ];
    });

    async function viewDocument(doc) {
      const id = rawRequest.value?.id ?? route.query.id;
      if (!id || !doc?.key) return;

      viewingDocKey.value = doc.key;
      try {
        const result = await eventRequestStore.viewEventRequestDocument(id, doc.key);
        if (!result.success) {
          Notify.create({
            type: "negative",
            message: result.message || "Failed to open document.",
            position: "top-right",
          });
        }
      } finally {
        viewingDocKey.value = null;
      }
    }

    // title
    const titleStore = useTitleStore();
    const titleOptions = ref([])
    const titleLoading = ref(false)


    // venue
    const venueStore = useVenueStore();
    const venueOptions = ref([])
    const venueLoading = ref(false)

    // mode
    const modeStore = useModeStore();
    const modeOptions = ref([])
    const modeLoading = ref(false)

    // category
    const categoryStore = useCategoryStore();
    const categoryOptions = ref([])
    const categoryLoading = ref(false)

    const typeStore = useTypeStore();
    const typeOptions = ref([])
    const typeLoading = ref(false)

    // speaker
    const speakerStore = useSpeakerStore();
    const speakerOptions = ref([])
    const speakerLoading = ref(false)
    // event component  end


    const router = useRouter();

    const officeStore = useOfficeStore();

    const eventForm = ref({
      title_name: "",
      category_name: null,
      source_name: null,
      sync_to_arms: false,
      intervention_name: "Formal Learning",
      type_name: null,
      venue_name: "",
      mode_name: null,
      competencies: [],
      hours: null,
      conducted_by: null,
      // NOTE: speakers are now stored per schedule (schedule.speakers)
      schedules: [],
      departments: [],
      employees: [],
      forms: [],
      evaluations: [],
      is_assessment_open: false,
      form_open_date: null,
      form_due_date: null,
      sg_from: null,
      sg_to: null,
    });

    // =========================================================
    // LOADING
    // =========================================================
    const saving = ref(false);
    const activeTab = ref("schedule");


    //suggested employee
    const showEmployeeRecordDialog = ref(false);
    const selectedEmployeeRecord = ref(null);

    function openEmployeeRecordDialog(employee) {
      selectedEmployeeRecord.value = employee;
      showEmployeeRecordDialog.value = true;
    }
    const eventStore = useEventStore();
    const activeEmployeeOffice = ref(null);
    const dialogTab = ref("department");

    const employeeTablePagination = ref({
      sortBy: "employee_name",
      descending: false,
      rowsPerPage: 10,
      page: 1,
    });

    const employeeSearch = ref("");

    const filteredSuggestedEmployees = computed(() => {
      const search = employeeSearch.value?.toLowerCase().trim();
      if (!search) return eventStore.employees;

      return eventStore.employees.filter((emp) =>
        emp.name?.toLowerCase().includes(search) ||
        emp.position?.toLowerCase().includes(search)
      );
    });
    const employeeColumns = [
      {
        name: "name",
        required: true,
        label: "Employee",
        field: "name",
        align: "left",
        sortable: true,
        style: "min-width: 220px;",
      },
      {
        name: "position",
        label: "Position",
        field: "position",
        align: "left",
        sortable: true,
        style: "min-width: 200px;",
      },
      {
        name: "status",
        label: "Status",
        field: "status",
        align: "center",
        sortable: true,
        style: "min-width: 100px;",
      },
      {
        name: "trainingCount",
        label: "Trainings Attended",
        field: "trainingCount",
        align: "center",
        sortable: true,
        style: "min-width: 90px;",
      },
      {
        name: "isAlreadyTrained",
        label: "Trained?",
        field: "isAlreadyTrained",
        align: "center",
        sortable: true,
        style: "min-width: 90px;",
      },
      {
        name: "recentTrainingDate",
        label: "Recent training date",
        field: (row) => row.previous_training?.Date ?? null,
        format: (val) => val || "—",
        align: "center",
        sortable: true,
        style: "min-width: 140px;",
      },
      {
        name: "Action",
        label: "Action",
        field: "action",
        align: "center",
        sortable: true,
        style: "min-width: 90px;",
      },
    ];
    // options galing sa offices na na-add na sa Department tab
    const departmentOfficeOptions = computed(() =>
      selectedOffices.value.map((office) => ({
        label: office.office_name,
        value: office.office_name,
      }))
    );

    // per-office na "basket" ng napiling employees
    const selectedEmployeesByOffice = ref({});
    const allSelectedEmployees = computed(() => {
      return Object.values(selectedEmployeesByOffice.value).flat();
    });

    const currentOfficeSelectedEmployees = computed({
      get() {
        if (!activeEmployeeOffice.value) return [];
        return selectedEmployeesByOffice.value[activeEmployeeOffice.value] || [];
      },
      set(val) {
        if (!activeEmployeeOffice.value) return;
        selectedEmployeesByOffice.value[activeEmployeeOffice.value] = val;
      },
    });

    function selectAllEmployeesForOffice() {
      currentOfficeSelectedEmployees.value = [...filteredSuggestedEmployees.value];
    }

    function clearAllEmployeesForOffice() {
      currentOfficeSelectedEmployees.value = [];
    }
    async function onOfficeChangeForEmployees(officeName) {
      employeeSearch.value = ""; // reset search
      if (!officeName) return;
      if (!selectedEmployeesByOffice.value[officeName]) {
        selectedEmployeesByOffice.value[officeName] = [];
      }
      await eventStore.fetchSuggested(officeName, eventForm.value.title_name);
    }


    // =========================================================
    // OPTIONS
    // =========================================================


    const frequencyOptions = [
      { label: "One-time", value: "One-time" },
      { label: "Weekly", value: "Weekly" },
      { label: "Monthly", value: "Monthly" },
      { label: "Ongoing", value: "Ongoing" },
    ];

    // =========================================================
    // L&D INTERVENTION HIERARCHY
    // Intervention (top level) -> Type (sub-options)
    // =========================================================
    const interventionOptions = [
      { label: "Formal Learning", value: "Formal Learning" },
      { label: "Experiential Learning", value: "Experiential Learning" },
      { label: "Social Learning", value: "Social Learning" },
      // { label: "Self-Directed Learning", value: "Self-Directed Learning" },
    ];

    function resetInterventionForm() {
      eventForm.value.interventionForm = {
        example: "",
        output: "",
        supervisor: "",
        learning_partner: "",
        topic: "",
        frequency: null,
        resource: "",
        proof: "",
        objective: "",
      };
    }

    // Reset Type + the intervention-specific form whenever the
    // Intervention category changes, so stale data from a previously
    // selected category never leaks into a different one.
    watch(
      () => eventForm.value.intervention_name,
      () => {
        eventForm.value.type_name = null;
        resetInterventionForm();
      }
    );

    // =========================================================
    // DEPARTMENT TABLE (MAIN)
    // =========================================================
    const departmentSearch = ref("");
    const departmentPagination = ref({
      sortBy: "name",
      descending: false,
      rowsPerPage: 4,
      page: 1,
    });

    const departmentColumns = [
      {
        name: "name",
        label: "Department",
        field: "name",
        align: "left",
        sortable: true,
        style: "min-width: 200px;",
      },
      {
        name: "attendees",
        label: "No. of Attendees",
        field: "attendees",
        align: "center",
        sortable: true,
        style: "min-width: 120px;",
      },
      {
        name: "action",
        label: "Action",
        field: "action",
        align: "center",
        sortable: false,
        style: "width: 60px;",
      },
    ];

    const filteredDepartments = computed(() => {
      const search = departmentSearch.value?.toLowerCase().trim();

      if (!search) {
        return eventForm.value.departments;
      }

      return eventForm.value.departments.filter((department) =>
        department.name.toLowerCase().includes(search)
      );
    });

    // =========================================================
    // OFFICE TABLE (DIALOG)
    // =========================================================
    const officeSearch = ref("");
    const selectedOffices = ref([]);
    const bulkAttendeeCount = ref(null);
    const officePagination = ref({
      sortBy: "office_name",
      descending: false,
      rowsPerPage: 9,
      page: 1,
    });

    const officeColumns = [
      {
        name: "office_name",
        required: true,
        label: "Department / Office",
        field: "office_name",
        align: "left",
        sortable: true,
        style: "min-width: 280px;",
      },
      {
        name: "attendees",
        label: "No. of Attendee/s",
        field: "attendees",
        align: "center",
        sortable: false,
        style: "min-width: 160px;",
      },
    ];

    // Initialize selected offices with _attendees property
    const initializeSelectedOffices = (offices) => {
      return offices.map((office) => ({
        ...office,
        _attendees: office._attendees || 0,
      }));
    };

    const filteredOffices = computed(() => {
      const offices = officeStore.offices.map((office) => {
        // Check if this office is already in selectedOffices
        const existing = selectedOffices.value.find(
          (o) => o.officeId === office.officeId
        );
        return {
          ...office,
          _attendees: existing?._attendees ?? 0,
        };
      });

      if (!officeSearch.value) return offices;

      const search = officeSearch.value.toLowerCase().trim();
      return offices.filter((office) =>
        office.office_name.toLowerCase().includes(search)
      );
    });

    // Watch selectedOffices to ensure _attendees is always a number
    watch(selectedOffices, (newVal) => {
      const stillExists = newVal.some(
        (o) => o.office_name === activeEmployeeOffice.value
      );
      if (activeEmployeeOffice.value && !stillExists) {
        activeEmployeeOffice.value = null;
      }
    });

    // =========================================================
    // SELECT ALL / CLEAR ALL (OFFICE DIALOG)
    // =========================================================
    function selectAllOffices() {
      // Merge currently filtered offices into selection, preserving
      // any _attendees value already set.
      const merged = filteredOffices.value.map((office) => {
        const existing = selectedOffices.value.find(
          (o) => o.officeId === office.officeId
        );
        return {
          ...office,
          _attendees: existing?._attendees ?? office._attendees ?? 0,
        };
      });

      // Keep any previously selected offices that fall outside the
      // current filter/search results.
      const outsideFilter = selectedOffices.value.filter(
        (selected) =>
          !filteredOffices.value.some(
            (office) => office.officeId === selected.officeId
          )
      );

      selectedOffices.value = initializeSelectedOffices([
        ...outsideFilter,
        ...merged,
      ]);
    }

    function clearAllOffices() {
      selectedOffices.value = [];
    }

    // =========================================================
    // ATTENDEE TOTAL
    // =========================================================
    const totalAttendees = computed(() => {
      return eventForm.value.departments.reduce((total, department) => {
        return total + Number(department.attendees || 0);
      }, 0);
    });

    // =========================================================
    // SPEAKERS (per schedule date)
    // =========================================================
    function createSpeaker() {
      return { id: Date.now() + Math.random(), speaker_id: null, name: "", agency: "", position: "" };
    }

    function addScheduleSpeaker(schedule) {
      schedule.speakers.push(createSpeaker());
    }

    function removeScheduleSpeaker(schedule, index) {
      schedule.speakers.splice(index, 1);
    }

    // Kopyahin yung speakers ng isang date sa lahat ng ibang dates
    function copySpeakersToAll(sourceIndex) {
      const source = eventForm.value.schedules[sourceIndex].speakers;
      eventForm.value.schedules.forEach((s, i) => {
        if (i === sourceIndex) return;
        s.speakers = source.map((sp) => ({ ...sp, id: Date.now() + Math.random() }));
      });
    }

    // =========================================================
    // SPEAKER LOOKUP (per row) — pili lang sa listahan ng API
    // =========================================================
    async function filterSpeakers(val, update, abort) {
      speakerLoading.value = true;
      try {
        await speakerStore.eventSpeaker(val);
        update(() => {
          speakerOptions.value = speakerStore.speakerOptions.map((s) => ({
            label: s.speaker_name,
            value: s.speakerId ?? s.speaker_id,
            position: s.employment?.position || "",
            agency: s.employment?.agency || "",
          }));
        });
      } catch (err) {
        abort();
        console.error(err);
      } finally {
        speakerLoading.value = false;
      }
    }

    // Pwede lang pumili sa listahan; auto-fill ang position at agency
    function onSpeakerSelect(speaker, val) {
      if (val && typeof val === "object") {
        speaker.name = val.label;
        speaker.position = val.position;
        speaker.agency = val.agency;
        speaker.speaker_id = val.value;
      } else {
        speaker.name = "";
        speaker.position = "";
        speaker.agency = "";
        speaker.speaker_id = null;
      }
    }

    // =========================================================
    // DATE DIALOG
    // =========================================================
    const showDateDialog = ref(false);
    const selectedDates = ref([]);

    function openDateDialog() {
      selectedDates.value = eventForm.value.schedules.map(
        (schedule) => schedule.rawDate
      );
      showDateDialog.value = true;
    }

    function formatDate(date) {
      if (!date) return "";

      const [year, month, day] = date.split("-");
      const parsed = new Date(Number(year), Number(month) - 1, Number(day));

      return parsed.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }

    function applyDates() {
      const oldSchedules = eventForm.value.schedules;

      eventForm.value.schedules = selectedDates.value.map((date) => {
        const existing = oldSchedules.find((schedule) => schedule.rawDate === date);

        return {
          id: existing?.id || Date.now() + Math.random(),
          rawDate: date,
          date: formatDate(date),
          // Leave times blank by default. Morning or afternoon can be entered independently.
          time_in_from: existing ? existing.time_in_from : "07:30",
          time_in_to: existing ? existing.time_in_to : "8:00",
          time_out_from: existing ? existing.time_out_from : "17:00",
          time_out_to: existing ? existing.time_out_to : "17:30",
          // Speakers are kept per date so they don't disappear on re-apply
          speakers: existing?.speakers?.length ? existing.speakers : [createSpeaker()],
        };
      });

      applyDefaultFormTimes();
      showDateDialog.value = false;
    }

    function removeSchedule(index) {
      eventForm.value.schedules.splice(index, 1);
      applyDefaultFormTimes();
    }

    // =========================================================
    // DATE RANGE
    // =========================================================
    const selectedDateRange = computed(() => {
      const schedules = eventForm.value.schedules;

      if (!schedules.length) return "";

      const dates = schedules.map((schedule) => schedule.rawDate).sort();

      if (dates.length === 1) {
        return formatDate(dates[0]);
      }

      return `${formatDate(dates[0])} - ${formatDate(dates[dates.length - 1])}`;
    });

    // =========================================================
    // SCHEDULE HOURS (excludes 12:00–1:00 lunch break)
    // Times are always stored as valid "HH:mm" 24-hour strings
    // (set via q-time), so parsing here can't fail.
    // =========================================================
    function parseTimeToMinutes(timeStr) {
      if (!timeStr) return null;

      const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
      if (!match) return null;

      const hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);

      if (hours > 23 || minutes > 59) return null;

      return hours * 60 + minutes;
    }


    function formatTimeDisplay(timeStr) {
      const totalMinutes = parseTimeToMinutes(timeStr);
      if (totalMinutes === null) return "";

      let hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      const period = hours >= 12 ? "PM" : "AM";

      hours = hours % 12;
      if (hours === 0) hours = 12;

      return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
    }

    function formatTimeForPayload(timeStr) {
      // API expects h:i A, so a blank time is sent as midnight in that format.
      return timeStr ? formatTimeDisplay(timeStr) || "12:00 AM" : "12:00 AM";
    }
    function computeScheduleMinutes(schedule) {
      const start = parseTimeToMinutes(schedule.time_start);
      const end = parseTimeToMinutes(schedule.time_end);

      if (start === null || end === null || end <= start) return 0;

      let totalMinutes = end - start;

      // Lunch break: 12:00 pm (720) - 1:00 pm (780)
      const lunchStart = 12 * 60;
      const lunchEnd = 13 * 60;

      const overlapStart = Math.max(start, lunchStart);
      const overlapEnd = Math.min(end, lunchEnd);
      const overlap = Math.max(0, overlapEnd - overlapStart);

      totalMinutes -= overlap;

      return Math.max(0, totalMinutes);
    }

    function formatHours(minutes) {
      const hours = minutes / 60;
      const rounded = Math.round(hours * 10) / 10;
      return Number.isInteger(rounded) ? rounded : rounded.toFixed(1);
    }

    function getScheduleHours(schedule) {
      return formatHours(computeScheduleMinutes(schedule));
    }


    // =========================================================
    // DEPARTMENT DIALOG
    // =========================================================
    const showDepartmentDialog = ref(false);

    function openDepartmentDialog() {
      if (!eventForm.value.title_name) {
        Notify.create({
          type: "warning",
          message: "Please enter an event title first.",
          position: "top",
        });
        return;
      }
      officeSearch.value = "";
      bulkAttendeeCount.value = null;

      // Pre-select offices that are already added
      const existingOfficeIds = eventForm.value.departments.map((d) => d.id);
      const preselectedOffices = officeStore.offices
        .filter((office) => existingOfficeIds.includes(office.officeId))
        .map((office) => {
          const existingDept = eventForm.value.departments.find(
            (d) => d.id === office.officeId
          );
          return {
            ...office,
            _attendees: existingDept?.attendees || 0,
          };
        });

      selectedOffices.value = initializeSelectedOffices(preselectedOffices);
      showDepartmentDialog.value = true;
    }

    // Update attendee value and ensure it persists
    function updateAttendeeValue(row) {
      const index = selectedOffices.value.findIndex(
        (o) => o.officeId === row.officeId
      );
      if (index !== -1) {
        const value = Number(row._attendees);
        selectedOffices.value[index]._attendees = isNaN(value) ? 0 : value;
      }
    }

    function applyBulkAttendees() {
      if (
        selectedOffices.value.length === 0 ||
        bulkAttendeeCount.value === null
      ) {
        return;
      }

      const count = Number(bulkAttendeeCount.value);
      selectedOffices.value.forEach((office) => {
        office._attendees = isNaN(count) ? 0 : count;
      });

      Notify.create({
        type: "positive",
        message: `Applied ${count} attendee${count > 1 ? "s" : ""} to ${selectedOffices.value.length
          } department(s).`,
        position: "top",
        timeout: 1500,
      });
    }


    const showDepartmentEmployeesDialog = ref(false);
    const viewingDepartment = ref(null);

    function openDepartmentEmployeesDialog(department) {
      viewingDepartment.value = department;
      showDepartmentEmployeesDialog.value = true;
    }
    function addSelectedDepartments() {
      eventForm.value.departments = selectedOffices.value.map((office) => ({
        id: office.officeId,
        name: office.office_name,
        attendees: Number(office._attendees) || 0,
        employees: (selectedEmployeesByOffice.value[office.office_name] || []).map((emp) => ({
          control_no: emp.ControlNo,
          name: emp.name,
          position: emp.position,
          status: emp.status,
        })),
      }));

      // Flat list ng LAHAT ng napiling employees (across all offices) — ito ang gagamitin sa payload
      eventForm.value.employees = Object.entries(selectedEmployeesByOffice.value)
        .flatMap(([officeName, employees]) =>
          employees.map((emp) => ({
            control_no: emp.ControlNo,
            name: emp.name,
            position: emp.position,
            office: emp.office,
            status: emp.status,
          }))
        );

      showDepartmentDialog.value = false;

      if (selectedOffices.value.length > 0) {
        Notify.create({
          type: "positive",
          message: `${selectedOffices.value.length} department(s) added successfully.`,
          position: "top",
          timeout: 2000,
        });
      }
    }

    function removeDepartment(index) {
      eventForm.value.departments.splice(index, 1);
    }

    // =========================================================
    // LOAD OFFICES & EVENT REQUEST DETAILS
    // =========================================================
    let isPrefilling = false;

    function parseRequestDateToYmd(dateStr) {
      if (!dateStr) return "";
      const str = String(dateStr).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
      const parsed = new Date(str);
      if (Number.isNaN(parsed.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
    }

    function parseRequestTimeToHHmm(timeStr) {
      if (!timeStr) return null;
      const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
      if (!match) return null;
      return `${match[1].padStart(2, "0")}:${match[2]}`;
    }

    function mapRequestSource(trainingSource) {
      const value = String(trainingSource || "").toLowerCase().trim();
      if (value === "in-house" || value === "inhouse" || value === "internal") {
        return "internal";
      }
      if (value === "external") {
        return "external";
      }
      return null;
    }

    function prefillRequestingOffice(officeName) {
      if (!officeName || eventForm.value.departments.length > 0) return;
      const needle = officeName.toLowerCase().trim();
      const match = officeStore.offices.find(
        (o) => (o.office_name || "").toLowerCase().trim() === needle
      );
      if (match) {
        eventForm.value.departments = [
          {
            id: match.officeId,
            name: match.office_name,
            attendees: 0,
            employees: [],
          },
        ];
      }
    }

    function prefillFromRequest(req) {
      if (!req) return;
      isPrefilling = true;

      const mappedSource = mapRequestSource(req.training_source);
      eventForm.value.title_name = req.title || "";
      eventForm.value.venue_name = req.venue || "";
      eventForm.value.source_name = mappedSource;
      eventForm.value.type_name = req.activity || null;
      eventForm.value.conducted_by = req.source || null;
      eventForm.value.mode_name = req.mode || null;
      eventForm.value.fee = req.fee || "";

      if (mappedSource === "internal") {
        eventForm.value.sync_to_arms = true;
        armsAutoEnabled = true;
      }

      if (Array.isArray(req.event_schedule_request) && req.event_schedule_request.length) {
        eventForm.value.schedules = req.event_schedule_request
          .map((s) => {
            const rawDate = parseRequestDateToYmd(s.schedule_date);
            if (!rawDate) return null;
            return {
              id: s.id || Date.now() + Math.random(),
              rawDate,
              date: formatDate(rawDate) || s.schedule_date,
              time_in_from: parseRequestTimeToHHmm(s.time_in),
              time_in_to: null,
              time_out_from: null,
              time_out_to: parseRequestTimeToHHmm(s.time_out),
              speakers: [createSpeaker()],
            };
          })
          .filter(Boolean);

        applyDefaultFormTimes();
      } else {
        eventForm.value.schedules = [];
      }

      if (req.office_name && officeStore.offices.length) {
        prefillRequestingOffice(req.office_name);
      }

      Promise.resolve().then(() => {
        isPrefilling = false;
      });
    }

    async function loadRequestDetails() {
      const id = route.query.id;
      requestError.value = "";

      if (!id) {
        requestError.value = "No event request selected.";
        return;
      }

      const result = await eventRequestStore.fetchEventRequestById(id);
      if (result.success && result.data) {
        prefillFromRequest(result.data);
      } else {
        requestError.value = result.message;
        Notify.create({
          type: "negative",
          message: result.message || "Failed to fetch event request.",
          position: "top-right",
        });
      }
    }

    onMounted(async () => {
      try {
        await Promise.all([officeStore.fetchOffices(), loadRequestDetails()]);
        if (rawRequest.value?.office_name) {
          prefillRequestingOffice(rawRequest.value.office_name);
        }
      } catch (error) {
        console.error("Failed to load initial data:", error);
        Notify.create({
          type: "negative",
          message: "Failed to load data. Please refresh the page.",
          position: "top",
        });
      }
    });

    watch(() => route.query.id, loadRequestDetails);

    // =========================================================
    // GO BACK / APPROVE / DISAPPROVE
    // =========================================================
    function goBack() {
      router.push({ name: "event-requests" });
    }

    function approve() {
      $q.dialog({
        title: "Approve request?",
        message: "This will approve the request and create the event.",
        cancel: true,
      }).onOk(() => {
        createEvent();
      });
    }

    function disapprove() {
      $q.dialog({
        title: "Disapprove request",
        message: "Remarks (required)",
        prompt: { model: "", type: "textarea", isValid: (v) => !!v.trim() },
        cancel: true,
      }).onOk(async (remarks) => {
        const eventRequestedId = rawRequest.value?.id ?? route.query.id;
        if (!eventRequestedId) {
          Notify.create({
            type: "negative",
            message: "Missing event request ID.",
            position: "top-right",
          });
          return;
        }

        const result = await eventRequestStore.disapproveEventRequest(
          eventRequestedId,
          remarks.trim()
        );

        if (result.success) {
          Notify.create({
            type: "positive",
            message: result.message || "Event request disapproved successfully.",
            position: "top-right",
          });
          goBack();
        } else {
          Notify.create({
            type: "negative",
            message: result.message || "Failed to disapprove event request.",
            position: "top-right",
          });
        }
      });
    }

    // =========================================================
    // ASSESSMENT (dynamic list, user-defined title)
    // Kapareho ng EventViewPage
    // =========================================================
    const MAX_ASSESSMENTS = 10;

    // [{ key, form }]  form = { title, description, passing_score, questions } | null
    const assessmentItems = ref([]);
    let itemSeq = 0;
    const newItem = (form = null) => ({ key: `a${++itemSeq}`, form });

    const assessmentCount = computed(() => assessmentItems.value.length);

    // ginagamit ng template: { key, label, form, index }
    const assessmentTests = computed(() =>
      assessmentItems.value.map((item, index) => ({
        key: item.key,
        index,
        form: item.form,
        label: item.form?.title?.trim() || `Untitled Assessment ${index + 1}`,
      }))
    );

    const findItem = (key) => assessmentItems.value.find((i) => i.key === key) || null;

    // Assessment modal state
    const showAssessmentDialog = ref(false);
    const previewTestKey = ref(null);

    function addAssessment() {
      if (assessmentCount.value >= MAX_ASSESSMENTS) return;
      const item = newItem();
      assessmentItems.value.push(item);
      previewTestKey.value = item.key;
    }

    function removeAssessment(test) {
      assessmentItems.value = assessmentItems.value.filter((i) => i.key !== test.key);
      if (previewTestKey.value === test.key) {
        previewTestKey.value = assessmentItems.value[0]?.key || null;
      }
      if (!assessmentItems.value.length) eventForm.value.is_assessment_open = false;
    }

    function removeAllAssessments() {
      assessmentItems.value = [];
      previewTestKey.value = null;
      eventForm.value.is_assessment_open = false;
    }

    // payload na ipapasa sa API
    const assessmentPayload = computed(() =>
      assessmentItems.value
        .filter((i) => i.form)
        .map((i) => ({
          description: i.form.description,
          title: i.form.title,
          passing_score: i.form.passing_score,
          questions: i.form.questions,
        }))
    );

    // ---------- Form builder ----------
    const showGoogleFormDialog = ref(false);
    const activeTest = ref(null); // item key

    const activeItem = computed(() => findItem(activeTest.value));
    const builderInitialForm = computed(() => activeItem.value?.form || null);
    const builderLabel = computed(() => ""); // walang default, ang user ang magta-type ng title

    // mga title na gamit na ng ibang assessment (para iwas duplicate)
    const builderTakenTitles = computed(() =>
      assessmentItems.value
        .filter((i) => i.key !== activeTest.value && i.form?.title)
        .map((i) => i.form.title.trim())
    );

    function requireEventTitle() {
      if (eventForm.value.title_name?.trim()) return true;

      Notify.create({
        type: "warning",
        message: "Please enter an event title first before creating an assessment.",
        position: "top",
      });
      return false;
    }

    function openFormBuilder(testKey) {
      if (!requireEventTitle()) return;

      activeTest.value = testKey;
      showGoogleFormDialog.value = true;
    }

    function onSaveGoogleForm(form) {
      const item = activeItem.value;
      if (!item) return;

      item.form = { ...form };

      Notify.create({
        type: "positive",
        message: `"${form.title}" saved with ${form.questions.length} question(s).`,
        position: "top",
      });
    }

    function removeTestForm(test) {
      const item = findItem(test.key);
      if (item) item.form = null;
    }

    // ---------- Copy from another assessment ----------
    function copySources(test) {
      if (test.form) return [];
      return assessmentTests.value.filter((t) => t.key !== test.key && t.form);
    }

    function copyFromAssessment(test, source) {
      const item = findItem(test.key);
      if (!item || !source?.form) return;

      const copy = JSON.parse(JSON.stringify(source.form));
      copy.title = `${source.form.title} (Copy)`;
      copy.questions.forEach((q) => {
        delete q.id;
        (q.options || []).forEach((o) => delete o.id);
      });

      item.form = copy;

      Notify.create({
        type: "positive",
        message: `Copied ${copy.questions.length} question(s) from ${source.label}. Edit the form to rename it.`,
        position: "top",
      });
    }

    // ---------- Passing score ----------
    function getPassingScore(test) {
      return test.form?.passing_score ?? "";
    }

    function setPassingScore(test, value) {
      const item = findItem(test.key);
      if (!item?.form) return;
      item.form.passing_score = value === "" || value === null ? null : Number(value);
    }

    // ---------- Assessment modal ----------
    const previewTest = computed(
      () =>
        assessmentTests.value.find((t) => t.key === previewTestKey.value) ||
        assessmentTests.value[0] ||
        null
    );

    const previewForm = computed(() => previewTest.value?.form || null);

    function openAssessmentDialog() {
      if (!requireEventTitle()) return;

      if (assessmentCount.value === 0) addAssessment();
      if (!previewTestKey.value) previewTestKey.value = assessmentTests.value[0]?.key || null;
      showAssessmentDialog.value = true;
    }

    function testStatus(test) {
      return test.form ? `${test.form.questions.length} question(s)` : "No form yet";
    }

    // Defensive: hindi ko alam eksaktong shape ng questions galing GoogleFormBuilderDialog
    function questionText(q) {
      return q?.question ?? q?.title ?? q?.text ?? q?.label ?? "";
    }

    function questionOptions(q) {
      return (q?.options || []).map((o) =>
        typeof o === "string" ? o : o?.option_text ?? o?.label ?? o?.text ?? o?.value ?? ""
      );
    }

    // =========================================================
    // CREATE EVENT
    // =========================================================
    async function createEvent() {
      // Validation
      if (!eventForm.value.title_name) {
        Notify.create({
          type: "warning",
          message: "Please enter an event title.",
          position: "top",
        });
        return;
      }

      if (!eventForm.value.intervention_name) {
        Notify.create({
          type: "warning",
          message: "Please select an intervention.",
          position: "top",
        });
        return;
      }

      if (!eventForm.value.type_name) {
        Notify.create({
          type: "warning",
          message: "Please select a type.",
          position: "top",
        });
        return;
      }

      if (!eventForm.value.source_name) {
        Notify.create({
          type: "warning",
          message: "Please select at least one source.",
          position: "top",
        });
        return;
      }

      if (
        eventForm.value.intervention_name === "Formal Learning" &&
        !eventForm.value.schedules.length
      ) {
        Notify.create({
          type: "warning",
          message: "Please add at least one schedule date.",
          position: "top",
        });
        return;
      }
      for (const s of eventForm.value.schedules) {
        const mIn = parseTimeToMinutes(s.time_in_from);
        const aIn = parseTimeToMinutes(s.time_out_from);

        if (mIn !== null && mIn >= 12 * 60) {
          Notify.create({
            type: "warning",
            message: `Morning In on ${s.date} must be an AM time.`,
            position: "top",
          });
          return;
        }

        if (aIn !== null && aIn < 12 * 60) {
          Notify.create({
            type: "warning",
            message: `Afternoon In on ${s.date} must be a PM time.`,
            position: "top",
          });
          return;
        }
      }

      // { description, title, passing_score, questions } — kapareho ng EventViewPage
      const assessment = assessmentPayload.value;

      // Build payload according to API expectations
      const payload = {
        title_name: eventForm.value.title_name,
        category_name: eventForm.value.category_name,
        learning_intervention: eventForm.value.intervention_name,
        type_name: eventForm.value.type_name,
        conducted_by: eventForm.value.conducted_by,
        source_name: eventForm.value.source_name,
        qualifications: eventForm.value.qualifications || null,
        hours: eventForm.value.hours === "" ? null : eventForm.value.hours,
        venue_name: eventForm.value.venue_name,
        mode_name: eventForm.value.mode_name,
        fee: eventForm.value.fee,
        sync_to_arms: eventForm.value.sync_to_arms,

        employee: eventForm.value.employees,
        sg_from: eventForm.value.sg_from || null,
        sg_to: eventForm.value.sg_to || null,

        office: eventForm.value.departments.map((department) => ({
          office_name: department.name,
          number_of_attendees: department.attendees,
        })),

        DateTime: eventForm.value.schedules.map((schedule) => ({
          schedule_date: schedule.rawDate,
          time_in_from: formatTimeDisplay(schedule.time_in_from) || null,
          time_in_to: formatTimeDisplay(schedule.time_in_to) || null,
          time_out_from: formatTimeDisplay(schedule.time_out_from) || null,
          time_out_to: formatTimeDisplay(schedule.time_out_to) || null,
          speakers: (schedule.speakers || [])
            .filter((sp) => sp.speaker_id && sp.name.trim())
            .map((sp) => ({
              speaker_id: sp.speaker_id,
              speaker_name: sp.name,
              position: sp.position,
              agency: sp.agency,
            })),
        })),

        ...buildFormsPayload(eventForm.value.forms, eventForm.value.evaluations),
        ...buildCompetenciesPayload(eventForm.value.competencies), // ← spread, hindi nested key

        form_open_date: formatFormDate(eventForm.value.form_open_date) || null,
        form_due_date: formatFormDate(eventForm.value.form_due_date) || null,

        is_assessment_open: eventForm.value.is_assessment_open,
        assessment,
      };

      const eventRequestedId = rawRequest.value?.id ?? route.query.id;
      if (!eventRequestedId) {
        Notify.create({
          type: "negative",
          message: "Missing event request ID.",
          position: "top",
        });
        return;
      }

      eventStore.clearError();
      saving.value = true;

      try {
        const result = await eventRequestStore.confirmEventRequest(
          eventRequestedId,
          payload
        );

        if (!result.success) {
          throw new Error(result.message || "Unable to approve event request.");
        }

        Notify.create({
          type: "positive",
          message: result.message || "Event request approved successfully.",
          position: "top",
        });

        goBack();
      } catch (error) {
        console.error(error);
        Notify.create({
          type: "negative",
          message: error?.message || "Unable to approve event request.",
          position: "top",
          timeout: 5000,
        });
      } finally {
        saving.value = false;
      }
    }

    // title
    function onTitleInput(val) {
      eventForm.value.title_name = val;
    }

    async function filterTitles(val, update, abort) {
      titleLoading.value = true;
      try {
        await titleStore.fetchTitles(val);
        update(() => {
          titleOptions.value = titleStore.Titles.map((t) => t.title_name);
        });
      } catch (err) {
        abort();
        console.error(err);
      } finally {
        titleLoading.value = false;
      }
    }

    // venue
    function onVenuesInput(val) {
      eventForm.value.venue_name = val;
    }

    async function filterVenues(val, update, abort) {
      venueLoading.value = true;
      try {
        await venueStore.fetchVenues(val);
        update(() => {
          venueOptions.value = venueStore.Venues.map((v) => v.venue_name);
        });
      } catch (err) {
        abort();
        console.error(err);
      } finally {
        venueLoading.value = false;
      }
    }

    // mode
    function onModesInput(val) {
      eventForm.value.mode_name = val;
    }

    async function filterModes(val, update, abort) {
      modeLoading.value = true;
      try {
        await modeStore.fetchModes(val);
        update(() => {
          modeOptions.value = modeStore.modes.map((m) => m.mode_name);
        });
      } catch (err) {
        abort();
        console.error(err);
      } finally {
        modeLoading.value = false;
      }
    }

    // category
    function onCategoryInput(val) {
      eventForm.value.category_name = val;
    }

    async function filterCategory(val, update, abort) {
      categoryLoading.value = true;
      try {
        await categoryStore.fetchCategorys(val);
        update(() => {
          categoryOptions.value = categoryStore.Categorys.map((c) => c.category_name);
        });
      } catch (err) {
        abort();
        console.error(err);
      } finally {
        categoryLoading.value = false;
      }
    }

    // type
    function onTypeInput(val) {
      eventForm.value.type_name = val;
    }

    async function filterType(val, update, abort) {
      typeLoading.value = true;
      try {
        await typeStore.fetchTypes(val);
        update(() => {
          typeOptions.value = typeStore.Types.map((ty) => ty.type_name);
        });
      } catch (err) {
        abort();
        console.error(err);
      } finally {
        typeLoading.value = false;
      }
    }

    // =========================================================
    // ARMS AUTO-ENABLE (Source = In-house / internal)
    // =========================================================
    let armsAutoEnabled = false; // para malaman kung system ang nag-on, hindi ang user

    // AM only: 00:00 - 11:59
    function amOnly(hr) {
      return hr < 12;
    }

    // PM only: 12:00 - 23:59
    function pmOnly(hr) {
      return hr >= 12;
    }

    // =========================================================
    // FORM OPEN / DUE DEFAULTS
    // open = last schedule date 5:00 PM, due = last date + 3 days 11:59 PM
    // =========================================================
    const FORM_OPEN_HOUR = "17:00";
    const FORM_DUE_HOUR = "23:59";
    const FORM_DUE_DAYS_AFTER = 3;

    // para malaman kung ang laman ng field ay galing sa system (hindi manual na binago ng user)
    let lastAutoOpen = null;
    let lastAutoDue = null;

    function addDays(dateStr, days) {
      const [y, m, d] = dateStr.split("-").map(Number);
      const dt = new Date(y, m - 1, d + days);
      const pad = (n) => String(n).padStart(2, "0");
      return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    }

    function applyDefaultFormTimes() {
      const form = eventForm.value;
      const dates = form.schedules.map((s) => s.rawDate).filter(Boolean).sort();

      if (!dates.length) {
        if (form.form_open_date === lastAutoOpen) form.form_open_date = null;
        if (form.form_due_date === lastAutoDue) form.form_due_date = null;
        lastAutoOpen = null;
        lastAutoDue = null;
        return;
      }

      const lastDate = dates[dates.length - 1];
      const newOpen = `${lastDate} ${FORM_OPEN_HOUR}`;
      const newDue = `${addDays(lastDate, FORM_DUE_DAYS_AFTER)} ${FORM_DUE_HOUR}`;

      if (!form.form_open_date || form.form_open_date === lastAutoOpen) {
        form.form_open_date = newOpen;
        lastAutoOpen = newOpen;
      }
      if (!form.form_due_date || form.form_due_date === lastAutoDue) {
        form.form_due_date = newDue;
        lastAutoDue = newDue;
      }
    }

    // =========================================================
    // SALARY GRADE (modal)
    // =========================================================
    const showSgDialog = ref(false);
    const sgDraft = ref({ from: null, to: null });
    const sgError = ref("");

    const sgLabel = computed(() => {
      const { sg_from, sg_to } = eventForm.value;
      if (!sg_from) return "";
      if (!sg_to || sg_from === sg_to) return `SG ${sg_from}`;
      return `SG ${sg_from} - ${sg_to}`;
    });

    function openSgDialog() {
      sgDraft.value = {
        from: eventForm.value.sg_from,
        to: eventForm.value.sg_to,
      };
      sgError.value = "";
      showSgDialog.value = true;
    }

    function applySg() {
      const from = sgDraft.value.from;
      const to = sgDraft.value.to;
      const hasFrom = from !== null && from !== "" && from !== undefined;
      const hasTo = to !== null && to !== "" && to !== undefined;

      // parehong walang laman = walang SG
      if (!hasFrom && !hasTo) {
        clearSg();
        showSgDialog.value = false;
        return;
      }

      if (!hasFrom) {
        sgError.value = "Please fill in the From field.";
        return;
      }

      if (!Number.isInteger(from) || from < 1 || from > 33) {
        sgError.value = "SG must be a whole number between 1 and 33.";
        return;
      }

      if (hasTo) {
        if (!Number.isInteger(to) || to < 1 || to > 33) {
          sgError.value = "SG must be a whole number between 1 and 33.";
          return;
        }
        if (from > to) {
          sgError.value = "From must not be higher than To.";
          return;
        }
      }

      eventForm.value.sg_from = from;
      eventForm.value.sg_to = hasTo ? to : null; // hindi na kokopyahin ang From
      sgError.value = "";
      showSgDialog.value = false;
    }
    function clearSg() {
      eventForm.value.sg_from = null;
      eventForm.value.sg_to = null;
    }

    function clearSgFromDialog() {
      clearSg();
      sgDraft.value = { from: null, to: null };
      sgError.value = "";
      showSgDialog.value = false;
    }
    // "2026-11-12 17:00" -> "2026-11-12 05:00 PM"  (Y-m-d h:i A)
    function formatFormDate(value) {
      if (!value) return "";
      const [date, time] = value.split(" ");
      const display = formatTimeDisplay(time);
      return display ? `${date} ${display}` : "";
    }

    watch(
      () => eventForm.value.source_name,
      (source) => {
        if (isPrefilling) return;
        if (source === "internal") {
          if (!eventForm.value.sync_to_arms) {
            eventForm.value.sync_to_arms = true;
            armsAutoEnabled = true;

            Swal.fire({
              icon: "info",
              title: "Create Event in ARMS",
              html: `
          Since the event source is <b>In-house</b>, this event will also
          be created in <b>ARMS</b> when you click <b>Create Event</b>.

          <br><br>

          <small style="color: #888; font-size: 15px;">
            You can disable this option anytime in the <b>ARMS</b> section.
          </small>
        `,
              confirmButtonText: "Got it",
              confirmButtonColor: "#18bd4f",
              allowOutsideClick: false,
            });
          }
        } else if (armsAutoEnabled) {
          // nag-switch sa External: i-off lang kung system ang nag-on
          eventForm.value.sync_to_arms = false;
          armsAutoEnabled = false;
        }
      }
    );
    // ---------- Feedback ----------
    const showFeedbackSetupDialog = ref(false);   // ← bago
    const showFeedbackDialog = ref(false);
    const feedbackForm = ref(null);
    function openFeedbackDialog() {
      if (!requireEventTitle()) return;
      showFeedbackSetupDialog.value = true;
    }
    const feedbackSummary = computed(() => {
      if (!feedbackForm.value) return "";

      const sections = feedbackForm.value.sections;
      const questions = sections.flatMap((s) => s.items.filter((i) => i.type === "question"));
      const open = questions.filter((q) => q.is_open).length;

      return `${sections.length} section(s), ${questions.length} question(s), ${open} open`;
    });

    function openFeedbackBuilder() {
      if (!requireEventTitle()) return;
      showFeedbackDialog.value = true;
    }
    function onSaveFeedback(form) {
      feedbackForm.value = form;

      Notify.create({
        type: "positive",
        message: `"${form.title}" feedback form saved.`,
        position: "top",
      });
    }

    function removeFeedback() {
      feedbackForm.value = null;
    }

    // =========================================================
    // RETURN
    // =========================================================
    return {
      eventStore,
      officeStore,
      saving,
      activeTab,
      eventForm,
      sourceOptions,

      frequencyOptions,
      interventionOptions,

      // Department table (main)
      departmentSearch,
      filteredDepartments,
      departmentColumns,
      departmentPagination,
      // Office table (dialog)
      officeSearch,
      selectedOffices,
      filteredOffices,
      officeColumns,
      officePagination,
      bulkAttendeeCount,
      selectAllOffices,
      clearAllOffices,
      // Functions
      totalAttendees,
      addScheduleSpeaker,
      removeScheduleSpeaker,
      copySpeakersToAll,
      showDateDialog,
      selectedDates,
      openDateDialog,
      applyDates,
      removeSchedule,
      selectedDateRange,
      getScheduleHours,
      showDepartmentDialog,
      openDepartmentDialog,
      updateAttendeeValue,
      applyBulkAttendees,
      addSelectedDepartments,
      removeDepartment,
      goBack,
      approve,
      disapprove,

      //event component

      //title
      titleOptions,
      titleLoading,
      filterTitles,
      onTitleInput,

      //venue
      venueOptions,
      venueLoading,
      filterVenues,
      onVenuesInput,

      // mode
      modeOptions,
      modeLoading,
      filterModes,
      onModesInput,

      //category
      categoryLoading,
      categoryOptions,
      onCategoryInput,
      filterCategory,

      //type
      typeLoading,
      typeOptions,
      onTypeInput,
      filterType,

      // speaker lookup
      speakerOptions,
      speakerLoading,
      filterSpeakers,
      onSpeakerSelect,

      dialogTab,

      activeEmployeeOffice,
      employeeTablePagination,
      employeeColumns,
      departmentOfficeOptions,
      currentOfficeSelectedEmployees,
      allSelectedEmployees,
      selectAllEmployeesForOffice,
      clearAllEmployeesForOffice,
      onOfficeChangeForEmployees,

      showEmployeeRecordDialog,
      selectedEmployeeRecord,
      openEmployeeRecordDialog,

      employeeSearch,
      filteredSuggestedEmployees,

      //competency
      coreOptions,
      technicalOptions,
      leadershipOptions,

      //show office with employee
      showDepartmentEmployeesDialog,
      viewingDepartment,
      openDepartmentEmployeesDialog,

      // forms
      formsOptions,
      evaluationOptions,

      // time restrict
      amOnly,
      pmOnly,

      // salary grade
      showSgDialog,
      sgDraft,
      sgError,
      sgLabel,
      openSgDialog,
      applySg,
      clearSg,
      clearSgFromDialog,
      formatTimeDisplay,
      formatFormDate,

      // assessment (dynamic list)
      MAX_ASSESSMENTS,
      assessmentCount,
      assessmentTests,
      assessmentPayload,
      addAssessment,
      removeAssessment,
      removeAllAssessments,
      removeTestForm,
      copySources,
      copyFromAssessment,
      getPassingScore,
      setPassingScore,
      testStatus,
      questionText,
      questionOptions,

      // assessment modal
      showAssessmentDialog,
      previewTestKey,
      previewTest,
      previewForm,
      openAssessmentDialog,

      // form builder
      showGoogleFormDialog,
      builderInitialForm,
      builderLabel,
      builderTakenTitles,
      openFormBuilder,
      onSaveGoogleForm,

      // feedback
      showFeedbackSetupDialog,   // ← bago
      openFeedbackDialog,        // ← bago
      showFeedbackDialog,
      feedbackForm,
      feedbackSummary,
      openFeedbackBuilder,
      onSaveFeedback,
      removeFeedback,

      // event request details
      STATUS_COLORS,
      request,
      trainingClassificationLabel,
      requestLoading,
      disapproving,
      requestError,
      documentSections,
      viewingDocKey,
      viewDocument,
    };
  },
});
</script>

<style scoped>
/* =========================================================
   DESIGN TOKENS & PAGE SHELL (Aligned with EventCreateRequestPage)
========================================================= */
.request-details-page {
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

.status-pill {
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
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

.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 1px solid var(--border-hairline);
  border-radius: 999px;
  background: var(--surface-subtle);
  color: var(--ink-secondary);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

/* =========================================================
   TWO-COLUMN WORKSPACE
========================================================= */
.workspace-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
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

.schedule-day-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--brand-emerald-soft);
  color: var(--brand-emerald-ink);
  font-size: 11px;
  font-weight: 700;
}

.config-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.config-item + .config-item {
  padding-top: 16px;
  border-top: 1px dashed var(--border-hairline);
}

.config-sub-title {
  color: var(--ink-primary);
  font-size: 13.5px;
  font-weight: 700;
}

.config-sub-desc {
  color: var(--ink-muted);
  font-size: 12px;
  margin-top: 2px;
}

/* =========================================================
   FORM FOOTER & CONSISTENT BUTTONS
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
.btn-danger-outline {
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
}

.btn-primary {
  min-height: 36px;
  padding: 0 18px;
  background: var(--brand-emerald);
  color: #ffffff;
  transition: background-color 0.15s ease;
}

.btn-primary:hover {
  background: var(--brand-emerald-hover);
}

.btn-outline {
  padding: 3px 12px;
  color: var(--brand-emerald-ink);
  border-color: #b7e4c2;
}

.btn-outline:hover {
  background: var(--brand-emerald-soft);
}

.btn-danger-outline {
  min-height: 36px;
  padding: 0 16px;
  color: #c62828;
  border-color: #f3b8b8;
}

.btn-danger-outline:hover {
  background: #fdecea;
}

/* =========================================================
   RIGHT: STICKY SUBMITTED DOCUMENTS RAIL
========================================================= */
.documents-rail {
  position: sticky;
  top: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rail-card {
  background: var(--surface-card);
  border: 1px solid var(--border-hairline);
  border-radius: 12px;
  overflow: hidden;
}

.rail-head {
  padding: 16px 18px 12px;
  border-bottom: 1px solid var(--border-hairline);
  background: var(--surface-subtle);
}

.rail-title {
  margin: 0;
  color: var(--ink-primary);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.3;
}

.rail-sub {
  margin: 3px 0 0;
  color: var(--ink-muted);
  font-size: 12px;
}

.doc-ledger {
  list-style: none;
  margin: 0;
  padding: 0 16px;
}

.doc-ledger-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #eef2f5;
}

.doc-ledger-row:last-child {
  border-bottom: none;
}

.doc-ledger-icon {
  flex-shrink: 0;
}

.doc-ledger-copy {
  min-width: 0;
  flex: 1;
}

.doc-ledger-label {
  color: var(--ink-primary);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
}

.doc-ledger-meta {
  margin-top: 2px;
  color: var(--ink-muted);
  font-size: 11px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.btn-doc-view {
  flex-shrink: 0;
  font-size: 11.5px;
  padding: 2px 10px;
}

@media (max-width: 1120px) {
  .workspace-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .documents-rail {
    position: static;
  }
}

@media (max-width: 720px) {
  .request-details-page {
    padding: 12px 12px 24px;
  }

  .masthead,
  .form-block,
  .form-footer {
    padding: 16px;
  }

  .footer-actions {
    width: 100%;
    justify-content: flex-end;
  }
}

/* =========================================================
   ERROR BANNER
========================================================= */
.error-banner {
  margin-bottom: 14px;
  font-size: 12px;
}

/* =========================================================
   SECTION TITLE
========================================================= */
.section-title {
  margin-bottom: 5px;
  color: #222222;
  font-size: 13px;
  font-weight: 650;
}

.forms-title {
  margin-bottom: 9px;
}

/* =========================================================
   INPUT
========================================================= */
.custom-input :deep(.q-field__control) {
  min-height: 35px;
  height: 35px;
  border-radius: 7px;
}

.custom-input :deep(.q-field__native),
.custom-input :deep(.q-field__input),
.custom-input :deep(.q-field__label) {
  font-size: 12px;
}

/* =========================================================
   DIVIDER
========================================================= */
.section-divider {
  height: 1px;
  margin: 10px 0;
  background: #cccccc;
}

/* =========================================================
   SOURCE RADIO GROUP
========================================================= */
.source-radio-group {
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 35px;
}

.source-radio-group :deep(.q-radio__label) {
  color: #333333;
  font-size: 12px;
}

/* =========================================================
   ASSESSMENT / DYNAMIC INTERVENTION FORM
========================================================= */
.subsection-title {
  margin-top: 13px;
  margin-bottom: 7px;
}

.assessment-input {
  margin-bottom: 7px;
}

/* =========================================================
   TWO COLUMN
========================================================= */
.two-column-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

/* =========================================================
   SPEAKER
========================================================= */
.speaker-group {
  margin-top: 2px;
  margin-bottom: 12px;
}

.speaker-row {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 7px;
}

.speaker-input {
  flex: 1.2;
}

.speaker-agency-input {
  flex: 1;
}

.remove-speaker-btn {
  color: #999999;
}

.speaker-action {
  display: flex;
  justify-content: center;
  margin-top: 4px;
}

.add-speaker-btn {
  min-height: 32px;
  padding: 0 18px;
  border-color: #18bd4f;
  border-radius: 8px;
  color: #18bd4f;
  font-size: 11px;
}

/* =========================================================
   SPEAKERS PER SCHEDULE DATE
========================================================= */
.schedule-item {
  border-bottom: 1px solid #eeeeee;
  margin-top: 15px;
}

.schedule-item:last-child {
  border-bottom: none;
}

.schedule-item .schedule-row {
  border-bottom: none;
  /* yung border nasa wrapper na */
}

.schedule-speakers {
  padding: 4px 12px 12px 12px;
}

.schedule-speakers-label {
  margin-bottom: 6px;
  color: #555555;
  font-size: 11px;
  font-weight: 600;
}

.speaker-action-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.copy-speaker-btn {
  color: #777777;
  font-size: 11px;
}

.assessment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.assessment-header .forms-title {
  margin-bottom: 0;
}

.create-assessment-btn {
  min-height: 32px;
  padding: 0 18px;
  border-color: #18bd4f;
  border-radius: 8px;
  color: #18bd4f;
  font-size: 11px;
}

.remove-assessment-btn {
  color: #d83d3d;
  font-size: 11px;
}

.add-more-assessment {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

/* =========================================================
   ASSESSMENT TEST CARDS
========================================================= */
.test-card {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fff;
}

.test-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.test-card-title {
  color: #222222;
  font-size: 13px;
  font-weight: 650;
}

.test-form-summary {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 8px 10px;
  border: 1px solid #18bd4f;
  border-radius: 8px;
  background: #f0fbf4;
}

.test-form-summary-text {
  flex: 1;
  min-width: 0;
}

.test-form-summary-title {
  color: #222222;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.test-form-summary-meta {
  color: #777777;
  font-size: 11px;
}

/* =========================================================
   TABS
========================================================= */
.tab-navigation {
  margin-top: 16px;
  margin-bottom: 4px;
  border-bottom: 1px solid #e8e8e8;
}

.tab-navigation :deep(.q-tab) {
  font-size: 12px;
  text-transform: none;
  padding: 0 16px;
  min-height: 36px;
}

.tab-panels {
  background: transparent;
}

.tab-panel {
  padding: 12px 0 0 0;
}

/* =========================================================
   SCHEDULE
========================================================= */
.schedule-heading-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 12px;
}

.selected-date-range {
  color: #333333;
  font-size: 12px;
  font-weight: 500;
  margin-top: 13px;
}

.selected-date-range.empty {
  color: #aaaaaa;
  font-weight: 400;
}

.total-hours-label {
  margin-top: 4px;
  color: #555555;
  font-size: 11px;
}

.total-hours-label strong {
  color: #18bd4f;
  font-size: 12px;
}

.lunch-note {
  margin-left: 4px;
  color: #aaaaaa;
  font-size: 10px;
}

.select-date-btn {
  min-height: 36px;
  padding: 0 15px;
  border-color: #d6d6d6;
  border-radius: 8px;
  color: #18bd4f;
  font-size: 11px;
  flex-shrink: 0;
}

/* =========================================================
   SCHEDULE TABLE
========================================================= */
.schedule-table {
  width: 100%;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
}

.schedule-table-header,
.schedule-row {
  display: grid;
  grid-template-columns: minmax(130px, 1fr) minmax(200px, 1.4fr) 80px 65px;
  align-items: center;
}

.schedule-table-header {
  min-height: 31px;
  padding: 0 12px;
  background: #f5f5f5;
  border-bottom: 1px solid #cccccc;
  color: black;
  font-size: 10px;
  font-weight: 600;
}

.schedule-row {
  min-height: 40px;
  padding: 0 12px;
  border-bottom: 1px solid #eeeeee;
}

.schedule-row:last-child {
  border-bottom: none;
}

.schedule-row:hover {
  background: #fbfdfb;
}

/* =========================================================
   DATE
========================================================= */
.schedule-date {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #333333;
  font-size: 11px;

}

.schedule-date .q-icon {
  color: #222222;
}

/* =========================================================
   TIME
========================================================= */
.time-inputs {
  display: flex;
  align-items: center;
  gap: 6px;
}

.time-input {
  width: 130px;
}

.time-input :deep(.q-field__control) {
  min-height: 40px;
  height: 40px;
  border-radius: 6px;
  cursor: pointer;
}

.time-input :deep(.q-field__native) {
  font-size: 10px;
  cursor: pointer;
}

.time-picker-icon {
  color: #18bd4f;
  cursor: pointer;
}

.time-separator {
  color: #888888;
  font-size: 10px;
}

/* =========================================================
   HOURS
========================================================= */
.hours-column {
  text-align: center;
}

.schedule-hours {
  color: #18bd4f;
  font-size: 11px;
  font-weight: 600;
}

/* =========================================================
   ACTION
========================================================= */
.action-column {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 580;
}

.delete-btn {
  color: #999999
}

.delete-btn:hover {
  color: #d83d3d;
}

/* =========================================================
   EMPTY SCHEDULE
========================================================= */
.schedule-empty {
  min-height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #aaaaaa;
  font-size: 10px;
  padding: 20px;
}

/* =========================================================
   DEPARTMENT SECTION (MAIN)
========================================================= */
.department-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  gap: 16px;
  width: 100%;
}

.attendee-count-wrapper {
  display: flex;
  align-items: center;
  flex: 1;
}

.attendee-count {
  color: #555555;
  font-size: 12px;
  padding: 4px 0;
}

.attendee-count strong {
  color: #18bd4f;
  font-size: 14px;
}

.add-department-wrapper {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.add-department-btn {
  min-height: 31px;
  padding: 0 16px;
  border-color: #18bd4f;
  border-radius: 7px;
  color: #18bd4f;
  font-size: 10px;
  white-space: nowrap;
}

.department-search {
  margin-bottom: 12px;
}

.department-search :deep(.q-field__control) {
  min-height: 35px;
  height: 35px;
  border-radius: 8px;
}

.department-search :deep(.q-field__native) {
  font-size: 11px;
}

.department-search :deep(.q-field__prepend) {
  padding-right: 5px;
  color: #c8c8c8;
}

/* =========================================================
   DEPARTMENT TABLE (MAIN)
========================================================= */
.department-table-container {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  overflow: hidden;
}

.department-table {
  width: 100%;
}

.department-table :deep(.q-table__top) {
  padding: 6px 12px;
  background: #f8f9fa;
}

.department-table :deep(.q-table thead tr) {
  background: #f5f5f5;
}

.department-table :deep(.q-table th) {
  font-size: 11px;
  font-weight: 600;
  color: #555555;
  padding: 8px 12px;
  border-bottom: 2px solid #e0e0e0;
}

.department-table :deep(.q-table td) {
  padding: 6px 12px;
  font-size: 12px;
}

.department-name-cell {
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 100%;
  line-height: 1.4;
  font-size: 11px;
}

.attendee-input-main {
  max-width: 90px;
  margin: 0 auto;
}

.attendee-input-main :deep(.q-field__control) {
  min-height: 30px;
  height: 30px;
  border-radius: 6px;
}

.attendee-input-main :deep(.q-field__native) {
  font-size: 11px;
  text-align: center;
}

.add-department-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.add-department-btn {
  min-height: 31px;
  border-color: #18bd4f;
  border-radius: 7px;
  color: #18bd4f;
  font-size: 10px;
}

/* =========================================================
   PAGE ACTIONS
========================================================= */
.page-actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  margin-top: 15px;
}

.cancel-btn {
  min-height: 38px;
  padding: 0 22px;
  border-radius: 8px;
  color: #ffffff;
  background: red;
  font-size: 11px;
  font-weight: 600;
}

.disapprove-btn {
  min-height: 38px;
  padding: 0 22px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
}

.create-btn {
  min-height: 38px;
  padding: 0 22px;
  border-radius: 8px;
  color: #ffffff;
  background: #18bd4f;
  font-size: 11px;
  font-weight: 600;
}

/* =========================================================
   DIALOG
========================================================= */
.date-dialog {
  width: 470px;
  max-width: 92vw;
  border-radius: 13px;
}

.date-dialog-body {
  padding: 18px;
}

.dialog-actions {
  padding: 11px 18px;
  background: #fafafa;
}

.save-dialog-btn {
  min-height: 35px;
  padding: 0 17px;
  border-radius: 8px;
  color: white;
  background: #18bd4f;
  font-size: 11px;
}

.save-dialog-btn:disabled {
  opacity: 0.5;
}

/* =========================================================
   DEPARTMENT DIALOG
========================================================= */
.department-dialog {
  width: 100%;
  max-width: 1400px;
  height: 90vh;
  max-height: 90vh;
  border-radius: 13px;
  display: flex;
  flex-direction: column;
}

.department-dialog-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 18px 20px;
  overflow: hidden;
}

.office-search {
  margin-bottom: 12px;
  flex-shrink: 0;
}

.office-search :deep(.q-field__control) {
  border-radius: 8px;
}

.quick-actions-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  flex-shrink: 0;
  flex-wrap: wrap;
}

.selection-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.select-all-btn,
.clear-all-btn {
  min-height: 30px;
  padding: 0 10px;
  border-radius: 7px;
  font-size: 11px;
  text-transform: none;
}

.select-all-btn {
  color: #18bd4f;
}

.clear-all-btn {
  color: #d83d3d;
}

.selected-badge {
  flex-shrink: 0;
}

.bulk-attendee-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bulk-input :deep(.q-field__control) {
  border-radius: 8px;
  min-height: 36px;
  height: 36px;
}

.bulk-input :deep(.q-field__native) {
  font-size: 12px;
}

.apply-bulk-btn {
  font-size: 11px;
  padding: 0 12px;
  height: 36px;
  text-transform: none;
  border: 1px solid #18bd4f;
  border-radius: 8px;
}

.apply-bulk-btn:disabled {
  opacity: 0.4;
}

.offices-table-container {
  flex: 1;
  overflow: auto;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}

.offices-table {
  width: 100%;
}

.offices-table :deep(.q-table__top) {
  padding: 6px 12px;
  background: #f8f9fa;
}

.offices-table :deep(.q-table thead tr) {
  background: #f5f5f5;
}

.offices-table :deep(.q-table th) {
  font-size: 11px;
  font-weight: 600;
  color: #555555;
  padding: 8px 12px;
  border-bottom: 2px solid #e0e0e0;
}

.offices-table :deep(.q-table td) {
  padding: 6px 12px;
  font-size: 12px;
}

.office-name-cell {
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 100%;
  line-height: 1.4;
  font-size: 12px;
}

.attendee-input-cell {
  max-width: 140px;
  margin: 0 auto;
}

.attendee-input-cell :deep(.q-field__control) {
  min-height: 32px;
  height: 32px;
  border-radius: 6px;
}

.attendee-input-cell :deep(.q-field__native) {
  font-size: 12px;
  text-align: center;
}

.attendee-input-cell :deep(.q-field__append) {
  padding-left: 4px;
}

.loading-state {
  padding: 40px;
  text-align: center;
  color: #999999;
}

.loading-state>div {
  margin-top: 10px;
}

.empty-state {
  padding: 40px;
  text-align: center;
  color: #b0b0b0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  width: 100%;
}

.no-data-state,
.empty-state {
  padding: 40px;
  text-align: center;
  color: #b0b0b0;
}

.no-data-state>div,
.empty-state>div {
  margin-top: 8px;
}

/* =========================================================
   RESPONSIVE
========================================================= */
@media (max-width: 650px) {
  .create-event-page {
    padding: 20px 12px;
  }

  .two-column-fields {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .speaker-row {
    flex-wrap: wrap;
  }

  .speaker-input,
  .speaker-agency-input {
    flex: 1 1 100%;
  }

  .schedule-heading-row {
    flex-direction: column;
    align-items: stretch;
  }

  .select-date-btn {
    width: 100%;
  }

  .schedule-table-header,
  .schedule-row {
    grid-template-columns: 1fr 1fr 55px 40px;
  }

  .time-inputs {
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
  }

  .time-separator {
    display: none;
  }

  .time-input {
    width: 100%;
  }

  .schedule-hours {
    font-size: 10px;
  }

  .page-actions {
    justify-content: stretch;
  }

  .page-actions .cancel-btn,
  .page-actions .disapprove-btn {
  min-height: 38px;
  padding: 0 22px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
}

.create-btn {
    flex: 1;
  }

  .department-dialog {
    max-width: 100%;
    height: 100vh;
    max-height: 100vh;
    border-radius: 0;
  }

  .quick-actions-row {
    flex-direction: column;
    align-items: stretch;
  }

  .selection-actions {
    justify-content: space-between;
  }

  .bulk-attendee-wrapper {
    width: 100%;
  }

  .bulk-input {
    width: 100% !important;
  }

  .apply-bulk-btn {
    flex: 1;
  }

  .offices-table :deep(.q-table td),
  .offices-table :deep(.q-table th) {
    padding: 4px 8px;
    font-size: 11px;
  }

  .office-name-cell {
    font-size: 11px;
  }

  .attendee-input-cell {
    max-width: 100px;
  }

  .attendee-input-cell :deep(.q-field__native) {
    font-size: 11px;
  }

  .department-table :deep(.q-table td),
  .department-table :deep(.q-table th) {
    padding: 4px 8px;
    font-size: 11px;
  }

  .department-name-cell {
    font-size: 10px;
  }

  .attendee-input-main {
    max-width: 70px;
  }

  .tab-navigation :deep(.q-tab) {
    font-size: 11px;
    padding: 0 12px;
    min-height: 32px;
  }

  .title-dropdown-scroll {
    max-height: 250px;
    overflow-y: auto;
  }
}

.trained-row {
  background-color: #fdecea;
  /* light red background */
}

.trained-row :deep(td) {
  color: #c62828;
  /* red text sa buong row */
}

.employee-record-dialog {
  width: 1500px;
  /* mas malapad para hindi putol ang columns */
  max-width: 95vw;
  max-height: 90vh;
  border-radius: 13px;
  display: flex;
  flex-direction: column;
}

.employee-record-body {
  padding: 25px;
  flex: 1;
  overflow-y: auto;
}

.record-section-title {
  margin-bottom: 8px;
  color: #222222;
  font-size: 13px;
  font-weight: 650;
}

.training-title {
  margin-top: 20px;
}

.record-table :deep(th) {
  font-size: 12px;
  background: #f5f5f5;
}

.record-table :deep(td) {
  font-size: 12px;
}

.record-empty {
  padding: 16px;
  text-align: center;
  color: #aaaaaa;
  font-size: 12px;
  border: 1px dashed #e0e0e0;
  border-radius: 6px;
}

.employee-search-spacing {
  margin-top: 14px;
}


.competency-groups {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.competency-group {
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  padding: 10px 14px;
  background: #fafafa;
}

.competency-group-title {
  margin-bottom: 6px;
  color: #333333;
  font-size: 12px;
  font-weight: 650;
}

.competency-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2px 10px;
}

.competency-checkbox {
  margin-bottom: 0;
  font-size: 12px;
}

.competency-checkbox :deep(.q-checkbox__label) {
  font-size: 11.5px;
  line-height: 1.3;
}

@media (max-width: 650px) {
  .competency-grid {
    grid-template-columns: 1fr;
  }
}

.source-hint {
  color: #666666;
  font-size: 11px;
}

.action-btn-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.department-employees-dialog {
  width: 480px;
  max-width: 92vw;
  border-radius: 13px;
}

.department-employees-body {
  padding: 18px;
  max-height: 60vh;
  overflow-y: auto;
}

.employees-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.employee-list-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid #eeeeee;
  border-radius: 8px;
}

.employee-list-name {
  color: #222222;
  font-size: 12px;
  font-weight: 600;
}

.employee-list-position {
  color: #888888;
  font-size: 11px;
}

/* =========================================================
   FORMS (left panel)
========================================================= */
.forms-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.forms-list :deep(.q-checkbox) {
  min-height: 30px;
}

.forms-list :deep(.q-checkbox__label) {
  color: #373737;
  font-size: 13px;
}

/* Qualifications: full width + malaking textarea */
.qualifications-field {
  grid-column: 1 / -1;
  /* tumatawid sa dalawang column */
}

.qualifications-input :deep(.q-field__control) {
  height: auto;
  min-height: 110px;
  border-radius: 7px;
}

.qualifications-input :deep(.q-field__native) {
  min-height: 90px;
  font-size: 12px;
  resize: vertical;
  /* pwedeng i-drag para palakihin pa */
}

/* =========================================================
   ARMS INTEGRATION
========================================================= */
.arms-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  transition: background 0.2s, border-color 0.2s;
}

.arms-card--on {
  border-color: #18bd4f;
  background: #f0fbf4;
}

.arms-card-info {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.arms-card-icon {
  margin-top: 2px;
  color: #18bd4f;
}

.arms-card-title {
  color: #222222;
  font-size: 13px;
  font-weight: 650;
}

.arms-card-desc {
  margin-top: 2px;
  color: #777777;
  font-size: 12px;
  line-height: 1.35;
}

.arms-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  color: #666666;
  font-size: 12px;
}

.arms-hint-text {
  color: #666666;
  font-size: 12px;
}

.arms-card--off {
  background: #fdecea;
  border-color: #ef5350;
}

.arms-card--off .arms-card-title {
  color: #c62828;
}

.arms-card--off .arms-card-desc {
  color: #d32f2f;
}

.arms-card--off .arms-card-icon {
  color: #ef5350;
}

.time-column-text {
  text-align: center;
  font-size: 12px;
  font-weight: 580;
}

.date-column-text {
  font-size: 12px;
  font-weight: 580;
}

.form-schedule {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}

@media (max-width: 650px) {
  .form-schedule {
    grid-template-columns: 1fr;
  }
}

.sg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
  padding: 6px 10px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  background: #fafafa;
}

.sg-row-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 28px;
}

.sg-row-label {
  color: #555555;
  font-size: 12px;
  font-weight: 600;
}

.sg-row-empty {
  color: #aaaaaa;
  font-size: 12px;
}

.sg-chip {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
}

.sg-set-btn {
  min-height: 30px;
  padding: 0 14px;
  border-color: #18bd4f;
  border-radius: 8px;
  color: #18bd4f;
  font-size: 11px;
}

/* dialog */
.sg-dialog {
  width: 420px;
  max-width: 92vw;
  border-radius: 13px;
}

.sg-dialog-body {
  padding: 18px;
}

.sg-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sg-input {
  flex: 1;
}

.sg-separator {
  color: #666666;
  font-size: 12px;
}

.sg-error {
  margin-top: 10px;
  color: #d83d3d;
  font-size: 12px;
}

.sg-hint {
  margin-top: 10px;
  color: #888888;
  font-size: 11px;
}

/* =========================================================
   ASSESSMENT SUMMARY (page) + MODAL
========================================================= */
.assessment-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.assessment-summary {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 14px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
}

.assessment-summary-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
}

.assessment-summary-status--open {
  background: #e6f7ec;
  color: #1b7f3b;
}

.assessment-summary-status--closed {
  background: #fdecea;
  color: #c62828;
}

.assessment-summary-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.assessment-summary-label {
  color: #222222;
  font-weight: 600;
  min-width: 80px;
}

.assessment-summary-meta {
  color: #777777;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.assessment-dialog {
  width: 1100px;
  max-width: 95vw;
  max-height: 90vh;
  border-radius: 13px;
  display: flex;
  flex-direction: column;
}

.assessment-dialog-body {
  flex: 1;
  padding: 18px;
  overflow-y: auto;
}

.assessment-modal-grid {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 20px;
  align-items: start;
}

.assessment-modal-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.assessment-modal-right {
  position: sticky;
  top: 0;
}

.test-card--clickable {
  cursor: pointer;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.test-card--active {
  border-color: #18bd4f;
  box-shadow: 0 0 0 2px rgba(24, 189, 79, 0.15);
}

.preview-label {
  margin-bottom: 8px;
  color: #555555;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.preview-card {
  min-height: 320px;
  padding: 18px 20px;
  border: 1px solid #e0e0e0;
  border-top: 8px solid #18bd4f;
  border-radius: 10px;
  background: #ffffff;
}

.preview-event {
  color: #222222;
  font-size: 16px;
  font-weight: 700;
}

.preview-test {
  margin-top: 2px;
  font-size: 14px;
  color: #555;

}

.preview-separator {
  margin: 12px 0;
}

.preview-form-title {
  color: #222222;
  font-size: 14px;
  font-weight: 650;
}

.preview-form-desc {
  margin-top: 4px;
  color: #777777;
  font-size: 12px;
}

.preview-question {
  margin-top: 14px;
  padding: 10px 12px;
  border: 1px solid #eeeeee;
  border-radius: 8px;
}

.preview-question-text {
  color: #222222;
  font-size: 12px;
  font-weight: 600;
}

.preview-options {
  margin: 6px 0 0;
  padding-left: 18px;
  color: #555555;
  font-size: 12px;
}

.preview-answer-line {
  margin-top: 8px;
  padding-bottom: 4px;
  border-bottom: 1px dashed #cccccc;
  color: #aaaaaa;
  font-size: 11px;
}

.preview-choice-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 6px;
}

.preview-choice {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #555555;
  font-size: 12px;
}

.preview-grid-wrap {
  margin-top: 8px;
  overflow-x: auto;
}

.preview-grid {
  border-collapse: collapse;
  font-size: 12px;
  color: #555555;
}

.preview-grid th,
.preview-grid td {
  padding: 4px 12px;
  text-align: center;
}

.preview-grid th {
  font-weight: 600;
  color: #222222;
}

.preview-grid-row {
  text-align: left !important;
  color: #222222;
}

.preview-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 200px;
  color: #aaaaaa;
  font-size: 12px;
  text-align: center;
}

.preview-link {
  max-width: 100%;
  color: #18bd4f;
  word-break: break-all;
}

@media (max-width: 900px) {
  .assessment-modal-grid {
    grid-template-columns: 1fr;
  }

  .assessment-modal-right {
    position: static;
  }
}

.assessment-toggle-card {
  margin-bottom: 10px;
}

.copy-pre-btn {
  color: #555555;
  font-size: 11px;
}

.preview-section {
  margin-top: 16px;
}

.preview-block {
  margin-top: 14px;
}
</style>