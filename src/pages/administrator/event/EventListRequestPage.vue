<template>
  <q-page class="event-page">
    <section class="page-header">
      <h5>Event Requests</h5>
      <p>Review event requests from offices</p>
    </section>

    <q-card flat class="events-card">
      <div class="filter-section">
        <q-input v-model="search" outlined dense clearable placeholder="Search by office or activity title"
          class="search-input">
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>

        <q-checkbox v-for="(color, status) in STATUS_COLORS" :key="status" v-model="selectedStatuses"
          :val="status" :label="status" dense />

        <q-btn flat no-caps icon="filter_alt_off" label="Clear" @click="clearFilters" />
      </div>

      <q-table flat :rows="filteredRows" :columns="columns" :loading="loading" row-key="id"
        class="app-table events-table">
        <template #body="props">
          <q-tr :props="props" class="event-row">
            <q-td v-for="col in props.cols" :key="col.name" :props="props">
              <q-badge v-if="col.name === 'status'" :color="STATUS_COLORS[props.row.status]"
                :label="props.row.status" />
              <q-btn v-else-if="col.name === 'action'" dense flat color="green" icon="visibility"
                :to="{ name: 'event-requests/details', query: { id: props.row.id } }">
                <q-tooltip>View</q-tooltip>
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
  </q-page>
</template>

<script>
import { defineComponent, computed, onMounted, ref } from "vue";
import { useQuasar } from "quasar";
import { useAdminEventRequestStore } from "src/stores/administrator/event/eventRequestStore";
import {
  STATUS_COLORS,
  formatSource,
  formatStatus,
  formatSchedules,
} from "src/utils/eventRequestFormat";

const COLUMNS = [
  { name: "office", label: "Office", field: "office", align: "left" },
  { name: "title", label: "Activity Title", field: "title", align: "left" },
  { name: "date", label: "Date", field: "date", align: "left" },
  { name: "venue", label: "Venue", field: "venue", align: "left" },
  { name: "source", label: "Training Source", field: "source", align: "left" },
  { name: "status", label: "Status", field: "status", align: "left" },
  { name: "action", label: "Action", field: "id", align: "left" },
];

export default defineComponent({
  name: "AdminEventRequestPage",

  setup() {
    const $q = useQuasar();
    const eventRequestStore = useAdminEventRequestStore();

    const search = ref("");
    const selectedStatuses = ref([]);
    const loading = computed(() => eventRequestStore.loading);

    const rows = computed(() =>
      eventRequestStore.eventRequests.map((item) => ({
        ...item,
        office: item.office_name || "—",
        title: item.title || "—",
        date: formatSchedules(item.event_schedule_request, item.date),
        venue: item.venue || "—",
        source: formatSource(item.training_source),
        status: formatStatus(item.status),
      }))
    );

    const filteredRows = computed(() => {
      const keyword = (search.value || "").trim().toLowerCase();
      return rows.value.filter(
        (row) =>
          `${row.office} ${row.title}`.toLowerCase().includes(keyword) &&
          (!selectedStatuses.value.length || selectedStatuses.value.includes(row.status))
      );
    });

    function clearFilters() {
      search.value = "";
      selectedStatuses.value = [];
    }

    onMounted(async () => {
      const result = await eventRequestStore.fetchEventRequests();
      if (!result.success) {
        $q.notify({ type: "negative", message: result.message, position: "top-right" });
      }
    });

    return {
      columns: COLUMNS,
      STATUS_COLORS,
      search,
      selectedStatuses,
      loading,
      filteredRows,
      clearFilters,
    };
  },
});
</script>

<style scoped>
.event-page {
  padding: 20px;
  color: #19354a;
}

.page-header {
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
}

.filter-section {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 13px 20px;
  border-bottom: 1px solid #edf1ef;
  font-size: 11px;
}

.search-input {
  flex: 1;
  min-width: 220px;
  max-width: 380px;
}
</style>