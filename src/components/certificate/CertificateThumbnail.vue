<template>
       <!-- =====================================================
       certificateThumbnail.vue
    ====================================================== -->
    <div class="cert-thumb">
        <img v-if="type === 'image' && url && !failed" :src="url" :alt="alt" class="thumb-media" @error="failed = true" />

        <canvas v-show="type === 'pdf' && !failed && !loading" ref="canvasRef" class="thumb-media" />

        <div v-if="loading" class="thumb-state">
            <q-spinner size="22px" color="grey-6" />
        </div>

        <div v-if="failed || !url" class="thumb-state">
            <q-icon name="image_not_supported" size="28px" color="grey-5" />
            <span>No preview</span>
        </div>
    </div>
</template>
<script>
import { defineComponent, ref, watch, onMounted, onBeforeUnmount } from "vue";
import { pdfjsLib } from "src/utils/pdfjs";

export default defineComponent({
    name: "CertificateThumbnail",

    props: {
        url: { type: String, default: null },
        type: { type: String, default: "image" }, // image | pdf
        alt: { type: String, default: "Certificate template" },
        renderWidth: { type: Number, default: 520 },
    },

    setup(props) {
        const canvasRef = ref(null);
        const loading = ref(false);
        const failed = ref(false);

        let loadingTask = null; // may destroy()
        let renderToken = 0;

        function cleanup() {
            if (loadingTask) {
                try {
                    loadingTask.destroy();
                } catch (_) {
                    // ignore
                }
                loadingTask = null;
            }
        }

        async function renderPdf() {
            if (props.type !== "pdf" || !props.url) return;

            const token = ++renderToken;
            loading.value = true;
            failed.value = false;

            cleanup();

            try {
                loadingTask = pdfjsLib.getDocument({ url: props.url });
                const pdfDoc = await loadingTask.promise;
                const page = await pdfDoc.getPage(1);

                if (token !== renderToken) return;

                const base = page.getViewport({ scale: 1 });
                const viewport = page.getViewport({ scale: props.renderWidth / base.width });

                const canvas = canvasRef.value;
                if (!canvas) return;

                canvas.width = viewport.width;
                canvas.height = viewport.height;

            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({
                canvasContext: ctx,
                viewport,
            }).promise;
            } catch (e) {
                if (token === renderToken) failed.value = true;
            } finally {
                if (token === renderToken) loading.value = false;
            }
        }

        function reset() {
            failed.value = false;
            if (props.type === "pdf") renderPdf();
        }

        onMounted(reset);
        watch(() => [props.url, props.type], reset);

        onBeforeUnmount(() => {
            renderToken++;
            cleanup();
        });

        return { canvasRef, loading, failed };
    },
});
</script>

<style scoped>
.cert-thumb {
    position: relative;

    display: flex;
    align-items: center;
    justify-content: center;

    width: 100%;
    height: 100%;
}

.thumb-media {
    width: 100%;
    height: 100%;

    object-fit: contain;

    /* drop-shadow imbes na box-shadow/background: ang anino ay susunod
       sa mismong page, hindi sa buong kahon */
    filter: drop-shadow(0 2px 6px rgba(25, 53, 74, 0.25));
}

.thumb-state {
    position: absolute;
    inset: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    gap: 4px;

    color: #8a989e;

    font-size: 10px;
}
</style>
