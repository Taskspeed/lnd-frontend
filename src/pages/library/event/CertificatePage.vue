<template>
    <!-- =====================================================
        CertificatePage.vue (Library)
    ====================================================== -->
    <q-page class="library-page">
        <!-- =====================================================
         PAGE HEADER
    ====================================================== -->
        <section class="page-header">
            <div>
                <h5>Certificate Templates</h5>
                <p>Upload a PDF or image, then place the name, hours, and type on it.</p>
            </div>

            <q-btn unelevated no-caps icon="upload" label="Upload Certificate" class="save-btn"
                @click="fileInput.click()" />

            <input ref="fileInput" type="file" accept=".pdf,.png,.jpg,.jpeg" style="display: none"
                @change="onFilePicked" />
        </section>

        <!-- =====================================================
         LOADING STATE (skeleton cards)
    ====================================================== -->
        <div v-if="certificateTemplateStore.loading && !certificateTemplateStore.templates.length"
            class="template-grid">
            <q-card v-for="n in 6" :key="n" flat class="template-card">
                <div class="thumb-stage skeleton-thumb">
                    <q-skeleton square animation="wave" class="skeleton-fill" />
                </div>

                <div class="card-body">
                    <div class="card-top">
                        <q-skeleton type="text" width="60%" animation="wave" />
                        <q-skeleton type="circle" size="22px" animation="wave" />
                    </div>

                    <q-skeleton type="text" width="40%" height="10px" animation="wave" />
                    <q-skeleton type="QToggle" height="20px" width="80px" animation="wave" class="q-mt-sm" />
                </div>
            </q-card>
        </div>

        <!-- =====================================================
         EMPTY STATE
    ====================================================== -->
        <q-card v-else-if="!certificateTemplateStore.templates.length" flat class="empty-card">
            <q-icon name="workspace_premium" size="48px" color="grey-5" />
            <div class="empty-title">No templates yet</div>
            <div class="empty-text">Upload a certificate file to create your first template.</div>
            <q-btn outline no-caps icon="upload" label="Upload Certificate" class="outline-btn q-mt-md"
                @click="fileInput.click()" />
        </q-card>

        <!-- =====================================================
         TEMPLATE GRID
    ====================================================== -->
        <div v-else class="template-grid">
            <q-card v-for="t in certificateTemplateStore.templates" :key="t.templateId" flat class="template-card">
            <div class="thumb-stage" @click="openDesigner(t)">
                    <CertificateThumbnail v-if="t.fileUrl" :url="t.fileUrl" :type="t.backgroundType" :alt="t.name" />
                    <q-skeleton v-else square animation="wave" class="skeleton-fill" />
                </div>

                <div class="card-body">
                    <div class="card-top">
                        <div class="card-name" :title="t.name">{{ t.name }}</div>

                    <q-btn flat round dense icon="more_vert" size="sm" class="more-btn"
                            :loading="isDeleteLoading(t.templateId)"
                            :disable="isAnyDeleteLoading() || isAnyToggleLoading()">
                            <q-menu auto-close>
                                <q-list dense style="min-width: 150px">
                                    <q-item clickable @click="openDesigner(t)">
                                        <q-item-section avatar><q-icon name="edit" size="18px" /></q-item-section>
                                        <q-item-section>Edit design</q-item-section>
                                    </q-item>

                                   <q-item clickable class="text-negative"
    :disable="isAnyDeleteLoading() || isAnyToggleLoading()"
    @click="confirmDelete(t)">
                                        <q-item-section avatar><q-icon name="delete" size="18px" /></q-item-section>
                                        <q-item-section>Delete</q-item-section>
                                    </q-item>
                                </q-list>
                            </q-menu>
                        </q-btn>
                    </div>

                    <div class="card-meta">
                        {{ t.pageSize }} · {{ t.orientation }} · {{ t.designConfig?.elements?.length || 0 }} text
                    </div>

                  <div class="card-footer">
                    <q-toggle :model-value="t.isActive" dense size="sm" :label="t.isActive ? 'Active' : 'Inactive'"
                        :disable="isAnyToggleLoading() || isAnyDeleteLoading()"
                        @update:model-value="(val) => toggle(t, val)" />
                    <q-spinner v-if="isToggleLoading(t.templateId)" size="14px" color="green" class="q-ml-sm" />
                </div>
                </div>
            </q-card>
        </div>
    </q-page>
</template>

<script>
import { defineComponent, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { useCertificateTemplateStore } from "src/stores/administrator/certification/certificateTemplateStore";
import CertificateThumbnail from "src/components/certificate/CertificateThumbnail.vue";
import Swal from "sweetalert2";
import { useRowLoading } from "src/composables/useRowLoading";

const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

export default defineComponent({
    name: "CertificatePage",

    components: { CertificateThumbnail },

    setup() {
        const $q = useQuasar();
        const router = useRouter();
        const certificateTemplateStore = useCertificateTemplateStore();
        const fileInput = ref(null);
        const { isLoading: isToggleLoading, isAnyLoading: isAnyToggleLoading, run: runToggle } = useRowLoading();
        const { isLoading: isDeleteLoading, isAnyLoading: isAnyDeleteLoading, run: runDelete } = useRowLoading();

        function notify(type, message) {
            $q.notify({
                type: type === "success" ? "positive" : "negative",
                message,
                position: "top",
            });
        }

        // ---------------------------------------------------------------
        // Upload: piliin ang file, ipasa sa certificateTemplateStore, pumunta sa Upload page
        // ---------------------------------------------------------------
        function onFilePicked(e) {
            const picked = e.target.files?.[0];
            e.target.value = ""; // para mapili ulit ang parehong file

            if (!picked) return;

            if (!ALLOWED_TYPES.includes(picked.type)) {
                notify("error", "Only PDF, PNG, or JPG files are allowed.");
                return;
            }

            certificateTemplateStore.setPendingFile(picked);
            router.push({ name: "certificate-template-upload" });
        }

        // ---------------------------------------------------------------
        // Actions
        // ---------------------------------------------------------------
        function openDesigner(t) {
            router.push({
                name: "certificate-template-designer",
                params: { id: t.templateId },
            });
        }



        async function toggle(t, val) {
            if (isAnyToggleLoading() || isAnyDeleteLoading()) return;

            const res = await runToggle(t.templateId, () =>
                certificateTemplateStore.toggleActive(t.templateId, val)
            );

            if (res && !res.success) notify("error", res.message);
        }

       async function confirmDelete(t) {
    if (isAnyDeleteLoading() || isAnyToggleLoading()) return;

    const result = await Swal.fire({
        title: "Delete template?",
        text: `"${t.name}" will be permanently deleted. This cannot be undone.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Delete",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#c73f3f",
        cancelButtonColor: "#8a989e",
        reverseButtons: true,
        focusCancel: true,
        showLoaderOnConfirm: true,
        scrollbarPadding: false,
        heightAuto: false,
        allowOutsideClick: () => !Swal.isLoading(),

        preConfirm: async () => {
            const res = await runDelete(t.templateId, () =>
                certificateTemplateStore.deleteTemplate(t.templateId)
            );

            if (!res || !res.success) {
                Swal.showValidationMessage(res?.message || "Please wait, another action is in progress.");
                return false;
            }
            return res;
        },
    });

    if (result.isConfirmed) {
        notify("success", result.value.message);
    }
}

        // ---------------------------------------------------------------
        // Lifecycle: kunin ang listahan, tapos i-load ang file ng bawat card
        // ---------------------------------------------------------------
        onMounted(async () => {
            await certificateTemplateStore.fetchTemplates();

            if (certificateTemplateStore.error) {
                notify("error", certificateTemplateStore.error);
                return;
            }

            certificateTemplateStore.templates.forEach((t) => {
                certificateTemplateStore.loadFile(t).catch(() => { });
            });
        });

        return {
            certificateTemplateStore,
            fileInput,
            onFilePicked,
            openDesigner,
            toggle,
            confirmDelete,
            isToggleLoading,
    isAnyToggleLoading,
    isDeleteLoading,
    isAnyDeleteLoading,
        };
    },
});
</script>

<style scoped>
/* =========================================================
   PAGE
========================================================= */

.library-page {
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

    color: #19354a;
    font-size: 18px;
    font-weight: 750;
}

.page-header p {
    margin: 0;

    color: #718089;
    font-size: 12px;
}

.save-btn {
    min-height: 35px;

    padding: 0 16px;

    border-radius: 8px;

    color: #ffffff;

    background: linear-gradient(135deg, #18b64d, #0ca344);

    font-size: 11px;
}

.outline-btn {
    min-height: 35px;

    padding: 0 14px;

    border-radius: 8px;

    color: #16a84a;

    font-size: 11px;
}

/* =========================================================
   EMPTY STATE
========================================================= */

.empty-card {
    display: flex;
    flex-direction: column;
    align-items: center;

    padding: 48px 20px;

    border-radius: 13px;

    background: #ffffff;

    box-shadow: 0 3px 12px rgba(30, 70, 42, 0.055);
}

.empty-title {
    margin-top: 10px;

    color: #19354a;

    font-size: 14px;
    font-weight: 700;
}

.empty-text {
    margin-top: 2px;

    color: #8a989e;

    font-size: 11px;
}

/* =========================================================
   GRID
========================================================= */

.template-grid {
    display: grid;

    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));

    gap: 16px;
}

.template-card {
    overflow: hidden;

    border-radius: 13px;

    background: #ffffff;

    box-shadow: 0 3px 12px rgba(30, 70, 42, 0.055);
}

.thumb-stage {
    width: 100%;
    padding: 12px;

    /* Pare-pareho ang laki ng lahat ng card, anuman ang size ng certificate */
    aspect-ratio: 4 / 3;

    background: #eef2f1;

    cursor: pointer;
    box-sizing: border-box;
}
.card-body {
    padding: 12px 14px 8px;
}

.card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 6px;
}

.card-name {
    overflow: hidden;

    color: #19354a;

    font-size: 13px;
    font-weight: 650;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.card-meta {
    margin-top: 2px;

    color: #8a989e;

    font-size: 10px;
    text-transform: capitalize;
}

.card-footer {
    display: flex;
    align-items: center;
    justify-content: flex-start;

    margin-top: 6px;

    font-size: 11px;
}

.more-btn {
    color: #6f8087;
}

/* =========================================================
   SKELETON
========================================================= */

.skeleton-thumb {
    cursor: default;
}

.skeleton-fill {
    width: 100%;
    height: 100%;

    border-radius: 6px;
}

/* =========================================================
   RESPONSIVE
========================================================= */

@media (max-width: 650px) {
    .library-page {
        padding: 14px;
    }

    .page-header {
        flex-wrap: wrap;
        gap: 10px;
    }
}
</style>