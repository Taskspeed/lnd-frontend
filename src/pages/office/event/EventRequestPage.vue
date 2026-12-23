<template>
  <q-page class="event-page">
    <section class="page-header">
      <div>
        <h5>Event Requests</h5>
        <p>Request learning and development events for your office</p>
      </div>
      <q-btn unelevated no-caps color="green" icon="add" label="Request" @click="typeDialog = true" />
    </section>

    <q-card flat class="events-card">
      <div class="filter-section">
        <q-input
          v-model="search"
          outlined
          dense
          clearable
          placeholder="Search by activity title"
          class="search-input"
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>

        <div class="status-filters">
          <q-checkbox
            v-for="option in SOURCE_OPTIONS"
            :key="option"
            v-model="selectedSources"
            :val="option"
            :label="option"
            dense
            class="status-checkbox"
          />
        </div>

        <q-btn flat no-caps icon="filter_alt_off" label="Clear" class="clear-btn" @click="clearFilters" />
      </div>

      <q-table
        flat
        :rows="filteredRows"
        :columns="columns"
        :loading="loading"
        row-key="id"
        v-model:pagination="pagination"
        :rows-per-page-options="[1, 10, 20, 50, 100]"
        class="app-table events-table"
      >
        <template #body="props">
          <q-tr :props="props" class="event-row">
            <q-td v-for="col in props.cols" :key="col.name" :props="props">
              <q-badge
                v-if="col.name === 'status'"
                :color="statusColor(props.row.status)"
                :label="statusLabel(props.row.status)"
              />
              <q-btn
                v-else-if="col.name === 'action'"
                dense
                flat
                no-caps
                color="green"
                icon="visibility"
                label="View"
                @click="viewDetails(props.row)"
              >
                <q-tooltip>View request details &amp; follow-up</q-tooltip>
              </q-btn>
              <div v-else class="app-table-cell-title">{{ col.value }}</div>
            </q-td>
          </q-tr>
        </template>

        <template #no-data>
          <div class="app-table-empty">No event requests found.</div>
        </template>
      </q-table>
    </q-card>

    <!-- STEP 1: training source -->
    <q-dialog v-model="typeDialog">
      <q-card class="type-card">
        <div class="dialog-top-bar">
          <div>
            <div class="form-title">Select Training Source</div>
            <div class="form-subtitle">Choose how this event is being organized</div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" color="grey-7" />
        </div>

        <q-card-section class="q-pt-none q-pa-lg">
          <div class="row q-col-gutter-md">
            <div v-for="option in SOURCE_OPTIONS" :key="option" class="col-12 col-sm-6">
              <div class="source-option" @click="openForm(option)">
                <div class="source-icon-wrap">
                  <q-icon :name="option === 'External' ? 'public' : 'business'" size="24px" />
                </div>
                <div class="source-title">{{ option }}</div>
                <div class="source-desc">
                  {{
                    option === 'External'
                      ? 'Training/Seminar/Orientation through Concerned Offices'
                      : 'Training/Seminar/Orientation conducted by Concerned Offices'
                  }}
                </div>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { defineComponent, computed, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useOfficeEventRequestStore } from "src/stores/office/event/eventRequestStore";

const SOURCE_OPTIONS = ["External", "In-house"];

const COLUMNS = [
  { name: "title", label: "Activity Title", field: "title", align: "left" },
  { name: "dateTime", label: "Date/Time", field: "dateTime", align: "left" },
  { name: "venue", label: "Venue", field: "venue", align: "left" },
  { name: "source", label: "Training Source", field: "source", align: "left" },
  { name: "status", label: "Status", field: "status", align: "left" },
  { name: "action", label: "Action", field: "id", align: "left" },
];

const formatSourceLabel = (source) => {
  const normalized = (source || "").toLowerCase().trim();
  if (normalized === "in-house" || normalized === "inhouse") return "In-house";
  if (normalized === "external") return "External";
  return source || "—";
};

const formatSqlTime = (timeStr) => {
  if (!timeStr) return "";
  const match = String(timeStr).match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  const hourNum = parseInt(match[1], 10);
  const minute = match[2];
  const period = hourNum >= 12 ? "PM" : "AM";
  const hour12 = hourNum % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
};

const formatEventSchedules = (schedules, fallbackDate) => {
  if (!Array.isArray(schedules) || !schedules.length) {
    return fallbackDate || "—";
  }

  return schedules
    .map((s) => {
      const date = s.schedule_date || "";
      const timeIn = formatSqlTime(s.time_in);
      const timeOut = formatSqlTime(s.time_out);
      const timeRange = [timeIn, timeOut].filter(Boolean).join(" - ");
      if (date && timeRange) return `${date} (${timeRange})`;
      return date || timeRange;
    })
    .filter(Boolean)
    .join(", ");
};

const normalizeStatus = (status) => {
  const normalized = (status || "").toLowerCase().trim();
  if (normalized === "approved" || normalized === "approve") return "approved";
  if (normalized === "disapproved" || normalized === "disapprove") return "disapproved";
  return "pending";
};

const statusLabel = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "Approved";
  if (normalized === "disapproved") return "Disapproved";
  return "Pending";
};

const statusColor = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === "approved") return "green";
  if (normalized === "disapproved") return "red";
  return "orange";
};

export default defineComponent({
  name: "EventRequestsPage",

  setup() {
    const router = useRouter();
    const eventRequestStore = useOfficeEventRequestStore();

    const loading = computed(() => eventRequestStore.loading);

    const rows = computed(() =>
      (eventRequestStore.officRequesteEvents || []).map((item) => ({
        ...item,
        title: item.title || "—",
        venue: item.venue || "—",
        source: formatSourceLabel(item.training_source),
        dateTime: formatEventSchedules(item.event_schedule_request, item.date),
        status: normalizeStatus(item.status),
        files: item.files || {},
        followUp: item.followUp || {},
      }))
    );

    onMounted(() => {
      eventRequestStore.fetchOfficeEventRequests();
    });

    const search = ref("");
    const selectedSources = ref([]);
    const pagination = ref({ page: 1, rowsPerPage: 10 });

    const filteredRows = computed(() => {
      const keyword = (search.value || "").trim().toLowerCase();
      return rows.value.filter(
        (row) =>
          row.title.toLowerCase().includes(keyword) &&
          (!selectedSources.value.length || selectedSources.value.includes(row.source))
      );
    });

    watch([search, selectedSources], () => {
      pagination.value.page = 1;
    });

    function clearFilters() {
      search.value = "";
      selectedSources.value = [];
    }

    const typeDialog = ref(false);

    function openForm(source) {
      typeDialog.value = false;
      router.push({
        name: "office-event-requests/create",
        query: { source },
      });
    }

    function viewDetails(row) {
      sessionStorage.setItem("selected_event_request", JSON.stringify(row));
      router.push({
        name: "office-event-requests-details",
        query: { id: row.id },
      });
    }

    return {
      columns: COLUMNS,
      SOURCE_OPTIONS,
      statusLabel,
      statusColor,
      loading,
      search,
      selectedSources,
      pagination,
      filteredRows,
      clearFilters,
      typeDialog,
      openForm,
      viewDetails,
    };
  },
});
</script>

<style scoped>
.event-page {
  min-height: 100%;
  padding: 20px;
  color: #19354a;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.page-header h5 {
  margin: 5px 0 3px;
  font-size: 18px;
  font-weight: 750;
}

.page-header p {
  margin: 0;
  color: #718089;
  font-size: 12px;
}

.events-card {
  overflow: hidden;
  border-radius: 13px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(30, 70, 42, 0.055);
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 20px;
  border-bottom: 1px solid #edf1ef;
  background: #fcfdfc;
}

.search-input {
  flex: 1;
  max-width: 380px;
}

.search-input :deep(.q-field__control) {
  min-height: 38px;
  border-radius: 8px;
}

.search-input :deep(.q-field__native) {
  font-size: 11px;
}

.search-input :deep(.q-field__prepend) {
  color: #809097;
}

.clear-btn {
  color: #6f8087;
  font-size: 10px;
}

.status-filters {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.status-checkbox :deep(.q-checkbox__label) {
  color: #425b68;
  font-size: 11px;
}

/* Dialogs */
.type-card {
  width: 100%;
  max-width: 520px;
  border-radius: 14px;
  overflow: hidden;
}

.dialog-top-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 20px 24px 14px;
}

.source-option {
  height: 100%;
  padding: 20px 16px;
  border: 1px solid #e2e8e5;
  border-radius: 12px;
  background: #fcfdfc;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.source-option:hover {
  border-color: #21ba45;
  background: #f4fbf6;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(33, 186, 69, 0.08);
}

.source-icon-wrap {
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e9f6ec;
  color: #21ba45;
}

.source-title {
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
}

.source-desc {
  font-size: 11.5px;
  color: #6b7c85;
  line-height: 1.4;
}

.form-title {
  font-size: 15px;
  font-weight: 700;
  color: #19354a;
  line-height: 1.25;
}

.form-subtitle {
  font-size: 11.5px;
  color: #6f8087;
  margin-top: 2px;
}

@media (max-width: 900px) {
  .filter-section {
    flex-wrap: wrap;
  }

  .search-input {
    max-width: none;
    width: 100%;
    flex-basis: 100%;
  }
}

@media (max-width: 650px) {
  .event-page {
    padding: 14px;
  }

  .page-header {
    align-items: flex-start;
    gap: 15px;
    flex-direction: column;
  }
}
</style>