<!-- src/components/assessment/AssessmentResultModal.vue -->
<template>
  <q-dialog v-model="show" @hide="onHide">
    <q-card class="result-dialog">
      <!-- HEADER -->
      <q-card-section class="dialog-header">
        <div>
          <div class="dialog-title">{{ assessment?.title }}</div>
          <div class="dialog-subtitle">
           Passing score: {{ passingScoreLabel }}  - Total points: {{ totalPointsLabel }}
          </div>
        </div>
        <q-btn flat round dense icon="close" v-close-popup />
      </q-card-section>

      <q-separator />

      <q-card-section class="result-body">
        <q-banner v-if="errorMessage" dense rounded class="bg-red-2 text-red-9 q-mb-md">
          {{ errorMessage }}
        </q-banner>

        <!-- ===================================================
             CARDS (taas)
        ==================================================== -->
        <section class="result-stats">
          <div class="stat-card">
            <div class="stat-icon tone-blue"><q-icon name="groups" size="22px" /></div>
            <div>
              <div class="stat-value">
                <q-skeleton v-if="store.loadingSummary" type="text" width="36px" />
                <template v-else>{{ summary.total_number_of_participant ?? 0 }}</template>
              </div>
              <div class="stat-label">Total participants</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon tone-green"><q-icon name="task_alt" size="22px" /></div>
            <div>
              <div class="stat-value">
                <q-skeleton v-if="store.loadingSummary" type="text" width="36px" />
                <template v-else>{{ summary.total_number_of_submit_assessment ?? 0 }}</template>
              </div>
              <div class="stat-label">Submitted</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon tone-amber"><q-icon name="hourglass_empty" size="22px" /></div>
            <div>
              <div class="stat-value">
                <q-skeleton v-if="store.loadingSummary" type="text" width="36px" />
                <template v-else>{{ summary.total_number_of_pending_assessment ?? 0 }}</template>
              </div>
              <div class="stat-label">Not yet submitted</div>
            </div>
          </div>
        </section>

        <!-- ===================================================
             LEFT: PIE CHART | RIGHT: EMPLOYEE LIST
        ==================================================== -->
        <div class="result-layout">
          <!-- LEFT -->
          <q-card flat bordered class="panel chart-panel">
            <div class="panel-title">Passed  &  Failed</div>
            <div class="panel-sub">Based on submitted assessments</div>

            <div v-if="store.loadingSummary" class="chart-state">
              <q-spinner size="28px" color="grey-6" />
            </div>

            <template v-else>
              <div ref="pieWrapRef" class="pie-wrap">
                <svg class="pie" viewBox="0 0 42 42">
                  <!-- Walang submissions: gray na bilog -->
                  <circle v-if="!gradedTotal" cx="21" cy="21" r="21" fill="#e9eef2" />

                  <template v-else>
                    <!-- PASSED slice -->
                    <circle
                      v-if="passed > 0"
                      class="pie-slice"
                      :class="{ 'is-dim': hoveredSlice && hoveredSlice !== 'passed' }"
                      cx="21"
                      cy="21"
                      r="10.5"
                      fill="none"
                      stroke="#18b64d"
                      stroke-width="21"
                      pathLength="100"
                      :stroke-dasharray="`${passedExact} ${100 - passedExact}`"
                      stroke-dashoffset="0"
                      transform="rotate(-90 21 21)"
                      @mouseenter="hoveredSlice = 'passed'"
                      @mousemove="onPieMove"
                      @mouseleave="hoveredSlice = null"
                    />

                    <!-- FAILED slice -->
                    <circle
                      v-if="failed > 0"
                      class="pie-slice"
                      :class="{ 'is-dim': hoveredSlice && hoveredSlice !== 'failed' }"
                      cx="21"
                      cy="21"
                      r="10.5"
                      fill="none"
                      stroke="#e05353"
                      stroke-width="21"
                      pathLength="100"
                      :stroke-dasharray="`${failedExact} ${100 - failedExact}`"
                      :stroke-dashoffset="-passedExact"
                      transform="rotate(-90 21 21)"
                      @mouseenter="hoveredSlice = 'failed'"
                      @mousemove="onPieMove"
                      @mouseleave="hoveredSlice = null"
                    />
                  </template>
                </svg>

                <!-- TOOLTIP (sumusunod sa cursor) -->
                <div
                  v-if="hoveredSlice"
                  class="pie-tooltip"
                  :style="{ left: tooltip.x + 'px', top: tooltip.y + 'px' }"
                >
                  <span class="legend-dot" :class="hoveredSlice === 'passed' ? 'dot-passed' : 'dot-failed'"></span>
                  <strong>{{ hoveredSlice === "passed" ? "Passed" : "Failed" }}:</strong>
                  {{ hoveredSlice === "passed" ? passed : failed }}
                  ({{ hoveredSlice === "passed" ? passedPercent : failedPercent }}%)
                </div>
              </div>

              <div v-if="!gradedTotal" class="pie-empty">No submissions yet.</div>

              <div class="legend">
                <div class="legend-item">
                  <span class="legend-dot dot-passed"></span>
                  <span class="legend-label">Passed</span>
                  <span class="legend-value">{{ passed }} ({{ passedPercent }}%)</span>
                </div>
                <div class="legend-item">
                  <span class="legend-dot dot-failed"></span>
                  <span class="legend-label">Failed</span>
                  <span class="legend-value">{{ failed }} ({{ failedPercent }}%)</span>
                </div>
              </div>
            </template>
          </q-card>

          <!-- RIGHT -->
          <q-card flat bordered class="panel list-panel">
           <div class="list-head">
  <div>
    <div class="panel-title">Employee scores</div>
    <div class="panel-sub">Submitted first, highest score on top</div>
  </div>
</div>

<!-- SEARCH + FILTERS (magkakapantay) -->
<div class="list-filters">
  <q-input
    v-model="search"
    label="Search name"
    dense
    outlined
    clearable
    class="filter-field"
    @update:model-value="onSearchInput"
  >
    <template #prepend><q-icon name="search" /></template>
  </q-input>

  <q-select
    v-model="statusFilter"
    :options="statusOptions"
    label="Submission"
    dense
    outlined
    emit-value
    map-options
    class="filter-field"
    @update:model-value="onStatusChange"
  />

  <q-select
    v-model="resultFilter"
    :options="resultOptions"
    label="Result"
    dense
    outlined
    emit-value
    map-options
    :disable="statusFilter === false"
    class="filter-field"
    @update:model-value="onFilterChange"
  />

  <q-btn
    v-if="hasActiveFilters"
    flat
    dense
    no-caps
    color="grey-7"
    icon="filter_alt_off"
    label="Clear"
    class="filter-clear"
    @click="clearFilters"
  />
</div>

            <q-table flat :rows="store.employees" :columns="columns" row-key="nominated_employee_id"
              v-model:pagination="pagination" :loading="store.loadingList" :rows-per-page-options="[10, 20, 50]"
              no-data-label="No scores found." class="score-table" @request="onRequest">
              <!-- SCORE -->
              <template #body-cell-total_score="props">
                <q-td :props="props">
                  <template v-if="props.row.submission_status">
                    <strong>{{ props.row.total_score }}</strong>
                    <span class="score-of"> / {{ totalPointsLabel }}</span>
                  </template>
                  <span v-else class="score-of">—</span>
                </q-td>
              </template>

              <!-- RESULT -->
              <template #body-cell-passed="props">
                <q-td :props="props">
                  <span v-if="!props.row.submission_status" class="badge-result is-pending">
                    Not yet submitted
                  </span>
                  <span v-else class="badge-result" :class="props.row.passed ? 'is-passed' : 'is-failed'">
                    {{ props.row.passed ? "Passed" : "Failed" }}
                  </span>
                </q-td>
              </template>
            </q-table>
          </q-card>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script>
import { defineComponent, computed, ref, watch } from "vue";
import { useAssessmentResultStore } from "src/stores/event/assessment/assessmentResultStore";

export default defineComponent({
  name: "AssessmentResultModal",

  props: {
    modelValue: { type: Boolean, default: false },
    // { assessmentId, title, passing_score, ... } galing sa assessment item
    assessment: { type: Object, default: null },
  },

  emits: ["update:modelValue"],

  setup(props, { emit }) {
    const store = useAssessmentResultStore();

    const show = computed({
      get: () => props.modelValue,
      set: (value) => emit("update:modelValue", value),
    });

    const assessmentId = computed(() => props.assessment?.assessmentId);
    const errorMessage = ref("");

    // ------------------------------------------------------------
    // Header labels
    // ------------------------------------------------------------
    const passingScoreLabel = computed(
      () => store.info.passing_score ?? props.assessment?.passing_score ?? "—"
    );
    const totalPointsLabel = computed(() => store.info.total_points ?? "—");

    // ------------------------------------------------------------
    // Cards + pie chart
    // ------------------------------------------------------------
    const summary = computed(() => store.summary || {});
    const passed = computed(() => summary.value.total_number_of_passed ?? 0);
    const failed = computed(() => summary.value.total_number_of_failed ?? 0);
    const gradedTotal = computed(() => passed.value + failed.value);

    const passedPercent = computed(() =>
      gradedTotal.value ? Math.round((passed.value / gradedTotal.value) * 100) : 0
    );
    const failedPercent = computed(() => (gradedTotal.value ? 100 - passedPercent.value : 0));

    // Exact (hindi rounded) na percent para sa laki ng slice
    const passedExact = computed(() =>
      gradedTotal.value ? (passed.value / gradedTotal.value) * 100 : 0
    );
    const failedExact = computed(() => (gradedTotal.value ? 100 - passedExact.value : 0));

    // ------------------------------------------------------------
    // Pie hover tooltip
    // ------------------------------------------------------------
    const pieWrapRef = ref(null);
    const hoveredSlice = ref(null); // 'passed' | 'failed' | null
    const tooltip = ref({ x: 0, y: 0 });

    function onPieMove(event) {
      const rect = pieWrapRef.value?.getBoundingClientRect();
      if (!rect) return;

      // Posisyon ng cursor relative sa pie-wrap, may konting offset para hindi matakpan
      tooltip.value = {
        x: event.clientX - rect.left + 14,
        y: event.clientY - rect.top + 14,
      };
    }

    // ------------------------------------------------------------
    // Employee list (server-side search + filters + pagination)
    // ------------------------------------------------------------
    const search = ref("");
    const statusFilter = ref(null); // null = lahat, true = submitted, false = hindi pa
    const resultFilter = ref(null); // null = lahat, 'passed', 'failed'
    const pagination = ref({ page: 1, rowsPerPage: 10, rowsNumber: 0 });

    const statusOptions = [
      { label: "All", value: null },
      { label: "Submitted", value: true },
      { label: "Not yet submitted", value: false },
    ];

    const resultOptions = [
      { label: "All", value: null },
      { label: "Passed", value: "passed" },
      { label: "Failed", value: "failed" },
    ];

    const hasActiveFilters = computed(
      () => statusFilter.value !== null || resultFilter.value !== null
    );

    const columns = [
      { name: "full_name", label: "Name", field: "full_name", align: "left" },
      { name: "total_score", label: "Score", field: "total_score", align: "center" },
      { name: "passed", label: "Result", field: "passed", align: "center" },
    ];

    async function loadSummary() {
      const result = await store.fetchSummary(assessmentId.value);
      if (!result.success) errorMessage.value = result.message || "Failed to load summary.";
    }

    async function loadEmployees() {
      const params = {
        page: pagination.value.page,
        per_page: pagination.value.rowsPerPage,
        search: search.value?.trim() || undefined,
        // false ay valid na value, kaya hindi pwedeng gamitin ang || dito
        submission_status: statusFilter.value ?? undefined,
        result: resultFilter.value ?? undefined,
      };

      const result = await store.fetchEmployeeScores(assessmentId.value, params);

      if (result.stale) return;

      if (result.success) {
        pagination.value.rowsNumber = store.total;
      } else {
        errorMessage.value = result.message || "Failed to load scores.";
      }
    }

    function onRequest({ pagination: p }) {
      const rowsChanged = p.rowsPerPage !== pagination.value.rowsPerPage;
      pagination.value.page = rowsChanged ? 1 : p.page;
      pagination.value.rowsPerPage = p.rowsPerPage;
      loadEmployees();
    }

    let searchTimer = null;
    function onSearchInput() {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        pagination.value.page = 1;
        loadEmployees();
      }, 400);
    }

    function onFilterChange() {
      pagination.value.page = 1;
      loadEmployees();
    }

    // Kapag "Not yet submitted", wala pang result, kaya i-reset ang Passed/Failed filter
    function onStatusChange(value) {
      if (value === false) resultFilter.value = null;
      onFilterChange();
    }

    function clearFilters() {
      statusFilter.value = null;
      resultFilter.value = null;
      onFilterChange();
    }

    // ------------------------------------------------------------
    // Open / close
    // ------------------------------------------------------------
    function onOpen() {
      if (!assessmentId.value) return;

      search.value = "";
      statusFilter.value = null;
      resultFilter.value = null;
      hoveredSlice.value = null;
      pagination.value = { page: 1, rowsPerPage: 10, rowsNumber: 0 };
      errorMessage.value = "";
      store.reset();

      loadSummary();
      loadEmployees();
    }

    function onHide() {
      clearTimeout(searchTimer);
      hoveredSlice.value = null;
      store.reset();
    }

    watch(
      () => props.modelValue,
      (open) => {
        if (open) onOpen();
      }
    );

    return {
      store,
      show,
      errorMessage,
      passingScoreLabel,
      totalPointsLabel,
      summary,
      passed,
      failed,
      gradedTotal,
      passedPercent,
      failedPercent,
      passedExact,
      failedExact,
      pieWrapRef,
      hoveredSlice,
      tooltip,
      onPieMove,
      search,
      statusFilter,
      resultFilter,
      statusOptions,
      resultOptions,
      hasActiveFilters,
      pagination,
      columns,
      onRequest,
      onSearchInput,
      onFilterChange,
      onStatusChange,
      clearFilters,
      onHide,
    };
  },
});
</script>

<style scoped>
/* =========================================================
   DIALOG
========================================================= */
.result-dialog {
  width: 1100px;
  max-width: 95vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  border-radius: 14px;
}

.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
}

.dialog-title {
  color: #19354a;
  font-size: 16px;
  font-weight: 750;
}

.dialog-subtitle {
  margin-top: 2px;
  color: #839097;
  font-size: 11.5px;
}

.result-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 18px 20px;
}

/* =========================================================
   CARDS
========================================================= */
.result-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid #e3eaf0;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(25, 53, 74, 0.04);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 44px;
  height: 44px;
  border-radius: 12px;
}

.tone-blue {
  color: #2b6cb0;
  background: #e7f0fb;
}

.tone-green {
  color: #087c42;
  background: #e1f7e7;
}

.tone-amber {
  color: #b7791f;
  background: #fdf3dc;
}

.stat-value {
  min-height: 24px;
  color: #19354a;
  font-size: 22px;
  font-weight: 750;
  line-height: 1.1;
}

.stat-label {
  margin-top: 3px;
  color: #718089;
  font-size: 11.5px;
}

/* =========================================================
   LAYOUT: LEFT CHART | RIGHT LIST
========================================================= */
.result-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.panel {
  padding: 16px;
  border: 1px solid #e3eaf0;
  border-radius: 12px;
  background: #ffffff;
}

.panel-title {
  color: #19354a;
  font-size: 14px;
  font-weight: 750;
}

.panel-sub {
  margin-top: 2px;
  color: #8a989e;
  font-size: 11.5px;
}

/* =========================================================
   PIE CHART
========================================================= */
.chart-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
}

.pie-wrap {
  position: relative; /* para sa tooltip positioning */
  display: flex;
  justify-content: center;
  margin: 18px 0 12px;
}

.pie {
  width: 170px;
  height: 170px;
  overflow: hidden;
  border-radius: 50%;
  filter: drop-shadow(0 2px 6px rgba(25, 53, 74, 0.15));
}

.pie-slice {
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.pie-slice.is-dim {
  opacity: 0.55;
}

.pie-tooltip {
  position: absolute;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  background: #19354a;
  color: #ffffff;
  font-size: 11.5px;
  white-space: nowrap;
  pointer-events: none; /* para hindi maapektuhan ang hover sa slice */
  box-shadow: 0 4px 14px rgba(25, 53, 74, 0.25);
}

.pie-empty {
  margin-bottom: 8px;
  color: #aab5bb;
  font-size: 12px;
  text-align: center;
}

.legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid #edf1ef;
  border-radius: 9px;
  font-size: 12px;
}

.legend-dot {
  flex: 0 0 auto;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot-passed {
  background: #18b64d;
}

.dot-failed {
  background: #e05353;
}

.legend-label {
  flex: 1;
  color: #425b68;
  font-weight: 600;
}

.legend-value {
  color: #19354a;
  font-weight: 700;
}

/* =========================================================
   EMPLOYEE LIST
========================================================= */
.list-head {
  margin-bottom: 10px;
}

.list-search {
  width: 240px;
  max-width: 100%;
}

.list-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 10px;
}
.filter-field {
  flex: 1 1 0;
  min-width: 0;
}

.filter-clear {
  flex: 0 0 auto;
}
.filter-select {
  width: 200px;
  max-width: 100%;
}

.score-table {
  box-shadow: none;
}

.score-table :deep(thead tr) {
  background: #f6f9fb;
}

.score-table :deep(thead th) {
  color: #587080;
  font-size: 10px;
  font-weight: 750;
  letter-spacing: 0.45px;
  text-transform: uppercase;
}

.score-table :deep(tbody td) {
  height: 48px;
  color: #344b5a;
  font-size: 12px;
}

.score-of {
  color: #8a989e;
}

.badge-result {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 10.5px;
  font-weight: 700;
}

.badge-result.is-passed {
  color: #087c42;
  background: #e1f7e7;
}

.badge-result.is-failed {
  color: #c73f3f;
  background: #fbe9e9;
}

.badge-result.is-pending {
  color: #b7791f;
  background: #fdf3dc;
}

/* =========================================================
   RESPONSIVE
========================================================= */
@media (max-width: 900px) {
  .result-layout {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .result-stats {
    grid-template-columns: minmax(0, 1fr);
  }

  .filter-field {
    flex: 1 1 100%;
  }
}

</style>