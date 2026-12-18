/*
Four-bar tactile assignment inference task.

Trial parameters:
- prompt: instruction shown above the trial
- bar_labels: four texture labels in participant left-to-right order
- bar_heights: four integer peg heights (1–8), in participant left-to-right order
- concepts: four concept labels to drag into the current trial slots
- next_trial: null, or an object with:
    {
      prompt: string,
      bar_labels: [label1, label2, label3, label4],
      bar_heights: [height1, height2, height3, height4]
    }
- bg_color: background color

Saved data:
- rt
- prompt
- label_options
- bar_labels
- bar_heights
- label_responses
- slot_numbers
*/

var jsPsychAssignmentInferenceMatchTactile = (function (jspsych) {
  "use strict";

  const info = {
    name: "assignment-inference-match-tactile",
    parameters: {
      prompt: {
        type: jspsych.ParameterType.HTML_STRING,
        default: "",
      },
      bar_labels: {
        type: jspsych.ParameterType.COMPLEX,
        array: true,
        default: undefined,
      },
      bar_heights: {
        type: jspsych.ParameterType.COMPLEX,
        array: true,
        default: undefined,
      },
      concepts: {
        type: jspsych.ParameterType.COMPLEX,
        array: true,
        default: undefined,
      },
      next_trial: {
        type: jspsych.ParameterType.COMPLEX,
        default: null,
      },
      bg_color: {
        type: jspsych.ParameterType.STRING,
        default: "#ffffff",
      },
    },
  };

  class AssignmentInferenceMatchTactilePlugin {
    constructor(jsPsych) {
      this.jsPsych = jsPsych;
    }

    trial(display_element, trial) {
      const startTime = performance.now();
      const n = 4;
      const labels = trial.bar_labels || [];
      const heights = trial.bar_heights || [];
      const concepts = trial.concepts || [];
      let finished = false;

      if (
        labels.length !== n ||
        heights.length !== n ||
        concepts.length !== n
      ) {
        throw new Error(
          "assignment-inference-match-tactile requires exactly four concepts, bar_labels, and bar_heights.",
        );
      }

      if (
        heights.some(
          (height) => !Number.isInteger(height) || height < 1 || height > 8,
        )
      ) {
        throw new Error(
          "bar_heights must contain four integers from 1 through 8.",
        );
      }

      const escapeHtml = (value) =>
        String(value ?? "").replace(
          /[&<>"']/g,
          (character) =>
            ({
              "&": "&amp;",
              "<": "&lt;",
              ">": "&gt;",
              '"': "&quot;",
              "'": "&#39;",
            })[character],
        );

      // One vertical 1–8 peg scale, with the selected height highlighted.
      function makeScale(height, compact = false) {
        const scaleHeight = compact ? 190 : 220;
        const rowHeight = compact ? 21 : 24;

        return `
          <div style="
            width:90px;
            height:${scaleHeight}px;
            display:flex;
            flex-direction:column;
            justify-content:space-between;
            align-items:center;
            flex-shrink:0;
          ">
            ${[1, 2, 3, 4, 5, 6, 7, 8]
              .map(
                (level) => `
                  <div style="
                    width:76px;
                    height:${rowHeight}px;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                    box-sizing:border-box;
                    ${
                      level === height
                        ? "background:rgba(255,220,0,0.45);font-weight:bold;"
                        : ""
                    }
                  ">
                    <span style="
                      font-size:${compact ? 12 : 14}px;
                      width:24px;
                      text-align:right;
                      margin-right:7px;
                    ">${level}</span>
                    <span style="
                      display:block;
                      width:28px;
                      height:2px;
                      background:black;
                    "></span>
                  </div>
                `,
              )
              .join("")}
          </div>`;
      }

      function makePreview(nextTrial) {
        if (!nextTrial) {
          return `
            <div style="
              flex:1;
              min-width:0;
              display:flex;
              flex-direction:column;
              align-items:center;
              justify-content:center;
              padding:20px;
              box-sizing:border-box;
            ">
              <div style="font-size:25px;font-weight:bold;margin-bottom:14px;">
                END OF BLOCK
              </div>
              <div style="font-size:18px;">Prepare for the block break.</div>
            </div>`;
        }

        const nextLabels = nextTrial.bar_labels || [];
        const nextHeights = nextTrial.bar_heights || [];

        if (nextLabels.length !== n || nextHeights.length !== n) {
          return `
            <div style="flex:1;padding:20px;">
              Next trial preview data is incomplete.
            </div>`;
        }

        return `
          <section style="
            flex:1;
            min-width:0;
            display:flex;
            flex-direction:column;
            align-items:center;
            padding:14px 8px;
            box-sizing:border-box;
          ">
            <div style="font-size:24px;font-weight:bold;margin-bottom:10px;">
              NEXT TRIAL
            </div>
            <div style="font-size:20px;margin-bottom:14px;">
              ${nextTrial.prompt || ""}
            </div>

            <div style="
              display:grid;
              grid-template-columns:repeat(4,minmax(92px,1fr));
              gap:4px;
              width:100%;
              max-width:580px;
              align-items:start;
            ">
              ${nextLabels
                .map(
                  (label, index) => `
                    <div style="
                      display:flex;
                      flex-direction:column;
                      align-items:center;
                      min-width:0;
                    ">
                      <div style="font-size:15px;font-weight:bold;margin-bottom:4px;">
                        ${4 - index}
                      </div>
                      <div style="
                        width:100%;
                        min-height:42px;
                        box-sizing:border-box;
                        border:3px solid #222;
                        background:${trial.bg_color};
                        display:flex;
                        align-items:center;
                        justify-content:center;1
                        padding:4px;
                        font-size:14px;
                        overflow-wrap:anywhere;
                      ">${escapeHtml(label)}</div>
                      <div style="margin-top:8px;">
                        ${makeScale(nextHeights[index], true)}
                      </div>
                    </div>
                  `,
                )
                .join("")}
            </div>
          </section>`;
      }

      const conceptRow = concepts
        .map(
          (concept, index) => `
            <div class="concept-option" data-concept-index="${index}" style="
              flex:1;
              min-width:0;
              min-height:46px;
              box-sizing:border-box;
              background:#e8e8e8;
              border:1px solid #333;
              cursor:grab;
              display:flex;
              align-items:center;
              justify-content:center;
              text-align:center;
              padding:5px;
              margin:0 5px;
              font-size:16px;
              color:#111;
            ">${escapeHtml(concept)}</div>
          `,
        )
        .join("");

      const currentColumns = labels
        .map(
          (label, index) => `
            <div class="bar-column" style="
              flex:1;
              min-width:0;
              display:flex;
              flex-direction:column;
              align-items:center;
            ">
              <div style="
                font-size:18px;
                font-weight:bold;
                height:27px;
              ">${4 - index}</div>

              <div class="concept-receiver" data-index="${index}" style="
                width:92%;
                min-height:52px;
                box-sizing:border-box;
                background:#f2f2f2;
                border:2px dashed #777;
                display:flex;
                align-items:center;
                justify-content:center;
                text-align:center;
                padding:4px;
                font-size:14px;
                overflow-wrap:anywhere;
              "><span style="color:#888;">Drop concept</span></div>

              <div style="
                width:92%;
                min-height:66px;
                margin-top:8px;
                box-sizing:border-box;
                border:3px solid #222;
                background:${trial.bg_color};
                display:flex;
                align-items:center;
                justify-content:center;
                text-align:center;
                padding:6px;
                font-size:18px;
                overflow-wrap:anywhere;
              ">${escapeHtml(label)}</div>

              <div style="margin-top:10px;">
                ${makeScale(heights[index])}
              </div>
            </div>
          `,
        )
        .join("");

      display_element.innerHTML = `
        <div style="
          width:100%;
          min-height:100vh;
          background:${trial.bg_color};
          color:#111;
          display:flex;
          flex-direction:column;
          box-sizing:border-box;
          text-align:center;
        ">
          <div style="
            padding:8px 18px;
            font-size:19px;
            line-height:1.35;
            flex-shrink:0;
          ">${trial.prompt || ""}</div>

          <div style="
            flex:1;
            min-height:0;
            display:flex;
            box-sizing:border-box;
          ">
            <section style="
              flex:1;
              min-width:0;
              display:flex;
              flex-direction:column;
              align-items:center;
              padding:8px 12px;
              box-sizing:border-box;
            ">
              <div style="font-size:23px;font-weight:bold;margin-bottom:8px;">
                CURRENT TRIAL
              </div>

              <!-- Concepts appear in one row at the top. -->
              <div id="concept-row" style="
                width:100%;
                max-width:760px;
                display:flex;
                justify-content:space-between;
                margin-bottom:8px;
              ">${conceptRow}</div>

              <div style="
                width:100%;
                max-width:760px;
                display:flex;
                justify-content:space-between;
                margin-bottom:8px;
              ">
                <button id="reset-labels" type="button" style="padding:7px 12px;cursor:pointer;">
                  Reset labels
                </button>
                <button id="submit-trial" type="button" disabled style="
                  padding:7px 18px;
                  opacity:.4;
                  cursor:not-allowed;
                ">Submit</button>
              </div>

              <!-- Each column reads top to bottom: 4–1, response, texture, pegs. -->
              <div id="current-columns" style="
                width:100%;
                max-width:760px;
                flex:1;
                display:flex;
                justify-content:space-between;
                align-items:flex-start;
                gap:6px;
              ">${currentColumns}</div>
            </section>

            <div style="
              width:3px;
              background:#222;
              margin:12px 0;
              flex-shrink:0;
            "></div>

            ${makePreview(trial.next_trial)}
          </div>
        </div>`;

      const $root = $(display_element);
      const $slots = $root.find(".concept-receiver");
      const $submit = $root.find("#submit-trial");

      function updateSubmit() {
        const filled = $slots.filter(function () {
          return $(this).attr("data-filled") === "true";
        }).length;
        const complete = filled === n;

        $submit.prop("disabled", !complete).css({
          opacity: complete ? 1 : 0.4,
          cursor: complete ? "pointer" : "not-allowed",
        });
      }

      let selectedConceptIndex = null;

      function updateSubmit() {
        const complete =
          $slots.filter(function () {
            return $(this).attr("data-filled") === "true";
          }).length === n;

        $submit.prop("disabled", !complete).css({
          opacity: complete ? 1 : 0.4,
          cursor: complete ? "pointer" : "not-allowed",
        });
      }

      function updateConceptSelection() {
        $root.find(".concept-option").each(function () {
          const index = Number($(this).attr("data-concept-index"));
          const selected = index === selectedConceptIndex;

          $(this).css({
            outline: selected ? "4px solid #ffcc00" : "none",
            background: selected ? "#fff1a8" : "#e8e8e8",
            cursor: "pointer",
          });
        });
      }

      $root.find(".concept-option").on("click", function () {
        const clickedIndex = Number($(this).attr("data-concept-index"));

        // Clicking the selected concept again deselects it.
        selectedConceptIndex =
          selectedConceptIndex === clickedIndex ? null : clickedIndex;

        updateConceptSelection();
      });

      $slots.on("click", function () {
        if (selectedConceptIndex === null) return;

        const $slot = $(this);
        const concept = concepts[selectedConceptIndex];

        // If this concept was already assigned to another box, clear that box.
        $slots.each(function () {
          if (
            $(this).attr("data-concept-index") === String(selectedConceptIndex)
          ) {
            $(this)
              .removeAttr("data-filled data-concept-index")
              .html('<span style="color:#888;">Click to assign</span>');
          }
        });

        // Assign the selected concept to this box.
        $slot
          .attr("data-filled", "true")
          .attr("data-concept-index", selectedConceptIndex)
          .text(concept);

        selectedConceptIndex = null;
        updateConceptSelection();
        updateSubmit();
      });

      $root.find("#reset-labels").on("click", function () {
        selectedConceptIndex = null;

        $slots
          .removeAttr("data-filled data-concept-index")
          .html('<span style="color:#888;">Click to assign</span>');

        updateConceptSelection();
        updateSubmit();
      });
      $root.find("#reset-labels").on("click", () => {
        $slots
          .removeAttr("data-filled")
          .html('<span style="color:#888;">Drop concept</span>');
        $root.find(".concept-option").show();
        updateSubmit();
      });

      const plugin = this;

      $submit.on("click", function () {
        if (finished || $(this).prop("disabled")) return;
        finished = true;

        const responses = $slots
          .map(function () {
            return $(this).find(".placed-concept").text().trim();
          })
          .get();

        const trialData = {
          rt: Math.round(performance.now() - startTime),
          prompt: trial.prompt,
          label_options: JSON.stringify(concepts),
          bar_labels: JSON.stringify(labels),
          bar_heights: JSON.stringify(heights),
          label_responses: JSON.stringify(responses),
          slot_numbers: JSON.stringify([4, 3, 2, 1]),
        };

        display_element.innerHTML = "";
        plugin.jsPsych.finishTrial(trialData);
      });
    }
  }

  AssignmentInferenceMatchTactilePlugin.info = info;
  return AssignmentInferenceMatchTactilePlugin;
})(jsPsychModule);
