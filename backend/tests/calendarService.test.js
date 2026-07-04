const test = require("node:test");
const assert = require("node:assert/strict");
const { createCalendarEvent } = require("../src/services/calendarService");

test("createCalendarEvent returns event details for a task", async () => {
  process.env.GOOGLE_CALENDAR_MOCK_MODE = "true";
  const result = await createCalendarEvent({
    title: "Follow up on requirements",
    meetingTitle: "Q3 Planning Sync",
    meetingDate: "2026-07-02",
    description: "Discuss open questions",
    taskOwner: "Alice",
    priority: "High",
    deadline: "2026-07-10",
  });

  assert.equal(result.title, "[Q3 Planning Sync] Follow up on requirements");
  assert.match(result.description, /Meeting: Q3 Planning Sync/);
  assert.match(result.description, /Deadline: 2026-07-10/);
  assert.equal(result.meetingTitle, "Q3 Planning Sync");
  assert.equal(result.deadline, "2026-07-10");
  assert.equal(result.reminder, true);
  assert.match(result.eventLink, /calendar\.google\.com/i);
});
