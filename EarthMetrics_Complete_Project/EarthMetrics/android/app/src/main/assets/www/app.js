(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const PI = Math.PI;

  // Unit lookup table — replaces fragile ternary chains
  const UNITS = {
    length: {km:1000, m:1, cm:0.01, mm:0.001, mi:1609.344, yd:0.9144, ft:0.3048, in:0.0254},
    mass: {kg:1, g:0.001, mg:0.000001, tonne:1000, lb:0.45359237, oz:0.028349523125}
  };
  const UNIT_LABELS = {m:"metres",km:"kilometres",cm:"centimetres",mm:"millimetres",mi:"miles",yd:"yards",ft:"feet",in:"inches",kg:"kilograms",g:"grams",mg:"milligrams",tonne:"metric tonnes",lb:"pounds",oz:"ounces"};

  // Format number — supports scientific notation display
  const fmt = (n, max=6) => {
    if (!Number.isFinite(n)) return "Not defined";
    // If number is very large/small, show in scientific notation
    if (Math.abs(n) >= 1e6 || (Math.abs(n) < 1e-4 && n !== 0)) {
      return new Intl.NumberFormat(undefined,{maximumSignificantDigits:max, notation:"compact"}).format(n);
    }
    return new Intl.NumberFormat(undefined,{maximumSignificantDigits:max}).format(n);
  };

  // Read input value — returns NaN for empty/non-numeric
  const read = (id) => {
    const val = $(id).value;
    return val === "" ? NaN : Number(val);
  };

  // --- Theme persistence ---
  const initTheme = () => {
    const saved = localStorage.getItem("earthmetrics-theme");
    if (saved) document.body.classList.toggle("light", saved === "light");
    else {
      // Prefer light theme if user has system preference for light
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
        document.body.classList.add("light");
      }
    }
  };

  const toggleTheme = () => {
    document.body.classList.toggle("light");
    const theme = document.body.classList.contains("light") ? "light" : "dark";
    localStorage.setItem("earthmetrics-theme", theme);
    $("themeToggle").textContent = theme === "light" ? "☀" : "☾";
  };

  // --- Hamburger menu for mobile ---
  const initHamburger = () => {
    const hamburger = $("hamburgerMenu");
    const mainNav = $("mainNav");
    if (!hamburger || !mainNav) return;

    hamburger.addEventListener("click", () => {
      const expanded = hamburger.getAttribute("aria-expanded") === "true";
      hamburger.setAttribute("aria-expanded", !expanded);
      mainNav.classList.toggle("active", !expanded);
    });

    // Close menu when a nav link is clicked
    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        hamburger.setAttribute("aria-expanded", "false");
        mainNav.classList.remove("active");
      });
    });
  };

  // --- Skip link focus management ---
  const initSkipLink = () => {
    const skip = $(".skip-link");
    if (!skip) return;
    skip.addEventListener("focus", () => {
      if (skip.getAttribute("href") === "#main-content") {
        const mainContent = document.getElementById("main-content");
        if (mainContent) mainContent.focus();
      }
    });
  };

  // --- Earth dimensions calculator ---
  const earthCalc = () => {
    const raw = read("radiusInput");
    const unit = $("radiusUnit").value;
    const choice = $("dimensionChoice").value;

    if (!(raw > 0) || !Number.isFinite(raw)) {
      $("earthResults").innerHTML = '<p class="error">Enter a radius greater than zero.</p>';
      return;
    }

    // Convert to km using lookup table
    let r = raw;
    if (unit !== "km") {
      const factor = UNITS.length[unit] || 1;
      r = raw / factor;  // input is in the selected unit, convert to km
      // Actually: if unit is m, raw meters = raw/1000 km; if mi, raw miles = raw * 1609.344 meters = raw * 1609.344/1000 km
      // Let's be more careful: we want r in km
      if (unit === "m") r = raw / 1000;
      else if (unit === "mi") r = raw * 1609.344 / 1000;
      else if (unit === "cm") r = raw / 100000;
      else if (unit === "mm") r = raw / 1000000;
      else if (unit === "yd") r = raw * 0.9144 / 1000;
      else if (unit === "ft") r = raw * 0.3048 / 1000;
      else if (unit === "in") r = raw * 0.0254 / 1000;
    }

    const results = [
      ["Diameter", 2*r, "km", "Twice the radius"],
      ["Circumference", 2*PI*r, "km", "2 × π × radius"],
      ["Surface area", 4*PI*r*r, "km²", "4 × π × radius²"],
      ["Volume", (4/3)*PI*r*r*r, "km³", "(4 ÷ 3) × π × radius³"]
    ].filter(x => choice === "all" || ({diameter:"Diameter", circumference:"Circumference", area:"Surface area", volume:"Volume"}[choice] === x[0]));

    $("earthResults").innerHTML = results.map(x => `<div class="result-card"><span>${x[0]}</span><strong>${fmt(x[1],8)}</strong><small>${x[2]} · ${x[3]}</small></div>`).join("");
  };

  // --- Unit converter — uses lookup table ---
  const initUnitConverter = () => {
    const setUnitOptions = () => {
      const type = $("conversionType").value;
      const keys = Object.keys(UNITS[type]);
      const from = $("fromUnit"), to = $("toUnit"), oldFrom = from.value, oldTo = to.value;
      from.innerHTML = keys.map(k => `<option value="${k}">${UNIT_LABELS[k]}</option>`).join("");
      to.innerHTML = keys.map(k => `<option value="${k}">${UNIT_LABELS[k]}</option>`).join("");
      // Preserve old selections if possible
      from.value = keys.includes(oldFrom) ? oldFrom : keys[0];
      to.value = keys.includes(oldTo) ? oldTo : (type === "length" ? "km" : "kg");
      convert();
    };

    const convert = () => {
      const type = $("conversionType").value;
      const value = read("convertValue");
      const from = $("fromUnit").value;
      const to = $("toUnit").value;

      if (isNaN(value)) {
        $("conversionResult").textContent = "Enter a valid number.";
        return;
      }

      // Convert: value in 'from' units → meters (base) → then to 'to' units
      // All units are stored as factor relative to base (metres for length, kg for mass)
      // result = input × fromFactor ÷ toFactor
      // But our UNITS[length] factors are relative to metre: km=1000 means 1km = 1000m
      // So: value_in_meters = value × units[from]
      // result_in_to = value_in_meters ÷ units[to]
      const result = value * UNITS[type][from] / UNITS[type][to];
      $("conversionResult").textContent = `${fmt(value)} ${UNIT_LABELS[from]} = ${fmt(result,10)} ${UNIT_LABELS[to]}`;
    };

    ["conversionType", "convertValue", "fromUnit", "toUnit"].forEach(id => $(id).addEventListener("input", () => {
      if (id === "conversionType") setUnitOptions();
      else convert();
    }));

    // Initialize
    setUnitOptions();
  };

  // --- Percentage calculator ---
  const percentCalc = () => {
    const mode = $("percentMode").value;
    const a = read("percentA");
    const b = read("percentB");
    const c = read("percentC");

    $("percentLabelA").firstChild.textContent = mode === "share" ? "Part (X)" : mode === "change" ? "Old value" : "Percentage (%)";
    $("percentLabelB").firstChild.textContent = mode === "share" ? "Whole (Y)" : mode === "change" ? "New value" : "Value";
    $("percentLabelC").hidden = mode !== "change";

    if (![a, b].every(Number.isFinite) || (mode === "change" && !Number.isFinite(c))) {
      $("percentResult").textContent = "Enter valid numbers.";
      return;
    }

    let result;
    if (mode === "of") result = `${fmt(a)}% of ${fmt(b)} = ${fmt(a/100*b)}`;
    if (mode === "share") result = b === 0 ? "Cannot divide by zero." : `${fmt(a)} is ${fmt(a/b*100)}% of ${fmt(b)}`;
    if (mode === "change") result = a === 0 ? "Percentage change is undefined when the old value is zero." : `Change: ${fmt(((b-a)/a)*100)}%`;

    $("percentResult").textContent = result;
  };

  // --- Math parser with scientific notation support ---
  const safeMath = (expr) => {
    // Replace scientific notation: e.g., 1.5e8 → 1.5 * 10^8
    // But we need to be careful: e alone means scientific notation, but e by itself in expression should be treated as * 10^
    const s = expr.replace(/\s+/g, ""); let i = 0;

    function number() {
      const start = i;
      // Match digits with optional decimal, and optional scientific e/E notation
      let hasE = false;
      let eIndex = -1;

      while (i < s.length) {
        const ch = s[i];
        if (/[0-9.]/.test(ch)) {
          i++;
        } else if (ch === 'e' || ch === 'E') {
          hasE = true;
          eIndex = i;
          i++;
          // Optional sign after e
          if (i < s.length && (s[i] === '+' || s[i] === '-')) i++;
        } else {
          break;
        }
      }

      const numStr = s.slice(start, i);
      if (!numStr) throw Error("A number was expected.");

      let n;
      if (hasE) {
        // Parse as: mantissa * 10^exponent
        const ePos = numStr.indexOf('e') !== -1 ? numStr.indexOf('e') : numStr.indexOf('E');
        const mantissa = parseFloat(numStr.slice(0, ePos));
        const exponent = parseInt(numStr.slice(ePos + 1), 10);
        if (!Number.isFinite(mantissa)) throw Error("Invalid number.");
        n = mantissa * Math.pow(10, exponent);
      } else {
        n = Number(numStr);
        if (!Number.isFinite(n)) throw Error("Invalid number.");
      }
      return n;
    }

    function primary() {
      if (s[i] === "+") { i++; return primary(); }
      if (s[i] === "-") { i++; return -primary(); }
      if (s[i] === "(") {
        i++;
        const v = add();
        if (s[i] !== ")") throw Error("Missing closing parenthesis.");
        i++;
        return v;
      }
      return number();
    }

    function power() {
      let v = primary();
      if (i < s.length && s[i] === "^") {
        i++;
        v = Math.pow(v, power());
      }
      return v;
    }

    function term() {
      let v = power();
      while (i < s.length && "*/%".includes(s[i])) {
        const op = s[i++];
        const r = power();
        if ((op === "/" || op === "%") && r === 0) throw Error("Cannot divide by zero.");
        v = op === "*" ? v * r : op === "/" ? v / r : v % r;
      }
      return v;
    }

    function add() {
      let v = term();
      while (i < s.length && (s[i] === "+" || s[i] === "-")) {
        const op = s[i++];
        const r = term();
        v = op === "+" ? v + r : v - r;
      }
      return v;
    }

    if (!s) throw Error("Enter an expression.");
    const result = add();
    if (i !== s.length) throw Error("Check the expression near: " + s.slice(i));
    if (!Number.isFinite(result)) throw Error("The result is outside the calculator's range.");
    return result;
  };

  const mathCalc = () => {
    try {
      const expr = $("mathExpression").value;
      const result = safeMath(expr);
      $("mathResult").textContent = `Result: ${fmt(result,12)}`;
    } catch (e) {
      $("mathResult").textContent = e.message;
    }
  };

  // --- Reset buttons for all calculators ---
  const initResetButtons = () => {
    // Earth dimensions reset
    const resetEarth = $("earthResults")?.previousElementSibling?.querySelector(".secondary-button");
    if (resetEarth) {
      resetEarth.addEventListener("click", () => {
        $("radiusInput").value = "6371.0088";
        $("radiusUnit").value = "km";
        $("dimensionChoice").value = "all";
        earthCalc();
      });
    }

    // Unit converter reset
    const resetConvert = $("conversionResult")?.previousElementSibling;
    if (resetConvert && resetConvert.classList.contains("secondary-button")) {
      resetConvert.addEventListener("click", () => {
        $("convertValue").value = "1";
        $("conversionType").value = "length";
        setUnitOptions();
      });
    }

    // Percentage reset
    const resetPercent = $("percentResult")?.previousElementSibling;
    if (resetPercent && resetPercent.classList.contains("secondary-button")) {
      resetPercent.addEventListener("click", () => {
        $("percentMode").value = "of";
        $("percentA").value = "25";
        $("percentB").value = "100";
        $("percentC").value = "125";
        $("percentLabelC").hidden = true;
        percentCalc();
      });
    }

    // Math reset
    const resetMath = document.querySelector(".secondary-button[style*='margin-top:8px']");
    if (resetMath) {
      resetMath.addEventListener("click", () => {
        $("mathExpression").value = "(12 + 8) * 3";
        mathCalc();
      });
    }
  };

  // --- Initialization ---
  initTheme();
  initHamburger();
  initSkipLink();

  // --- Event listeners ---
  ["radiusInput", "radiusUnit", "dimensionChoice"].forEach(id => $(id).addEventListener("input", earthCalc));
  ["conversionType", "convertValue", "fromUnit", "toUnit"].forEach(id => $(id).addEventListener("input", () => { if (id === "conversionType") initUnitConverter(); else convert(); }));
  ["percentMode", "percentA", "percentB", "percentC"].forEach(id => $(id).addEventListener("input", percentCalc));
  $("calculateMath").addEventListener("click", mathCalc);
  $("mathExpression").addEventListener("keydown", e => { if (e.key === "Enter") mathCalc(); });
  $("themeToggle").addEventListener("click", toggleTheme);
  $("year").textContent = new Date().getFullYear();

  // Initialize all calculators on load
  earthCalc();
  initUnitConverter();
  percentCalc();
  mathCalc();
  initResetButtons();
})();