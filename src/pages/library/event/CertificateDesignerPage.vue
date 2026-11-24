<template>
    <!-- =====================================================
        CertificateDesignerPage.vue
    ====================================================== -->
    <q-page v-if="template" class="designer-page">
        <!-- =====================================================
         HEADER
    ====================================================== -->
        <section class="designer-header">
            <div>
                <h5>Certificate Designer</h5>
                <p>{{ template.name }} · {{ template.pageSize }} {{ template.orientation }}</p>
            </div>

            <div class="header-actions">
                <q-btn flat no-caps icon="arrow_back" label="Back to Library" class="back-btn" @click="goBack" />
                <q-btn outline no-caps icon="text_fields" label="Import Text" class="outline-btn"
                    @click="template.backgroundType === 'pdf' ? importPdfText() : importImageText()" />
                <q-btn :outline="!previewMode" :unelevated="previewMode" no-caps icon="visibility"
                    :label="previewMode ? 'Exit Preview' : 'Preview Sample Data'" class="outline-btn"
                    @click="togglePreview" />

                <q-btn unelevated no-caps icon="save" label="Save Design" class="save-btn" @click="saveDesign" />
            </div>
        </section>

        <div class="designer-layout">
            <!-- ===================================================
           LEFT: VARIABLES
      ==================================================== -->
            <q-card flat class="side-card">
                <div class="section-label">Variables</div>
                <p class="hint">I-drag papunta sa certificate, o i-click para idagdag sa gitna.</p>

                <div v-for="v in VARIABLES" :key="v.key" class="var-chip" draggable="true"
                    @dragstart="onChipDragStart($event, 'var:' + v.key)" @click="addElement(tokenOf(v.key))">
                    <q-icon :name="v.icon" size="18px" />
                    <div>
                        <div class="var-label">{{ v.label }}</div>
                        <div class="var-token">{{ tokenOf(v.key) }}</div>
                    </div>
                </div>

                <!-- <div class="section-label">Static Text</div>

                <div class="var-chip" draggable="true" @dragstart="onChipDragStart($event, 'text')"
                    @click="addElement('New text')">
                    <q-icon name="title" size="18px" />
                    <div>
                        <div class="var-label">Text Box</div>
                        <div class="var-token">Kahit anong text</div>
                    </div>
                </div> -->
<!-- 
                <q-banner dense rounded class="note-banner">
                    Ang text na nasa mismong file (PDF/image) ay hindi ma-e-edit. Maglagay ng text box sa ibabaw
                    nito, at gamitin ang <b>Fill background</b> para matakpan ang lumang text.
                </q-banner> -->
            </q-card>

            <!-- ===================================================
           CENTER: STAGE
      ==================================================== -->
            <div ref="wrapRef" class="stage-wrap">
                <div class="stage-sizer" :style="{ width: cw * scale + 'px', height: ch * scale + 'px' }">
                    <div ref="stageRef" class="stage" :style="stageStyle" @pointerdown="selectedId = null"
                        @dragover.prevent @drop.prevent="onDrop">
                        <canvas v-show="template.backgroundType === 'pdf'" ref="bgCanvasRef" class="stage-bg" />
                        <img v-if="template.backgroundType === 'image'" :src="template.fileUrl" class="stage-bg"
                            draggable="false" alt="" />

                        <div v-for="el in design.elements" :key="el.id" class="el" :class="{
                            selected: !previewMode && el.id === selectedId,
                            'is-variable': !previewMode && hasToken(el.text),
                            'is-preview': previewMode,
                        }" :style="elStyle(el)" @pointerdown.stop.prevent="startDrag($event, el)">
                            {{ displayText(el.text) }}

                            <div v-if="!previewMode && el.id === selectedId" class="resize-handle"
                                @pointerdown.stop.prevent="startResize($event, el)" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- ===================================================
           RIGHT: PROPERTIES
      ==================================================== -->
            <q-card flat class="side-card">
                <div class="section-label">Properties</div>

                <div v-if="!selected" class="hint">
                    Pumili ng text sa certificate para ma-edit.
                </div>

                <template v-else>
                    <q-input v-model="selected.text" outlined dense type="textarea" autogrow label="Text"
                        class="field" readonly />

                    <div class="insert-row">
                        <span class="hint-inline">Insert:</span>
                        <q-btn v-for="v in VARIABLES" :key="v.key" dense flat no-caps size="sm" :label="v.label"
                            class="insert-btn" @click="insertToken(v.key)" />
                    </div>

                    <q-select v-model="selected.fontFamily" :options="FONTS" outlined dense label="Font"
                        class="field" />

                    <div class="row-2">
                        <q-input v-model.number="selected.fontSize" outlined dense type="number" min="6" label="Size"
                            class="field" />
                        <div class="color-field">
                            <span class="detect-label">Color</span>
                            <input v-model="selected.color" type="color" />
                        </div>
                    </div>

                    <div class="row-2">
                        <q-btn :color="selected.bold ? 'primary' : 'grey-5'" :flat="!selected.bold" dense no-caps
                            icon="format_bold" label="Bold" @click="selected.bold = !selected.bold" />
                        <q-btn :color="selected.italic ? 'primary' : 'grey-5'" :flat="!selected.italic" dense no-caps
                            icon="format_italic" label="Italic" @click="selected.italic = !selected.italic" />
                    </div>

                    <q-btn-toggle v-model="selected.align" no-caps unelevated spread class="align-toggle" :options="[
                        { value: 'left', icon: 'format_align_left' },
                        { value: 'center', icon: 'format_align_center' },
                        { value: 'right', icon: 'format_align_right' },
                    ]" />

                    <div class="row-2 q-mt-sm">
                        <q-input v-model.number="selected.x" outlined dense type="number" label="X" class="field" />
                        <q-input v-model.number="selected.y" outlined dense type="number" label="Y" class="field" />
                    </div>

                    <q-input v-model.number="selected.width" outlined dense type="number" min="20" label="Width"
                        class="field" />

                    <div class="fill-row">
                        <q-toggle :model-value="!!selected.bgColor" dense label="Fill background"
                            @update:model-value="(val) => (selected.bgColor = val ? '#ffffff' : null)" />
                        <input v-if="selected.bgColor" v-model="selected.bgColor" type="color" />
                    </div>

                    <div class="form-actions">
                        <q-btn flat no-caps icon="content_copy" label="Duplicate" class="cancel-btn"
                            @click="duplicateSelected" />
                        <q-btn flat no-caps icon="delete" label="Delete" class="delete-btn" @click="removeSelected" />
                    </div>
                </template>
            </q-card>
        </div>
    </q-page>
</template>

<script>
import { defineComponent, computed, onMounted, onBeforeUnmount, reactive, ref, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQuasar } from "quasar";
import { pdfjsLib } from "src/utils/pdfjs";

import { useCertificateTemplateStore } from "src/stores/administrator/certification/certificateTemplateStore";
import { useCertificateDesignStore } from "src/stores/administrator/certification/certificateDesignStore";

const VARIABLES = [
    {
        key: "fullname",
        label: "Full Name",
        icon: "badge",
        sample: "JUAN A. DELA CRUZ"
    },
    {
        key: "event",
        label: "Event",
        icon: "school",
        sample: "DIGITAL MOTION GRAPHICS DESIGN TRAINING/SEMINAR"
    },
    {
        key: "date_of_training",
        label: "Date",
        icon: "calendar_month",
        sample: "November 19-20 2026"
    },
    {
        key: "hour",
        label: "Hours",
        icon: "schedule",
        sample: "8"
    },
    {
        key: "type",
        label: "Type",
        icon: "workspace_premium",
        sample: "Technical"
    },
];

const FONTS = [
    "Arial",
    "Verdana",
    "Trebuchet MS",
    "Georgia",
    "Times New Roman",
    "Courier New",
    "Brush Script MT",
];

let elCounter = 1;
const newId = () => `el_${Date.now()}_${elCounter++}`;
const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));

export default defineComponent({
    name: "CertificateDesignerPage",

    setup() {
        const $q = useQuasar();
        const route = useRoute();
        const router = useRouter();
        const store = useCertificateTemplateStore();
        const designStore = useCertificateDesignStore();

        const isDraft = ref(route.params.id === "new");
        const template = ref(store.getTemplate(route.params.id));

        const design = reactive({
            elements: JSON.parse(JSON.stringify(template.value?.designConfig?.elements || [])),
        });

        const selectedId = ref(null);
        const previewMode = ref(false);

        const wrapRef = ref(null);
        const stageRef = ref(null);
        const bgCanvasRef = ref(null);
        const wrapSize = reactive({ w: 800, h: 600 });
        let resizeObserver = null;

        const cw = computed(() => template.value?.canvasWidth || 1);
        const ch = computed(() => template.value?.canvasHeight || 1);

        const scale = computed(() => {
            const pad = 32;
            const s = Math.min((wrapSize.w - pad) / cw.value, (wrapSize.h - pad) / ch.value);
            return s > 0 ? s : 0.1;
        });

        const stageStyle = computed(() => ({
            width: cw.value + "px",
            height: ch.value + "px",
            transform: `scale(${scale.value})`,
            "--inv": 1 / scale.value,
        }));

        const baseFont = computed(() => Math.max(10, Math.round(cw.value / 45)));

        const selected = computed(() => design.elements.find((e) => e.id === selectedId.value) || null);

        function notify(type, message) {
            $q.notify({ type: type === "success" ? "positive" : "negative", message, position: "top" });
        }

        // ---------------------------------------------------------------
        // Variables
        // ---------------------------------------------------------------
        const tokenOf = (key) => `{{${key}}}`;
        const hasToken = (text) => /\{\{\w+\}\}/.test(text || "");

        function displayText(text) {
            if (!previewMode.value) return text;
            return (text || "").replace(/\{\{(\w+)\}\}/g, (m, key) => {
                const v = VARIABLES.find((x) => x.key === key);
                return v ? v.sample : m;
            });
        }

        function insertToken(key) {
            if (!selected.value) return;
            const t = selected.value.text || "";
            selected.value.text = (t ? t + " " : "") + tokenOf(key);
        }

        // ---------------------------------------------------------------
        // Elements
        // ---------------------------------------------------------------
        function elStyle(el) {
            return {
                left: el.x + "px",
                top: el.y + "px",
                width: el.width + "px",
                fontSize: el.fontSize + "px",
                fontFamily: el.fontFamily,
                fontWeight: el.bold ? 700 : 400,
                fontStyle: el.italic ? "italic" : "normal",
                color: el.color,
                textAlign: el.align,
                background: el.bgColor || "transparent",
            };
        }

        function addElement(text, cx = null, cy = null) {
            const width = Math.round(cw.value * 0.5);
            const fontSize = baseFont.value;

            const x = clamp(cx === null ? (cw.value - width) / 2 : cx - width / 2, 0, cw.value - width);
            const y = clamp(cy === null ? ch.value / 2 : cy - fontSize / 2, 0, ch.value - fontSize);

            const el = {
                id: newId(),
                text,
                x: Math.round(x),
                y: Math.round(y),
                width,
                fontSize,
                fontFamily: "Arial",
                color: "#000000",
                bold: false,
                italic: false,
                align: "center",
                bgColor: null,
            };

            design.elements.push(el);
            selectedId.value = el.id;
        }

        function removeSelected() {
            if (!selected.value) return;
            design.elements = design.elements.filter((e) => e.id !== selectedId.value);
            selectedId.value = null;
        }

        function duplicateSelected() {
            if (!selected.value) return;
            const copy = { ...JSON.parse(JSON.stringify(selected.value)), id: newId() };
            copy.x += 12;
            copy.y += 12;
            design.elements.push(copy);
            selectedId.value = copy.id;
        }

        // ---------------------------------------------------------------
        // Drag / resize
        // ---------------------------------------------------------------
        function startDrag(e, el) {
            selectedId.value = el.id;
            if (previewMode.value) return;

            const start = { px: e.clientX, py: e.clientY, x: el.x, y: el.y };

            const move = (ev) => {
                el.x = Math.round(start.x + (ev.clientX - start.px) / scale.value);
                el.y = Math.round(start.y + (ev.clientY - start.py) / scale.value);
            };
            const up = () => {
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", up);
            };

            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
        }

        function startResize(e, el) {
            const start = { px: e.clientX, w: el.width };

            const move = (ev) => {
                el.width = Math.max(20, Math.round(start.w + (ev.clientX - start.px) / scale.value));
            };
            const up = () => {
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", up);
            };

            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
        }

        // ---------------------------------------------------------------
        // Drag & drop mula sa Variables panel
        // ---------------------------------------------------------------
        function onChipDragStart(e, payload) {
            e.dataTransfer.setData("text/plain", payload);
            e.dataTransfer.effectAllowed = "copy";
        }

        function onDrop(e) {
            const payload = e.dataTransfer.getData("text/plain");
            if (!payload) return;

            const rect = stageRef.value.getBoundingClientRect();
            const cx = (e.clientX - rect.left) / scale.value;
            const cy = (e.clientY - rect.top) / scale.value;

            if (payload.startsWith("var:")) {
                addElement(tokenOf(payload.slice(4)), cx, cy);
            } else if (payload === "text") {
                addElement("New text", cx, cy);
            }
        }

        // ---------------------------------------------------------------
        // Keyboard
        // ---------------------------------------------------------------
        function onKeydown(e) {
            const tag = e.target?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) return;
            if (!selected.value) return;

            const step = e.shiftKey ? 10 : 1;

            if (e.key === "Delete" || e.key === "Backspace") {
                e.preventDefault();
                removeSelected();
            } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                selected.value.x -= step;
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                selected.value.x += step;
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                selected.value.y -= step;
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                selected.value.y += step;
            } else if (e.key === "Escape") {
                selectedId.value = null;
            }
        }

        // ---------------------------------------------------------------
        // Background (PDF -> canvas)
        // ---------------------------------------------------------------
        async function renderPdfBackground() {
            try {
                const task = pdfjsLib.getDocument({ url: template.value.fileUrl });
                const pdf = await task.promise;
                const page = await pdf.getPage(1);
                const base = page.getViewport({ scale: 1 });
                const viewport = page.getViewport({ scale: (cw.value * 2) / base.width });

                const canvas = bgCanvasRef.value;
                if (!canvas) return;

                canvas.width = viewport.width;
                canvas.height = viewport.height;

                await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
                task.destroy();
            } catch (e) {
                notify("error", "Could not render the PDF background.");
            }
        }

        // ---------------------------------------------------------------
        // Import text (image / OCR)
        // ---------------------------------------------------------------
        async function importImageText() {
            if (template.value.backgroundType !== "image") {
                notify("error", "Para lang ito sa image. Gamitin ang Import PDF Text para sa PDF.");
                return;
            }

            try {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.src = template.value.fileUrl;
                await img.decode();

                const f = cw.value / img.naturalWidth;

                const off = document.createElement("canvas");
                off.width = img.naturalWidth;
                off.height = img.naturalHeight;
                const ctx = off.getContext("2d");
                ctx.drawImage(img, 0, 0);

                const toHex = (d) => "#" + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, "0")).join("");
                const sample = (px, py) => {
                    const x = Math.max(0, Math.min(off.width - 1, Math.round(px)));
                    const y = Math.max(0, Math.min(off.height - 1, Math.round(py)));
                    return toHex(ctx.getImageData(x, y, 1, 1).data);
                };

                const { createWorker } = await import("tesseract.js");
                const worker = await createWorker("eng");
                const { data } = await worker.recognize(template.value.fileUrl, {}, { blocks: true });
                await worker.terminate();

                const lines = (data.blocks || []).flatMap((b) =>
                    (b.paragraphs || []).flatMap((p) => p.lines || [])
                );

                lines.forEach((line) => {
                    const text = line.text.trim();
                    if (!text || line.confidence < 50) return;

                    const { x0, y0, x1, y1 } = line.bbox;
                    const h = y1 - y0;

                    design.elements.push({
                        id: newId(),
                        text,
                        x: Math.round(x0 * f) - 2,
                        y: Math.round(y0 * f) - 2,
                        width: Math.round((x1 - x0) * f) + 8,
                        fontSize: Math.max(8, Math.round(h * f * 0.8)),
                        fontFamily: "Arial",
                        color: "#000000",
                        bold: false,
                        italic: false,
                        align: "left",
                        bgColor: sample(x0 - 4, y0 + h / 2),
                    });
                });

                notify("success", "Text imported. I-edit mo na lang ang mali.");
            } catch (e) {
                console.error("importImageText failed:", e);
                notify("error", "Could not read text from the image: " + (e?.message || e));
            }
        }

        // ---------------------------------------------------------------
        // Import text (PDF)
        // ---------------------------------------------------------------
        async function importPdfText() {
            if (template.value.backgroundType !== "pdf") {
                notify("error", "Available lang ito sa PDF. Ang image ay walang text na mababasa.");
                return;
            }

            try {
                const task = pdfjsLib.getDocument({ url: template.value.fileUrl });
                const pdf = await task.promise;
                const page = await pdf.getPage(1);
                const vp = page.getViewport({ scale: 1 });
                const content = await page.getTextContent();
                task.destroy();

                const lines = [];
                for (const item of content.items) {
                    if (!item.str) continue;

                    const tx = pdfjsLib.Util.transform(vp.transform, item.transform);
                    const size = Math.hypot(tx[2], tx[3]);
                    const x = tx[4];
                    const baseY = tx[5];

                    let line = lines.find((l) => Math.abs(l.baseY - baseY) < 3);
                    if (!line) {
                        line = { baseY, size, parts: [] };
                        lines.push(line);
                    }
                    line.size = Math.max(line.size, size);
                    line.parts.push({ x, end: x + item.width, str: item.str });
                }

                lines.forEach((line) => {
                    line.parts.sort((a, b) => a.x - b.x);
                    const text = line.parts.map((p) => p.str).join("").trim();
                    if (!text) return;

                    const minX = line.parts[0].x;
                    const maxX = Math.max(...line.parts.map((p) => p.end));

                    design.elements.push({
                        id: newId(),
                        text,
                        x: Math.round(minX - 2),
                        y: Math.round(line.baseY - line.size * 0.95),
                        width: Math.round(maxX - minX + 8),
                        fontSize: Math.round(line.size),
                        fontFamily: "Arial",
                        color: "#000000",
                        bold: false,
                        italic: false,
                        align: "left",
                        bgColor: "#ffffff",
                    });
                });

                notify("success", "Text imported. Pwede mo na itong i-edit.");
            } catch (e) {
                notify("error", "Could not read text from the PDF.");
            }
        }

        // ---------------------------------------------------------------
        // Save / navigation
        // ---------------------------------------------------------------
        async function saveDesign() {
            const designConfig = {
                canvasWidth: cw.value,
                canvasHeight: ch.value,
                elements: JSON.parse(JSON.stringify(design.elements)),
            };

            const result = await designStore.saveDesign(
                designConfig,
                isDraft.value ? null : template.value.templateId
            );

            notify(result.success ? "success" : "error", result.message);

            if (result.success && isDraft.value) {
                template.value = result.template;
                isDraft.value = false;
                router.replace({
                    name: "certificate-template-designer",
                    params: { id: result.template.templateId },
                });
            }
        }

        function togglePreview() {
            previewMode.value = !previewMode.value;
            if (previewMode.value) selectedId.value = null;
        }

        function goBack() {
            router.push({ name: "certificate" });
        }

        // ---------------------------------------------------------------
        // Lifecycle
        // ---------------------------------------------------------------
        onMounted(async () => {
            // Existing template: kunin sa API kung wala pa sa store (hal. nag-refresh)
            if (!isDraft.value) {
                if (!store.templates.length) await store.fetchTemplates();

                template.value = store.getTemplate(route.params.id);

                if (template.value) {
                    try {
                        await store.loadFile(template.value);
                    } catch (e) {
                        notify("error", "Could not load the certificate file.");
                    }

                    design.elements = JSON.parse(
                        JSON.stringify(template.value.designConfig?.elements || [])
                    );
                }
            }

            if (!template.value) {
                notify("error", "Template not found. Please upload again.");
                router.replace({ name: "certificate" });
                return;
            }

            // Hintayin ang v-if="template" na mag-render bago gamitin ang refs
            await nextTick();

            if (wrapRef.value) {
                resizeObserver = new ResizeObserver(() => {
                    if (!wrapRef.value) return;
                    wrapSize.w = wrapRef.value.clientWidth;
                    wrapSize.h = wrapRef.value.clientHeight;
                });
                resizeObserver.observe(wrapRef.value);
            }

            window.addEventListener("keydown", onKeydown);

            if (template.value.backgroundType === "pdf") renderPdfBackground();
        });

        onBeforeUnmount(() => {
            resizeObserver?.disconnect();
            window.removeEventListener("keydown", onKeydown);

            if (isDraft.value) store.discardDraft();
        });

        return {
            VARIABLES,
            FONTS,
            template,
            design,
            selectedId,
            selected,
            previewMode,
            wrapRef,
            stageRef,
            bgCanvasRef,
            cw,
            ch,
            scale,
            stageStyle,
            tokenOf,
            hasToken,
            displayText,
            insertToken,
            elStyle,
            addElement,
            removeSelected,
            duplicateSelected,
            startDrag,
            startResize,
            onChipDragStart,
            onDrop,
            saveDesign,
            togglePreview,
            goBack,
            importPdfText,
            importImageText,
        };
    },
});
</script>

<style scoped>
/* =========================================================
   PAGE
========================================================= */

.designer-page {
    min-height: 100%;
    padding: 20px;
    color: #19354a;
}

.designer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-bottom: 16px;
}

.designer-header h5 {
    margin: 5px 0 3px;

    color: #19354a;
    font-size: 18px;
    font-weight: 750;
}

.designer-header p {
    margin: 0;

    color: #718089;
    font-size: 12px;
}

.header-actions {
    display: flex;
    align-items: center;

    gap: 8px;
}

.back-btn {
    color: #6f8087;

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
   LAYOUT
========================================================= */

.designer-layout {
    display: grid;

    grid-template-columns: 220px 1fr 280px;

    gap: 16px;

    align-items: start;
}

.side-card {
    padding: 16px;

    border-radius: 13px;

    background: #ffffff;

    box-shadow: 0 3px 12px rgba(30, 70, 42, 0.055);
}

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

.hint {
    margin: 0 0 10px;

    color: #8a989e;

    font-size: 10px;
}

.hint-inline {
    color: #8a989e;

    font-size: 10px;
}

/* =========================================================
   VARIABLE CHIPS
========================================================= */

.var-chip {
    display: flex;
    align-items: center;

    gap: 10px;

    margin-bottom: 8px;
    padding: 9px 11px;

    border: 1px solid #edf1ef;
    border-radius: 9px;

    color: #16a84a;
    background: #fcfdfc;

    cursor: grab;
    user-select: none;
}

.var-chip:hover {
    border-color: #16a84a;
    background: #eef7f1;
}

.var-label {
    color: #19354a;

    font-size: 12px;
    font-weight: 600;
}

.var-token {
    color: #8a989e;

    font-size: 10px;
}

.note-banner {
    margin-top: 16px;

    color: #4b6a5a;
    background: #eef7f1;

    font-size: 10px;
}

/* =========================================================
   STAGE
========================================================= */

.stage-wrap {
    display: flex;
    align-items: center;
    justify-content: center;

    height: calc(100vh - 150px);
    min-height: 400px;

    overflow: auto;

    border-radius: 10px;

    background: #eef2f1;
}

.stage-sizer {
    position: relative;

    flex-shrink: 0;
}

.stage {
    position: absolute;
    top: 0;
    left: 0;

    overflow: hidden;

    transform-origin: top left;

    background: #ffffff;

    box-shadow: 0 2px 10px rgba(25, 53, 74, 0.2);
}

.stage-bg {
    position: absolute;
    top: 0;
    left: 0;

    width: 100%;
    height: 100%;

    pointer-events: none;
    user-select: none;
}

/* =========================================================
   TEXT ELEMENTS
========================================================= */

.el {
    position: absolute;

    box-sizing: border-box;

    line-height: 1.2;
    white-space: pre-wrap;
    word-break: break-word;

    cursor: move;
    user-select: none;
    touch-action: none;
}

.el.is-variable {
    outline: calc(1px * var(--inv)) dashed rgba(22, 168, 74, 0.55);
}

.el.selected {
    outline: calc(1.5px * var(--inv)) solid #16a84a;
}

.el.is-preview {
    cursor: default;
}

.resize-handle {
    position: absolute;
    top: 50%;
    right: calc(-5px * var(--inv));

    width: calc(8px * var(--inv));
    height: calc(22px * var(--inv));

    border-radius: calc(3px * var(--inv));

    background: #16a84a;

    transform: translateY(-50%);
    cursor: ew-resize;
}

/* =========================================================
   PROPERTIES
========================================================= */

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

.row-2 {
    display: grid;

    grid-template-columns: 1fr 1fr;

    gap: 8px;

    margin-bottom: 8px;
}

.insert-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;

    gap: 4px;

    margin-bottom: 10px;
}

.insert-btn {
    color: #16a84a;

    background: #eef7f1;

    font-size: 10px;
}

.color-field {
    display: flex;
    flex-direction: column;
}

.color-field input,
.fill-row input {
    width: 100%;
    height: 36px;

    padding: 0;

    border: 1px solid #dfe6e3;
    border-radius: 8px;

    background: #ffffff;

    cursor: pointer;
}

.detect-label {
    margin-bottom: 1px;

    color: #8a989e;

    font-size: 10px;
}

.align-toggle {
    border: 1px solid #dfe6e3;
    border-radius: 8px;
}

.fill-row {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 10px;

    margin-top: 6px;

    font-size: 11px;
}

.fill-row input {
    width: 60px;
}

.form-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-top: 14px;
}

.cancel-btn {
    color: #718089;

    font-size: 11px;
}

.delete-btn {
    color: #c73f3f;

    font-size: 11px;
}

/* =========================================================
   RESPONSIVE
========================================================= */

@media (max-width: 1100px) {
    .designer-layout {
        grid-template-columns: 1fr;
    }

    .stage-wrap {
        height: 60vh;
    }
}
</style>