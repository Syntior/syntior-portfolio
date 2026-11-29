/*
 * Wording of the interview invitation sent from /admin. Shared by the
 * server (the real email) and the browser (the preview in the send dialog),
 * so what the team previews is exactly what the applicant receives.
 */

export type InterviewEmailInput = {
  /** Applicant's full name. */
  name: string;
  /** e.g. "Thursday, 17 December 2026 at 7:30 PM". */
  when: string;
  /** Meeting link, phone or address. Optional. */
  location: string;
  /** A personal line from the team. Optional. */
  note: string;
  /** Team member's name, for the sign-off. */
  sender: string;
};

export const INTERVIEW_TIME_ZONE_LABEL = "Pakistan time (PKT, UTC+5)";

export function interviewEmailSubject(when: string) {
  return `Your Syntior Community interview: ${when}`;
}

/** The body as paragraphs (plain text). Line breaks inside are kept. */
export function interviewEmailParagraphs(input: InterviewEmailInput): string[] {
  const firstName = input.name.trim().split(/\s+/)[0] || "there";
  const paragraphs = [
    `Hi ${firstName},`,
    "Thank you for applying to join Syntior Community. We enjoyed reading your application and would like to meet you.",
    `Your interview is scheduled for:\n${input.when}\n${INTERVIEW_TIME_ZONE_LABEL}`,
  ];
  if (input.location.trim()) {
    paragraphs.push(`Where: ${input.location.trim()}`);
  }
  paragraphs.push(
    "We will talk about your experience and what you would like to learn, and answer any questions you have about the community. Having your GitHub profile to hand is helpful.",
  );
  if (input.note.trim()) paragraphs.push(input.note.trim());
  paragraphs.push(
    "If this time does not work for you, just reply to this email and we will find another one.",
    `See you soon,\n${input.sender.trim() || "The Syntior team"}\nSyntior Community`,
  );
  return paragraphs;
}
