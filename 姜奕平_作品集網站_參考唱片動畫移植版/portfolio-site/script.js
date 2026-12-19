(() => {
  // Interaction model ported from the supplied reference project:
  // drag the whole record down; rotate the inner vinyl independently;
  // release past threshold or click to animate into About Me.
  const record = document.querySelector(".record-button");
  const hero = document.querySelector(".hero-screen");
  const destination = document.querySelector("#about");
  const gallery = document.querySelector(".work-list");

  if (!record || !hero || !destination) return;

  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let lastY = 0;
  let dragY = 0;
  let rotation = 0;
  let hasDragged = false;
  let entering = false;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function enterNextPage() {
    if (entering) return;
    entering = true;
    record.classList.remove("is-dragging");
    record.classList.add("is-entering");
    hero.classList.add("is-transitioning");

    // Keep spinning while the record drops out of the hero.
    record.style.setProperty("--record-rotation", `${rotation + 540}deg`);
    record.style.transform = "translate(0, 115vh) rotate(540deg) scale(.82)";
    record.style.opacity = "0";

    window.setTimeout(() => {
      destination.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        record.classList.remove("is-entering");
        hero.classList.remove("is-transitioning");
        record.style.transform = "";
        record.style.opacity = "";
        record.style.setProperty("--record-rotation", "0deg");
        rotation = 0;
        dragY = 0;
        entering = false;
      }, 950);
    }, 260);
  }

  function resetRecord() {
    record.classList.remove("is-dragging");
    record.style.transform = "";
    record.style.opacity = "";
    record.style.setProperty("--record-rotation", `${rotation}deg`);
    dragY = 0;
  }

  record.addEventListener("pointerdown", (event) => {
    if (entering || (event.pointerType === "mouse" && event.button !== 0)) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    lastY = event.clientY;
    dragY = 0;
    hasDragged = false;
    record.setPointerCapture(pointerId);
    record.classList.add("is-dragging");
  });

  record.addEventListener("pointermove", (event) => {
    if (pointerId === null || event.pointerId !== pointerId || entering) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    const deltaY = event.clientY - lastY;
    lastY = event.clientY;

    if (Math.abs(dx) + Math.abs(dy) > 7) hasDragged = true;

    // Rotation is applied to the image via CSS variable, while the button
    // itself follows the pointer's vertical pull.
    rotation += deltaY * 1.35 + (event.movementX || 0) * 0.12;
    dragY = clamp(dy, -45, 190);

    record.style.transform =
      `translate(${clamp(dx * 0.12, -35, 35)}px, calc(-50% + ${dragY}px))`;
    record.style.setProperty("--record-rotation", `${rotation}deg`);
    event.preventDefault();
  });

  function finishDrag(event) {
    if (pointerId === null || (event && event.pointerId !== pointerId)) return;
    pointerId = null;

    if (dragY > 85) {
      enterNextPage();
    } else {
      resetRecord();
      // Ease the vinyl back to its resting angle without losing the drag feel.
      window.setTimeout(() => {
        if (!entering) {
          rotation = 0;
          record.style.setProperty("--record-rotation", "0deg");
        }
      }, 500);
    }
  }

  record.addEventListener("pointerup", finishDrag);
  record.addEventListener("pointercancel", finishDrag);
  record.addEventListener("lostpointercapture", () => {
    if (pointerId !== null) finishDrag({ pointerId });
  });

  // Click and keyboard activation use the same drop-and-scroll transition.
  record.addEventListener("click", (event) => {
    if (hasDragged) {
      hasDragged = false;
      event.preventDefault();
      return;
    }
    if (!entering) enterNextPage();
  });

  record.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      enterNextPage();
    }
  });

  if (gallery) {
    gallery.addEventListener("wheel", (event) => {
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        gallery.scrollLeft += event.deltaY;
      }
    }, { passive: false });
  }
})();
