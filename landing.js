// landing.js – logika landing strani (obrazec za naročilo stojala)

(function () {
  "use strict";

  // --- 5-zvezdic animacija (Lottie) -----------------------------------------
  // Ob nalaganju se zažene enkrat in obstane na zadnjem frame-u (5 zvezdic).
  // Ob vsakem hoverju se znova zažene od začetka do 5 zvezdic.
  var starsEl = document.getElementById("lp-stars");
  if (starsEl && window.lottie) {
    var starsAnim = window.lottie.loadAnimation({
      container: starsEl,
      renderer: "svg",
      loop: false,
      autoplay: true,
      path: "public/5-stars.json",
    });
    starsEl.addEventListener("mouseenter", function () {
      starsAnim.goToAndPlay(0, true);
    });
  }

  // Kam naj gre oddaja obrazca.
  // Pusti prazno za mailto (odpre e-poštni odjemalec), ali vpiši URL n8n
  // webhooka oz. Formspree obrazca za pravo oddajo brez odpiranja e-pošte.
  var ORDER_ENDPOINT = "";
  var ORDER_EMAIL = "info@n3x7.si";

  var form = document.getElementById("order-form");
  if (!form) return;

  var submitEl = document.getElementById("o-submit");
  var msg = document.getElementById("order-msg");

  // Polja obrazca: id → oznaka v e-pošti. Vrstni red določa vrstni red v mailu.
  var FIELDS = [
    { id: "o-company", label: "Ime podjetja", required: true },
    { id: "o-google", label: "Povezava do Google profila", required: true },
    { id: "o-email", label: "E-pošta", required: true },
    { id: "o-phone", label: "Telefon", required: true },
    { id: "o-qty", label: "Količina", required: true },
    { id: "o-address", label: "Naslov za dostavo", required: true },
    { id: "o-note", label: "Opomba", required: false },
  ];

  function setMsg(text, cls) {
    msg.textContent = text;
    msg.className = "lp-form-msg" + (cls ? " " + cls : "");
  }

  function readForm() {
    var data = {};
    FIELDS.forEach(function (f) {
      var el = document.getElementById(f.id);
      data[f.id] = el ? el.value.trim() : "";
    });
    return data;
  }

  function firstProblem(data) {
    var missing = FIELDS.filter(function (f) {
      return f.required && !data[f.id];
    });
    if (missing.length) {
      return {
        text: "Prosimo, izpolnite: " + missing.map(function (f) {
          return f.label;
        }).join(", ") + ".",
        focus: missing[0].id,
      };
    }
    if (data["o-email"].indexOf("@") < 1) {
      return { text: "Prosimo, preverite e-poštni naslov.", focus: "o-email" };
    }
    if (!/^https?:\/\/.+/i.test(data["o-google"])) {
      return {
        text: "Povezava do Google profila naj se začne z https://",
        focus: "o-google",
      };
    }
    return null;
  }

  function buildBody(data) {
    var lines = FIELDS.filter(function (f) {
      return data[f.id];
    }).map(function (f) {
      return f.label + ": " + data[f.id];
    });
    return "Naročilo stojala n3x7 Star\n\n" + lines.join("\n") + "\n";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    var data = readForm();
    var problem = firstProblem(data);
    if (problem) {
      setMsg(problem.text, "err");
      var focusEl = document.getElementById(problem.focus);
      if (focusEl) focusEl.focus();
      return;
    }

    if (ORDER_ENDPOINT) {
      submitEl.disabled = true;
      setMsg("Pošiljam...");
      try {
        var res = await fetch(ORDER_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        setMsg(
          "Hvala za naročilo. Oglasimo se na e-pošto in stojalo pripravimo.",
          "ok"
        );
      } catch (err) {
        setMsg("Pošiljanje ni uspelo. Pišite nam na " + ORDER_EMAIL + ".", "err");
      } finally {
        submitEl.disabled = false;
      }
      return;
    }

    // Brez backenda: odpremo e-poštni odjemalec z izpolnjenim naročilom.
    var subject = encodeURIComponent(
      "Naročilo stojala – " + data["o-company"]
    );
    var body = encodeURIComponent(buildBody(data));
    window.location.href =
      "mailto:" + ORDER_EMAIL + "?subject=" + subject + "&body=" + body;
    setMsg("Odpiramo vaš e-poštni odjemalec ...", "ok");
  });
})();
