// Default na feedback form (Level I Evaluation Instrument).
// Function ito para laging bago ang kopya at hindi mabago ang orihinal.
export function buildDefaultFeedbackForm(eventTitle = "") {
  return {
    title: "TRAINING ON BASIC PARLIAMENTARY PROCEDURES",
    description:
      "This training is specifically intended for all Department Heads/Heads of Offices, with your one (1) Division Head/Next-in-Rank, to enhance understanding of basic parliamentary rules and procedures, promote orderly, productive, and effective meetings, facilitate the proper deliberation of matters, and objective decision-making.",
    sections: [
      {
        title: "",
        description: "",
        items: [],
      },
      {
        title: "CHRMO (FACILITATORS)",
        description: "",
        items: [
          {
            type: "title_description",
            title: "Level I Evaluation Instrument",
            description:
              "Please select the following choices that indicates your impressions of the items listed below.",
          },
          {
            type: "question",
            question:
              "The content of the training/briefing effectively met my expectations and aligned with the objectives of the session.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question: "Topics are relevant to my work/task.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question: "The contents were organized and easy to follow.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question: "OVERALL RATING: TOPIC (5 Highest, 1 Lowest)",
            question_type: "rating",
            is_required: true,
            is_open: true,
            rating_scale: 5,
            rating_icon: "star",
            options: [],
          },

          {
            type: "title_description",
            title: "CHRMO (FACILITATORS)",
            description: " ",
          },
          {
            type: "question",
            question:
              "The facilitators are able to disseminate the communication pertaining to the L&D Intervention.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question:
              "The facilitators address queries and concern adequately.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question:
              "The facilitators appropriately provided the needs before, during and after the training.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question: "OVERALL RATING: FACILITATORS  (5 Highest, 1 Lowest)",
            question_type: "rating",
            is_required: true,
            is_open: true,
            rating_scale: 5,
            rating_icon: "star",
            options: [],
          },
          {
            type: "title_description",
            title: "VENUE/PLATFORM, TIME/DURATION and SNACKS/MEALS",
            description: " ",
          },
          {
            type: "question",
            question: "Venue is conducive for learning.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question: "Time allotted is appropriate for learning.",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Strongly Agree" },
              { option_text: "Agree" },
              { option_text: "Disagree" },
              { option_text: "Strongly disagree" },
            ],
          },
          {
            type: "question",
            question:
              "OVERALL RATING:  VENUE/PLATFORM and TIME/DURATION  (5 Highest, 1 Lowest)",
            question_type: "rating",
            is_required: true,
            is_open: true,
            rating_scale: 5,
            rating_icon: "star",
            options: [],
          },
          {
            type: "question",
            question:
              "How satisfied are you with the quality, taste, and variety of the meals and snacks served during the training?",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Very satisfied" },
              { option_text: "Satisfied" },
              { option_text: "Dissatisfied" },
              { option_text: "Very dissatisfied" },
            ],
          },
          {
            type: "question",
            question:
              "Please share your comments or suggestions regarding the meals and snacks provided during the training. Your feedback will help us improve our food services for future training activities.",
            question_type: "paragraph",
            is_required: true,
            is_open: true,
            options: [],
          },
          {
            type: "title_description",
            title: "Additional Feedback",
            description: "",
          },
          {
            type: "question",
            question: "How do you rate the overall seminar?",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Excellent" },
              { option_text: "High Average" },
              { option_text: "Good" },
              { option_text: "Poor" },
              { option_text: "Fair" },
            ],
          },
          {
            type: "question",
            question:
              "Will you recommend the same training/conference/seminar to other government employees?",
            question_type: "radio",
            is_required: true,
            is_open: true,
            options: [
              { option_text: "Highly Recommended" },
              { option_text: "Can be considered an option but not a Priority" },
            ],
          },
          {
            type: "question",
            question: "Comments/Suggestion:",
            question_type: "paragraph",
            is_required: true,
            is_open: true,
            options: [],
          },
        ],
      },
      {
        title: "TRAINING ON BASIC PARLIAMENTARY PROCEDURES",
        description: "",
        items: [
          {
            type: "title_description",
            title:
              "RESOURCE SPEAKER AND TRAINING/COURSE PROVIDER EVALUATION FORM",
            description:
              "Please select the option that best reflects your rating of the speaker during the Program. Rating Scale:    5-Excellent  4-Very Satisfactory   3-Satisfactory    2-Unsatisfactory  1-Poor ",
          },
          {
            type: "title_description",
            title: "REY A. BUHION - SECRETARY TO THE SANGGUNIAN",
            description: "Kindly Indicate your rating below.",
          },
          {
            type: "question",
            question: "Factors",
            question_type: "multiple_choice_grid",
            is_required: true,
            is_open: true,
            options: [],
            rows: [
              { row_text: "Mastery of the subject matter" },
              { row_text: "Ability to involve and interact with participants" },
              { row_text: "Ability to make sessions interesting" },
              { row_text: "Ability to handle participants' questions" },
              { row_text: "Voice projection" },
              // idagdag dito ang iba pang rows
            ],
            columns: [
              { column_text: "5" },
              { column_text: "4" },
              { column_text: "3" },
              { column_text: "2" },
              { column_text: "1" },
            ],
          },
          {
            type: "title_description",
            title: "LISA L. SERAFICA - LOCAL LEGISLATIVE STAFF OFFICER IV",
            description: "Kindly Indicate your rating below.",
          },
          {
            type: "question",
            question: "Factors",
            question_type: "multiple_choice_grid",
            is_required: true,
            is_open: true,
            options: [],
            rows: [
              { row_text: "Mastery of the subject matter" },
              { row_text: "Ability to involve and interact with participants" },
              { row_text: "Ability to make sessions interesting" },
              { row_text: "Ability to handle participants' questions" },
              { row_text: "Voice projection" },
              // idagdag dito ang iba pang rows
            ],
            columns: [
              { column_text: "5" },
              { column_text: "4" },
              { column_text: "3" },
              { column_text: "2" },
              { column_text: "1" },
            ],
          },
          {
            type: "question",
            question: "OVERALL RATING FOR SPEAKER  (5 Highest, 1 Lowest)",
            question_type: "rating",
            is_required: true,
            is_open: true,
            rating_scale: 5,
            rating_icon: "star",
            options: [],
          },
          {
            type: "question",
            question: "Comments/Suggestion:",
            question_type: "paragraph",
            is_required: true,
            is_open: true,
            options: [],
          },
        ],
      },
    //      {
    //     title: "LEARNING APPLICATION PLAN (LAP)",
    //     description: "The Learning Application Plan (LAP) outlines how you intend to apply the knowledge, skills, and insights gained from the training or seminar to your actual work.",
    //     items: [
    //             {
    //         type: "title_description",
    //         title: "Competency Category",
    //         description: "This type of training focuses on developing and enhancing the participants’ foundation, managerial, and technical competencies. ✔️ Core ✔️ Technical ✔️ Leadership",
    //       },
    //           {
    //         type: "question",
    //         question: "Significant Learning/Insight:",
    //         question_type: "paragraph",
    //         is_required: true,
    //         is_open: true,
    //         options: [],
    //       },
    //     ],
    //   },
    ],
  };
}
