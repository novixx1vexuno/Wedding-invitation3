const intro = document.getElementById("intro");
const gif = document.getElementById("weddingGif");
const main = document.getElementById("mainInvitation");
const music = document.getElementById("weddingMusic");
const eventContent = document.querySelector(".event-content");

let started = false;
let musicStarted = false;
let musicPlayPending = false;
let userScrolled = false;
let autoScrolling = false;

const gifSrc = gif?.dataset.src;

function tryPlayMusic() {
  if (!music || musicStarted || musicPlayPending) return;

  music.muted = false;
  music.volume = 1;
  musicPlayPending = true;

  const playPromise = music.play();

  if (playPromise && typeof playPromise.then === "function") {
    playPromise.then(() => {
      musicStarted = true;
      musicPlayPending = false;
      removeMusicListeners();
    }).catch(error => {
      musicPlayPending = false;
      console.error("خطای پخش موسیقی:", error);
    });
  } else {
    musicPlayPending = false;
  }
}

function removeMusicListeners() {
  document.removeEventListener("pointerdown", tryPlayMusic);
  document.removeEventListener("touchstart", tryPlayMusic);
  document.removeEventListener("click", tryPlayMusic);
  document.removeEventListener("keydown", tryPlayMusic);
}

document.addEventListener("pointerdown", tryPlayMusic);
document.addEventListener("touchstart", tryPlayMusic, { passive: true });
document.addEventListener("click", tryPlayMusic);
document.addEventListener("keydown", tryPlayMusic);

function loadImage(img, src) {
  return new Promise((resolve, reject) => {
    if (!img || !src) {
      reject(new Error("مسیر GIF در HTML تنظیم نشده است."));
      return;
    }

    // شنونده‌ها قبل از تغییر src ثبت می‌شوند تا رویداد load از دست نرود.
    const onLoad = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("فایل GIF بارگذاری نشد: " + src));
    };
    const cleanup = () => {
      img.removeEventListener("load", onLoad);
      img.removeEventListener("error", onError);
    };

    img.addEventListener("load", onLoad, { once: true });
    img.addEventListener("error", onError, { once: true });

    if (img.getAttribute("src") !== src) {
      img.src = src;
    }

    // اگر تصویر از کش مرورگر آمده باشد ممکن است load پیش از بررسی اجرا شده باشد.
    if (img.complete) {
      if (img.naturalWidth > 0) onLoad();
      else onError();
    }
  });
}

function showInvitation() {
  intro.style.display = "none";
  main.style.display = "block";
  window.scrollTo(0, 0);

  setTimeout(() => {
    const target = document.querySelector(".second-frame");
    if (!target || userScrolled) return;

    const startPosition = window.scrollY;
    const targetPosition =
      target.getBoundingClientRect().top + window.scrollY;
    const scrollDuration = 5000;
    const startTime = performance.now();

    function smoothScroll(currentTime) {
      if (userScrolled) return;

      const progress = Math.min(
        (currentTime - startTime) / scrollDuration,
        1
      );
      const ease = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      window.scrollTo(
        0,
        startPosition + (targetPosition - startPosition) * ease
      );

      if (progress < 1) requestAnimationFrame(smoothScroll);
    }

    requestAnimationFrame(smoothScroll);
  }, 17000);

  setTimeout(startAutoScroll, 20000);
}

async function startWedding() {
  if (started) return;
  started = true;

  try {
    // GIF فقط پس از اولین لمس/کلیک کاربر فعال می‌شود.
    await loadImage(gif, gifSrc);

    // مدت نمایش شروع: ۸ ثانیه. برای هماهنگی با طول GIF قابل تغییر است.
    setTimeout(showInvitation, 7000);
  } catch (error) {
    console.error("خطا در اجرای دعوت‌نامه:", error);
    alert("GIF بارگذاری نشد. مسیر فایل و نام آن را در GitHub بررسی کنید.");
    started = false;
  }
}

document.addEventListener("pointerdown", startWedding, { once: true });

const weddingDate = new Date("2027-01-05T19:30:00").getTime();

function updateCountdown() {
  const countdown = document.getElementById("countdown");
  if (!countdown) return;

  const distance = weddingDate - Date.now();

  if (distance <= 0) {
    countdown.textContent = "جشن ما آغاز شده است ❤️";
    return;
  }

  document.getElementById("days").textContent =
    Math.floor(distance / 86400000);
  document.getElementById("hours").textContent =
    Math.floor((distance % 86400000) / 3600000);
  document.getElementById("minutes").textContent =
    Math.floor((distance % 3600000) / 60000);
  document.getElementById("seconds").textContent =
    Math.floor((distance % 60000) / 1000);
}

updateCountdown();
setInterval(updateCountdown, 1000);

if (eventContent) {
  const markManualScroll = () => {
    userScrolled = true;
  };

  eventContent.addEventListener("touchstart", markManualScroll, { passive: true });
  eventContent.addEventListener("wheel", markManualScroll, { passive: true });
  eventContent.addEventListener("pointerdown", markManualScroll);
}

function startAutoScroll() {
  if (!eventContent || userScrolled) return;

  autoScrolling = true;
  const start = eventContent.scrollTop;
  const end = Math.max(0, eventContent.scrollHeight - eventContent.clientHeight);
  const duration = 20000;
  const startTime = performance.now();

  function scrollStep(now) {
    if (userScrolled) {
      autoScrolling = false;
      return;
    }

    const progress = Math.min((now - startTime) / duration, 1);
    eventContent.scrollTop = start + (end - start) * progress;

    if (progress < 1) requestAnimationFrame(scrollStep);
    else autoScrolling = false;
  }

  requestAnimationFrame(scrollStep);
}
