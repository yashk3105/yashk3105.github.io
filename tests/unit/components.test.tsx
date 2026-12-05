import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SkillExplorer } from "@/components/skills/SkillExplorer";
import { ProfilePanel } from "@/components/identity/ProfilePanel";
import { ArchitectureLab } from "@/components/architecture/ArchitectureLab";
import { AskAboutYash } from "@/components/assistant/AskAboutYash";
import { ExperienceTimeline } from "@/components/experience/Experience";
import { CommandPalette, buildCommands, filterCommands } from "@/components/layout/CommandPalette";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";

describe("SkillExplorer", () => {
  it("shows details for the selected skill and filters by domain", async () => {
    const user = userEvent.setup();
    render(<SkillExplorer showPending={false} />);
    await user.click(screen.getByRole("button", { name: "Python" }));
    const detail = document.getElementById("skill-detail")!;
    expect(within(detail).getByRole("heading", { name: "Python" })).toBeInTheDocument();
    expect(within(detail).getByText(/What it is/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Data Engineering/ }));
    const list = screen.getByRole("list", { name: "Skills" });
    expect(within(list).queryByText("Python")).not.toBeInTheDocument();
    expect(within(list).getByText("Data Validation")).toBeInTheDocument();
  });

  it("hides pending skills in production mode", () => {
    render(<SkillExplorer showPending={false} />);
    expect(screen.queryByText("AWS Step Functions")).not.toBeInTheDocument();
  });

  it("shows pending skills with a badge in preview mode", async () => {
    const user = userEvent.setup();
    render(<SkillExplorer showPending />);
    await user.click(screen.getByRole("button", { name: /AWS Step Functions/ }));
    expect(screen.getByText(/Pending verification/)).toBeInTheDocument();
  });
});

describe("ProfilePanel", () => {
  it("shows the exact title, the two employers and contact links", () => {
    render(<ProfilePanel />);
    expect(screen.getByText("Technical Lead | AI Engineer | Forward Deployed Engineer")).toBeInTheDocument();
    expect(screen.getAllByText(/IBM ·/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Elevance Health/)).toBeInTheDocument();
    expect(screen.getByText(/Developer Senior, 2021–2023/)).toBeInTheDocument();
    expect(screen.getByText("Healthcare | Agentic AI | Finance")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Résumé/ })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: /LinkedIn/ })).toBeInTheDocument();
    expect(screen.queryByText(/client/i)).toBeNull();
  });
});

describe("ArchitectureLab", () => {
  it("switches systems and steps through a failure scenario", async () => {
    const user = userEvent.setup();
    render(<ArchitectureLab />);
    await user.click(screen.getByRole("tab", { name: "Backend API" }));
    expect(screen.getByRole("tab", { name: "Backend API" })).toHaveAttribute("aria-selected", "true");

    await user.click(screen.getByRole("button", { name: "API timeout" }));
    await user.click(screen.getByRole("button", { name: /pause/i }));
    await user.click(screen.getByRole("button", { name: /reset/i }));
    for (let i = 0; i < 4; i++) await user.click(screen.getByRole("button", { name: /step/i }));
    const log = screen.getByRole("list", { name: "Simulation log" });
    expect(within(log).getByText(/Timeout\./)).toBeInTheDocument();
    expect(within(log).getAllByText("FAIL").length).toBeGreaterThan(0);
  });

  it("shows component details when a node is clicked", async () => {
    const user = userEvent.setup();
    render(<ArchitectureLab />);
    await user.click(screen.getAllByRole("button", { name: /LLM gateway/ })[0]);
    expect(screen.getByRole("heading", { name: "LLM gateway" })).toBeInTheDocument();
  });
});

describe("AskAboutYash", () => {
  it("answers suggested questions and declines unknown ones", async () => {
    const user = userEvent.setup();
    render(<AskAboutYash showPending={false} />);
    await user.click(screen.getByRole("button", { name: "What leadership experience does he have?" }));
    expect(screen.getByText(/cross-functional agile teams/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/ask a question/i), "what's his favourite movie{enter}");
    expect(screen.getByText(/only answer from what/i)).toBeInTheDocument();
  });
});

describe("ExperienceTimeline", () => {
  it("expands and collapses roles", async () => {
    const user = userEvent.setup();
    render(<ExperienceTimeline showPending={false} />);
    const ibm = screen.getByRole("button", { name: /IBM/ });
    expect(ibm).toHaveAttribute("aria-expanded", "true");
    const previous = screen.getByRole("button", { name: /Developer Senior/ });
    await user.click(previous);
    expect(previous).toHaveAttribute("aria-expanded", "true");
    expect(ibm).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Nov 2023 – Present")).toBeInTheDocument();
    expect(screen.getByText("Jun 2021 – Oct 2023")).toBeInTheDocument();
  });
});

describe("CommandPalette", () => {
  it("filters commands", () => {
    const cmds = buildCommands();
    expect(filterCommands(cmds, "proj").map((c) => c.label)).toContain("Projects");
    expect(filterCommands(cmds, "zzzz")).toHaveLength(0);
    // Links without a confirmed URL never appear.
    expect(cmds.find((c) => c.label === "LinkedIn")).toBeDefined();
    expect(cmds.find((c) => c.label === "GitHub")).toBeUndefined();
  });

  it("opens with Ctrl+K, supports arrow navigation and closes with Escape", async () => {
    const user = userEvent.setup();
    render(<CommandPalette />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const dialog = await screen.findByRole("dialog", { name: /command palette/i });
    const input = within(dialog).getByRole("combobox");
    expect(input).toHaveFocus();
    await user.type(input, "skills");
    expect(within(dialog).getByRole("option", { name: /Skills/ })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("ThemeSwitcher", () => {
  it("persists the chosen theme", async () => {
    const user = userEvent.setup();
    render(<ThemeSwitcher />);
    await user.click(screen.getByRole("radio", { name: /light theme/i }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
    expect(screen.getByRole("radio", { name: /light theme/i })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("radio", { name: /dark theme/i }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
