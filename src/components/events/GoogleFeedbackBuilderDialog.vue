<template>
  <q-dialog :model-value="modelValue" maximized transition-show="slide-up" transition-hide="slide-down"
    @update:model-value="$emit('update:modelValue', $event)">
    <q-card class="fb-dialog">
      <!-- TOP BAR -->
      <div class="fb-topbar">
        <div class="fb-topbar-title">Create Feedback Form : {{ eventTitle }}</div>
        <div class="fb-topbar-actions">
          <q-btn outline no-caps icon="auto_awesome" label="Generate Question" class="fb-generate-btn"
            @click="generateQuestions" />
          <q-btn flat no-caps label="Cancel" class="fb-cancel-btn" @click="close" />
          <q-btn unelevated no-caps label="Save Form" class="fb-save-btn" @click="save" />
        </div>
      </div>

      <div class="fb-body">
        <div class="fb-center">
          <!-- SECTIONS (DRAGGABLE) -->
          <draggable v-model="sections" item-key="id" handle=".fb-section-handle" :animation="200"
            ghost-class="fb-ghost" class="fb-section-list">
            <template #item="{ element: section, index: sIndex }">
              <div class="fb-section">
                <div class="fb-section-head">
                  <!-- SECTION TAB (lalabas lang kapag mahigit 1 ang section) -->
                  <div v-if="sections.length > 1" class="fb-section-tab">
                    <q-icon name="drag_indicator" size="16px" class="fb-section-handle" />
                    <span>Section {{ sIndex + 1 }} of {{ sections.length }}</span>
                  </div>

                  <!-- SECTION 1: FORM HEADER (title + description ng form) -->
                  <div v-if="sIndex === 0" class="fb-row">
                    <div class="fb-header-card" :class="{ 'fb-header-card--active': activeId === 'header' }"
                      @click="activeId = 'header'">
                      <div class="fb-header-bar"></div>
                      <div class="fb-header-content">
                        <textarea v-model="formTitle" v-auto-grow class="fb-title-input" rows="1"
                          maxlength="100" placeholder="Untitled form" @keydown.enter.prevent></textarea>
                        <textarea v-model="formDescription" v-auto-grow class="fb-desc-input" rows="1"
                          maxlength="1000" placeholder="Form description"></textarea>
                      </div>

                      <q-btn v-if="sections.length > 1" flat round dense icon="more_vert" color="grey-7"
                        class="fb-card-menu" @click.stop>
                        <q-menu>
                          <q-list dense style="min-width: 150px">
                            <q-item clickable v-close-popup @click="removeSection(sIndex)">
                              <q-item-section avatar><q-icon name="delete_outline" size="18px" /></q-item-section>
                              <q-item-section>Delete section</q-item-section>
                            </q-item>
                          </q-list>
                        </q-menu>
                      </q-btn>
                    </div>

                    <div v-if="activeId === 'header'" class="fb-side-toolbar">
                      <q-btn v-for="tool in tools" :key="tool.key" flat round dense :icon="tool.icon"
                        color="grey-8" @click.stop="runTool(tool.key)">
                        <q-tooltip anchor="center left" self="center right">{{ tool.label }}</q-tooltip>
                      </q-btn>
                    </div>
                  </div>

                  <!-- SECTION 2+: UNTITLED SECTION CARD -->
                  <div v-else class="fb-row">
                    <div class="fb-card fb-card--section" :class="{ 'fb-card--active': activeId === section.id }"
                      @click="activeId = section.id">
                      <textarea v-model="section.title" v-auto-grow class="fb-section-title-input" rows="1"
                        placeholder="Untitled Section" @keydown.enter.prevent></textarea>
                      <textarea v-model="section.description" v-auto-grow class="fb-desc-input" rows="1"
                        placeholder="Description (optional)"></textarea>

                      <q-btn flat round dense icon="more_vert" color="grey-7" class="fb-card-menu" @click.stop>
                        <q-menu>
                          <q-list dense style="min-width: 150px">
                            <q-item clickable v-close-popup @click="removeSection(sIndex)">
                              <q-item-section avatar><q-icon name="delete_outline" size="18px" /></q-item-section>
                              <q-item-section>Delete section</q-item-section>
                            </q-item>
                          </q-list>
                        </q-menu>
                      </q-btn>
                    </div>

                    <div v-if="activeId === section.id" class="fb-side-toolbar">
                      <q-btn v-for="tool in tools" :key="tool.key" flat round dense :icon="tool.icon"
                        color="grey-8" @click.stop="runTool(tool.key)">
                        <q-tooltip anchor="center left" self="center right">{{ tool.label }}</q-tooltip>
                      </q-btn>
                    </div>
                  </div>
                </div>

                <!-- ITEMS (DRAGGABLE, pwedeng ilipat sa ibang section) -->
                <draggable v-model="section.items" item-key="id" group="feedback-items"
                  handle=".fb-item-handle" :animation="200" ghost-class="fb-ghost" chosen-class="fb-chosen"
                  class="fb-item-list">
                  <template #item="{ element: item, index: iIndex }">
                    <div class="fb-row">
                      <div class="fb-card" :class="{
                        'fb-card--active': activeId === item.id,
                        'fb-card--closed': item.type === 'question' && !item.is_open,
                      }" @click="activeId = item.id">
                        <div class="fb-item-handle">
                          <q-icon name="drag_indicator" size="20px" style="transform: rotate(90deg)" />
                        </div>

                        <!-- TITLE & DESCRIPTION BLOCK -->
                        <template v-if="item.type === 'title_description'">
                          <div class="fb-block-label">Title &amp; description</div>
                          <textarea v-model="item.title" v-auto-grow class="fb-block-title-input" rows="1"
                            placeholder="Title" @keydown.enter.prevent></textarea>
                          <textarea v-model="item.description" v-auto-grow class="fb-desc-input" rows="1"
                            placeholder="Description (optional)"></textarea>
                        </template>

                        <!-- QUESTION -->
                        <template v-else>
                          <div class="fb-question-top">
                            <textarea v-model="item.text" v-auto-grow class="fb-question-input" rows="1"
                              placeholder="Question" @keydown.enter.prevent></textarea>

                            <q-select v-model="item.question_type" outlined dense emit-value map-options
                              :options="typeOptions" class="fb-type-select">
                              <template #selected-item="scope">
                                <q-icon :name="scope.opt.icon" size="18px" class="q-mr-sm" />
                                {{ scope.opt.label }}
                              </template>
                              <template #option="scope">
                                <q-item v-bind="scope.itemProps">
                                  <q-item-section avatar>
                                    <q-icon :name="scope.opt.icon" size="20px" />
                                  </q-item-section>
                                  <q-item-section>{{ scope.opt.label }}</q-item-section>
                                </q-item>
                              </template>
                            </q-select>
                          </div>

                          <!-- RATING -->
                          <div v-if="item.question_type === 'rating'" class="fb-rating">
                            <div class="fb-rating-controls">
                              <!-- bilang ng levels -->
                              <q-select v-model="item.rating_scale" outlined dense options-dense
                                :options="ratingScaleOptions" class="fb-rating-scale" />

                              <!-- icon: star / heart / like -->
                              <q-select v-model="item.rating_icon" outlined dense emit-value map-options
                                options-dense :options="ratingIcons" class="fb-rating-icon-select">
                                <template #selected-item="scope">
                                  <q-icon :name="scope.opt.icon" size="22px" :style="{ color: scope.opt.color }" />
                                </template>
                                <template #option="scope">
                                  <q-item v-bind="scope.itemProps">
                                    <q-item-section avatar>
                                      <q-icon :name="scope.opt.icon" size="22px"
                                        :style="{ color: scope.opt.color }" />
                                    </q-item-section>
                                    <q-item-section>{{ scope.opt.label }}</q-item-section>
                                  </q-item>
                                </template>
                              </q-select>
                            </div>

                            <div class="fb-rating-preview">
                              <div v-for="n in item.rating_scale" :key="n" class="fb-rating-step">
                                <span class="fb-rating-number">{{ n }}</span>
                                <q-icon :name="ratingIconOf(item.rating_icon).outline" size="32px"
                                  color="grey-8" />
                              </div>
                            </div>
                          </div>

                          <!-- PARAGRAPH -->
                          <div v-else-if="item.question_type === 'paragraph'" class="fb-text-preview">
                            Long answer text
                          </div>

                          <!-- MULTIPLE CHOICE GRID -->
                          <div v-else-if="item.question_type === 'multiple_choice_grid'" class="fb-grid">
                            <div class="fb-grid-col">
                              <div class="fb-grid-label">Rows</div>

                              <div v-for="(row, rIndex) in item.rows" :key="row.id" class="fb-option-row">
                                <span class="fb-grid-num">{{ rIndex + 1 }}.</span>
                                <textarea v-model="row.text" v-auto-grow class="fb-option-input" rows="1"
                                  :placeholder="`Row ${rIndex + 1}`" @keydown.enter.prevent></textarea>
                                <q-btn v-if="item.rows.length > 1" flat round dense icon="close" color="grey-7"
                                  size="sm" @click.stop="removeRow(item, rIndex)" />
                              </div>

                              <div class="fb-option-row">
                                <span class="fb-grid-num">{{ item.rows.length + 1 }}.</span>
                                <button type="button" class="fb-add-option" @click.stop="addRow(item)">
                                  Add row
                                </button>
                              </div>
                            </div>

                            <div class="fb-grid-col">
                              <div class="fb-grid-label">Columns</div>

                              <div v-for="(col, cIndex) in item.columns" :key="col.id" class="fb-option-row">
                                <q-icon name="radio_button_unchecked" size="20px" color="grey-5" />
                                <textarea v-model="col.text" v-auto-grow class="fb-option-input" rows="1"
                                  :placeholder="`Column ${cIndex + 1}`" @keydown.enter.prevent></textarea>
                                <q-btn v-if="item.columns.length > 2" flat round dense icon="close" color="grey-7"
                                  size="sm" @click.stop="removeColumn(item, cIndex)" />
                              </div>

                              <div class="fb-option-row">
                                <q-icon name="radio_button_unchecked" size="20px" color="grey-5" />
                                <button type="button" class="fb-add-option" @click.stop="addColumn(item)">
                                  Add column
                                </button>
                              </div>
                            </div>
                          </div>

                          <!-- OPTIONS (radio / checkbox) -->
                          <div v-else class="fb-options">
                            <div v-for="(opt, oIndex) in item.options" :key="opt.id" class="fb-option-row">
                              <q-icon :name="optionIcon(item.question_type)" size="20px" color="grey-5" />

                              <textarea v-model="opt.text" v-auto-grow class="fb-option-input" rows="1"
                                :placeholder="`Option ${oIndex + 1}`" @keydown.enter.prevent></textarea>

                              <q-btn v-if="item.options.length > 2" flat round dense icon="close"
                                color="grey-7" size="sm" @click.stop="removeOption(item, oIndex)" />
                            </div>

                            <div class="fb-option-row">
                              <q-icon :name="optionIcon(item.question_type)" size="20px" color="grey-5" />
                              <button type="button" class="fb-add-option" @click.stop="addOption(item)">
                                Add option
                              </button>
                            </div>
                          </div>
                        </template>

                        <q-separator class="q-mt-md" />

                        <!-- FOOTER -->
                        <div class="fb-item-footer">
                          <q-btn flat round dense icon="content_copy" color="grey-7"
                            @click.stop="duplicateItem(section, iIndex)">
                            <q-tooltip>Duplicate</q-tooltip>
                          </q-btn>
                          <q-btn flat round dense icon="delete_outline" color="grey-7"
                            @click.stop="removeItem(section, iIndex)">
                            <q-tooltip>Delete</q-tooltip>
                          </q-btn>

                          <template v-if="item.type === 'question'">
                            <q-separator vertical inset class="q-mx-md" />

                            <span class="fb-toggle-label">Required</span>
                            <q-toggle v-model="item.is_required" color="green" keep-color dense />

                            <q-separator vertical inset class="q-mx-md" />

                            <span class="fb-toggle-label"
                              :class="item.is_open ? 'fb-open-text' : 'fb-closed-text'">
                              {{ item.is_open ? "Open" : "Closed" }}
                            </span>
                            <q-toggle v-model="item.is_open" :color="item.is_open ? 'green' : 'red'"
                              keep-color dense>
                              <q-tooltip>
                                {{ item.is_open ? "Employees can see this question" : "Hidden from employees" }}
                              </q-tooltip>
                            </q-toggle>
                          </template>
                        </div>
                      </div>

                      <!-- SIDE TOOLBAR (sumusunod sa active item) -->
                      <div v-if="activeId === item.id" class="fb-side-toolbar">
                        <q-btn v-for="tool in tools" :key="tool.key" flat round dense :icon="tool.icon"
                          color="grey-8" @click.stop="runTool(tool.key)">
                          <q-tooltip anchor="center left" self="center right">{{ tool.label }}</q-tooltip>
                        </q-btn>
                      </div>
                    </div>
                  </template>
                </draggable>
              </div>
            </template>
          </draggable>
        </div>
      </div>
    </q-card>
  </q-dialog>
</template>

<script>
import { defineComponent, ref, watch, computed } from "vue";
import { Notify, Dialog } from "quasar";
import draggable from "vuedraggable";
import { buildDefaultFeedbackForm } from "src/constants/feedback";

// kusang lumalaki ang textarea ayon sa laman
function resize(el) {
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight + (el.offsetHeight - el.clientHeight)}px`;
}

const autoGrow = {
  mounted(el) {
    el.addEventListener("input", () => resize(el));
    requestAnimationFrame(() => resize(el));
    setTimeout(() => resize(el), 350); // pagkatapos ng dialog transition
  },
  updated(el) {
    resize(el);
  },
};

export default defineComponent({
  name: "GoogleFeedbackBuilderDialog",

  components: { draggable },
  directives: { autoGrow },

  props: {
    modelValue: { type: Boolean, default: false },
    eventTitle: { type: String, default: "" },
    initialForm: { type: Object, default: null },
  },
  emits: ["update:modelValue", "save"],

  setup(props, { emit }) {
    // question_type values: radio, checkbox, rating, paragraph, multiple_choice_grid
    const typeOptions = [
      { label: "Multiple choice", value: "radio", icon: "radio_button_checked" },
      { label: "Checkboxes", value: "checkbox", icon: "check_box" },
      { label: "Multiple choice grid", value: "multiple_choice_grid", icon: "grid_on" },
      { label: "Rating", value: "rating", icon: "star_border" },
      { label: "Paragraph", value: "paragraph", icon: "notes" },
    ];

    // mga type na walang options
    const NO_OPTION_TYPES = ["rating", "paragraph", "multiple_choice_grid"];

    // rating: icon choices (star, heart, like) at bilang ng levels
    const ratingIcons = [
      { label: "Star", value: "star", icon: "star", outline: "star_border", color: "#f9ab00" },
      { label: "Heart", value: "heart", icon: "favorite", outline: "favorite_border", color: "#e53935" },
      { label: "Like", value: "like", icon: "thumb_up", outline: "thumb_up_off_alt", color: "#4285f4" },
    ];
    const ratingScaleOptions = [3, 4, 5, 6, 7, 8, 9, 10];

    function ratingIconOf(value) {
      return ratingIcons.find((r) => r.value === value) || ratingIcons[0];
    }

    // side toolbar (vertical, sumusunod sa active na card)
    const tools = [
      { key: "question", label: "Add question", icon: "add_circle_outline" },
      { key: "block", label: "Add title and description", icon: "title" },
      { key: "section", label: "Add section", icon: "view_agenda" },
    ];

    const uid = () => Date.now() + Math.random();

    const createOption = (text = "") => ({ id: uid(), text });

    const createQuestion = () => ({
      id: uid(),
      type: "question",
      text: "",
      question_type: "radio",
      is_required: false,
      is_open: true,
      rating_scale: 5,
      rating_icon: "star",
      options: [createOption("Option 1"), createOption("Option 2")],
      rows: [createOption("Row 1"), createOption("Row 2")],
      columns: [createOption("Column 1"), createOption("Column 2")],
    });

    const createBlock = () => ({
      id: uid(),
      type: "title_description",
      title: "",
      description: "",
    });

    const createSection = () => ({
      id: uid(),
      title: "",
      description: "",
      items: [createQuestion()],
    });

    const formTitle = ref("");
    const formDescription = ref("");
    const sections = ref([createSection()]);
    const activeId = ref("header"); // "header", section id, o item id

    // kabuuang items sa lahat ng sections
    const totalItems = computed(() =>
      sections.value.reduce((sum, s) => sum + s.items.length, 0)
    );

    // =========================================================
    // LOAD FORM (galing sa constants o sa naka-save na form)
    // =========================================================
    function loadForm(form) {
      formTitle.value = form.title ?? "";
      formDescription.value = form.description ?? "";
      sections.value = (form.sections || []).map((section) => ({
        id: uid(),
        title: section.title ?? "",
        description: section.description ?? "",
        items: (section.items || []).map((item) => {
          if (item.type !== "question") {
            return {
              id: uid(),
              type: "title_description",
              title: item.title ?? "",
              description: item.description ?? "",
            };
          }

          // wala nang dropdown: gawing multiple choice kung may luma
          const qType = item.question_type === "dropdown" ? "radio" : item.question_type ?? "radio";
          const options = (item.options || []).map((o) => createOption(o.option_text ?? ""));
          const rows = (item.rows || []).map((r) => createOption(r.row_text ?? ""));
          const columns = (item.columns || []).map((c) => createOption(c.column_text ?? ""));

          return {
            id: uid(),
            type: "question",
            text: item.question ?? "",
            question_type: qType,
            is_required: item.is_required ?? false,
            is_open: item.is_open ?? true,
            rating_scale: item.rating_scale ?? 5,
            rating_icon: item.rating_icon ?? "star",
            options: options.length ? options : [createOption("Option 1"), createOption("Option 2")],
            rows: rows.length ? rows : [createOption("Row 1"), createOption("Row 2")],
            columns: columns.length ? columns : [createOption("Column 1"), createOption("Column 2")],
          };
        }),
      }));

      if (!sections.value.length) sections.value = [createSection()];
      activeId.value = "header";
    }

    // Tuwing bubukas ang dialog: i-load yung dating form, o mag-start ng bago
    watch(
      () => props.modelValue,
      (open) => {
        if (!open) return;

        if (props.initialForm) {
          loadForm(props.initialForm);
        } else {
          formTitle.value = "";
          formDescription.value = "";
          sections.value = [createSection()];
          activeId.value = "header";
        }
      }
    );

    // =========================================================
    // GENERATE QUESTION (default form galing sa constants)
    // =========================================================
    function hasContent() {
      return (
        formTitle.value.trim() ||
        formDescription.value.trim() ||
        sections.value.some(
          (s) =>
            s.title.trim() ||
            s.items.some((i) => (i.type === "question" ? i.text.trim() : true))
        )
      );
    }

    function applyGenerated() {
      loadForm(buildDefaultFeedbackForm(props.eventTitle));

      Notify.create({
        type: "positive",
        message: "Default feedback questions generated.",
        position: "top",
      });
    }

    function generateQuestions() {
      // blangko pa ang form = diretso na
      if (!hasContent()) return applyGenerated();

      Dialog.create({
        title: "Replace current form?",
        message: "Generating will replace everything in this form with the default questions.",
        persistent: true,
        ok: { label: "Replace", color: "green", noCaps: true, unelevated: true },
        cancel: { label: "Cancel", flat: true, noCaps: true },
      }).onOk(applyGenerated);
    }

    // =========================================================
    // ACTIVE POSITION
    // iIndex = -1 kapag header/section card mismo ang active
    // =========================================================
    function locateActive() {
      if (activeId.value === "header") return { sIndex: 0, iIndex: -1 };

      for (let s = 0; s < sections.value.length; s++) {
        const section = sections.value[s];
        if (section.id === activeId.value) return { sIndex: s, iIndex: -1 };

        const i = section.items.findIndex((item) => item.id === activeId.value);
        if (i !== -1) return { sIndex: s, iIndex: i };
      }
      const last = sections.value.length - 1;
      return { sIndex: last, iIndex: sections.value[last].items.length - 1 };
    }

    function runTool(key) {
      const { sIndex, iIndex } = locateActive();
      const section = sections.value[sIndex];

      if (key === "section") {
        const newSection = createSection();
        sections.value.splice(sIndex + 1, 0, newSection);
        activeId.value = newSection.items[0].id;
        return;
      }

      const item = key === "question" ? createQuestion() : createBlock();
      section.items.splice(iIndex + 1, 0, item);
      activeId.value = item.id;
    }

    // =========================================================
    // SECTIONS
    // =========================================================
    function removeSection(index) {
      if (sections.value.length === 1) return;
      sections.value.splice(index, 1);
      activeId.value = "header";
    }

    // =========================================================
    // ITEMS
    // =========================================================
    function duplicateItem(section, index) {
      const copy = JSON.parse(JSON.stringify(section.items[index]));
      copy.id = uid();
      if (copy.options) copy.options.forEach((o) => (o.id = uid()));
      if (copy.rows) copy.rows.forEach((r) => (r.id = uid()));
      if (copy.columns) copy.columns.forEach((c) => (c.id = uid()));

      section.items.splice(index + 1, 0, copy);
      activeId.value = copy.id;
    }

    function removeItem(section, index) {
      section.items.splice(index, 1);

      // i-select ang kalapit na item; kung wala na sa section, bumalik sa section/header
      const next = section.items[Math.min(index, section.items.length - 1)];
      if (next) {
        activeId.value = next.id;
      } else {
        const sIndex = sections.value.indexOf(section);
        activeId.value = sIndex === 0 ? "header" : section.id;
      }
    }

    // =========================================================
    // OPTIONS
    // =========================================================
    function addOption(question) {
      question.options.push(createOption(`Option ${question.options.length + 1}`));
    }

    function removeOption(question, index) {
      if (question.options.length <= 2) return;
      question.options.splice(index, 1);
    }

    function optionIcon(type) {
      return type === "checkbox" ? "check_box_outline_blank" : "radio_button_unchecked";
    }

    // =========================================================
    // GRID (rows / columns)
    // =========================================================
    function addRow(question) {
      question.rows.push(createOption(`Row ${question.rows.length + 1}`));
    }

    function removeRow(question, index) {
      if (question.rows.length <= 1) return;
      question.rows.splice(index, 1);
    }

    function addColumn(question) {
      question.columns.push(createOption(`Column ${question.columns.length + 1}`));
    }

    function removeColumn(question, index) {
      if (question.columns.length <= 2) return;
      question.columns.splice(index, 1);
    }

    // =========================================================
    // ACTIONS
    // =========================================================
    function close() {
      emit("update:modelValue", false);
    }

    function warn(message) {
      Notify.create({ type: "warning", message, position: "top" });
    }

    function save() {
      if (!formTitle.value.trim()) {
        warn("Please enter a feedback form title.");
        return;
      }

      if (totalItems.value === 0) {
        warn("Please add at least one question.");
        return;
      }

      for (const [si, section] of sections.value.entries()) {
        for (const [ii, item] of section.items.entries()) {
          const where = `Section ${si + 1}, item ${ii + 1}`;

          if (item.type === "question") {
            if (!item.text.trim()) {
              warn(`${where}: the question is empty.`);
              return;
            }

            if (item.question_type === "multiple_choice_grid") {
              if (!item.rows.some((r) => r.text.trim())) {
                warn(`${where}: needs at least 1 row.`);
                return;
              }
              if (item.columns.filter((c) => c.text.trim()).length < 2) {
                warn(`${where}: needs at least 2 columns.`);
                return;
              }
            }

            // rating, paragraph at grid walang options
            if (
              !NO_OPTION_TYPES.includes(item.question_type) &&
              item.options.filter((o) => o.text.trim()).length < 2
            ) {
              warn(`${where}: needs at least 2 options.`);
              return;
            }
          } else if (!item.title.trim()) {
            warn(`${where}: please enter a title.`);
            return;
          }
        }
      }

      emit("save", {
        title: formTitle.value.trim(),
        description: formDescription.value.trim(),
        sections: sections.value.map((section) => ({
          title: section.title.trim(),
          description: section.description.trim(),
          items: section.items.map((item) => {
            if (item.type !== "question") {
              return {
                type: "title_description",
                title: item.title.trim(),
                description: item.description.trim(),
              };
            }

            const base = {
              type: "question",
              question: item.text.trim(),
              question_type: item.question_type,
              is_required: item.is_required,
              is_open: item.is_open,
            };

            if (item.question_type === "rating") {
              return {
                ...base,
                rating_scale: Number(item.rating_scale) || 5,
                rating_icon: item.rating_icon || "star",
                options: [],
              };
            }

            if (item.question_type === "multiple_choice_grid") {
              return {
                ...base,
                options: [],
                rows: item.rows
                  .filter((r) => r.text.trim())
                  .map((r) => ({ row_text: r.text.trim() })),
                columns: item.columns
                  .filter((c) => c.text.trim())
                  .map((c) => ({ column_text: c.text.trim() })),
              };
            }

            if (item.question_type === "paragraph") {
              return { ...base, options: [] };
            }

            return {
              ...base,
              options: item.options
                .filter((o) => o.text.trim())
                .map((o) => ({ option_text: o.text.trim() })),
            };
          }),
        })),
      });
      close();
    }

    return {
      typeOptions,
      ratingIcons,
      ratingScaleOptions,
      ratingIconOf,
      tools,
      formTitle,
      formDescription,
      sections,
      activeId,
      totalItems,
      runTool,
      removeSection,
      duplicateItem,
      removeItem,
      addOption,
      removeOption,
      optionIcon,
      addRow,
      removeRow,
      addColumn,
      removeColumn,
      close,
      save,
      generateQuestions,
    };
  },
});
</script>

<style scoped>
.fb-dialog {
  --fb-accent: #18bd4f;   /* tab, focus underline */
  --fb-bar: #06b42c;      /* top bar ng header card */
  --fb-active: #18bd4f;   /* guhit ng active card (green na) */
  display: flex;
  flex-direction: column;
  background: #f4f0f9;
}

/* TOP BAR */
.fb-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 24px;
  background: #ffffff;
  border-bottom: 1px solid #e0e0e0;
}

.fb-topbar-title {
  font-size: 16px;
  font-weight: 600;
  color: #222;
}

.fb-topbar-actions {
  display: flex;
  gap: 8px;
}

.fb-generate-btn {
  padding: 0 14px;
  border-color: var(--fb-accent);
  border-radius: 8px;
  color: var(--fb-accent);
  font-size: 12px;
}

.fb-cancel-btn {
  color: #555;
  font-size: 12px;
}

.fb-save-btn {
  padding: 0 20px;
  border-radius: 8px;
  background: #18bd4f;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

/* BODY (may right padding para sa side toolbar) */
.fb-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px 72px 60px 16px;
}

.fb-center {
  max-width: 770px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* HEADER CARD */
.fb-header-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #dadce0;
  border-radius: 8px;
  background: #fff;
}

/* kapag may tab sa taas, flush ang kaliwang taas na sulok */
.fb-section-tab + .fb-row .fb-header-card {
  border-top-left-radius: 0;
  border-top-color: transparent;
}

.fb-header-card--active {
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}

.fb-header-card--active::before {
  content: "";
  position: absolute;
  top: 10px;
  bottom: 0;
  left: 0;
  width: 6px;
  background: var(--fb-active);
}

.fb-header-bar {
  height: 10px;
  background: var(--fb-bar);
}

.fb-header-content {
  padding: 22px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 130px;
}

/* TEXT FIELDS (textarea, auto-grow) */
.fb-title-input,
.fb-section-title-input,
.fb-block-title-input,
.fb-question-input,
.fb-option-input,
.fb-desc-input {
  display: block;
  font-family: inherit;
  line-height: 1.4;
  resize: none;
  overflow: hidden;
  white-space: pre-wrap;
}

.fb-title-input,
.fb-section-title-input,
.fb-question-input,
.fb-desc-input {
  width: 100%;
}

.fb-title-input {
  border: none;
  border-bottom: 1px solid #dadce0;
  outline: none;
  font-size: 22px;
  color: #202124;
  padding: 4px 0;
  background: transparent;
}

.fb-title-input:focus {
  border-bottom: 2px solid var(--fb-accent);
}

.fb-desc-input {
  border: none;
  border-bottom: 1px solid transparent;
  outline: none;
  padding: 4px 0;
  font-size: 14px;
  line-height: 1.5;
  color: #555;
  background: transparent;
}

.fb-desc-input:hover {
  border-bottom-color: #dadce0;
}

.fb-desc-input:focus {
  border-bottom: 2px solid var(--fb-accent);
}

/* SECTIONS */
.fb-section-list {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.fb-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.fb-section-head {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.fb-section-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  padding: 7px 16px;
  margin-bottom: -1px;
  border-radius: 8px 8px 0 0;
  background: var(--fb-accent);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  position: relative;
  z-index: 1;
}

.fb-section-handle {
  cursor: move;
  color: #e6ffee;
}

.fb-section-title-input {
  border: none;
  border-bottom: 1px solid #dadce0;
  outline: none;
  font-size: 18px;
  color: #202124;
  padding: 4px 0;
  background: transparent;
}

.fb-section-title-input:focus {
  border-bottom: 2px solid var(--fb-accent);
}

.fb-card-menu {
  position: absolute;
  top: 10px;
  right: 10px;
}

/* ROW + CARD */
.fb-row {
  position: relative;
}

.fb-item-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 12px;
}

.fb-card {
  position: relative;
  width: 100%;
  padding: 28px 22px 8px;
  border: 1px solid #dadce0;
  border-left: 6px solid transparent;
  border-radius: 8px;
  background: #fff;
  transition: box-shadow 0.15s;
}

.fb-card--section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px 22px 16px;
  border-top-left-radius: 0;
}

.fb-card--active {
  border-left-color: var(--fb-active);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
}

.fb-card--closed {
  background: #fdf3f2;
  border-color: #f0c9c5;
}

.fb-item-handle {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 40px 4px;
  color: #bdbdbd;
  line-height: 1;
  cursor: move;
  user-select: none;
}

.fb-item-handle:hover {
  color: #757575;
}

.fb-ghost {
  opacity: 0.4;
}

.fb-chosen .fb-card {
  border-left-color: var(--fb-active);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

.fb-block-label {
  margin-bottom: 4px;
  color: var(--fb-accent);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.fb-block-title-input {
  width: 100%;
  border: none;
  border-bottom: 1px solid #dadce0;
  outline: none;
  padding: 6px 0;
  font-size: 16px;
  color: #202124;
  background: transparent;
}

.fb-block-title-input:focus {
  border-bottom: 2px solid var(--fb-accent);
}

/* QUESTION */
.fb-question-top {
  display: flex;
  align-items: center;
  gap: 16px;
}

.fb-question-input {
  flex: 1;
  padding: 16px 14px;
  border: none;
  border-bottom: 1px solid #757575;
  outline: none;
  background: #f8f8f8;
  font-size: 15px;
  color: #202124;
}

.fb-question-input:focus {
  border-bottom: 2px solid #542b2b;
  background: #f1f1f1;
}

.fb-type-select {
  width: 220px;
  font-size: 13px;
}

/* OPTIONS */
.fb-options {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fb-option-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 38px;
}

.fb-option-input {
  flex: 1;
  border: none;
  border-bottom: 1px solid transparent;
  outline: none;
  padding: 6px 0;
  font-size: 13.5px;
  color: #202124;
  background: transparent;
}

.fb-option-input:hover {
  border-bottom-color: #dadce0;
}

.fb-option-input:focus {
  border-bottom: 2px solid #542b2b;
}

.fb-add-option {
  border: none;
  background: transparent;
  padding: 6px 0;
  color: #777;
  font-size: 13.5px;
  cursor: pointer;
}

.fb-add-option:hover {
  color: var(--fb-accent);
}

/* MULTIPLE CHOICE GRID */
.fb-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 16px;
}

.fb-grid-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.fb-grid-label {
  margin-bottom: 4px;
  color: #555;
  font-size: 12px;
  font-weight: 600;
}

.fb-grid-num {
  min-width: 20px;
  color: #777;
  font-size: 13px;
}

/* PARAGRAPH PREVIEW */
.fb-text-preview {
  margin-top: 16px;
  padding: 6px 0;
  width: 60%;
  border-bottom: 1px dotted #9aa0a6;
  color: #80868b;
  font-size: 13.5px;
}

/* RATING */
.fb-rating {
  margin-top: 16px;
}

.fb-rating-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.fb-rating-scale {
  width: 90px;
  font-size: 13px;
}

.fb-rating-icon-select {
  width: 90px;
}

.fb-rating-preview {
  display: flex;
  flex-wrap: nowrap;            /* isang hanay lang, hindi magbabalot */
  justify-content: center;      /* laging nasa gitna */
  gap: clamp(12px, 4vw, 35px);  /* lumiliit ang gap kapag maraming icons */
  margin-top: 18px;
  padding: 0 8px 12px;
}

.fb-rating-preview :deep(.q-icon) {
  font-size: clamp(22px, 3vw, 32px);   /* lumiliit ng bahagya kapag siksikan */
}

.fb-rating-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.fb-rating-number {
  color: #3c4043;
  font-size: 12px;
}

/* FOOTER */
.fb-item-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 8px 0;
}

.fb-toggle-label {
  margin-right: 8px;
  font-size: 13px;
  color: #202124;
}

.fb-open-text {
  color: #1b7f3b;
  font-weight: 600;
}

.fb-closed-text {
  color: #c62828;
  font-weight: 600;
}

/* SIDE TOOLBAR (vertical, nasa kanan ng active card) */
.fb-side-toolbar {
  position: absolute;
  top: 0;
  left: calc(100% + 12px);
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 6px;
  border: 1px solid #dadce0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
  z-index: 1;
}

@media (max-width: 650px) {
  .fb-question-top {
    flex-wrap: wrap;
  }

  .fb-type-select {
    width: 100%;
  }

  .fb-item-footer {
    flex-wrap: wrap;
    justify-content: flex-start;
  }

  .fb-grid {
    grid-template-columns: 1fr;
  }
}
</style>