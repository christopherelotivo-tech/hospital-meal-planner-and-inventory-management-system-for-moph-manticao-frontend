import { ref, onMounted, onUnmounted } from 'vue';

/**
 * Composable that provides real-time live date and digital clock,
 * updating every second with exact local time and dynamic greeting.
 */
export function useRealtimeClock() {
  const currentDate = ref('');
  const currentTime = ref('');
  const currentShortDate = ref('');
  const greeting = ref('Good day');
  let timer = null;

  function update() {
    const now = new Date();

    // Full Date: e.g. "Saturday, October 17, 2026"
    currentDate.value = now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Short Date: e.g. "Sat, Oct 17, 2026"
    currentShortDate.value = now.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    // Live Time: e.g. "11:58:34 AM"
    currentTime.value = now.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });

    // Dynamic greeting based on exact hour
    const hr = now.getHours();
    if (hr < 12) {
      greeting.value = 'Good morning';
    } else if (hr < 18) {
      greeting.value = 'Good afternoon';
    } else {
      greeting.value = 'Good evening';
    }
  }

  // Run immediately so values are available upon initialization
  update();

  onMounted(() => {
    update();
    timer = setInterval(update, 1000);
  });

  onUnmounted(() => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  });

  return {
    currentDate,
    currentShortDate,
    currentTime,
    greeting,
    update
  };
}
