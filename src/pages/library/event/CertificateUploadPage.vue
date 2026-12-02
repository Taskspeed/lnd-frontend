<!-- =====================================================
        certificateUploadPage
    ====================================================== -->
<template>
    <q-page class="upload-page">
        <!-- =====================================================
         PAGE HEADER
    ====================================================== -->
        <section class="page-header">
            <div>
                <h5>Upload Certificate</h5>
                <p>Review the file and enter the template details before designing.</p>
            </div>

            <q-btn flat no-caps icon="arrow_back" label="Back to Library" class="back-btn" @click="cancel" />
        </section>

        <div class="upload-layout">
            <!-- ===================================================
           DETAILS FORM
      ==================================================== -->
            <q-card flat class="details-card">
                <div class="section-label">Template Details</div>

                <q-input v-model="form.name" outlined dense label="Template Name *" :error="nameError"
                    error-message="Template name is required." class="field" />

                <!-- <q-input v-model="form.description" outlined dense type="textarea" autogrow label="Description"
                    class="field" /> -->

                <div class="section-label">File</div>

                <div class="file-info">
                    <q-icon :name="isPdf ? 'picture_as_pdf' : 'image'" size="22px" class="file-icon" />
                    <div class="file-text">
                        <div class="file-name" :title="file?.name">{{ file?.name }}</div>
                        <div class="file-size">{{ fileSizeLabel }}</div>
                    </div>
                </div>

                <div class="section-label">Detected Page Details</div>

                <div v-if="detecting" class="detect-state">
                    <q-spinner size="16px" color="grey-6" />
                    Reading file...
                </div>

                <div v-else-if="detectFailed" class="detect-error">
                    Could not read the file. Make sure it is a valid PDF, PNG, or JPG.
                </div>

                <div v-else class="detect-grid">
                    <div>
                        <span class="detect-label">Orientation</span>
                        <strong>{{ details.orientation }}</strong>
                    </div>
                    <div>
                        <span class="detect-label">Page size</span>
                        <strong>{{ details.pageSize }}</strong>
                    </div>
                    <div class="detect-wide">
                        <span class="detect-label">Dimensions</span>
                        <strong>{{ details.dimensionLabel }}</strong>
                    </div>
                </div>

                <q-banner dense rounded class="note-banner">
                    The original file is kept as is. Your edits in the designer are saved separately.
                </q-banner>

                <div class="form-actions">
                    <q-btn flat no-caps label="Cancel" class="cancel-btn" @click="cancel" />

                    <!-- <q-btn outline no-caps label="Save to Library" class="outline-btn" :disable="!canSave"
                        @click="save(false)" /> -->

                    <q-btn unelevated no-caps label="Continue to Designer" class="save-btn" :disable="!canSave"
                        @click="save" />
                </div>
            </q-card>

            <!-- ===================================================
           PREVIEW
      ==================================================== -->
            <q-card flat class="preview-card">
                <div class="section-label">Preview</div>

                <div class="preview-stage">
                    <CertificateThumbnail v-if="fileUrl" :url="fileUrl" :type="backgroundType" :render-width="1100"
                        :alt="form.name || 'Certificate preview'" />
                </div>
            </q-card>
        </div>
    </q-page>
</template>

<script>
import { defineComponent, computed, onMounted, onBeforeUnmount, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { pdfjsLib } from "src/utils/pdfjs";
import CertificateThumbnail from "src/components/certificate/CertificateThumbnail.vue";
import { useCertificateTemplateStore } from "src/stores/administrator/certification/certificateTemplateStore";

// Kilalang laki ng papel, sa mm (sinusukat bilang [maikling gilid, mahabang gilid])
const PAPER_SIZES = [
    { label: "A4", short: 210, long: 297 },
    { label: "A3", short: 297, long: 420 },
    { label: "Letter", short: 215.9, long: 279.4 },
    { label: "Legal", short: 215.9, long: 355.6 },
];

function guessPageSize(widthMm, heightMm) {
    const short = Math.min(widthMm, heightMm);
    const long = Math.max(widthMm, heightMm);
    const match = PAPER_SIZES.find((p) => Math.abs(p.short - short) < 3 && Math.abs(p.long - long) < 3);
    return match ? match.label : "Custom";
}

function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default defineComponent({
    name: "CertificateUploadPage",

    components: { CertificateThumbnail },

    setup() {
        const $q = useQuasar();
        const router = useRouter();
        const store = useCertificateTemplateStore();

        const file = ref(null);
        const fileUrl = ref(null);
        let saved = false; // kapag true, ang store na ang may-ari ng blob URL

        const form = reactive({ name: "", description: "" });
        const nameError = ref(false);

        const detecting = ref(true);
        const detectFailed = ref(false);
        const details = reactive({
            orientation: "",
            pageSize: "",
            dimensionLabel: "",
            canvasWidth: 0,
            canvasHeight: 0,
        });

        const isPdf = computed(() => file.value?.type === "application/pdf");
        const backgroundType = computed(() => (isPdf.value ? "pdf" : "image"));
        const fileSizeLabel = computed(() => formatBytes(file.value?.size));
        const canSave = computed(() => !detecting.value && !detectFailed.value && !!fileUrl.value);

        function notify(type, message) {
            $q.notify({
                type: type === "success" ? "positive" : "negative",
                message,
                position: "top",
            });
        }

        // ---------------------------------------------------------------
        // Basahin ang laki ng page / image
        // ---------------------------------------------------------------
        async function readDimensions() {
            if (isPdf.value) {
                const task = pdfjsLib.getDocument({ url: fileUrl.value });
                const pdf = await task.promise;
                const page = await pdf.getPage(1);
                const vp = page.getViewport({ scale: 1 }); // points (1pt = 1/72 in)
                task.destroy();
                return { width: vp.width, height: vp.height, unit: "pt" };
            }
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight, unit: "px" });
                img.onerror = reject;
                img.src = fileUrl.value;
            });
        }

        async function detect() {
            detecting.value = true;
            detectFailed.value = false;

            try {
                const { width, height, unit } = await readDimensions();

                details.canvasWidth = Math.round(width);
                details.canvasHeight = Math.round(height);
                details.orientation = width >= height ? "Landscape" : "Portrait";

                if (unit === "pt") {
                    const wMm = (width * 25.4) / 72;
                    const hMm = (height * 25.4) / 72;
                    details.pageSize = guessPageSize(wMm, hMm);
                    details.dimensionLabel = `${wMm.toFixed(0)} × ${hMm.toFixed(0)} mm`;
                } else {
                    details.pageSize = "Custom";
                    details.dimensionLabel = `${details.canvasWidth} × ${details.canvasHeight} px`;
                }
            } catch (e) {
                console.error("detect failed:", e);
                detectFailed.value = true;
            } finally {
                detecting.value = false;
            }
        }

        // ---------------------------------------------------------------
        // Save
        // ---------------------------------------------------------------
        // Hindi na nagse-save dito. Draft lang, ang totoong save ay sa Designer.
        function save() {
            nameError.value = !form.name.trim();
            if (nameError.value) return;

            store.setDraft({
                file: file.value,
                name: form.name.trim(),
                description: form.description.trim(),
                fileUrl: fileUrl.value,
                backgroundType: backgroundType.value,
                orientation: details.orientation.toLowerCase(),
                pageSize: details.pageSize,
                canvasWidth: details.canvasWidth,
                canvasHeight: details.canvasHeight,
            });

            saved = true; // ang draft na ang may-ari ng blob URL
            store.clearPendingFile();

            router.push({
                name: "certificate-template-designer",
                params: { id: "new" },
            });
        }
        function cancel() {
            store.clearPendingFile();
            router.push({ name: "certificate" });
        }

        // ---------------------------------------------------------------
        // Lifecycle
        // ---------------------------------------------------------------
        onMounted(() => {
            file.value = store.pendingFile;

            // Walang file (hal. nag-refresh ang browser): bumalik sa Library
            if (!file.value) {
                notify("error", "No file selected. Please choose a file again.");
                router.replace({ name: "certificate" });
                return;
            }

            fileUrl.value = URL.createObjectURL(file.value);
            form.name = file.value.name.replace(/\.[^.]+$/, ""); // default: pangalan ng file
            detect();
        });

        onBeforeUnmount(() => {
            // Kung hindi na-save, linisin ang blob URL
            if (!saved && fileUrl.value) URL.revokeObjectURL(fileUrl.value);
        });

        return {
            file,
            fileUrl,
            form,
            nameError,
            details,
            detecting,
            detectFailed,
            isPdf,
            backgroundType,
            fileSizeLabel,
            canSave,
            save,
            cancel,
        };
    },
});
</script>

<style scoped>
/* =========================================================
   PAGE
========================================================= */

.upload-page {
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

.back-btn {
    color: #6f8087;

    font-size: 11px;
}

/* =========================================================
   LAYOUT
========================================================= */

.upload-layout {
    display: grid;

    grid-template-columns: 380px 1fr;

    gap: 18px;

    align-items: start;
}

.details-card,
.preview-card {
    padding: 18px;

    border-radius: 13px;

    background: #ffffff;

    box-shadow: 0 3px 12px rgba(30, 70, 42, 0.055);
}

/* =========================================================
   FORM
========================================================= */

.section-label {
    margin: 16px 0 8px;

    color: #8a989e;

    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.4px;
    text-transform: uppercase;
}

.section-label:first-child {
    margin-top: 0;
}

.field {
    margin-bottom: 10px;
}

.field :deep(.q-field__control) {
    border-radius: 8px;
}

.field :deep(.q-field__native),
.field :deep(.q-field__label) {
    font-size: 11px;
}

/* =========================================================
   FILE INFO
========================================================= */

.file-info {
    display: flex;
    align-items: center;

    gap: 10px;

    padding: 10px 12px;

    border: 1px solid #edf1ef;
    border-radius: 9px;

    background: #fcfdfc;
}

.file-icon {
    color: #16a84a;
}

.file-text {
    min-width: 0;
}

.file-name {
    overflow: hidden;

    color: #19354a;

    font-size: 12px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.file-size {
    color: #8a989e;

    font-size: 10px;
}

/* =========================================================
   DETECTED DETAILS
========================================================= */

.detect-state {
    display: flex;
    align-items: center;

    gap: 8px;

    color: #8a989e;

    font-size: 11px;
}

.detect-error {
    color: #c73f3f;

    font-size: 11px;
}

.detect-grid {
    display: grid;

    grid-template-columns: 1fr 1fr;

    gap: 10px;

    font-size: 12px;
}

.detect-grid strong {
    display: block;

    color: #19354a;
}

.detect-label {
    display: block;

    margin-bottom: 1px;

    color: #8a989e;

    font-size: 10px;
}

.detect-wide {
    grid-column: 1 / -1;
}

.note-banner {
    margin-top: 16px;

    color: #4b6a5a;
    background: #eef7f1;

    font-size: 10px;
}

/* =========================================================
   ACTIONS
========================================================= */

.form-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;

    gap: 8px;

    margin-top: 18px;
}

.cancel-btn {
    color: #718089;

    font-size: 11px;
}

.outline-btn {
    min-height: 35px;

    padding: 0 14px;

    border-radius: 8px;

    color: #16a84a;

    font-size: 11px;
}

.save-btn {
    min-height: 35px;

    padding: 0 16px;

    border-radius: 8px;

    color: #ffffff;

    background: linear-gradient(135deg, #18b64d, #0ca344);

    font-size: 11px;
}

/* =========================================================
   PREVIEW
========================================================= */

.preview-stage {
    height: 62vh;
    min-height: 320px;

    padding: 16px;

    border-radius: 10px;

    background: #eef2f1;
}

/* =========================================================
   RESPONSIVE
========================================================= */

@media (max-width: 1000px) {
    .upload-layout {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 650px) {
    .upload-page {
        padding: 14px;
    }

    .form-actions {
        flex-wrap: wrap;
    }
}
</style>