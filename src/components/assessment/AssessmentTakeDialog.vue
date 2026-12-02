<template>
  <q-dialog :model-value="modelValue" maximized persistent transition-show="slide-up" transition-hide="slide-down"
    @update:model-value="$emit('update:modelValue', $event)">
    <q-card class="at-dialog">
      <!-- TOP BAR -->
      <div class="at-topbar">
        <div>
          <div class="at-topbar-title">{{ assessment?.title }}</div>
          <!-- <div class="at-topbar-sub">{{ assessment?.description }}</div> -->
        </div>
        <div class="at-topbar-actions">
          <q-btn color="red" no-caps label="Close" :disable="employeeSubmissionStore.submitting" @click="close" />
          <!-- <q-btn v-if="!readonly" unelevated no-caps class="at-submit-btn" icon="send" label="Submit"
            :loading="employeeSubmissionStore.submitting" :disable="!questions.length" @click="submit" /> -->
        </div>
      </div>

      <div class="at-body">
        <div class="at-center">
          <!-- HEADER -->
          <div class="at-header">
            <div class="at-header-bar"></div>
            <div class="at-header-content">
              <h2>{{ assessment?.title }}</h2>
              <p>{{ assessment?.description }}</p>
              <div class="at-meta">
                <!-- <span>{{ questions.length }} questions</span>
                <span>{{ totalPoints }} total points</span>
                <span>Passing score: {{ assessment?.passing_score }}</span> -->
                <span v-if="readonly" class="at-score" :class="assessment?.passed ? 'at-score--pass' : ''">
                  Your score: {{ assessment?.score }} / {{ assessment?.total_points }}
                  ({{ assessment?.passed ? "Passed" : "Not passed" }})
                </span>
                <span v-if="readonly" class="at-score at-score--pass">{{ correctCount }} correct</span>
                <span v-if="readonly" class="at-score at-score--bad">{{ questions.length - correctCount }} wrong</span>
              </div>

              <!-- <template v-if="!readonly">
                <q-linear-progress :value="progress" color="primary" rounded class="q-mt-md" />
                <div class="at-progress-text">{{ answeredCount }} of {{ questions.length }} answered</div>
              </template> -->
            </div>
          </div>

          <!-- QUESTIONS -->
          <div v-for="(q, i) in questions" :key="q.id" class="at-question" :class="{
            'at-question--missing': !readonly && highlightMissing && !isAnswered(q),
            'at-question--ok': readonly && q.is_correct,
            'at-question--wrong': readonly && !q.is_correct,
          }">
            <div class="at-q-head">
              <div class="at-q-text">{{ i + 1 }}. {{ q.question }}</div>

              <span v-if="readonly" class="at-verdict" :class="q.is_correct ? 'at-verdict--ok' : 'at-verdict--bad'">
                <q-icon :name="q.is_correct ? 'check_circle' : 'cancel'" size="14px" />
                {{ q.is_correct ? "Correct" : "Wrong" }} · {{ q.earned_points }}/{{ q.points }} pt{{ q.points > 1 ? "s" : "" }}
              </span>
              <span v-else class="at-q-points">{{ q.points }} pt{{ q.points > 1 ? "s" : "" }}</span>
            </div>
            <div v-if="q.question_type === 'checkboxes'" class="at-q-hint">Select all that apply</div>

            <!-- ============ READONLY: result with correct / wrong ============ -->
            <div v-if="readonly" class="at-options">
              <div v-for="opt in q.options" :key="opt.id" class="at-res" :class="`at-res--${optionState(q, opt)}`">
                <q-icon :name="optionIcon(q, opt)" size="20px" class="at-res-ico" />
                <span class="at-res-text">{{ opt.option_text }}</span>
                <span v-if="optionState(q, opt) === 'ok'" class="at-res-tag">Your answer · Correct</span>
                <span v-else-if="optionState(q, opt) === 'wrong'" class="at-res-tag">Your answer · Wrong</span>
                <span v-else-if="optionState(q, opt) === 'missed'" class="at-res-tag">Correct answer</span>
              </div>
            </div>

            <!-- ============ TAKING: editable ============ -->
            <template v-else>
              <div class="at-options">
                <template v-if="q.question_type === 'checkboxes'">
                  <q-checkbox v-for="opt in q.options" :key="opt.id" v-model="answers[q.id]" :val="opt.id"
                    :label="opt.option_text" color="primary" class="at-option" />
                </template>
                <template v-else>
                  <q-radio v-for="opt in q.options" :key="opt.id" v-model="answers[q.id]" :val="opt.id"
                    :label="opt.option_text" color="primary" class="at-option" />
                </template>
              </div>

              <div class="at-q-footer">
                <q-btn flat no-caps dense size="sm" color="grey-7" label="Clear answer"
                  :disable="!isAnswered(q)" @click="clearAnswer(q)" />
              </div>
            </template>
          </div>

          <div v-if="!questions.length" class="at-empty">No questions in this assessment.</div>

          <!-- BOTTOM SUBMIT -->
          <div v-if="questions.length && !readonly" class="at-bottom">
            <span>{{ answeredCount }} of {{ questions.length }} answered</span>
            <q-btn unelevated no-caps class="at-submit-btn" label="Submit"
              :loading="employeeSubmissionStore.submitting" @click="submit" />
          </div>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import Swal from "sweetalert2";
import { useEmployeeSubmissionStore } from "src/stores/administrator/employee/employeeSubmissionStore";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  assessment: { type: Object, default: null },
  nominatedEmployeeId: { type: [Number, String], default: null },
  readonly: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue", "submitted"]);

const employeeSubmissionStore = useEmployeeSubmissionStore();

// SweetAlert2 z-index (1060) ay mas mababa sa q-dialog (6000), kaya itataas natin
const swal = (opts) =>
  Swal.fire({
    scrollbarPadding: false,
    ...opts,
    didOpen: (el) => {
      Swal.getContainer().style.zIndex = 99999;
      opts.didOpen?.(el);
    },
  });

// { [questionId]: optionId (radio) | optionId[] (checkboxes) }
const answers = reactive({});
const highlightMissing = ref(false);

const questions = computed(() =>
  [...(props.assessment?.questions ?? [])].sort((a, b) => a.sort_order - b.sort_order)
);

const totalPoints = computed(() =>
  questions.value.reduce((sum, q) => sum + (Number(q.points) || 0), 0)
);

const isAnswered = (q) => {
  const v = answers[q.id];
  return Array.isArray(v) ? v.length > 0 : v != null;
};

const answeredCount = computed(() => questions.value.filter(isAnswered).length);
const progress = computed(() =>
  questions.value.length ? answeredCount.value / questions.value.length : 0
);
const correctCount = computed(() => questions.value.filter((q) => q.is_correct).length);

const clearAnswer = (q) => {
  answers[q.id] = q.question_type === "checkboxes" ? [] : null;
};

/* ---------- Readonly result helpers ---------- */
const isSelected = (q, opt) => {
  const v = answers[q.id];
  return Array.isArray(v)
    ? v.some((x) => Number(x) === Number(opt.id))
    : v != null && Number(v) === Number(opt.id);
};

// ok = napili mo at tama | wrong = napili mo pero mali
// missed = tamang sagot na hindi mo napili | none = neutral
const optionState = (q, opt) => {
  const selected = isSelected(q, opt);
  const correct = !!opt.is_correct;
  if (selected && correct) return "ok";
  if (selected && !correct) return "wrong";
  if (!selected && correct) return "missed";
  return "none";
};

const optionIcon = (q, opt) => {
  const state = optionState(q, opt);
  if (state === "ok") return "check_circle";
  if (state === "wrong") return "cancel";
  if (state === "missed") return "task_alt";
  return q.question_type === "checkboxes" ? "check_box_outline_blank" : "radio_button_unchecked";
};

// bagong bukas = bagong sagutan (o ilagay ang sagot ng participant kung readonly)
watch(
  () => [props.modelValue, props.assessment?.assessmentId],
  ([open]) => {
    if (!open) return;
    highlightMissing.value = false;
    Object.keys(answers).forEach((k) => delete answers[k]);
    questions.value.forEach((q) => {
      const mine = (props.assessment?.my_answers?.[q.id] ?? []).map(Number);
      if (props.readonly) {
        answers[q.id] = q.question_type === "checkboxes" ? [...mine] : (mine[0] ?? null);
      } else {
        answers[q.id] = q.question_type === "checkboxes" ? [] : null;
      }
    });
  },
  { immediate: true }
);

const closeDialog = () => emit("update:modelValue", false);

// Close: may confirm kung may sagot na pero hindi pa naisusumite
const close = async () => {
  if (props.readonly) return closeDialog();

  if (answeredCount.value > 0) {
    const { isConfirmed } = await swal({
      title: "Close assessment?",
      text: "Your answers will be lost because they were not submitted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, close",
      cancelButtonText: "Keep answering",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
    });
    if (!isConfirmed) return;
  }
  closeDialog();
};

const buildPayload = () => ({
  nominated_employee_id: Number(props.nominatedEmployeeId),
  answers: questions.value
    .filter(isAnswered)
    .map((q) => ({
      assessment_question_id: q.id,
      assessment_option_ids: Array.isArray(answers[q.id]) ? [...answers[q.id]] : [answers[q.id]],
    })),
});

const submit = async () => {
  if (employeeSubmissionStore.submitting) return;

  if (!props.nominatedEmployeeId) {
    swal({
      icon: "error",
      title: "Cannot submit",
      text: "Your nomination for this event could not be found.",
    });
    return;
  }

  if (answeredCount.value === 0) {
    highlightMissing.value = true;
    swal({ icon: "info", title: "No answers yet", text: "Answer at least one question before submitting." });
    return;
  }

  const missing = questions.value.length - answeredCount.value;
  highlightMissing.value = missing > 0;

  const { isConfirmed } = await swal({
    title: "Submit assessment?",
    html:
      missing > 0
        ? `You still have <b>${missing}</b> unanswered question${missing > 1 ? "s" : ""}. Unanswered items score 0.<br>You can only submit once.`
        : "You can only submit once. Your answers cannot be changed afterwards.",
    icon: missing > 0 ? "warning" : "question",
    showCancelButton: true,
    confirmButtonText: "Yes, submit",
    cancelButtonText: "Review answers",
    reverseButtons: true,
    confirmButtonColor: "#1d4ed8",
  });
  if (!isConfirmed) return;

  const res = await employeeSubmissionStore.submit_assessment(
    props.assessment.assessmentId,
    buildPayload()
  );

  if (!res.success) {
    swal({ icon: "error", title: "Submit failed", text: res.message });
    return;
  }

  const { score, total_points, passing_score, passed } = res.data ?? {};
  closeDialog();
  emit("submitted", res.data);

  swal({
    icon: passed ? "success" : "info",
    title: passed ? "Assessment passed" : "Assessment submitted",
    html: `Score: <b>${score}</b> / ${total_points}<br>Passing score: ${passing_score}`,
    confirmButtonColor: "#1d4ed8",
  });
};
</script>

<style scoped>
.at-dialog {
  display: flex;
  flex-direction: column;
  background: #f1f5f9;
}

.at-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 24px;
  background: #fff;
  border-bottom: 1px solid #e2e8f0;
}

.at-topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.at-submit-btn {
  padding: 0 20px;
  border-radius: 8px;
  background: #1d4ed8;
  color: #fff;
  font-weight: 600;
}

.at-topbar-title {
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
}

.at-topbar-sub {
  font-size: 12px;
  color: #64748b;
}

.at-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px 16px 60px;
}

.at-center {
  max-width: 770px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.at-header {
  overflow: hidden;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}

.at-header-bar {
  height: 8px;
  background: linear-gradient(90deg, #1d4ed8, #38bdf8);
}

.at-header-content {
  padding: 20px 24px 22px;
}

.at-header-content h2 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  color: #0f172a;
}

.at-header-content p {
  margin: 4px 0 10px;
  font-size: 0.85rem;
  color: #64748b;
}

.at-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.at-meta span {
  padding: 3px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
  background: #f1f5f9;
  border-radius: 999px;
}

.at-meta .at-score {
  background: #fef3c7;
  color: #92400e;
}

.at-meta .at-score--pass {
  background: #dcfce7;
  color: #166534;
}

.at-meta .at-score--bad {
  background: #fee2e2;
  color: #991b1b;
}

.at-progress-text {
  margin-top: 6px;
  font-size: 0.75rem;
  color: #64748b;
}

.at-question {
  padding: 20px 24px 14px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-left: 4px solid transparent;
  border-radius: 12px;
}

.at-question--missing {
  border-color: #fca5a5;
  background: #fffafa;
}

.at-question--ok {
  border-left-color: #16a34a;
}

.at-question--wrong {
  border-left-color: #dc2626;
}

.at-q-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.at-q-text {
  font-size: 0.98rem;
  font-weight: 600;
  color: #0f172a;
}

.at-q-points {
  flex: none;
  font-size: 0.72rem;
  font-weight: 600;
  color: #475569;
}

.at-verdict {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 10px;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 999px;
}

.at-verdict--ok {
  background: #dcfce7;
  color: #166534;
}

.at-verdict--bad {
  background: #fee2e2;
  color: #991b1b;
}

.at-q-hint {
  margin-top: 2px;
  font-size: 0.75rem;
  color: #64748b;
}

.at-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}

.at-option {
  padding: 4px 0;
}

/* result rows */
.at-res {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  font-size: 0.9rem;
  color: #334155;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
}

.at-res-ico {
  flex: none;
  color: #94a3b8;
}

.at-res-text {
  flex: 1;
  min-width: 0;
}

.at-res-tag {
  flex: none;
  font-size: 0.7rem;
  font-weight: 700;
}

.at-res--ok {
  background: #f0fdf4;
  border-color: #86efac;
  color: #166534;
}

.at-res--ok .at-res-ico {
  color: #16a34a;
}

.at-res--wrong {
  background: #fef2f2;
  border-color: #fca5a5;
  color: #991b1b;
}

.at-res--wrong .at-res-ico {
  color: #dc2626;
}

.at-res--missed {
  background: #f0fdf4;
  border: 1px dashed #16a34a;
  color: #166534;
}

.at-res--missed .at-res-ico {
  color: #16a34a;
}

.at-q-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}

.at-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
  color: #1e3a8a;
}

.at-empty {
  padding: 16px;
  text-align: center;
  color: #94a3b8;
  border: 1px dashed #cbd5e1;
  border-radius: 10px;
}
</style>