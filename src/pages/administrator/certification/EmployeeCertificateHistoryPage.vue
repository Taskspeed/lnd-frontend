<template>
    <q-page class="employee-view-page">
        <!-- PAGE HEADER -->
        <section class="page-header">
            <div class="page-heading">
                <div class="page-heading-copy">
                    <div class="page-eyebrow">
                        <q-icon name="badge" />
                        Employee profile
                    </div>
                    <h5>{{ employee?.name || "Employee" }}</h5>
                    <p>Employee details and training history.</p>
                </div>

                <q-btn flat dense no-caps icon="arrow_back" label="Back to Certificates" class="back-btn"
                    @click="goBack" />
            </div>
        </section>

        <!-- LOADING / ERROR -->
        <LoadingState v-if="store.loading && !employee" message="Loading employee..." full-page />
        <div v-else-if="store.error && !employee" class="error-state">{{ store.error }}</div>

        <div v-else-if="employee" class="details-col">
            <!-- EMPLOYEE DETAILS -->
            <q-card flat bordered class="detail-card">
                <div class="section-head">
                    <q-icon name="person" class="section-icon" />
                    <div class="section-title">Employee Details</div>
                </div>

                <div class="detail-body personal-layout">
                    <div class="photo-col">
                        <div class="photo-frame">
                            <q-spinner v-if="photoLoading" color="green" size="30px" />
                            <img v-else-if="photoSrc && !photoFailed" :src="photoSrc" :alt="employee.name"
                                @error="photoFailed = true" />
                            <span v-else class="photo-initials">{{ initials }}</span>
                        </div>

                        <div class="pill-row">
                            <span v-if="employee.status" class="pill pill-type">{{ employee.status }}</span>
                        </div>
                    </div>

                    <div class="detail-grid">
                        <div class="detail-item detail-item-wide">
                            <span class="detail-label">Full name</span>
                            <span class="detail-value">{{ show(employee.name) }}</span>
                        </div>
                        <div class="detail-item detail-item-wide">
                            <span class="detail-label">Position</span>
                            <span class="detail-value">{{ show(employee.position) }}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Control No.</span>
                            <span class="detail-value">{{ show(employee.ControlNo) }}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Status</span>
                            <span class="detail-value">{{ show(employee.status) }}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Salary grade</span>
                            <span class="detail-value">{{ show(employee.sg) }}</span>
                        </div>
                        <div class="detail-item">
                            <span class="detail-label">Level</span>
                            <span class="detail-value">{{ show(employee.level) }}</span>
                        </div>
                    </div>
                </div>
            </q-card>

            <!-- TRAINING -->
            <q-card flat bordered class="detail-card">
                <div class="section-head">
                    <q-icon name="event_note" class="section-icon" />
                    <div class="section-title">Training</div>
                </div>

                <div class="detail-body">
                    <!-- STATS -->
                    <div class="stat-grid">
                        <div v-for="stat in trainingStats" :key="stat.label" class="stat-card">
                            <div class="stat-icon" :class="stat.tone">
                                <q-icon :name="stat.icon" size="22px" />
                            </div>
                            <div>
                                <div class="stat-value">{{ stat.value }}</div>
                                <div class="stat-label">{{ stat.label }}</div>
                            </div>
                        </div>
                    </div>

                    <div class="bio-label history-label">Training History</div>

                    <div v-if="store.trainingError" class="history-error">
                        {{ store.trainingError }}
                    </div>

                    <div class="history-wrapper">
                        <q-table flat :rows="trainingRows" :columns="trainingColumns" row-key="schedule_id"
                            v-model:pagination="trainingPagination" :loading="store.trainingLoading"
                            :rows-per-page-options="[5, 10, 15, 20]" class="history-table"
                            @request="onTrainingRequest">
                            <template #body-cell-type_name="props">
                                <q-td :props="props">
                                    <span class="type-badge"
                                        :class="`type-${String(props.row.type_name).toLowerCase()}`">
                                        {{ props.row.type_name }}
                                    </span>
                                </q-td>
                            </template>

                            <template #no-data>
                                <div class="bio-empty history-empty">No training history yet.</div>
                            </template>
                        </q-table>
                    </div>
                </div>
            </q-card>
        </div>
    </q-page>
</template>
<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import LoadingState from "src/components/LoadingStatePage.vue";
import { useCertificationStore } from "src/stores/administrator/certification/certificateStore";
import { useEmployeeImage } from "src/composables/useEmployeeImage";

const route = useRoute();
const router = useRouter();
const store = useCertificationStore();

const employee = computed(() => store.employee);
const photoFailed = ref(false);

// dapat nandito bago ang watch (immediate ang watch)
const trainingPagination = ref({ page: 1, rowsPerPage: 5, rowsNumber: 0 });

/* ---------------------------------------------------------
   PHOTO (isang beses lang dapat i-declare)
--------------------------------------------------------- */
const photoUrl = computed(() => {
    if (employee.value?.photo_url) return employee.value.photo_url;

    const row = store.list.find((r) => r.ControlNo === employee.value?.ControlNo);
    return row?.photo_url || null;
});

const { src: photoSrc, loading: photoLoading } = useEmployeeImage(() => photoUrl.value);

/* ---------------------------------------------------------
   LOAD
--------------------------------------------------------- */
watch(
    () => route.params.control_no,
    async (controlNo) => {
        if (!controlNo) return;
        photoFailed.value = false;
        store.clearEmployeeProfile();

        // sabay na kinukuha ang profile at ang training
        await Promise.all([store.viewEmployee(controlNo), loadTraining(1)]);
    },
    { immediate: true }
);

onBeforeUnmount(() => store.clearEmployeeProfile());

function goBack() {
    router.back();
}

/* ---------------------------------------------------------
   TRAINING (server-side pagination)
--------------------------------------------------------- */
const trainingRows = computed(() => store.trainingEvents?.data || []);

async function loadTraining(page = 1, perPage = trainingPagination.value.rowsPerPage) {
    const result = await store.fetchEmployeeTraining(route.params.control_no, page, perPage);
    if (!result.success) return;

    const events = store.trainingEvents || {};
    trainingPagination.value = {
        page: events.current_page ?? page,
        rowsPerPage: Number(events.per_page) || perPage,
        rowsNumber: events.total ?? 0,
    };
}

function onTrainingRequest({ pagination }) {
    // kapag nagpalit ng rows per page, bumalik sa page 1
    const perPageChanged = pagination.rowsPerPage !== trainingPagination.value.rowsPerPage;
    return loadTraining(perPageChanged ? 1 : pagination.page, pagination.rowsPerPage);
}

const trainingColumns = [
    { name: "title_name", label: "Title", field: "title_name", align: "left" },
    { name: "type_name", label: "Type", field: "type_name", align: "left" },
    { name: "date_range", label: "Date", field: "date_range", align: "left" },
    { name: "venue_name", label: "Venue", field: "venue_name", align: "left" },
    {
        name: "days",
        label: "Days",
        field: "days",
        align: "center",
        format: (val) => (val === null || val === undefined ? "—" : val),
    },
];

const typeMeta = {
    Training: { icon: "model_training", tone: "tone-green" },
    Seminar: { icon: "co_present", tone: "tone-amber" },
    Event: { icon: "event_note", tone: "tone-blue" },
};

// "Events" + isang card kada type na nasa by_type
const trainingStats = computed(() => {
    const stats = store.trainingStats || {};

    const cards = [
        { label: "Events", value: stats.total_events ?? 0, icon: "event", tone: "tone-blue" },
    ];

    Object.entries(stats.by_type || {}).forEach(([type, count]) => {
        const meta = typeMeta[type] || { icon: "label", tone: "tone-purple" };
        cards.push({ label: `${type}s`, value: count, icon: meta.icon, tone: meta.tone });
    });

    return cards;
});

/* ---------------------------------------------------------
   DISPLAY HELPERS
--------------------------------------------------------- */
const show = (value) => (value === null || value === undefined || value === "" ? "—" : value);

// "CLIFORD M. MILLAN" -> "CM" (una at huling salita)
const initials = computed(() => {
    const parts = (employee.value?.name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    const first = parts[0][0] || "";
    const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
    return (first + last).toUpperCase();
});
</script>

<style scoped>
.employee-view-page {
    min-height: 100%;
    padding: 20px;
    color: #19354a;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

/* HEADER */
.page-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 22px 26px;
    border: 1px solid #e3eaf0;
    border-radius: 16px;
    background: linear-gradient(115deg, #ffffff 0%, #f5f9fc 100%);
    box-shadow: 0 5px 18px rgba(25, 53, 74, 0.045);
}

.page-heading-copy {
    min-width: 0;
}

.page-eyebrow {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #16a84a;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.8px;
    text-transform: uppercase;
}

.page-heading h5 {
    margin: 6px 0 5px;
    color: #19354a;
    font-size: 23px;
    font-weight: 750;
    line-height: 1.25;
}

.page-heading p {
    margin: 0;
    color: #718089;
    font-size: 13px;
}

.back-btn {
    flex: 0 0 auto;
    min-height: 38px;
    padding: 0 12px;
    border: 1px solid #dfe7ed;
    border-radius: 9px;
    background: #ffffff;
    color: #31546b;
    font-size: 12px;
    font-weight: 650;
    transition: background-color 0.15s ease, border-color 0.15s ease;
}

.back-btn:hover {
    border-color: #bfd2e1;
    background: #f4f8fb;
}

.error-state {
    padding: 20px;
    border-radius: 10px;
    background: #fbe9e9;
    color: #c73f3f;
    font-size: 13px;
}

/* LAYOUT */
.details-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 0;
}

.detail-card {
    overflow: hidden;
    border: 1px solid #e3eaf0;
    border-radius: 16px;
    background: #ffffff;
    box-shadow: 0 5px 18px rgba(25, 53, 74, 0.05);
}

.section-head {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 16px 22px;
    border-bottom: 1px solid #edf1ef;
    background: linear-gradient(110deg, #fbfdff 0%, #f6f9fb 100%);
}

.section-icon {
    color: #16a84a;
    font-size: 20px;
}

.section-title {
    color: #19354a;
    font-size: 15px;
    font-weight: 750;
}

.detail-body {
    padding: 20px 22px;
}

/* PERSONAL LAYOUT */
.personal-layout {
    display: grid;
    grid-template-columns: 170px minmax(0, 1fr);
    gap: 24px;
    align-items: start;
}

.photo-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
}

.photo-frame {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 150px;
    height: 150px;
    overflow: hidden;
    border-radius: 14px;
    background: linear-gradient(135deg, #e1f7e7, #e7f0fb);
    box-shadow: 0 3px 12px rgba(25, 53, 74, 0.1);
}

.photo-frame img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.photo-initials {
    color: #31546b;
    font-size: 40px;
    font-weight: 750;
    letter-spacing: 1px;
}

.pill-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
}

.pill {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
}

.pill-type {
    color: #2b6cb0;
    background: #e7f0fb;
}

/* DETAIL GRID */
.detail-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.detail-item {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
    padding: 11px 13px;
    border: 1px solid #e9eef2;
    border-radius: 10px;
    background: #fbfcfd;
}

.detail-item-wide {
    grid-column: 1 / -1;
}

.detail-label {
    color: #8193a0;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
}

.detail-value {
    color: #263d4c;
    font-size: 13.5px;
    font-weight: 550;
    line-height: 1.45;
    overflow-wrap: anywhere;
}

.bio-label {
    margin: 20px 0 8px;
    color: #8193a0;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
}

.bio-empty {
    padding: 16px;
    border: 1px dashed #dde5ea;
    border-radius: 10px;
    color: #aab5bb;
    font-size: 12.5px;
    text-align: center;
}

/* STATS */
.stat-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    gap: 12px;
}

.stat-card {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    border: 1px solid #e9eef2;
    border-radius: 12px;
    background: #fbfcfd;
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

.tone-purple {
    color: #7c3aed;
    background: #f1e9fd;
}

.stat-value {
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

/* TRAINING HISTORY */
.history-label {
    margin-top: 20px;
}

.history-error {
    margin-bottom: 8px;
    padding: 10px 14px;
    border-radius: 9px;
    background: #fbe9e9;
    color: #c73f3f;
    font-size: 12px;
}

.history-wrapper {
    overflow-x: auto;
    border: 1px solid #e9eef2;
    border-radius: 12px;
}

.history-table {
    min-width: 640px;
    font-size: 12.5px;
}

.history-table :deep(th) {
    color: #8193a0;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    background: #fbfcfd;
}

.history-table :deep(td) {
    color: #263d4c;
}

.history-empty {
    border: none;
}

.type-badge {
    display: inline-flex;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.2px;
    text-transform: uppercase;
    color: #7c3aed;
    background: #f1e9fd;
}

.type-training {
    color: #087c42;
    background: #e1f7e7;
}

.type-seminar {
    color: #b7791f;
    background: #fdf3dc;
}

.type-event {
    color: #2b6cb0;
    background: #e7f0fb;
}

/* RESPONSIVE */
@media (max-width: 760px) {
    .personal-layout {
        grid-template-columns: minmax(0, 1fr);
        gap: 16px;
    }

    .stat-grid {
        grid-template-columns: minmax(0, 1fr);
    }
}

@media (max-width: 650px) {
    .employee-view-page {
        padding: 12px;
        gap: 12px;
    }

    .page-heading {
        flex-direction: column-reverse;
        align-items: flex-start;
        gap: 14px;
        padding: 18px;
    }

    .page-heading h5 {
        font-size: 20px;
    }

    .detail-grid {
        grid-template-columns: minmax(0, 1fr);
    }

    .detail-body {
        padding: 16px;
    }
}
</style>