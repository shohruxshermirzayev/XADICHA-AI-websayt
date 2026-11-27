export const site = {
  name: "XADICHA AI",
  slogan: "Your Intelligence. Your Freedom.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  desktopRepo: process.env.GITHUB_RELEASES_REPO ?? "shohruxshermirzayev/XADICHA-AI",
  get desktopRepoUrl() {
    return `https://github.com/${this.desktopRepo}`;
  },
  get issuesUrl() {
    return `https://github.com/${this.desktopRepo}/issues`;
  },
  author: "Shohrux Shermirzayev",
} as const;
