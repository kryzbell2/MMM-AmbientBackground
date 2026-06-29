/* global Module */

Module.register("MMM-AmbientBackground", {
  defaults: {
    enabled: true,

    scheduleEnabled: false,

    schedule: {
      weekdays: [1, 2, 3, 4, 5],
      startTime: "09:30",
      endTime: "16:00"
    },

    cycleSeconds: 45,

    blackColor: "#000000",
    accentColor: "#001207"
  },

  getStyles() {
    return ["MMM-AmbientBackground.css"];
  },

  start() {
    this.scheduleTimer = null;
    this.originalBackgroundVariable = null;
    this.applyState();

    if (this.config.enabled && this.config.scheduleEnabled) {
      this.scheduleTimer = setInterval(() => this.applyState(), 30 * 1000);
    }
  },

  getDom() {
    return document.createDocumentFragment();
  },

  suspend() {
    this.setBackgroundActive(false);
  },

  resume() {
    this.applyState();
  },

  stop() {
    if (this.scheduleTimer) {
      clearInterval(this.scheduleTimer);
      this.scheduleTimer = null;
    }

    this.setBackgroundActive(false);
  },

  applyState(now = new Date()) {
    const active = this.config.enabled &&
      (!this.config.scheduleEnabled || this.isWithinSchedule(now));

    this.setBackgroundActive(active);
  },

  setBackgroundActive(active) {
    const root = document.documentElement;

    if (active) {
      if (!this.originalBackgroundVariable) {
        this.originalBackgroundVariable = {
          wasPresent: Array.prototype.some.call(
            root.style,
            (property) => property === "--color-background"
          ),
          value: root.style.getPropertyValue("--color-background"),
          priority: root.style.getPropertyPriority("--color-background")
        };
      }

      root.style.setProperty("--color-background", this.config.blackColor);
      root.style.setProperty("--mmm-ambient-black", this.config.blackColor);
      root.style.setProperty("--mmm-ambient-accent", this.config.accentColor);
      root.style.setProperty(
        "--mmm-ambient-cycle-seconds",
        `${Math.max(1, Number(this.config.cycleSeconds) || 45)}s`
      );
      root.classList.add("mmm-ambient-background-active");
      return;
    }

    root.classList.remove("mmm-ambient-background-active");
    root.style.removeProperty("--mmm-ambient-black");
    root.style.removeProperty("--mmm-ambient-accent");
    root.style.removeProperty("--mmm-ambient-cycle-seconds");

    if (this.originalBackgroundVariable) {
      if (this.originalBackgroundVariable.wasPresent) {
        root.style.setProperty(
          "--color-background",
          this.originalBackgroundVariable.value,
          this.originalBackgroundVariable.priority
        );
      } else {
        root.style.removeProperty("--color-background");
      }

      this.originalBackgroundVariable = null;
    }
  },

  isWithinSchedule(now) {
    const schedule = this.config.schedule || {};
    const weekdays = Array.isArray(schedule.weekdays) ? schedule.weekdays : [];
    const start = this.parseTime(schedule.startTime);
    const end = this.parseTime(schedule.endTime);

    if (!start || !end) {
      return false;
    }

    const minutes = now.getHours() * 60 + now.getMinutes();

    if (start.minutes <= end.minutes) {
      return weekdays.includes(now.getDay()) &&
        minutes >= start.minutes && minutes < end.minutes;
    }

    if (minutes >= start.minutes) {
      return weekdays.includes(now.getDay());
    }

    const previousDay = (now.getDay() + 6) % 7;
    return minutes < end.minutes && weekdays.includes(previousDay);
  },

  parseTime(value) {
    const match = /^(\d{2}):(\d{2})$/.exec(value || "");

    if (!match) {
      return null;
    }

    const hours = Number(match[1]);
    const minutes = Number(match[2]);

    if (hours > 23 || minutes > 59) {
      return null;
    }

    return { minutes: hours * 60 + minutes };
  }
});
