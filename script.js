
// =====================================
// GIFT REVEAL + TYPEWRITER LETTER
// =====================================

const giftButton = document.getElementById("giftButton");
const letter = document.getElementById("letter");
const giftSection = document.getElementById("giftSection");
const typedLetter = document.getElementById("typedLetter");
const letterSignature = document.getElementById("letterSignature");

let typingStarted = false;
let followFrame = null;

// Save the original message, then immediately clear it.
const letterParagraphs = Array.from(
  typedLetter.querySelectorAll("p")
).map(paragraph => {
  const text = paragraph.textContent.replace(/\s+/g, " ").trim();

  paragraph.textContent = "";

  return {
    element: paragraph,
    text: text
  };
});

// Utility delay
function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Smooth initial scroll using controlled easing.
function smoothScrollTo(targetY, duration = 1000) {
  return new Promise(resolve => {
    const startY = window.scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();

    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;

    // Prevent CSS smooth scrolling from interfering.
    root.style.scrollBehavior = "auto";

    function animateScroll(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Smooth ease-in-out movement.
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(
        0,
        startY + distance * eased
      );

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      } else {
        root.style.scrollBehavior = previousBehavior;
        resolve();
      }
    }

    requestAnimationFrame(animateScroll);
  });
}

// Continuously follow the growing paragraph.
function startFollowing(element) {
  stopFollowing();

  const root = document.documentElement;
  root.style.scrollBehavior = "auto";

  function follow() {
    const rect = element.getBoundingClientRect();

    const currentY = window.scrollY;
    const visibleBottom = window.innerHeight - 110;

    const targetY =
      currentY + rect.bottom - visibleBottom;

    if (targetY > currentY + 1) {
      const nextY = currentY + (targetY - currentY) * 0.075;

      window.scrollTo(0, nextY);
    }

    followFrame = requestAnimationFrame(follow);
  }

  followFrame = requestAnimationFrame(follow);
}

// Stop following the paragraph.
function stopFollowing() {
  if (followFrame !== null) {
    cancelAnimationFrame(followFrame);
    followFrame = null;
  }
}

// Type one paragraph character by character.
function typeParagraph(paragraph, text, speed = 22) {
  return new Promise(resolve => {
    paragraph.textContent = "";
    paragraph.classList.add("typing-cursor");

    const characters = Array.from(text);
    let index = 0;

    startFollowing(paragraph);

    function typeNextCharacter() {
      if (index < characters.length) {
        paragraph.textContent += characters[index];
        index++;

        setTimeout(typeNextCharacter, speed);

      } else {
        paragraph.classList.remove("typing-cursor");
        stopFollowing();
        resolve();
      }
    }

    typeNextCharacter();
  });
}

// Type the complete letter.
async function typeLetter() {
  if (typingStarted) return;

  typingStarted = true;

  for (const paragraph of letterParagraphs) {
    await wait(350);

    await typeParagraph(
      paragraph.element,
      paragraph.text,
      22
    );

    await wait(450);
  }

  // Reveal signature after the entire message.
  letterSignature.classList.add("show");

  await wait(700);

  // Gently show the signature if it is below the screen.
  const signatureBottom =
    letterSignature.getBoundingClientRect().bottom;

  if (signatureBottom > window.innerHeight - 40) {
    await smoothScrollTo(
      window.scrollY +
      signatureBottom -
      (window.innerHeight - 80),
      700
    );
  }
}

// Open gift and reveal letter.
giftButton.addEventListener("click", async () => {
  if (typingStarted) return;

  giftButton.disabled = true;

  letter.classList.remove("hidden");
  giftSection.classList.add("hidden");

  // Allow the paper reveal animation to begin.
  await wait(150);

  const letterTop =
    letter.getBoundingClientRect().top + window.scrollY - 25;

  // Smoothly move to the paper.
  await smoothScrollTo(letterTop, 1100);

  // Start typing after the scroll finishes.
  await wait(300);

  typeLetter();
});
