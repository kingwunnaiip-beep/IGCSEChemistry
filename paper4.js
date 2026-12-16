/* Paper 4 Extended Theory practice. Paraphrased from 0620/42/M/J/26;
   marking ideas cross-checked against a published worked-solutions guide. */
(() => {
  'use strict';
  let paper4Bank = [
    {
      number: 1, topic: 'Group I and Group VII', marks: 6,
      intro: 'Use the Periodic Table to identify elements from Group I (alkali metals) and Group VII (halogens). Enter their chemical symbols.',
      blocks: [
        {type:'group',label:'(a) Identify the element that matches each description.', parts:[
          {id:'1ai', label:'(i) A neutral atom has 11 protons.', marks:1, answer:'Na', accepted:['Na'], note:'Atomic number 11 identifies sodium.'},
          {id:'1aii', label:'(ii) A neutral atom has 35 electrons.', marks:1, answer:'Br', accepted:['Br'], note:'For a neutral atom, electrons = protons. Atomic number 35 is bromine.'},
          {id:'1aiii', label:'(iii) Its diatomic molecules have a relative molecular mass of 254.', marks:1, answer:'I', accepted:['I'], note:'Halogens form X₂ molecules. 254 ÷ 2 = 127, so the element is iodine. Enter I, not I₂.'}
        ]},
        {type:'group',label:'(b) Identify the element that has each property.', parts:[
          {id:'1bi', label:'(i) Its aqueous form is used as a test for C=C unsaturation.', marks:1, answer:'Br', accepted:['Br'], note:'Bromine water changes from orange to colourless with an alkene.'},
          {id:'1bii', label:'(ii) It produces a lilac colour in a flame test.', marks:1, answer:'K', accepted:['K'], note:'Potassium has a characteristic lilac flame colour.'},
          {id:'1biii', label:'(iii) Its molecules can displace bromine from an aqueous bromide.', marks:1, answer:'Cl (also F)', accepted:['Cl','F'], note:'Halogen reactivity decreases down Group VII. Chlorine and fluorine are more reactive than bromine.'}
        ]}
      ],
      teaching: `<svg viewBox="0 0 820 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Group VII displacement and proton number">
        <rect width="820" height="235" rx="18" fill="#f7fbf9"/>
        <text x="20" y="34" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#174a3b">Read the Periodic Table in two ways</text>
        <g fill="#fff" stroke="#c1d6cb" stroke-width="2"><rect x="28" y="62" width="168" height="98" rx="12"/><rect x="218" y="62" width="168" height="98" rx="12"/><rect x="411" y="62" width="380" height="98" rx="12"/></g>
        <g font-family="Arial,sans-serif" text-anchor="middle" fill="#174a3b"><text x="112" y="100" font-size="29" font-weight="700">11 → Na</text><text x="112" y="135" font-size="15">proton number</text><text x="302" y="100" font-size="29" font-weight="700">35 → Br</text><text x="302" y="135" font-size="15">electron number (atom)</text><text x="601" y="100" font-size="23" font-weight="700">F₂ &gt; Cl₂ &gt; Br₂ &gt; I₂</text><text x="601" y="135" font-size="15">halogen reactivity decreases ↓</text></g>
        <text x="410" y="201" text-anchor="middle" fill="#286e57" font-size="20" font-family="Arial,sans-serif" font-weight="700">Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂</text>
      </svg>`
    },
    {
      number: 2, topic: 'Chemical bonding and lattice structures', marks: 11,
      intro: 'Compare ionic, covalent and metallic bonding in sodium chloride, bromine, magnesium and silicon(IV) oxide. Complete the missing entries, then answer the explanation questions.',
      blocks: [
        {type:'bonding-table',label:'(a)(i) Complete the seven missing bonding-table entries.', parts:[
          {id:'2bond', label:'Bromine: strong bond', marks:1, answer:'covalent',accepted:['covalent','covalent bond','covalent bonding'],note:'The Br atoms in a Br₂ molecule share electrons, so the bond within the molecule is covalent.'},
          {id:'2brsym', label:'Bromine: particle symbol', marks:1, answer:'Br',accepted:['Br'],note:'The two attracted particles inside each Br₂ molecule are bromine atoms, Br.'},
          {id:'2brtype', label:'Bromine: type of attracted particle', marks:1, answer:'atoms',accepted:['atoms','atom'],note:'Covalent bonds hold atoms together.'},
          {id:'2mg', label:'Magnesium: strong bond', marks:1, answer:'metallic',accepted:['metallic','metallic bonding','metallic bond'],note:'Magnesium has metallic bonding between Mg²⁺ ions and delocalised electrons.'},
          {id:'2mgion', label:'Magnesium: symbol of positive particle', marks:1, answer:'Mg²⁺',accepted:['Mg2+','Mg²⁺'],note:'Each magnesium atom loses its two outer electrons to form Mg²⁺.'},
          {id:'2sisym', label:'Silicon(IV) oxide: symbols of bonded atoms', marks:1, answer:'Si and O',accepted:['Si and O','Si O','Si+O','Si,O','O and Si','Si/O'],note:'The giant covalent network has silicon atoms bonded to oxygen atoms.'},
          {id:'2sitype', label:'Silicon(IV) oxide: type of attracted particle', marks:1, answer:'atoms',accepted:['atoms','atom'],note:'Covalent bonds link atoms throughout the giant lattice.'}
        ]},
        {type:'group',label:'(a)(ii) A sample of bromine is heated until it boils.',parts:[
          {id:'2boil',label:'Name the weak attractions that are overcome between Br₂ molecules.',marks:1,answer:'intermolecular forces',accepted:['intermolecular forces','intermolecular attractions','intermolecular force'],note:'Boiling separates molecules but does not break the covalent Br–Br bonds within them.'}
        ]},
        {type:'group',label:'(b) Sodium chloride and silicon(IV) oxide both form giant structures.',parts:[
          {id:'2lattice',label:'(i) Describe the ionic arrangement in solid sodium chloride. Give two points.',marks:2,answer:'A regular repeating lattice of alternating Na⁺ and Cl⁻ ions (positive and negative ions).',manual:true,note:'Self-mark: 1 mark for a regular/repeating arrangement; 1 mark for alternating oppositely charged ions. Just saying “lattice” is not enough.'},
          {id:'2diamond',label:'(ii) Give one substance with a giant covalent structure and physical properties similar to silicon(IV) oxide.',marks:1,answer:'diamond',accepted:['diamond'],note:'Diamond is hard, has a very high melting point and (unlike graphite) does not conduct electricity.'}
        ]}
      ],
      teaching: `<svg viewBox="0 0 820 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ionic, covalent and metallic bonding">
        <rect width="820" height="250" rx="18" fill="#f7fbf9"/>
        <text x="410" y="30" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="20" fill="#174a3b">What is attracted to what?</text>
        <g fill="white" stroke="#c9ded3" stroke-width="2"><rect x="16" y="52" width="250" height="167" rx="14"/><rect x="285" y="52" width="250" height="167" rx="14"/><rect x="555" y="52" width="250" height="167" rx="14"/></g>
        <g font-family="Arial,sans-serif" fill="#174a3b" text-anchor="middle"><text x="141" y="79" font-size="19" font-weight="700">Ionic</text><text x="410" y="79" font-size="19" font-weight="700">Covalent</text><text x="680" y="79" font-size="19" font-weight="700">Metallic</text></g>
        <g font-family="Arial,sans-serif" font-size="20" text-anchor="middle" fill="#245f50"><text x="141" y="129">Na⁺  ↔  Cl⁻</text><text x="410" y="129">Br — Br</text><text x="680" y="129">Mg²⁺   e⁻   Mg²⁺</text></g>
        <g font-family="Arial,sans-serif" font-size="14" text-anchor="middle" fill="#61766c"><text x="141" y="172">opposite ion charges</text><text x="410" y="172">shared electron pair</text><text x="680" y="172">positive ions + free electrons</text><text x="141" y="192">giant ionic lattice</text><text x="410" y="192">atoms joined by bonds</text><text x="680" y="192">giant metallic lattice</text></g>
      </svg>`
    }
  ];

  paper4Bank.push(...[
  {
    "number": 3,
    "topic": "Soluble and insoluble salts",
    "marks": 15,
    "intro": "Prepare zinc sulfate by reacting excess solid zinc carbonate with dilute sulfuric acid. Then use solubility data and explain how to isolate an insoluble lead(II) salt.",
    "blocks": [
      {
        "type": "group",
        "label": "(a) Carbonates reacting with acid",
        "parts": [
          {
            "id": "3a",
            "label": "Finish the word or symbol equation ZnCO₃ + H₂SO₄ → ZnSO₄ + … + … [write both missing products]",
            "marks": 1,
            "answer": "water and carbon dioxide",
            "note": "Acid + carbonate → salt + water + CO₂. The two products are H₂O and CO₂.",
            "accepted": [
              "water and carbon dioxide",
              "h2o + co2",
              "h2o and co2",
              "co2+h2o",
              "carbon dioxide and water"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(b) Alternative zinc compound",
        "parts": [
          {
            "id": "3b",
            "label": "Name a different zinc compound that could make ZnSO₄ when reacting with dilute H₂SO₄.",
            "marks": 1,
            "answer": "zinc oxide (or zinc hydroxide)",
            "note": "Zinc oxide, hydroxide, sulfide or sulfite is suitable; zinc metal alone is not accepted for this part.",
            "accepted": [
              "zinc oxide",
              "zinc hydroxide",
              "zno",
              "zn(oh)2",
              "zinc sulfide",
              "zns",
              "zinc sulfite",
              "znso3"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(c) How do you know the reaction has finished?",
        "parts": [
          {
            "id": "3c",
            "label": "Excess zinc carbonate is still visible. State another observation that the reaction has stopped.",
            "marks": 1,
            "answer": "No more bubbles / effervescence",
            "note": "The carbon dioxide bubbles cease because the sulfuric acid has been consumed.",
            "accepted": [
              "no more bubbles",
              "no more fizzing",
              "no more effervescence",
              "bubbles stop",
              "fizzing stops",
              "no bubbles",
              "effervescence stops"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(d) Zinc sulfate solubility and evaporation",
        "parts": [
          {
            "id": "3di",
            "label": "At room temperature at most 60 g ZnSO₄ dissolves in 100 cm³ of water. What term describes the maximum-solute solution?",
            "marks": 1,
            "answer": "saturated",
            "note": "A saturated solution contains the maximum dissolved solute at that temperature.",
            "accepted": [
              "saturated",
              "saturated solution"
            ]
          },
          {
            "id": "3dii",
            "label": "Solution A contains 30 g ZnSO₄ in 200 cm³. At what solution volume (cm³) would the first ZnSO₄ crystals appear?",
            "marks": 1,
            "answer": "50",
            "note": "30 ÷ 60 × 100 = 50 cm³.",
            "accepted": [
              "50",
              "50 cm3",
              "50 cm³"
            ]
          },
          {
            "id": "3diii",
            "label": "Evaporate solution A until 20 cm³ of liquid remains. Find the mass of zinc sulfate associated with this final stage (in g).",
            "marks": 1,
            "answer": "12 g dissolved (or 18 g crystallised)",
            "note": "The official mark scheme accepts either 12 g (dissolved in 20 cm³) or 18 g (crystallised from the original 30 g), because the paper wording is ambiguous.",
            "accepted": [
              "12",
              "12g",
              "12 g",
              "18",
              "18g",
              "18 g"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(e) Lead(II) sulfate by precipitation",
        "parts": [
          {
            "id": "3ei1",
            "label": "Name a soluble lead(II) salt to use.",
            "marks": 1,
            "answer": "lead(II) nitrate",
            "note": "Lead(II) nitrate is soluble in water. Lead(II) ethanoate is another acceptable option.",
            "accepted": [
              "lead(ii) nitrate",
              "lead nitrate",
              "pb(no3)2",
              "lead(ii) ethanoate",
              "lead ethanoate"
            ]
          },
          {
            "id": "3ei2",
            "label": "Name a soluble sulfate salt to mix with it.",
            "marks": 1,
            "answer": "sodium sulfate",
            "note": "A soluble group I or ammonium sulfate works, e.g., Na₂SO₄ or K₂SO₄.",
            "accepted": [
              "sodium sulfate",
              "na2so4",
              "potassium sulfate",
              "k2so4",
              "ammonium sulfate",
              "(nh4)2so4",
              "magnesium sulfate",
              "mgso4",
              "copper sulfate",
              "cuso4"
            ]
          },
          {
            "id": "3eii",
            "label": "What preparation technique forms PbSO₄(s) from two solutions?",
            "marks": 1,
            "answer": "precipitation",
            "note": "An insoluble solid forms immediately when suitable ionic solutions are mixed.",
            "accepted": [
              "precipitation",
              "precipitation reaction"
            ]
          },
          {
            "id": "3eiii",
            "label": "Explain the three steps used to obtain clean, dry PbSO₄ from the mixture.",
            "marks": 3,
            "answer": "1. Filter off the solid residue. 2. Wash the solid residue using distilled water. 3. Dry the residue between filter papers or somewhere warm.",
            "note": "Self-mark one point for each step, in the correct order. Do not crystallise the filtrate: the insoluble product is already the residue.",
            "manual": true
          },
          {
            "id": "3eiv",
            "label": "Write the ionic precipitation equation with state symbols.",
            "marks": 2,
            "answer": "Pb²⁺(aq) + SO₄²⁻(aq) → PbSO₄(s)",
            "note": "Self-mark 1 mark for the correct ionic equation, 1 mark for correct state symbols.",
            "manual": true
          },
          {
            "id": "3ev",
            "label": "Give the name of a different insoluble sulfate.",
            "marks": 1,
            "answer": "barium sulfate (or calcium sulfate)",
            "note": "Barium sulfate, calcium sulfate or silver sulfate are acceptable.",
            "accepted": [
              "barium sulfate",
              "baso4",
              "calcium sulfate",
              "caso4",
              "silver sulfate",
              "ag2so4"
            ]
          }
        ]
      }
    ],
    "teaching": "<svg viewBox=\"0 0 870 320\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Solubility and precipitation teaching diagram\">\n <defs><marker id=\"a\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\"><path d=\"M0 0 L8 4 L0 8Z\" fill=\"#2e7863\"/></marker></defs>\n <g font-family=\"Arial,sans-serif\" fill=\"#173f34\">\n <text x=\"25\" y=\"29\" font-size=\"23\" font-weight=\"700\">Crystallisation: volume needed at saturation</text>\n <rect x=\"28\" y=\"58\" width=\"315\" height=\"196\" rx=\"12\" fill=\"#f8fbf9\" stroke=\"#9ebbb0\"/>\n <text x=\"186\" y=\"90\" text-anchor=\"middle\" font-size=\"17\">30 g dissolved ZnSO₄</text>\n <text x=\"186\" y=\"121\" text-anchor=\"middle\" font-size=\"17\">200 cm³ initially</text>\n <line x1=\"83\" y1=\"201\" x2=\"287\" y2=\"201\" stroke=\"#9bccc0\" stroke-width=\"9\" stroke-linecap=\"round\"/>\n <text x=\"186\" y=\"178\" text-anchor=\"middle\" font-size=\"16\">Solubility: 60 g / 100 cm³</text>\n <text x=\"186\" y=\"235\" text-anchor=\"middle\" font-size=\"20\" font-weight=\"700\">30 ÷ 60 × 100 = 50 cm³</text>\n <path d=\"M360 154 H410\" stroke=\"#2e7863\" stroke-width=\"4\" marker-end=\"url(#a)\"/>\n <rect x=\"427\" y=\"58\" width=\"410\" height=\"196\" rx=\"12\" fill=\"#f8fbf9\" stroke=\"#9ebbb0\"/>\n <text x=\"632\" y=\"88\" text-anchor=\"middle\" font-size=\"20\" font-weight=\"700\">When 20 cm³ remains</text>\n <text x=\"632\" y=\"125\" text-anchor=\"middle\" font-size=\"17\">Dissolved: 60 × 20/100 = 12 g</text>\n <text x=\"632\" y=\"163\" text-anchor=\"middle\" font-size=\"17\">Crystallised from 30 g: 30 − 12 = 18 g</text>\n <text x=\"632\" y=\"216\" text-anchor=\"middle\" font-size=\"16\" fill=\"#b06027\">Original mark scheme accepts 12 g or 18 g.</text>\n <text x=\"435\" y=\"292\" font-size=\"18\" font-weight=\"700\">For PbSO₄: filter → wash residue → dry.</text>\n </g></svg>"
  },
  {
    "number": 4,
    "topic": "Transition elements and chemical equilibrium",
    "marks": 13,
    "intro": "Use properties of chromium, copper and nickel, then investigate the equilibrium between yellow chromate(VI) ions and orange dichromate(VI) ions.",
    "blocks": [
      {
        "type": "group",
        "label": "(a) Physical properties of transition elements",
        "parts": [
          {
            "id": "4a",
            "label": "Give two physical properties of transition elements that contrast with Group I metals.",
            "marks": 2,
            "answer": "Higher density, higher melting point, harder or stronger.",
            "note": "Self-mark any two distinct physical properties. Do not use coloured compounds, catalysis or conductivity for this specific question.",
            "manual": true
          }
        ]
      },
      {
        "type": "group",
        "label": "(b) Writing formulae",
        "parts": [
          {
            "id": "4bi",
            "label": "Formula of copper(I) oxide",
            "marks": 1,
            "answer": "Cu₂O",
            "note": "Cu⁺ and O²⁻ must balance to give Cu₂O.",
            "accepted": [
              "Cu2O",
              "Cu₂O"
            ]
          },
          {
            "id": "4bii",
            "label": "Formula of nickel(II) nitrate",
            "marks": 1,
            "answer": "Ni(NO₃)₂",
            "note": "Ni²⁺ requires two nitrate anions, NO₃⁻.",
            "accepted": [
              "Ni(NO3)2",
              "Ni(NO₃)₂"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(c) Dynamic equilibrium: 2H⁺ + 2CrO₄²⁻ ⇌ Cr₂O₇²⁻ + H₂O",
        "parts": [
          {
            "id": "4ci",
            "label": "Why is this equilibrium not a redox reaction?",
            "marks": 1,
            "answer": "Chromium keeps the same oxidation state (+6) on both sides.",
            "note": "The oxidation numbers do not change.",
            "accepted": [
              "no change in oxidation state",
              "no change in oxidation number",
              "oxidation state unchanged",
              "oxidation number unchanged",
              "no oxidation number changes"
            ]
          },
          {
            "id": "4cii1",
            "label": "Compare the rates of the forward and reverse reactions at equilibrium.",
            "marks": 1,
            "answer": "equal",
            "note": "The forward rate equals the reverse rate at dynamic equilibrium.",
            "accepted": [
              "equal",
              "same",
              "the rates are equal",
              "the rates are the same"
            ]
          },
          {
            "id": "4cii2",
            "label": "How do the concentrations change once equilibrium is established?",
            "marks": 1,
            "answer": "remain constant",
            "note": "At equilibrium, the concentrations remain constant; they are not necessarily equal to each other.",
            "accepted": [
              "constant",
              "remain constant",
              "no change",
              "unchanged",
              "they stay constant",
              "stay constant"
            ]
          },
          {
            "id": "4ciii",
            "label": "Why does raising pressure not shift this equilibrium?",
            "marks": 1,
            "answer": "No gas is involved.",
            "note": "Pressure does not move an equilibrium involving only aqueous ions and water.",
            "accepted": [
              "no gases",
              "no gases present",
              "there are no gases",
              "no gas involved",
              "no gaseous reactants",
              "only liquids and aqueous ions"
            ]
          },
          {
            "id": "4civ",
            "label": "Explain why adding alkali shifts the equilibrium left.",
            "marks": 2,
            "answer": "Hydroxide ions neutralise H⁺ ions, decreasing the H⁺ concentration. The equilibrium shifts left to replace them.",
            "note": "Self-mark one point for OH⁻ reacting with H⁺, another for the decrease in H⁺ concentration / resulting left shift.",
            "manual": true
          }
        ]
      },
      {
        "type": "group",
        "label": "(d) Common alloys",
        "parts": [
          {
            "id": "4di",
            "label": "What is the alloy of copper and zinc?",
            "marks": 1,
            "answer": "brass",
            "note": "Brass contains copper and zinc.",
            "accepted": [
              "brass"
            ]
          },
          {
            "id": "4dii1",
            "label": "Name the steel containing iron, chromium and nickel.",
            "marks": 1,
            "answer": "stainless steel",
            "note": "Chromium and nickel produce stainless steel.",
            "accepted": [
              "stainless steel",
              "stainless"
            ]
          },
          {
            "id": "4dii2",
            "label": "Name the non-metal added to this steel.",
            "marks": 1,
            "answer": "carbon",
            "note": "Steel contains carbon.",
            "accepted": [
              "carbon",
              "c"
            ]
          }
        ]
      }
    ],
    "teaching": "<svg viewBox=\"0 0 870 310\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Chromate dichromate equilibrium\">\n<defs><marker id=\"a\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\"><path d=\"M0 0 L8 4 L0 8Z\" fill=\"#316e5a\"/></marker></defs>\n<g font-family=\"Arial,sans-serif\" text-anchor=\"middle\">\n<text x=\"435\" y=\"34\" font-size=\"23\" font-weight=\"700\" fill=\"#173f34\">Changing chromate–dichromate equilibrium</text>\n<rect x=\"35\" y=\"75\" width=\"295\" height=\"145\" rx=\"14\" fill=\"#fff5df\" stroke=\"#dfb15b\" stroke-width=\"2\"/>\n<text x=\"183\" y=\"122\" font-size=\"24\" font-weight=\"700\" fill=\"#82541a\">2CrO₄²⁻</text>\n<text x=\"183\" y=\"158\" font-size=\"19\" fill=\"#82541a\">yellow chromate</text>\n<rect x=\"545\" y=\"75\" width=\"290\" height=\"145\" rx=\"14\" fill=\"#ffe6d8\" stroke=\"#e89b73\" stroke-width=\"2\"/>\n<text x=\"690\" y=\"122\" font-size=\"24\" font-weight=\"700\" fill=\"#8b3c1c\">Cr₂O₇²⁻</text>\n<text x=\"690\" y=\"158\" font-size=\"19\" fill=\"#8b3c1c\">orange dichromate</text>\n<path d=\"M341 123 H528\" fill=\"none\" stroke=\"#316e5a\" stroke-width=\"4\" marker-end=\"url(#a)\"/>\n<path d=\"M529 162 H342\" fill=\"none\" stroke=\"#316e5a\" stroke-width=\"4\" marker-end=\"url(#a)\"/>\n<text x=\"435\" y=\"102\" font-size=\"17\" fill=\"#365d4e\">Add H⁺</text>\n<text x=\"435\" y=\"191\" font-size=\"17\" fill=\"#365d4e\">Add OH⁻</text>\n<text x=\"435\" y=\"260\" font-size=\"17\" fill=\"#173f34\">2H⁺ + 2CrO₄²⁻ ⇌ Cr₂O₇²⁻ + H₂O</text>\n<text x=\"435\" y=\"289\" font-size=\"15\" fill=\"#4c7563\">OH⁻ neutralises H⁺ → equilibrium shifts towards yellow chromate.</text>\n</g></svg>"
  },
  {
    "number": 5,
    "topic": "Ammonia, energetics and nitrogen trifluoride",
    "marks": 21,
    "intro": "Explore the Haber process, metal-ion tests using ammonia, and the exothermic reaction NH₃(g) + 3F₂(g) ⇌ NF₃(g) + 3HF(g), ΔH = −870 kJ/mol.",
    "blocks": [
      {
        "type": "group",
        "label": "(a) Industrial manufacture of ammonia",
        "parts": [
          {
            "id": "5ai1",
            "label": "State an industrial source of hydrogen for the Haber process.",
            "marks": 1,
            "answer": "methane / natural gas",
            "note": "Methane (from natural gas) is a common industrial hydrogen source; water by electrolysis is also accepted.",
            "accepted": [
              "methane",
              "natural gas",
              "water",
              "steam",
              "electrolysis of water",
              "alkanes"
            ]
          },
          {
            "id": "5ai2",
            "label": "State where industrial nitrogen is obtained.",
            "marks": 1,
            "answer": "air",
            "note": "Nitrogen is separated from air.",
            "accepted": [
              "air",
              "the air",
              "atmosphere",
              "liquid air"
            ]
          },
          {
            "id": "5aii",
            "label": "Give the balanced reversible symbol equation for the Haber process.",
            "marks": 2,
            "answer": "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)",
            "note": "Self-mark 1 mark for the correct species, 1 for balancing. State symbols are optional here.",
            "manual": true
          },
          {
            "id": "5aiii",
            "label": "Give the normal Haber-process pressure in kPa.",
            "marks": 1,
            "answer": "20 000",
            "note": "Around 200 atm ≈ 20 000 kPa. The mark scheme accepts 15 000–25 000 kPa.",
            "accepted": [
              "20000",
              "20,000",
              "20000kpa",
              "20 000"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(b) Using aqueous NH₃ as a test reagent",
        "parts": [
          {
            "id": "5bi1",
            "label": "Colour of the precipitate formed when NH₃(aq) is added to Cr³⁺(aq).",
            "marks": 1,
            "answer": "green",
            "note": "Cr(OH)₃ is a green / grey-green precipitate.",
            "accepted": [
              "green",
              "grey-green",
              "gray-green"
            ]
          },
          {
            "id": "5bi2",
            "label": "Name the chromium compound in this precipitate.",
            "marks": 1,
            "answer": "chromium(III) hydroxide",
            "note": "The green solid is Cr(OH)₃.",
            "accepted": [
              "chromium(iii) hydroxide",
              "chromium hydroxide",
              "cr(oh)3"
            ]
          },
          {
            "id": "5bii",
            "label": "Explain: a little ammonia added to Zn²⁺ solution gives a white solid, but a little Zn²⁺ solution added to excess ammonia gives no solid.",
            "marks": 2,
            "answer": "With limited NH₃, Zn²⁺ forms solid Zn(OH)₂. With NH₃ in excess, this zinc hydroxide dissolves / soluble ammine complexes form.",
            "note": "Self-mark a point for formation of Zn(OH)₂ when the ammonia is limited and a point for its solubility in excess NH₃.",
            "manual": true
          }
        ]
      },
      {
        "type": "group",
        "label": "(c) Bond energies and reaction profiles for NH₃ + 3F₂ ⇌ NF₃ + 3HF",
        "parts": [
          {
            "id": "5ci1",
            "label": "What does the sign of ΔH = −870 kJ/mol show?",
            "marks": 1,
            "answer": "Exothermic (negative enthalpy change)",
            "note": "A negative enthalpy change indicates an exothermic reaction.",
            "accepted": [
              "exothermic",
              "negative enthalpy change",
              "negative enthalpy",
              "releases heat"
            ]
          },
          {
            "id": "5ci2",
            "label": "What feature of the equation shows that the reaction is reversible?",
            "marks": 1,
            "answer": "the double arrow (⇌)",
            "note": "The equilibrium arrow indicates a reaction in both directions.",
            "accepted": [
              "double arrow",
              "reversible arrow",
              "equilibrium arrow",
              "two arrows",
              "⇌"
            ]
          },
          {
            "id": "5cii",
            "label": "Describe how to complete an exothermic energy profile, labelling reactants, products, Eₐ and ΔH.",
            "marks": 3,
            "answer": "Place NH₃ + 3F₂ on the higher starting energy line; NF₃ + 3HF on the lower end line; Eₐ is an upward arrow to the hump, and ΔH is a downward arrow from reactants to products.",
            "note": "Self-mark: 1 for correct reactant/product labels, 1 for upward Eₐ from reactants to peak, and 1 for downward ΔH from reactants to products.",
            "manual": true
          },
          {
            "id": "5ciii1",
            "label": "Using N–H = 390, F–F = 150, N–F = 270 kJ/mol: energy to break all bonds in the reactants (kJ).",
            "marks": 1,
            "answer": "1620",
            "note": "3 × 390 + 3 × 150 = 1620 kJ.",
            "accepted": [
              "1620",
              "1620 kj"
            ]
          },
          {
            "id": "5ciii2",
            "label": "Total energy released by the new bonds (kJ), given ΔH = −870 kJ/mol.",
            "marks": 1,
            "answer": "2490",
            "note": "Total formation energy = bond-breaking energy + 870 = 2490 kJ.",
            "accepted": [
              "2490",
              "2490 kj"
            ]
          },
          {
            "id": "5ciii3",
            "label": "Energy released forming the three H–F bonds (kJ).",
            "marks": 1,
            "answer": "1680",
            "note": "2490 − 3 × 270 = 1680 kJ.",
            "accepted": [
              "1680",
              "1680 kj"
            ]
          },
          {
            "id": "5ciii4",
            "label": "Energy for one H–F bond (kJ/mol).",
            "marks": 1,
            "answer": "560",
            "note": "1680 ÷ 3 = 560 kJ/mol.",
            "accepted": [
              "560",
              "560kj/mol",
              "560 kj/mol"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(d) Dot-and-cross formula of NF₃",
        "parts": [
          {
            "id": "5d",
            "label": "Describe or sketch the outer-shell dot-and-cross diagram for NF₃. Include bonding pairs and lone pairs.",
            "marks": 3,
            "answer": "Central N has three single N–F shared electron pairs and one lone pair; each F has three lone pairs. Draw one dot and one cross in each N–F bond.",
            "note": "Self-mark: 1 for all three mixed dot/cross shared pairs; 1 for one lone pair (2 e⁻) on N; 1 for three lone pairs (6 e⁻) on each F.",
            "manual": true
          }
        ]
      }
    ],
    "teaching": "<svg viewBox=\"0 0 870 395\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Exothermic reaction energy profile and nitrogen trifluoride bonding\">\n<defs><marker id=\"arrow\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0 L7 3.5 L0 7Z\" fill=\"#306d5a\"/></marker></defs>\n<g font-family=\"Arial,sans-serif\" fill=\"#193f35\">\n<text x=\"28\" y=\"27\" font-size=\"23\" font-weight=\"700\">Energy profile — exothermic forward reaction</text>\n<line x1=\"78\" y1=\"316\" x2=\"493\" y2=\"316\" stroke=\"#273c34\" stroke-width=\"2.3\"/>\n<line x1=\"78\" y1=\"316\" x2=\"78\" y2=\"64\" stroke=\"#273c34\" stroke-width=\"2.3\"/>\n<text x=\"28\" y=\"70\" font-size=\"16\">energy</text>\n<text x=\"275\" y=\"346\" text-anchor=\"middle\" font-size=\"16\">reaction progress</text>\n<path d=\"M80 167 L155 167 C210 167 215 67 268 67 C314 67 333 274 384 274 L490 274\" fill=\"none\" stroke=\"#2e7863\" stroke-width=\"4\"/>\n<text x=\"92\" y=\"150\" font-size=\"15\">NH₃ + 3F₂</text>\n<text x=\"388\" y=\"258\" font-size=\"15\">NF₃ + 3HF</text>\n<line x1=\"292\" y1=\"167\" x2=\"292\" y2=\"71\" stroke=\"#306d5a\" stroke-width=\"2.7\" marker-end=\"url(#arrow)\"/>\n<text x=\"312\" y=\"123\" font-size=\"18\">Eₐ</text>\n<line x1=\"365\" y1=\"170\" x2=\"365\" y2=\"272\" stroke=\"#306d5a\" stroke-width=\"2.7\" marker-end=\"url(#arrow)\"/>\n<text x=\"387\" y=\"214\" font-size=\"17\">ΔH = −870</text>\n<text x=\"563\" y=\"27\" font-size=\"21\" font-weight=\"700\">NF₃ dot-and-cross</text>\n<g fill=\"#fff\" stroke=\"#93bba8\"><circle cx=\"665\" cy=\"184\" r=\"42\" stroke-width=\"2\"/><circle cx=\"665\" cy=\"92\" r=\"33\"/><circle cx=\"580\" cy=\"218\" r=\"33\"/><circle cx=\"750\" cy=\"218\" r=\"33\"/></g>\n<g fill=\"#193f35\" font-size=\"28\" text-anchor=\"middle\"><text x=\"665\" y=\"195\">N</text><text x=\"665\" y=\"100\">F</text><text x=\"580\" y=\"228\">F</text><text x=\"750\" y=\"228\">F</text></g>\n<g font-size=\"19\" fill=\"#2b7660\"><text x=\"648\" y=\"134\">•×</text><text x=\"608\" y=\"201\">•×</text><text x=\"706\" y=\"201\">×•</text><text x=\"680\" y=\"158\">••</text><text x=\"625\" y=\"80\">××</text><text x=\"695\" y=\"80\">××</text><text x=\"665\" y=\"62\">××</text><text x=\"551\" y=\"182\">××</text><text x=\"551\" y=\"252\">××</text><text x=\"607\" y=\"253\">××</text><text x=\"728\" y=\"182\">××</text><text x=\"728\" y=\"253\">××</text><text x=\"773\" y=\"210\">××</text></g>\n<text x=\"578\" y=\"319\" font-size=\"16\">One lone pair on N;</text>\n<text x=\"578\" y=\"344\" font-size=\"16\">three on each F.</text>\n</g></svg>"
  },
  {
    "number": 6,
    "topic": "Alcohols, isomerism, oxidation and esters",
    "marks": 14,
    "intro": "Alcohols A–D have formulae A: CH₃OH, B: CH₃CH₂OH, C: CH₃CH₂CH₂OH and D: CH₃CH(OH)CH₃. Answer questions about their names, reactions and properties.",
    "blocks": [
      {
        "type": "group",
        "label": "(a) Homologous series",
        "parts": [
          {
            "id": "6a",
            "label": "Why do different alcohols have similar chemical reactions?",
            "marks": 1,
            "answer": "They all have the same –OH functional group.",
            "note": "Members of a homologous series share the same functional group.",
            "accepted": [
              "same functional group",
              "same oh group",
              "hydroxyl group",
              "all contain hydroxyl group",
              "they all have an oh group"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(b) Interpreting the alcohol structures",
        "parts": [
          {
            "id": "6bi",
            "label": "How many electrons are in one methanol molecule CH₃OH?",
            "marks": 1,
            "answer": "18",
            "note": "Carbon has 6 electrons, oxygen 8, and four hydrogens contribute 4: total 18.",
            "accepted": [
              "18"
            ]
          },
          {
            "id": "6bii",
            "label": "Write the molecular formula of ethanol.",
            "marks": 1,
            "answer": "C₂H₆O",
            "note": "Count atoms in CH₃CH₂OH.",
            "accepted": [
              "C2H6O",
              "C₂H₆O"
            ]
          },
          {
            "id": "6biii",
            "label": "Give the systematic name of C: CH₃CH₂CH₂OH.",
            "marks": 1,
            "answer": "propan-1-ol",
            "note": "The OH group is bonded to carbon 1.",
            "accepted": [
              "propan-1-ol",
              "1-propanol"
            ]
          },
          {
            "id": "6biv",
            "label": "Give the systematic name of D: CH₃CH(OH)CH₃.",
            "marks": 1,
            "answer": "propan-2-ol",
            "note": "The OH group is on carbon 2.",
            "accepted": [
              "propan-2-ol",
              "2-propanol"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(c) Structural isomerism",
        "parts": [
          {
            "id": "6c",
            "label": "Why is the shorthand C₃H₇OH not sufficient to identify alcohol C unambiguously?",
            "marks": 1,
            "answer": "The OH group can be on carbon 1 or carbon 2: propan-1-ol and propan-2-ol are structural isomers.",
            "note": "The shorthand does not show which carbon bears the OH group.",
            "manual": true
          }
        ]
      },
      {
        "type": "group",
        "label": "(d) Complete combustion of ethanol",
        "parts": [
          {
            "id": "6d",
            "label": "Give the balanced symbol equation for complete combustion of C₂H₅OH.",
            "marks": 2,
            "answer": "C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O",
            "note": "Self-mark 1 for the only products being CO₂ and H₂O, 1 for correct balance.",
            "manual": true
          }
        ]
      },
      {
        "type": "group",
        "label": "(e) Oxidising ethanol",
        "parts": [
          {
            "id": "6ei",
            "label": "Name an acidified aqueous reagent that oxidises ethanol on heating.",
            "marks": 1,
            "answer": "potassium manganate(VII)",
            "note": "Acidified potassium manganate(VII) or potassium dichromate(VI) is suitable.",
            "accepted": [
              "potassium manganate(vii)",
              "potassium permanganate",
              "potassium dichromate(vi)",
              "sodium dichromate(vi)",
              "kmno4",
              "k2cr2o7",
              "na2cr2o7"
            ]
          },
          {
            "id": "6eii",
            "label": "Name the organic product of oxidising ethanol in this way.",
            "marks": 1,
            "answer": "ethanoic acid",
            "note": "Ethanoic acid (also ethanal accepted in the mark scheme).",
            "accepted": [
              "ethanoic acid",
              "acetic acid",
              "ethanal"
            ]
          },
          {
            "id": "6eiii",
            "label": "Name the food product made by bacterial oxidation of ethanol.",
            "marks": 1,
            "answer": "vinegar",
            "note": "Bacterial oxidation makes ethanoic acid in vinegar.",
            "accepted": [
              "vinegar"
            ]
          }
        ]
      },
      {
        "type": "group",
        "label": "(f) Forming an ester from D and ethanoic acid",
        "parts": [
          {
            "id": "6fi",
            "label": "Give or draw the displayed ester product from propan-2-ol and ethanoic acid.",
            "marks": 2,
            "answer": "CH₃–C(=O)–O–CH(CH₃)₂ (propan-2-yl ethanoate)",
            "note": "Self-mark 1 for a complete ester linkage –C(=O)–O– and 1 for correct attachment of CH₃ and the propan-2-yl group. The published mark scheme specifically requires a displayed formula; a condensed formula alone is revision guidance rather than the exact exam response.",
            "manual": true
          },
          {
            "id": "6fii",
            "label": "Name the small molecule produced alongside the ester.",
            "marks": 1,
            "answer": "water",
            "note": "An ester forms by condensation with water as the second product.",
            "accepted": [
              "water",
              "h2o"
            ]
          }
        ]
      }
    ],
    "teaching": "<svg viewBox=\"0 0 870 290\" xmlns=\"http://www.w3.org/2000/svg\" role=\"img\" aria-label=\"Alcohol structural isomerism and esterification\">\n<defs><marker id=\"a\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\"><path d=\"M0 0 L8 4 L0 8Z\" fill=\"#2d7862\"/></marker></defs>\n<g font-family=\"Arial,sans-serif\" fill=\"#1b4035\">\n<text x=\"26\" y=\"30\" font-size=\"23\" font-weight=\"700\">Esterification: propan-2-ol + ethanoic acid</text>\n<text x=\"52\" y=\"94\" font-size=\"24\">CH₃CH(OH)CH₃</text>\n<text x=\"272\" y=\"94\" font-size=\"24\">+</text><text x=\"302\" y=\"94\" font-size=\"24\">CH₃COOH</text>\n<path d=\"M465 85 L545 85\" stroke=\"#2d7862\" stroke-width=\"3.5\" marker-end=\"url(#a)\"/>\n<text x=\"570\" y=\"94\" font-size=\"25\" font-weight=\"700\">CH₃COOCH(CH₃)₂</text>\n<text x=\"422\" y=\"144\" font-size=\"17\" text-anchor=\"middle\">ester + water</text>\n<line x1=\"106\" y1=\"191\" x2=\"764\" y2=\"191\" stroke=\"#b6d2c5\"/>\n<text x=\"50\" y=\"229\" font-size=\"22\">Ester link:</text>\n<text x=\"164\" y=\"229\" font-size=\"30\" font-weight=\"700\" fill=\"#2b7960\">–C(=O)–O–</text>\n<text x=\"50\" y=\"268\" font-size=\"18\">Propan-1-ol and propan-2-ol have the same formula (C₃H₈O), but different structures.</text>\n</g></svg>"
  }
]);
  const paper42Bank = paper4Bank;
  const paper41Bank = window.CHEMISTRY_PAPER41_BANK || [];
  const paper43Bank = window.CHEMISTRY_PAPER43_BANK || [];
  const paper42fmBank = window.CHEMISTRY_PAPER42_FM_BANK || [];
  const paper42fm25Bank = window.CHEMISTRY_PAPER42_FM25_BANK || [];
  const paper41on25Bank = window.CHEMISTRY_PAPER41_ON25_BANK || [];
  const paper41on24Bank = window.CHEMISTRY_PAPER41_ON24_BANK || [];
  const paper42on25Bank = window.CHEMISTRY_PAPER42_ON25_BANK || [];
  const paper43on25Bank = window.CHEMISTRY_PAPER43_ON25_BANK || [];
  const paper41mj25Bank = window.CHEMISTRY_PAPER41_MJ25_BANK || [];
  const paper42mj25Bank = window.CHEMISTRY_PAPER42_MJ25_BANK || [];
  const paper43mj25Bank = window.CHEMISTRY_PAPER43_MJ25_BANK || [];
  const extraBanks = window.CHEMISTRY_PAPER4_ADDITIONS || {};
  // Assign exact Fifth Edition chapter tags to all Paper 4 question banks.
  const chapterBanks = {paper41:paper41Bank,paper42:paper42Bank,paper43:paper43Bank,
    paper42fm:paper42fmBank,paper42fm25:paper42fm25Bank,paper41on24:paper41on24Bank,paper41on25:paper41on25Bank,paper42on25:paper42on25Bank,
    paper43on25:paper43on25Bank,paper41mj25:paper41mj25Bank,
    paper42mj25:paper42mj25Bank,paper43mj25:paper43mj25Bank, ...extraBanks};
  Object.entries(chapterBanks).forEach(([key, bank]) => {
    const mapping = window.CHEMISTRY_P4_CHAPTER_IDS?.[key];
    if (!mapping || mapping.length !== bank.length) throw new Error('Paper 4 chapter mapping mismatch: '+key);
    bank.forEach((question,i) => {
      question.chapterIds = mapping[i].slice();
      question.chapterId = mapping[i][0];
      const ch = window.CHEMISTRY_CHAPTERS[question.chapterId-1];
      question.chapter = `Chapter ${ch.id} · ${ch.title}`;
    });
  });
  window.CHEMISTRY_PAPER4_META = [
    ...paper41Bank.map(q=>({paper:'paper41',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper42Bank.map(q=>({paper:'paper42',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper43Bank.map(q=>({paper:'paper43',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper42fmBank.map(q=>({paper:'paper42fm',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper42fm25Bank.map(q=>({paper:'paper42fm25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper41on24Bank.map(q=>({paper:'paper41on24',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper41on25Bank.map(q=>({paper:'paper41on25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper42on25Bank.map(q=>({paper:'paper42on25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper43on25Bank.map(q=>({paper:'paper43on25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper41mj25Bank.map(q=>({paper:'paper41mj25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper42mj25Bank.map(q=>({paper:'paper42mj25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds})),
    ...paper43mj25Bank.map(q=>({paper:'paper43mj25',topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds}))
  ];
  window.CHEMISTRY_PAPER4_META.push(...Object.entries(extraBanks).flatMap(([paper,bank])=>bank.map(q=>({paper,topic:q.topic,chapter:q.chapter,chapterId:q.chapterId,chapterIds:q.chapterIds}))));
  const paper42SourceNote = 'Practice prompts are adapted from the original Paper 42. <a target="_blank" rel="noopener noreferrer" href="https://www.scribd.com/document/1078434531/0620-s26-qp-42">View original question paper</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.papersdaddy.com/cambridge/igcse/chemistry-0620/2026-may-june/0620_s26_ms_42.pdf">View mark scheme</a>';
  const stateForBank = {
    paper41: paper41Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper42: paper42Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper43: paper43Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper42fm: paper42fmBank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper42fm25: paper42fm25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper41on24: paper41on24Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper41on25: paper41on25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper42on25: paper42on25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper43on25: paper43on25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper41mj25: paper41mj25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper42mj25: paper42mj25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}})),
    paper43mj25: paper43mj25Bank.map(() => ({values:{},checked:false,checkedParts:{},awards:{}}))
  };
  const positionForBank = {paper41:0,paper42:0,paper43:0,paper42fm:0,paper42fm25:0,paper41on24:0,paper41on25:0,paper42on25:0,paper43on25:0,paper41mj25:0,paper42mj25:0,paper43mj25:0};
  Object.entries(extraBanks).forEach(([paper,bank])=>{
    stateForBank[paper]=bank.map(()=>({values:{},checked:false,checkedParts:{},awards:{}}));
    positionForBank[paper]=0;
  });
  // Local browser autosave: one small record per main question so answer fields,
  // marking decisions and checks survive navigation and page reloads.
  const P4_STORE_PREFIX='dr-king-wunna-0620-paper4-answer-v1-';
  const pendingSaves=new Map();
  let p4StorageOK=false;
  try {const test=P4_STORE_PREFIX+'probe';localStorage.setItem(test,'1');localStorage.removeItem(test);p4StorageOK=true;}catch(_){}
  let p4StorageMessage=p4StorageOK?'Autosave on · this browser':'Browser storage unavailable';
  function p4StorageStatus(message) {
    p4StorageMessage=message;
    const node=document.getElementById('paper4-save-status');
    if(node)node.textContent=message;
  }
  function p4StoreKey(paper,index){return P4_STORE_PREFIX+paper+'-q'+bankFor(paper)[index].number;}
  for(const [paper,states] of Object.entries(stateForBank)){
    states.forEach((state,index)=>{
      if(!p4StorageOK)return;
      try{
        const raw=localStorage.getItem(P4_STORE_PREFIX+paper+'-q'+bankFor(paper)[index].number);
        if(!raw)return;
        const saved=JSON.parse(raw);
        if(!saved || typeof saved!=='object')return;
        if(saved.values && typeof saved.values==='object'){
          for(const [key,value] of Object.entries(saved.values))if(typeof value==='string')state.values[key]=value;
        }
        if(saved.checkedParts && typeof saved.checkedParts==='object'){
          for(const [key,value] of Object.entries(saved.checkedParts))if(value===true)state.checkedParts[key]=true;
        }
        if(saved.awards && typeof saved.awards==='object'){
          for(const [key,value] of Object.entries(saved.awards))if(Number.isFinite(value))state.awards[key]=value;
        }
        state.checked=saved.checked===true;
      }catch(_) { /* Do not let a damaged saved item break the quiz. */ }
    });
  }
  function savePaper4(paper,index,immediate=false){
    const key=p4StoreKey(paper,index);
    if(!p4StorageOK){p4StorageStatus('Browser storage unavailable · not saved');return;}
    if(pendingSaves.has(key))clearTimeout(pendingSaves.get(key));
    const commit=()=>{
      pendingSaves.delete(key);
      try{
        const state=stateForBank[paper][index];
        localStorage.setItem(key,JSON.stringify({values:state.values,checked:state.checked,
          checkedParts:state.checkedParts,awards:state.awards}));
        p4StorageStatus('✓ Saved in this browser');
      }catch(_) {p4StorageStatus('Not saved · storage blocked or full');}
    };
    if(immediate)commit();else{
      p4StorageStatus('Saving…');
      pendingSaves.set(key,setTimeout(commit,350));
    }
  }
  function flushPaper4(){
    for(const [key,timer] of pendingSaves){
      clearTimeout(timer);
      pendingSaves.delete(key);
      const paperAndQ=key.slice(P4_STORE_PREFIX.length);
      const marker=paperAndQ.lastIndexOf('-q');
      const paper=paperAndQ.slice(0,marker);
      const number=Number(paperAndQ.slice(marker+2));
      const index=bankFor(paper).findIndex(q=>q.number===number);
      if(index>=0)savePaper4(paper,index,true);
    }
  }
  window.addEventListener('pagehide',flushPaper4);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flushPaper4();});
  let activePaper = 'paper42';
  const $ = (id) => document.getElementById(id);
  const paperSelect = $('paper-select');
  const p2 = $('quiz-layout');
  const p4 = $('paper4-workspace');
  const topic = document.querySelector('.topbar .topic');
  if(!paperSelect || !p2 || !p4) return;
  let p4States = stateForBank.paper42;
  let current = 0;
  // Filtered views across Papers 41, 42 and 43. Actual work and awards remain
  // attached to their original question in each independent paper bank.
  let visibleP4Entries = paper41Bank.flatMap((q,index)=>q.blocks.flatMap(b=>b.parts.map(part=>({paper:'paper41',index,partId:part.id}))));
  let activePartId=visibleP4Entries[0]?.partId;
  let visibleP4Position = 0;
  let currentFilter = {mode:'paper',values:['paper41']};
  function bankFor(paper){if(extraBanks[paper])return extraBanks[paper];return paper==='paper41'?paper41Bank:paper==='paper43'?paper43Bank:paper==='paper42fm'?paper42fmBank:paper==='paper42fm25'?paper42fm25Bank:paper==='paper41on24'?paper41on24Bank:paper==='paper41on25'?paper41on25Bank:paper==='paper42on25'?paper42on25Bank:paper==='paper43on25'?paper43on25Bank:paper==='paper41mj25'?paper41mj25Bank:paper==='paper42mj25'?paper42mj25Bank:paper==='paper43mj25'?paper43mj25Bank:paper42Bank;}
  function paperDisplay(paper){const m=window.CHEMISTRY_PAPER4_ADDITION_META?.[paper];if(m)return m.display;return paper==='paper42fm'?'42 · Feb/Mar 2026':paper==='paper42fm25'?'42 · Feb/Mar 2025':paper==='paper41on24'?'41 · Oct/Nov 2024':paper==='paper41on25'?'41 · Oct/Nov 2025':paper==='paper42on25'?'42 · Oct/Nov 2025':paper==='paper43on25'?'43 · Oct/Nov 2025':paper==='paper41mj25'?'41 · May/June 2025':paper==='paper42mj25'?'42 · May/June 2025':paper==='paper43mj25'?'43 · May/June 2025':paper.slice(-2)+' · May/June 2026';}
  function paperCode(paper){const m=window.CHEMISTRY_PAPER4_ADDITION_META?.[paper];if(m)return m.id;return paper==='paper42fm'?'0620/42/F/M/26':paper==='paper42fm25'?'0620/42/F/M/25':paper==='paper41on24'?'0620/41/O/N/24':paper==='paper41on25'?'0620/41/O/N/25':paper==='paper42on25'?'0620/42/O/N/25':paper==='paper43on25'?'0620/43/O/N/25':paper==='paper41mj25'?'0620/41/M/J/25':paper==='paper42mj25'?'0620/42/M/J/25':paper==='paper43mj25'?'0620/43/M/J/25':'0620/'+paper.slice(-2)+'/M/J/26';}
  function paperShort(paper){const m=window.CHEMISTRY_PAPER4_ADDITION_META?.[paper];if(m)return m.short;return paper==='paper42fm'?'42 FM':paper==='paper42fm25'?'42 FM25':paper==='paper41on24'?'41 ON24':paper==='paper41on25'?'41 ON':paper==='paper42on25'?'42 ON':paper==='paper43on25'?'43 ON':paper==='paper41mj25'?'41 MJ25':paper==='paper42mj25'?'42 MJ25':paper==='paper43mj25'?'43 MJ25':paper.slice(-2);}
  function chooseEntry(position){
    const entry=visibleP4Entries[position];
    if(!entry) return;
    positionForBank[activePaper]=current;
    visibleP4Position=position;
    activePaper=entry.paper;
    paper4Bank=bankFor(entry.paper);
    p4States=stateForBank[entry.paper];
    current=entry.index;
    activePartId=entry.partId;
  }
  function findPart(entry){return getParts(bankFor(entry.paper)[entry.index]).find(p=>p.id===entry.partId);}
  function partSource(paper,id){return window.CHEMISTRY_P4_PART_SOURCES?.[paper]?.[id]||null;}
  function partChapters(paper,id){return partSource(paper,id)?.chapterIds||[];}
  function filterP4(mode,values){
    values=Array.isArray(values)&&values.length?values:['all'];
    const all=values.includes('all');
    currentFilter={mode,values:[...values]};
    const old=visibleP4Entries[visibleP4Position];
    let libraryEntries=[];
    for(const paper of ['paper41','paper42','paper43','paper42fm','paper42fm25','paper41on24','paper41on25','paper42on25','paper43on25','paper41mj25','paper42mj25','paper43mj25',...Object.keys(extraBanks)]){
      if(mode==='paper' && !all && !values.includes(paper))continue;
      bankFor(paper).forEach((q,index)=>{
        getParts(q).forEach(part=>{
          if(mode==='topic' && !all && !partChapters(paper,part.id).some(id=>values.includes(String(id))))return;
          libraryEntries.push({paper,index,partId:part.id});
        });
      });
    }
    window.CHEMISTRY_P4_LIBRARY_ENTRIES=libraryEntries;
    applyP4Search();
  }
  let p4SearchTerm='';
  function applyP4Search(){
    const term=p4SearchTerm.trim().toLowerCase();
    const library=window.CHEMISTRY_P4_LIBRARY_ENTRIES||visibleP4Entries;
    const old=visibleP4Entries[visibleP4Position];
    visibleP4Entries=library.filter(entry=>{
      if(!term)return true;
      const q=bankFor(entry.paper)[entry.index],part=findPart(entry),src=partSource(entry.paper,part.id);
      return [paperCode(entry.paper),q.topic,q.intro,part.label,part.answer,part.note,src?.reference,
        ...(src?.chapterIds?.map(id=>'Chapter '+id+' '+(window.CHEMISTRY_CHAPTERS?.[id-1]?.title||''))||[])]
        .join(' ').toLowerCase().includes(term);
    });
    if(!visibleP4Entries.length){
      $('paper4-source-note').textContent='No subquestions match this chapter.';
      $('paper4-blocks').innerHTML='';
      $('paper4-nav').innerHTML='';
      return;
    }
    const previous=old?visibleP4Entries.findIndex(e=>e.paper===old.paper&&e.index===old.index&&e.partId===old.partId):-1;
    chooseEntry(previous>=0?previous:0);
    updatePaper4Context();
    render();
  }
  function updatePaper4Context(){
    const singlePaper=visibleP4Entries.every(e=>e.paper===visibleP4Entries[0].paper);
    const source=singlePaper?visibleP4Entries[0].paper:null;
    const is41=source==='paper41', is43=source==='paper43';
    $('paper4-hero-title').textContent=source?'Paper '+paperDisplay(source):'Paper 4 · Topical Practice';
    $('paper4-code-tag').textContent=source?paperCode(source):'0620 · Paper 4 · 2024–2026';
    const possible=visibleP4Entries.reduce((sum,e)=>sum+(findPart(e)?.marks||0),0);
    $('paper4-questiontag').textContent=`${visibleP4Entries.length} separate subquestions · ${possible} marks`;
    $('paper4-nav-heading').textContent=source?'Paper '+paperDisplay(source)+' · Questions':'Selected Paper 4 questions';
    $('paper4-nav-description').textContent='Choose a main question number above, then select its part in the question panel. Each answer is checked separately.';
    $('paper4-source-note').innerHTML=source?(is41
      ? 'Question wording and figures are based on the user-uploaded 0620/41/M/J/26 paper. <a href="source_papers/0620_s26_qp_41.pdf" target="_blank" rel="noopener noreferrer">Open the original Paper 41 PDF</a>. Model answers are revision guidance, not an official Cambridge mark scheme.'
      : is43
      ? 'The original question diagrams are included from your uploaded 0620/43/M/J/26 paper. <a href="source_papers/0620_s26_qp_43.pdf" target="_blank" rel="noopener noreferrer">Open the original Paper 43 PDF</a>. Answers are teaching guidance, not an official mark scheme.'
      : source==='paper43mj25'
      ? 'Question text and original unanswered figures come from your uploaded <a href="source_papers/0620_s25_qp_43.pdf" target="_blank" rel="noopener noreferrer">0620/43/M/J/25</a>. Marking-point summaries follow the published Cambridge 2025 scheme; teaching diagrams are separate. Drawing questions are self-marked.'
      : source==='paper42mj25'
      ? 'Questions and redrawn figures follow <a href="https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/0620_s25_qp_42.pdf" target="_blank" rel="noopener noreferrer">0620/42/M/J/25 original question paper</a>. Marking points are based on your uploaded <a href="source_papers/0620_s25_ms_42.pdf" target="_blank">official Cambridge mark scheme</a>. The figure drawings are reconstructions, not scans.'
      : source==='paper41mj25'
      ? 'The original tables and diagrams are from your uploaded <a href="source_papers/0620_s25_qp_41.pdf" target="_blank" rel="noopener noreferrer">0620/41/M/J/25</a>. Marking points checked against the published Cambridge mark scheme; teaching diagrams are separate.'
      : source==='paper41on24'
      ? 'The original questions, tables and figures come from your uploaded <a href="source_papers/0620_w24_qp_41.pdf" target="_blank" rel="noopener noreferrer">0620/41/O/N/24 question paper</a>. Marking-point summaries were checked against the <a href="source_papers/0620_w24_ms_41.pdf" target="_blank" rel="noopener noreferrer">published Cambridge mark scheme</a>. Diagram and extended-response marking is self-assessed.'
      : source==='paper41on25'
      ? 'Original question figures and tables from <a href="source_papers/0620_w25_qp_41.pdf" target="_blank" rel="noopener noreferrer">0620/41/O/N/25</a>. Answers are independent revision guidance, not the official marking scheme.'
      : source==='paper43on25'
      ? 'Original question figures from <a href="source_papers/0620_w25_qp_43.pdf" target="_blank" rel="noopener noreferrer">0620/43/O/N/25</a>. Marking-point summaries follow the 2025 published Cambridge scheme; explanations are rewritten for revision.'
      : source==='paper42on25'
      ? 'Original question tables and the ester figure are included from <a href="source_papers/0620_w25_qp_42.pdf" target="_blank" rel="noopener noreferrer">0620/42/O/N/25</a>. Marking points are checked against the published mark scheme; worked explanations are independently written.'
      : source==='paper42fm25'
      ? 'Practice questions follow the <a href="https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/0620_m25_qp_42.pdf" target="_blank" rel="noopener noreferrer">February/March 2025 original question paper (online)</a>. Marking points follow your uploaded <a href="source_papers/0620_m25_ms_42.pdf" target="_blank" rel="noopener noreferrer">official Cambridge mark scheme (included)</a>. Diagrams here are recreated practice templates, not scans; drawing and extended responses are self-marked.'
      : source==='paper42fm'
      ? 'Original figures from your uploaded <a href="source_papers/0620_m26_qp_42.pdf" target="_blank" rel="noopener noreferrer">0620/42/F/M/26 PDF</a>. Answers are revision guidance; the official mark scheme is not included.'
      : paper42SourceNote)
      : 'Questions may come from different 2024–2026 Paper 4 sessions. The question header identifies the source for each question. Worked explanations support self-marking.';
    if(source && window.CHEMISTRY_PAPER4_ADDITION_META?.[source]) {
      const code=paperCode(source), found=/0620\/(\d+)\/(F\/M|M\/J|O\/N)\/(\d+)/.exec(code);
      const stem=found[2]==='F/M'?'m':found[2]==='M/J'?'s':'w';
      const file='0620_'+stem+found[3]+'_'+found[1];
      $('paper4-source-note').innerHTML=`Original Cambridge 2024 questions, figures and tables from your uploaded <a href="source_papers/${file.replace('_'+found[1],'')+'_qp_'+found[1]+'.pdf'}" target="_blank" rel="noopener">question paper PDF</a>; answers follow the included <a href="source_papers/${file.replace('_'+found[1],'')+'_ms_'+found[1]+'.pdf'}" target="_blank" rel="noopener">official mark scheme PDF</a>. Short answers can be auto-checked when unambiguous; multi-mark work is self-marked.`;
    }
    $('paper4-source-note').textContent='Original question screenshot → Your answer → Official MS screenshot (revealed after Check Answer). Use the page links in each subquestion. Missing source PDFs are clearly identified; no reconstructed image is labelled official.';
    $('paper4-status').textContent='Write your answers and compare with the marking points. Progress is saved when you switch papers or topics.';
  }

  function getParts(q){return q.blocks.flatMap(b=>b.parts)}
  // Preserve ionic charges and numerical minus signs. Cl⁻ is NOT the same as Cl.
  const chemistryDigits={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9',
    '₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9',
    '⁺':'+','⁻':'-','₊':'+','₋':'-','−':'-','–':'-','—':'-','×':'x'};
  const normal = s => String(s ?? '').trim().toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉⁺⁻₊₋−–—×]/g,c=>chemistryDigits[c]||c)
    .replace(/[^a-z0-9+.\-]/g,'');
  window.CHEMISTRY_NORMALIZE_ANSWER=normal; // Allows regression tests without altering marking logic.

  function isCorrect(part,val){return !part.manual && (part.accepted||[]).some(a=>normal(a)===normal(val))}
  // A student can review one subpart without exposing answers to the other subparts.
  // The existing bottom button is the deliberate "check the entire question" action.
  function partChecked(st,part){return Boolean(st.checked || st.checkedParts?.[part.id]);}
  function anyChecked(q,st){return getParts(q).some(part=>partChecked(st,part));}
  function allChecked(q,st){return getParts(q).every(part=>partChecked(st,part));}
  function currentTotal(q,st){
    return getParts(q).reduce((sum,part)=>sum+(partChecked(st,part)
      ? (part.manual ? Number(st.awards[part.id]||0) : (isCorrect(part,st.values[part.id])?part.marks:0)) : 0),0);
  }
  function scoreSummary(){
    let completed=0,earned=0,possible=0;
    visibleP4Entries.forEach(entry=>{
      const part=findPart(entry),st=stateForBank[entry.paper][entry.index];
      if(!part)return;
      possible+=part.marks;
      if(partChecked(st,part)){
        completed++;
        earned+=part.manual?Number(st.awards[part.id]||0):(isCorrect(part,st.values[part.id])?part.marks:0);
      }
    });
    $('paper4-score').textContent=`${completed} / ${visibleP4Entries.length} subquestions checked · ${earned} / ${possible} marks`;
  }
  function inputMarkup(part){
    const val=p4States[current].values[part.id]||'';
    const common=`data-p4-id="${part.id}" aria-label="Answer ${part.label.replace(/"/g,'&quot;')}"`;
    return part.manual ? `<textarea ${common} rows="3" class="paper4-input paper4-textarea" placeholder="Write your scientific explanation here…">${escapeHtml(val)}</textarea>` :
      `<input ${common} type="text" autocomplete="off" autocapitalize="none" spellcheck="false" class="paper4-input" value="${escapeHtml(val)}" placeholder="Your answer">`;
  }
  function escapeHtml(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function sourceLink(source,type,paper){
    if(source?.local && source.page)return `source_papers/${escapeHtml(source.local)}#page=${source.page}`;
    if(type==='qp'){
      const known={'paper42fm25':'https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/0620_m25_qp_42.pdf',
                   'paper42mj25':'https://www.learnedguys.com/uploads/files/2335/0620_s25_qp_42.pdf',
                   'paper42':'https://www.scribd.com/document/1078434531/0620-s26-qp-42'};
      return known[paper]||null;
    }
    return null;
  }
  function sourceImageView(source,type,paper){
    if(!source)return '';
    const link=sourceLink(source,type,paper);
    const isMS=type==='ms';
    const label=isMS?'Official mark scheme':'Original question paper';
    if(source.image && source.status==='exact'){
      const rawSrc=`images/${source.image}`;
      const supplement=source.supplement;
      const discrepancyNote=source.sourceDiscrepancy?`<p class="p4-source-shared-note">${escapeHtml(source.sourceDiscrepancy)}</p>`:'';
      const sharedNote=source.sharedRow
        ? `<p class="p4-source-shared-note">This original Cambridge marking row (${escapeHtml(source.officialRow||'shared question')}) covers multiple practice answer boxes. Marks are distributed across those boxes for practice; refer to the official row for marking.</p>`
        : source.sharedQuestionPart
        ? `<p class="p4-source-shared-note">This original Cambridge question is divided into smaller practice answer boxes. The original question and its full mark allocation are shown here.</p>` : '';
      const supplementHtml=supplement?.image
        ? `<div class="p4-source-supplement"><strong>${escapeHtml(supplement.label||'Shared context')}</strong><img loading="lazy" src="images/${escapeHtml(supplement.image)}" alt="Shared figure or instructions for this part"/></div>` : '';
      const continuationHtml=(source.continuationImages||[]).map(c=>{
        const extraLink=source.local?`source_papers/${escapeHtml(source.local)}#page=${Number(c.page)}`:null;
        return `<div class="p4-source-continuation"><img loading="lazy" src="images/${escapeHtml(c.image)}" alt="Continuation of the same official marking row, page ${Number(c.page)}"><small>Continuation · page ${Number(c.page)} ${extraLink?`· <a target="_blank" rel="noopener noreferrer" href="${extraLink}">Open PDF page ↗</a>`:''}</small></div>`;
      }).join('');
      return `<figure class="p4-exact-source">${supplementHtml}<img loading="lazy" src="${escapeHtml(rawSrc)}" alt="${label} screenshot for this subquestion"><figcaption>${label} · PDF page ${source.page} ${link?`· <a href="${link}" target="_blank" rel="noopener noreferrer">Open exact PDF page ↗</a>`:''}</figcaption>${continuationHtml}${sharedNote}${discrepancyNote}</figure>`;
    }
    if(source.image && source.status==='approx'){
      return `<div class="p4-source-warning">Individual crop could not be confirmed. View the original PDF directly instead.</div>${link?`<a class="p4-page-link" href="${link}" target="_blank" rel="noopener noreferrer">Open original ${isMS?'MS':'QP'} · page ${source.page} ↗</a>`:''}`;
    }
    const requiredQP=({'paper42':'0620_s26_qp_42.pdf','paper42mj25':'0620_s25_qp_42.pdf'})[paper];
    const missingNote=isMS
      ? 'This official MS screenshot has not been individually verified. The text below is practice guidance.'
      : `Original Cambridge QP screenshot is unavailable${requiredQP?` until <code>${requiredQP}</code> is supplied`:''}. The wording below is an adapted practice prompt, not a scan.`;
    return `<div class="p4-source-missing">${missingNote}</div>${link?`<a class="p4-page-link" href="${link}" target="_blank" rel="noopener noreferrer">Open original ${isMS?'MS':'QP'}${source.page?` · page ${source.page}`:''} ↗</a>`:''}`;
  }
  function feedbackMarkup(part){
    const st=p4States[current]; if(!partChecked(st,part)) return '';
    const value=st.values[part.id]||'';
    const correct=isCorrect(part,value);
    const awarded=part.manual?Number(st.awards[part.id]||0):(correct?part.marks:0);
    const ms=partSource(activePaper,part.id)?.ms;
    return `<div class="paper4-feedback ${correct?'paper4-correct':''}" aria-live="polite">
      <div class="p4-stage-heading"><span class="p4-stage-num">3</span> Answer feedback · Mark scheme</div>
      ${sourceImageView(ms,'ms',activePaper)}
      <div class="paper4-answer"><strong>${ms?.image&&ms.status==='exact'?'Marking guidance':'Practice model answer'}:</strong> ${part.answer}</div>
      <p>${part.note||''}</p>
      ${part.manual?`<div class="paper4-self-mark"><span>Self-award marks:</span> ${Array.from({length:part.marks+1},(_,n)=>`<button type="button" data-p4-award="${part.id}" data-mark="${n}" aria-pressed="${n===awarded}">${n}/${part.marks}</button>`).join('')}</div>`:
       `<small class="${correct?'paper4-green':'paper4-red'}">${correct?`${part.marks} ${part.marks===1?'mark':'marks'} earned`:'0 marks — compare with the model answer'}</small>`}
    </div>`;
  }
  function partCheckMarkup(part){
    const reviewed=partChecked(p4States[current],part);
    return `<button type="button" class="paper4-check-part" data-p4-check-part="${escapeHtml(part.id)}" aria-label="${reviewed?'Recheck':'Check'} answer for ${escapeHtml(part.label)}">${reviewed?'Recheck Answer':'Check Answer'}</button>`;
  }
  // Reusable drawing surface: either over an original question diagram or on a blank answer pad.
  function annotationTools(key, label, kind, src=''){
    const safeKey=escapeHtml(key);
    const surface=kind==='figure'
      ? `<img src="${src}" alt="${escapeHtml(label)}" loading="lazy" draggable="false">`
      : '<div class="chem-draw-blank-background" aria-hidden="true"></div>';
    return `<div class="chem-draw-panel" data-chem-draw="${safeKey}" data-chem-draw-kind="${kind}">
      <div class="chem-draw-toolbar" role="toolbar" aria-label="Smart annotation tools for ${escapeHtml(label)}">
       <div class="chem-draw-toolset" role="group" aria-label="Choose annotation mode">
        <button type="button" data-draw-action="move" aria-pressed="true" title="Move, scroll and select without drawing">↖ Move</button>
        <button type="button" data-draw-action="pen" aria-pressed="false" title="Draw and handwrite">✎ Pen</button>
        <button type="button" data-draw-action="highlight" aria-pressed="false" title="Translucent highlighter">▰ Highlight</button>
        <button type="button" data-draw-action="erase" aria-pressed="false" title="Erase only annotations">⌫ Erase</button>
       </div>
       <div class="chem-draw-toolset chem-draw-palette" role="group" aria-label="Pen and highlighter settings">
        <label class="chem-draw-control">Colour <input data-draw-color type="color" value="#163b35" aria-label="Annotation colour"></label>
        <label class="chem-draw-control">Size <input data-draw-size type="range" min="1" max="12" value="3" aria-label="Stroke thickness"></label>
       </div>
       <div class="chem-draw-toolset chem-draw-utilities" role="group" aria-label="Annotation history and export">
        <button type="button" data-draw-action="undo" title="Undo stroke">↶ Undo</button>
        <button type="button" data-draw-action="redo" title="Redo stroke">↷ Redo</button>
        <button type="button" data-draw-action="clear" title="Clear annotations (undoable)">Clear</button>
        <button type="button" data-draw-action="expand" aria-pressed="false" title="Enlarge drawing area">⛶ Expand</button>
        <button type="button" data-draw-action="download" title="Export screenshot and annotations">↓ PNG</button>
       </div>
      </div>
      <p class="chem-draw-mode-status" role="status">Move/Select · scroll, select text or use page buttons</p>
      <div class="chem-draw-surface ${kind==='pad'?'chem-draw-pad':''}">${surface}<canvas aria-label="Draw your answer on ${escapeHtml(label)}" tabindex="0"></canvas></div>
      <p class="chem-draw-save-status" role="status" aria-live="polite">Autosave on · this browser</p>
      <p class="chem-draw-help">Draw over the screenshot; turn Draw off to scroll. Annotations are restored when you return to this screenshot.</p>
    </div>`;
  }
  // Share the same annotation panel with Paper 2 figures without duplicating tools.
  window.ChemistryCreateAnnotationTools = annotationTools;
  function drawingAnswer(part){
    if(!part.manual || !/(draw|sketch|complete.*figure|dot.and.cross|displayed formula|repeat unit|structure diagram|electron diagram)/i.test(part.label))return '';
    return `<details class="chem-drawing-answer"><summary>✎ Drawing space (optional)</summary>${annotationTools('pad-'+activePaper+'-q'+paper4Bank[current].number+'-'+part.id, 'answer to '+part.label, 'pad')}</details>`;
  }
  function partMarkup(part){
    return `<div class="paper4-part" data-part="${escapeHtml(part.id)}">
        <div class="paper4-part-title"><label for="paper4-${escapeHtml(part.id)}">${part.label}</label><span class="paper4-mark">[${part.marks}]</span></div>
        ${inputMarkup(part).replace(/data-p4-id=/,'id="paper4-'+part.id+'" data-p4-id=')}
        ${drawingAnswer(part)}
        <div class="paper4-part-actions">${partCheckMarkup(part)}</div>
        ${feedbackMarkup(part)}
      </div>`;
  }
  function tableMarkup(block){
    const p=Object.fromEntries(block.parts.map(x=>[x.id,x]));
    function cell(id,text){return id? `<td>${inputMarkup(p[id]).replace(/data-p4-id=/,'id="paper4-'+id+'" data-p4-id=')}<small class="paper4-cell-marks">[1]</small><div class="paper4-part-actions">${partCheckMarkup(p[id])}</div>${feedbackMarkup(p[id])}</td>`:`<td>${text}</td>`}
    return `<div class="paper4-block"><h3>${block.label}</h3><div class="paper4-table-scroll"><table class="paper4-bonding"><thead><tr><th scope="col">Property</th><th scope="col">Sodium chloride</th><th scope="col">Bromine</th><th scope="col">Magnesium</th><th scope="col">Silicon(IV) oxide</th></tr></thead><tbody>
    <tr><th scope="row">Strong bonding</th>${cell(null,'Ionic')}${cell('2bond')}${cell('2mg')}${cell(null,'Covalent')}</tr>
    <tr><th scope="row">Attracted particles: symbols</th>${cell(null,'Na⁺ and Cl⁻')}${cell('2brsym')}${cell('2mgion')} ${cell('2sisym')}</tr>
    <tr><th scope="row">Attracted particles: types</th>${cell(null,'Ions')}${cell('2brtype')}${cell(null,'Positive ions and electrons')}${cell('2sitype')}</tr>
    </tbody></table></div><p class="paper4-table-note">Enter the missing terms and symbols. 7 marks total for the table.</p></div>`;
  }
  function blockMarkup(block,blockIndex){
    if(block.type==='bonding-table')return tableMarkup(block);
    const src=block.image?(block.image.startsWith('data:')?block.image:'images/'+block.image):'';
    const figure = block.image ? `<figure class="paper4-source-figure"><img src="${escapeHtml(src)}" alt="${escapeHtml(block.label||'Original question figure')}" loading="lazy"><figcaption>${block.caption || 'Diagram from the uploaded question paper.'}</figcaption></figure>` : '';
    return `<div class="paper4-block"><h3>${block.label}</h3>${figure}${block.parts.map(partMarkup).join('')}</div>`;
  }
  // Main question passages are shared by all of its subquestions. Keep them above
  // the isolated part image, never hidden behind the answer feedback.
  function practiceBondingTable(){
    return `<div class="p4-practice-context"><strong>Bonding table (practice reconstruction — not an official screenshot)</strong>
      <div class="paper4-table-scroll"><table class="paper4-bonding"><thead><tr>
      <th>Property</th><th>Sodium chloride</th><th>Bromine</th><th>Magnesium</th><th>Silicon(IV) oxide</th></tr></thead>
      <tbody><tr><th>Strong bonding</th><td>Ionic</td><td>?</td><td>?</td><td>Covalent</td></tr>
      <tr><th>Attracted particles: symbols</th><td>Na⁺ and Cl⁻</td><td>?</td><td>?</td><td>?</td></tr>
      <tr><th>Attracted particles: types</th><td>Ions</td><td>?</td><td>Positive ions and electrons</td><td>?</td></tr></tbody></table></div></div>`;
  }
  function mainContextMarkup(q,entry){
    const stem=window.CHEMISTRY_P4_MAIN_CONTEXTS?.[entry.paper]?.[String(q.number)]||null;
    const sharedFigures=q.blocks.filter(block=>!block.parts?.length&&block.image).map((block,idx)=>{
      const path=String(block.image).startsWith('data:')?block.image:'images/'+block.image;
      const label=block.caption||block.label||'Shared question diagram';
      return `<figure class="p4-shared-figure"><img loading="lazy" alt="${escapeHtml(label)}" src="${escapeHtml(path)}"><figcaption>${escapeHtml(block.caption||'Shared question diagram')}</figcaption></figure>`;
    });
    if(stem){
      return `<section class="p4-main-context"><div class="p4-context-title">Main Question ${q.number} · Shared passage / data</div>
      ${sourceImageView(stem,'qp',entry.paper)}</section>`;
    }
    // Some papers lack a bundled question-paper PDF. In those cases use the existing
    // authored introduction and identify any images as practice context, not original scans.
    return `<section class="p4-main-context"><div class="p4-context-title">Main Question ${q.number} · Context</div>
      <p class="p4-context-summary">${escapeHtml(q.intro||'Read the question carefully before answering.')}</p>
      ${entry.paper==='paper42'&&q.number===2?practiceBondingTable():''}
      ${sharedFigures.join('')||'<p class="p4-context-note">The original opening passage is not available as a verified screenshot for this paper.</p>'}</section>`;
  }
  function tabLabel(entry){
    const q=bankFor(entry.paper)[entry.index];
    const ref=partSource(entry.paper,entry.partId)?.reference||'';
    if (/^\d+$/.test(ref)) return 'Complete';
    const simple=ref.replace(/^Q?\s*\d+\s*/i,'').replace(/^\s*\(([^()]+)\)/,'$1');
    if(simple)return simple;
    const part=findPart(entry);
    const fromLabel=String(part?.label||'').match(/^\s*\(([^)]+)\)/);
    return fromLabel?fromLabel[1]:part?.id||'?';
  }
  function subTabsMarkup(){
    const active=visibleP4Entries[visibleP4Position];if(!active)return '';
    const positions=visibleP4Entries.map((entry,pos)=>({entry,pos})).filter(({entry})=>entry.paper===active.paper&&entry.index===active.index);
    const seen={};
    return positions.map(({entry,pos})=>{
      const raw=tabLabel(entry);seen[raw]=(seen[raw]||0)+1;
      const total=positions.filter(({entry:e})=>tabLabel(e)===raw).length;
      const label=total>1?`${raw} · ${seen[raw]}`:raw;
      const checked=partChecked(stateForBank[entry.paper][entry.index],findPart(entry));
      const isActive=pos===visibleP4Position;
      return `<button type="button" class="p4-subtab ${isActive?'is-active':''} ${checked?'is-complete':''}" data-p4-subtab="${pos}" aria-label="Question ${bankFor(entry.paper)[entry.index].number}, part ${escapeHtml(label)}" aria-pressed="${isActive}">${escapeHtml(label)}</button>`;
    }).join('');
  }
  // Sidebar navigation is at MAIN QUESTION level only. Each button is 1, 2, 3...
  // (never 1(a), 1(b)(i)). Subparts have their own tabs in the question panel.
  function navMarkup(){
    const papers=[];const groups=new Map();
    visibleP4Entries.forEach((entry,pos)=>{
      if(!groups.has(entry.paper)){groups.set(entry.paper,new Map());papers.push(entry.paper);}
      const byQ=groups.get(entry.paper);
      if(!byQ.has(entry.index))byQ.set(entry.index,[]);
      byQ.get(entry.index).push({entry,pos});
    });
    const mixed=papers.length>1;
    return papers.map(paper=>{
      const items=Array.from(groups.get(paper).entries()).map(([index,subparts])=>{
        const q=bankFor(paper)[index],st=stateForBank[paper][index];
        const active=subparts.some(({pos})=>pos===visibleP4Position);
        const done=subparts.every(({entry})=>partChecked(st,findPart(entry)));
        const partial=!done&&subparts.some(({entry})=>partChecked(st,findPart(entry)));
        const label=`Question ${q.number} · ${paperCode(paper)}`;
        return `<button type="button" class="paper4-navitem ${active?'is-active':''} ${done?'is-complete':''} ${partial?'is-in-progress':''}" data-p4-nav="${subparts[0].pos}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}" ${active?'aria-current="step"':''}>${q.number}</button>`;
      }).join('');
      return `<div class="p4-nav-paper-group">${mixed?`<div class="p4-nav-paper-name">${escapeHtml(paperCode(paper))}</div>`:''}<div class="p4-nav-main-numbers">${items}</div></div>`;
    }).join('');
  }
  function reconstructedPartFigure(q,part){
    const block=q.blocks.find(b=>b.parts?.some(p=>p.id===part.id));
    if(!block?.image)return '';
    const image=String(block.image).startsWith('data:')?block.image:'images/'+block.image;
    const label=block.caption||block.label||'Diagram for this question';
    return `<figure class="p4-shared-figure"><div class="p4-context-note">Practice diagram (recreated; not an official Cambridge screenshot)</div>
      <img src="${escapeHtml(image)}" alt="${escapeHtml(label)}" loading="lazy">
      <figcaption>${escapeHtml(block.caption||'Diagram for this part')}</figcaption></figure>`;
  }
  function precisePartMarkup(part,q,entry){
    const src=partSource(entry.paper,part.id);
    const chIds=src?.chapterIds||[q.chapterId];
    const chapters=chIds.map(i=>`<span class="p4-chapter-tag">Ch ${i}: ${escapeHtml(window.CHEMISTRY_CHAPTERS?.[i-1]?.title||'')}</span>`).join('');
    const pdf=src?.qp;
    const ref=src?.reference||`Q${q.number}`;
    return `<article class="p4-isolated-part" data-part="${escapeHtml(part.id)}">
      <div class="p4-source-top"><strong>${escapeHtml(paperCode(entry.paper))} · ${escapeHtml(ref)}</strong><span class="paper4-mark">[${part.marks} ${part.marks===1?'mark':'marks'}]</span></div>
      <div class="p4-chapters">${chapters}</div>
      <section class="p4-stage p4-qp-stage"><div class="p4-stage-heading"><span class="p4-stage-num">1</span> Question screenshot</div>
        ${mainContextMarkup(q,entry)}
        ${src?.subsectionContext ? `<div class="p4-individual-label">Shared subsection instructions</div>${sourceImageView(src.subsectionContext,'qp',entry.paper)}` : ''}
        <div class="p4-individual-label">Subquestion ${escapeHtml(ref)}</div>
        ${sourceImageView(pdf,'qp',entry.paper)}
        ${!pdf?.image?reconstructedPartFigure(q,part):''}
        <div class="p4-prompt-fallback"><strong>Question:</strong> ${escapeHtml(part.label)}</div>
      </section>
      <section class="p4-stage p4-answer-stage"><div class="p4-stage-heading"><span class="p4-stage-num">2</span> Your answer</div>
       <label class="p4-answer-label" for="paper4-${escapeHtml(part.id)}">Answer to ${escapeHtml(ref)}</label>
       ${inputMarkup(part).replace(/data-p4-id=/,'id="paper4-'+part.id+'" data-p4-id=')}
       ${drawingAnswer(part)}
       <div class="paper4-part-actions">${partCheckMarkup(part)}</div>
      </section>
      ${feedbackMarkup(part)}
    </article>`;
  }
  function render(){
    const q=paper4Bank[current],st=p4States[current],entry=visibleP4Entries[visibleP4Position];
    if(!entry)return;
    const part=findPart(entry),src=partSource(activePaper,part.id);
    $('paper4-nav').innerHTML=navMarkup();
    $('paper4-position').textContent=`Subquestion ${visibleP4Position+1} of ${visibleP4Entries.length}`;
    $('paper4-topic').textContent=q.topic;
    const chapterChip=$('paper4-chapter-tag');
    if(chapterChip){
      const ids=src?.chapterIds||q.chapterIds;
      chapterChip.textContent=ids.map(id=>`Ch ${id}`).join(', ');
      chapterChip.title=ids.map(id=>`Chapter ${id} · ${window.CHEMISTRY_CHAPTERS[id-1].title}`).join(' | ');
    }
    $('paper4-marks').textContent=`${part.marks} ${part.marks===1?'mark':'marks'}`;
    $('paper4-question-title').textContent=`Q${q.number}${tabLabel(entry)}`;
    $('paper4-subquestion-tabs').innerHTML=subTabsMarkup();
    $('paper4-prompt').textContent='Select a part above. Read the main question passage and the individual question before answering.';
    $('paper4-blocks').innerHTML=precisePartMarkup(part,q,entry);
    $('paper4-teaching').innerHTML='';
    $('paper4-check').textContent='Check this subquestion';
    $('paper4-prev').disabled=visibleP4Position===0;
    $('paper4-next').disabled=visibleP4Position===visibleP4Entries.length-1;
    $('paper4-prev').textContent='Previous subquestion';
    $('paper4-next').textContent='Next subquestion';
    $('paper4-progress').style.width=`${(visibleP4Position+1)/visibleP4Entries.length*100}%`;
    scoreSummary();
    p4StorageStatus(p4StorageMessage);
  }
  function showPaper(value){
    const on4=value==='paper4';
    document.body.classList.toggle('paper4-active',on4);
    p2.hidden=on4;p4.hidden=!on4;
    topic.textContent=on4?'Paper 4 Practice.':'Paper 2 Practice.';
    if(on4){updatePaper4Context();render()}
  }
  paperSelect.addEventListener('change',()=>showPaper(paperSelect.value));
  window.addEventListener('chemistry-filter-change',event=>{
    const {type,mode,value,values}=event.detail||{};
    if(type==='paper4')filterP4(mode,Array.isArray(values)&&values.length?values:[value||'all']);
  });
  $('paper4-reset-progress')?.addEventListener('click',()=>{
    const paper=activePaper;
    if(!window.confirm(`Reset all saved answers and marking progress for ${paperCode(paper)}? This cannot be undone.`))return;
    let storageReset=true;
    stateForBank[paper].forEach((_,index)=>{
      const key=p4StoreKey(paper,index);
      if(pendingSaves.has(key)){
        clearTimeout(pendingSaves.get(key));
        pendingSaves.delete(key);
      }
      stateForBank[paper][index]={values:{},checked:false,checkedParts:{},awards:{}};
      try{localStorage.removeItem(key);}catch(_){storageReset=false;}
    });
    p4StorageStatus(storageReset&&p4StorageOK?'Progress reset for this paper':storageReset?'Progress reset for this paper in this tab':'Progress reset here · browser storage could not be cleared');
    render();
  });
  $('paper4-search')?.addEventListener('input',event=>{
    p4SearchTerm=event.target.value;
    applyP4Search();
  });
  $('paper4-blocks').addEventListener('input',e=>{
    if(!e.target.matches('[data-p4-id]')) return;
    const st=p4States[current],key=e.target.dataset.p4Id;
    st.values[key]=e.target.value;
    savePaper4(activePaper,current);
    // Only invalidate the edited answer. Other checked subparts retain their marks and MS points.
    if(st.checked){
      st.checked=false;
      getParts(paper4Bank[current]).forEach(p=>st.checkedParts[p.id]=true);
    }
    delete st.checkedParts[key];
    const wrap=e.target.closest('.paper4-part, td, .p4-isolated-part');
    wrap?.querySelector('.paper4-feedback')?.remove();
    const control=wrap?.querySelector('[data-p4-check-part]');
    if(control){control.textContent='Check Answer';control.setAttribute('aria-label',`Check answer for ${paper4Bank[current].blocks.flatMap(b=>b.parts).find(p=>p.id===key)?.label||key}`);}
    const q=paper4Bank[current];
    if(!allChecked(q,st))$('paper4-teaching').innerHTML='';
    $('paper4-nav').innerHTML=navMarkup();
    scoreSummary();
    $('paper4-status').textContent='Answer edited. Use its Check Answer button, or check all answers at the end.';
  });
  function checkedStatus(q,st,partLabel){
    const part=findPart(visibleP4Entries[visibleP4Position]);
    return `${partLabel||part.label} checked · ${part.marks} marks available. Continue to the next subquestion.`;
  }
  $('paper4-blocks').addEventListener('click',e=>{
    const check=e.target.closest('[data-p4-check-part]');
    if(check){
      const id=check.dataset.p4CheckPart;
      const part=getParts(paper4Bank[current]).find(p=>p.id===id);
      if(!part)return;
      const input=Array.from(document.querySelectorAll('#paper4-blocks [data-p4-id]')).find(el=>el.dataset.p4Id===id);
      if(input)p4States[current].values[id]=input.value;
      p4States[current].checkedParts[id]=true;
      savePaper4(activePaper,current,true);
      const before=check.getBoundingClientRect().top;
      render();
      const updated=Array.from(document.querySelectorAll('#paper4-blocks [data-p4-check-part]')).find(el=>el.dataset.p4CheckPart===id);
      if(updated){window.scrollBy(0,updated.getBoundingClientRect().top-before);updated.focus({preventScroll:true});}
      $('paper4-status').textContent=checkedStatus(paper4Bank[current],p4States[current],part.label);
      return;
    }
    const b=e.target.closest('[data-p4-award]');if(!b)return;
    const before=b.getBoundingClientRect().top;
    p4States[current].awards[b.dataset.p4Award]=Number(b.dataset.mark);
    savePaper4(activePaper,current,true);
    render();
    const updated=Array.from(document.querySelectorAll('#paper4-blocks [data-p4-award]')).find(el=>el.dataset.p4Award===b.dataset.p4Award&&el.dataset.mark===b.dataset.mark);
    if(updated)window.scrollBy(0,updated.getBoundingClientRect().top-before);
  });
  $('paper4-check').addEventListener('click',()=>{
    const st=p4States[current],q=paper4Bank[current];
    document.querySelectorAll('#paper4-blocks [data-p4-id]').forEach(el=>{st.values[el.dataset.p4Id]=el.value});
    const part=findPart(visibleP4Entries[visibleP4Position]);
    st.checkedParts[part.id]=true;
    savePaper4(activePaper,current,true);
    render();
    $('paper4-status').textContent=checkedStatus(q,st);
  });
  function goto(i){chooseEntry(i);render();$('paper4-question-title').focus({preventScroll:true});p4.scrollIntoView({behavior:'smooth',block:'start'});}
  $('paper4-nav').addEventListener('click',e=>{const b=e.target.closest('[data-p4-nav]');if(b)goto(Number(b.dataset.p4Nav))});
  $('paper4-subquestion-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-p4-subtab]');if(b)goto(Number(b.dataset.p4Subtab))});
  $('paper4-next').addEventListener('click',()=>goto(Math.min(visibleP4Position+1,visibleP4Entries.length-1)));
  $('paper4-prev').addEventListener('click',()=>goto(Math.max(0,visibleP4Position-1)));
  $('paper4-periodic').addEventListener('click',()=>$('open-periodic-table').click());
  chooseEntry(0);
  updatePaper4Context();
  render();
})();
