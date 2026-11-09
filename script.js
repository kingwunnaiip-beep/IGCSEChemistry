
		const form = document.querySelector("#quiz-form");
		const checkButton = document.querySelector("#check-button");
		const selectionHint = document.querySelector("#selection-hint");
		const feedback = document.querySelector("#feedback");
		const answerAnnouncement = document.querySelector("#answer-announcement");
		const quiz = document.querySelector(".quiz");
		const questionCount = document.querySelector("#question-count");
		const questionPaper = document.querySelector("#question-paper");
		const paperCode = document.querySelector("#paper-code");
		const paperSession = document.querySelector("#paper-session");
		const quizLayout = document.querySelector("#quiz-layout");
		const questionNavList = document.querySelector("#question-nav-list");
		const navigatorToggle = document.querySelector("#toggle-navigator");
		const progressTrack = document.querySelector("#progress-track");
		const progressValue = document.querySelector("#progress-value");
		const questionTitle = document.querySelector("#question-title");
		const questionContext = document.querySelector("#question-context");
		const questionLegend = document.querySelector("#question-legend");
		const answerOptions = document.querySelector("#answer-options");
		const nextQuestionButton = document.querySelector("#next-question-button");
		const graphMeasurements = [
			{ intensity: 1, oxygen: 2.5, x: 135, y: 234 },
			{ intensity: 4, oxygen: 7, x: 277, y: 126 },
			{ intensity: 8, oxygen: 9, x: 466, y: 78 },
			{ intensity: 11, oxygen: 9, x: 608, y: 78 }
		];
		const decreaseTextButton = document.querySelector("#decrease-text");
		const increaseTextButton = document.querySelector("#increase-text");
		const resetTextButton = document.querySelector("#reset-text");
		const textSizeValue = document.querySelector("#text-size-value");
		const defaultTextScale = 1;
		let textScale = defaultTextScale;
		let currentQuestionIndex = 0;

// Call only on an explicit answer check. Navigation and answer changes call clearAnswerCue().
(() => {
    const cue = document.getElementById("answer-cue");
    const icon = document.getElementById("answer-cue-icon");
    const label = document.getElementById("answer-cue-label");
    const soundToggle = document.getElementById("sound-toggle");
    const activeNotes = new Set();
    let soundEnabled = true;
    let context = null;
    let cueTimer = 0;
    let sequence = 0;

    function releaseNote(note, stop) {
        note.oscillator.onended = null;
        if (stop) {
            try { note.oscillator.stop(); } catch (_) { /* Already stopped or not started. */ }
        }
        try { note.oscillator.disconnect(); } catch (_) { /* A disconnected node is harmless. */ }
        try { note.gain.disconnect(); } catch (_) { /* A disconnected node is harmless. */ }
        activeNotes.delete(note);
    }

    function stopAudio() {
        activeNotes.forEach((note) => releaseNote(note, true));
    }

    function clearAnswerCue() {
        sequence += 1;
        clearTimeout(cueTimer);
        cueTimer = 0;
        if (cue) {
            cue.hidden = true;
            cue.classList.remove("is-correct", "is-incorrect");
        }
        stopAudio();
    }

    function scheduleTone(audio, tone, deadline) {
        const remaining = (deadline - performance.now()) / 1000;
        const duration = Math.min(tone.duration, remaining - tone.offset - .01);
        if (duration < .04) return;
        let oscillator;
        let gain;
        let note;
        try {
            oscillator = audio.createOscillator();
            gain = audio.createGain();
            note = { oscillator, gain };
            activeNotes.add(note);
            const start = audio.currentTime + .01 + tone.offset;
            const end = start + duration;
            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(tone.frequency, start);
            if (tone.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, end);
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(tone.volume, start + Math.min(.012, duration / 4));
            gain.gain.exponentialRampToValueAtTime(.0001, end);
            oscillator.connect(gain);
            gain.connect(audio.destination);
            oscillator.onended = () => releaseNote(note, false);
            oscillator.start(start);
            oscillator.stop(end);
        } catch (_) {
            if (note) releaseNote(note, true);
            else {
                try { oscillator?.disconnect(); } catch (_) { /* Unsupported audio stays silent. */ }
                try { gain?.disconnect(); } catch (_) { /* Unsupported audio stays silent. */ }
            }
        }
    }

    function playSound(isCorrect, ticket, deadline) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!soundEnabled || !Audio) return;
        try {
            if (!context || context.state === "closed") context = new Audio();
            const audio = context;
            // Invoke resume synchronously within the user's Check answer gesture.
            const ready = audio.state === "running" ? Promise.resolve() : audio.resume();
            Promise.resolve(ready).then(() => {
                if (ticket !== sequence || !soundEnabled || performance.now() >= deadline || audio.state !== "running") return;
                const tones = isCorrect
                    ? [
                        { frequency: 523.25, offset: 0, duration: .18, volume: .035 },
                        { frequency: 659.25, offset: .10, duration: .20, volume: .035 },
                        { frequency: 783.99, offset: .20, duration: .27, volume: .035 }
                    ]
                    : [{ frequency: 220, endFrequency: 146.83, offset: 0, duration: .34, volume: .05 }];
                tones.forEach((tone) => scheduleTone(audio, tone, deadline));
            }).catch(() => { /* Browser audio restrictions must not interrupt the quiz. */ });
        } catch (_) { /* Unsupported or blocked Web Audio leaves the visual cue available. */ }
    }

    function showAnswerCue(isCorrect) {
        clearAnswerCue();
        if (!cue) return;
        const ticket = sequence;
        const deadline = performance.now() + 800;
        // Cold audio setup can block briefly; finish it before starting the visual cue.
        playSound(Boolean(isCorrect), ticket, deadline);
        if (icon) icon.textContent = isCorrect ? "✓" : "✕";
        if (label) label.textContent = isCorrect ? "Correct!" : "Incorrect";
        cue.hidden = false;
        void cue.offsetWidth;
        cue.classList.add(isCorrect ? "is-correct" : "is-incorrect");
        cueTimer = setTimeout(clearAnswerCue, 800);
    }

    function updateSoundToggle() {
        if (!soundToggle) return;
        soundToggle.setAttribute("aria-pressed", String(soundEnabled));
        soundToggle.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
        soundToggle.setAttribute("aria-label", soundEnabled ? "Sound effects on. Turn sound off." : "Sound effects off. Turn sound on.");
    }

    soundToggle?.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        if (!soundEnabled) {
            sequence += 1;
            stopAudio();
        }
        updateSoundToggle();
    });

    window.showAnswerCue = showAnswerCue;
    window.clearAnswerCue = clearAnswerCue;
    updateSoundToggle();
})();


const questions = [
  {
    "chapter": "States of Matter · Gas behaviour",
    "title": "A sample of helium gas is placed in a free-moving gas syringe.",
    "legend": "",
    "context": "<p class=\"scenario\">The temperature of the helium is increased. The pressure of the helium does not change.</p><p class=\"scenario\"><strong>Which statement is correct?</strong></p>",
    "options": [
      "The volume of helium decreases, and the helium atoms get closer together.",
      "The volume of helium decreases, and the helium atoms get further apart.",
      "The volume of helium increases, and the helium atoms get closer together.",
      "The volume of helium increases, and the helium atoms get further apart."
    ],
    "correct": "D",
    "answer": "D. The volume of helium increases, and the helium atoms get further apart.",
    "explanation": "<p class=\"definition\"><strong>Charles’s law:</strong> at constant pressure, the volume of a gas increases as its temperature increases.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Heating gives helium atoms greater average kinetic energy.</li><li>More energetic collisions push the freely moving piston outwards.</li><li>The volume increases while the number of atoms stays the same, so their average separation increases.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q01-fm26.svg\" alt=\"Before and after gas syringe heating at constant pressure with a movable piston\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Both volume and spacing go the wrong way.</li><li><strong>B.</strong> If the gas occupies less space, its average spacing cannot increase in this situation.</li><li><strong>C.</strong> Expansion does not make the average spacing smaller.</li><li><strong>D.</strong> Correct: expansion creates more space per gas atom.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> At constant pressure: higher temperature → greater gas volume → atoms farther apart.</p>",
    "paperNumber": 1
  },
  {
    "chapter": "States of Matter · Diffusion",
    "title": "Ammonia and hydrogen chloride diffuse from opposite ends of a tube. What is the first colour of the damp universal indicator, and which molecules move faster?",
    "legend": "Compare diffusion rates and indicator colours",
    "context": "<p class=\"scenario\">Hydrogen chloride forms an acid in water; ammonia forms an alkali. Compare the molecules reaching the paper first.</p>",
    "options": [
      "NH₃ arrives first; blue",
      "NH₃ arrives first; red",
      "HCl arrives first; blue",
      "HCl arrives first; red"
    ],
    "correct": "A",
    "answer": "A. NH₃ arrives first; blue",
    "explanation": "<p class=\"definition\"><strong>Diffusion:</strong> gas particles spread from regions of higher to lower concentration by random movement. At the same temperature, lighter gas molecules diffuse faster.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Calculate Mᵣ(NH₃) = 14 + 3(1) = <strong>17</strong>.</li><li>Calculate Mᵣ(HCl) = 1 + 35.5 = <strong>36.5</strong>.</li><li>Lighter ammonia molecules spread faster and reach the paper first.</li><li>Dissolved ammonia forms an alkaline solution, so damp universal indicator changes towards <strong>blue</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q02-fm26.svg\" alt=\"Diffusion tube with NH3, HCl, and universal indicator showing a blue first colour\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: the lighter alkaline gas reaches the indicator first.</li><li><strong>B.</strong> Ammonia is alkaline; a red indicator shows acidic conditions.</li><li><strong>C.</strong> Hydrogen chloride is heavier and slower than ammonia.</li><li><strong>D.</strong> HCl would produce an acidic colour but is not the first to arrive.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Lighter gas → faster diffusion. Ammonia is alkaline (blue); hydrogen chloride is acidic (red).</p>",
    "paperNumber": 2,
    "questionVisual": "<figure class=\"question-original-figure\"><a href=\"images/question-02-original.png\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Open diagram full size\"><img src=\"images/question-02-original.png\" alt=\"Original diffusion-tube diagram: cotton soaked in hydrochloric acid on the left, damp universal indicator at centre and concentrated ammonia on right\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Original question diagram: © Cambridge University Press & Assessment 2026 (provided by user). <a href=\"https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-march/0620_m26_qp_22.pdf\" target=\"_blank\" rel=\"noopener noreferrer\">Source paper</a> · <a href=\"images/question-02-original.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "tableHeaders": [
      "Colour of universal indicator paper",
      "Reason"
    ],
    "tableRows": [
      [
        "blue",
        "Ammonia molecules move more quickly than hydrogen chloride molecules."
      ],
      [
        "red",
        "Ammonia molecules move more quickly than hydrogen chloride molecules."
      ],
      [
        "blue",
        "Hydrogen chloride molecules move more quickly than ammonia molecules."
      ],
      [
        "red",
        "Hydrogen chloride molecules move more quickly than ammonia molecules."
      ]
    ]
  },
  {
    "chapter": "Atoms, Elements and Compounds · Ions",
    "title": "A Group II metal forms an X²⁺ ion. Which quantity must have the greatest numerical value?",
    "legend": "Compare subatomic particle counts",
    "context": "<p class=\"scenario\">X²⁺ means the neutral Group II atom has lost two electrons.</p>",
    "options": [
      "Nucleon (mass) number",
      "Number of electrons",
      "Number of neutrons",
      "Proton (atomic) number"
    ],
    "correct": "A",
    "answer": "A. Nucleon (mass) number",
    "explanation": "<p class=\"definition\"><strong>Nucleon number = protons + neutrons.</strong> A positive ion has fewer electrons than protons because it has lost electrons.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>For Group II element X, the ion has <strong>p</strong> protons and <strong>p − 2</strong> electrons.</li><li>The nucleon number is <strong>p + n</strong>, the sum of protons and neutrons.</li><li>The mass number exceeds either the proton count or the neutron count for a Group II atom, and it also exceeds the electron count.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q03-fm26.svg\" alt=\"Comparison of proton neutron electron counts for a generic Group II positive ion\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: it combines the numbers of protons and neutrons.</li><li><strong>B.</strong> X²⁺ has lost two electrons, reducing its electron count.</li><li><strong>C.</strong> Neutrons are only one part of the nucleon number.</li><li><strong>D.</strong> The proton number is less than the total nucleon number.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Mass number = protons + neutrons; a 2+ ion has lost two electrons.</p>",
    "paperNumber": 3
  },
  {
    "chapter": "Chemical Bonding · Formulae",
    "title": "Elements P and Q occupy the positions in the Periodic Table shown below. What formula will their ionic compound have?",
    "legend": "Choose the electrically neutral formula",
    "context": "",
    "options": [
      "QP",
      "Q₂P",
      "Q₇P",
      "QP₇"
    ],
    "correct": "A",
    "answer": "A. QP",
    "explanation": "<p class=\"definition\">Group I atoms normally form <strong>Q⁺</strong> ions and Group VII atoms normally form <strong>P⁻</strong> ions.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Q loses one electron to form Q⁺.</li><li>P gains one electron to form P⁻.</li><li>One positive charge balances one negative charge, giving a <strong>1:1</strong> ratio.</li><li>Write the positive ion first: <strong>QP</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q04-fm26.svg\" alt=\"Periodic Table Group I and Group VII forming Q+ and P− ions and neutral QP formula\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct; 1 positive and 1 negative charge cancel.</li><li><strong>B.</strong> Two Q⁺ ions would give a total charge of +1 alongside one P⁻.</li><li><strong>C.</strong> Seven Q⁺ ions cannot balance one P⁻.</li><li><strong>D.</strong> Seven P⁻ ions cannot balance a single Q⁺.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Group I (+1) + Group VII (−1) → formula QP, not Q₂P or QP₇.</p>",
    "paperNumber": 4,
    "questionVisual": "<figure class=\"question-original-figure\"><a href=\"images/question-04-exam-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Open diagram full size\"><img src=\"images/question-04-exam-redraw.svg\" alt=\"Periodic table positions of P in group VII and Q in group I\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Exam-style redraw based on the paper; not the original Cambridge illustration. <a href=\"https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-march/0620_m26_qp_22.pdf\" target=\"_blank\" rel=\"noopener noreferrer\">Source paper</a> · <a href=\"images/question-04-exam-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>"
  },
  {
    "chapter": "Chemical Bonding · Molecular properties",
    "title": "Which row is typical of a simple molecular substance?",
    "legend": "Recognise low melting/boiling points and low conductivity",
    "context": "<p class=\"scenario\">The listed numerical values are illustrative property sets corresponding to the February/March paper concept.</p>",
    "options": [
      "Melts at −39 °C, boils at 357 °C, conducts electricity well",
      "Melts at 3550 °C, boils at 4830 °C, poor conductor",
      "Melts at 11 °C, boils at 181 °C, poor conductor",
      "Melts at 97 °C, boils at 882 °C, conducts electricity well"
    ],
    "correct": "C",
    "answer": "C. Melts at 11 °C, boils at 181 °C, poor conductor",
    "explanation": "<p class=\"definition\">Simple molecular substances have <strong>weak intermolecular forces</strong>, giving comparatively low melting and boiling points, and normally lack mobile charge carriers.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Identify the expected combination: <strong>low melting point + low boiling point + poor conductivity</strong>.</li><li>A and D are conductors, so they do not fit a typical simple molecular compound.</li><li>B has extremely high melting and boiling points, suggesting a giant structure.</li><li>C has low phase-change temperatures and is a poor conductor.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q05-fm26.svg\" alt=\"Weak attractions between simple molecules versus a strong giant covalent structure\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Conductivity is inconsistent with ordinary simple molecular compounds.</li><li><strong>B.</strong> The very high temperatures suggest a giant structure.</li><li><strong>C.</strong> Correct: relatively low temperatures and poor conduction.</li><li><strong>D.</strong> It conducts well and has a high boiling point.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Simple molecular = low melting/boiling points + generally no electrical conduction.</p>",
    "paperNumber": 5,
    "tableHeaders": [
      "Melting point / °C",
      "Boiling point / °C",
      "Electrical conductivity at r.t.p."
    ],
    "tableRows": [
      [
        "−39",
        "357",
        "good"
      ],
      [
        "3550",
        "4830",
        "poor"
      ],
      [
        "11",
        "181",
        "poor"
      ],
      [
        "97",
        "882",
        "good"
      ]
    ]
  },
  {
    "chapter": "Chemical Bonding · Giant covalent",
    "title": "Diamond and silicon(IV) oxide have an important structural similarity. Which statement describes it?",
    "legend": "Identify the bonding arrangement in giant networks",
    "context": "<p class=\"scenario\">Diamond is a form of carbon. Silicon(IV) oxide is written as SiO₂.</p>",
    "options": [
      "Both consist of separate molecules linked by weak attractions",
      "Both consist of planes that slide across one another easily",
      "Both consist of freely mobile positive and negative ions",
      "Each carbon in diamond and each silicon in SiO₂ forms four covalent bonds"
    ],
    "correct": "D",
    "answer": "D. Each carbon in diamond and each silicon in SiO₂ forms four covalent bonds",
    "explanation": "<p class=\"definition\"><strong>Giant covalent structures</strong> are networks of atoms linked by strong covalent bonds throughout the solid.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Each carbon atom in diamond is covalently bonded to four other carbon atoms.</li><li>In silicon dioxide, each silicon atom is covalently bonded to four oxygen atoms; each oxygen bridges two silicon atoms.</li><li>This strong three-dimensional network explains their high melting points and hardness.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q06-fm26.svg\" alt=\"Giant covalent networks with a diamond carbon centre and silicon dioxide silicon centre both with four bonds\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> These substances are giant covalent structures, not separate small molecules.</li><li><strong>B.</strong> Sliding layers describe graphite, not diamond or SiO₂.</li><li><strong>C.</strong> They are not giant ionic lattices with mobile ions.</li><li><strong>D.</strong> Correct: carbon and silicon each have four covalent bonds in their respective networks.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Diamond: C bonded to 4 C; SiO₂: Si bonded to 4 O, O bonded to 2 Si.</p>",
    "paperNumber": 6
  },
  {
    "chapter": "Chemical Bonding · Ionic vs metallic",
    "title": "Solid X is an ionic compound that does not conduct electricity. Solid Y is a metal that does conduct. Which statements about the solids are correct?",
    "legend": "Select the correct combination of statements",
    "context": "<ol class=\"exam-statements\"><li>X is a compound; Y is an element.</li><li>Only X contains ions in a lattice.</li><li>X contains positive and negative ions; Y has positive metal ions and no negative ions.</li></ol>",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "C",
    "answer": "C. 1 and 3 only",
    "explanation": "<p class=\"definition\"><strong>Ionic solids:</strong> a lattice of fixed cations and anions. <strong>Metals:</strong> a lattice of positive metal ions with mobile delocalised electrons.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Statement <strong>1 is true</strong>: the ionic compound X contains different types of ion; the pure metallic element Y has one type of metal atom.</li><li>Statement <strong>2 is false</strong>: metals also contain a regular lattice of positive metal ions.</li><li>Statement <strong>3 is true</strong>: the mobile delocalised electrons allow Y to conduct electricity.</li><li>Choose <strong>1 and 3 only</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q07-fm26.svg\" alt=\"Fixed positive negative ions compared with metal lattice of positive ions and mobile electrons\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Includes false statement 2.</li><li><strong>B.</strong> Omits the true statement 3 and includes false 2.</li><li><strong>C.</strong> Correct: only statements 1 and 3.</li><li><strong>D.</strong> Includes false statement 2 and omits true statement 1.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Both ionic solids and metals have lattices; metals conduct through delocalised electrons.</p>",
    "paperNumber": 7
  },
  {
    "chapter": "Chemical Calculations · Percentage yield",
    "title": "A student burns magnesium and calculates a theoretical yield of 10 g of magnesium oxide. Which expression correctly calculates percentage yield?",
    "legend": "Identify actual yield compared with theoretical yield",
    "context": "<p class=\"scenario\">The theoretical mass expected is 10.0 g. The actual yield is determined experimentally.</p>",
    "options": [
      "(Mᵣ of Mg ÷ Mᵣ of MgO) × 100",
      "(Actual MgO mass ÷ original Mg mass) × 100",
      "(Actual MgO mass ÷ 10.0 g) × 100",
      "(Mass of pure MgO ÷ all products) × 100"
    ],
    "correct": "C",
    "answer": "C. (Actual MgO mass ÷ 10.0 g) × 100",
    "explanation": "<p class=\"definition\"><strong>Percentage yield = (actual yield ÷ theoretical yield) × 100%.</strong> Both masses must use the same units.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Theoretical yield is the maximum expected product mass for the given reaction calculation: <strong>10.0 g</strong>.</li><li>Actual yield is the measured product mass.</li><li>Divide actual by theoretical, then multiply by 100.</li><li>Example: actual 8.0 g would give (8.0 ÷ 10.0) × 100 = <strong>80%</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q08-fm26.svg\" alt=\"Two masses on a scale showing theoretical 10g and actual 8g, calculating 80 percent yield\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Relative masses are used in mole calculations, not directly as a yield ratio.</li><li><strong>B.</strong> Compares product mass with starting magnesium mass, not the expected product mass.</li><li><strong>C.</strong> Correct: measured product divided by theoretical product.</li><li><strong>D.</strong> This describes a purity comparison rather than percentage yield.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Percentage yield = actual ÷ theoretical × 100; percentage purity is a different formula.</p>",
    "paperNumber": 8
  },
  {
    "chapter": "Chemical Calculations · Limiting reactant",
    "title": "4.55 g of zinc is reacted with 50 cm³ of 2.25 mol/dm³ hydrochloric acid. Calculate the volume of hydrogen produced at r.t.p.",
    "legend": "Find the limiting reagent before calculating gas volume",
    "context": "<p class=\"exam-equation\">Zn + 2HCl → ZnCl₂ + H₂</p>",
    "options": [
      "1.35 dm³",
      "1.68 dm³",
      "2.70 dm³",
      "3.36 dm³"
    ],
    "correct": "A",
    "answer": "A. 1.35 dm³",
    "explanation": "<p class=\"definition\">A <strong>limiting reactant</strong> runs out first and determines the maximum product yield.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Zn: 4.55 ÷ 65 = <strong>0.0700 mol</strong>.</li><li>HCl: 50.0 ÷ 1000 × 2.25 = <strong>0.1125 mol</strong>.</li><li>0.0700 mol Zn would need 0.140 mol HCl, but only 0.1125 mol is available. Therefore <strong>HCl is limiting</strong>.</li><li>From 2HCl : 1H₂, n(H₂) = 0.1125 ÷ 2 = <strong>0.05625 mol</strong>.</li><li>Volume H₂ = 0.05625 × 24 = <strong>1.35 dm³</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q09-fm26.svg\" alt=\"Stoichiometric reaction bar of zinc versus hydrochloric acid showing HCl limiting and final hydrogen 1.35 cubic decimetres\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: use HCl as the limiting reactant.</li><li><strong>B.</strong> 1.68 dm³ is obtained by wrongly treating all zinc as the limiting reactant.</li><li><strong>C.</strong> Too large: it misses the 2:1 HCl:H₂ ratio.</li><li><strong>D.</strong> Too large: it assumes more hydrogen than either reactant can supply.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Check the limiting reactant before using gas volume = moles × 24 dm³.</p>",
    "paperNumber": 9
  },
  {
    "chapter": "Electrochemistry · Electrolysis",
    "title": "In the electrolytic apparatus shown, oxidation happens at electrode 1 and reduction at electrode 2. Which directions do electrons and positive ions move?",
    "legend": "Remember AN OX / RED CAT and cation migration",
    "context": "<p class=\"scenario\">Electrode 1 = anode (+ in electrolysis); electrode 2 = cathode (− in electrolysis). The battery drives electron movement in the external circuit.</p>",
    "options": [
      "Electrons: 1 → 2; positive ions: 1 → 2",
      "Electrons: 1 → 2; positive ions: 2 → 1",
      "Electrons: 2 → 1; positive ions: 1 → 2",
      "Electrons: 2 → 1; positive ions: 2 → 1"
    ],
    "correct": "A",
    "answer": "A. Electrons: 1 → 2; positive ions: 1 → 2",
    "explanation": "<p class=\"definition\"><strong>Oxidation at the anode produces electrons;</strong> reduction at the cathode uses electrons. <strong>Cations</strong> move towards the negatively charged cathode.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>At electrode 1, oxidation removes electrons from species and releases electrons into the external circuit.</li><li>The power source transfers electrons through the circuit to electrode 2, where reduction consumes them.</li><li>Positive ions in the electrolyte migrate towards electrode 2 (the negative cathode).</li><li>Both directions are <strong>1 → 2</strong> as shown in the schematic.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q10-fm26.svg\" alt=\"Electrolysis cell with powered external wire electron transfer from anode via power source to cathode and ion migration within liquid\" loading=\"lazy\"><figcaption>Original teaching diagram drawn for this practice edition; not the Cambridge exam illustration.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: electron transfer and cation migration are both towards electrode 2 in their respective paths.</li><li><strong>B.</strong> Cations move to the cathode, not to the anode.</li><li><strong>C.</strong> The overall electron-transfer direction is reversed.</li><li><strong>D.</strong> Both directions are reversed.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> AN OX = oxidation at anode; RED CAT = reduction at cathode; cations → cathode.</p>",
    "paperNumber": 10,
    "questionVisual": "<figure class=\"question-original-figure\"><a href=\"images/question-10-exam-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Open diagram full size\"><img src=\"images/question-10-exam-redraw.svg\" alt=\"Electrolysis apparatus showing battery connected to electrode 1 and electrode 2 in electrolyte\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Exam-style redraw based on the paper; not the original Cambridge illustration. <a href=\"https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-march/0620_m26_qp_22.pdf\" target=\"_blank\" rel=\"noopener noreferrer\">Source paper</a> · <a href=\"images/question-10-exam-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "tableHeaders": [
      "Direction of electrons in external circuit",
      "Direction of positive ions in electrolyte"
    ],
    "tableRows": [
      [
        "1 → 2",
        "1 → 2"
      ],
      [
        "1 → 2",
        "2 → 1"
      ],
      [
        "2 → 1",
        "1 → 2"
      ],
      [
        "2 → 1",
        "2 → 1"
      ]
    ]
  },
  {
    "chapter": "Electrochemistry · Fuel cells",
    "title": "Which row states one advantage of a hydrogen–oxygen fuel cell and one advantage of a petrol engine?",
    "legend": "Evaluate the advantages of each energy source",
    "context": "<p class=\"scenario\">The comparison concerns the gases released while the vehicle operates and the typical distance travelled before refuelling.</p>",
    "options": [
      "Fuel cell: longer range on one fill; petrol: no carbon dioxide in exhaust",
      "Fuel cell: widely available hydrogen stations; petrol: no risk of fuel fires",
      "Fuel cell: no CO₂ produced during its operation; petrol: typically greater range on a full tank",
      "Fuel cell: no fire or explosion hazard; petrol: fewer refuelling stations"
    ],
    "correct": "C",
    "answer": "C. Fuel cell: no CO₂ produced during its operation; petrol: typically greater range on a full tank",
    "explanation": "<p class=\"definition\">A hydrogen–oxygen fuel cell combines <strong>hydrogen and oxygen to produce water and electrical energy</strong>. Burning petrol releases carbon dioxide.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>The overall fuel-cell reaction is <strong>2H₂ + O₂ → 2H₂O</strong>; there is no carbon dioxide in the reaction products.</li><li>A petrol engine burns hydrocarbons, producing CO₂ during complete combustion.</li><li>Petrol cars commonly have a longer range for a full tank than many hydrogen fuel-cell vehicles.</li><li>Hydrogen is flammable and hydrogen filling stations are not as common as petrol stations.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q11-fm26.svg\" alt=\"Hydrogen fuel cell forming water and a petrol engine emitting carbon dioxide\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Both claims are incorrect: range does not favour the fuel cell here, and petrol emits CO₂.</li><li><strong>B.</strong> Hydrogen infrastructure is less widespread, and petrol is flammable.</li><li><strong>C.</strong> Correct: fuel-cell exhaust is water; the petrol vehicle can travel farther between fuel stops.</li><li><strong>D.</strong> Hydrogen has fire hazards; petrol has more widespread stations.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Distinguish tailpipe emissions from full life-cycle impacts: hydrogen production can still generate CO₂.</p>",
    "paperNumber": 11,
    "tableHeaders": [
      "Hydrogen–oxygen fuel cell",
      "Petrol engine"
    ],
    "tableRows": [
      [
        "longer driving range on a full tank",
        "no carbon dioxide produced"
      ],
      [
        "more filling stations available",
        "no risk of explosion"
      ],
      [
        "no CO₂ produced at the vehicle",
        "typically longer range between fuel stops"
      ],
      [
        "no fire or explosion hazard",
        "more filling stations available"
      ]
    ]
  },
  {
    "chapter": "Chemical Energetics · Activation energy",
    "title": "Which description best defines activation energy in a chemical reaction?",
    "legend": "Choose the definition of activation energy",
    "context": "<p class=\"scenario\">Imagine a reaction profile with an energy barrier between reactants and products.</p>",
    "options": [
      "The greatest amount of energy that can be released by a reaction",
      "The greatest amount of energy that a reaction can absorb",
      "The least energy colliding reacting particles require for a successful reaction",
      "The least energy released when new chemical bonds are formed"
    ],
    "correct": "C",
    "answer": "C. The least energy colliding reacting particles require for a successful reaction",
    "explanation": "<p class=\"definition\"><strong>Activation energy (Eₐ)</strong> is the minimum energy that colliding particles must possess for a reaction to occur.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>A collision must have energy at least equal to the activation energy.</li><li>On an energy profile, Eₐ is the vertical difference from the reactant energy level to the peak of the curve.</li><li>A catalyst increases the reaction rate by providing a different route with lower activation energy.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q12-fm26.svg\" alt=\"Energy profile graph showing activation-energy barrier and minimum collision energy\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Activation energy is a threshold, not the maximum heat released.</li><li><strong>B.</strong> It is not the maximum energy absorbed in an endothermic process.</li><li><strong>C.</strong> Correct: colliding particles need at least this minimum energy to react.</li><li><strong>D.</strong> Making bonds releases energy, but this is not what activation energy means.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Eₐ is measured from reactants up to the top of the energy barrier, not between reactants and products.</p>",
    "paperNumber": 12
  },
  {
    "chapter": "Chemical Energetics · Bond energies",
    "title": "For 2H₂O₂ → 2H₂O + O₂, what is the enthalpy change, calculated using these bond energies?",
    "legend": "Calculate ΔH from bonds broken and formed",
    "context": "<table class=\"paper-data-table\"><caption>Bond energies for the decomposition of hydrogen peroxide</caption><thead><tr><th>Bond</th><th>Bond energy / kJ mol⁻¹</th></tr></thead><tbody><tr><td>O–H</td><td>460</td></tr><tr><td>O–O</td><td>150</td></tr><tr><td>O=O</td><td>496</td></tr></tbody></table>",
    "options": [
      "−346 kJ",
      "−196 kJ",
      "+196 kJ",
      "+346 kJ"
    ],
    "correct": "B",
    "answer": "B. −196 kJ",
    "explanation": "<p class=\"definition\"><strong>ΔH ≈ total bond energy of bonds broken − total bond energy of bonds formed.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li><strong>Broken:</strong> reactants contain four O–H bonds and two O–O bonds: 4(460) + 2(150) = <strong>2140 kJ</strong>.</li><li><strong>Formed:</strong> products contain four O–H bonds in two water molecules and one O=O bond: 4(460) + 496 = <strong>2336 kJ</strong>.</li><li><strong>ΔH = 2140 − 2336 = −196 kJ.</strong> The negative sign confirms an exothermic reaction.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q13-fm26.svg\" alt=\"Bond energy counting diagram two hydrogen peroxide molecules versus two water molecules and oxygen\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> −346 results from a bond-count or subtraction error.</li><li><strong>B.</strong> Correct: the same four O–H bonds cancel, leaving 2(150) − 496 = −196 kJ.</li><li><strong>C.</strong> The magnitude is right but the sign is wrong; more energy is released than supplied.</li><li><strong>D.</strong> Both magnitude and sign are wrong.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Bonds broken TAKE IN energy. Bonds made RELEASE energy. Negative ΔH means exothermic.</p>",
    "paperNumber": 13
  },
  {
    "chapter": "Reversible Reactions · Haber process",
    "title": "Which row identifies the conventional sources of nitrogen and hydrogen used in the Haber process?",
    "legend": "Identify the usual industrial feedstocks",
    "context": "<p class=\"scenario\">The Haber reaction is N₂ + 3H₂ ⇌ 2NH₃. Choose the sources normally used in conventional large-scale manufacture.</p>",
    "options": [
      "Nitrogen from nitrate compounds; hydrogen from water",
      "Nitrogen from nitrate compounds; hydrogen from methane",
      "Nitrogen from air; hydrogen mainly from water electrolysis",
      "Nitrogen from air; hydrogen mainly from natural gas (methane)"
    ],
    "correct": "D",
    "answer": "D. Nitrogen from air; hydrogen mainly from natural gas (methane)",
    "explanation": "<p class=\"definition\">In conventional ammonia production, <strong>nitrogen is separated from air</strong> and <strong>hydrogen is commonly made from natural gas</strong>, mainly by steam reforming methane.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Air is about <strong>78% nitrogen</strong>, making it an economical source of N₂.</li><li>Natural gas contains methane (CH₄), which reacts with steam to generate hydrogen-rich gas.</li><li>Hydrogen can also be produced by water electrolysis, but it is not the usual conventional source described here.</li><li>The product NH₃ is formed using an iron catalyst under suitable temperature and pressure.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q14-fm26.svg\" alt=\"Schematic air nitrogen and natural gas methane feeding ammonia Haber reactor\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Nitrogen is taken from air, not normally from nitrates.</li><li><strong>B.</strong> Hydrogen may come from methane but the nitrogen source is wrong.</li><li><strong>C.</strong> Air is correct, but electrolysis is not the usual feedstock route in this conventional process.</li><li><strong>D.</strong> Correct: air supplies nitrogen and methane supplies hydrogen.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Do not confuse the Haber reactant gases (N₂, H₂) with the industrial sources used to obtain them.</p>",
    "paperNumber": 14,
    "tableHeaders": [
      "Source of nitrogen",
      "Source of hydrogen"
    ],
    "tableRows": [
      [
        "nitrates",
        "water"
      ],
      [
        "nitrates",
        "methane"
      ],
      [
        "air",
        "water"
      ],
      [
        "air",
        "methane"
      ]
    ]
  },
  {
    "chapter": "Chemical Reactions · Hydrated salts",
    "title": "A white sample of anhydrous copper(II) sulfate is placed in contact with water. Which statement accurately describes the reaction?",
    "legend": "Distinguish anhydrous salts and hydrated salts",
    "context": "<p class=\"scenario\">Anhydrous means without water of crystallisation; hydrated crystals contain water as part of their structure.</p>",
    "options": [
      "Anhydrous cobalt(II) chloride becomes blue when water is added",
      "Anhydrous cobalt(II) chloride loses its water of crystallisation on heating",
      "Anhydrous copper(II) sulfate becomes hydrated copper(II) sulfate when water is added",
      "Blue anhydrous copper(II) sulfate turns white when water is added"
    ],
    "correct": "C",
    "answer": "C. Anhydrous copper(II) sulfate becomes hydrated copper(II) sulfate when water is added",
    "explanation": "<p class=\"definition\"><strong>White CuSO₄ (anhydrous) + water → blue CuSO₄·5H₂O (hydrated).</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Copper(II) sulfate is <strong>white when anhydrous</strong>, and commonly blue as the pentahydrate.</li><li>Anhydrous cobalt(II) chloride is <strong>blue</strong> and turns pink when hydrated.</li><li>A hydrated salt can lose its water of crystallisation on heating, becoming anhydrous.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q15-fm26.svg\" alt=\"White anhydrous copper sulfate becoming blue hydrated copper sulfate and cobalt chloride colours\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> This reverses the cobalt(II) chloride colour change.</li><li><strong>B.</strong> It is a hydrated salt, not an anhydrous one, that can lose water on heating.</li><li><strong>C.</strong> Correct: the anhydrous salt takes in water to form a hydrate.</li><li><strong>D.</strong> Anhydrous copper(II) sulfate starts white and becomes blue, not the reverse.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Hydration colours: CuSO₄ white → blue; CoCl₂ blue → pink.</p>",
    "paperNumber": 15
  },
  {
    "chapter": "Redox · Oxidising and reducing agents",
    "title": "Acidified manganate(VII) ions react with iron(II) ions. Which row identifies the ion reduced and the reducing agent?",
    "legend": "Follow oxidation numbers and electron transfer",
    "context": "<p class=\"exam-equation\">MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ + 4H₂O + 5Fe³⁺</p>",
    "options": [
      "Reduced: Fe²⁺; reducing agent: Fe²⁺",
      "Reduced: Fe²⁺; reducing agent: MnO₄⁻",
      "Reduced: MnO₄⁻; reducing agent: Fe²⁺",
      "Reduced: MnO₄⁻; reducing agent: MnO₄⁻"
    ],
    "correct": "C",
    "answer": "C. Reduced: MnO₄⁻; reducing agent: Fe²⁺",
    "explanation": "<p class=\"definition\"><strong>Reduction = gain of electrons.</strong> A reducing agent supplies electrons to another species and is itself oxidised.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Fe²⁺ → Fe³⁺ + e⁻: iron(II) <strong>loses</strong> an electron, so it is oxidised.</li><li>Mn in MnO₄⁻ changes from +7 to +2: it <strong>gains</strong> five electrons, so the manganate(VII) ion is reduced.</li><li>Fe²⁺ donates electrons, so it is the <strong>reducing agent</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q16-fm26.svg\" alt=\"Redox electron transfer from Fe2+ to MnO4 minus showing Fe3+ and Mn2+\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Fe²⁺ is oxidised, not reduced.</li><li><strong>B.</strong> Both assignments are incorrect: Fe²⁺ loses electrons and MnO₄⁻ gains them.</li><li><strong>C.</strong> Correct: MnO₄⁻ is reduced and Fe²⁺ is the reducing agent.</li><li><strong>D.</strong> MnO₄⁻ is the oxidising agent, not the reducing agent.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> OIL RIG: oxidation is loss, reduction is gain. The reducing agent is oxidised.</p>",
    "paperNumber": 16,
    "tableHeaders": [
      "Ion reduced",
      "Reducing agent"
    ],
    "tableRows": [
      [
        "Fe²⁺",
        "Fe²⁺"
      ],
      [
        "Fe²⁺",
        "MnO₄⁻"
      ],
      [
        "MnO₄⁻",
        "Fe²⁺"
      ],
      [
        "MnO₄⁻",
        "MnO₄⁻"
      ]
    ]
  },
  {
    "chapter": "Acids, Bases and Salts · Strong acids",
    "title": "Which pair of statements correctly describes aqueous hydrochloric acid?",
    "legend": "Identify statements about aqueous hydrochloric acid",
    "context": "<ol class=\"exam-statements\"><li>It is completely dissociated in aqueous solution.</li><li>It turns thymolphthalein blue.</li><li>It acts as a strong acid in water.</li><li>It produces hydroxide ions as characteristic ions.</li></ol>",
    "options": [
      "Statements 1 and 3",
      "Statements 1 and 4",
      "Statements 2 and 3",
      "Statements 2 and 4"
    ],
    "correct": "A",
    "answer": "A. Statements 1 and 3",
    "explanation": "<p class=\"definition\"><strong>Strong acid</strong> means the acid completely ionises in aqueous solution, producing hydrogen ions (more precisely hydrated hydrogen ions).</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Statement 1 is <strong>true</strong>: HCl(aq) ionises essentially completely to H⁺ and Cl⁻.</li><li>Statement 2 is <strong>false</strong>: thymolphthalein remains colourless in acid.</li><li>Statement 3 is <strong>true</strong>: HCl is classified as a strong acid.</li><li>Statement 4 is <strong>false</strong>: acids produce H⁺(aq), whereas alkalis produce OH⁻(aq).</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q17-fm26.svg\" alt=\"Strong hydrochloric acid ionisation and thymolphthalein indicator colours\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: 1 and 3 are both true.</li><li><strong>B.</strong> Statement 4 wrongly attributes hydroxide production to acid.</li><li><strong>C.</strong> Statement 2 is false because thymolphthalein is colourless in acidic solution.</li><li><strong>D.</strong> Both selected statements are false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> A strong acid is fully ionised; strong does not mean concentrated.</p>",
    "paperNumber": 17
  },
  {
    "chapter": "Acids and Bases · Amphiprotic ions",
    "title": "Which statements about the two dissociation stages of sulfuric acid are correct?",
    "legend": "Apply the Brønsted–Lowry acid–base definition",
    "context": "<p class=\"exam-equation\">H₂SO₄ ⇌ H⁺ + HSO₄⁻<br>HSO₄⁻ ⇌ H⁺ + SO₄²⁻</p><ol class=\"exam-statements\"><li>HSO₄⁻ can donate and accept protons.</li><li>H₂SO₄ can donate protons.</li><li>SO₄²⁻ is the only base present.</li></ol>",
    "options": [
      "Statements 1 and 2",
      "Statement 1 only",
      "Statements 2 and 3",
      "Statement 3 only"
    ],
    "correct": "A",
    "answer": "A. Statements 1 and 2",
    "explanation": "<p class=\"definition\"><strong>HSO₄⁻ is amphiprotic:</strong> it can accept a proton to form H₂SO₄ or donate a proton to form SO₄²⁻.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>HSO₄⁻ can <strong>donate H⁺</strong> to give SO₄²⁻ and <strong>accept H⁺</strong> to give H₂SO₄. Statement 1 is true.</li><li>H₂SO₄ is a proton donor, so statement 2 is true.</li><li>SO₄²⁻ can accept a proton, but HSO₄⁻ can also accept one: statement 3 is false.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q18-fm26.svg\" alt=\"Two-stage sulfuric acid dissociation showing hydrogen sulfate ion proton donation and acceptance\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: statements 1 and 2 describe proton transfer correctly.</li><li><strong>B.</strong> Statement 2 is also true, so statement 1 alone is incomplete.</li><li><strong>C.</strong> Statement 3 is false because HSO₄⁻ can also act as a base.</li><li><strong>D.</strong> Statement 3 is false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> HSO₄⁻ is both an acid and a base depending on whether it donates or accepts H⁺.</p>",
    "paperNumber": 18
  },
  {
    "chapter": "Acids, Bases and Salts · Amphoteric oxides",
    "title": "A solid oxide such as zinc oxide is described as amphoteric. Which pair of reactions is possible?",
    "legend": "Use the definition of an amphoteric oxide",
    "context": "<p class=\"scenario\">Examples of amphoteric oxides in IGCSE Chemistry include aluminium oxide and zinc oxide.</p>",
    "options": [
      "It reacts with acids only, making salt and water",
      "It reacts with both acids and bases, giving salts and water",
      "It reacts with both acids and bases, making hydrogen gas in both reactions",
      "It reacts with bases only, making salt and water"
    ],
    "correct": "B",
    "answer": "B. It reacts with both acids and bases, giving salts and water",
    "explanation": "<p class=\"definition\">An <strong>amphoteric oxide</strong> reacts with both acids and alkalis/bases to form salts and water.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>With an acid: <strong>ZnO + 2HCl → ZnCl₂ + H₂O</strong>.</li><li>With an alkali, ZnO also reacts; zinc-containing salts or complexes are produced, together with water in suitable equations.</li><li>Releasing hydrogen from acid is characteristic of many <strong>metals</strong>, not a general feature of amphoteric <strong>metal oxides</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q19-fm26.svg\" alt=\"Zinc oxide in the centre reacting with hydrochloric acid and sodium hydroxide\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> This describes a basic oxide, not an amphoteric one.</li><li><strong>B.</strong> Correct: amphoteric oxides react with both types of reagent.</li><li><strong>C.</strong> Metal oxides do not produce hydrogen as the usual acid–base product.</li><li><strong>D.</strong> This describes an acidic oxide, not an amphoteric one.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Amphoteric = reacts with BOTH acids and bases; examples: Al₂O₃, ZnO.</p>",
    "paperNumber": 19
  },
  {
    "chapter": "The Periodic Table · Across a period",
    "title": "Going from left to right through the main-group elements of Period 3, which property generally increases?",
    "legend": "Recognise period and group patterns",
    "context": "<p class=\"scenario\">Period 3 runs from sodium to argon; every element has three occupied electron shells.</p>",
    "options": [
      "How metallic the elements are",
      "How many electron shells are occupied",
      "The number of electrons in the outermost occupied shell",
      "How easily atoms form positive ions"
    ],
    "correct": "C",
    "answer": "C. The number of electrons in the outermost occupied shell",
    "explanation": "<p class=\"definition\"><strong>Across a period, proton number and outer-shell electron count generally increase</strong> for the main-group elements.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Sodium starts with electron configuration <strong>2,8,1</strong> (one valence electron).</li><li>Magnesium is <strong>2,8,2</strong>; chlorine is <strong>2,8,7</strong>; argon is <strong>2,8,8</strong>.</li><li>The shell count stays <strong>three</strong> across Period 3.</li><li>Metallic character tends to decrease and non-metallic character tends to increase.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q20-fm26.svg\" alt=\"Period 3 sodium magnesium aluminium silicon phosphorus sulfur chlorine argon increasing outer shell electrons\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching diagram created for this adapted practice quiz; not a reproduction of the Cambridge diagram.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Metallic character falls rather than rises.</li><li><strong>B.</strong> The number of occupied shells stays constant within one period.</li><li><strong>C.</strong> Correct: valence electron count increases across the main-group sequence.</li><li><strong>D.</strong> The tendency to lose electrons and make positive ions generally decreases.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Period = number of occupied shells. For main-group elements, group position indicates outer electrons.</p>",
    "paperNumber": 20
  },
  {
    "chapter": "Acids, Bases and Salts · Precipitation",
    "title": "Which pair of compounds could be mixed as aqueous solutions to produce insoluble lead(II) chloride?",
    "legend": "Choose soluble reactants to make a precipitate",
    "context": "<p class=\"scenario\">The table gives water solubilities of four possible reactants. Choose the pair that can be mixed as solutions to produce a precipitate.</p><table class=\"paper-data-table\"><caption>Possible reactants and their solubility in water</caption><thead><tr><th>No.</th><th>Compound</th><th>Soluble in water?</th></tr></thead><tbody><tr><td>1</td><td>lead(II) nitrate</td><td>yes</td></tr><tr><td>2</td><td>lead(II) sulfate</td><td>no</td></tr><tr><td>3</td><td>silver chloride</td><td>no</td></tr><tr><td>4</td><td>sodium chloride</td><td>yes</td></tr></tbody></table>",
    "options": [
      "1 and 3",
      "1 and 4",
      "2 and 3",
      "2 and 4"
    ],
    "correct": "B",
    "answer": "B. 1 and 4",
    "explanation": "<p class=\"definition\">A precipitation reaction uses <strong>two soluble aqueous reactants</strong> to form an <strong>insoluble solid</strong>.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Lead(II) nitrate dissolves in water, providing Pb²⁺ ions.</li><li>Sodium chloride dissolves in water, providing Cl⁻ ions.</li><li>The ions combine: <strong>Pb²⁺(aq) + 2Cl⁻(aq) → PbCl₂(s)</strong>.</li><li>The suitable soluble reactants are <strong>1 and 4</strong>.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q21-fm26.svg\" alt=\"Visual teaching diagram for Question 21: Acids, Bases and Salts · Precipitation\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Silver chloride (3) is insoluble, so it is not an appropriate dissolved reactant.</li><li><strong>B.</strong> Correct: both 1 and 4 are soluble and supply Pb²⁺ and Cl⁻.</li><li><strong>C.</strong> Both substances are insoluble, so they cannot be mixed as aqueous solutions.</li><li><strong>D.</strong> Lead(II) sulfate is insoluble and unsuitable as an aqueous reagent.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For precipitation, start with soluble salts and obtain an insoluble product.</p>",
    "paperNumber": 21
  },
  {
    "chapter": "The Periodic Table · Transition elements",
    "title": "Which combination of statements describes transition elements?",
    "legend": "Identify the true physical properties",
    "context": "<ol class=\"exam-statements\"><li>They form only white compounds.</li><li>They can be drawn into wires.</li><li>They generally have high densities.</li><li>They form positive ions by gaining electrons.</li></ol>",
    "options": [
      "1 and 2",
      "1 and 4",
      "2 and 3",
      "3 and 4"
    ],
    "correct": "C",
    "answer": "C. 2 and 3",
    "explanation": "<p class=\"definition\">Transition elements are generally <strong>ductile</strong> and have <strong>high densities</strong>; many of their compounds are coloured.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Statement 1 is false: transition-metal ions commonly form coloured compounds.</li><li>Statement 2 is true: ductile means able to be drawn into wires.</li><li>Statement 3 is true: transition elements are generally high-density metals.</li><li>Statement 4 is false: metal atoms form positive ions by <strong>losing</strong> electrons.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q22-fm26.svg\" alt=\"Visual teaching diagram for Question 22: The Periodic Table · Transition elements\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Statement 1 is false; statement 2 is true.</li><li><strong>B.</strong> Both statements are false.</li><li><strong>C.</strong> Correct: statements 2 and 3 are true.</li><li><strong>D.</strong> Statement 3 is true but statement 4 is false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Metals make cations by electron loss, not electron gain.</p>",
    "paperNumber": 22
  },
  {
    "chapter": "Metals · Resistance to corrosion",
    "title": "Why does aluminium resist further corrosion even though it reacts readily with oxygen?",
    "legend": "Explain the protective oxide coating",
    "context": "<p class=\"scenario\">Think about what happens to the metal surface when aluminium first comes into contact with air.</p>",
    "options": [
      "Its high chemical reactivity automatically prevents corrosion",
      "A thin protective oxide film forms on its surface",
      "It can react only when heated to a high temperature",
      "It is chemically inert under all conditions"
    ],
    "correct": "B",
    "answer": "B. A thin protective oxide film forms on its surface",
    "explanation": "<p class=\"definition\">Aluminium rapidly forms a <strong>thin, tightly attached layer of aluminium oxide (Al₂O₃)</strong> that prevents further attack.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Aluminium does react with oxygen in air.</li><li>Its oxide layer is adherent and helps block water and oxygen from the metal.</li><li>Because the layer is protective, the underlying metal shows excellent corrosion resistance.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q23-fm26.svg\" alt=\"Visual teaching diagram for Question 23: Metals · Resistance to corrosion\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Reactivity alone does not prevent corrosion; it contributes to oxide formation.</li><li><strong>B.</strong> Correct: the protective Al₂O₃ film is a barrier.</li><li><strong>C.</strong> Aluminium can react at ordinary temperatures; it is not protected solely by high heat requirements.</li><li><strong>D.</strong> Aluminium is not inert; it reacts readily but develops passivation.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Passivation = a thin protective oxide layer forms on a metal surface.</p>",
    "paperNumber": 23
  },
  {
    "chapter": "Metals · Rust prevention",
    "title": "Which protective coating will continue to protect iron if it becomes scratched or damaged?",
    "legend": "Find the sacrificial coating",
    "context": "<p class=\"scenario\">A damaged coating may expose the iron to water and oxygen. Which coating is a more reactive metal than iron?</p>",
    "options": [
      "Copper metal",
      "Paint",
      "Plastic",
      "Zinc metal"
    ],
    "correct": "D",
    "answer": "D. Zinc metal",
    "explanation": "<p class=\"definition\">Zinc is <strong>more reactive than iron</strong>, so it can provide <strong>sacrificial protection</strong> even when the coating is scratched.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Paint and plastic act only as physical barriers and cannot protect exposed iron after damage.</li><li>Copper is less reactive than iron; in an electrolyte, contact with copper may accelerate corrosion of the iron.</li><li>Zinc preferentially oxidises and protects nearby iron.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q24-fm26.svg\" alt=\"Visual teaching diagram for Question 24: Metals · Rust prevention\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Copper is less reactive than iron and does not give sacrificial protection.</li><li><strong>B.</strong> Paint protects only while its coating remains intact.</li><li><strong>C.</strong> Plastic is a physical barrier and fails to protect exposed regions.</li><li><strong>D.</strong> Correct: zinc is the sacrificial metal used in galvanising.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Galvanising iron with zinc provides both barrier and sacrificial protection.</p>",
    "paperNumber": 24
  },
  {
    "chapter": "Environmental Chemistry · Water pollution",
    "title": "Which pair of statements about contaminants in water from natural sources is correct?",
    "legend": "Identify harmful water contaminants",
    "context": "<ol class=\"exam-statements\"><li>Detergents contain nitrates that always cause disease.</li><li>Untreated sewage can contain disease-causing microorganisms.</li><li>All metal compounds are toxic.</li><li>Fertilisers can add nitrates and phosphates that damage aquatic ecosystems.</li></ol>",
    "options": [
      "1 and 3",
      "1 and 4",
      "2 and 3",
      "2 and 4"
    ],
    "correct": "D",
    "answer": "D. 2 and 4",
    "explanation": "<p class=\"definition\">Sewage may contain <strong>pathogens</strong> and fertiliser runoff may cause <strong>eutrophication</strong>.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Statement 1 is false: it confuses typical detergent pollutants with nitrates and wrongly claims disease in all cases.</li><li>Statement 2 is true: sewage can contain bacteria and other pathogens.</li><li>Statement 3 is false: not every metal-containing compound is toxic.</li><li>Statement 4 is true: extra nitrates and phosphates can cause algal blooms and oxygen depletion.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q25-fm26.svg\" alt=\"Visual teaching diagram for Question 25: Environmental Chemistry · Water pollution\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Statements 1 and 3 are not both true.</li><li><strong>B.</strong> Statement 1 is false, although 4 is true.</li><li><strong>C.</strong> Statement 3 is false, although 2 is true.</li><li><strong>D.</strong> Correct: sewage pathogens and fertiliser nutrient pollution are both important.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Nitrates and phosphates cause eutrophication; untreated sewage can spread disease.</p>",
    "paperNumber": 25
  },
  {
    "chapter": "Environmental Chemistry · Global warming",
    "title": "The flow diagram represents the greenhouse effect. Which row correctly identifies stages X, Y and Z?",
    "legend": "Identify greenhouse energy-transfer stages",
    "context": "<p class=\"scenario\">Follow the three labels in the question diagram and choose the matching row.</p>",
    "options": [
      "A. absorption → emission to Earth → less heat escapes",
      "B. emission → emission to space → less heat escapes",
      "C. absorption → emission to Earth → more heat escapes",
      "D. emission → emission to space → more heat escapes"
    ],
    "correct": "A",
    "answer": "A. A. absorption → emission to Earth → less heat escapes",
    "explanation": "<p class=\"definition\">Greenhouse gases <strong>absorb infrared radiation</strong> emitted by Earth and <strong>re-emit thermal energy in all directions</strong>, including back toward Earth.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Earth emits long-wave infrared radiation.</li><li>Greenhouse gases absorb some of this outgoing radiation (X).</li><li>These gases re-emit some infrared towards Earth (Y).</li><li>This reduces the net heat lost to space (Z), contributing to warming.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q26-fm26.svg\" alt=\"Visual teaching diagram for Question 26: Environmental Chemistry · Global warming\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: absorption, re-emission toward Earth, and reduced net loss to space.</li><li><strong>B.</strong> The gases absorb Earth’s radiation before re-emitting it; the row misidentifies the first stage.</li><li><strong>C.</strong> The first two descriptions are right, but increased energy loss would tend to cool Earth.</li><li><strong>D.</strong> This reverses the absorption step and wrongly increases loss to space.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Absorption + re-emission toward Earth → reduced net energy escape.</p>",
    "paperNumber": 26,
    "questionVisual": "<figure class=\"question-original-figure\"><a href=\"images/question-26-paper-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Open diagram full size\"><img src=\"images/question-26-paper-redraw.svg\" alt=\"Black-and-white X Y Z process flow for greenhouse gases\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Paper-style redrawn question diagram (not the original Cambridge graphic). <a href=\"https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-march/0620_m26_qp_22.pdf\" target=\"_blank\" rel=\"noopener noreferrer\">Source paper</a> · <a href=\"images/question-26-paper-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "tableHeaders": [
      "X",
      "Y",
      "Z"
    ],
    "tableRows": [
      [
        "Absorption of thermal energy by greenhouse gases",
        "Emission of thermal energy towards Earth",
        "Reduced thermal energy loss to space"
      ],
      [
        "Emission of thermal energy by greenhouse gases",
        "Emission of thermal energy to space",
        "Reduced thermal energy loss to space"
      ],
      [
        "Absorption of thermal energy by greenhouse gases",
        "Emission of thermal energy towards Earth",
        "Increased thermal energy loss to space"
      ],
      [
        "Emission of thermal energy by greenhouse gases",
        "Emission of thermal energy to space",
        "Increased thermal energy loss to space"
      ]
    ]
  },
  {
    "chapter": "Environmental Chemistry · Air pollutants",
    "title": "Which combustion equation produces two pollutants that are not normal constituents of clean air?",
    "legend": "Recognise carbon monoxide and soot",
    "context": "<p class=\"scenario\">Look for two separate harmful products: carbon monoxide (CO) and solid carbon particles (soot).</p>",
    "options": [
      "2C₆H₁₄ + 19O₂ → 12CO₂ + 14H₂O",
      "2C₇H₁₄ + 18O₂ → 8CO₂ + 6CO + 14H₂O",
      "2C₈H₁₈ + 19O₂ → 10CO₂ + 6C + 18H₂O",
      "2C₉H₁₈ + 16O₂ → 14CO + 4C + 18H₂O"
    ],
    "correct": "D",
    "answer": "D. 2C₉H₁₈ + 16O₂ → 14CO + 4C + 18H₂O",
    "explanation": "<p class=\"definition\">Incomplete combustion can form <strong>carbon monoxide (CO)</strong> and <strong>particulate carbon (C)</strong>, both important air pollutants.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Option A gives CO₂ and water, not the two target pollutants.</li><li>Option B gives CO but no carbon particulates.</li><li>Option C gives carbon particulates but no carbon monoxide.</li><li>Option D gives both 14CO and 4C, meaning carbon monoxide and soot are produced.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q27-fm26.svg\" alt=\"Visual teaching diagram for Question 27: Environmental Chemistry · Air pollutants\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> CO₂ is present at low levels in clean air and water is not the target pollutant here.</li><li><strong>B.</strong> Only CO is one of the two pollutants requested.</li><li><strong>C.</strong> Only soot is one of the two pollutants requested.</li><li><strong>D.</strong> Correct: CO and C are produced together.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Incomplete hydrocarbon combustion can generate carbon monoxide and soot.</p>",
    "paperNumber": 27
  },
  {
    "chapter": "Organic Chemistry · Crude oil fractions",
    "title": "Which pair of petroleum fractions can both be used as fuels for vehicles?",
    "legend": "Match fractions to their uses",
    "context": "<p class=\"scenario\">Consider road vehicles and aircraft as types of vehicles.</p>",
    "options": [
      "Bitumen and gasoline",
      "Bitumen and naphtha",
      "Gasoline and kerosene",
      "Kerosene and lubricating fraction"
    ],
    "correct": "C",
    "answer": "C. Gasoline and kerosene",
    "explanation": "<p class=\"definition\"><strong>Gasoline (petrol)</strong> is used for many road vehicles; <strong>kerosene</strong> is used as aviation fuel.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Fractional distillation separates crude oil into fractions with different boiling-point ranges.</li><li>Gasoline is used to run many petrol engines.</li><li>Kerosene is used in jet aircraft.</li><li>Bitumen is mainly used for road surfacing; lubricating fractions for lubricants; naphtha is often chemical feedstock.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q28-fm26.svg\" alt=\"Visual teaching diagram for Question 28: Organic Chemistry · Crude oil fractions\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Bitumen is not normally a vehicle fuel.</li><li><strong>B.</strong> Neither bitumen nor naphtha is the intended vehicle-fuel pair.</li><li><strong>C.</strong> Correct: gasoline for vehicles and kerosene for aircraft.</li><li><strong>D.</strong> Lubricating fractions are not principally vehicle fuels.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Fuel uses: gasoline → cars; kerosene → aircraft; diesel → engines.</p>",
    "paperNumber": 28
  },
  {
    "chapter": "Organic Chemistry · Esters",
    "title": "Butanoic acid reacts with ethanol. Which row correctly identifies the ester structural formula and its empirical formula?",
    "legend": "Identify ester linkages and simplify atom ratios",
    "context": "<p class=\"scenario\">Use the displayed formula above to identify the acid chain before combining it with ethanol.</p>",
    "options": [
      "C₃H₇COOC₂H₅ ; C₆H₁₂O₂",
      "C₃H₇COOC₂H₅ ; C₃H₆O",
      "CH₃COOC₄H₉ ; C₆H₁₂O₂",
      "CH₃COOC₄H₉ ; C₃H₆O"
    ],
    "correct": "B",
    "answer": "B. C₃H₇COOC₂H₅ ; C₃H₆O",
    "explanation": "<p class=\"definition\">Ethanol + butanoic acid forms <strong>ethyl butanoate</strong> with structural formula <strong>C₃H₇COOC₂H₅</strong> and empirical formula <strong>C₃H₆O</strong>.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>The reaction is butanoic acid + ethanol ⇌ ethyl butanoate + water.</li><li>Ethyl butanoate has formula C₃H₇COOC₂H₅, which totals C₆H₁₂O₂.</li><li>Divide all molecular subscripts by 2: C₆H₁₂O₂ → C₃H₆O.</li><li>Choose the row containing the correct structural and empirical formulae.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q29-fm26.svg\" alt=\"Visual teaching diagram for Question 29: Organic Chemistry · Esters\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> The structural formula is right, but C₆H₁₂O₂ is the molecular formula, not the simplest ratio.</li><li><strong>B.</strong> Correct: both the ester structure and empirical ratio match.</li><li><strong>C.</strong> CH₃COOC₄H₉ is a different ester (butyl ethanoate) and the empirical formula is also not simplified.</li><li><strong>D.</strong> The empirical formula is correct but the structural formula describes a different ester.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> The acid supplies the -COO- part of the ester; simplify molecular formula to get the empirical formula.</p>",
    "paperNumber": 29,
    "questionVisual": "<figure class=\"question-original-figure\"><a href=\"images/question-29-paper-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Open diagram full size\"><img src=\"images/question-29-paper-redraw.svg\" alt=\"Displayed structural formula of butanoic acid CH3 CH2 CH2 COOH\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Paper-style redrawn question diagram (not the original Cambridge graphic). <a href=\"https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-march/0620_m26_qp_22.pdf\" target=\"_blank\" rel=\"noopener noreferrer\">Source paper</a> · <a href=\"images/question-29-paper-redraw.svg\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "tableHeaders": [
      "Structural formula of ester",
      "Empirical formula"
    ],
    "tableRows": [
      [
        "C₃H₇COOC₂H₅",
        "C₆H₁₂O₂"
      ],
      [
        "C₃H₇COOC₂H₅",
        "C₃H₆O"
      ],
      [
        "CH₃COOC₄H₉",
        "C₆H₁₂O₂"
      ],
      [
        "CH₃COOC₄H₉",
        "C₃H₆O"
      ]
    ]
  },
  {
    "chapter": "Organic Chemistry · Alcohol formulae",
    "title": "Which formula explicitly shows the structural arrangement of propan-1-ol?",
    "legend": "Distinguish molecular, structural and general formulae",
    "context": "<p class=\"scenario\">A structural formula must show how the groups are joined, including the location of the alcohol functional group.</p>",
    "options": [
      "C₃H₇OH",
      "CH₃CH₂CH₂OH",
      "C₃H₈O",
      "CₙH₂ₙ₊₁OH"
    ],
    "correct": "B",
    "answer": "B. CH₃CH₂CH₂OH",
    "explanation": "<p class=\"definition\">Propan-1-ol has three carbon atoms in a straight chain, with the <strong>–OH group on the first carbon</strong>: CH₃CH₂CH₂OH.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Propan- means a 3-carbon chain.</li><li>The ending -ol indicates an alcohol containing the –OH functional group.</li><li>The number 1 says –OH is on an end carbon, so CH₃–CH₂–CH₂–OH.</li><li>C₃H₈O is the molecular formula, while CₙH₂ₙ₊₁OH is the general formula.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q30-fm26.svg\" alt=\"Visual teaching diagram for Question 30: Organic Chemistry · Alcohol formulae\" loading=\"lazy\" decoding=\"async\"><figcaption>Original SVG teaching illustration for this adapted quiz; shown after checking an answer.</figcaption></figure><h3>Check every answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> C₃H₇OH gives its composition but does not clearly specify the carbon bonding arrangement or hydroxyl position.</li><li><strong>B.</strong> Correct: this condensed structural formula identifies the chain and –OH position.</li><li><strong>C.</strong> C₃H₈O is a molecular formula, not a structural formula.</li><li><strong>D.</strong> CₙH₂ₙ₊₁OH is the general formula for monohydric alcohols.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Structural formula shows atom connectivity, not merely overall atom counts.</p>",
    "paperNumber": 30
  },
  {
    "chapter": "Organic Chemistry · Addition reactions",
    "title": "Alkenes can undergo addition reactions with aqueous bromine, hydrogen or steam.",
    "legend": "Select one answer",
    "context": "<p class=\"exam-question-line\">Which reactions of ethene need a catalyst?</p><ol class=\"source-statements\"><li>with aqueous bromine</li><li>with steam</li><li>with hydrogen</li></ol>",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 only",
      "2 and 3 only"
    ],
    "correct": "D",
    "answer": "D. 2 and 3 only",
    "explanation": "<p class=\"definition\"><strong>Ethene requires a catalyst for its reactions with steam and hydrogen, but not for its reaction with bromine water.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Reaction 1: ethene decolourises aqueous bromine by addition without a catalyst.</li><li>Reaction 2: hydration of ethene with steam uses a phosphoric acid catalyst, producing ethanol.</li><li>Reaction 3: hydrogenation of ethene uses a nickel catalyst, producing ethane.</li><li>Therefore statements <strong>2 and 3 only</strong> need catalysts.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q31-fm26.svg\" alt=\"Question 31 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 31.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: bromine water reacts without a catalyst.</li><li><strong>B.</strong> Incorrect: steam needs a catalyst, but bromine does not.</li><li><strong>C.</strong> Incorrect: both steam and hydrogen need catalysts.</li><li><strong>D.</strong> Correct: steam uses H₃PO₄; hydrogen uses Ni.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Bromine water: no catalyst. Steam: H₃PO₄. Hydrogen: Ni.</p>",
    "paperNumber": 31
  },
  {
    "chapter": "Organic Chemistry · Fermentation",
    "title": "Which conditions are used to manufacture ethanol by fermentation?",
    "legend": "Select one answer",
    "context": "",
    "options": [
      "300 °C; yeast",
      "30 °C; acid",
      "300 °C; acid",
      "30 °C; yeast"
    ],
    "correct": "D",
    "answer": "D. 30 °C; yeast",
    "explanation": "<p class=\"definition\"><strong>Fermentation uses yeast and warm conditions, commonly around 30 °C.</strong> Yeast enzymes catalyse the breakdown of sugars.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Glucose solution is mixed with yeast.</li><li>A temperature of approximately 30 °C allows yeast enzymes to work efficiently.</li><li>Oxygen is excluded or limited; glucose is converted into ethanol and carbon dioxide.</li><li>At 300 °C the enzymes would be denatured and the yeast would not survive.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q32-fm26.svg\" alt=\"Question 32 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 32.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> 300 °C would kill the yeast and denature its enzymes.</li><li><strong>B.</strong> 30 °C is suitable, but acid is not the fermentation catalyst.</li><li><strong>C.</strong> 300 °C and an acid catalyst describe neither normal fermentation nor workable yeast conditions.</li><li><strong>D.</strong> Correct: 30 °C with yeast.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Fermentation: glucose → ethanol + carbon dioxide, using yeast at about 30 °C without oxygen.</p>",
    "paperNumber": 32,
    "tableHeaders": [
      "temperature / °C",
      "catalyst"
    ],
    "tableRows": [
      [
        "300",
        "yeast"
      ],
      [
        "30",
        "acid"
      ],
      [
        "300",
        "acid"
      ],
      [
        "30",
        "yeast"
      ]
    ]
  },
  {
    "chapter": "Organic Chemistry · Carboxylic acids",
    "title": "Which statement about an aqueous solution of ethanoic acid is correct?",
    "legend": "Select one answer",
    "context": "",
    "options": [
      "It reacts with magnesium to form water as one of the products.",
      "It reacts with sodium carbonate to form carbon dioxide.",
      "It reacts with sodium hydroxide to form hydrogen.",
      "It turns red litmus paper blue."
    ],
    "correct": "B",
    "answer": "B. It reacts with sodium carbonate to form carbon dioxide.",
    "explanation": "<p class=\"definition\"><strong>Ethanoic acid reacts with a carbonate to produce salt, water, and carbon dioxide.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Ethanoic acid is a weak acid, but it still shows the usual reactions of acids.</li><li>Acid + carbonate → salt + water + carbon dioxide.</li><li>With sodium carbonate: 2CH₃COOH + Na₂CO₃ → 2CH₃COONa + H₂O + CO₂.</li><li>Acids turn blue litmus red; they do not turn red litmus blue.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q33-fm26.svg\" alt=\"Question 33 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 33.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Acid + magnesium produces hydrogen gas, not water.</li><li><strong>B.</strong> Correct: a carbonate reacts with the acid to release CO₂.</li><li><strong>C.</strong> Acid + sodium hydroxide produces a salt and water, not hydrogen.</li><li><strong>D.</strong> Acidic solutions turn blue litmus red (red stays red).</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Acid + carbonate → salt + H₂O + CO₂.</p>",
    "paperNumber": 33
  },
  {
    "chapter": "Organic Chemistry · Plastics and environment",
    "title": "Which statements explain why plastics should be recycled?",
    "legend": "Select one answer",
    "context": "<ol class=\"source-statements\"><li>Most do <strong>not</strong> decompose when they are added to landfill.</li><li>They pollute rivers and the ocean where they harm wildlife.</li><li>They can produce toxic gases when they are burned.</li></ol>",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "A",
    "answer": "A. 1, 2 and 3",
    "explanation": "<p class=\"definition\"><strong>All three statements are valid reasons for recycling plastics.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Many common plastics break down extremely slowly in landfill.</li><li>Plastic waste can enter rivers and oceans, harming organisms through entanglement and ingestion.</li><li>Some plastics emit hazardous gases when burned, especially under uncontrolled conditions.</li><li>Recycling can reduce waste and the need to produce new plastic.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q34-fm26.svg\" alt=\"Question 34 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 34.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: all three concerns are valid.</li><li><strong>B.</strong> Incomplete: statement 3 is also correct.</li><li><strong>C.</strong> Incomplete: statement 2 is also correct.</li><li><strong>D.</strong> Incomplete: statement 1 is also correct.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Recycling reduces persistent waste, wildlife harm, and pollution from disposal.</p>",
    "paperNumber": 34
  },
  {
    "chapter": "Organic Chemistry · Polymers",
    "title": "Which statements about the plastic PET are correct?",
    "legend": "Select one answer",
    "context": "<ol class=\"source-statements\"><li>PET is a condensation polymer.</li><li>PET is a polyamide.</li><li>PET can be converted into monomers and re-polymerised.</li></ol>",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "C",
    "answer": "C. 1 and 3 only",
    "explanation": "<p class=\"definition\"><strong>PET is a condensation polyester, not a polyamide, and it can be chemically recycled.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>PET is formed by condensation polymerisation, linking appropriate monomers to make a polyester.</li><li>Its links are <strong>ester (–COO–)</strong> bonds, not amide (–CONH–) bonds.</li><li>Chemical recycling can break PET into suitable monomers or intermediates for re-polymerisation.</li><li>Statements 1 and 3 are true.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q35-fm26.svg\" alt=\"Question 35 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 35.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Includes incorrect statement 2.</li><li><strong>B.</strong> Statement 3 is true, while 2 is false.</li><li><strong>C.</strong> Correct: statements 1 and 3 only.</li><li><strong>D.</strong> Incorrect because statement 2 is false and statement 1 is true.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> PET is a polyester (ester links), not a polyamide (amide links).</p>",
    "paperNumber": 35
  },
  {
    "chapter": "Organic Chemistry · Protein structure",
    "title": "The diagram represents part of the structure of a protein.",
    "legend": "Select one answer",
    "context": "<p class=\"exam-question-line\">Three atoms have been labelled X, Y and Z.</p><figure class=\"question-original-figure protein-question-figure\"><a href=\"images/question-36-protein-original-user.png\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"View original protein structure diagram full size\"><img src=\"images/question-36-protein-original-user.png\" alt=\"Protein chain diagram showing a carbonyl double bonded to X, an atom Y attached to N, and the atom Z bonded to carbon and hydrogen\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Diagram from your supplied Question 36 image · <a href=\"images/question-36-protein-original-user.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">Which elements are X, Y and Z?</p>",
    "options": [
      "carbon, hydrogen, oxygen",
      "hydrogen, oxygen, nitrogen",
      "oxygen, hydrogen, nitrogen",
      "oxygen, hydrogen, carbon"
    ],
    "correct": "C",
    "answer": "C. oxygen, hydrogen, nitrogen",
    "explanation": "<p class=\"definition\"><strong>X is oxygen, Y is hydrogen and Z is nitrogen.</strong> Use the typical bonding of each element.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>X is double-bonded to carbon (C=O), indicating oxygen.</li><li>Y is bonded once to N in the group –NH–, indicating hydrogen.</li><li>Z is bonded to carbon on both sides and a hydrogen, making three covalent bonds; it is nitrogen.</li><li>Thus X = O; Y = H; Z = N.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q36-fm26.svg\" alt=\"Question 36 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 36.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> X is not carbon and Z is not oxygen.</li><li><strong>B.</strong> X cannot be hydrogen when it makes a double bond to carbon; Y is not oxygen.</li><li><strong>C.</strong> Correct: O, H, N.</li><li><strong>D.</strong> Z is nitrogen (three bonds), not carbon (typically four bonds).</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> C makes 4 bonds; N makes 3; O makes 2; H makes 1.</p>",
    "paperNumber": 36,
    "tableHeaders": [
      "X",
      "Y",
      "Z"
    ],
    "tableRows": [
      [
        "carbon",
        "hydrogen",
        "oxygen"
      ],
      [
        "hydrogen",
        "oxygen",
        "nitrogen"
      ],
      [
        "oxygen",
        "hydrogen",
        "nitrogen"
      ],
      [
        "oxygen",
        "hydrogen",
        "carbon"
      ]
    ]
  },
  {
    "chapter": "Experimental Chemistry · Chromatography",
    "title": "Locating agents are often used in paper chromatography.",
    "legend": "Select one answer",
    "context": "<p class=\"exam-question-line\">Which mixture requires a locating agent?</p>",
    "options": [
      "a mixture of two colourless substances",
      "a mixture of two insoluble substances",
      "a mixture of two different-coloured substances with the same R<sub>f</sub> value",
      "a mixture of two substances that are the same colour"
    ],
    "correct": "A",
    "answer": "A. a mixture of two colourless substances",
    "explanation": "<p class=\"definition\"><strong>Colourless substances cannot be seen on the paper; a locating agent reveals their spots.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Separate the mixture by chromatography using an appropriate solvent.</li><li>Allow the paper to dry, then apply a locating agent (for example, ninhydrin for amino acids).</li><li>The agent makes initially invisible spots appear coloured, sometimes after warming.</li><li>Visible dyes do not normally need a locating agent.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q37-fm26.svg\" alt=\"Question 37 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 37.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: colourless spots need a locating agent to be seen.</li><li><strong>B.</strong> Insolubility does not itself indicate a locating agent is needed; the sample may not move with the solvent.</li><li><strong>C.</strong> Different-coloured substances are already visible, whether or not they have matching Rf values.</li><li><strong>D.</strong> Same colour does not make spots invisible; a locating agent is not required simply for that reason.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Locating agents are used to reveal colourless chromatogram spots.</p>",
    "paperNumber": 37
  },
  {
    "chapter": "Experimental Chemistry · Crystallisation",
    "title": "A blue solid, Q, is soluble in water.",
    "legend": "Select one answer",
    "context": "<p class=\"exam-question-line\">Which method is used to obtain pure solid Q from aqueous solution?</p>",
    "options": [
      "chromatography",
      "crystallisation",
      "filtration",
      "neutralisation"
    ],
    "correct": "B",
    "answer": "B. crystallisation",
    "explanation": "<p class=\"definition\"><strong>Crystallisation recovers a dissolved solid as purified crystals.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Gently evaporate some water until the solution is nearly saturated.</li><li>Allow the concentrated solution to cool to grow crystals.</li><li>Filter the crystals and dry them carefully.</li><li>Filtration alone cannot separate a dissolved solute from its aqueous solution.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q38-fm26.svg\" alt=\"Question 38 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 38.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Chromatography is principally used to separate dissolved components in mixtures.</li><li><strong>B.</strong> Correct: crystallisation yields pure crystals of Q.</li><li><strong>C.</strong> The dissolved solid would pass through filter paper.</li><li><strong>D.</strong> Neutralisation is a reaction between an acid and base, not a separation method for this solution.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Dissolved solid → concentrate solution → cool → crystals.</p>",
    "paperNumber": 38
  },
  {
    "chapter": "Experimental Chemistry · Water purity",
    "title": "Two test-tubes each contain a sample of water. One test-tube contains pure water, but the other test-tube contains water and dissolved sodium chloride as an impurity.",
    "legend": "Select one answer",
    "context": "<p class=\"exam-question-line\">Which tests may be used to identify the test-tube that contains pure water?</p><ol class=\"source-statements\"><li>Measure the boiling point of each water sample.</li><li>Test each sample with acidified aqueous silver nitrate.</li><li>Test each sample with anhydrous copper(II) sulfate.</li></ol>",
    "options": [
      "1 and 2",
      "1 only",
      "2 and 3",
      "3 only"
    ],
    "correct": "A",
    "answer": "A. 1 and 2",
    "explanation": "<p class=\"definition\"><strong>Boiling point and the chloride ion test can distinguish pure water from salt water.</strong> Anhydrous copper(II) sulfate detects water in either sample.</p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Pure water boils sharply at 100 °C at standard atmospheric pressure; dissolved sodium chloride raises its boiling point.</li><li>Acidified silver nitrate forms a white AgCl precipitate with chloride ions in the sodium chloride solution.</li><li>Anhydrous CuSO₄ changes from white to blue with both samples, because both contain water.</li><li>Therefore tests 1 and 2 can distinguish the samples, but test 3 cannot.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q39-fm26.svg\" alt=\"Question 39 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 39.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: boiling-point comparison and AgNO₃ distinguish pure and salty water.</li><li><strong>B.</strong> Incomplete: the chloride test also works.</li><li><strong>C.</strong> Incorrect: CuSO₄ detects water in both, so 3 does not distinguish purity.</li><li><strong>D.</strong> Incorrect: test 3 is the same positive water test for both samples.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Testing for the presence of water does not prove water is pure.</p>",
    "paperNumber": 39
  },
  {
    "chapter": "Experimental Chemistry · Cation tests",
    "title": "The results of some tests on dilute aqueous solution X are shown.",
    "legend": "Select one answer",
    "context": "<div class=\"paper-table-scroll\"><table class=\"paper-data-table chemistry-test-table\"><thead><tr><th scope=\"col\">test</th><th scope=\"col\">observation</th></tr></thead><tbody>\n<tr><td>add aqueous ammonia dropwise</td><td>white precipitate</td></tr>\n<tr><td>then add aqueous ammonia in excess</td><td>precipitate dissolves to form colourless solution</td></tr>\n<tr><td>add aqueous sodium hydroxide dropwise</td><td>white precipitate</td></tr>\n<tr><td>then add aqueous sodium hydroxide in excess</td><td>precipitate dissolves to form colourless solution</td></tr>\n</tbody></table></div><p class=\"exam-question-line\">Which cation is present in X?</p>",
    "options": [
      "Al<sup>3+</sup>",
      "Ca<sup>2+</sup>",
      "Cr<sup>3+</sup>",
      "Zn<sup>2+</sup>"
    ],
    "correct": "D",
    "answer": "D. Zn<sup>2+</sup>",
    "explanation": "<p class=\"definition\"><strong>Zn²⁺ forms a white precipitate that dissolves in excess aqueous ammonia and also in excess sodium hydroxide.</strong></p><h3>Step-by-step reasoning</h3><ol class=\"chem-steps\"><li>Adding either alkali dropwise produces a white precipitate of zinc hydroxide, Zn(OH)₂.</li><li>Excess sodium hydroxide dissolves Zn(OH)₂ to form colourless zincate complexes.</li><li>Excess aqueous ammonia also dissolves the precipitate, forming a colourless ammine complex.</li><li>This behaviour is characteristic of Zn²⁺ among the four choices.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q40-fm26.svg\" alt=\"Question 40 teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Visual summary of the Chemistry concept tested in Question 40.</figcaption></figure><h3>Why each option is right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Al³⁺ gives a white precipitate soluble in excess NaOH but insoluble in excess ammonia.</li><li><strong>B.</strong> Ca²⁺ does not show a white precipitate soluble in excess of both reagents.</li><li><strong>C.</strong> Cr³⁺ typically forms a grey-green precipitate, not the observed white one.</li><li><strong>D.</strong> Correct: Zn²⁺ dissolves in excess ammonia and excess NaOH.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Zn²⁺: white precipitate, soluble in excess NH₃ and in excess NaOH.</p>",
    "paperNumber": 40
  },
  {
    "paperNumber": 41,
    "sourceNumber": 13,
    "chapter": "Electrochemistry · Electrolysis",
    "title": "Which diagram shows the direction of movement of ions and electrons during the electrolysis of molten sodium chloride?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "A",
    "answer": "A. Diagram A",
    "explanation": "<p class=\"definition\"><strong>In molten sodium chloride, Na⁺ ions move towards the negative cathode and Cl⁻ ions move towards the positive anode.</strong> Electrons travel through the external circuit, not through the molten electrolyte.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>NaCl(l) contains mobile Na⁺ and Cl⁻ ions.</li><li>At the cathode, Na⁺ gains electrons: Na⁺ + e⁻ → Na.</li><li>At the anode, chloride ions lose electrons: 2Cl⁻ → Cl₂ + 2e⁻.</li><li>Diagram A correctly shows the electrode labels, ion motion and electron arrows.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q41-teaching.svg\" alt=\"Visual explanation of Electrochemistry · Electrolysis\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: Na⁺ moves left to the cathode, Cl⁻ moves right to the anode, and the electron directions are shown correctly.</li><li><strong>B.</strong> The ions move towards the wrong electrodes.</li><li><strong>C.</strong> The electrodes are swapped relative to the directions of ion movement.</li><li><strong>D.</strong> Both the electrode labels and ion movement are inconsistent.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Cations → cathode (reduction); anions → anode (oxidation).</p>",
    "questionVisual": "<figure class=\"question-original-figure electrolytic-options\"><a href=\"images/q41-electrolysis-choice-diagrams.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q41-electrolysis-choice-diagrams.png\" alt=\"Four labelled electrolysis setups A to D showing sodium ion, chloride ion and electron movement\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Diagrams supplied in the question screenshot. <a href=\"images/q41-electrolysis-choice-diagrams.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 42,
    "sourceNumber": 14,
    "chapter": "Electrochemistry · Hydrogen fuel cells",
    "title": "Which statement about hydrogen fuel cells is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Hydrogen fuel cells produce water as the only product.",
      "Hydrogen fuel cells do not need oxygen.",
      "The waste from a hydrogen fuel cell is an acidic gas.",
      "The reaction in a fuel cell is endothermic."
    ],
    "correct": "A",
    "answer": "A. Hydrogen fuel cells produce water as the only product.",
    "explanation": "<p class=\"definition\"><strong>In a hydrogen–oxygen fuel cell, the overall chemical product is water.</strong> Chemical energy is converted to electrical energy.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Hydrogen enters the fuel cell as the fuel and oxygen is required as the oxidant.</li><li>The overall reaction is 2H₂ + O₂ → 2H₂O.</li><li>Electricity and heat are released; the chemical reaction is exothermic.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q42-teaching.svg\" alt=\"Visual explanation of Electrochemistry · Hydrogen fuel cells\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: water is the only chemical reaction product in a hydrogen–oxygen cell.</li><li><strong>B.</strong> Oxygen is required as the oxidising reactant.</li><li><strong>C.</strong> Water is not an acidic gas.</li><li><strong>D.</strong> The overall reaction releases energy; it is not endothermic.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Hydrogen fuel cell: hydrogen + oxygen → water, producing electrical energy.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 43,
    "sourceNumber": 15,
    "chapter": "Chemical Energetics · Endothermic reactions",
    "title": "Which equation represents an endothermic reaction?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "CH<sub>4</sub>(g) + 2O<sub>2</sub>(g) → CO<sub>2</sub>(g) + 2H<sub>2</sub>O(l)",
      "Cl<sub>2</sub>(g) → 2Cl(g)",
      "H(g) + H(g) → H<sub>2</sub>(g)",
      "2K(s) + 2H<sub>2</sub>O(l) → 2KOH(aq) + H<sub>2</sub>(g)"
    ],
    "correct": "B",
    "answer": "B. Cl<sub>2</sub>(g) → 2Cl(g)",
    "explanation": "<p class=\"definition\"><strong>Breaking a chemical bond requires energy.</strong> Splitting Cl₂ into two separate chlorine atoms absorbs energy and is endothermic.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Cl₂ has a covalent Cl–Cl bond.</li><li>Cl₂(g) → 2Cl(g) represents bond breaking, requiring energy input.</li><li>Bond formation releases energy, as do combustion and reactive Group I metal–water reactions.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q43-teaching.svg\" alt=\"Visual explanation of Chemical Energetics · Endothermic reactions\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Combustion of methane is exothermic.</li><li><strong>B.</strong> Correct: splitting Cl₂ molecules breaks a bond and absorbs energy.</li><li><strong>C.</strong> Bond formation between hydrogen atoms releases energy.</li><li><strong>D.</strong> The reaction of potassium with water releases heat.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Bond breaking = endothermic; bond formation = exothermic.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 44,
    "sourceNumber": 16,
    "chapter": "Chemical Energetics · Catalysts and activation energy",
    "title": "The diagram shows the reaction pathway diagram for the reaction between X and Y to form product Z.",
    "context": "<p class=\"exam-question-line\">The reaction happens more rapidly if a catalyst is used.</p><p class=\"exam-question-line\">How would the diagram change when a catalyst is used?</p>",
    "legend": "Select one answer",
    "options": [
      "The arrow representing E<sub>a</sub> would be larger.",
      "The arrow representing E<sub>a</sub> would be smaller.",
      "The arrow representing ΔH would be larger.",
      "The arrow representing ΔH would be smaller."
    ],
    "correct": "B",
    "answer": "B. The arrow representing E<sub>a</sub> would be smaller.",
    "explanation": "<p class=\"definition\"><strong>A catalyst provides an alternative reaction pathway with lower activation energy, Eₐ.</strong> It does not change the energy difference ΔH between the reactants and products.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Activation energy is the energy barrier from reactants to the transition state.</li><li>A catalyst makes this barrier lower, so a greater proportion of collisions are successful.</li><li>The reactant and product energy levels stay unchanged, so ΔH does not change.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q44-teaching.svg\" alt=\"Visual explanation of Chemical Energetics · Catalysts and activation energy\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> A catalyst reduces, rather than increases, activation energy.</li><li><strong>B.</strong> Correct: the Eₐ arrow becomes smaller.</li><li><strong>C.</strong> ΔH remains unchanged by a catalyst.</li><li><strong>D.</strong> ΔH remains unchanged by a catalyst.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Catalyst: lowers Eₐ; does not change ΔH.</p>",
    "questionVisual": "<figure class=\"question-original-figure energy-profile-question\"><a href=\"images/q44-energy-profile-original.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q44-energy-profile-original.png\" alt=\"Original energy profile diagram showing X plus Y, product Z, activation energy E a and enthalpy change delta H\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Graph from your supplied question screenshot. <a href=\"images/q44-energy-profile-original.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 45,
    "sourceNumber": 17,
    "chapter": "Redox Reactions · Oxidising agents",
    "title": "In a reaction, element J acts as an oxidising agent.",
    "context": "<p class=\"exam-question-line\">Which statements about J are correct?</p><ol class=\"source-statements\"><li>J is oxidised.</li><li>J gains electrons.</li><li>J loses electrons.</li><li>The oxidation number of J decreases.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 3",
      "2 and 4",
      "3 and 4"
    ],
    "correct": "C",
    "answer": "C. 2 and 4",
    "explanation": "<p class=\"definition\"><strong>An oxidising agent oxidises another substance and is itself reduced.</strong> Reduction involves gaining electrons and a decrease in oxidation number.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>When J accepts electrons, it causes another species to lose electrons.</li><li>Therefore J undergoes reduction, not oxidation.</li><li>Statements 2 and 4 are both correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q45-teaching.svg\" alt=\"Visual explanation of Redox Reactions · Oxidising agents\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Statement 1 is false: J is reduced.</li><li><strong>B.</strong> Both statements 1 and 3 are false for an oxidising agent.</li><li><strong>C.</strong> Correct: J gains electrons and its oxidation number decreases.</li><li><strong>D.</strong> Statement 3 is false because J gains rather than loses electrons.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Oxidising agent → gains electrons → oxidation number decreases.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 46,
    "sourceNumber": 18,
    "chapter": "Reversible Reactions · Haber and Contact processes",
    "title": "Four statements about the Haber process and the Contact process are listed.",
    "context": "<ol class=\"source-statements\"><li>Both processes are carried out at 200 kPa.</li><li>Both processes are carried out at 450 °C.</li><li>Both processes use a reactant that is extracted from air.</li><li>Both processes use iron as a catalyst.</li></ol><p class=\"exam-question-line\">Which two statements are correct?</p>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 4",
      "2 and 3",
      "3 and 4"
    ],
    "correct": "C",
    "answer": "C. 2 and 3",
    "explanation": "<p class=\"definition\"><strong>Both industrial processes operate at about 450 °C and use a component of air.</strong> The Haber process uses nitrogen, whereas the Contact process uses oxygen.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Haber process: N₂ + 3H₂ ⇌ 2NH₃, with an iron catalyst, roughly 450 °C and high pressure (about 200 atmospheres).</li><li>Contact process: 2SO₂ + O₂ ⇌ 2SO₃, with a vanadium(V) oxide catalyst, roughly 450 °C and low pressure.</li><li>Statement 1 is false because 200 kPa (about 2 atm) is not the pressure used for the Haber process.</li><li>Statement 4 is false because the Contact process uses V₂O₅ rather than iron.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q46-teaching.svg\" alt=\"Visual explanation of Reversible Reactions · Haber and Contact processes\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Statement 1 is false.</li><li><strong>B.</strong> Both statements 1 and 4 are false.</li><li><strong>C.</strong> Correct: 2 and 3 are true.</li><li><strong>D.</strong> Statement 4 is false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Common to both: ~450 °C and a reactant sourced from air.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 47,
    "sourceNumber": 19,
    "chapter": "Acids Bases and Salts · Indicators",
    "title": "Sodium hydroxide forms an alkaline solution.",
    "context": "<p class=\"exam-question-line\">Which indicator turns yellow when added to this solution?</p>",
    "legend": "Select one answer",
    "options": [
      "litmus",
      "methyl orange",
      "thymolphthalein",
      "universal indicator"
    ],
    "correct": "B",
    "answer": "B. methyl orange",
    "explanation": "<p class=\"definition\"><strong>Methyl orange is yellow in alkaline solution.</strong> The other indicators listed have different colours in alkalis.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>NaOH(aq) is an alkali containing OH⁻ ions.</li><li>Methyl orange changes to yellow in alkaline conditions.</li><li>Litmus is blue, thymolphthalein is blue (at sufficiently high pH), and universal indicator is blue–purple in alkaline NaOH.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q47-teaching.svg\" alt=\"Visual explanation of Acids Bases and Salts · Indicators\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Litmus turns blue, not yellow.</li><li><strong>B.</strong> Correct: methyl orange is yellow in alkaline solution.</li><li><strong>C.</strong> Thymolphthalein turns blue in sufficiently alkaline solution.</li><li><strong>D.</strong> Universal indicator is blue or purple in strongly alkaline solution.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Methyl orange: red in acid, yellow in alkali.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 48,
    "sourceNumber": 20,
    "chapter": "Acids Bases and Salts · Strong acids",
    "title": "What is the definition of a strong acid?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "It is a proton acceptor that is completely dissociated in aqueous solution.",
      "It is a proton acceptor that is partially dissociated in aqueous solution.",
      "It is a proton donor that is completely dissociated in aqueous solution.",
      "It is a proton donor that is partially dissociated in aqueous solution."
    ],
    "correct": "C",
    "answer": "C. It is a proton donor that is completely dissociated in aqueous solution.",
    "explanation": "<p class=\"definition\"><strong>A strong acid is a proton donor that completely ionises in aqueous solution.</strong> Strength refers to degree of ionisation, not concentration.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Acids donate H⁺ ions (protons); bases accept protons.</li><li>A strong acid dissociates almost completely into ions in water.</li><li>A weak acid ionises only partially.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q48-teaching.svg\" alt=\"Visual explanation of Acids Bases and Salts · Strong acids\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Proton acceptor describes a base.</li><li><strong>B.</strong> Proton acceptor describes a base, and partial dissociation does not describe a strong acid.</li><li><strong>C.</strong> Correct: proton donor with complete dissociation.</li><li><strong>D.</strong> A proton donor that partially dissociates is a weak acid.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Strong acids are fully dissociated in water; weak acids are only partially dissociated.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 49,
    "sourceNumber": 21,
    "chapter": "Acids Bases and Salts · Amphoteric oxides",
    "title": "Tin(II) oxide, SnO, is amphoteric.",
    "context": "<p class=\"exam-question-line\">Which reactions show that tin(II) oxide is amphoteric?</p><ol class=\"source-statements\"><li>4SnO → 2SnO<sub>2</sub> + 2Sn</li><li>SnO + 2HCl → SnCl<sub>2</sub> + H<sub>2</sub>O</li><li>2SnO + O<sub>2</sub> → 2SnO<sub>2</sub></li><li>SnO + 2NaOH → Na<sub>2</sub>SnO<sub>2</sub> + H<sub>2</sub>O</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 3",
      "2 and 3",
      "2 and 4"
    ],
    "correct": "D",
    "answer": "D. 2 and 4",
    "explanation": "<p class=\"definition\"><strong>An amphoteric oxide reacts with both acids and alkalis.</strong> SnO reacts with hydrochloric acid in equation 2 and sodium hydroxide in equation 4.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Equation 2 shows SnO reacting with an acid, HCl.</li><li>Equation 4 shows SnO reacting with an alkali, NaOH.</li><li>Equation 1 is disproportionation and equation 3 is oxidation, so neither alone demonstrates amphoteric behaviour.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q49-teaching.svg\" alt=\"Visual explanation of Acids Bases and Salts · Amphoteric oxides\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Reaction 1 is not an acid–base reaction showing amphoterism.</li><li><strong>B.</strong> Neither 1 nor 3 shows reaction with acid and alkali.</li><li><strong>C.</strong> Equation 3 is oxidation, not reaction with an alkali.</li><li><strong>D.</strong> Correct: SnO reacts with acid (2) and alkali (4).</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Amphoteric = reacts with both acids and bases/alkalis.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 50,
    "sourceNumber": 22,
    "chapter": "Acids Bases and Salts · Water of crystallisation",
    "title": "Which statement defines the term water of crystallisation?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "the water molecules removed from a solution when a crystalline substance is formed",
      "the water required to dissolve a crystalline substance to make a solution",
      "the water molecules present in a hydrated crystalline solid",
      "the water added to a hydrated crystallised solid to make it anhydrous"
    ],
    "correct": "C",
    "answer": "C. the water molecules present in a hydrated crystalline solid",
    "explanation": "<p class=\"definition\"><strong>Water of crystallisation consists of water molecules incorporated into the crystalline structure of a hydrated salt.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Hydrated crystals have a fixed number of water molecules per formula unit.</li><li>For example, CuSO₄·5H₂O contains five water molecules of crystallisation for each CuSO₄ formula unit.</li><li>On heating, a hydrated salt may lose water of crystallisation and become anhydrous.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q50-teaching.svg\" alt=\"Visual explanation of Acids Bases and Salts · Water of crystallisation\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary to help remember this answer.</figcaption></figure><h3>Check each answer</h3><ul class=\"option-explanations\"><li><strong>A.</strong> This describes water leaving the solution, not water inside the crystals.</li><li><strong>B.</strong> This is solvent used for dissolving, not water of crystallisation.</li><li><strong>C.</strong> Correct: water present as part of the hydrated crystal.</li><li><strong>D.</strong> Adding water does not make a substance anhydrous; removing water does.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Hydrated salt = anhydrous salt + water of crystallisation.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 51,
    "sourceNumber": 1,
    "chapter": "States of Matter · Evaporation",
    "title": "When water evaporates from a brass surface, the temperature of the brass surface decreases.",
    "context": "<p class=\"exam-question-line\">Which row describes this evaporation process?</p>",
    "legend": "Select one answer",
    "options": [
      "endothermic; from the brass surface to the water",
      "endothermic; from the water to the brass surface",
      "exothermic; from the brass surface to the water",
      "exothermic; from the water to the brass surface"
    ],
    "correct": "A",
    "answer": "A. endothermic; from the brass surface to the water",
    "explanation": "<p class=\"definition\"><strong>Evaporation is endothermic.</strong> The evaporating water absorbs thermal energy from the brass, cooling the brass surface.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Water molecules need energy to escape from the liquid into the gas state.</li><li>The energy flows from the brass surface to the water.</li><li>The brass loses thermal energy, so its temperature decreases.</li><li>Therefore the correct combination is endothermic, from brass to water.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q51-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 51\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: evaporation requires energy supplied by the brass surface.</li><li><strong>B.</strong> The process is endothermic, but this reverses the actual direction of thermal-energy transfer.</li><li><strong>C.</strong> The direction is correct, but evaporation is not exothermic.</li><li><strong>D.</strong> Both the process type and energy-transfer direction are incorrect.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Evaporation absorbs energy from the surrounding surface.</p>",
    "tableHeaders": [
      "type of process",
      "direction of transfer of thermal energy"
    ],
    "tableRows": [
      [
        "endothermic",
        "from the brass surface to the water"
      ],
      [
        "endothermic",
        "from the water to the brass surface"
      ],
      [
        "exothermic",
        "from the brass surface to the water"
      ],
      [
        "exothermic",
        "from the water to the brass surface"
      ]
    ],
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 52,
    "sourceNumber": 2,
    "chapter": "States of Matter · Melting",
    "title": "A solid lump of tin is heated until it melts.",
    "context": "<p class=\"exam-question-line\">Which statements describe what happens when solid tin melts?</p><ol class=\"source-statements\"><li>The atoms of tin move further apart.</li><li>The atoms of tin lose thermal energy to the surroundings.</li><li>The atoms of tin gain thermal energy from the surroundings.</li><li>The temperature of the tin increases.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 3",
      "2 and 4",
      "3 and 4"
    ],
    "correct": "B",
    "answer": "B. 1 and 3",
    "explanation": "<p class=\"definition\"><strong>Melting is an endothermic change of state.</strong> Tin takes in thermal energy while its atoms become less ordered and typically slightly further apart.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>During melting, energy is absorbed from the surroundings, making statement 3 correct.</li><li>Atoms become able to move relative to each other, and tin expands on melting, making statement 1 correct.</li><li>During the change of state itself, the temperature stays constant at its melting point, so statement 4 is false.</li><li>Statement 2 is false because tin gains, rather than loses, thermal energy.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q52-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 52\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Statement 1 is correct, but statement 2 is not.</li><li><strong>B.</strong> Correct: statements 1 and 3.</li><li><strong>C.</strong> Statements 2 and 4 are false for melting.</li><li><strong>D.</strong> Statement 3 is correct, but statement 4 is false during the phase change.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For a pure substance, temperature remains constant while it melts; energy is absorbed to change state.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 53,
    "sourceNumber": 3,
    "chapter": "States of Matter · Gas pressure",
    "title": "A gas is placed in a sealed container.",
    "context": "<p class=\"exam-question-line\">The gas has a pressure of one atmosphere and a temperature of 50 °C.</p><p class=\"exam-question-line\">It is then heated to 100 °C.</p><p class=\"exam-question-line\">Which row describes the cause of the pressure of the gas and the effect of increasing the temperature of the gas?</p>",
    "legend": "Select one answer",
    "options": [
      "collisions between gas particles and other gas particles; collisions become less frequent",
      "collisions between gas particles and other gas particles; the average velocity of the gas particles increases",
      "collisions between gas particles and the sides of the container; collisions between gas particles and other gas particles become less frequent",
      "collisions between gas particles and the sides of the container; the average velocity of the gas particles increases"
    ],
    "correct": "D",
    "answer": "D. collisions between gas particles and the sides of the container; the average velocity of the gas particles increases",
    "explanation": "<p class=\"definition\"><strong>Gas pressure comes from gas particles colliding with the walls of the container.</strong> Higher temperature increases their average speed.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Gas particles collide randomly with the inside walls, transferring momentum and producing pressure.</li><li>Heating raises the average kinetic energy and hence the mean particle speed.</li><li>In a rigid container, particles strike the walls harder and more frequently, increasing pressure.</li><li>The correct cause and effect are both described by row D.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q53-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 53\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Gas–gas collisions are not the direct cause of the pressure exerted on the container walls.</li><li><strong>B.</strong> It correctly predicts increased speed, but misidentifies the cause of pressure.</li><li><strong>C.</strong> Pressure is due to wall collisions, but heating does not make gas-particle collisions less frequent in a rigid container.</li><li><strong>D.</strong> Correct: wall collisions cause pressure, and average speed rises on heating.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Gas pressure = collisions with walls; heating raises average particle kinetic energy.</p>",
    "tableHeaders": [
      "the cause of gas pressure",
      "the effect of increased temperature on the gas"
    ],
    "tableRows": [
      [
        "collisions between gas particles and other gas particles",
        "collisions between gas particles and other gas particles become less frequent"
      ],
      [
        "collisions between gas particles and other gas particles",
        "the average velocity of the gas particles increases"
      ],
      [
        "collisions between gas particles and the sides of the container",
        "collisions between gas particles and other gas particles become less frequent"
      ],
      [
        "collisions between gas particles and the sides of the container",
        "the average velocity of the gas particles increases"
      ]
    ],
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 54,
    "sourceNumber": 4,
    "chapter": "Atomic Structure · Isotopes",
    "title": "A sample of element X has two isotopes.",
    "context": "<p class=\"exam-question-line\">The symbols for the two isotopes are <sup>63</sup>X and <sup>65</sup>X.</p><p class=\"exam-question-line\">The relative abundance of <sup>65</sup>X is 25.0%.</p><p class=\"exam-question-line\">What is the relative atomic mass of X?</p>",
    "legend": "Select one answer",
    "options": [
      "63.5",
      "63.7",
      "64.0",
      "64.5"
    ],
    "correct": "A",
    "answer": "A. 63.5",
    "explanation": "<p class=\"definition\"><strong>Relative atomic mass is the weighted average of the isotope masses.</strong> The 65 isotope accounts for 25%, so the 63 isotope accounts for 75%.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Abundance of ⁶³X = 100 − 25 = 75%.</li><li>Weighted average = (63 × 75 + 65 × 25) ÷ 100.</li><li>= (4725 + 1625) ÷ 100 = 63.5.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q54-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 54\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: 63.5 is the abundance-weighted average.</li><li><strong>B.</strong> 63.7 comes from an incorrect weighting or arithmetic.</li><li><strong>C.</strong> 64.0 is the midpoint but the two isotopes do not occur in equal proportions.</li><li><strong>D.</strong> 64.5 overweights the heavier isotope.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Always weight each isotope mass by its percentage abundance.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 55,
    "sourceNumber": 5,
    "chapter": "Chemical Bonding · Ionic compounds",
    "title": "Which statement about magnesium chloride, MgCl₂, is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Molten magnesium chloride conducts electricity because its electrons are free to move.",
      "It consists of anions and cations which have completely filled outer electron shells.",
      "It has a high melting point because its covalent bonds are very strong.",
      "The magnesium ions and chloride ions are bonded together by delocalised electrons."
    ],
    "correct": "B",
    "answer": "B. It consists of anions and cations which have completely filled outer electron shells.",
    "explanation": "<p class=\"definition\"><strong>Magnesium chloride has a giant ionic structure of Mg²⁺ and Cl⁻ ions.</strong> The ions have full outer electron shells.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A magnesium atom loses two electrons to become Mg²⁺.</li><li>Two chlorine atoms each gain one electron, giving two Cl⁻ ions.</li><li>The ions have stable outer-shell electron configurations.</li><li>Molten MgCl₂ conducts because ions move; its high melting point results from strong electrostatic attraction between ions.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q55-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 55\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Molten ionic substances conduct using mobile ions, not free electrons.</li><li><strong>B.</strong> Correct: the cations and anions have filled outer electron shells.</li><li><strong>C.</strong> MgCl₂ is ionic, not a giant covalent structure.</li><li><strong>D.</strong> Delocalised electrons describe metallic bonding, not ionic bonding.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Ionic bonds = electrostatic attraction between oppositely charged ions; mobile ions conduct when molten.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 56,
    "sourceNumber": 6,
    "chapter": "Chemical Bonding · Metallic bonding",
    "title": "Which row describes the structure of a solid metal and explains the property?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "lattice of negative ions in a sea of electrons; conducts electricity because the electrons are free to move",
      "lattice of negative ions in a sea of electrons; is malleable because the layers of ions can slide over each other",
      "lattice of positive ions in a sea of electrons; conducts electricity because the ions are free to move",
      "lattice of positive ions in a sea of electrons; is malleable because the layers of ions can slide over each other"
    ],
    "correct": "D",
    "answer": "D. lattice of positive ions in a sea of electrons; is malleable because the layers of ions can slide over each other",
    "explanation": "<p class=\"definition\"><strong>A metal contains a regular lattice of positive ions surrounded by delocalised electrons.</strong> Its layers of ions can slide, so metals are malleable.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Metal atoms form a lattice of positive ions with delocalised electrons between them.</li><li>Mobile electrons carry electricity, while the positive ions remain in lattice positions in the solid.</li><li>Layers of positive ions can slide while metallic attraction is maintained.</li><li>Row D combines the correct structure with a correct explanation of malleability.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q56-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 56\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Positive, not negative, metal ions form the lattice.</li><li><strong>B.</strong> The lattice ions are positive rather than negative.</li><li><strong>C.</strong> The stated lattice is correct, but electrical conduction comes from mobile delocalised electrons, not mobile ions.</li><li><strong>D.</strong> Correct: positive-ion lattice; movable layers explain malleability.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Solid metals conduct through mobile electrons and are malleable because ion layers can slide.</p>",
    "tableHeaders": [
      "structure of solid metal",
      "property of solid metal"
    ],
    "tableRows": [
      [
        "lattice of negative ions in a sea of electrons",
        "conducts electricity because the electrons are free to move"
      ],
      [
        "lattice of negative ions in a sea of electrons",
        "is malleable because the layers of ions can slide over each other"
      ],
      [
        "lattice of positive ions in a sea of electrons",
        "conducts electricity because the ions are free to move"
      ],
      [
        "lattice of positive ions in a sea of electrons",
        "is malleable because the layers of ions can slide over each other"
      ]
    ],
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 57,
    "sourceNumber": 7,
    "chapter": "Atomic Structure · Electronic configuration",
    "title": "Which atom or ion has the electronic configuration 2,8,8?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Ne",
      "Na<sup>+</sup>",
      "Br<sup>−</sup>",
      "Ca<sup>2+</sup>"
    ],
    "correct": "D",
    "answer": "D. Ca<sup>2+</sup>",
    "explanation": "<p class=\"definition\"><strong>2,8,8 represents 18 electrons.</strong> Calcium has 20 electrons as a neutral atom, but Ca²⁺ has lost two and therefore has 18.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Add the electrons: 2 + 8 + 8 = 18.</li><li>Ne has 10 electrons; Na⁺ has 10; Br⁻ has 36.</li><li>Calcium has proton number 20 and Ca²⁺ has 20 − 2 = 18 electrons.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q57-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 57\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Ne has 10 electrons (2,8).</li><li><strong>B.</strong> Na⁺ has 10 electrons (2,8).</li><li><strong>C.</strong> Br⁻ has 36 electrons (2,8,18,8).</li><li><strong>D.</strong> Correct: Ca²⁺ has 18 electrons (2,8,8).</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For a cation subtract lost electrons; for an anion add gained electrons.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 58,
    "sourceNumber": 8,
    "chapter": "Chemical Calculations · Relative formula mass",
    "title": "The formula of a compound containing element Z is Na₂Z₂O₃.",
    "context": "<p class=\"exam-question-line\">The relative formula mass of the compound is 158.</p><p class=\"exam-question-line\">What is the relative atomic mass of Z?</p>",
    "legend": "Select one answer",
    "options": [
      "32",
      "59.5",
      "64",
      "119"
    ],
    "correct": "A",
    "answer": "A. 32",
    "explanation": "<p class=\"definition\"><strong>Use the relative formula mass and subtract the known sodium and oxygen contributions.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Mᵣ = 2Aᵣ(Na) + 2Aᵣ(Z) + 3Aᵣ(O).</li><li>158 = 2(23) + 2Z + 3(16) = 46 + 2Z + 48.</li><li>158 = 94 + 2Z, so 2Z = 64 and Z = 32.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q58-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 58\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: 32.</li><li><strong>B.</strong> 59.5 comes from incorrectly accounting for the atom counts.</li><li><strong>C.</strong> 64 is the mass of two Z atoms, not one Z atom.</li><li><strong>D.</strong> 119 results from incorrect substitution or atom counting.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Multiply Aᵣ by subscripts, then divide the remaining mass by the number of unknown atoms.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 59,
    "sourceNumber": 9,
    "chapter": "Chemical Calculations · Limiting reactants",
    "title": "Magnesium reacts with steam to form hydrogen.",
    "context": "<p class=\"source-equation\">Mg + H<sub>2</sub>O → MgO + H<sub>2</sub></p><p class=\"exam-question-line\">How many molecules of hydrogen gas are made when 3.6 g of magnesium are heated with 1.8 g of steam?</p><p class=\"exam-question-line\">(Assume Avogadro's constant = 6 × 10<sup>23</sup> and the yield of magnesium oxide is 100%.)</p>",
    "legend": "Select one answer",
    "options": [
      "6 × 10<sup>22</sup>",
      "12 × 10<sup>22</sup>",
      "9 × 10<sup>22</sup>",
      "18 × 10<sup>22</sup>"
    ],
    "correct": "A",
    "answer": "A. 6 × 10<sup>22</sup>",
    "explanation": "<p class=\"definition\"><strong>Steam is the limiting reactant.</strong> The balanced equation uses 1 mol of steam to make 1 mol of hydrogen.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Moles Mg = 3.6 ÷ 24 = 0.15 mol.</li><li>Moles H₂O = 1.8 ÷ 18 = 0.10 mol.</li><li>The reaction ratio is 1:1, so 0.10 mol H₂ is produced.</li><li>Hydrogen molecules = 0.10 × 6 × 10²³ = 6 × 10²².</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q59-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 59\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: 6 × 10²² molecules from 0.10 mol H₂.</li><li><strong>B.</strong> This counts twice as many hydrogen molecules as the limiting reactant permits.</li><li><strong>C.</strong> 9 × 10²² is based on the magnesium amount (0.15 mol) without applying the limiting reactant.</li><li><strong>D.</strong> 18 × 10²² overestimates product formation.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Calculate both reactant mole amounts; the smaller stoichiometric supply limits the product.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 60,
    "sourceNumber": 10,
    "chapter": "Chemical Calculations · Empirical formula",
    "title": "Compound Y contains 48.65% carbon, 8.10% hydrogen and 43.25% oxygen by mass.",
    "context": "<p class=\"exam-question-line\">What is the empirical formula of compound Y?</p>",
    "legend": "Select one answer",
    "options": [
      "C<sub>3</sub>H<sub>3</sub>O<sub>2</sub>",
      "C<sub>2</sub>H<sub>3</sub>O",
      "CH<sub>3</sub>O",
      "C<sub>3</sub>H<sub>6</sub>O<sub>2</sub>"
    ],
    "correct": "D",
    "answer": "D. C<sub>3</sub>H<sub>6</sub>O<sub>2</sub>",
    "explanation": "<p class=\"definition\"><strong>Convert percentages into moles and simplify to the smallest whole-number ratio.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Treat the percentages as masses in 100 g.</li><li>C: 48.65 ÷ 12 = 4.054; H: 8.10 ÷ 1 = 8.10; O: 43.25 ÷ 16 = 2.703.</li><li>Divide by 2.703: C ≈ 1.5, H ≈ 3, O = 1.</li><li>Multiply all by 2: C : H : O = 3 : 6 : 2. Thus C₃H₆O₂.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q60-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 60\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> This gives a hydrogen ratio too small.</li><li><strong>B.</strong> This is not the simplified whole-number ratio of the three elements.</li><li><strong>C.</strong> This has an incorrect carbon-to-oxygen ratio.</li><li><strong>D.</strong> Correct: C₃H₆O₂ is the lowest whole-number mole ratio.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Percent ÷ Aᵣ → mole ratio → divide by smallest → whole numbers.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 61,
    "sourceNumber": 11,
    "chapter": "Rates of Reaction · Product yield",
    "title": "Calcium carbonate is reacted with an excess of dilute hydrochloric acid.",
    "context": "<p class=\"source-equation\">CaCO<sub>3</sub> + 2HCl → CaCl<sub>2</sub> + H<sub>2</sub>O + CO<sub>2</sub></p><p class=\"exam-question-line\">Which two changes, when applied together, will increase both the rate of reaction and the volume of carbon dioxide produced?</p>",
    "legend": "Select one answer",
    "options": [
      "increasing the concentration of hydrochloric acid and adding a catalyst",
      "increasing the volume of hydrochloric acid and the temperature of the reaction",
      "increasing the mass of calcium carbonate and the temperature of the reaction",
      "increasing the surface area of the calcium carbonate and adding a catalyst"
    ],
    "correct": "C",
    "answer": "C. increasing the mass of calcium carbonate and the temperature of the reaction",
    "explanation": "<p class=\"definition\"><strong>More calcium carbonate produces more CO₂, while higher temperature makes the reaction faster.</strong> The hydrochloric acid is already in excess.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The quantity of limiting calcium carbonate determines the total moles of CO₂.</li><li>Adding more CaCO₃ increases the total amount of gas that can form, as long as HCl remains in excess.</li><li>Increasing temperature makes a greater fraction of collisions energetic enough to react, so the rate increases.</li><li>A catalyst or greater surface area only changes the rate, not total gas formed from a fixed amount of CaCO₃.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q61-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 61\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Both changes may speed reaction, but neither increases gas yield with fixed CaCO₃.</li><li><strong>B.</strong> With hydrochloric acid already in excess, adding extra acid does not increase total CO₂.</li><li><strong>C.</strong> Correct: more CaCO₃ raises gas volume and higher temperature raises rate.</li><li><strong>D.</strong> These changes raise rate but not the total CO₂ from an unchanged amount of CaCO₃.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Rate and total yield are different; identify the limiting reactant.</p>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 62,
    "sourceNumber": 12,
    "chapter": "Electrochemistry · Electrolysis products",
    "title": "Concentrated aqueous sodium chloride and dilute sulfuric acid are electrolysed with inert electrodes.",
    "context": "<p class=\"exam-question-line\">Which row describes the electrode products for each electrolyte?</p>",
    "legend": "Select one answer",
    "options": [
      "chlorine, hydrogen; hydrogen, oxygen",
      "hydrogen, chlorine; hydrogen, oxygen",
      "chlorine, hydrogen; oxygen, hydrogen",
      "hydrogen, chlorine; oxygen, hydrogen"
    ],
    "correct": "B",
    "answer": "B. hydrogen, chlorine; hydrogen, oxygen",
    "explanation": "<p class=\"definition\"><strong>Concentrated sodium chloride solution produces hydrogen at the cathode and chlorine at the anode.</strong> Dilute sulfuric acid produces hydrogen at the cathode and oxygen at the anode.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>At the cathode (negative), reduction produces hydrogen from aqueous ions.</li><li>In concentrated NaCl(aq), chloride ions are oxidised to chlorine gas at the anode (positive).</li><li>In dilute H₂SO₄(aq), water is oxidised to oxygen at the anode.</li><li>Therefore the products are H₂ / Cl₂ for brine and H₂ / O₂ for sulfuric acid.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q62-teaching.svg\" loading=\"lazy\" decoding=\"async\" alt=\"Concept diagram explaining question 62\"><figcaption>Illustration for reviewing the chemistry principle behind this question.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> The electrodes for brine are swapped.</li><li><strong>B.</strong> Correct: brine H₂/Cl₂; dilute acid H₂/O₂.</li><li><strong>C.</strong> The electrode products are swapped in both cases.</li><li><strong>D.</strong> The dilute sulfuric acid cathode and anode products are reversed.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Electrolysis with inert electrodes: brine → H₂ + Cl₂; dilute sulfuric acid → H₂ + O₂.</p>",
    "tableHeaders": [
      "cathode",
      "anode",
      "cathode",
      "anode"
    ],
    "tableRows": [
      [
        "chlorine",
        "hydrogen",
        "hydrogen",
        "oxygen"
      ],
      [
        "hydrogen",
        "chlorine",
        "hydrogen",
        "oxygen"
      ],
      [
        "chlorine",
        "hydrogen",
        "oxygen",
        "hydrogen"
      ],
      [
        "hydrogen",
        "chlorine",
        "oxygen",
        "hydrogen"
      ]
    ],
    "tableHeadHtml": "<tr><th scope=\"col\" rowspan=\"2\">Option</th><th scope=\"colgroup\" colspan=\"2\">concentrated aqueous sodium chloride</th><th scope=\"colgroup\" colspan=\"2\">dilute sulfuric acid</th></tr><tr><th scope=\"col\">cathode</th><th scope=\"col\">anode</th><th scope=\"col\">cathode</th><th scope=\"col\">anode</th></tr>",
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june"
  },
  {
    "paperNumber": 63,
    "sourceNumber": 23,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Periodic Table · Group I trends",
    "title": "The diagram shows the melting points of some Group I elements.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q63-group1-melting-chart.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q63-group1-melting-chart.png\" alt=\"Bar chart of melting points for lithium, sodium, rubidium and caesium\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Chart from your supplied question screenshot. <a href=\"images/q63-group1-melting-chart.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">What is the melting point of potassium?</p>",
    "legend": "Select one answer",
    "options": [
      "185.5°C",
      "120.0°C",
      "63.5°C",
      "30.0°C"
    ],
    "correct": "C",
    "answer": "C. 63.5°C",
    "explanation": "<p class=\"definition\"><strong>Potassium is between sodium and rubidium in Group I, so its melting point is between theirs.</strong> The value is about 63.5 °C.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Melting points decrease down Group I.</li><li>Sodium melts at about 98 °C and rubidium at about 39 °C on the graph.</li><li>Potassium lies between sodium and rubidium in the group, so its melting point is intermediate.</li><li>The only suitable value is 63.5 °C.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Too high; this is above lithium and even above sodium.</li><li><strong>B.</strong> Still too high for potassium.</li><li><strong>C.</strong> Correct: potassium melts at about 63.5 °C.</li><li><strong>D.</strong> Too low; this is closer to caesium/rubidium values.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For Group I, melting points decrease down the group.</p>"
  },
  {
    "paperNumber": 64,
    "sourceNumber": 24,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Periodic Table · Halogens",
    "title": "Which row about the similarities and differences between chlorine and bromine is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Both are gases at room temperature and pressure; Chlorine and bromine have different colours.",
      "Both exist as diatomic molecules; Chlorine is denser than bromine.",
      "Both have atoms with seven outer-shell electrons; Only bromine will react with aqueous sodium chloride.",
      "Both react with aqueous potassium iodide; Chlorine is more reactive than bromine."
    ],
    "correct": "D",
    "answer": "D. Both react with aqueous potassium iodide; Chlorine is more reactive than bromine.",
    "explanation": "<p class=\"definition\"><strong>Chlorine and bromine are both halogens.</strong> They both react with iodide ions, and chlorine is more reactive than bromine.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Halogens have seven outer-shell electrons.</li><li>Bromine is a liquid at room temperature, so row A is wrong.</li><li>Chlorine and bromine both exist as diatomic molecules, but bromine is denser than chlorine, so row B is wrong.</li><li>Both react with aqueous potassium iodide, and chlorine is above bromine in Group VII so it is more reactive.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect because bromine is not a gas at room temperature.</li><li><strong>B.</strong> Incorrect because chlorine is not denser than bromine.</li><li><strong>C.</strong> Incorrect because bromine does not react with sodium chloride solution in that way.</li><li><strong>D.</strong> Correct: both react with KI(aq), and chlorine is more reactive than bromine.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For halogens: same outer-shell pattern, reactivity decreases down the group.</p>"
  },
  {
    "paperNumber": 65,
    "sourceNumber": 25,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Metals · Uses and properties",
    "title": "Which property of a metal is necessary for the named use?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "car bodies — ductile",
      "cutlery — conducts heat",
      "food containers — resists corrosion",
      "overhead electrical cables — high density"
    ],
    "correct": "C",
    "answer": "C. food containers — resists corrosion",
    "explanation": "<p class=\"definition\"><strong>Food containers need a metal that resists corrosion.</strong> Otherwise the metal would react with food or the environment.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Ductile means drawn into wires; car bodies need malleability rather than ductility.</li><li>Cutlery does conduct heat, but that is not the key property for its use.</li><li>Food containers must resist corrosion so they do not react easily.</li><li>Overhead cables should have low density, not high density.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: ductility is mainly needed for wires.</li><li><strong>B.</strong> Incorrect: heat conduction is not the essential matching property here.</li><li><strong>C.</strong> Correct: corrosion resistance is necessary for food containers.</li><li><strong>D.</strong> Incorrect: high density is not an advantage for overhead cables.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Match the use to the essential property, not just any true property of metals.</p>"
  },
  {
    "paperNumber": 66,
    "sourceNumber": 26,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Metals · Displacement reactions",
    "title": "The equation for the reaction between magnesium and aqueous copper(II) sulfate is shown.",
    "context": "<p class=\"exam-question-line\">Mg + CuSO<sub>4</sub> → Cu + MgSO<sub>4</sub></p><p class=\"exam-question-line\">Which statement is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "Copper ions are oxidised to copper metal during the reaction.",
      "Copper is displaced because it is more reactive than magnesium.",
      "The oxidation number of magnesium decreases during the reaction.",
      "The reaction happens because magnesium has a greater tendency to form positive ions than copper."
    ],
    "correct": "D",
    "answer": "D. The reaction happens because magnesium has a greater tendency to form positive ions than copper.",
    "explanation": "<p class=\"definition\"><strong>Magnesium is more reactive than copper.</strong> It loses electrons more readily and forms Mg<sup>2+</sup> ions, displacing copper from solution.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Mg changes from 0 in Mg(s) to +2 in MgSO₄, so magnesium is oxidised.</li><li>Cu²⁺ changes to Cu(s), so copper ions are reduced, not oxidised.</li><li>A more reactive metal displaces a less reactive metal from its compound.</li><li>Therefore magnesium reacts because it has a greater tendency to form positive ions than copper.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: Cu²⁺ is reduced to Cu.</li><li><strong>B.</strong> Incorrect: magnesium, not copper, is more reactive.</li><li><strong>C.</strong> Incorrect: magnesium oxidation number increases from 0 to +2.</li><li><strong>D.</strong> Correct: magnesium more readily forms positive ions.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In displacement reactions, the more reactive metal is oxidised and forms ions.</p>"
  },
  {
    "paperNumber": 67,
    "sourceNumber": 27,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Metals · Rust prevention",
    "title": "Steel is an alloy of iron.",
    "context": "<p class=\"exam-question-line\">Zinc is used to protect a steel car body from rusting. The steel body is completely coated in zinc.</p><p class=\"exam-question-line\">Which statements about this use of zinc are correct?</p><ol class=\"source-statements\"><li>The layer of zinc prevents oxygen reaching the steel to cause rust.</li><li>Zinc is used because it is a more reactive metal than iron.</li><li>If the zinc layer is scratched, the steel will rust.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 only",
      "2 and 3 only"
    ],
    "correct": "B",
    "answer": "B. 1 and 2 only",
    "explanation": "<p class=\"definition\"><strong>Zinc protects steel both as a barrier and as a sacrificial metal.</strong> So statements 1 and 2 are correct, but statement 3 is not.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The zinc coating acts as a barrier, stopping oxygen and water reaching the steel.</li><li>Zinc is more reactive than iron, so it corrodes preferentially and protects the iron.</li><li>If the coating is scratched, nearby zinc still offers sacrificial protection.</li><li>So statements 1 and 2 are correct, but 3 is false.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect because statement 3 is false.</li><li><strong>B.</strong> Correct: statements 1 and 2 only.</li><li><strong>C.</strong> Incorrect because statement 2 is also true.</li><li><strong>D.</strong> Incorrect because statement 1 is true and statement 3 is false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Galvanising protects by barrier action and sacrificial protection.</p>"
  },
  {
    "paperNumber": 68,
    "sourceNumber": 28,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Experimental Chemistry · Pure water",
    "title": "Which test results show that a sample of water is pure?",
    "context": "<ol class=\"source-statements\"><li>Its boiling point is 100 °C.</li><li>Its freezing point is 0 °C.</li><li>It turns anhydrous cobalt(II) chloride from blue to pink.</li><li>It turns anhydrous copper(II) sulfate from white to blue.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 4",
      "2 and 3",
      "3 and 4"
    ],
    "correct": "A",
    "answer": "A. 1 and 2",
    "explanation": "<p class=\"definition\"><strong>Pure substances have fixed melting/freezing and boiling points.</strong> The cobalt chloride and copper sulfate tests only show that water is present.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Pure water boils at 100 °C and freezes at 0 °C at standard pressure.</li><li>The colour changes of cobalt chloride and copper sulfate are just tests for water.</li><li>They do not prove the water is pure because impure water would also give those changes.</li><li>So only statements 1 and 2 show purity.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: boiling point and freezing point indicate purity.</li><li><strong>B.</strong> Incorrect: statement 4 only shows water is present.</li><li><strong>C.</strong> Incorrect: statement 3 only shows water is present.</li><li><strong>D.</strong> Incorrect: both 3 and 4 are tests for water, not purity.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Tests for water are different from tests for pure water.</p>"
  },
  {
    "paperNumber": 69,
    "sourceNumber": 29,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Agricultural Chemistry · Fertilisers",
    "title": "Which mixture of salts can be used as an NPK fertiliser?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "ammonium phosphate + potassium sulfate",
      "calcium phosphate + sodium nitrate",
      "potassium nitrate + calcium sulfate",
      "sodium phosphate + ammonium nitrate"
    ],
    "correct": "A",
    "answer": "A. ammonium phosphate + potassium sulfate",
    "explanation": "<p class=\"definition\"><strong>An NPK fertiliser must provide nitrogen, phosphorus and potassium.</strong> Only ammonium phosphate plus potassium sulfate supplies all three.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Ammonium phosphate contains nitrogen and phosphorus.</li><li>Potassium sulfate supplies potassium.</li><li>The other mixtures are missing at least one of N, P or K.</li><li>Therefore option A is correct.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: this mixture supplies N, P and K.</li><li><strong>B.</strong> Incorrect: no potassium compound is present.</li><li><strong>C.</strong> Incorrect: no phosphorus compound is present.</li><li><strong>D.</strong> Incorrect: sodium phosphate contains P but not K, and ammonium nitrate adds N only.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Check each salt for the nutrient ions N, P and K.</p>"
  },
  {
    "paperNumber": 70,
    "sourceNumber": 30,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Atmosphere · Air pollutants",
    "title": "Three air pollutants, X, Y and Z, are described.",
    "context": "<p class=\"exam-question-line\">X is a toxic gas formed by the incomplete combustion of fossil fuels.</p><p class=\"exam-question-line\">Y is formed by decomposing vegetation and increases global warming.</p><p class=\"exam-question-line\">Z is a cause of breathing problems and acid rain.</p><p class=\"exam-question-line\">What are X, Y and Z?</p>",
    "legend": "Select one answer",
    "options": [
      "carbon monoxide; methane; nitrogen oxides",
      "carbon monoxide; particulates; carbon dioxide",
      "sulfur dioxide; methane; particulates",
      "sulfur dioxide; particulates; carbon dioxide"
    ],
    "correct": "A",
    "answer": "A. carbon monoxide; methane; nitrogen oxides",
    "explanation": "<p class=\"definition\"><strong>X is carbon monoxide, Y is methane and Z is nitrogen oxides.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Carbon monoxide is the toxic gas produced by incomplete combustion.</li><li>Methane is released when vegetation decomposes anaerobically and is a greenhouse gas.</li><li>Nitrogen oxides cause acid rain and breathing problems.</li><li>Therefore row A matches all three descriptions.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: CO, methane and nitrogen oxides fit the descriptions.</li><li><strong>B.</strong> Incorrect: particulates do not fit Y, and carbon dioxide does not fit Z.</li><li><strong>C.</strong> Incorrect: sulfur dioxide is not formed by incomplete combustion in this way.</li><li><strong>D.</strong> Incorrect: these pollutants do not match the three descriptions.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Learn common pollutant sources and effects.</p>"
  },
  {
    "paperNumber": 71,
    "sourceNumber": 31,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Organic Chemistry · Homologous series",
    "title": "Which statement about members of the carboxylic acid homologous series is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "They have the same empirical formula and similar chemical properties.",
      "They have the same empirical formula and their displayed formula differs by a –CH<sub>2</sub>– unit.",
      "They have the same functional group and the same physical properties.",
      "They have the same functional group and similar chemical properties."
    ],
    "correct": "D",
    "answer": "D. They have the same functional group and similar chemical properties.",
    "explanation": "<p class=\"definition\"><strong>Members of a homologous series have the same functional group and similar chemical properties.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A homologous series has a common functional group.</li><li>Successive members differ by a –CH₂– unit.</li><li>They have similar chemical properties, but physical properties show a gradual trend rather than staying the same.</li><li>They do not all have the same empirical formula.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: empirical formula is not the defining feature.</li><li><strong>B.</strong> Incorrect: displayed formula differs by –CH₂–, but empirical formula is not the same throughout.</li><li><strong>C.</strong> Incorrect: physical properties are not the same.</li><li><strong>D.</strong> Correct: same functional group and similar chemical properties.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Homologous series: same functional group, similar chemistry, gradual physical-property changes.</p>"
  },
  {
    "paperNumber": 72,
    "sourceNumber": 32,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Organic Chemistry · Naming and formulae",
    "title": "Which of the named compounds have the correct structural formula?",
    "context": "<ol class=\"source-statements\"><li>ethanoic acid, CH<sub>3</sub>CH<sub>2</sub>COOH</li><li>propan-2-ol, CH<sub>3</sub>CH(OH)CH<sub>3</sub></li><li>but-2-ene, CH<sub>3</sub>CH=CHCH<sub>3</sub></li></ol>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 3",
      "2 and 3",
      "3 only"
    ],
    "correct": "C",
    "answer": "C. 2 and 3",
    "explanation": "<p class=\"definition\"><strong>Propan-2-ol and but-2-ene are correctly matched, but CH<sub>3</sub>CH<sub>2</sub>COOH is propanoic acid, not ethanoic acid.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Ethanoic acid is CH₃COOH, so statement 1 is false.</li><li>CH₃CH(OH)CH₃ is propan-2-ol, so statement 2 is true.</li><li>CH₃CH=CHCH₃ is but-2-ene, so statement 3 is true.</li><li>Therefore the correct pair is 2 and 3.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect because statement 1 is false.</li><li><strong>B.</strong> Incorrect because statement 1 is false.</li><li><strong>C.</strong> Correct: 2 and 3 only.</li><li><strong>D.</strong> Incorrect because statement 2 is also true.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Check both the carbon chain length and the position of the functional group or double bond.</p>"
  },
  {
    "paperNumber": 73,
    "sourceNumber": 33,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Petroleum · Fractional distillation",
    "title": "The diagram shows a simple fractionating column for petroleum.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q73-fractionating-column.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q73-fractionating-column.png\" alt=\"Simple fractionating column with outlets A to D\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Diagram from your supplied question screenshot. <a href=\"images/q73-fractionating-column.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">Which outlet produces the fraction with the most viscous liquids?</p>",
    "legend": "Select one answer",
    "options": [
      "A",
      "B",
      "C",
      "D"
    ],
    "correct": "D",
    "answer": "D. D",
    "explanation": "<p class=\"definition\"><strong>The most viscous liquids are found near the bottom of the fractionating column.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Fractions with higher boiling points condense lower down the column.</li><li>These larger molecules are more viscous.</li><li>Outlet D is the lowest labelled side outlet.</li><li>So D gives the most viscous liquids.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: top fractions are the least viscous.</li><li><strong>B.</strong> Incorrect: still too high in the column.</li><li><strong>C.</strong> Incorrect: more viscous fractions are lower.</li><li><strong>D.</strong> Correct: the lowest outlet gives the most viscous liquids.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In a fractionating column, larger molecules condense lower down.</p>"
  },
  {
    "paperNumber": 74,
    "sourceNumber": 34,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Organic Chemistry · Addition reactions",
    "title": "Propene reacts separately with:",
    "context": "<ul class=\"exam-question-bullets\"><li>liquid bromine, Br<sub>2</sub></li><li>hydrogen gas, H<sub>2</sub></li><li>steam, H<sub>2</sub>O</li></ul><p class=\"exam-question-line\">Which statement about these three reactions is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "Two of the reactions are addition reactions and one is a substitution reaction.",
      "The products of all three of these reactions are molecules containing exactly 9 atoms.",
      "The products of two of these reactions are molecules containing exactly 9 atoms.",
      "The products of two of these reactions are molecules containing exactly 11 atoms."
    ],
    "correct": "D",
    "answer": "D. The products of two of these reactions are molecules containing exactly 11 atoms.",
    "explanation": "<p class=\"definition\"><strong>All three are addition reactions, and two of the products contain 11 atoms.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Propene adds bromine to form C₃H₆Br₂, which has 11 atoms total.</li><li>Propene adds hydrogen to form propane, C₃H₈, which also has 11 atoms.</li><li>Propene adds steam to form propanol, C₃H₈O, which has 12 atoms.</li><li>Therefore two of the products contain exactly 11 atoms.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: all three are addition reactions.</li><li><strong>B.</strong> Incorrect: the three products do not all have 9 atoms.</li><li><strong>C.</strong> Incorrect: none of the three matching products give exactly two with 9 atoms.</li><li><strong>D.</strong> Correct: bromination and hydrogenation each give products with 11 atoms.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For alkenes, reactions with bromine, hydrogen and steam are all addition reactions.</p>"
  },
  {
    "paperNumber": 75,
    "sourceNumber": 35,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Polymers · Addition and condensation",
    "title": "Polymers are described as addition polymers or condensation polymers.",
    "context": "<p class=\"exam-question-line\">Which two rows give a correct statement about each type of polymerisation?</p>",
    "legend": "Select one answer",
    "options": [
      "1 and 3",
      "1 and 4",
      "2 and 3",
      "2 and 4"
    ],
    "correct": "C",
    "answer": "C. 2 and 3",
    "explanation": "<p class=\"definition\"><strong>Rows 2 and 3 are correct.</strong> Addition polymerisation uses monomers with double bonds and produces no other products; condensation polymerisation uses monomers with suitable functional groups and forms a small molecule as well.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Row 1 is wrong for both sides.</li><li>Row 2 is correct: addition gives no other product, condensation produces a small molecule.</li><li>Row 3 is correct: addition monomers have a double bond and condensation monomers have different functional groups.</li><li>Row 4 is wrong because nylon is a condensation polymer, not an addition polymer.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect because row 1 is wrong.</li><li><strong>B.</strong> Incorrect because row 1 is wrong.</li><li><strong>C.</strong> Correct: rows 2 and 3.</li><li><strong>D.</strong> Incorrect because row 4 is not fully correct.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Know the monomers and products for each polymerisation type.</p>",
    "tableHeaders": [
      "addition polymerisation",
      "condensation polymerisation"
    ],
    "tableRows": [
      [
        "Monomers have different functional groups.",
        "Monomers have a double bond."
      ],
      [
        "No other products are produced.",
        "A small molecule is produced as a second product."
      ],
      [
        "Monomers have a double bond.",
        "Monomers have different functional groups."
      ],
      [
        "Nylon is an addition polymer.",
        "Polyester is a condensation polymer."
      ]
    ]
  },
  {
    "paperNumber": 76,
    "sourceNumber": 36,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Polymers · Amino acids and proteins",
    "title": "Alanine is an amino acid. The structural formula of alanine is shown.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q76-alanine-polymer-options.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q76-alanine-polymer-options.png\" alt=\"Alanine structure and four labelled polymer-section diagrams A to D\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Diagrams from your supplied question screenshot. <a href=\"images/q76-alanine-polymer-options.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">It is the only monomer in a polymer.</p><p class=\"exam-question-line\">Which diagram represents a section of this polymer?</p>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "C",
    "answer": "C. Diagram C",
    "explanation": "<p class=\"definition\"><strong>Amino acids form polyamides (proteins) with repeating peptide links, –NH–CH(R)–CO–.</strong> For alanine, R = CH₃.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>When amino acids polymerise, the –COOH group of one reacts with the –NH₂ group of another to form a peptide link, –CONH–.</li><li>For alanine, each repeating unit contains –NH–CH(CH₃)–CO–.</li><li>Option C shows the correct repeating arrangement of atoms and peptide links.</li><li>The other diagrams place the groups in the wrong order or include incorrect link types.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: the peptide-link arrangement is wrong.</li><li><strong>B.</strong> Incorrect: the carbonyl and nitrogen sequence is not the correct alanine polymer repeat.</li><li><strong>C.</strong> Correct: it shows repeated –NH–CH(CH₃)–CO– units.</li><li><strong>D.</strong> Incorrect: it includes ester-type –COO– links rather than peptide links.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For amino-acid polymers, look for the peptide link –CONH– in the repeating chain.</p>"
  },
  {
    "paperNumber": 77,
    "sourceNumber": 37,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Polymers · Environmental issues",
    "title": "Which statements describe an environmental challenge caused by the disposal of plastics?",
    "context": "<ol class=\"source-statements\"><li>The burning of the plastics can release toxic gases.</li><li>Plastics are harmful to marine life.</li><li>Plastics decompose very slowly in the environment.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "A",
    "answer": "A. 1, 2 and 3",
    "explanation": "<p class=\"definition\"><strong>All three statements are correct.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Burning some plastics can release toxic gases.</li><li>Plastic waste harms marine life through ingestion and entanglement.</li><li>Most common plastics decompose very slowly, so they persist in the environment.</li><li>So all three statements describe environmental challenges.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: 1, 2 and 3 are all true.</li><li><strong>B.</strong> Incorrect: statement 3 is also true.</li><li><strong>C.</strong> Incorrect: statement 2 is also true.</li><li><strong>D.</strong> Incorrect: statement 1 is also true.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Plastic-disposal problems include pollution, harm to wildlife and toxic emissions.</p>"
  },
  {
    "paperNumber": 78,
    "sourceNumber": 38,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Rates of Reaction · Measuring rate",
    "title": "Magnesium reacts with dilute hydrochloric acid to produce hydrogen gas.",
    "context": "<p class=\"exam-question-line\">Which pieces of apparatus are needed to determine the rate of this reaction?</p><figure class=\"question-original-figure\"><a href=\"images/q78-rate-apparatus.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q78-rate-apparatus.png\" alt=\"Apparatus labelled 1 to 4: gas syringe, stopwatch, burette, tripod\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Apparatus from your supplied question screenshot. <a href=\"images/q78-rate-apparatus.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 3",
      "2 and 4",
      "3 and 4"
    ],
    "correct": "A",
    "answer": "A. 1 and 2",
    "explanation": "<p class=\"definition\"><strong>To determine rate here, you need to measure the gas volume and the time taken.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The gas syringe (1) measures the volume of hydrogen produced.</li><li>The stopwatch (2) measures time.</li><li>A burette (3) and tripod (4) are not required to measure this rate directly.</li><li>Therefore the needed apparatus are 1 and 2.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: gas syringe plus stopwatch.</li><li><strong>B.</strong> Incorrect: a burette is not needed here.</li><li><strong>C.</strong> Incorrect: a tripod does not measure rate.</li><li><strong>D.</strong> Incorrect: neither of these gives the necessary pair of measurements.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Rate needs a change measurement and a time measurement.</p>"
  },
  {
    "paperNumber": 79,
    "sourceNumber": 39,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Analysis · Tests for ions",
    "title": "Solution X contains aqueous sulfite ions.",
    "context": "<p class=\"exam-question-line\">Which method describes the test for the aqueous sulfite ions in X?</p>",
    "legend": "Select one answer",
    "options": [
      "Add nitric acid to X. The gas produced turns limewater cloudy.",
      "Add nitric acid to X. The gas produced decolourises aqueous potassium manganate(VII).",
      "Add nitric acid to X then add aqueous barium chloride to give a white precipitate.",
      "Add nitric acid to X then add aqueous silver nitrate to give a pale yellow precipitate."
    ],
    "correct": "B",
    "answer": "B. Add nitric acid to X. The gas produced decolourises aqueous potassium manganate(VII).",
    "explanation": "<p class=\"definition\"><strong>Acidified sulfites release sulfur dioxide, which decolourises aqueous potassium manganate(VII).</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Sulfite ions react with acid to form sulfur dioxide gas.</li><li>Sulfur dioxide is a reducing agent that decolourises purple potassium manganate(VII) solution.</li><li>Limewater cloudy is a test for carbon dioxide, not sulfur dioxide.</li><li>Barium chloride after acidification is used for sulfate ions; silver nitrate is used for halides.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: turning limewater cloudy indicates carbon dioxide.</li><li><strong>B.</strong> Correct: SO₂ decolourises aqueous potassium manganate(VII).</li><li><strong>C.</strong> Incorrect: this is associated with sulfate testing, not sulfite.</li><li><strong>D.</strong> Incorrect: pale yellow with silver nitrate indicates iodide.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Sulfite + acid → sulfur dioxide, which is a reducing gas.</p>"
  },
  {
    "paperNumber": 80,
    "sourceNumber": 40,
    "sourcePaper": "0620/21/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june",
    "chapter": "Experimental Chemistry · Paper chromatography",
    "title": "A chemical mixture is separated using paper chromatography.",
    "context": "<p class=\"exam-question-line\">The chromatogram is shown.</p><figure class=\"question-original-figure\"><a href=\"images/q80-chromatogram.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q80-chromatogram.png\" alt=\"Chromatogram with baseline, solvent front, and two spots\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Chromatogram from your supplied question screenshot. <a href=\"images/q80-chromatogram.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">Which statements are correct?</p><ol class=\"source-statements\"><li>The spot nearest the solvent front has an R<sub>f</sub> value greater than 0.50.</li><li>Insoluble compounds rise with the solvent front.</li><li>The lower spot is a less soluble substance than the higher spot.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "C",
    "answer": "C. 1 and 3 only",
    "explanation": "<p class=\"definition\"><strong>Statements 1 and 3 are correct.</strong> The upper spot has moved more than half way to the solvent front, and the lower spot is less soluble.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>R<sub>f</sub> = distance moved by spot ÷ distance moved by solvent front. The upper spot has travelled more than half of the solvent-front distance.</li><li>Substances must be soluble in the solvent to move up the paper, so statement 2 is false.</li><li>A lower spot has moved less distance and is therefore less soluble in the solvent than the higher spot.</li><li>So statements 1 and 3 are correct.</li></ol><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect because statement 2 is false.</li><li><strong>B.</strong> Incorrect because statement 2 is false.</li><li><strong>C.</strong> Correct: 1 and 3 only.</li><li><strong>D.</strong> Incorrect because statement 1 is also true.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In chromatography, more soluble components travel further and have larger R<sub>f</sub> values.</p>"
  },
  {
    "paperNumber": 81,
    "sourceNumber": 1,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "States of Matter · Particle movement",
    "title": "The arrangements of particles in solids, liquids and gases are different.",
    "context": "<p class=\"exam-question-line\">Which statement about the molecules in ice, water or steam is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "The H<sub>2</sub>O molecules are on average closest together in steam.",
      "The H<sub>2</sub>O molecules are on average furthest apart in water.",
      "The H<sub>2</sub>O molecules in steam have the second highest average velocity.",
      "The H<sub>2</sub>O molecules in ice are able to vibrate."
    ],
    "correct": "D",
    "answer": "D. The H<sub>2</sub>O molecules in ice are able to vibrate.",
    "explanation": "<p class=\"definition\"><strong>Molecules in a solid vibrate about fixed positions.</strong> Ice particles are not motionless.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Ice is a solid; its water molecules vibrate about fixed positions.</li><li>Water molecules in steam are much further apart than in ice or liquid water.</li><li>Steam molecules have the highest average speed of the three states under comparable heating conditions.</li><li>Only option D accurately describes particle motion in ice.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q81-teaching.svg\" alt=\"Teaching visual for question 81\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: steam particles are widely separated.</li><li><strong>B.</strong> Incorrect: steam has the largest average separation.</li><li><strong>C.</strong> Incorrect: steam has the highest, not second highest, average speed.</li><li><strong>D.</strong> Correct: the molecules in ice can vibrate.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Solids: vibrate; liquids: move past each other; gases: move freely.</p>"
  },
  {
    "paperNumber": 82,
    "sourceNumber": 2,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "States of Matter · Temperature and pressure",
    "title": "A sealed glass container contains 200 cm<sup>3</sup> of oxygen at 100 °C.",
    "context": "<p class=\"exam-question-line\">The container is cooled to 25 °C.</p><p class=\"exam-question-line\">Which row shows how the average kinetic energy of the oxygen molecules and the pressure inside the container change?</p>",
    "legend": "Select one answer",
    "options": [
      "decreases; decreases",
      "decreases; increases",
      "increases; decreases",
      "increases; increases"
    ],
    "correct": "A",
    "answer": "A. decreases; decreases",
    "explanation": "<p class=\"definition\"><strong>Cooling a gas in a rigid sealed container decreases average kinetic energy and pressure.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Temperature falls from 100 °C to 25 °C, so the particles have lower average kinetic energy.</li><li>Oxygen molecules travel more slowly and collide with the walls less forcefully and less frequently.</li><li>The gas volume remains fixed by the sealed glass container.</li><li>Pressure therefore decreases together with kinetic energy.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q82-teaching.svg\" alt=\"Teaching visual for question 82\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: both quantities decrease.</li><li><strong>B.</strong> Incorrect: pressure does not rise when the temperature falls at fixed volume.</li><li><strong>C.</strong> Incorrect: average kinetic energy falls rather than rises.</li><li><strong>D.</strong> Incorrect: both changes are in the wrong direction.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For a fixed amount of gas at constant volume, pressure increases with absolute temperature.</p>",
    "tableHeaders": [
      "average kinetic energy",
      "pressure"
    ],
    "tableRows": [
      [
        "decreases",
        "decreases"
      ],
      [
        "decreases",
        "increases"
      ],
      [
        "increases",
        "decreases"
      ],
      [
        "increases",
        "increases"
      ]
    ]
  },
  {
    "paperNumber": 83,
    "sourceNumber": 3,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Atoms and Compounds · Mixtures of compounds",
    "title": "○ and ● represent atoms of different elements.",
    "context": "<p class=\"exam-question-line\">Which diagram represents a mixture of compounds?</p>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "C",
    "answer": "C. Diagram C",
    "explanation": "<p class=\"definition\"><strong>A mixture of compounds contains different types of molecules, each made from more than one element.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Diagram A shows only one element in diatomic molecules.</li><li>Diagram B shows one type of compound repeated, a pure compound.</li><li>Diagram C shows different molecular structures involving both elements: a mixture of compounds.</li><li>Diagram D contains separate elemental molecules rather than compounds.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q83-teaching.svg\" alt=\"Teaching visual for question 83\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: all particles contain only one element.</li><li><strong>B.</strong> Incorrect: the particles are identical molecules of a single compound.</li><li><strong>C.</strong> Correct: two kinds of compounds are present.</li><li><strong>D.</strong> Incorrect: this is a mixture of elements, not compounds.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> A compound contains chemically joined atoms of different elements; a mixture has multiple substances.</p>",
    "questionVisual": "<figure class=\"question-original-figure question-user-diagram\"><a href=\"images/q83-mixture-of-compounds.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q83-mixture-of-compounds.png\" alt=\"Diagrams A to D showing two types of atoms in different molecular arrangements\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Question diagram from the supplied screenshot. <a href=\"images/q83-mixture-of-compounds.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>"
  },
  {
    "paperNumber": 84,
    "sourceNumber": 4,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Atoms and Compounds · Chemical compounds",
    "title": "Which statement explains why water is a compound?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Hydrogen and oxygen in water can only be separated using a chemical change.",
      "Hydrogen and oxygen in water can be separated using a physical change.",
      "The masses of hydrogen and oxygen combined in water are variable.",
      "Water has the same properties as both hydrogen and oxygen."
    ],
    "correct": "A",
    "answer": "A. Hydrogen and oxygen in water can only be separated using a chemical change.",
    "explanation": "<p class=\"definition\"><strong>Hydrogen and oxygen are chemically bonded in water and can only be separated by a chemical process.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A compound consists of chemically bonded elements.</li><li>Changing water into hydrogen and oxygen requires a chemical reaction such as electrolysis.</li><li>Water has a fixed H:O atomic ratio of 2:1, not variable composition.</li><li>Water has properties different from the elements it contains.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q84-teaching.svg\" alt=\"Teaching visual for question 84\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: decomposition of the compound is a chemical change.</li><li><strong>B.</strong> Incorrect: ordinary physical separation cannot split bonded H₂O.</li><li><strong>C.</strong> Incorrect: a pure compound has fixed composition.</li><li><strong>D.</strong> Incorrect: compounds usually have different properties from their elements.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Elements within a compound must be chemically separated.</p>"
  },
  {
    "paperNumber": 85,
    "sourceNumber": 5,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Atomic Structure · Isotopes",
    "title": "The table shows the number of protons, neutrons and electrons in four different particles.",
    "context": "<p class=\"exam-question-line\">Which two particles have the same chemical properties?</p>",
    "legend": "Select one answer",
    "options": [
      "W and X",
      "W and Y",
      "X and Z",
      "Y and Z"
    ],
    "correct": "B",
    "answer": "B. W and Y",
    "explanation": "<p class=\"definition\"><strong>W and Y are neutral atoms of the same element, chlorine, with different neutron numbers.</strong> They are isotopes and have the same chemical properties.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>W has 17 protons and 17 electrons; Y also has 17 protons and 17 electrons.</li><li>These particles are both neutral chlorine atoms, with different neutrons (18 and 20).</li><li>The number of electrons and their arrangement determine chemical properties.</li><li>Therefore W and Y have the same chemical properties.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q85-teaching.svg\" alt=\"Teaching visual for question 85\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: W and X have different proton and electron numbers.</li><li><strong>B.</strong> Correct: W and Y are isotopes of chlorine.</li><li><strong>C.</strong> Incorrect: X and Z are different elements/particles.</li><li><strong>D.</strong> Incorrect: Y and Z have different proton numbers.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Isotopes: same proton number, different neutron number, same electron configuration for neutral atoms.</p>",
    "tableHeaders": [
      "particle",
      "protons",
      "neutrons",
      "electrons"
    ],
    "tableRows": [
      [
        "W",
        "17",
        "18",
        "17"
      ],
      [
        "X",
        "16",
        "18",
        "18"
      ],
      [
        "Y",
        "17",
        "20",
        "17"
      ],
      [
        "Z",
        "18",
        "20",
        "18"
      ]
    ]
  },
  {
    "paperNumber": 86,
    "sourceNumber": 6,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Bonding · Giant ionic lattices",
    "title": "Which statement explains why sodium chloride, NaCl, has a high melting point?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "NaCl contains strong ionic bonds.",
      "NaCl contains strong covalent bonds.",
      "NaCl contains strong intermolecular forces.",
      "NaCl contains strong metallic bonds."
    ],
    "correct": "A",
    "answer": "A. NaCl contains strong ionic bonds.",
    "explanation": "<p class=\"definition\"><strong>Sodium chloride has a giant ionic lattice with strong electrostatic attractions between oppositely charged ions.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>NaCl is composed of Na⁺ and Cl⁻ ions arranged in a giant ionic lattice.</li><li>Oppositely charged ions are held together by strong ionic bonds.</li><li>A large amount of thermal energy is required to overcome these electrostatic attractions.</li><li>Therefore NaCl has a high melting point.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q86-teaching.svg\" alt=\"Teaching visual for question 86\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: strong ionic bonds require much energy to overcome.</li><li><strong>B.</strong> Incorrect: NaCl is not a covalent structure.</li><li><strong>C.</strong> Incorrect: ionic lattices are held by ionic bonds, not intermolecular forces between molecules.</li><li><strong>D.</strong> Incorrect: metallic bonding occurs in metals, not sodium chloride.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Ionic compounds often have high melting points because ionic attractions are strong.</p>"
  },
  {
    "paperNumber": 87,
    "sourceNumber": 7,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Bonding · Giant covalent structures",
    "title": "Different forms of an element G are used as lubricants and in cutting tools.",
    "context": "<p class=\"exam-question-line\">What is the structure of G?</p>",
    "legend": "Select one answer",
    "options": [
      "giant covalent",
      "ionic",
      "metallic",
      "simple covalent"
    ],
    "correct": "A",
    "answer": "A. giant covalent",
    "explanation": "<p class=\"definition\"><strong>Graphite and diamond are allotropes of carbon, both giant covalent structures.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Graphite contains layers of covalently bonded carbon atoms that slide over one another, making it a lubricant.</li><li>Diamond has a strong three-dimensional covalent network, making it hard enough for cutting tools.</li><li>Both are forms of carbon and both are giant covalent structures.</li><li>The correct answer is A.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q87-teaching.svg\" alt=\"Teaching visual for question 87\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: graphite and diamond are both giant covalent forms of carbon.</li><li><strong>B.</strong> Incorrect: they do not consist of positive and negative ions.</li><li><strong>C.</strong> Incorrect: carbon allotropes are not metallic lattices.</li><li><strong>D.</strong> Incorrect: graphite and diamond do not form small separate molecules.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Diamond: hard cutting; graphite: lubricating. Both are giant covalent.</p>"
  },
  {
    "paperNumber": 88,
    "sourceNumber": 8,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Stoichiometry · Formulae of ionic compounds",
    "title": "Which row shows the correct formulas of iron(II) bromide and zinc nitrate?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "FeBr<sub>2</sub>; ZnNO<sub>3</sub>",
      "FeBr<sub>2</sub>; Zn(NO<sub>3</sub>)<sub>2</sub>",
      "Fe<sub>2</sub>Br; ZnNO<sub>3</sub>",
      "Fe<sub>2</sub>Br; Zn(NO<sub>3</sub>)<sub>2</sub>"
    ],
    "correct": "B",
    "answer": "B. FeBr<sub>2</sub>; Zn(NO<sub>3</sub>)<sub>2</sub>",
    "explanation": "<p class=\"definition\"><strong>Iron(II) bromide is FeBr₂ and zinc nitrate is Zn(NO₃)₂.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Iron(II) means Fe²⁺; bromide is Br⁻, so two bromide ions balance one iron(II) ion.</li><li>Zinc forms Zn²⁺ ions and nitrate is NO₃⁻.</li><li>Two nitrate ions are needed to balance Zn²⁺; brackets group the polyatomic ion.</li><li>Therefore the correct row is B.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q88-teaching.svg\" alt=\"Teaching visual for question 88\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: zinc nitrate is missing a second nitrate ion.</li><li><strong>B.</strong> Correct: both formulae have balanced ionic charges.</li><li><strong>C.</strong> Incorrect: both formulae are wrong.</li><li><strong>D.</strong> Incorrect: Fe₂Br is not charge balanced.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Total positive charge must equal total negative charge.</p>",
    "tableHeaders": [
      "iron(II) bromide",
      "zinc nitrate"
    ],
    "tableRows": [
      [
        "FeBr<sub>2</sub>",
        "ZnNO<sub>3</sub>"
      ],
      [
        "FeBr<sub>2</sub>",
        "Zn(NO<sub>3</sub>)<sub>2</sub>"
      ],
      [
        "Fe<sub>2</sub>Br",
        "ZnNO<sub>3</sub>"
      ],
      [
        "Fe<sub>2</sub>Br",
        "Zn(NO<sub>3</sub>)<sub>2</sub>"
      ]
    ]
  },
  {
    "paperNumber": 89,
    "sourceNumber": 9,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Stoichiometry · Relative molecular mass",
    "title": "Which statement defines relative molecular mass?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "the sum of the relative atomic masses",
      "the simplest whole number ratio of the different atoms in a molecule",
      "the number and type of different atoms in a molecule",
      "the average mass of the isotopes of an element compared to 1/12th of the mass of an atom of <sup>12</sup>C"
    ],
    "correct": "A",
    "answer": "A. the sum of the relative atomic masses",
    "explanation": "<p class=\"definition\"><strong>Relative molecular mass (M<sub>r</sub>) is the sum of the relative atomic masses of all the atoms in a molecule.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Take the chemical formula of the molecule.</li><li>Count how many atoms there are of each element.</li><li>Multiply each count by the relevant relative atomic mass, then add the results.</li><li>For H₂O, Mᵣ = 2×1 + 16 = 18.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q89-teaching.svg\" alt=\"Teaching visual for question 89\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: it describes relative molecular mass.</li><li><strong>B.</strong> Incorrect: this describes the empirical formula.</li><li><strong>C.</strong> Incorrect: this describes molecular formula composition.</li><li><strong>D.</strong> Incorrect: this describes relative atomic mass, not relative molecular mass.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> To calculate Mᵣ, sum all Aᵣ values in the molecule.</p>"
  },
  {
    "paperNumber": 90,
    "sourceNumber": 10,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Stoichiometry · Limiting reactants and gas volume",
    "title": "The equation for the reaction between magnesium and dilute hydrochloric acid is shown.",
    "context": "<p class=\"exam-question-line\"><strong>Mg(s) + 2HCl(aq) → MgCl<sub>2</sub>(aq) + H<sub>2</sub>(g)</strong></p><p class=\"exam-question-line\">0.10 mol Mg is added to 100 cm<sup>3</sup> of 1.0 mol / dm<sup>3</sup> HCl(aq).</p><p class=\"exam-question-line\">The hydrogen produced is collected and its volume measured at room temperature and pressure.</p><p class=\"exam-question-line\">What is the maximum volume of hydrogen produced?</p>",
    "legend": "Select one answer",
    "options": [
      "0.05 dm<sup>3</sup>",
      "1.2 dm<sup>3</sup>",
      "2.4 dm<sup>3</sup>",
      "4.8 dm<sup>3</sup>"
    ],
    "correct": "B",
    "answer": "B. 1.2 dm<sup>3</sup>",
    "explanation": "<p class=\"definition\"><strong>The maximum hydrogen volume is 1.2 dm³ at r.t.p.</strong> Hydrochloric acid is the limiting reactant.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Convert 100 cm³ to 0.100 dm³.</li><li>Moles of HCl = concentration × volume = 1.0 × 0.100 = 0.100 mol.</li><li>The equation requires 2 mol HCl to make 1 mol H₂, giving 0.050 mol H₂.</li><li>Volume at r.t.p. = 0.050 × 24 dm³ = 1.2 dm³.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q90-teaching.svg\" alt=\"Teaching visual for question 90\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: 0.05 is the amount in moles, not gas volume.</li><li><strong>B.</strong> Correct: 0.05 mol × 24 dm³/mol = 1.2 dm³.</li><li><strong>C.</strong> Incorrect: this assumes 0.1 mol H₂ and ignores the 2:1 HCl:H₂ ratio.</li><li><strong>D.</strong> Incorrect: this doubles the amount and volume.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Identify limiting reactant before calculating gas volume at r.t.p. (24 dm³/mol).</p>"
  },
  {
    "paperNumber": 91,
    "sourceNumber": 11,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Electrochemistry · Silver electroplating",
    "title": "The apparatus shown is used to electroplate a copper spoon with silver.",
    "context": "<p class=\"exam-question-line\">Which row is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "silver; copper spoon; aqueous silver nitrate",
      "silver; copper spoon; aqueous copper(II) chloride",
      "copper spoon; silver; aqueous silver nitrate",
      "copper spoon; silver; aqueous copper(II) nitrate"
    ],
    "correct": "A",
    "answer": "A. silver; copper spoon; aqueous silver nitrate",
    "explanation": "<p class=\"definition\"><strong>The spoon is the cathode, silver is the anode, and aqueous silver nitrate supplies Ag⁺ ions.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The copper spoon is the object to be coated, so it is connected to the negative cathode.</li><li>Silver ions gain electrons at the cathode and deposit as silver metal on the spoon.</li><li>A silver anode dissolves to replace silver ions in the solution.</li><li>An aqueous silver salt, such as silver nitrate, provides Ag⁺ ions; therefore option A is correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q91-teaching.svg\" alt=\"Teaching visual for question 91\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: silver anode, copper-spoon cathode, AgNO₃(aq) electrolyte.</li><li><strong>B.</strong> Incorrect: CuCl₂ does not supply Ag⁺ for silver plating.</li><li><strong>C.</strong> Incorrect: the spoon must be the cathode, not the anode.</li><li><strong>D.</strong> Incorrect: electrode roles and electrolyte are wrong.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For electroplating, the object being plated is the cathode (−).</p>",
    "questionVisual": "<figure class=\"question-original-figure question-user-diagram\"><a href=\"images/q91-silver-electroplating.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q91-silver-electroplating.png\" alt=\"Original silver electroplating apparatus with a copper spoon electrode, silver electrode, and power supply\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Apparatus diagram from the supplied screenshot. <a href=\"images/q91-silver-electroplating.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "tableHeaders": [
      "anode",
      "cathode",
      "electrolyte"
    ],
    "tableRows": [
      [
        "silver",
        "copper spoon",
        "aqueous silver nitrate"
      ],
      [
        "silver",
        "copper spoon",
        "aqueous copper(II) chloride"
      ],
      [
        "copper spoon",
        "silver",
        "aqueous silver nitrate"
      ],
      [
        "copper spoon",
        "silver",
        "aqueous copper(II) nitrate"
      ]
    ]
  },
  {
    "paperNumber": 92,
    "sourceNumber": 12,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Electrochemistry · Electrolysis of dilute sulfuric acid",
    "title": "Dilute sulfuric acid is electrolysed using inert electrodes.",
    "context": "<p class=\"exam-question-line\">What is produced at the anode?</p>",
    "legend": "Select one answer",
    "options": [
      "hydrogen",
      "oxygen",
      "sulfur",
      "sulfur dioxide"
    ],
    "correct": "B",
    "answer": "B. oxygen",
    "explanation": "<p class=\"definition\"><strong>Oxygen is produced at the anode.</strong> In dilute sulfuric acid with inert electrodes, water is discharged to make oxygen at the positive electrode.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>In electrolysis, the anode is the positive electrode where oxidation occurs.</li><li>In dilute sulfuric acid, sulfate ions are not discharged under these conditions; water / hydroxide is oxidised instead.</li><li>This produces oxygen gas at the anode.</li><li>Hydrogen is produced at the cathode, not the anode.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q92-teaching.svg\" alt=\"Teaching visual for question 92\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: hydrogen is formed at the cathode.</li><li><strong>B.</strong> Correct: oxygen is released at the anode.</li><li><strong>C.</strong> Incorrect: sulfur is not formed.</li><li><strong>D.</strong> Incorrect: sulfur dioxide is not the anode product in this electrolysis.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For dilute sulfuric acid with inert electrodes: cathode → hydrogen, anode → oxygen.</p>"
  },
  {
    "paperNumber": 93,
    "sourceNumber": 13,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Electrochemistry · Copper(II) sulfate with copper electrodes",
    "title": "Aqueous copper(II) sulfate is a blue solution. The solution is electrolysed using copper electrodes.",
    "context": "<p class=\"exam-question-line\">Which row describes the changes that take place during the electrolysis?</p>",
    "legend": "Select one answer",
    "options": [
      "decreases; increases; becomes paler",
      "decreases; increases; stays the same",
      "increases; decreases; becomes paler",
      "increases; decreases; stays the same"
    ],
    "correct": "D",
    "answer": "D. increases; decreases; stays the same",
    "explanation": "<p class=\"definition\"><strong>The cathode gains mass, the anode loses mass, and the blue colour stays the same.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>At the cathode, Cu²⁺ ions gain electrons and plate out as copper metal, so the cathode mass increases.</li><li>At the anode, copper atoms lose electrons and enter solution as Cu²⁺ ions, so the anode mass decreases.</li><li>Because Cu²⁺ ions removed at the cathode are replaced by Cu²⁺ from the anode, the solution concentration stays nearly constant.</li><li>Therefore the blue colour remains the same and row D is correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q93-teaching.svg\" alt=\"Teaching visual for question 93\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: the cathode should gain mass, not lose it, and the solution colour stays the same.</li><li><strong>B.</strong> Incorrect: the cathode does not decrease in mass.</li><li><strong>C.</strong> Incorrect: the colour does not become paler because Cu²⁺ ions are replenished.</li><li><strong>D.</strong> Correct: cathode increases, anode decreases, colour stays the same.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> With copper electrodes in CuSO₄(aq), copper simply transfers from anode to cathode.</p>",
    "tableHeaders": [
      "mass of cathode",
      "mass of anode",
      "colour of solution"
    ],
    "tableRows": [
      [
        "decreases",
        "increases",
        "becomes paler"
      ],
      [
        "decreases",
        "increases",
        "stays the same"
      ],
      [
        "increases",
        "decreases",
        "becomes paler"
      ],
      [
        "increases",
        "decreases",
        "stays the same"
      ]
    ]
  },
  {
    "paperNumber": 94,
    "sourceNumber": 14,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Energetics · Bond energies",
    "title": "Nitrogen trifluoride, NF₃, is used in the manufacture of certain types of solar panels. The equation for the formation of nitrogen trifluoride is shown.",
    "context": "<p class=\"exam-question-line\"><strong>N<sub>2</sub> + 3F<sub>2</sub> → 2NF<sub>3</sub></strong></p><p class=\"exam-question-line\">Using the table of bond energies, what is the energy change for this reaction?</p>",
    "legend": "Select one answer",
    "options": [
      "−560 kJ / mol",
      "−280 kJ / mol",
      "+280 kJ / mol",
      "+3080 kJ / mol"
    ],
    "correct": "B",
    "answer": "B. −280 kJ / mol",
    "explanation": "<p class=\"definition\"><strong>The reaction energy change is −280 kJ/mol.</strong> Use ΔH = bonds broken − bonds formed.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Break one N≡N bond: 950 kJ/mol.</li><li>Break three F–F bonds: 3 × 150 = 450 kJ/mol. Total energy in = 1400 kJ/mol.</li><li>Form six N–F bonds in 2NF₃: 6 × 280 = 1680 kJ/mol.</li><li>ΔH = 1400 − 1680 = −280 kJ/mol, so option B is correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q94-teaching.svg\" alt=\"Teaching visual for question 94\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: this value is too negative.</li><li><strong>B.</strong> Correct: broken 1400 minus formed 1680 equals −280.</li><li><strong>C.</strong> Incorrect: sign is wrong; the reaction is exothermic.</li><li><strong>D.</strong> Incorrect: this is close to the total bond energies involved, not the net change.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Bond energy calculation: ΔH = Σ(bonds broken) − Σ(bonds formed).</p>",
    "tableHeaders": [
      "type of bond",
      "bond energy in kJ / mol"
    ],
    "tableRows": [
      [
        "N≡N",
        "+950"
      ],
      [
        "F–F",
        "+150"
      ],
      [
        "N–F",
        "+280"
      ]
    ]
  },
  {
    "paperNumber": 95,
    "sourceNumber": 15,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Organic Chemistry · Esterification",
    "title": "Ethanol and ethanoic acid react to form ethyl ethanoate and water.",
    "context": "<p class=\"exam-question-line\"><strong>CH<sub>3</sub>CH<sub>2</sub>OH + CH<sub>3</sub>CO<sub>2</sub>H ⇌ CH<sub>3</sub>CO<sub>2</sub>CH<sub>2</sub>CH<sub>3</sub> + H<sub>2</sub>O</strong></p><p class=\"exam-question-line\">Which statement explains why concentrated sulfuric acid is added to the reaction mixture?</p>",
    "legend": "Select one answer",
    "options": [
      "The position of equilibrium moves to the left-hand side.",
      "Sulfuric acid is a weaker acid than ethanoic acid.",
      "The total frequency of collisions decreases.",
      "Sulfuric acid acts as a catalyst for the reaction."
    ],
    "correct": "D",
    "answer": "D. Sulfuric acid acts as a catalyst for the reaction.",
    "explanation": "<p class=\"definition\"><strong>Concentrated sulfuric acid acts as a catalyst for esterification.</strong> It can also help remove water, but among these options the correct reason is catalysis.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Esterification is slow at room conditions, so an acid catalyst is used.</li><li>Concentrated sulfuric acid provides an acidic medium and speeds up the reaction pathway.</li><li>A catalyst increases the rate without being used up.</li><li>Therefore option D is the correct statement.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q95-teaching.svg\" alt=\"Teaching visual for question 95\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: if water is removed, equilibrium tends to move right, not left.</li><li><strong>B.</strong> Incorrect: sulfuric acid is stronger, not weaker, than ethanoic acid.</li><li><strong>C.</strong> Incorrect: a catalyst does not reduce collision frequency.</li><li><strong>D.</strong> Correct: sulfuric acid acts as a catalyst.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In esterification, concentrated sulfuric acid is commonly used as the acid catalyst.</p>"
  },
  {
    "paperNumber": 96,
    "sourceNumber": 16,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Rates of Reaction · Effect of concentration",
    "title": "Which statement explains why increasing the concentration of a reactant increases the rate of reaction?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "There is a higher percentage of successful collisions between particles.",
      "The activation energy of the reaction decreases.",
      "There is a higher percentage of collisions involving particles with energy greater than the activation energy.",
      "There are more collisions per second between particles."
    ],
    "correct": "D",
    "answer": "D. There are more collisions per second between particles.",
    "explanation": "<p class=\"definition\"><strong>Increasing concentration increases the number of collisions per second.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Higher concentration means more reacting particles in the same volume.</li><li>Particles are closer together and collide more often.</li><li>The activation energy is unchanged, and the fraction with energy above Eₐ is mainly affected by temperature, not concentration.</li><li>So the rate rises because there are more collisions per second.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q96-teaching.svg\" alt=\"Teaching visual for question 96\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: concentration mainly changes collision frequency, not the percentage that succeed.</li><li><strong>B.</strong> Incorrect: activation energy only changes with a catalyst.</li><li><strong>C.</strong> Incorrect: this percentage is not increased by concentration alone.</li><li><strong>D.</strong> Correct: more frequent collisions increase reaction rate.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Concentration affects collision frequency; temperature affects the fraction above activation energy.</p>"
  },
  {
    "paperNumber": 97,
    "sourceNumber": 17,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Industrial Chemistry · Haber process",
    "title": "The Haber process is used to make ammonia.",
    "context": "<p class=\"exam-question-line\"><strong>N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub></strong></p><p class=\"exam-question-line\">Which statements about the Haber process are correct?</p>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 4",
      "2, 3 and 4",
      "2 and 3 only"
    ],
    "correct": "D",
    "answer": "D. 2 and 3 only",
    "explanation": "<p class=\"definition\"><strong>Statements 2 and 3 only are correct.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Nitrogen is obtained from the air, so statement 2 is true.</li><li>Industrial hydrogen is obtained mainly from methane / natural gas, so statement 3 is true.</li><li>Statement 1 is not the usual industrial source of hydrogen.</li><li>Statement 4 is false because the pressure is high (about 200 atm), not 1 atm, although iron is the catalyst.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q97-teaching.svg\" alt=\"Teaching visual for question 97\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: statement 1 is false.</li><li><strong>B.</strong> Incorrect: statement 4 is false because the pressure is wrong.</li><li><strong>C.</strong> Incorrect: statement 4 is still false, so this option is not fully correct.</li><li><strong>D.</strong> Correct: only statements 2 and 3 are correct.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Haber process: N₂ from air, H₂ from methane, iron catalyst, high pressure.</p>"
  },
  {
    "paperNumber": 98,
    "sourceNumber": 18,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Redox · Oxidation and oxidising agents",
    "title": "The equation represents the reaction between sulfur dioxide and acidified potassium dichromate(VI).",
    "context": "<p class=\"exam-question-line\"><strong>3SO<sub>2</sub> + Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup> + 2H<sup>+</sup> → 3SO<sub>4</sub><sup>2−</sup> + 2Cr<sup>3+</sup> + H<sub>2</sub>O</strong></p><p class=\"exam-question-line\">What is oxidised and what is the oxidising agent in this reaction?</p>",
    "legend": "Select one answer",
    "options": [
      "Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>; H<sup>+</sup>",
      "Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>; Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>",
      "SO<sub>2</sub>; Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>",
      "SO<sub>2</sub>; H<sup>+</sup>"
    ],
    "correct": "C",
    "answer": "C. SO<sub>2</sub>; Cr<sub>2</sub>O<sub>7</sub><sup>2−</sup>",
    "explanation": "<p class=\"definition\"><strong>SO₂ is oxidised, and dichromate(VI) ions are the oxidising agent.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Sulfur in SO₂ increases in oxidation state as it becomes sulfate, so SO₂ is oxidised.</li><li>Dichromate(VI), Cr₂O₇²⁻, is reduced to Cr³⁺.</li><li>A species that is reduced causes oxidation of the other species, so it is the oxidising agent.</li><li>Therefore the correct pair is SO₂ and Cr₂O₇²⁻.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q98-teaching.svg\" alt=\"Teaching visual for question 98\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: dichromate is reduced, not oxidised, and H⁺ is not the oxidising agent.</li><li><strong>B.</strong> Incorrect: dichromate is the oxidising agent but it is not oxidised.</li><li><strong>C.</strong> Correct: SO₂ is oxidised and Cr₂O₇²⁻ is the oxidising agent.</li><li><strong>D.</strong> Incorrect: H⁺ is not the oxidising agent here.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Oxidising agent = species that gets reduced while oxidising the other substance.</p>"
  },
  {
    "paperNumber": 99,
    "sourceNumber": 19,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Rates of Reaction · Strong and weak acids",
    "title": "A known mass of magnesium is added to excess dilute hydrochloric acid.",
    "context": "<p class=\"exam-question-line\">The total volume of hydrogen produced is 70 cm<sup>3</sup>.</p><p class=\"exam-question-line\">The experiment is repeated using dilute ethanoic acid in place of dilute hydrochloric acid.</p><p class=\"exam-question-line\">All other conditions are the same.</p><p class=\"exam-question-line\">Which row gives the relative rate of the reaction and the total volume of hydrogen produced in the second experiment?</p>",
    "legend": "Select one answer",
    "options": [
      "faster; 35",
      "faster; 70",
      "slower; 35",
      "slower; 70"
    ],
    "correct": "D",
    "answer": "D. slower; 70",
    "explanation": "<p class=\"definition\"><strong>The reaction is slower, but the total volume of hydrogen stays 70 cm³.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Hydrochloric acid is a strong acid, while ethanoic acid is a weak acid.</li><li>A weak acid provides a lower concentration of H⁺ ions, so the reaction with magnesium is slower.</li><li>The same mass of magnesium is used, and the acid is still in excess, so the same total moles of hydrogen are produced.</li><li>Therefore the total gas volume remains 70 cm³, but the rate is slower.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q99-teaching.svg\" alt=\"Teaching visual for question 99\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: the reaction is not faster in a weaker acid.</li><li><strong>B.</strong> Incorrect: the rate is slower, not faster.</li><li><strong>C.</strong> Incorrect: the total volume is not halved because the same amount of magnesium reacts.</li><li><strong>D.</strong> Correct: slower rate, same total hydrogen volume.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Weak acids react more slowly than strong acids of similar concentration, but excess acid still gives the same total gas if the metal amount is unchanged.</p>",
    "tableHeaders": [
      "relative rate of reaction",
      "total volume of hydrogen / cm<sup>3</sup>"
    ],
    "tableRows": [
      [
        "faster",
        "35"
      ],
      [
        "faster",
        "70"
      ],
      [
        "slower",
        "35"
      ],
      [
        "slower",
        "70"
      ]
    ]
  },
  {
    "paperNumber": 100,
    "sourceNumber": 20,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Acids, Bases and Salts · Carbonates with acids",
    "title": "Which products are formed when magnesium carbonate reacts with dilute hydrochloric acid?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "carbon dioxide, hydrogen and magnesium chloride",
      "carbon dioxide and magnesium chloride only",
      "carbon dioxide, water and magnesium chloride",
      "water and magnesium chloride only"
    ],
    "correct": "C",
    "answer": "C. carbon dioxide, water and magnesium chloride",
    "explanation": "<p class=\"definition\"><strong>Carbon dioxide, water and magnesium chloride are formed.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Carbonates react with acids to form a salt, water and carbon dioxide.</li><li>Here the metal carbonate is magnesium carbonate, and the acid is hydrochloric acid.</li><li>The salt formed is magnesium chloride.</li><li>So the products are carbon dioxide, water and magnesium chloride.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q100-teaching.svg\" alt=\"Teaching visual for question 100\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: hydrogen is not produced when a carbonate reacts with an acid.</li><li><strong>B.</strong> Incorrect: water is missing.</li><li><strong>C.</strong> Correct: acid + carbonate → salt + water + carbon dioxide.</li><li><strong>D.</strong> Incorrect: carbon dioxide is also formed.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> General reaction: acid + carbonate → salt + water + carbon dioxide.</p>"
  },
  {
    "paperNumber": 101,
    "sourceNumber": 21,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Acids and Bases · Titration technique",
    "title": "Dilute hydrochloric acid is titrated against aqueous sodium hydroxide.",
    "context": "<p class=\"exam-question-line\">At the start of the titration, dilute hydrochloric acid is added to a conical flask using a .......1.......</p><p class=\"exam-question-line\">A few drops of methyl orange indicator are added to the dilute hydrochloric acid in the conical flask.</p><p class=\"exam-question-line\">Aqueous sodium hydroxide is added .......2....... until the colour of the indicator just .......3.......</p><p class=\"exam-question-line\">Which row completes the gaps 1, 2 and 3?</p>",
    "legend": "Select one answer",
    "options": [
      "burette; dropwise; disappears",
      "burette; 1 cm<sup>3</sup> at a time; changes",
      "volumetric pipette; dropwise; changes",
      "volumetric pipette; 1 cm<sup>3</sup> at a time; disappears"
    ],
    "correct": "C",
    "answer": "C. volumetric pipette; dropwise; changes",
    "explanation": "<p class=\"definition\"><strong>Use a volumetric pipette to transfer the acid, then add alkali dropwise until the indicator just changes colour.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A titration starts with a measured volume of one solution in the conical flask. A volumetric pipette is used for this accurate transfer.</li><li>The other solution is run from a burette into the flask. Near the end-point it must be added slowly, dropwise.</li><li>Methyl orange does not disappear; it changes colour at the end-point.</li><li>So the correct row is: volumetric pipette, dropwise, changes.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q101-teaching.svg\" alt=\"Teaching visual for question 101\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: this gives the right apparatus and end-point technique.</li><li><strong>B.</strong> Incorrect: titrations are not done by adding 1 cm³ at a time near the endpoint, and the colour does not disappear.</li><li><strong>C.</strong> Incorrect: the acid is not added to the flask using a burette in this setup.</li><li><strong>D.</strong> Incorrect: a burette is not used for the initial measured acid in the flask.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In titration: pipette into flask, burette above, add dropwise until the indicator just changes colour.</p>",
    "tableHeaders": [
      "1",
      "2",
      "3"
    ],
    "tableRows": [
      [
        "burette",
        "dropwise",
        "disappears"
      ],
      [
        "burette",
        "1 cm<sup>3</sup> at a time",
        "changes"
      ],
      [
        "volumetric pipette",
        "dropwise",
        "changes"
      ],
      [
        "volumetric pipette",
        "1 cm<sup>3</sup> at a time",
        "disappears"
      ]
    ]
  },
  {
    "paperNumber": 102,
    "sourceNumber": 22,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Salts and Solubility · Precipitation",
    "title": "Four aqueous substances are listed.",
    "context": "<p class=\"exam-question-line\">1 &nbsp;&nbsp;&nbsp; ammonium carbonate</p><p class=\"exam-question-line\">2 &nbsp;&nbsp;&nbsp; calcium sulfate</p><p class=\"exam-question-line\">3 &nbsp;&nbsp;&nbsp; potassium chloride</p><p class=\"exam-question-line\">4 &nbsp;&nbsp;&nbsp; sodium nitrate</p><p class=\"exam-question-line\">Which two substances, when added together, will give a precipitate?</p>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 3",
      "2 and 4",
      "3 and 4"
    ],
    "correct": "A",
    "answer": "A. 1 and 2",
    "explanation": "<p class=\"definition\"><strong>Ammonium carbonate and calcium sulfate form a precipitate of calcium carbonate.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Look for a pair that can swap ions to make an insoluble salt.</li><li>Ammonium carbonate provides CO₃²⁻ ions and calcium sulfate provides Ca²⁺ ions.</li><li>Calcium carbonate is insoluble, so a precipitate forms. The other possible products remain soluble.</li><li>Therefore substances 1 and 2 give a precipitate.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q102-teaching.svg\" alt=\"Teaching visual for question 102\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: CaCO₃ precipitates when 1 and 2 are mixed.</li><li><strong>B.</strong> Incorrect: ammonium and potassium salts remain soluble.</li><li><strong>C.</strong> Incorrect: calcium nitrate and sodium sulfate are soluble.</li><li><strong>D.</strong> Incorrect: potassium and sodium salts are usually soluble and no precipitate forms.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> A precipitate forms when two aqueous solutions produce an insoluble salt.</p>"
  },
  {
    "paperNumber": 103,
    "sourceNumber": 23,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Periodic Table · Structure and trends",
    "title": "Which statements about the Periodic Table are correct?",
    "context": "<p class=\"exam-question-line\">1 &nbsp;&nbsp;&nbsp; The horizontal rows of the Periodic Table are called groups.</p><p class=\"exam-question-line\">2 &nbsp;&nbsp;&nbsp; The Periodic Table is arranged in order of increasing proton number.</p><p class=\"exam-question-line\">3 &nbsp;&nbsp;&nbsp; The elements in the second column from the left of the Periodic Table form ions with a charge of 2+.</p><p class=\"exam-question-line\">4 &nbsp;&nbsp;&nbsp; Elements in a horizontal row of the Periodic Table become more metallic going from left to right.</p>",
    "legend": "Select one answer",
    "options": [
      "1 and 2",
      "1 and 4",
      "2 and 3",
      "3 and 4"
    ],
    "correct": "C",
    "answer": "C. 2 and 3",
    "explanation": "<p class=\"definition\"><strong>Statements 2 and 3 are correct.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Horizontal rows are called periods, not groups, so statement 1 is false.</li><li>The modern Periodic Table is arranged by increasing proton (atomic) number, so statement 2 is true.</li><li>The second column from the left is Group 2; these metals form 2+ ions, so statement 3 is true.</li><li>Metallic character decreases across a period from left to right, so statement 4 is false.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q103-teaching.svg\" alt=\"Teaching visual for question 103\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: statement 1 is false.</li><li><strong>B.</strong> Incorrect: both 1 and 4 are false.</li><li><strong>C.</strong> Correct: statements 2 and 3 are true.</li><li><strong>D.</strong> Incorrect: statement 4 is false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Rows are periods, columns are groups, and Group 2 elements form 2+ ions.</p>"
  },
  {
    "paperNumber": 104,
    "sourceNumber": 24,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Periodic Table · Group I properties",
    "title": "Which statement about alkali metals is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Lithium is denser than sodium.",
      "Sodium is more reactive than potassium.",
      "Sodium has a higher melting point than potassium.",
      "Potassium has more outer-shell electrons than sodium."
    ],
    "correct": "C",
    "answer": "C. Sodium has a higher melting point than potassium.",
    "explanation": "<p class=\"definition\"><strong>Sodium has a higher melting point than potassium.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Down Group 1, melting points decrease, so sodium has a higher melting point than potassium.</li><li>Lithium is less dense than sodium, so option A is wrong.</li><li>Reactivity increases down the group, so potassium is more reactive than sodium.</li><li>All Group 1 metals have one outer-shell electron, so potassium does not have more than sodium.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q104-teaching.svg\" alt=\"Teaching visual for question 104\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: lithium is less dense than sodium.</li><li><strong>B.</strong> Incorrect: potassium is more reactive than sodium.</li><li><strong>C.</strong> Correct: melting point decreases down the group, so Na > K.</li><li><strong>D.</strong> Incorrect: both have one outer-shell electron.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In Group 1, reactivity increases down the group while melting point decreases.</p>"
  },
  {
    "paperNumber": 105,
    "sourceNumber": 25,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Metals · Alloys and malleability",
    "title": "Which row describes the difference in malleability between alloys and pure metals and explains the difference?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "less malleable; different-sized atoms slide more easily over each other",
      "less malleable; different-sized atoms slide less easily over each other",
      "more malleable; different-sized atoms slide more easily over each other",
      "more malleable; different-sized atoms slide less easily over each other"
    ],
    "correct": "B",
    "answer": "B. less malleable; different-sized atoms slide less easily over each other",
    "explanation": "<p class=\"definition\"><strong>Alloys are less malleable because different-sized atoms slide less easily over each other.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>In a pure metal, layers of atoms can slide over each other fairly easily.</li><li>In an alloy, atoms of different sizes distort the regular arrangement.</li><li>This makes the layers harder to slide, so the alloy is less malleable.</li><li>Therefore the correct row is B.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q105-teaching.svg\" alt=\"Teaching visual for question 105\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: different-sized atoms do not slide more easily.</li><li><strong>B.</strong> Correct: alloys are less malleable because the layers slide less easily.</li><li><strong>C.</strong> Incorrect: alloys are usually less, not more, malleable than pure metals.</li><li><strong>D.</strong> Incorrect: if sliding is less easy, the metal becomes less malleable, not more.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Alloys are harder and less malleable because their layers are distorted by atoms of different sizes.</p>",
    "tableHeaders": [
      "malleability of an alloy compared with pure metal",
      "explanation"
    ],
    "tableRows": [
      [
        "less malleable",
        "different-sized atoms slide more easily over each other"
      ],
      [
        "less malleable",
        "different-sized atoms slide less easily over each other"
      ],
      [
        "more malleable",
        "different-sized atoms slide more easily over each other"
      ],
      [
        "more malleable",
        "different-sized atoms slide less easily over each other"
      ]
    ]
  },
  {
    "paperNumber": 106,
    "sourceNumber": 26,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Metals · Reactivity and oxide layers",
    "title": "Aluminium does not react with dilute hydrochloric acid.",
    "context": "<p class=\"exam-question-line\">Zinc reacts with dilute hydrochloric acid to produce hydrogen gas.</p><p class=\"exam-question-line\">Which statement explains these observations?</p>",
    "legend": "Select one answer",
    "options": [
      "Aluminium has a greater tendency than zinc to form positive ions.",
      "Only aluminium is coated with a layer of its oxide.",
      "Aluminium is above zinc in the reactivity series.",
      "Zinc has a greater tendency than aluminium to form positive ions."
    ],
    "correct": "B",
    "answer": "B. Only aluminium is coated with a layer of its oxide.",
    "explanation": "<p class=\"definition\"><strong>Aluminium is protected by a coating of aluminium oxide, which prevents the acid from reacting with the metal underneath.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Although aluminium is reactive, it quickly forms a thin protective oxide layer.</li><li>This oxide layer prevents dilute hydrochloric acid from reaching much of the metal.</li><li>Zinc does not have such a protective layer in the same way, so it reacts with dilute acid to make hydrogen gas.</li><li>Therefore the observation is best explained by the oxide coating on aluminium.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q106-teaching.svg\" alt=\"Teaching visual for question 106\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: this does not explain why aluminium appears unreactive in the experiment.</li><li><strong>B.</strong> Correct: the protective aluminium oxide layer prevents reaction.</li><li><strong>C.</strong> Incorrect: this is true about reactivity, but not the reason for the observed lack of reaction.</li><li><strong>D.</strong> Incorrect: aluminium is actually more reactive than zinc.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Aluminium may appear less reactive because its oxide layer protects it.</p>"
  },
  {
    "paperNumber": 107,
    "sourceNumber": 27,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Extraction of Metals · Blast furnace",
    "title": "Which equation represents the extraction of iron from hematite in a blast furnace?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "Fe<sub>2</sub>O<sub>3</sub> + 3CO → 2Fe + 3CO<sub>2</sub>",
      "FeO + CO → Fe + CO<sub>2</sub>",
      "2Fe<sub>2</sub>O<sub>3</sub> → 2Fe + 3O<sub>2</sub>",
      "FeO + SiO<sub>2</sub> → Fe + SiO<sub>3</sub>"
    ],
    "correct": "A",
    "answer": "A. Fe<sub>2</sub>O<sub>3</sub> + 3CO → 2Fe + 3CO<sub>2</sub>",
    "explanation": "<p class=\"definition\"><strong>Hematite, Fe₂O₃, is reduced by carbon monoxide in the blast furnace to form iron.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The iron ore hematite is iron(III) oxide, Fe₂O₃.</li><li>In the blast furnace, carbon monoxide acts as the reducing agent.</li><li>The overall reduction can be represented as Fe₂O₃ + 3CO → 2Fe + 3CO₂.</li><li>So option A is the correct extraction equation.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q107-teaching.svg\" alt=\"Teaching visual for question 107\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: this shows hematite reduced by carbon monoxide.</li><li><strong>B.</strong> Incorrect: FeO is not hematite.</li><li><strong>C.</strong> Incorrect: hematite is not extracted simply by thermal decomposition like this.</li><li><strong>D.</strong> Incorrect: silicon dioxide reacts with calcium oxide to help remove impurities, not to produce iron this way.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Blast furnace extraction uses carbon monoxide to reduce iron(III) oxide to iron.</p>"
  },
  {
    "paperNumber": 108,
    "sourceNumber": 28,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Extraction of Metals · Aluminium electrolysis",
    "title": "Aluminium is extracted from its ore by electrolysis using carbon electrodes.",
    "context": "<p class=\"exam-question-line\">Aluminium, oxygen and carbon dioxide are all produced during this process.</p><p class=\"exam-question-line\">Which statement about this process is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "Reduction of oxide ions happens at the carbon anode.",
      "Reduction of oxygen gas happens at the carbon anode.",
      "Reduction of aluminium ions happens at the carbon cathode.",
      "Reduction of oxygen gas happens at the carbon cathode."
    ],
    "correct": "C",
    "answer": "C. Reduction of aluminium ions happens at the carbon cathode.",
    "explanation": "<p class=\"definition\"><strong>Aluminium ions are reduced at the carbon cathode.</strong> This is the correct chemistry idea tested by the question.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>In aluminium extraction, positive aluminium ions move to the negative cathode.</li><li>At the cathode, Al³⁺ gains electrons and is reduced to aluminium metal.</li><li>At the anode, oxide ions are oxidised to oxygen, and some oxygen reacts with the carbon anode to form carbon dioxide.</li><li>Therefore the correct statement is that reduction of aluminium ions happens at the carbon cathode.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q108-teaching.svg\" alt=\"Teaching visual for question 108\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: oxide ions are oxidised at the anode, not reduced.</li><li><strong>B.</strong> Incorrect: oxygen gas is not reduced at the anode.</li><li><strong>C.</strong> Correct: aluminium ions are reduced at the cathode to form aluminium.</li><li><strong>D.</strong> Incorrect: oxygen gas is not reduced at the cathode.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In aluminium electrolysis: cathode → aluminium, anode → oxygen / carbon dioxide.</p>"
  },
  {
    "paperNumber": 109,
    "sourceNumber": 29,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Plants and the Environment · Photosynthesis",
    "title": "What is the equation for photosynthesis?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "CO<sub>2</sub> + 3H<sub>2</sub> → CH<sub>3</sub>OH + H<sub>2</sub>O",
      "6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub>",
      "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + CO<sub>2</sub>",
      "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub> → 6CO<sub>2</sub> + 6H<sub>2</sub>O"
    ],
    "correct": "B",
    "answer": "B. 6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub>",
    "explanation": "<p class=\"definition\"><strong>Photosynthesis is 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Photosynthesis makes glucose and oxygen from carbon dioxide and water.</li><li>The process uses light energy in chloroplasts.</li><li>Option B shows the balanced photosynthesis equation.</li><li>Option D is actually the reverse process, aerobic respiration.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q109-teaching.svg\" alt=\"Teaching visual for question 109\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: this is not photosynthesis.</li><li><strong>B.</strong> Correct: this is the balanced photosynthesis equation.</li><li><strong>C.</strong> Incorrect: this describes fermentation.</li><li><strong>D.</strong> Incorrect: this is respiration, not photosynthesis.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Photosynthesis uses CO₂ and H₂O to make glucose and O₂.</p>"
  },
  {
    "paperNumber": 110,
    "sourceNumber": 30,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Air and Water · Catalytic converters",
    "title": "Modern cars are fitted with catalytic converters.",
    "context": "<p class=\"exam-question-line\">Which statement about the catalysts in catalytic converters is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "They remove nitrogen from the car’s exhaust so that it cannot combine with oxygen.",
      "They combine with oxygen from the engine to prevent the formation of oxides of nitrogen.",
      "They remove oxides of nitrogen that are produced in the car engine.",
      "They are replaced regularly because they are used up."
    ],
    "correct": "C",
    "answer": "C. They remove oxides of nitrogen that are produced in the car engine.",
    "explanation": "<p class=\"definition\"><strong>Catalytic converters remove harmful nitrogen oxides produced in the engine.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Catalytic converters convert harmful gases such as nitrogen oxides, carbon monoxide and unburnt hydrocarbons into less harmful products.</li><li>They do not work by being used up, because catalysts are not consumed in the reaction.</li><li>They help remove NOₓ already formed in the engine exhaust.</li><li>Therefore option C is correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q110-teaching.svg\" alt=\"Teaching visual for question 110\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: they do not remove elemental nitrogen from the exhaust.</li><li><strong>B.</strong> Incorrect: the catalyst does not combine with oxygen in this way.</li><li><strong>C.</strong> Correct: catalytic converters reduce harmful nitrogen oxides from exhaust gases.</li><li><strong>D.</strong> Incorrect: catalysts are not used up during the reaction.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Catalytic converters reduce pollution by converting NOx, CO and hydrocarbons into safer substances.</p>"
  },
  {
    "paperNumber": 111,
    "sourceNumber": 31,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Environment · Global warming and acid rain",
    "title": "Which row describes a strategy for reducing global warming and a strategy for reducing acid rain?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "burning more wood; flue gas desulfurisation",
      "decrease use of petroleum; increase use of coal for electricity generation",
      "reduce livestock farming; use catalytic converters in vehicles",
      "use low-sulfur fuels; reduce livestock farming"
    ],
    "correct": "C",
    "answer": "C. reduce livestock farming; use catalytic converters in vehicles",
    "explanation": "<p class=\"definition\"><strong>Reducing livestock farming helps reduce global warming, and catalytic converters help reduce acid rain.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Livestock farming contributes methane, a greenhouse gas, so reducing it helps limit global warming.</li><li>Catalytic converters reduce nitrogen oxides in vehicle exhaust, helping reduce acid rain.</li><li>Burning more wood or using more coal does not help the environment overall in the ways stated.</li><li>So row C correctly pairs one method for global warming and one for acid rain.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q111-teaching.svg\" alt=\"Teaching visual for question 111\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept summary for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: flue gas desulfurisation helps acid rain, but burning more wood is not a clear strategy for reducing global warming.</li><li><strong>B.</strong> Incorrect: increasing coal use worsens acid rain and emissions.</li><li><strong>C.</strong> Correct: reducing livestock farming lowers methane, and catalytic converters reduce NOx.</li><li><strong>D.</strong> Incorrect: low-sulfur fuels help acid rain more directly, while reducing livestock farming is for global warming; the pair is in the wrong roles.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Global warming is linked to greenhouse gases; acid rain is linked mainly to sulfur dioxide and nitrogen oxides.</p>",
    "tableHeaders": [
      "strategy for reducing global warming",
      "strategy for reducing acid rain"
    ],
    "tableRows": [
      [
        "burning more wood",
        "flue gas desulfurisation"
      ],
      [
        "decrease use of petroleum",
        "increase use of coal for electricity generation"
      ],
      [
        "reduce livestock farming",
        "use catalytic converters in vehicles"
      ],
      [
        "use low-sulfur fuels",
        "reduce livestock farming"
      ]
    ]
  },
  {
    "paperNumber": 112,
    "sourceNumber": 32,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Organic Chemistry · Hydrocarbons and combustion",
    "title": "The formulas of two hydrocarbons are shown.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q112-hydrocarbon-structures.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q112-hydrocarbon-structures.png\" alt=\"Displayed structural formulas for a branched alkane and a six-carbon alkene\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Question diagram · <a href=\"images/q112-hydrocarbon-structures.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">Which statement about these hydrocarbons is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "They are both saturated.",
      "They are structural isomers of each other.",
      "They have the same general formula.",
      "They produce the same volume of carbon dioxide during complete combustion."
    ],
    "correct": "D",
    "answer": "D. They produce the same volume of carbon dioxide during complete combustion.",
    "explanation": "<p class=\"definition\"><strong>Both hydrocarbons contain six carbon atoms.</strong> Equal amounts in moles produce equal amounts of CO₂ on complete combustion.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The first structure is an alkane with six carbon atoms (C₆H₁₄); the second is an alkene with six carbon atoms (C₆H₁₂).</li><li>The alkene contains C=C and is unsaturated. The formulas differ, so they are not isomers and are not in the same homologous series.</li><li>Each mole of either six-carbon hydrocarbon forms six moles of CO₂ in complete combustion.</li><li>Thus equal molar amounts give the same volume of CO₂ at the same temperature and pressure.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q112-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> False: the right-hand hydrocarbon has a C=C bond.</li><li><strong>B.</strong> False: structural isomers have the same molecular formula, but these do not.</li><li><strong>C.</strong> False: alkanes follow CₙH₂ₙ₊₂ and alkenes CₙH₂ₙ.</li><li><strong>D.</strong> Correct for equal amounts in moles: both contain six carbon atoms.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For complete combustion, each carbon atom yields one CO₂ molecule; compare carbon counts for equal mole samples.</p>"
  },
  {
    "paperNumber": 113,
    "sourceNumber": 33,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Organic Chemistry · Structural formulae",
    "title": "The names and structures of four organic compounds are shown.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q113-names-formulae.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q113-names-formulae.png\" alt=\"Named compounds propanoic acid, propene, propan-1-ol and propan-2-ol with their supplied formulae\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Question diagram · <a href=\"images/q113-names-formulae.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">Which compound has the correct structure?</p>",
    "legend": "Select one answer",
    "options": [
      "propanoic acid",
      "propene",
      "propan-1-ol",
      "propan-2-ol"
    ],
    "correct": "C",
    "answer": "C. propan-1-ol",
    "explanation": "<p class=\"definition\"><strong>Propan-1-ol is correctly shown as CH₃CH₂CH₂OH.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Propanoic acid should be CH₃CH₂COOH; the shown formula omits part of the correct chain.</li><li>Propene should be CH₂=CHCH₃; the displayed expression is not the correct structure.</li><li>Propan-1-ol has three carbons and its –OH group is on carbon 1: CH₃CH₂CH₂OH.</li><li>Propan-2-ol should be CH₃CH(OH)CH₃, with only one hydroxyl group.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q113-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: propanoic acid requires CH₃CH₂COOH.</li><li><strong>B.</strong> Incorrect: propene must have the correct C=C arrangement.</li><li><strong>C.</strong> Correct: CH₃CH₂CH₂OH is propan-1-ol.</li><li><strong>D.</strong> Incorrect: propan-2-ol has one –OH group, not two.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Identify carbon chain length and the positions of bonds and functional groups.</p>"
  },
  {
    "paperNumber": 114,
    "sourceNumber": 34,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Organic Chemistry · Substitution reactions",
    "title": "Which equation represents a substitution reaction?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "CH<sub>3</sub>CH<sub>2</sub>Cl + Cl<sub>2</sub> → CH<sub>3</sub>CHCl<sub>3</sub> + HCl",
      "CH<sub>3</sub>CH<sub>2</sub>OH → CH<sub>2</sub>CH<sub>2</sub> + H<sub>2</sub>O",
      "C<sub>2</sub>H<sub>5</sub>OH + 3O<sub>2</sub> → 2CO<sub>2</sub> + 3H<sub>2</sub>O",
      "CH<sub>2</sub>CH<sub>2</sub> + HBr → CH<sub>3</sub>CH<sub>2</sub>Br"
    ],
    "correct": "A",
    "answer": "A. CH<sub>3</sub>CH<sub>2</sub>Cl + Cl<sub>2</sub> → CH<sub>3</sub>CHCl<sub>3</sub> + HCl",
    "explanation": "<p class=\"definition\"><strong>Option A is the intended substitution reaction.</strong> It depicts chlorine replacing hydrogen in a haloalkane, whereas the other options show elimination, combustion, and addition.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A substitution reaction replaces one atom or group with another.</li><li>Option A depicts chlorine replacing hydrogen in chloroethane and producing hydrogen chloride.</li><li>Option B eliminates water from ethanol. Option C is combustion. Option D adds HBr across a carbon–carbon double bond.</li><li><strong>Source note:</strong> The formula in option A, as supplied, is not atom-balanced. The corresponding one-step balanced substitution is CH₃CH₂Cl + Cl₂ → CH₃CHCl₂ + HCl. The option is kept as shown in the screenshot.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q114-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct reaction type (substitution), despite the apparent formula/balancing error in the supplied option.</li><li><strong>B.</strong> Incorrect: dehydration of ethanol is elimination.</li><li><strong>C.</strong> Incorrect: this is complete combustion of ethanol.</li><li><strong>D.</strong> Incorrect: this is an addition reaction.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Substitution replaces an atom/group; addition adds across a double bond.</p>"
  },
  {
    "paperNumber": 115,
    "sourceNumber": 35,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Organic Chemistry · Bromine addition",
    "title": "Which compound reacts rapidly with bromine to produce CH₃CHBrCHBrCH₃?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "CH<sub>3</sub>CH<sub>2</sub>Br",
      "CH<sub>2</sub>=CHCH<sub>2</sub>CH<sub>3</sub>",
      "CH<sub>3</sub>CH=CHCH<sub>3</sub>",
      "CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>3</sub>"
    ],
    "correct": "C",
    "answer": "C. CH<sub>3</sub>CH=CHCH<sub>3</sub>",
    "explanation": "<p class=\"definition\"><strong>But-2-ene adds bromine across its double bond</strong>, forming 2,3-dibromobutane.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The product CH₃CHBrCHBrCH₃ has bromine bonded to carbon 2 and carbon 3.</li><li>To form that product by addition, the original molecule needs a double bond between carbons 2 and 3.</li><li>CH₃CH=CHCH₃ is but-2-ene; Br₂ adds across that C=C bond.</li><li>Thus option C is the correct reactant.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q115-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: bromoethane lacks the required four-carbon double bond.</li><li><strong>B.</strong> Incorrect: but-1-ene would form 1,2-dibromobutane.</li><li><strong>C.</strong> Correct: but-2-ene forms 2,3-dibromobutane.</li><li><strong>D.</strong> Incorrect: butane has no C=C and does not rapidly add bromine.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Halogen addition occurs across C=C; bromine attaches to both double-bond carbons.</p>"
  },
  {
    "paperNumber": 116,
    "sourceNumber": 36,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Polymers · PET polyester",
    "title": "Which structure represents the polymer PET?",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q116-pet-structures.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q116-pet-structures.png\" alt=\"Four polymer structural diagrams A through D as supplied in the original question\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Question diagram · <a href=\"images/q116-pet-structures.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "A",
    "answer": "A. Diagram A",
    "explanation": "<p class=\"definition\"><strong>PET is a polyester</strong> and its repeating backbone contains ester links (–COO–).</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>PET stands for poly(ethylene terephthalate). It forms by condensation polymerisation.</li><li>Its repeat chain contains alternating dicarboxylic-acid and diol residues joined through –C(=O)–O– ester bonds.</li><li>Diagram A shows those ester links.</li><li>The nitrogen-containing diagrams show amide-type links and diagram D omits the needed oxygen ester connections.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q116-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: it contains repeating ester (–COO–) links.</li><li><strong>B.</strong> Incorrect: nitrogen amide links correspond to polyamides, not PET.</li><li><strong>C.</strong> Incorrect: nitrogen indicates an amide-containing polymer.</li><li><strong>D.</strong> Incorrect: this backbone lacks ester –O– links.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> PET is a polyester. Look for –COO– links, not –CONH–.</p>"
  },
  {
    "paperNumber": 117,
    "sourceNumber": 37,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Polymers · Nylon polyamide",
    "title": "Which diagram shows the structure of nylon?",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q117-nylon-structures.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q117-nylon-structures.png\" alt=\"Four chemical polymer structures labelled A through D from the supplied screenshot\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Question diagram · <a href=\"images/q117-nylon-structures.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "D",
    "answer": "D. Diagram D",
    "explanation": "<p class=\"definition\"><strong>Nylon is a polyamide</strong>, whose repeating chain contains amide (–CONH–) links.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Look for the carbonyl group C=O connected directly to nitrogen: –CO–NH–.</li><li>Diagram D contains those repeated amide links linking the two structural blocks.</li><li>Diagram B shows ester links (–CO–O–), which is polyester chemistry.</li><li>The other diagrams do not show the correct repeated nylon amide links.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q117-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: no repeated amide linkage in the correct nylon position.</li><li><strong>B.</strong> Incorrect: polyester ester link is –COO–.</li><li><strong>C.</strong> Incorrect: the sequence of groups is not the correct polyamide repeat.</li><li><strong>D.</strong> Correct: contains the repeated –CONH– amide linkage.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Nylon is a polyamide formed by condensation polymerisation.</p>"
  },
  {
    "paperNumber": 118,
    "sourceNumber": 38,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Experimental Chemistry · Paper chromatography",
    "title": "The colours in an ink can be separated by chromatography.",
    "context": "<p class=\"exam-question-line\">Which diagram shows the correct way to set up the apparatus?</p><figure class=\"question-original-figure\"><a href=\"images/q118-chromatography-setups.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q118-chromatography-setups.png\" alt=\"Four labelled beakers containing chromatography paper, ink spots and solvent levels\" loading=\"lazy\" decoding=\"async\"></a><figcaption>Question diagram · <a href=\"images/q118-chromatography-setups.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "C",
    "answer": "C. Diagram C",
    "explanation": "<p class=\"definition\"><strong>Diagram C is the correct setup:</strong> the bottom of the paper dips into the solvent, while the ink spot begins above the solvent level.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The solvent must contact the paper at the bottom so it rises by capillary action.</li><li>The ink spot must be above the solvent so the ink does not dissolve directly into the solvent reservoir.</li><li>Only diagram C has both the paper end immersed and the ink spot above the liquid.</li><li>The solvent carries dissolved ink components up the paper at different rates.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q118-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: the paper does not dip into the solvent.</li><li><strong>B.</strong> Incorrect: the ink spot is on the solvent level.</li><li><strong>C.</strong> Correct: paper dips in solvent; spot stays above solvent.</li><li><strong>D.</strong> Incorrect: the ink spot lies below the solvent level.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Keep the sample spot above solvent level and the paper below it.</p>"
  },
  {
    "paperNumber": 119,
    "sourceNumber": 39,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Experimental Chemistry · Desalination",
    "title": "Which process is used to produce drinking water from sea water?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "crystallisation",
      "distillation",
      "filtration",
      "chlorination"
    ],
    "correct": "B",
    "answer": "B. distillation",
    "explanation": "<p class=\"definition\"><strong>Distillation</strong> separates water from dissolved salts by evaporation followed by condensation.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Sea water contains dissolved salt, which cannot be removed by ordinary filtration.</li><li>On heating, water evaporates while most dissolved salts remain behind.</li><li>The water vapour is cooled and condensed to collect fresh water.</li><li>That process is distillation.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q119-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: crystallisation recovers solid salt.</li><li><strong>B.</strong> Correct: distillation produces fresh water from sea water.</li><li><strong>C.</strong> Incorrect: filtration removes insoluble solids, not dissolved salt.</li><li><strong>D.</strong> Incorrect: chlorination disinfects water but does not desalinate it.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Distillation separates a volatile liquid from dissolved non-volatile solutes.</p>"
  },
  {
    "paperNumber": 120,
    "sourceNumber": 40,
    "sourcePaper": "0620/22/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-22-may-june",
    "chapter": "Qualitative Analysis · Flame tests",
    "title": "A sample of an ionic compound produces an orange-red flame test colour.",
    "context": "<p class=\"exam-question-line\">Which metal ion is present in the compound?</p>",
    "legend": "Select one answer",
    "options": [
      "Li<sup>+</sup>",
      "Cu<sup>2+</sup>",
      "K<sup>+</sup>",
      "Ca<sup>2+</sup>"
    ],
    "correct": "D",
    "answer": "D. Ca<sup>2+</sup>",
    "explanation": "<p class=\"definition\"><strong>Calcium ions give an orange-red (brick-red) flame.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Flame tests identify certain metal ions by the colours they produce.</li><li>Lithium gives crimson red, copper(II) gives blue-green and potassium gives lilac.</li><li>Calcium gives orange-red / brick-red.</li><li>Therefore option D (Ca²⁺) is correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q120-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Check each option</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: lithium gives crimson red.</li><li><strong>B.</strong> Incorrect: copper gives blue-green.</li><li><strong>C.</strong> Incorrect: potassium gives lilac.</li><li><strong>D.</strong> Correct: calcium gives an orange-red/brick-red flame.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Calcium = orange-red, lithium = crimson, copper = blue-green, potassium = lilac.</p>"
  },
  {
    "paperNumber": 121,
    "sourceNumber": 1,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "States of Matter · Gas particles and exothermic changes",
    "title": "Gaseous ammonia reacts with an excess of gaseous hydrogen chloride in a sealed flask.",
    "context": "<p class=\"exam-question-line\">NH<sub>3</sub>(g) + HCl(g) → NH<sub>4</sub>Cl(s)</p><p class=\"exam-question-line\">The reaction is exothermic.</p><p class=\"exam-question-line\">Which statements about the reaction are correct?</p><div class=\"source-statements\"><p class=\"exam-question-line\">1 &nbsp;&nbsp; The number of gas particles in the flask decreases.</p><p class=\"exam-question-line\">2 &nbsp;&nbsp; The average kinetic energy of the gas particles increases.</p><p class=\"exam-question-line\">3 &nbsp;&nbsp; The activation energy of the reaction increases.</p></div>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "B",
    "answer": "B. 1 and 2 only",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The reactants are gases but NH₄Cl is a solid. Gas particles are consumed, so the number of gas particles in the sealed flask decreases.</li><li>An exothermic reaction transfers energy to its surroundings. In the sealed flask, the gas mixture may warm up, increasing the average kinetic energy of the remaining gas particles.</li><li>Activation energy is a property of the reaction pathway; simply having an exothermic reaction does not make it increase.</li><li>Therefore statements 1 and 2 are correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q121-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: statement 3 is false.</li><li><strong>B.</strong> Correct: gas particles decrease and the average kinetic energy increases as the flask warms.</li><li><strong>C.</strong> Incorrect: activation energy does not increase as stated.</li><li><strong>D.</strong> Incorrect: statement 1 is also true and statement 3 is false.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Exothermic means energy is released; it does not mean activation energy increases.</p>"
  },
  {
    "paperNumber": 122,
    "sourceNumber": 2,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "States of Matter · Changes of state",
    "title": "X and Y are changes of state of water.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q122-state-change-original.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q122-state-change-original.png\" alt=\"Ice, liquid water and water vapour, with forward arrow X and reverse arrow Y\" loading=\"lazy\" decoding=\"async\"></a><figcaption> <a href=\"images/q122-state-change-original.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">Which row identifies X and Y?</p>",
    "legend": "Select one answer",
    "options": [
      "freezing; boiling",
      "freezing; condensing",
      "melting; boiling",
      "melting; condensing"
    ],
    "correct": "D",
    "answer": "D. melting; condensing",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Read the direction of the upper arrow X: ice changes to liquid water. This is melting.</li><li>Read the direction of the lower arrow Y: water vapour changes back to liquid water. This is condensing.</li><li>Thus X is melting and Y is condensing.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q122-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: X is not freezing, and Y is not boiling.</li><li><strong>B.</strong> Incorrect: X is melting, not freezing.</li><li><strong>C.</strong> Incorrect: Y is condensing, not boiling.</li><li><strong>D.</strong> Correct: X = melting; Y = condensing.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Melting: solid → liquid. Condensing: gas → liquid.</p>",
    "tableHeaders": [
      "X",
      "Y"
    ],
    "tableRows": [
      [
        "freezing",
        "boiling"
      ],
      [
        "freezing",
        "condensing"
      ],
      [
        "melting",
        "boiling"
      ],
      [
        "melting",
        "condensing"
      ]
    ]
  },
  {
    "paperNumber": 123,
    "sourceNumber": 3,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "States of Matter · Gas pressure and temperature",
    "title": "A syringe contains a fixed mass of gas. The plunger of the syringe is free to move.",
    "context": "<p class=\"exam-question-line\">Which row describes how the distance between the particles of the gas changes when the temperature or pressure is reduced?</p>",
    "legend": "Select one answer",
    "options": [
      "particles move closer together; particles move closer together",
      "particles move closer together; particles move further apart",
      "particles move further apart; particles move closer together",
      "particles move further apart; particles move further apart"
    ],
    "correct": "B",
    "answer": "B. particles move closer together; particles move further apart",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>At constant pressure, cooling a gas decreases its volume. Particles become closer together on average.</li><li>At constant temperature, reducing the external pressure allows the free plunger to move outward. Gas volume increases.</li><li>When gas volume increases with the same number of particles, their average separation increases.</li><li>Therefore the correct row is B.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q123-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: lower pressure makes particles farther apart, not closer.</li><li><strong>B.</strong> Correct: cooling → closer; reducing pressure → farther apart.</li><li><strong>C.</strong> Incorrect: cooling does not cause the gas to expand under the stated conditions.</li><li><strong>D.</strong> Incorrect: cooling makes particles closer, not farther apart.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> A gas expands when pressure decreases; it contracts when temperature decreases at constant pressure.</p>",
    "tableHeaders": [
      "reduced temperature",
      "reduced pressure"
    ],
    "tableRows": [
      [
        "particles move closer together",
        "particles move closer together"
      ],
      [
        "particles move closer together",
        "particles move further apart"
      ],
      [
        "particles move further apart",
        "particles move closer together"
      ],
      [
        "particles move further apart",
        "particles move further apart"
      ]
    ]
  },
  {
    "paperNumber": 124,
    "sourceNumber": 4,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Atoms, Elements and Compounds · Pure substances",
    "title": "Which substance is a pure compound?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "air",
      "brass",
      "ethanol",
      "petroleum"
    ],
    "correct": "C",
    "answer": "C. ethanol",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A compound contains two or more different elements chemically bonded in a fixed ratio.</li><li>Ethanol, C₂H₅OH, is a chemical compound. A pure sample contains only ethanol.</li><li>Air is a mixture of gases, brass is an alloy (mixture), and petroleum is a mixture of hydrocarbons.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q124-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: air is a mixture.</li><li><strong>B.</strong> Incorrect: brass is a mixture of metals (an alloy).</li><li><strong>C.</strong> Correct: ethanol is a compound.</li><li><strong>D.</strong> Incorrect: petroleum contains many hydrocarbons.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> A pure compound has one chemical identity and a fixed composition.</p>"
  },
  {
    "paperNumber": 125,
    "sourceNumber": 5,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Atomic Structure · Proton number",
    "title": "The diagram shows the structure of an atom of element J.",
    "context": "<figure class=\"question-original-figure\"><a href=\"images/q125-atom-original.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q125-atom-original.png\" alt=\"Atom with 5 protons and 6 neutrons in nucleus and five electrons, plus key\" loading=\"lazy\" decoding=\"async\"></a><figcaption> <a href=\"images/q125-atom-original.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure><p class=\"exam-question-line\">What is element J?</p>",
    "legend": "Select one answer",
    "options": [
      "boron",
      "carbon",
      "sodium",
      "sulfur"
    ],
    "correct": "A",
    "answer": "A. boron",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The diagram states the nucleus has 5 protons.</li><li>The atomic number (proton number) determines the identity of an element.</li><li>Atomic number 5 is boron, regardless of its neutron number.</li><li>The 6 neutrons make this boron-11, but they do not change its element identity.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q125-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: boron has proton number 5.</li><li><strong>B.</strong> Incorrect: carbon has proton number 6.</li><li><strong>C.</strong> Incorrect: sodium has proton number 11.</li><li><strong>D.</strong> Incorrect: sulfur has proton number 16.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Proton number = atomic number. Different neutrons mean isotopes, not different elements.</p>"
  },
  {
    "paperNumber": 126,
    "sourceNumber": 6,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Atomic Structure · Atoms and ions",
    "title": "Which statement about an atom or an ion is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "In an atom, the number of electrons is equal to the atomic number.",
      "In an atom, the number of neutrons is equal to the atomic number.",
      "In a sodium ion, Na<sup>+</sup>, the number of electrons is greater than the atomic number.",
      "An atom of hydrogen that contains one neutron has an atomic number of two."
    ],
    "correct": "A",
    "answer": "A. In an atom, the number of electrons is equal to the atomic number.",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A neutral atom has equal numbers of protons and electrons.</li><li>Atomic number is the number of protons, so it is also the electron count in a neutral atom.</li><li>The neutron count can vary between isotopes.</li><li>Na⁺ has lost one electron and has fewer electrons than protons. Even hydrogen with one neutron still has atomic number 1.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q126-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: neutral atoms have electrons = proton number.</li><li><strong>B.</strong> Incorrect: the neutron number is not necessarily the proton number.</li><li><strong>C.</strong> Incorrect: Na⁺ has 10 electrons but proton number 11.</li><li><strong>D.</strong> Incorrect: a hydrogen isotope with one neutron still has one proton.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Atomic number counts protons; ions gain or lose electrons, and isotopes vary in neutrons.</p>"
  },
  {
    "paperNumber": 127,
    "sourceNumber": 7,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Bonding · Ionic lattice",
    "title": "Which statement explains the high melting point of potassium bromide?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "There is strong covalent bonding between the molecules.",
      "There is strong ionic bonding between the ions.",
      "There are strong intermolecular forces between the molecules.",
      "There are strong intermolecular forces between the ions."
    ],
    "correct": "B",
    "answer": "B. There is strong ionic bonding between the ions.",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Potassium bromide, KBr, is an ionic compound formed from K⁺ and Br⁻ ions.</li><li>The ions are arranged in a giant ionic lattice and held by strong electrostatic forces of attraction.</li><li>A large amount of energy is needed to overcome these attractions when it melts, so the melting point is high.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q127-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: potassium bromide is not molecular covalent.</li><li><strong>B.</strong> Correct: there are strong ionic bonds between oppositely charged ions.</li><li><strong>C.</strong> Incorrect: potassium bromide is not made of separate molecules.</li><li><strong>D.</strong> Incorrect: attractions in its giant structure are ionic bonds, not intermolecular forces.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Ionic solids have high melting points because of strong electrostatic attraction throughout a giant lattice.</p>"
  },
  {
    "paperNumber": 128,
    "sourceNumber": 8,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Bonding · Magnesium sulfide dot-and-cross",
    "title": "Magnesium is in Group II and sulfur is in Group VI of the Periodic Table.",
    "context": "<p class=\"exam-question-line\">They react to form magnesium sulfide.</p><p class=\"exam-question-line\">Which dot-and-cross diagram shows the outer electrons in magnesium sulfide?</p><figure class=\"question-original-figure\"><a href=\"images/q128-magnesium-sulfide-original.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q128-magnesium-sulfide-original.png\" alt=\"Four original option diagrams A B C D for Mg and S electron transfer\" loading=\"lazy\" decoding=\"async\"></a><figcaption> <a href=\"images/q128-magnesium-sulfide-original.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "D",
    "answer": "D. Diagram D",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Magnesium loses two electrons to form Mg²⁺.</li><li>Sulfur gains these two electrons to form S²⁻.</li><li>Ionic dot-and-cross diagrams show separate ions in brackets with charges +2 and −2.</li><li>Diagram D correctly represents Mg²⁺ and S²⁻ and the filled outer shell of the sulfide ion.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q128-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: it shows electron sharing rather than ionic transfer.</li><li><strong>B.</strong> Incorrect: it shows one-positive and one-negative charges, not 2+ and 2−.</li><li><strong>C.</strong> Incorrect: it shows electron sharing involving three atoms.</li><li><strong>D.</strong> Correct: it shows Mg²⁺ and S²⁻ with charges 2+ and 2−.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Mg loses 2 electrons; S gains 2 electrons. The resulting ions are Mg²⁺ and S²⁻.</p>"
  },
  {
    "paperNumber": 129,
    "sourceNumber": 9,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Structure and Bonding · Graphite",
    "title": "Graphite is a form of carbon.",
    "context": "<p class=\"exam-question-line\">Why can graphite be used as a lubricant?</p>",
    "legend": "Select one answer",
    "options": [
      "Graphite contains unbonded electrons which move through the structure.",
      "Graphite contains weak covalent bonds, so the atoms move easily.",
      "Graphite has a low melting point, so it easily turns into a liquid.",
      "Graphite has weak attractive forces between layers, so they can move."
    ],
    "correct": "D",
    "answer": "D. Graphite has weak attractive forces between layers, so they can move.",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Graphite consists of layers of carbon atoms joined by strong covalent bonds within each layer.</li><li>The attractions between different layers are relatively weak.</li><li>The layers can slide over each other easily, which explains why graphite acts as a lubricant.</li><li>The free electrons explain graphite’s electrical conductivity, not its lubricating action.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q129-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: mobile electrons explain electrical conduction.</li><li><strong>B.</strong> Incorrect: covalent bonds within layers are strong.</li><li><strong>C.</strong> Incorrect: graphite has a very high melting point.</li><li><strong>D.</strong> Correct: weak interlayer forces allow the layers to slide.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Graphite lubricates because its layers slide; it conducts because of delocalised electrons.</p>"
  },
  {
    "paperNumber": 130,
    "sourceNumber": 10,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Stoichiometry · Forming ionic formulae",
    "title": "The formula of an aluminium ion is Al<sup>3+</sup>.",
    "context": "<p class=\"exam-question-line\">The formula of a nitrate ion is NO<sub>3</sub><sup>−</sup>.</p><p class=\"exam-question-line\">What is the formula of aluminium nitrate?</p>",
    "legend": "Select one answer",
    "options": [
      "AlNO<sub>3</sub>",
      "Al(NO<sub>3</sub>)<sub>2</sub>",
      "Al<sub>3</sub>NO<sub>3</sub>",
      "Al(NO<sub>3</sub>)<sub>3</sub>"
    ],
    "correct": "D",
    "answer": "D. Al(NO<sub>3</sub>)<sub>3</sub>",
    "explanation": "<h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Aluminium forms Al³⁺ ions, and nitrate forms NO₃⁻ ions.</li><li>A neutral compound must balance the total positive and negative charges.</li><li>One Al³⁺ needs three NO₃⁻ ions, giving +3 + 3(−1) = 0.</li><li>Put brackets around the repeated polyatomic nitrate ion: Al(NO₃)₃.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q130-teaching-svg2.svg\" alt=\"SVG teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Quick SVG summary for faster revision.</figcaption></figure><h3>Why the four answers are right or wrong</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: one nitrate leaves a net +2 charge.</li><li><strong>B.</strong> Incorrect: two nitrates give a net +1 charge.</li><li><strong>C.</strong> Incorrect: the Al to nitrate ratio is reversed.</li><li><strong>D.</strong> Correct: one Al³⁺ pairs with three NO₃⁻ ions.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Use brackets for polyatomic ions when more than one is present: Al(NO₃)₃.</p>"
  },
  {
    "paperNumber": 131,
    "sourceNumber": 11,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Stoichiometry · Empirical formula",
    "title": "Organic compound X has the following percentage composition by mass.",
    "context": "<p class=\"exam-question-line\">carbon 60%; hydrogen 8%; oxygen 32%</p><p class=\"exam-question-line\">What is the empirical formula of compound X?</p>",
    "legend": "Select one answer",
    "options": [
      "C<sub>5</sub>H<sub>4</sub>O",
      "C<sub>5</sub>H<sub>8</sub>O<sub>2</sub>",
      "C<sub>10</sub>H<sub>8</sub>O<sub>4</sub>",
      "C<sub>15</sub>H<sub>2</sub>O<sub>8</sub>"
    ],
    "correct": "B",
    "answer": "B. C<sub>5</sub>H<sub>8</sub>O<sub>2</sub>",
    "explanation": "<p class=\"definition\"><strong>The empirical formula is C₅H₈O₂.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Assume 100 g of compound: 60 g carbon, 8 g hydrogen and 32 g oxygen.</li><li>Divide each mass by the atomic mass: C = 60/12 = 5; H = 8/1 = 8; O = 32/16 = 2.</li><li>The simplest whole-number ratio is 5 : 8 : 2.</li><li>Write C₅H₈O₂, which is option B.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q131-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 131\" loading=\"lazy\" decoding=\"async\"><figcaption>Convert percentage masses to moles before constructing the formula.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: hydrogen and oxygen are too low.</li><li><strong>B.</strong> Correct: the ratio of moles is C:H:O = 5:8:2.</li><li><strong>C.</strong> Incorrect: this is a multiple of the empirical formula, not simplest form.</li><li><strong>D.</strong> Incorrect: the numbers do not match the calculated ratio.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Percentage composition → assume 100 g → divide by Ar → simplest ratio.</p>"
  },
  {
    "paperNumber": 132,
    "sourceNumber": 12,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Stoichiometry · Acid–alkali titration",
    "title": "The equation for the reaction of dilute sulfuric acid and aqueous sodium hydroxide is shown.",
    "context": "<p class=\"exam-question-line\">H<sub>2</sub>SO<sub>4</sub> + 2NaOH → Na<sub>2</sub>SO<sub>4</sub> + 2H<sub>2</sub>O</p><p class=\"exam-question-line\">25.0 cm<sup>3</sup> of aqueous sodium hydroxide is measured into a conical flask.</p><p class=\"exam-question-line\">12.5 cm<sup>3</sup> of 0.100 mol / dm<sup>3</sup> sulfuric acid is needed to completely react with the aqueous sodium hydroxide.</p><p class=\"exam-question-line\">What is the concentration of the aqueous sodium hydroxide?</p>",
    "legend": "Select one answer",
    "options": [
      "0.0250 mol / dm<sup>3</sup>",
      "0.0500 mol / dm<sup>3</sup>",
      "0.100 mol / dm<sup>3</sup>",
      "0.200 mol / dm<sup>3</sup>"
    ],
    "correct": "C",
    "answer": "C. 0.100 mol / dm<sup>3</sup>",
    "explanation": "<p class=\"definition\"><strong>The sodium hydroxide concentration is 0.100 mol/dm³.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Moles of H₂SO₄ = 0.100 × (12.5/1000) = 0.00125 mol.</li><li>Balanced equation shows 1 mol H₂SO₄ reacts with 2 mol NaOH, so NaOH = 2 × 0.00125 = 0.00250 mol.</li><li>Volume NaOH = 25.0/1000 = 0.0250 dm³.</li><li>Concentration = 0.00250/0.0250 = 0.100 mol/dm³.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q132-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 132\" loading=\"lazy\" decoding=\"async\"><figcaption>H₂SO₄ reacts with twice as many moles of NaOH.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: stoichiometric ratio and/or conversion is wrong.</li><li><strong>B.</strong> Incorrect: this ignores the 2:1 base-to-acid ratio.</li><li><strong>C.</strong> Correct: 0.100 mol/dm³.</li><li><strong>D.</strong> Incorrect: this is double the calculated result.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> n = cV (V in dm³), then apply the coefficients in the balanced equation.</p>"
  },
  {
    "paperNumber": 133,
    "sourceNumber": 13,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Moles · Avogadro constant",
    "title": "What is the total number of atoms in 0.0100 mol of methane, CH<sub>4</sub>?",
    "context": "<p class=\"exam-question-line\">(The value of the Avogadro constant is 6.02 × 10<sup>23</sup>.)</p>",
    "legend": "Select one answer",
    "options": [
      "6.02 × 10<sup>21</sup>",
      "6.02 × 10<sup>22</sup>",
      "3.01 × 10<sup>22</sup>",
      "3.01 × 10<sup>24</sup>"
    ],
    "correct": "C",
    "answer": "C. 3.01 × 10<sup>22</sup>",
    "explanation": "<p class=\"definition\"><strong>There are 3.01 × 10²² atoms.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>One methane molecule, CH₄, contains 1 carbon + 4 hydrogen = 5 atoms.</li><li>Number of molecules = 0.0100 × 6.02 × 10²³ = 6.02 × 10²¹.</li><li>Total atoms = 5 × 6.02 × 10²¹ = 3.01 × 10²².</li><li>Therefore option C.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q133-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 133\" loading=\"lazy\" decoding=\"async\"><figcaption>CH₄ contains five atoms per molecule: one C and four H.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: counts molecules, not atoms.</li><li><strong>B.</strong> Incorrect: incorrect power of ten for the total.</li><li><strong>C.</strong> Correct: multiply the molecule count by five.</li><li><strong>D.</strong> Incorrect: this overcounts by a factor of 100.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Number of atoms = moles × Avogadro constant × atoms per molecule.</p>"
  },
  {
    "paperNumber": 134,
    "sourceNumber": 14,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Electrochemistry · Electrolysis",
    "title": "Dilute sulfuric acid is electrolysed using carbon electrodes.",
    "context": "<p class=\"exam-question-line\">Which row shows the products that are formed at each electrode?</p>",
    "legend": "Select one answer",
    "options": [
      "hydrogen; oxygen",
      "hydrogen; sulfur",
      "oxygen; hydrogen",
      "oxygen; sulfur"
    ],
    "correct": "C",
    "answer": "C. oxygen; hydrogen",
    "explanation": "<p class=\"definition\"><strong>Oxygen is formed at the anode and hydrogen at the cathode.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>In dilute sulfuric acid with inert carbon electrodes, hydrogen ions are reduced to H₂ at the negative cathode.</li><li>Water/hydroxide ions are oxidised at the positive anode to form O₂.</li><li>Sulfur is not produced under these conditions.</li><li>Row C matches anode = oxygen and cathode = hydrogen.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q134-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 134\" loading=\"lazy\" decoding=\"async\"><figcaption>The two gas products are oxygen and hydrogen.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: electrodes are reversed.</li><li><strong>B.</strong> Incorrect: hydrogen is not at the anode and sulfur is not produced.</li><li><strong>C.</strong> Correct: oxygen at anode; hydrogen at cathode.</li><li><strong>D.</strong> Incorrect: cathode product is hydrogen, not sulfur.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Remember: A-N-Ox (anode oxidation), cathode reduction.</p>",
    "tableHeaders": [
      "anode",
      "cathode"
    ],
    "tableRows": [
      [
        "hydrogen",
        "oxygen"
      ],
      [
        "hydrogen",
        "sulfur"
      ],
      [
        "oxygen",
        "hydrogen"
      ],
      [
        "oxygen",
        "sulfur"
      ]
    ]
  },
  {
    "paperNumber": 135,
    "sourceNumber": 15,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Electrochemistry · Identify electrode products",
    "title": "Substance Z is electrolysed with inert electrodes.",
    "context": "<p class=\"exam-question-line\">The only product at the positive electrode is a gas which bleaches damp blue litmus paper.</p><p class=\"exam-question-line\">The only product at the negative electrode is a gas which gives a squeaky pop when it is tested with a lighted splint.</p><p class=\"exam-question-line\">What could substance Z be?</p><ol class=\"source-statements\"><li>concentrated aqueous copper(II)chloride</li><li>concentrated aqueous sodium chloride</li><li>dilute aqueous potassium chloride</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1 and 3",
      "1 only",
      "2 and 3",
      "2 only"
    ],
    "correct": "D",
    "answer": "D. 2 only",
    "explanation": "<p class=\"definition\"><strong>Only concentrated aqueous sodium chloride gives chlorine at the anode and hydrogen at the cathode.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Bleaching damp blue litmus identifies chlorine gas. A squeaky pop identifies hydrogen gas.</li><li>Concentrated CuCl₂(aq) gives chlorine at the anode but copper metal at the cathode.</li><li>Concentrated NaCl(aq) gives chlorine at the anode and hydrogen at the cathode.</li><li>Dilute KCl(aq) typically gives oxygen at the anode rather than chlorine, so only substance 2 matches.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q135-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 135\" loading=\"lazy\" decoding=\"async\"><figcaption>Concentration and the metal ion determine electrode products.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: substance 1 produces copper at the cathode; dilute 3 gives oxygen at the anode.</li><li><strong>B.</strong> Incorrect: substance 1 does not produce hydrogen at the cathode.</li><li><strong>C.</strong> Incorrect: dilute 3 gives oxygen at the anode.</li><li><strong>D.</strong> Correct: substance 2 only.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Gas tests: chlorine bleaches damp litmus; hydrogen gives a squeaky pop.</p>"
  },
  {
    "paperNumber": 136,
    "sourceNumber": 16,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Electrochemistry · Aluminium extraction",
    "title": "Aluminium is manufactured from aluminium oxide by electrolysis.",
    "context": "<p class=\"exam-question-line\">Which row shows the ionic half-equations at each electrode and describes the role of cryolite in the process?</p>",
    "legend": "Select one answer",
    "options": [
      "anode: 2O²⁻ → O₂ + 4e⁻; cathode: Al³⁺ + 3e⁻ → Al; cryolite: catalyst",
      "anode: Al³⁺ + 3e⁻ → Al; cathode: 2O²⁻ → O₂ + 4e⁻; cryolite: solvent for aluminium oxide",
      "anode: 2O²⁻ → O₂ + 4e⁻; cathode: Al³⁺ + 3e⁻ → Al; cryolite: solvent for aluminium oxide",
      "anode: Al³⁺ + 3e⁻ → 3Al; cathode: 2O²⁻ → O₂ + 4e⁻; cryolite: catalyst"
    ],
    "correct": "C",
    "answer": "C. anode: 2O²⁻ → O₂ + 4e⁻; cathode: Al³⁺ + 3e⁻ → Al; cryolite: solvent for aluminium oxide",
    "explanation": "<p class=\"definition\"><strong>Oxide ions are oxidised at the anode, aluminium ions are reduced at the cathode, and cryolite acts as a solvent for aluminium oxide.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Anode: 2O²⁻ → O₂ + 4e⁻ (oxidation).</li><li>Cathode: Al³⁺ + 3e⁻ → Al (reduction).</li><li>Cryolite dissolves Al₂O₃ and lowers the working temperature; it is not a catalyst.</li><li>So row C is correct.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q136-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 136\" loading=\"lazy\" decoding=\"async\"><figcaption>Molten aluminium is produced at the cathode.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: electrode equations match but cryolite is not a catalyst.</li><li><strong>B.</strong> Incorrect: reactions are assigned to the wrong electrodes.</li><li><strong>C.</strong> Correct: right half-equations and cryolite role.</li><li><strong>D.</strong> Incorrect: electrodes reversed, cryolite role wrong, and the aluminium half-equation is unbalanced.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Anode: oxidation; cathode: reduction; cryolite dissolves Al₂O₃.</p>",
    "tableHeaders": [
      "reaction at anode",
      "reaction at cathode",
      "role of cryolite"
    ],
    "tableRows": [
      [
        "2O<sup>2−</sup> → O<sub>2</sub> + 4e<sup>−</sup>",
        "Al<sup>3+</sup> + 3e<sup>−</sup> → Al",
        "catalyst"
      ],
      [
        "Al<sup>3+</sup> + 3e<sup>−</sup> → Al",
        "2O<sup>2−</sup> → O<sub>2</sub> + 4e<sup>−</sup>",
        "solvent for aluminium oxide"
      ],
      [
        "2O<sup>2−</sup> → O<sub>2</sub> + 4e<sup>−</sup>",
        "Al<sup>3+</sup> + 3e<sup>−</sup> → Al",
        "solvent for aluminium oxide"
      ],
      [
        "Al<sup>3+</sup> + 3e<sup>−</sup> → 3Al",
        "2O<sup>2−</sup> → O<sub>2</sub> + 4e<sup>−</sup>",
        "catalyst"
      ]
    ]
  },
  {
    "paperNumber": 137,
    "sourceNumber": 17,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Energetics · Bond energy calculations",
    "title": "The equation for the reaction between hydrogen and chlorine is shown.",
    "context": "<p class=\"exam-question-line\">H<sub>2</sub>(g) + Cl<sub>2</sub>(g) → 2HCl(g)</p><p class=\"exam-question-line\">The energy required to break the H–H bond is 436 kJ / mol.</p><p class=\"exam-question-line\">The energy required to break the Cl–Cl bond is 242 kJ / mol.</p><p class=\"exam-question-line\">The energy released when making the H–Cl bond is 431 kJ / mol.</p><p class=\"exam-question-line\">Which row shows the overall energy change in kJ / mol and identifies the type of reaction?</p>",
    "legend": "Select one answer",
    "options": [
      "184; endothermic",
      "184; exothermic",
      "247; endothermic",
      "247; exothermic"
    ],
    "correct": "B",
    "answer": "B. 184; exothermic",
    "explanation": "<p class=\"definition\"><strong>The signed energy change is −184 kJ/mol, so the reaction is exothermic.</strong> The table gives the magnitude, 184, for option B.</p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Energy used to break bonds: 436 + 242 = 678 kJ/mol.</li><li>Energy released when forming two H–Cl bonds: 2 × 431 = 862 kJ/mol.</li><li>ΔH = bonds broken − bonds formed = 678 − 862 = −184 kJ/mol.</li><li>The energy change is negative, so the reaction is exothermic. Select the table row with 184 and exothermic.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q137-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 137\" loading=\"lazy\" decoding=\"async\"><figcaption>A negative enthalpy change means energy is released.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: reaction is exothermic, not endothermic.</li><li><strong>B.</strong> Correct: magnitude 184 kJ/mol, exothermic (ΔH = −184 kJ/mol).</li><li><strong>C.</strong> Incorrect: neither the value nor the type matches.</li><li><strong>D.</strong> Incorrect: exothermic type, but wrong magnitude.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> ΔH = total bond energies broken − total bond energies formed.</p>",
    "tableHeaders": [
      "energy change in kJ / mol",
      "type of reaction"
    ],
    "tableRows": [
      [
        "184",
        "endothermic"
      ],
      [
        "184",
        "exothermic"
      ],
      [
        "247",
        "endothermic"
      ],
      [
        "247",
        "exothermic"
      ]
    ]
  },
  {
    "paperNumber": 138,
    "sourceNumber": 18,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Rates of Reaction · Surface area",
    "title": "Magnesium reacts with hydrochloric acid to form magnesium chloride and hydrogen.",
    "context": "<p class=\"exam-question-line\">Why does magnesium powder react faster than magnesium ribbon?</p>",
    "legend": "Select one answer",
    "options": [
      "The magnesium atoms in the powder have a lower activation energy.",
      "The powder has a smaller surface area.",
      "The magnesium atoms in the powder have more frequent collisions with acid particles.",
      "The magnesium atoms in the powder have greater kinetic energy."
    ],
    "correct": "C",
    "answer": "C. The magnesium atoms in the powder have more frequent collisions with acid particles.",
    "explanation": "<p class=\"definition\"><strong>Powder has a larger surface area exposed to acid, increasing collision frequency.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>For equal masses, small pieces have a larger total exposed surface area.</li><li>More magnesium atoms are accessible to hydrochloric acid particles at any moment.</li><li>This increases the number of collisions per second, so reaction rate rises.</li><li>Activation energy and particle kinetic energy are not changed just by using powder.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q138-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 138\" loading=\"lazy\" decoding=\"async\"><figcaption>More exposed sites on powdered metal allow more frequent collisions.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: powder does not lower activation energy.</li><li><strong>B.</strong> Incorrect: powder has a larger, not smaller, surface area.</li><li><strong>C.</strong> Correct: increased surface area leads to more frequent collisions.</li><li><strong>D.</strong> Incorrect: powder has no greater kinetic energy under the same temperature.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Increasing surface area increases collision frequency.</p>"
  },
  {
    "paperNumber": 139,
    "sourceNumber": 19,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Equilibrium · Contact process",
    "title": "The equation for one of the reactions in the Contact process is shown.",
    "context": "<p class=\"exam-question-line\">2SO<sub>2</sub>(g) + O<sub>2</sub>(g) ⇌ 2SO<sub>3</sub>(g) &nbsp;&nbsp;&nbsp; ΔH = −196 kJ / mol</p><p class=\"exam-question-line\">Which statement about this reaction is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "The typical conditions are a temperature of 450 °C and a pressure of 200 atm.",
      "The raw materials for this reaction are obtained from air and methane.",
      "Iron is normally used as the catalyst to increase the rate of reaction.",
      "Increasing the temperature increases the rate of reaction, but decreases the yield of SO₃."
    ],
    "correct": "D",
    "answer": "D. Increasing the temperature increases the rate of reaction, but decreases the yield of SO₃.",
    "explanation": "<p class=\"definition\"><strong>Increasing the temperature increases the rate, but decreases the SO₃ equilibrium yield.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The reaction is exothermic (ΔH is negative).</li><li>Raising temperature generally increases reaction rate.</li><li>By Le Châtelier’s principle, raising temperature favours the endothermic reverse reaction, reducing the SO₃ equilibrium yield.</li><li>The Contact process uses vanadium(V) oxide catalyst; typical pressure is not 200 atm.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q139-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 139\" loading=\"lazy\" decoding=\"async\"><figcaption>High temperature improves speed but opposes SO₃ formation at equilibrium.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: 200 atm is associated with the Haber process; Contact operates near atmospheric pressure.</li><li><strong>B.</strong> Incorrect: raw materials for this stage are sulfur dioxide and oxygen, not methane.</li><li><strong>C.</strong> Incorrect: V₂O₅ rather than iron is the catalyst.</li><li><strong>D.</strong> Correct: faster reaction but lower equilibrium yield of SO₃.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For an exothermic forward reaction, higher temperature decreases equilibrium yield.</p>"
  },
  {
    "paperNumber": 140,
    "sourceNumber": 20,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Energetics · Catalysts",
    "title": "Which row describes the effect of a catalyst on a reaction?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "decreases; decreases",
      "decreases; no change",
      "increases; decreases",
      "increases; no change"
    ],
    "correct": "B",
    "answer": "B. decreases; no change",
    "explanation": "<p class=\"definition\"><strong>A catalyst decreases the activation energy without changing the enthalpy change (ΔH).</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Catalysts provide an alternative reaction pathway with a lower activation energy.</li><li>The energies of the reactants and products do not change.</li><li>Enthalpy change is the difference between product and reactant energies, so ΔH is unchanged.</li><li>Row B states activation energy decreases; enthalpy change no change.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q140-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 140\" loading=\"lazy\" decoding=\"async\"><figcaption>Both pathways have the same starting and ending energy levels.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: ΔH does not decrease.</li><li><strong>B.</strong> Correct: lower Eₐ and same ΔH.</li><li><strong>C.</strong> Incorrect: Eₐ does not increase; ΔH does not decrease.</li><li><strong>D.</strong> Incorrect: Eₐ decreases, not increases.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> A catalyst changes Eₐ (kinetics), not ΔH (thermodynamics).</p>",
    "tableHeaders": [
      "effect on activation energy, E<sub>a</sub>",
      "effect on enthalpy change, ΔH"
    ],
    "tableRows": [
      [
        "decreases",
        "decreases"
      ],
      [
        "decreases",
        "no change"
      ],
      [
        "increases",
        "decreases"
      ],
      [
        "increases",
        "no change"
      ]
    ]
  },
  {
    "paperNumber": 141,
    "sourceNumber": 21,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Redox · Iron(II) and manganate(VII)",
    "title": "The ionic equation for the reaction of aqueous iron(II) sulfate with acidified aqueous potassium manganate(VII) is shown.",
    "context": "<p class=\"exam-question-line\">5Fe<sup>2+</sup> + MnO<sub>4</sub><sup>−</sup> + 8H<sup>+</sup> → 5Fe<sup>3+</sup> + Mn<sup>2+</sup> + 4H<sub>2</sub>O</p><p class=\"exam-question-line\">Which statement about the reaction is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "The iron(II) ions gain electrons.",
      "The iron(II) ions act as an oxidising agent.",
      "The manganate(VII) ions are reduced.",
      "The oxidation state of the iron(II) ions decreases."
    ],
    "correct": "C",
    "answer": "C. The manganate(VII) ions are reduced.",
    "explanation": "<p class=\"definition\"><strong>Manganate(VII) ions are reduced to Mn²⁺ ions.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Fe²⁺ becomes Fe³⁺, so iron loses an electron and is oxidised.</li><li>Manganese decreases in oxidation state from +7 in MnO₄⁻ to +2 in Mn²⁺.</li><li>A decrease in oxidation state corresponds to reduction (electron gain).</li><li>So the manganate(VII) ions are reduced; option C.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q141-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 141\" loading=\"lazy\" decoding=\"async\"><figcaption>The oxidation numbers reveal which ion is reduced.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: Fe²⁺ loses rather than gains electrons.</li><li><strong>B.</strong> Incorrect: Fe²⁺ is a reducing agent; it itself is oxidised.</li><li><strong>C.</strong> Correct: MnO₄⁻ is reduced to Mn²⁺.</li><li><strong>D.</strong> Incorrect: iron oxidation state rises from +2 to +3.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> OIL RIG: oxidation is loss, reduction is gain (of electrons).</p>"
  },
  {
    "paperNumber": 142,
    "sourceNumber": 22,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Acids and Bases · Ethanoic acid",
    "title": "Which statement about ethanoic acid is correct?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "It is a weak acid that does not react with magnesium.",
      "It is made by oxidising ethanol with aqueous sodium carbonate.",
      "It reacts with an ester to form an alcohol.",
      "It turns universal indicator orange."
    ],
    "correct": "D",
    "answer": "D. It turns universal indicator orange.",
    "explanation": "<p class=\"definition\"><strong>Ethanoic acid can turn universal indicator orange, showing an acidic solution.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Ethanoic acid is a weak acid, so it partially ionises in water, but can still react with reactive metals such as magnesium.</li><li>Oxidation of ethanol to ethanoic acid typically uses an oxidising agent such as acidified potassium manganate(VII), not sodium carbonate.</li><li>Ethanoic acid reacts with an alcohol to form an ester; ester hydrolysis uses water, with acidic or alkaline conditions.</li><li>An acidic ethanoic acid solution can give an orange universal-indicator colour.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q142-explanation-visual.svg\" alt=\"Concept diagram illustrating the chemistry for question 142\" loading=\"lazy\" decoding=\"async\"><figcaption>The precise indicator colour depends on concentration; orange is the intended answer.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: even a weak acid reacts with magnesium.</li><li><strong>B.</strong> Incorrect: sodium carbonate is not the oxidising reagent.</li><li><strong>C.</strong> Incorrect: the stated direction and reagent are wrong for ester chemistry.</li><li><strong>D.</strong> Correct: an acidic solution can turn universal indicator orange.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Weak acids partially ionise but still show acidic reactions.</p>"
  },
  {
    "paperNumber": 143,
    "sourceNumber": 23,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Acids and Bases · Oxides",
    "title": "Four oxides are listed.",
    "context": "<ul class=\"exam-question-bullets\"><li>calcium oxide</li><li>copper(II) oxide</li><li>sulfur dioxide</li><li>zinc oxide</li></ul><p class=\"exam-question-line\">Which statement about these oxides is correct?</p>",
    "legend": "Select one answer",
    "options": [
      "All of them contain oxide ions.",
      "Only three of them are reduced by carbon to give a metal.",
      "Only two of them react with aqueous NaOH to give a salt.",
      "Only one of them will give a colour in the flame test."
    ],
    "correct": "C",
    "answer": "C. Only two of them react with aqueous NaOH to give a salt.",
    "explanation": "<p class=\"definition\"><strong>Only sulfur dioxide and zinc oxide react with aqueous sodium hydroxide to form salts.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Calcium oxide and copper(II) oxide are basic metal oxides; they do not react with alkali in the usual acid–base manner.</li><li>Sulfur dioxide is an acidic oxide and reacts with NaOH, forming sodium sulfite and water.</li><li>Zinc oxide is amphoteric: it reacts with both acids and strong alkalis.</li><li>Thus exactly two oxides, SO₂ and ZnO, can react with aqueous NaOH to give salts.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q143-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 143\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: covalent SO₂ has molecules rather than discrete O²⁻ ions.</li><li><strong>B.</strong> Incorrect: carbon cannot readily extract calcium metal from CaO, and SO₂ does not give a metal.</li><li><strong>C.</strong> Correct: SO₂ (acidic) and ZnO (amphoteric) can form salts with NaOH.</li><li><strong>D.</strong> Incorrect: both calcium and copper compounds can show characteristic flame colours under suitable tests.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Acidic and amphoteric oxides react with alkalis; basic oxides normally do not.</p>"
  },
  {
    "paperNumber": 144,
    "sourceNumber": 24,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Salts · Solubility rules",
    "title": "Which salt is insoluble in water?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "barium sulfate",
      "lead(II) nitrate",
      "magnesium chloride",
      "sodium carbonate"
    ],
    "correct": "A",
    "answer": "A. barium sulfate",
    "explanation": "<p class=\"definition\"><strong>Barium sulfate, BaSO₄, is insoluble in water.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Most sulfates dissolve in water, but barium sulfate is an important insoluble exception.</li><li>All common nitrates, including lead(II) nitrate, are soluble.</li><li>Most chlorides dissolve in water, including magnesium chloride.</li><li>All sodium salts are soluble, including sodium carbonate.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q144-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 144\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: BaSO₄ is an insoluble salt and forms a white precipitate.</li><li><strong>B.</strong> Incorrect: all nitrates are soluble.</li><li><strong>C.</strong> Incorrect: MgCl₂ is soluble.</li><li><strong>D.</strong> Incorrect: sodium salts are soluble.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Remember the sulfate exception: barium sulfate is insoluble.</p>"
  },
  {
    "paperNumber": 145,
    "sourceNumber": 25,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Periodic Table · Noble gases",
    "title": "The noble gases are in Group VIII of the Periodic Table.",
    "context": "<p class=\"exam-question-line\">Some properties of the first four noble gases are shown.</p><div class=\"exam-data-table-wrap\"><table class=\"exam-data-table\"><thead><tr><th>noble gas</th><th>boiling point / °C</th><th>density in g/dm<sup>3</sup></th></tr></thead><tbody><tr><td>helium</td><td>−267</td><td>0.179</td></tr><tr><td>neon</td><td>−246</td><td>0.900</td></tr><tr><td>argon</td><td>−186</td><td>1.782</td></tr><tr><td>krypton</td><td>−152</td><td>3.708</td></tr></tbody></table></div><p class=\"exam-question-line\">Which row identifies the trends in boiling point and in density as Group VIII is descended?</p>",
    "legend": "Select one answer",
    "options": [
      "decreasing; increasing",
      "increasing; increasing",
      "decreasing; decreasing",
      "increasing; decreasing"
    ],
    "correct": "B",
    "answer": "B. increasing; increasing",
    "explanation": "<p class=\"definition\"><strong>Both boiling point and density increase down Group VIII.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Read the boiling points in order: −267 → −246 → −186 → −152 °C. These values increase (become less negative).</li><li>Read the densities: 0.179 → 0.900 → 1.782 → 3.708 g/dm³. These also increase.</li><li>Moving down the group, atoms get larger and more polarisable, so attractions increase and boiling points rise.</li><li>Therefore the correct row is increasing / increasing.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q145-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 145\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: the boiling points actually increase.</li><li><strong>B.</strong> Correct: both trends increase down Group VIII.</li><li><strong>C.</strong> Incorrect: both quantities do not decrease.</li><li><strong>D.</strong> Incorrect: density increases, not decreases.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Do not confuse “more negative” with “higher”: −152 °C is higher than −267 °C.</p>",
    "tableHeaders": [
      "boiling point / °C",
      "density in g/dm<sup>3</sup>"
    ],
    "tableRows": [
      [
        "decreasing",
        "increasing"
      ],
      [
        "increasing",
        "increasing"
      ],
      [
        "decreasing",
        "decreasing"
      ],
      [
        "increasing",
        "decreasing"
      ]
    ]
  },
  {
    "paperNumber": 146,
    "sourceNumber": 26,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Structure · Conductivity",
    "title": "The table shows some physical properties of four different substances.",
    "context": "<p class=\"exam-question-line\">Which row describes the properties of a non-metallic element?</p>",
    "legend": "Select one answer",
    "options": [
      "63 °C; good; good",
      "119 °C; poor; poor",
      "659 °C; good; good",
      "808 °C; poor; good"
    ],
    "correct": "B",
    "answer": "B. 119 °C; poor; poor",
    "explanation": "<p class=\"definition\"><strong>The substance melting at 119 °C and conducting poorly as both solid and liquid is consistent with sulfur, a non-metal.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Metals usually conduct electricity when solid and molten because electrons are mobile in their structures.</li><li>An ionic compound does not conduct when solid, but conducts when molten as the ions become mobile.</li><li>Many simple molecular non-metals conduct poorly in both states.</li><li>The melting point near 119 °C and poor/poor pattern identifies row B.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q146-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 146\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: good conductivity in both states suggests a metal.</li><li><strong>B.</strong> Correct: low melting point and poor conductivity in both states fit a non-metal like sulfur.</li><li><strong>C.</strong> Incorrect: good conductivity both solid and molten suggests a metal.</li><li><strong>D.</strong> Incorrect: poor when solid but good when molten is typical for an ionic compound.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Conductivity distinguishes metallic, ionic and simple molecular non-metallic structures.</p>",
    "tableHeaders": [
      "melting point / °C",
      "conductivity when solid",
      "conductivity when melted"
    ],
    "tableRows": [
      [
        "63",
        "good",
        "good"
      ],
      [
        "119",
        "poor",
        "poor"
      ],
      [
        "659",
        "good",
        "good"
      ],
      [
        "808",
        "poor",
        "good"
      ]
    ]
  },
  {
    "paperNumber": 147,
    "sourceNumber": 27,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Metals · Properties of aluminium",
    "title": "Which properties of aluminium make it useful in the manufacture of aircraft bodies?",
    "context": "<ol class=\"source-statements\"><li>It has good electrical conductivity.</li><li>It is resistant to corrosion.</li><li>It has a low density.</li></ol>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "D",
    "answer": "D. 2 and 3 only",
    "explanation": "<p class=\"definition\"><strong>Aluminium has a low density and resists corrosion, which are useful properties for aircraft bodies.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Aircraft structures need to be light so that they use less energy in flight; aluminium has a low density.</li><li>Aluminium rapidly forms a protective aluminium oxide coating, which makes it corrosion-resistant.</li><li>Electrical conductivity is not the key reason aluminium is chosen for an aircraft body.</li><li>The necessary properties are therefore 2 and 3.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q147-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 147\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: statement 1 is true as a property but not a relevant reason for this particular use.</li><li><strong>B.</strong> Incorrect: low density (3) is important too.</li><li><strong>C.</strong> Incorrect: corrosion resistance (2) is important too.</li><li><strong>D.</strong> Correct: resistance to corrosion and low density.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> For a use question, identify which properties matter to that specific application.</p>"
  },
  {
    "paperNumber": 148,
    "sourceNumber": 28,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Metals · Displacement reactions",
    "title": "Four mixtures are listed.",
    "context": "<ol class=\"source-statements\"><li>Cu<sup>2+</sup>(aq) + Ag(s)</li><li>Zn(s) + Fe<sup>2+</sup>(aq)</li><li>Cu<sup>2+</sup>(aq) + Mg(s)</li><li>Cu(s) + Ag<sup>+</sup>(aq)</li></ol><p class=\"exam-question-line\">Which mixtures would lead to a reaction?</p>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 3 only",
      "2, 3 and 4",
      "2 and 4 only"
    ],
    "correct": "C",
    "answer": "C. 2, 3 and 4",
    "explanation": "<p class=\"definition\"><strong>Mixtures 2, 3 and 4 react because a more reactive metal displaces ions of a less reactive metal.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Silver is less reactive than copper, so Ag(s) cannot displace Cu²⁺ in mixture 1.</li><li>Zinc is more reactive than iron, so Zn displaces Fe²⁺ in mixture 2.</li><li>Magnesium is more reactive than copper, so Mg displaces Cu²⁺ in mixture 3.</li><li>Copper is more reactive than silver, so Cu displaces Ag⁺ in mixture 4.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q148-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 148\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: mixture 1 does not react.</li><li><strong>B.</strong> Incorrect: mixture 4 also reacts.</li><li><strong>C.</strong> Correct: mixtures 2, 3 and 4 react.</li><li><strong>D.</strong> Incorrect: mixture 3 also reacts.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Use the reactivity series: Mg > Zn > Fe > Cu > Ag.</p>"
  },
  {
    "paperNumber": 149,
    "sourceNumber": 29,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Qualitative analysis · Test for water",
    "title": "A blue anhydrous substance is used to test for the presence of water.",
    "context": "<p class=\"exam-question-line\">When water is added to this substance, it changes colour.</p><p class=\"exam-question-line\">What is the anhydrous substance and what is its colour after the addition of water?</p>",
    "legend": "Select one answer",
    "options": [
      "cobalt(II) chloride; pink",
      "cobalt(II) chloride; white",
      "copper(II) sulfate; pink",
      "copper(II) sulfate; white"
    ],
    "correct": "A",
    "answer": "A. cobalt(II) chloride; pink",
    "explanation": "<p class=\"definition\"><strong>Anhydrous cobalt(II) chloride is blue and becomes pink when water is added.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Anhydrous cobalt(II) chloride is the blue water-testing substance mentioned in the question.</li><li>When it becomes hydrated it changes to pink.</li><li>Anhydrous copper(II) sulfate is white before water is added and turns blue when hydrated.</li><li>Therefore the correct choice is cobalt(II) chloride / pink.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q149-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 149\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: blue cobalt(II) chloride turns pink on hydration.</li><li><strong>B.</strong> Incorrect: the hydrated cobalt chloride is pink, not white.</li><li><strong>C.</strong> Incorrect: anhydrous copper(II) sulfate starts white, not blue.</li><li><strong>D.</strong> Incorrect: hydrated copper(II) sulfate becomes blue, not white.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Cobalt chloride: blue → pink. Copper(II) sulfate: white → blue.</p>",
    "tableHeaders": [
      "anhydrous substance",
      "colour after addition of water"
    ],
    "tableRows": [
      [
        "cobalt(II) chloride",
        "pink"
      ],
      [
        "cobalt(II) chloride",
        "white"
      ],
      [
        "copper(II) sulfate",
        "pink"
      ],
      [
        "copper(II) sulfate",
        "white"
      ]
    ]
  },
  {
    "paperNumber": 150,
    "sourceNumber": 30,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Air and Water · Composition of air",
    "title": "Which gas is found in clean, dry air?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "carbon monoxide",
      "carbon dioxide",
      "nitrogen dioxide",
      "sulfur dioxide"
    ],
    "correct": "B",
    "answer": "B. carbon dioxide",
    "explanation": "<p class=\"definition\"><strong>Carbon dioxide is a normal trace component of clean, dry air.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Clean, dry air contains mainly nitrogen and oxygen, with argon and a small proportion of carbon dioxide.</li><li>Carbon monoxide is generally a pollutant produced by incomplete combustion.</li><li>Nitrogen dioxide and sulfur dioxide are air pollutants, not normal significant constituents of clean, dry air.</li><li>Therefore choose carbon dioxide.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q150-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 150\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: CO is a toxic pollutant associated with incomplete combustion.</li><li><strong>B.</strong> Correct: CO₂ occurs naturally in clean, dry air.</li><li><strong>C.</strong> Incorrect: NO₂ is a pollutant.</li><li><strong>D.</strong> Incorrect: SO₂ is a pollutant.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Do not confuse carbon dioxide (natural atmospheric component) with carbon monoxide (toxic pollutant).</p>"
  },
  {
    "paperNumber": 151,
    "sourceNumber": 31,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Atmosphere · Greenhouse effect",
    "title": "Which statement describes how the C–H bonds in methane gas in the atmosphere contribute to global warming?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "They absorb thermal energy from the Sun and emit some of this energy into space.",
      "They absorb thermal energy from the Sun and emit all of this energy towards the Earth.",
      "They absorb thermal energy from the Earth and emit all of this energy towards the Earth.",
      "They absorb thermal energy from the Earth and emit some of this energy towards the Earth."
    ],
    "correct": "D",
    "answer": "D. They absorb thermal energy from the Earth and emit some of this energy towards the Earth.",
    "explanation": "<p class=\"definition\"><strong>Methane absorbs infrared (thermal) radiation emitted by the Earth and re-emits some of that energy towards the Earth.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Sunlight warms Earth’s surface, and the warm surface emits infrared radiation.</li><li>Vibrational modes involving C–H bonds in methane absorb some of this outgoing infrared radiation.</li><li>Methane then emits infrared radiation in multiple directions, including back towards Earth.</li><li>This reduces the escape of thermal energy and contributes to global warming.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q151-explanation-visual.svg\" alt=\"Chemistry concept drawing for Question 151\" loading=\"lazy\" decoding=\"async\"><figcaption>Concept diagram for revision.</figcaption></figure><h3>Why the options are correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: the key radiation absorbed is infrared emitted by Earth, not the main incoming solar radiation.</li><li><strong>B.</strong> Incorrect: it is not all emitted towards Earth, and Earth-emitted IR is central to the mechanism.</li><li><strong>C.</strong> Incorrect: methane emits in all directions, not only towards Earth.</li><li><strong>D.</strong> Correct: methane absorbs Earth’s IR and re-emits some downwards.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Greenhouse gases absorb outgoing infrared radiation from Earth and re-emit it in all directions.</p>"
  },
  {
    "paperNumber": 152,
    "sourceNumber": 32,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Organic Chemistry · Homologous series",
    "title": "The formulas of three hydrocarbons are listed.",
    "context": "<ol class=\"source-statements\"><li>CH<sub>3</sub>CH(CH<sub>3</sub>)CH<sub>3</sub></li><li>CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CHCH<sub>2</sub></li><li>CH<sub>3</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>2</sub>CH<sub>3</sub></li></ol><p class=\"exam-question-line\">Which compounds are members of the same homologous series?</p>",
    "legend": "Select one answer",
    "options": [
      "1, 2 and 3",
      "1 and 2 only",
      "1 and 3 only",
      "2 and 3 only"
    ],
    "correct": "C",
    "answer": "C. 1 and 3 only",
    "explanation": "<p class=\"definition\"><strong>Compounds 1 and 3 are both alkanes, so they belong to the same homologous series.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Compound 1 is a branched alkane (2-methylpropane) with only single bonds.</li><li>Compound 3 is pentane, also a saturated alkane.</li><li>Compound 2 is intended to represent an unsaturated pentene. The source screenshot omits the double-bond symbol; the unsaturated structure is CH₃CH₂CH₂CH=CH₂.</li><li>Alkanes share the general formula CₙH₂ₙ₊₂; therefore 1 and 3 form the correct pair.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q152-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: 2 is an alkene, not an alkane.</li><li><strong>B.</strong> Incorrect: 2 belongs to a different homologous series.</li><li><strong>C.</strong> Correct: both are alkanes with only single C–C bonds.</li><li><strong>D.</strong> Incorrect: 2 and 3 belong to different homologous series.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> The defining feature of alkanes is carbon–carbon single bonds; alkenes contain C=C bonds.</p>"
  },
  {
    "paperNumber": 153,
    "sourceNumber": 33,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Organic Chemistry · Alcohol formulae",
    "title": "Which row gives the correct structural and displayed formula of the named organic molecule?",
    "context": "<figure class=\"question-original-figure new-source-image\"><a href=\"images/q153-original-formula-table.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q153-original-formula-table.png\" loading=\"lazy\" decoding=\"async\" alt=\"Table of rows A to D with names, condensed formulas and original displayed formula diagrams\"></a><figcaption>Question diagram · <a href=\"images/q153-original-formula-table.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Row A",
      "Row B",
      "Row C",
      "Row D"
    ],
    "correct": "D",
    "answer": "D. Row D",
    "explanation": "<p class=\"definition\"><strong>Only row D correctly matches the compound name, structural formula and displayed formula for butan-1-ol.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A: propan-2-ol is CH₃CH(OH)CH₃; the condensed formula shown contains an extra carbon.</li><li>B: the displayed formula represents propan-1-ol, but the condensed formula shown puts OH on carbon 2.</li><li>C: butan-2-ol should have one OH group, not two.</li><li>D: butan-1-ol is CH₃CH₂CH₂CH₂OH, and the displayed formula shows the OH at the end of a four-carbon chain.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q153-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: name and condensed formula do not agree.</li><li><strong>B.</strong> Incorrect: name and condensed formula do not agree.</li><li><strong>C.</strong> Incorrect: it shows two hydroxyl groups rather than one.</li><li><strong>D.</strong> Correct: butan-1-ol has four carbons and a terminal –OH group.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Check the number of carbons and the position of the –OH functional group.</p>"
  },
  {
    "paperNumber": 154,
    "sourceNumber": 34,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Organic Chemistry · Addition reactions",
    "title": "Which equation describes an addition reaction?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "C<sub>5</sub>H<sub>12</sub> + 8O<sub>2</sub> → 5CO<sub>2</sub> + 6H<sub>2</sub>O",
      "C<sub>3</sub>H<sub>8</sub> + Br<sub>2</sub> → C<sub>3</sub>H<sub>7</sub>Br + HBr",
      "C<sub>10</sub>H<sub>22</sub> → C<sub>4</sub>H<sub>8</sub> + C<sub>6</sub>H<sub>12</sub> + H<sub>2</sub>",
      "C<sub>4</sub>H<sub>8</sub> + H<sub>2</sub> → C<sub>4</sub>H<sub>10</sub>"
    ],
    "correct": "D",
    "answer": "D. C<sub>4</sub>H<sub>8</sub> + H<sub>2</sub> → C<sub>4</sub>H<sub>10</sub>",
    "explanation": "<p class=\"definition\"><strong>Adding hydrogen to C₄H₈ forms C₄H₁₀ by an addition reaction.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Addition reactions commonly occur across an alkene C=C double bond.</li><li>Option D adds H₂ to C₄H₈ to make one saturated product, C₄H₁₀.</li><li>Option A is combustion, B substitution and C cracking.</li><li>Therefore D is the addition reaction.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q154-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> A is combustion.</li><li><strong>B.</strong> B is substitution of H by Br.</li><li><strong>C.</strong> C is cracking.</li><li><strong>D.</strong> D is hydrogenation, an addition reaction.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Addition across C=C converts an alkene into a saturated product.</p>"
  },
  {
    "paperNumber": 155,
    "sourceNumber": 35,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Organic Chemistry · Ethanol manufacture",
    "title": "Which reaction is used to make ethanol?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "adding steam to ethene",
      "addition polymerisation",
      "fractional distillation of petroleum",
      "reacting ethene with aqueous bromine"
    ],
    "correct": "A",
    "answer": "A. adding steam to ethene",
    "explanation": "<p class=\"definition\"><strong>Ethene reacts with steam to produce ethanol by hydration.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Industrial ethanol can be made by adding steam to ethene in the presence of an acid catalyst.</li><li>The overall reaction is C₂H₄ + H₂O ⇌ C₂H₅OH.</li><li>Addition polymerisation produces polymers; distillation separates petroleum fractions; bromine reacts with alkenes to form dibromoalkanes.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q155-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: hydration of ethene makes ethanol.</li><li><strong>B.</strong> Incorrect: polymerisation makes poly(ethene).</li><li><strong>C.</strong> Incorrect: distillation separates mixtures, not ethanol production.</li><li><strong>D.</strong> Incorrect: bromine adds across the C=C bond.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Steam + ethene produces ethanol, commonly using a phosphoric acid catalyst.</p>"
  },
  {
    "paperNumber": 156,
    "sourceNumber": 36,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Biochemistry · Proteins and peptide links",
    "title": "Which structure represents a protein?",
    "context": "<figure class=\"question-original-figure new-source-image\"><a href=\"images/q155-original-protein-choices.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q155-original-protein-choices.png\" loading=\"lazy\" decoding=\"async\" alt=\"Four structural chain diagrams A to D to identify the protein peptide backbone\"></a><figcaption>Question diagram · <a href=\"images/q155-original-protein-choices.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "A",
    "answer": "A. Diagram A",
    "explanation": "<p class=\"definition\"><strong>Diagram A shows a chain of amino-acid units connected by peptide bonds (–CONH–).</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>A protein is a polypeptide formed by condensation reactions of amino acids.</li><li>Its backbone repeatedly contains the –NH–CH(R)–CO– sequence, including peptide linkages –CO–NH–.</li><li>A has the correct repeated peptide pattern.</li><li>C and D contain oxygen links characteristic of polyesters, while B has an incorrect connectivity for the protein chain shown.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q156-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: the chain contains the repeating peptide links.</li><li><strong>B.</strong> Incorrect: the group arrangement is not the amino-acid-derived protein backbone.</li><li><strong>C.</strong> Incorrect: oxygen-containing ester-type links are present.</li><li><strong>D.</strong> Incorrect: polyester-type rather than peptide linkages.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Proteins are polyamides with repeated peptide (–CO–NH–) links.</p>"
  },
  {
    "paperNumber": 157,
    "sourceNumber": 37,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Polymers · Addition polymerisation",
    "title": "Which structure represents the repeat unit of the addition polymer formed from but-1-ene?",
    "context": "<figure class=\"question-original-figure new-source-image\"><a href=\"images/q156-original-butene-polymer-choices.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q156-original-butene-polymer-choices.png\" loading=\"lazy\" decoding=\"async\" alt=\"Four labelled polymer repeating-unit structural diagrams A to D\"></a><figcaption>Question diagram · <a href=\"images/q156-original-butene-polymer-choices.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "Diagram A",
      "Diagram B",
      "Diagram C",
      "Diagram D"
    ],
    "correct": "A",
    "answer": "A. Diagram A",
    "explanation": "<p class=\"definition\"><strong>The repeat unit is –CH₂–CH(C₂H₅)–, shown in diagram A.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>But-1-ene is CH₂=CH–CH₂–CH₃.</li><li>Addition polymerisation opens the C=C double bond, turning those two carbons into the polymer backbone.</li><li>The –CH₂CH₃ (ethyl) group remains attached to the second backbone carbon.</li><li>Only diagram A represents this two-carbon backbone with an ethyl side group.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q157-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: two backbone carbons and a C₂H₅ side group.</li><li><strong>B.</strong> Incorrect: the substituents correspond to a different alkene.</li><li><strong>C.</strong> Incorrect: the backbone is not the correct two-carbon repeat unit.</li><li><strong>D.</strong> Incorrect: it omits the ethyl side chain.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> In alkene addition polymerisation, the C=C opens but side groups stay attached.</p>"
  },
  {
    "paperNumber": 158,
    "sourceNumber": 38,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Experimental Chemistry · Reaction rates",
    "title": "A student measures the rate of two reactions.",
    "context": "<p class=\"exam-question-line\">In one reaction, there is a change in mass of the reactants during the reaction.</p><p class=\"exam-question-line\">In the second reaction, there is a change in temperature during the reaction.</p><p class=\"exam-question-line\">Which piece of apparatus would be essential in both experiments?</p>",
    "legend": "Select one answer",
    "options": [
      "balance",
      "stop-watch",
      "pipette",
      "thermometer"
    ],
    "correct": "B",
    "answer": "B. stop-watch",
    "explanation": "<p class=\"definition\"><strong>Both rate experiments need a stopwatch because rate is the change measured per unit time.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>For the first reaction, mass is measured at different times using a balance and stopwatch.</li><li>For the second reaction, temperature is measured at different times using a thermometer and stopwatch.</li><li>Time measurement is required in both experiments.</li><li>Therefore the common essential apparatus is the stopwatch.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q158-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Incorrect: mass is measured only in the first experiment.</li><li><strong>B.</strong> Correct: a stopwatch is needed for both experiments.</li><li><strong>C.</strong> Incorrect: a pipette need not be essential to either.</li><li><strong>D.</strong> Incorrect: temperature is measured only in the second experiment.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Rate = change in a measurable quantity ÷ time taken.</p>"
  },
  {
    "paperNumber": 159,
    "sourceNumber": 39,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Separating Mixtures · Chromatography",
    "title": "The diagram shows a chromatography experiment.",
    "context": "<p class=\"exam-question-line\">Which label shows the solvent front?</p><figure class=\"question-original-figure new-source-image\"><a href=\"images/q159-original-chromatogram.png\" target=\"_blank\" rel=\"noopener noreferrer\"><img src=\"images/q159-original-chromatogram.png\" loading=\"lazy\" decoding=\"async\" alt=\"Paper chromatography apparatus labelled A B C D with solvent front\"></a><figcaption>Question diagram · <a href=\"images/q159-original-chromatogram.png\" target=\"_blank\" rel=\"noopener noreferrer\">Open full size</a></figcaption></figure>",
    "legend": "Select one answer",
    "options": [
      "A",
      "B",
      "C",
      "D"
    ],
    "correct": "A",
    "answer": "A. A",
    "explanation": "<p class=\"definition\"><strong>Label A marks the solvent front, the highest point reached by the solvent on the chromatography paper.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>The solvent starts near the bottom of the paper and moves upward.</li><li>The solvent front is the horizontal line showing the furthest distance that the solvent has travelled.</li><li>In the diagram, A points to this top horizontal line.</li><li>B points to a separated spot, C to the baseline and D to the solvent level.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q159-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: A is the solvent front.</li><li><strong>B.</strong> Incorrect: B identifies a substance spot.</li><li><strong>C.</strong> Incorrect: C identifies the baseline.</li><li><strong>D.</strong> Incorrect: D indicates the solvent level in the container.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> R<sub>f</sub> = distance moved by the spot ÷ distance moved by the solvent front.</p>"
  },
  {
    "paperNumber": 160,
    "sourceNumber": 40,
    "sourcePaper": "0620/23/M/J/26",
    "sourceUrl": "https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-23-may-june",
    "chapter": "Qualitative Analysis · Anion tests",
    "title": "Which row shows the reagents that are used to test for the chloride ion and for the sulfate ion?",
    "context": "",
    "legend": "Select one answer",
    "options": [
      "acidified aqueous silver nitrate; acidified aqueous barium nitrate",
      "acidified aqueous barium nitrate; aluminium foil and aqueous sodium hydroxide",
      "acidified aqueous silver nitrate; aluminium foil and aqueous sodium hydroxide",
      "acidified aqueous barium nitrate; acidified aqueous silver nitrate"
    ],
    "correct": "A",
    "answer": "A. acidified aqueous silver nitrate; acidified aqueous barium nitrate",
    "explanation": "<p class=\"definition\"><strong>Use acidified aqueous silver nitrate for chloride and acidified aqueous barium nitrate for sulfate.</strong></p><h3>Step-by-step explanation</h3><ol class=\"chem-steps\"><li>Acidify the test solution with nitric acid, then add aqueous silver nitrate to test chloride ions: a white AgCl precipitate forms.</li><li>To test for sulfate ions, add acidified aqueous barium nitrate: a white BaSO₄ precipitate forms.</li><li>Aluminium foil plus sodium hydroxide is used for nitrate tests, not sulfate or chloride.</li><li>Therefore option A correctly matches both reagents.</li></ol><figure class=\"explanation-photo chemistry-visual\"><img src=\"images/q160-explain-concept.svg\" alt=\"Original chemistry concept teaching diagram\" loading=\"lazy\" decoding=\"async\"><figcaption>Chemistry concept diagram for revision.</figcaption></figure><h3>Why each option is correct or incorrect</h3><ul class=\"option-explanations\"><li><strong>A.</strong> Correct: AgNO₃ for chloride and Ba(NO₃)₂ for sulfate.</li><li><strong>B.</strong> Incorrect: the sulfate reagent is for nitrate testing.</li><li><strong>C.</strong> Incorrect: the sulfate test reagent is wrong.</li><li><strong>D.</strong> Incorrect: the reagents are swapped.</li></ul><p class=\"exam-tip\"><strong>Exam key idea:</strong> Halides → acidified silver nitrate; sulfates → acidified barium nitrate.</p>",
    "tableHeaders": [
      "chloride",
      "sulfate"
    ],
    "tableRows": [
      [
        "aqueous acidified silver nitrate",
        "aqueous acidified barium nitrate"
      ],
      [
        "aqueous acidified barium nitrate",
        "aluminium foil and aqueous sodium hydroxide"
      ],
      [
        "aqueous acidified silver nitrate",
        "aluminium foil and aqueous sodium hydroxide"
      ],
      [
        "aqueous acidified barium nitrate",
        "aqueous acidified silver nitrate"
      ]
    ]
  }
];
const questionStates = questions.map(() => ({ selected: null, checked: false }));
const chapterTag = document.querySelector('#chapter-tag');
const scoreSummary = document.querySelector('#score-summary');

function renderQuestionNavigator() {
  questionNavList.innerHTML = questions.map((q,i) => {
    const s=questionStates[i];
    const status=s.checked ? (s.selected===q.correct ? 'Correct':'Incorrect') : s.selected ? 'Selected':'Not started';
    const cls=s.checked ? (s.selected===q.correct?' is-correct':' is-wrong') : '';
    return `<button class="question-nav-item${cls}" type="button" data-question-index="${i}" aria-label="Question ${i+1}: ${status}" title="${q.chapter}: ${status}" ${i===currentQuestionIndex?'aria-current="step"':''}><span class="question-nav-number">${q.paperNumber}</span>${s.checked?`<span class="question-nav-status" aria-hidden="true">${s.selected===q.correct?'✓':'✕'}</span>`:''}</button>`;
  }).join('');
}
function score() {return questionStates.filter((s,i)=>s.checked&&s.selected===questions[i].correct).length;}
function showScore() {
  const completed=questionStates.filter(s=>s.checked).length;
  scoreSummary.hidden = completed!==questions.length;
  if (completed===questions.length) {
    scoreSummary.innerHTML=`<strong>Quiz complete! Score: ${score()} / ${questions.length}</strong><span> You can review any question using the navigator or restart the quiz.</span>`;
  }
}
function showQuestionFeedback(q,state) {
  const correct=state.selected===q.correct;
  const answerLine=correct?`Correct answer: ${q.answer}`:`Your answer: ${state.selected}. Correct answer: ${q.answer}`;
  feedback.className=`feedback visible ${correct?'correct':'incorrect'}`;
  feedback.innerHTML=`<div class="feedback-summary"><span class="feedback-result-icon" aria-hidden="true">${correct?'✓':'✕'}</span><div class="feedback-summary-copy"><strong class="feedback-title">${correct?'Correct!':'Incorrect'}</strong><p class="feedback-answer-line">${answerLine}</p></div></div>${q.explanation}`;
  selectionHint.className=`hint ${correct?'is-correct':'is-incorrect'}`;
  selectionHint.textContent=correct?'✓ Correct':'✕ Incorrect';
  answerOptions.querySelectorAll('.answer').forEach((label)=>{
    const radio=label.querySelector('input[name="answer"]');
    const status=label.querySelector('.answer-status');
    const isRight=radio.value===q.correct;
    const isWrong=radio.value===state.selected&&!isRight;
    label.classList.toggle('answer-correct',isRight);
    label.classList.toggle('answer-incorrect',isWrong);
    status.hidden=!isRight&&!isWrong;
    status.textContent=isRight?'✓ Correct answer':'✕ Your answer';
  });
  answerOptions.querySelectorAll('.paper-opt-row').forEach(row=>{
    const v=row.querySelector('input[name="answer"]').value;
    row.classList.toggle('answer-correct',v===q.correct);
    row.classList.toggle('answer-incorrect',v===state.selected&&v!==q.correct);
  });
}
function renderQuestion() {
  window.clearAnswerCue?.();
  answerAnnouncement.textContent='';
  const q=questions[currentQuestionIndex],s=questionStates[currentQuestionIndex];
  questionCount.textContent=`Question ${q.paperNumber} · ${questions.length} questions available`;
  chapterTag.textContent=q.chapter;
  questionPaper.hidden=false;
  if (q.sourcePaper && Number.isInteger(q.sourceNumber)) {
    paperCode.textContent=`${q.sourcePaper} · Q${q.sourceNumber}`;
    paperCode.href=q.sourceUrl || 'https://prepwithtee.com/yearly/igcse/chemistry-0620/2026/0620-21-may-june';
    const paperNo=q.sourcePaper.match(/^0620\/(\d{2})\//)?.[1];
    const sessionText=q.sourcePaper.includes('/F/M/') ? 'February/March' :
      q.sourcePaper.includes('/M/J/') ? 'May/June' :
      q.sourcePaper.includes('/O/N/') ? 'October/November' : 'Past paper';
    paperSession.textContent=`${sessionText} 20${q.sourcePaper.slice(-2)} · Paper ${paperNo||'?'}`;
  } else {
    paperCode.textContent=`0620/22/F/M/26 · Q${q.paperNumber}`;
    paperCode.href='https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-march/0620_m26_qp_22.pdf';
    paperSession.textContent=q.paperNumber >= 31 ? 'User-supplied question · 2026' : '2026';
  }
  progressTrack.setAttribute('aria-valuemax',questions.length);
  progressTrack.setAttribute('aria-valuenow',currentQuestionIndex+1);
  progressValue.style.width=`${100*(currentQuestionIndex+1)/questions.length}%`;
  // Titles are stored as plain text with occasional <sup>/<sub> chemistry markup.
  // Escape everything first, then restore only those two safe typography tags.
  const formattedTitle=String(q.title)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/&lt;(\/?)(sup|sub)&gt;/gi,'<$1$2>');
  questionTitle.innerHTML=formattedTitle;
  questionContext.innerHTML=(q.questionVisual||'')+(q.context||'');
  questionLegend.textContent=q.legend;
  if(q.tableRows){
    const heads=q.tableHeaders.map(h=>`<th scope="col">${h}</th>`).join('');
    const rows=q.tableRows.map((cols,i)=>{
      const letter='ABCD'[i];
      return `<tr class="paper-opt-row" data-answer-choice="${letter}"><th scope="row"><label class="answer paper-table-choice"><input type="radio" name="answer" value="${letter}" ${s.selected===letter?'checked':''} aria-label="Select option ${letter}"><span class="letter" aria-hidden="true">${letter}</span><span class="answer-status" hidden></span></label></th>${cols.map(v=>`<td>${v}</td>`).join('')}</tr>`;
    }).join('');
    answerOptions.innerHTML=`<div class="paper-table-scroll"><table class="paper-answer-table"><thead>${q.tableHeadHtml || `<tr><th scope="col">Option</th>${heads}</tr>`}</thead><tbody>${rows}</tbody></table></div>`;
  } else {
    answerOptions.innerHTML=q.options.map((option,i)=>{
      const letter='ABCD'[i];
      return `<label class="answer"><input type="radio" name="answer" value="${letter}" ${s.selected===letter?'checked':''}><span class="letter" aria-hidden="true">${letter}</span><span class="answer-body"><span class="answer-text">${option}</span><span class="answer-status" hidden></span></span></label>`;
    }).join('');
  }
  checkButton.disabled=!s.selected||s.checked;
  selectionHint.className='hint';
  selectionHint.textContent=s.checked?'Answer checked':s.selected?'Ready to check':'Select an option to continue';
  if(s.checked)showQuestionFeedback(q,s); else {feedback.className='feedback';feedback.textContent='';}
  nextQuestionButton.hidden=!s.checked;
  nextQuestionButton.textContent=currentQuestionIndex===questions.length-1 ? (questionStates.every(s=>s.checked)?'Restart quiz':'Review unanswered') : 'Next question';
  renderQuestionNavigator();
  showScore();
}
function updateTextSize(){
 quiz.style.setProperty('--quiz-scale',textScale);
 textSizeValue.textContent=`${Math.round(textScale*100)}%`;
 decreaseTextButton.disabled=textScale<=0.8;
 increaseTextButton.disabled=textScale>=2;
}
decreaseTextButton.addEventListener('click',()=>{textScale=Math.max(0.8,Math.round((textScale-0.1)*10)/10);updateTextSize();});
increaseTextButton.addEventListener('click',()=>{textScale=Math.min(2,Math.round((textScale+0.1)*10)/10);updateTextSize();});
resetTextButton.addEventListener('click',()=>{textScale=defaultTextScale;updateTextSize();});
navigatorToggle.addEventListener('click',()=>{
  const expanded=navigatorToggle.getAttribute('aria-expanded')==='true';
  quizLayout.classList.toggle('navigator-hidden',expanded);
  navigatorToggle.setAttribute('aria-expanded',String(!expanded));
  navigatorToggle.setAttribute('aria-label',expanded?'Show questions':'Hide questions');
  navigatorToggle.title=expanded?'Show questions':'Hide questions';
});
questionNavList.addEventListener('click',e=>{
  const button=e.target.closest('[data-question-index]');if(!button)return;
  currentQuestionIndex=Number(button.dataset.questionIndex);renderQuestion();questionTitle.focus();
});
answerOptions.addEventListener('click',e=>{
  const row=e.target.closest('.paper-opt-row');
  if(!row || e.target.closest('label'))return;
  const radio=row.querySelector('input[name="answer"]');
  if(radio && !radio.checked){radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));}
});
form.addEventListener('change',e=>{
  if(!e.target.matches('input[name="answer"]'))return;
  window.clearAnswerCue?.();
  answerAnnouncement.textContent='';
  questionStates[currentQuestionIndex].selected=e.target.value;
  questionStates[currentQuestionIndex].checked=false;
  checkButton.disabled=false;
  selectionHint.className='hint';selectionHint.textContent='Ready to check';
  feedback.className='feedback';feedback.textContent='';nextQuestionButton.hidden=true;
  renderQuestionNavigator();showScore();
});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const selected=form.querySelector('input[name="answer"]:checked')?.value;
  if(!selected)return;
  const s=questionStates[currentQuestionIndex],q=questions[currentQuestionIndex];
  if(s.checked)return;
  s.selected=selected;s.checked=true;showQuestionFeedback(q,s);
  const correct=selected===q.correct;
  answerAnnouncement.textContent=`${correct?'Correct.':'Incorrect.'} ${feedback.querySelector('.feedback-answer-line').textContent}`;
  window.showAnswerCue?.(correct);
  checkButton.disabled=true;nextQuestionButton.hidden=false;
  nextQuestionButton.textContent=currentQuestionIndex===questions.length-1 ? (questionStates.every(s=>s.checked)?'Restart quiz':'Review unanswered'):'Next question';
  renderQuestionNavigator();showScore();
});
nextQuestionButton.addEventListener('click',()=>{
 if(currentQuestionIndex===questions.length-1&&questionStates.every(s=>s.checked)){
  questionStates.forEach(s=>{s.selected=null;s.checked=false;});currentQuestionIndex=0;
 }else if(currentQuestionIndex===questions.length-1){
  currentQuestionIndex=questionStates.findIndex(s=>!s.checked);
 }else currentQuestionIndex++;
 renderQuestion();questionTitle.focus();
});
updateTextSize();renderQuestion();


// Floating periodic table reference. Keeping it separate preserves quiz progress.
(() => {
 const open=document.getElementById('open-periodic-table');
 const modal=document.getElementById('periodic-modal');
 const close=document.getElementById('periodic-close');
 const zoomIn=document.getElementById('periodic-zoom-in');
 const zoomOut=document.getElementById('periodic-zoom-out');
 const zoomReset=document.getElementById('periodic-zoom-reset');
 const output=document.getElementById('periodic-zoom-level');
 const viewer=document.getElementById('periodic-table-viewer');
 const pic=document.getElementById('periodic-reference-image');
 if (!open || !modal || !viewer || !pic) return;
 let zoom=1, lastFocus=null, previousOverflow='',originalBase=1200;
 function renderZoom(){
   const base=Math.max(1100,viewer.clientWidth-24);
   originalBase=base;
   pic.style.width=Math.round(base*zoom)+'px';
   output.textContent=Math.round(zoom*100)+'%';
   zoomOut.disabled=zoom<=0.5;
   zoomIn.disabled=zoom>=3;
 }
 function changeZoom(next){
   const prevWidth=pic.getBoundingClientRect().width || originalBase;
   const centerX=(viewer.scrollLeft+viewer.clientWidth/2)/prevWidth;
   const centerY=(viewer.scrollTop+viewer.clientHeight/2)/Math.max(pic.getBoundingClientRect().height,1);
   zoom=Math.max(.5,Math.min(3,Math.round(next*100)/100));renderZoom();
   viewer.scrollLeft=centerX*pic.getBoundingClientRect().width-viewer.clientWidth/2;
   viewer.scrollTop=centerY*pic.getBoundingClientRect().height-viewer.clientHeight/2;
 }
 function show(){
   lastFocus=document.activeElement;previousOverflow=document.body.style.overflow;
   modal.hidden=false;document.body.style.overflow='hidden';zoom=1;renderZoom();
   viewer.scrollTop=0;viewer.scrollLeft=0;close.focus();
 }
 function hide(){ modal.hidden=true;document.body.style.overflow=previousOverflow;lastFocus?.focus?.(); }
 open.addEventListener('click',show);
 close.addEventListener('click',hide);
 modal.addEventListener('click',event=>{if(event.target===modal)hide();});
 zoomIn.addEventListener('click',()=>changeZoom(zoom+.25));
 zoomOut.addEventListener('click',()=>changeZoom(zoom-.25));
 zoomReset.addEventListener('click',()=>changeZoom(1));
 document.addEventListener('keydown',event=>{
   if(modal.hidden)return;
   if(event.key==='Escape'){event.preventDefault();hide();}
   else if(event.key==='Tab'){
     const focusable=[...modal.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length);
     const idx=focusable.indexOf(document.activeElement);
     if(event.shiftKey && (idx===0 || idx===-1)){event.preventDefault();focusable[focusable.length-1]?.focus();}
     else if(!event.shiftKey && idx===focusable.length-1){event.preventDefault();focusable[0]?.focus();}
   }
 });
 window.addEventListener('resize',()=>{if(!modal.hidden)renderZoom();});
})();
